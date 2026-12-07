"""Extract the MIT-licensed map assets; no upstream application code is executed."""
import json
import math
import random
import struct
import base64
import DracoPy
from array import array
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'reference-source/folio-2025/static'
DEST = ROOT / 'site/assets'
ORIGIN = (39.52898025512695, 37.82522964477539)
SCALE = 1.4


def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def trs(node):
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    s = node.get('scale', [1, 1, 1])
    t = node.get('translation', [0, 0, 0])
    a = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), t[0]],
         [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), t[1]],
         [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y), t[2]], [0, 0, 0, 1]]
    for i in range(3):
        for j in range(3):
            a[i][j] *= s[j]
    return a


def point(a, p):
    return [sum(a[i][j] * p[j] for j in range(3)) + a[i][3] for i in range(3)]


IDENTITY = trs({})


class Glb:
    def __init__(self, name):
        raw = (SOURCE / name).read_bytes()
        assert raw[:4] == b'glTF'
        length = struct.unpack_from('<I', raw, 12)[0]
        self.doc = json.loads(raw[20:20+length])
        self.bin = raw[28+length:]
        self.decoded = {}
        for mesh in self.doc.get('meshes', []):
            for primitive in mesh['primitives']:
                compressed = primitive.get('extensions', {}).get('KHR_draco_mesh_compression')
                if not compressed:
                    continue
                view = self.doc['bufferViews'][compressed['bufferView']]
                start = view.get('byteOffset', 0)
                decoded = DracoPy.decode(self.bin[start:start+view['byteLength']])
                for name, unique_id in compressed['attributes'].items():
                    self.decoded[primitive['attributes'][name]] = decoded.get_attribute_by_unique_id(unique_id)['data'].tolist()
                if 'indices' in primitive:
                    self.decoded[primitive['indices']] = [[int(i)] for face in decoded.faces for i in face]
        self.nodes = self.doc.get('nodes', [])
        self.world = {}
        def walk(i, parent):
            matrix = mul(parent, trs(self.nodes[i]))
            self.world[i] = matrix
            for child in self.nodes[i].get('children', []):
                walk(child, matrix)
        for i in self.doc['scenes'][0]['nodes']:
            walk(i, IDENTITY)

    def values(self, index):
        if index in self.decoded:
            return self.decoded[index]
        a = self.doc['accessors'][index]
        fmt, size = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2),
                     5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}[a['componentType']]
        count = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        result = [(0,)*count for _ in range(a['count'])]
        if 'bufferView' in a:
            v = self.doc['bufferViews'][a['bufferView']]
            start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            step = v.get('byteStride', count*size)
            result = [struct.unpack_from('<'+fmt*count, self.bin, start+i*step) for i in range(a['count'])]
        if 'sparse' in a:
            sparse = a['sparse']; indices = sparse['indices']; values = sparse['values']
            index_fmt,index_size = {5121:('B',1),5123:('H',2),5125:('I',4)}[indices['componentType']]
            index_start = self.doc['bufferViews'][indices['bufferView']].get('byteOffset',0)+indices.get('byteOffset',0)
            value_start = self.doc['bufferViews'][values['bufferView']].get('byteOffset',0)+values.get('byteOffset',0)
            for i in range(sparse['count']):
                index = struct.unpack_from('<'+index_fmt,self.bin,index_start+i*index_size)[0]
                result[index] = struct.unpack_from('<'+fmt*count,self.bin,value_start+i*count*size)
        return result

    def descendants(self, i):
        yield i
        for child in self.nodes[i].get('children', []):
            yield from self.descendants(child)


palette = Image.open(SOURCE/'palette.png').convert('RGB')
terrain = Image.open(SOURCE/'terrain/terrain.png').convert('RGB')
# Keep every outer edge underwater, including where the source terrain mask ends.
for py in range(terrain.height):
    for px in range(terrain.width):
        edge=min(px,py,terrain.width-1-px,terrain.height-1-py)
        if edge<14:
            r,g,b=terrain.getpixel((px,py));ocean=max(b,round(255*(1-edge/14)))
            terrain.putpixel((px,py),(r,min(g,255-ocean),ocean))
