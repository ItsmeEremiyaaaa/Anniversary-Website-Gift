import * as THREE from 'three/webgpu'
import { color } from 'three/tsl'
import { Game } from '../Game.js'
import { InstancedGroup } from '../InstancedGroup.js'
import { InteractivePoints } from '../InteractivePoints.js'
import { MeshDefaultMaterial } from '../Materials/MeshDefaultMaterial.js'

export class Benches
{
    constructor()
    {
        this.game = Game.getInstance()

        // Base and references
        const [ base, references ] = InstancedGroup.getBaseAndReferencesFromInstances(this.game.resources.benchesModel.scene.children)
        base.castShadow = true
        base.receiveShadow = true
        base.frustumCulled = true

        // Descriptions > To extract colliders
        const descriptions = this.game.objects.getFromModel(base, {}, {})
        
        // Update materials 
        this.game.materials.updateObject(base)

        // Objects
        this.objects = []
        for(const reference of references)
        {
            this.objects.push(this.game.objects.add(
                {
                    model: reference,
                    updateMaterials: false,
                    parent: null,
                },
                {
                    type: 'dynamic',
                    position: reference.position,
                    rotation: reference.quaternion,
                    friction: 0.7,
                    mass: 0.1,
                    sleeping: true,
                    colliders: descriptions[1].colliders,
                    waterGravityMultiplier: - 1,
                    contactThreshold: 10,
                    onCollision: (force, position) =>
                    {
                        // this.game.audio.groups.get('hitMetal').playRandomNext(force, position)
                    }
                },
            ))
        }


        // Add 3D Book on the bench closest to the starting area
        if(references.length)
        {
            let closest = references[0]
            let bestDist = closest.position.lengthSq()
            for(const ref of references)
            {
                const d = ref.position.lengthSq()
                if(d < bestDist)
                {
                    bestDist = d
                    closest = ref
                }
            }

            const bookGroup = new THREE.Group()
            const coverMat = new MeshDefaultMaterial({ colorNode: color('#4a2545') })
            const spineMat = new MeshDefaultMaterial({ colorNode: color('#341931') })
            const pagesMat = new MeshDefaultMaterial({ colorNode: color('#fff4ea') })
            const goldMat = new MeshDefaultMaterial({ colorNode: color('#ffb380') })
            const ribbonMat = new MeshDefaultMaterial({ colorNode: color('#ff4d79') })

            // Bottom cover
            const bottomCover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.52), coverMat)
            bottomCover.castShadow = true
            bookGroup.add(bottomCover)

            // Thick layered cream page block
            const pages = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.095, 0.46), pagesMat)
            pages.position.set(0.015, 0.06, 0)
            pages.castShadow = true
            bookGroup.add(pages)

            // Top cover
            const topCover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.52), coverMat)
            topCover.position.y = 0.12
            topCover.castShadow = true
            bookGroup.add(topCover)

            // Rounded spine on the left edge
            const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.52, 12), spineMat)
            spine.rotation.x = Math.PI * 0.5
            spine.position.set(-0.33, 0.06, 0)
            spine.castShadow = true
            bookGroup.add(spine)

            // Gold spine bands & cover border plaque
            for(const bz of [-0.17, 0, 0.17])
            {
                const band = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), goldMat)
                band.rotation.x = Math.PI * 0.5
                band.position.set(-0.33, 0.06, bz)
                bookGroup.add(band)
            }

            const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.24), goldMat)
            plaque.position.set(0.02, 0.142, 0)
            bookGroup.add(plaque)

            // Heart emblem on top of the cover
            const heartShape = new THREE.Shape()
            heartShape.moveTo(0, -0.07)
            heartShape.bezierCurveTo(0.02, -0.05, 0.08, -0.015, 0.08, 0.03)
            heartShape.bezierCurveTo(0.08, 0.065, 0.045, 0.085, 0.015, 0.07)
            heartShape.bezierCurveTo(0.005, 0.064, 0, 0.055, 0, 0.048)
            heartShape.bezierCurveTo(0, 0.055, -0.005, 0.064, -0.015, 0.07)
            heartShape.bezierCurveTo(-0.045, 0.085, -0.08, 0.065, -0.08, 0.03)
            heartShape.bezierCurveTo(-0.08, -0.015, -0.02, -0.05, 0, -0.07)
            const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.025, bevelEnabled: false })
            heartGeo.rotateX(-Math.PI * 0.5)
            const heartMesh = new THREE.Mesh(heartGeo, ribbonMat)
            heartMesh.position.set(0.02, 0.148, 0)
            bookGroup.add(heartMesh)

            // Bookmark ribbon
            const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.16), ribbonMat)
            ribbon.position.set(0.14, 0.05, 0.28)
            ribbon.rotation.x = 0.25
            bookGroup.add(ribbon)

            const offset = new THREE.Vector3(0, 0.54, 0).applyQuaternion(closest.quaternion)
            bookGroup.position.copy(closest.position).add(offset)
            bookGroup.quaternion.copy(closest.quaternion)
            bookGroup.rotateY(-0.22)
            this.game.scene.add(bookGroup)

            const interactivePos = bookGroup.position.clone()
            interactivePos.y += 0.35
            this.game.interactivePoints.create(
                interactivePos,
                'Our Letters',
                InteractivePoints.ALIGN_RIGHT,
                InteractivePoints.STATE_CONCEALED,
                () =>
                {
                    this.game.anniversaryUI.open('letters')
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.addItems(['interact'])
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.removeItems(['interact'])
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.removeItems(['interact'])
                }
            )
        }

        // Instanced group
        this.instancedGroup = new InstancedGroup(references, base)

        // Tick update
        this.game.ticker.events.on('tick', () =>
        {
            for(const object of this.objects)
            {
                if(!object.physical.body.isSleeping() && object.physical.body.isEnabled())
                    object.visual.object3D.needsUpdate = true
            }
        }, 10)
    }
}