slabs = Image.open(SOURCE/'floor/slabs.png').convert('RGB')
vertices, lights, obstacles, foliage, bridges, landmarks, areas = [], [], [], [], [], {}, []
colliders = []
waterfall_ranges, fire_ranges = [], []
WATERFALL_NODES = {'refWaterfallDrop', 'refWaterfallParticles', 'refWaterfallStill'}
FIRE_NODES = {'refBonfireBurn.001', 'refBonfireHashes', 'refCharcoal', 'refHeat.001', 'refCandleFlame', 'refCandleFlame.002', 'lava', 'refOvenHeat', 'refSkullEyes5', 'emissive.001', 'emissive.002', 'emissive.003'}


def local(p):
    return [(p[0]-ORIGIN[0])*SCALE, p[1]*SCALE, (p[2]-ORIGIN[1])*SCALE]


def terrain_at(x, z):
    # KTX terrain data has its origin at the top-left; positive world Z goes down.
    u = max(0, min(terrain.width-1, round((x/192+.5)*(terrain.width-1))))
    v = max(0, min(terrain.height-1, round((z/192+.5)*(terrain.height-1))))
    return [c/255 for c in terrain.getpixel((u, v))]


def lit(rgb, normal=(0, 1, 0), shadow=0):
    # Adapted from DayCycles' night preset and MeshDefaultMaterial's core shadows.
    direction = (.39, .81, .44)
    strength = max(0, min(1, (sum(a*b for a, b in zip(normal, direction))+.25)/1.25))
    strength = strength*strength*(3-2*strength)*(1-shadow*.72)
    base = [max(0, c)**2.2 for c in rgb]
    light = [.032*3.8, .051*3.8, 1.25]
    shade = [.028, .008, .71]
    return [min(1, max(0, base[i]*(shade[i]+(light[i]-shade[i])*strength)))**(1/2.2) for i in range(3)]


def emit(points, colors, destination=vertices):
    for p, c in zip(points, colors):
        destination.extend(p+c)


def append_node(model, node_index, destination=vertices, transform=None, filter_letters=True, bark=False):
    for i in model.descendants(node_index):
        if i in getattr(model,'omit',set()):
            continue
        node = model.nodes[i]
        if 'mesh' not in node:
            continue
        name = node.get('name', '')
        if filter_letters and name.startswith('refLetters'):
            continue
        matrix = model.world[i] if transform is None else transform
        anim_start = len(vertices) if destination is vertices else -1
        for primitive in model.doc['meshes'][node['mesh']]['primitives']:
            if primitive.get('mode', 4) != 4:
                continue
            material = model.doc.get('materials', [{}])[primitive.get('material', 0)]
            material_name = material.get('name', '')
            attrs = primitive['attributes']
            positions = model.values(attrs['POSITION'])
            uv = model.values(attrs['TEXCOORD_0']) if 'TEXCOORD_0' in attrs else None
            indices = [v[0] for v in model.values(primitive['indices'])] if 'indices' in primitive else list(range(len(positions)))
            for start in range(0, len(indices), 3):
                ids = indices[start:start+3]
                world = [point(matrix, positions[j]) for j in ids]
                pts = [local(p) for p in world] if destination is vertices else world
                a, b, c = pts
                ab = [b[k]-a[k] for k in range(3)]
                ac = [c[k]-a[k] for k in range(3)]
                n = [ab[1]*ac[2]-ab[2]*ac[1], ab[2]*ac[0]-ab[0]*ac[2], ab[0]*ac[1]-ab[1]*ac[0]]
                length = math.sqrt(sum(v*v for v in n)) or 1
                n = [v/length for v in n]
                colors = []
                for j in ids:
                    if 'emissive' in material_name.lower():
                        color = [1, .76, .06] if 'Purple' not in material_name else [.96, .18, 1]
                    elif material_name == 'redGradient':
                        color = lit([.96, .055, .14], n)
                    else:
                        if material_name == 'palette' and uv:
                            u, v = uv[j]
                            pixel = palette.getpixel((min(127, max(0, int(u*128))), min(3, max(0, int((1-v)*4)))))
                            color = [q/255 for q in pixel]
                        else:
                            color = material.get('pbrMetallicRoughness', {}).get('baseColorFactor', [.5, .38, .55, 1])[:3]
                        if material_name in ['kioskMap', 'map']:
                            color = [.26, .16, .47]
                        color = lit(color, n)
                        if bark:
                            color = [min(1, value*1.3+.08) for value in color]
                    colors.append(color)
                emit(pts, colors, destination)
        if anim_start >= 0 and len(vertices) > anim_start:
            if name in WATERFALL_NODES:
                waterfall_ranges.append([anim_start, len(vertices)])
            elif name in FIRE_NODES:
                fire_ranges.append([anim_start, len(vertices)])


def roots(model):
    for i in model.doc['scenes'][0]['nodes']:
        t = point(model.world[i], [0, 0, 0])
        yield i, t


# Keep the complete 192-unit source terrain, centered on its own bounds.
min_x, min_z = (-96-ORIGIN[0])*SCALE, (-96-ORIGIN[1])*SCALE
step, count = 1.4, 193
def surface(x, z):
    wx, wz = x/SCALE+ORIGIN[0], z/SCALE+ORIGIN[1]
    slab, grass, water = terrain_at(wx, wz)
    height = -1.5*water*SCALE
    pixel = slabs.getpixel((int((wx*.175)%1*slabs.width), int((wz*.175)%1*slabs.height)))[0]/255
    dirt = [.73+.17*pixel, .52+.14*pixel, .42+.12*pixel]
    if water <= .015:
        base = [dirt[k]*(1-grass) + [.72, .71, .18][k]*grass for k in range(3)]
        rgb = lit(base, shadow=grass*.80)
    else:
        # Match folio-2025 Terrain.js warm sand (#ffa94e) -> turquoise (#5bc2b9) -> deep navy (#13375f)
        if water <= .14:
            t = min(1.0, (water - .015) / .125)
            land = [dirt[k]*(1-grass) + [.72, .71, .18][k]*grass for k in range(3)]
            land_lit = lit(land, shadow=grass*.80)
            sand = [.94, .56, .34]
            rgb = [land_lit[k]*(1-t) + sand[k]*t for k in range(3)]
        elif water <= .36:
            t = (water - .14) / .22
            sand, teal = [.94, .56, .34], [.28, .66, .70]
            rgb = [sand[k]*(1-t) + teal[k]*t for k in range(3)]
        else:
            t = min(1.0, (water - .36) / .54)
            teal, navy = [.28, .66, .70], [.09, .22, .42]
            rgb = [teal[k]*(1-t) + navy[k]*t for k in range(3)]
    return [x, height, z], rgb, [height, grass, water]

for iz in range(count-1):
    for ix in range(count-1):
        x, z = min_x+ix*step, min_z+iz*step
        cells = [surface(x,z), surface(x+step,z), surface(x,z+step), surface(x+step,z+step)]
        for ids in [(0,2,1),(1,2,3)]:
            emit([cells[i][0] for i in ids], [cells[i][1] for i in ids])
water_start = len(vertices)
max_x, max_z = min_x+(count-1)*step, min_z+(count-1)*step
corners = [[min_x-80,-.22,min_z-80],[max_x+80,-.22,min_z-80],[max_x+80,-.22,max_z+80],[min_x-80,-.22,max_z+80]]
for ids in [(0,2,1),(0,3,2)]:
    emit([corners[i] for i in ids],[[.095,.165,.319]]*3)
water_end = len(vertices)
soil_end = len(vertices)
interaction_points={}
bowling={}
removed_nodes=[]

for path in ['areas/areas.glb', 'scenery/scenery.glb', 'benches/benches.glb', 'lanterns/lanterns.glb',
             'poleLights/poleLights.glb', 'fences/fences.glb', 'explosiveCrates/explosiveCrates.glb', 'bricks/bricks.glb']:
    model = Glb(path)
    model.omit=set()
    if path.startswith('areas/'):
        screen_names={'blackBoardPhysicalDynamic','blackBoardPhysicalDynamic.001','refImages','refImages.001',
                      'refAttributes','refDistinctions','refel.003','refNext','refPrevious','refPagination',
                      'refTitle','refTitle.001','refUrl','refUrl.002','refMini',
                      'refArrowNextImage','refArrowPreviousImage','refArrowNext','refArrowPrevious'}
        for root_index,_ in roots(model):
            area_name=model.nodes[root_index].get('name','')
            for node_index in model.descendants(root_index):
                node_name=model.nodes[node_index].get('name','')
                screen_frame=(area_name=='projects' and node_name in {'Cube.065','physicalFixed.001'}) or (area_name=='lab' and node_name in {'Cube.003','physicalFixed'})
                if node_name in screen_names or screen_frame or (area_name=='social' and node_index!=root_index and node_name not in {'physicalFixed.002','refCenter'} and node_index in model.nodes[root_index].get('children',[])):
                    model.omit.update(model.descendants(node_index));removed_nodes.append(node_name)
        names={'map':'refKioskInteractivePoint','controls':'refControlsInteractivePoint','story':'refInteractivePoint',
               'magic':'refInteractivePoint.001','food':'refInteractivePoint.002','wishes':'refInteractivePoint.005',
               'music':'refJukeboxInteractivePoint','bowling':'refRestartInteractivePoint','heart':'refStatuePhysicalDynamic','reset':'sword'}
        for key,name in names.items():
            node_index=next(j for j,n in enumerate(model.nodes) if n.get('name')==name)
            q=local(point(model.world[node_index],[0,0,0]));interaction_points[key]=dict(x=q[0],y=max(.2,q[1]),z=q[2])
        pin_index=next(j for j,n in enumerate(model.nodes) if n.get('name')=='refPinPhysicalDynamic')
        ball_index=next(j for j,n in enumerate(model.nodes) if n.get('name')=='refBallPhysicalDynamic')
        for kind,node_index in [('pin',pin_index),('ball',ball_index)]:
            geometry=[];append_node(model,node_index,destination=geometry,filter_letters=False)
            origin=point(model.world[node_index],[0,0,0])
            for j in range(0,len(geometry),6):
                geometry[j:j+3]=[(geometry[j+k]-origin[k])*SCALE for k in range(3)]
            bowling[kind+'Geometry']=geometry
            q=local(origin);bowling[kind]=dict(x=q[0],y=q[1],z=q[2])
            model.omit.update(model.descendants(node_index))
        position_index=next(j for j,n in enumerate(model.nodes) if n.get('name')=='refPinPositions')
        bowling['pins']=[local(point(model.world[j],[0,0,0])) for j in model.nodes[position_index]['children']]
        bowling['restart']=interaction_points['bowling']
    parsed_colliders = set()
    for i, position in roots(model):
        name = model.nodes[i].get('name', '')
        if path.startswith('areas/') and name in ['cuboid.082','cuboid.083','cuboid.084','cuboid.085','cuboid.086']:
            continue
        if path.startswith('areas/'):
            p = local(position)
            areas.append(dict(name=name,x=p[0],z=p[2]))
        append_node(model, i)
        for physical in model.descendants(i):
            if physical in model.omit or model.nodes[physical].get('name','').startswith('refLetters'):
                continue
            if 'physical' not in model.nodes[physical].get('name','').lower():
                continue
            for child in model.descendants(physical):
                if child in parsed_colliders or not model.nodes[child].get('name','').startswith('cuboid'):
                    continue
                if child in model.omit:
                    continue
                parsed_colliders.add(child)
                matrix = model.world[child]
                center = local(point(matrix,[0,0,0]))
                angle = math.atan2(matrix[2][0],matrix[0][0])
                corners = [local(point(matrix,[x,y,z])) for x in [-.5,.5] for y in [-.5,.5] for z in [-.5,.5]]
                c,s = math.cos(angle),math.sin(angle)
                half_x = max(abs((p[0]-center[0])*c+(p[2]-center[2])*s) for p in corners)
                half_z = max(abs(-(p[0]-center[0])*s+(p[2]-center[2])*c) for p in corners)
                colliders.append(dict(x=center[0],z=center[2],halfX=half_x,halfZ=half_z,angle=angle,
                                      minY=min(p[1] for p in corners),maxY=max(p[1] for p in corners)))
        p = local(position)
        if 'poleLight' in name or name.startswith('lantern'):
            lights.append(dict(x=p[0], y=p[1]+(1.05*SCALE if 'poleLight' in name else .1), z=p[2], radius=3.5))
            obstacles.append(dict(x=p[0], z=p[2], radius=.24))
        if name.startswith('bench'):
            obstacles.append(dict(x=p[0], z=p[2], radius=1.05))
            if name.endswith('.001'):
                landmarks['bench'] = [p[0], p[2]]
        if name.startswith('explosiveCrates'):
            obstacles.append(dict(x=p[0], z=p[2], radius=.62))
        if name.startswith('fence') and 'mesh' in model.nodes[i]:
            primitive = model.doc['meshes'][model.nodes[i]['mesh']]['primitives'][0]
            points = model.values(primitive['attributes']['POSITION'])
            low, high = min(v[0] for v in points), max(v[0] for v in points)
            for part in range(max(2, math.ceil((high-low)*SCALE/.5))+1):
                divisions = max(2, math.ceil((high-low)*SCALE/.5))
                q = local(point(model.world[i],[low+(high-low)*part/divisions,0,0]))
                obstacles.append(dict(x=q[0],z=q[2],radius=.24))
        if name.startswith('bridge'):
            child = next((j for j in model.nodes[i].get('children', []) if model.nodes[j].get('name', '').startswith('cuboid')), None)
            if child is not None:
                m = model.world[child]
                center = local(point(m,[0,0,0]))
                scale = [math.sqrt(sum(m[k][j]**2 for k in range(3)))*SCALE for j in range(3)]
                bridges.append(dict(x=center[0], z=center[2], width=scale[0], length=scale[2], angle=math.atan2(m[2][0],m[0][0]), height=.13))
        if path.startswith('areas/'):
            for j in model.descendants(i):
                n = model.nodes[j].get('name', '')
                q = local(point(model.world[j],[0,0,0]))
                if n == 'refKioskInteractivePoint':
                    landmarks['letter'] = [q[0], q[2]]
                if j not in model.omit and 'physical' in n.lower() and 'mesh' in model.nodes[j] and not n.startswith('refLetters'):
                    obstacles.append(dict(x=q[0],z=q[2],radius=1.05))

bark_start = len(vertices)
for kind, pink in [('cherryTrees', True), ('oakTrees', False), ('birchTrees', False)]:
    refs = Glb(f'{kind}/{kind}References.glb')
    visual = Glb(f'{kind}/{kind}Visual.glb')
    body = next(i for i,n in enumerate(visual.nodes) if n.get('name','').startswith('treeBody'))
    for i, position in roots(refs):
        p = local(position)
        append_node(visual, body, transform=mul(refs.world[i],visual.world[body]),bark=True)
        obstacles.append(dict(x=p[0],z=p[2],radius=.26))
        for j,n in enumerate(visual.nodes):
            if not n.get('name','').startswith('treeLeaves'):
                continue
            matrix = mul(refs.world[i], visual.world[j])
            center = local(point(matrix,[0,0,0]))
            radius = math.sqrt(sum(matrix[k][0]**2 for k in range(3)))*SCALE
            foliage.append(dict(center=center, radius=radius, pink=pink,kind=kind))
bark_end = len(vertices)

# Petals collect around the original cherry trees rather than across the roads everywhere.
petal_rng=random.Random(1225)
for cluster in foliage:
    if not cluster['pink']:
        continue
    cx,_,cz=cluster['center']
    for _ in range(9):
        angle=petal_rng.random()*math.tau;radius=petal_rng.random()*cluster['radius']*1.6
        x,z=cx+math.cos(angle)*radius,cz+math.sin(angle)*radius
        if terrain_at(x/SCALE+ORIGIN[0],z/SCALE+ORIGIN[1])[2]>.08:
            continue
        size=.07+petal_rng.random()*.08
        for ids in [(0,1,2),(0,2,3)]:
            petal=[[x-size,.035,z],[x,.04,z-size*.55],[x+size,.035,z],[x,.04,z+size*.55]]
            emit([petal[j] for j in ids],[[.63,.33,.68]]*3)

bushes = Glb('bushes/bushesReferences.glb')
for i,position in roots(bushes):
    matrix = bushes.world[i]
    radius = math.sqrt(sum(matrix[k][0]**2 for k in range(3)))*SCALE
    foliage.append(dict(center=local(position),radius=radius*.72,pink=False))

flower_start = len(vertices)
flower_rng = random.Random(2025)
flowers = Glb('flowers/flowersReferences.glb')
for i, position in roots(flowers):
    cx, _, cz = local(position)
    for _ in range(5):
        fx = cx + (flower_rng.random() - .5) * 3.6
        fz = cz + (flower_rng.random() - .5) * 3.6
        if terrain_at(fx/SCALE+ORIGIN[0], fz/SCALE+ORIGIN[1])[2] > .08:
            continue
        tint = lit([1.0, .95, .98] if flower_rng.random() > .28 else [.98, .76, .87])
        for k in range(4):
            ang = k * math.tau / 4 + flower_rng.random() * .5
            r = .12 + flower_rng.random() * .16
            px, pz = fx + math.cos(ang)*r, fz + math.sin(ang)*r
            h = .18 + flower_rng.random() * .18
            s = .09
            emit([[px-s, h, pz], [px+s, h, pz+s*.4], [px, h+.09, pz-s]], [tint]*3)
flower_end = len(vertices)

respawns = {}
respawn_model = Glb('respawns/respawnsReferences.glb')
for i, position in roots(respawn_model):
    nm = respawn_model.nodes[i].get('name', '')
    p = local(position)
    respawns[nm] = [round(p[0], 3), round(p[2], 3)]

# Reuse the source's sculpted letters for the gift's own foreground title.
letters = Glb('areas/areas.glb')
glyph_nodes = {'O':35,'R':41,'U':39,'S':33}
cursor = 0
for char in '1 YEAR':
    if char == ' ':
        cursor += .55
        continue
    glyph = []
    if char in '1YEA':
        strokes={'1':[(.43,0,.43,1.6),(.08,1.3,.43,1.6),(.08,.12,.84,.12)],
                 'Y':[(.53,0,.53,.78),(.53,.78,.05,1.6),(.53,.78,1.01,1.6)],
                 'E':[(.15,0,.15,1.6),(.15,.15,1.05,.15),(.15,.8,.92,.8),(.15,1.45,1.05,1.45)],
                 'A':[(.1,0,.57,1.6),(1.04,0,.57,1.6),(.3,.57,.84,.57)]}
        for ax,ay,bx,by in strokes[char]:
            dx,dy=bx-ax,by-ay;length=math.hypot(dx,dy);nx,ny=-dy/length*.14,dx/length*.14
            outline=[(ax+nx,ay+ny),(bx+nx,by+ny),(bx-nx,by-ny),(ax-nx,ay-ny)]
            corners = [[x,y,z] for z in [-.22,.22] for x,y in outline]
            for a,b,c,d in [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]:
                for tri in [(a,b,c),(a,c,d)]:
                    emit([corners[j] for j in tri],[[.53,.48,.86]]*3,glyph)
    else:
        append_node(letters,glyph_nodes[char],destination=glyph,transform=IDENTITY,filter_letters=False)
        low=[min(glyph[k::6]) for k in range(3)]
        high=[max(glyph[k::6]) for k in range(3)]
        scale=1.6/(high[1]-low[1])
        for i in range(0,len(glyph),6):
            glyph[i:i+3]=[(glyph[i]-low[0])*scale,(glyph[i+1]-low[1])*scale,(glyph[i+2]-(high[2]+low[2])/2)*scale]
    width=max(glyph[0::6])-min(glyph[0::6])
    for i in range(0,len(glyph),6):
        x,y,z=glyph[i:i+3]
        angle=.436332
        pos=local([38.0+(cursor+x)*math.cos(angle)+z*math.sin(angle),y+.025,44.4-(cursor+x)*math.sin(angle)+z*math.cos(angle)])
        vertices.extend(pos+glyph[i+3:i+6])
    p=local([38.0+(cursor+width/2)*math.cos(.436332),0,44.4-(cursor+width/2)*math.sin(.436332)])
    obstacles.append(dict(x=p[0],z=p[2],radius=width*SCALE*.48))
    cursor += width+.18

heart=interaction_points['heart'];hx,hz=heart['x'],heart['z']
heart_start=len(vertices)
outline=[]
for i in range(48):
    t=i*math.tau/48
    outline.append((math.sin(t)**3*1.9,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16*1.9+3.3))
for i,(x,y) in enumerate(outline):
    nx,ny=outline[(i+1)%len(outline)]
    for z,reverse in [(-.36,False),(.36,True)]:
        points=[[hx,3.3,hz+z],[hx+x,y,hz+z],[hx+nx,ny,hz+z]]
        emit(points[::-1] if reverse else points,[[.92,.18,.49]]*3)
    a,b,c,d=[hx+x,y,hz-.36],[hx+nx,ny,hz-.36],[hx+nx,ny,hz+.36],[hx+x,y,hz+.36]
    emit([a,b,c],[[.5,.08,.35]]*3);emit([a,c,d],[[.5,.08,.35]]*3)
obstacles.append(dict(x=hx,z=hz,radius=1.3))
heart_end=len(vertices)

# Convert the actual red vehicle into the five-part geometry used by the existing renderer.
vehicle = Glb('vehicle/default.glb')
body = []
chassis = next(i for i,n in enumerate(vehicle.nodes) if n.get('name','').startswith('chassis'))
append_node(vehicle, chassis, destination=body)
for i in range(0,len(body),6):
    x,y,z = body[i:i+3]
    body[i:i+3] = [z*SCALE,y*SCALE,-x*SCALE]
wheel_root = next(i for i,n in enumerate(vehicle.nodes) if n.get('name','').startswith('wheelContainer'))
wheel = []
cylinder = next(i for i in vehicle.nodes[wheel_root]['children'] if vehicle.nodes[i].get('name','').startswith('wheelCylinder'))
append_node(vehicle,cylinder,destination=wheel)
fixed = []
for child in vehicle.nodes[wheel_root]['children']:
    if child != cylinder:
        if vehicle.nodes[child].get('name','').startswith('wheelSuspension'):
            node = dict(vehicle.nodes[child]);node['scale'] = [1,.20,1]
            append_node(vehicle,child,destination=fixed,transform=mul(vehicle.world[wheel_root],trs(node)))
        else:
            append_node(vehicle,child,destination=fixed)
center = point(vehicle.world[wheel_root],[0,0,0])
wheels = []
for front in [True,False]:
    for side in [-1,1]:
        out=[]
        for i in range(0,len(wheel),6):
            x,y,z=wheel[i:i+3]
            out.extend([-side*(z-center[2])*SCALE,(y-center[1])*SCALE,-(x-center[0])*SCALE,*wheel[i+3:i+6]])
        wheels.append(out)
        for i in range(0,len(fixed),6):
            x,y,z = fixed[i:i+3]
            body.extend([side*1.08-side*(z-center[2])*SCALE,.56+(y-center[1])*SCALE,
                         (-1.14 if front else 1.17)-(x-center[0])*SCALE,*fixed[i+3:i+6]])

def write_truck():
    blob=bytearray();views=[];accessors=[];meshes=[];nodes=[]
    for name, data in zip(['body','wheel0','wheel1','wheel2','wheel3'],[body,*wheels]):
        attrs={}
        for attr,start in [('POSITION',0),('COLOR_0',3)]:
            values=[data[i+j] for i in range(0,len(data),6) for j in range(start,start+3)]
            offset=len(blob);blob.extend(struct.pack('<'+'f'*len(values),*values))
            views.append(dict(buffer=0,byteOffset=offset,byteLength=len(values)*4))
            a=dict(bufferView=len(views)-1,componentType=5126,count=len(values)//3,type='VEC3')
            if attr=='POSITION':
                a['min']=[min(values[k::3]) for k in range(3)];a['max']=[max(values[k::3]) for k in range(3)]
            attrs[attr]=len(accessors);accessors.append(a)
        meshes.append(dict(primitives=[dict(attributes=attrs)]));nodes.append(dict(name=name,mesh=len(meshes)-1))
    doc=dict(asset=dict(version='2.0',generator='Bruno Simon folio-2025 adaptation'),scene=0,scenes=[dict(nodes=list(range(5)))],nodes=nodes,meshes=meshes,buffers=[dict(byteLength=len(blob))],bufferViews=views,accessors=accessors)
    raw=json.dumps(doc,separators=(',',':')).encode();raw+=b' '*((-len(raw))%4);blob+=b'\0'*((-len(blob))%4)
    result=struct.pack('<4sII',b'glTF',2,28+len(raw)+len(blob))+struct.pack('<I4s',len(raw),b'JSON')+raw+struct.pack('<I4s',len(blob),b'BIN\0')+blob
    (DEST/'reference-truck.glb').write_bytes(result)


write_truck()
assert len(vertices)%18 == 0 and all(math.isfinite(n) for n in vertices)
assert len(lights)>4 and len(foliage)>10 and len(bridges)==2
assert math.dist(landmarks['bench'],[-2.1808243,-2.5853832])<.01
data=dict(vertexData=base64.b64encode(array('f',vertices).tobytes()).decode(),soilEnd=soil_end,
          barkStart=bark_start,barkEnd=bark_end,waterStart=water_start,waterEnd=water_end,lights=lights,obstacles=obstacles,
          foliage=foliage,bridges=bridges,landmarks=landmarks,areas=areas,colliders=colliders,
          interactions=interaction_points,bowling=bowling,title='1 YEAR',removedNodes=removed_nodes,heartStart=heart_start,heartEnd=heart_end,
          flowerStart=flower_start,flowerEnd=flower_end,waterfallRanges=waterfall_ranges,fireRanges=fire_ranges,respawns=respawns,
          terrain=dict(minX=min_x,minZ=min_z,step=step,count=count),
          truck=dict(body=[round(v,5) for v in body],wheels=[[round(v,5) for v in wheel] for wheel in wheels]))
mask = Image.open(SOURCE/'foliage/foliageSDF.png').convert('L')
data['foliageMask'] = dict(width=mask.width,height=mask.height,bytes=list(mask.tobytes()))
floor_mask = slabs.convert('L').resize((256,256))
data['floorMask'] = dict(width=256,height=256,bytes=list(floor_mask.tobytes()))
data['terrainMask'] = dict(width=terrain.width,height=terrain.height,base64=base64.b64encode(terrain.convert('RGBA').tobytes()).decode())
decode = '''
const decodeReferenceBytes = encoded => Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
REFERENCE_SCENE.vertices = new Float32Array(decodeReferenceBytes(REFERENCE_SCENE.vertexData).buffer);
REFERENCE_SCENE.terrainMask.bytes = decodeReferenceBytes(REFERENCE_SCENE.terrainMask.base64);
delete REFERENCE_SCENE.vertexData;
delete REFERENCE_SCENE.terrainMask.base64;
'''
(DEST/'reference-scene.js').write_text('const REFERENCE_SCENE='+json.dumps(data,separators=(',',':'))+';\n'+decode,encoding='utf-8')
license_dir=DEST/'licenses';license_dir.mkdir(exist_ok=True)
(license_dir/'folio-2025-MIT.txt').write_text((SOURCE.parent/'license.md').read_text(),encoding='utf-8')
print(f'Imported {len(vertices)//18:,} triangles, {len(foliage)} leaf clusters, {len(lights)} lights, {len(bridges)} bridges.')
print('Landmarks:',landmarks)
