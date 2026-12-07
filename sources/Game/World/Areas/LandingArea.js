import * as THREE from 'three/webgpu'
import { color, float, Fn, instancedArray, mix, normalWorld, positionGeometry, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { Inputs } from '../../Inputs/Inputs.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import { Area } from './Area.js'
import gsap from 'gsap'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'

export class LandingArea extends Area
{
    constructor(model)
    {
        super(model)

        this.localTime = uniform(0)

        this.setLetters()
        this.setKiosk()
        this.setControls()
        this.setBonfire()
        this.setAchievement()
    }

    setLetters()
    {
        const references = this.references.items.get('letters')

        // Remove original BRUNO SIMON letters from scene & physics
        for(const reference of references)
        {
            const object = reference.userData.object
            if(object)
            {
                object.reseting = true
                this.game.objects.disable(object)
                for(const [key, value] of this.game.objects.list.entries())
                {
                    if(value === object)
                    {
                        this.game.objects.list.delete(key)
                        break
                    }
                }
            }
            reference.removeFromParent()
        }

        // Compute exact word line and orientation using local +X right vector
        const baseQuat = references[0].quaternion.clone()
        const rightDir = new THREE.Vector3(1, 0, 0).applyQuaternion(baseQuat)
        let leftPos = references[references.length - 1].position.clone()
        let rightPos = references[0].position.clone()
        if(rightPos.clone().sub(leftPos).dot(rightDir) < 0)
        {
            const tmp = leftPos
            leftPos = rightPos
            rightPos = tmp
        }

        const buildLetterGeometry = (char) =>
        {
            const s = new THREE.Shape()
            const w = 0.95
            const h = 1.4
            const hw = w * 0.5
            const hh = h * 0.5
            const t = 0.25

            if(char === '1')
            {
                s.moveTo(-0.14, -hh)
                s.lineTo(0.16, -hh)
                s.lineTo(0.16, hh)
                s.lineTo(-0.08, hh)
                s.lineTo(-0.34, hh - 0.34)
                s.lineTo(-0.14, hh - 0.48)
                s.closePath()
            }
            else if(char === 'Y')
            {
                s.moveTo(-t * 0.55, -hh)
                s.lineTo(t * 0.55, -hh)
                s.lineTo(t * 0.55, -0.02)
                s.lineTo(hw, hh)
                s.lineTo(hw - t, hh)
                s.lineTo(0, 0.2)
                s.lineTo(-hw + t, hh)
                s.lineTo(-hw, hh)
                s.lineTo(-t * 0.55, -0.02)
                s.closePath()
            }
            else if(char === 'E')
            {
                s.moveTo(-hw, -hh)
                s.lineTo(hw, -hh)
                s.lineTo(hw, -hh + t)
                s.lineTo(-hw + t, -hh + t)
                s.lineTo(-hw + t, -t * 0.5)
                s.lineTo(hw - 0.12, -t * 0.5)
                s.lineTo(hw - 0.12, t * 0.5)
                s.lineTo(-hw + t, t * 0.5)
                s.lineTo(-hw + t, hh - t)
                s.lineTo(hw, hh - t)
                s.lineTo(hw, hh)
                s.lineTo(-hw, hh)
                s.closePath()
            }
            else if(char === 'A')
            {
                s.moveTo(-hw, -hh)
                s.lineTo(-hw + t, -hh)
                s.lineTo(-0.18, -0.18)
                s.lineTo(0.18, -0.18)
                s.lineTo(hw - t, -hh)
                s.lineTo(hw, -hh)
                s.lineTo(0.16, hh)
                s.lineTo(-0.16, hh)
                s.closePath()

                const hole = new THREE.Path()
                hole.moveTo(-0.13, 0.05)
                hole.lineTo(0.13, 0.05)
                hole.lineTo(0, 0.44)
                hole.closePath()
                s.holes.push(hole)
            }
            else // 'R'
            {
                s.moveTo(-hw, -hh)
                s.lineTo(-hw + t, -hh)
                s.lineTo(-hw + t, -0.06)
                s.lineTo(0.02, -0.06)
                s.lineTo(hw - t * 0.35, -hh)
                s.lineTo(hw, -hh)
                s.lineTo(0.24, 0.02)
                s.lineTo(hw, 0.22)
                s.lineTo(hw, hh - 0.12)
                s.lineTo(hw - 0.18, hh)
                s.lineTo(-hw, hh)
                s.closePath()

                const hole = new THREE.Path()
                hole.moveTo(-hw + t, 0.16)
                hole.lineTo(hw - t, 0.16)
                hole.lineTo(hw - t, hh - t)
                hole.lineTo(-hw + t, hh - t)
                hole.closePath()
                s.holes.push(hole)
            }

            const geom = new THREE.ExtrudeGeometry(s, {
                depth: 0.42,
                bevelEnabled: true,
                bevelThickness: 0.03,
                bevelSize: 0.025,
                bevelSegments: 2
            })
            geom.center()
            return geom
        }

        const chars = [
            { char: '1', t: 0.16, colorHex: '#ff8fb8' },
            { char: 'Y', t: 0.38, colorHex: '#fff0dc' },
            { char: 'E', t: 0.54, colorHex: '#fff0dc' },
            { char: 'A', t: 0.70, colorHex: '#fff0dc' },
            { char: 'R', t: 0.86, colorHex: '#fff0dc' }
        ]

        for(const item of chars)
        {
            const pos = leftPos.clone().lerp(rightPos, item.t)
            const mesh = new THREE.Mesh(
                buildLetterGeometry(item.char),
                new MeshDefaultMaterial({ colorNode: color(item.colorHex) })
            )
            mesh.name = `anniversaryLetter_${item.char}`
            mesh.position.copy(pos)
            mesh.quaternion.copy(baseQuat)

            const object = this.game.objects.add(
                {
                    model: mesh,
                    updateMaterials: false,
                    castShadow: true,
                    receiveShadow: true
                },
                {
                    type: 'dynamic',
                    position: pos,
                    rotation: baseQuat,
                    friction: 0.65,
                    restitution: 0.1,
                    mass: 0.25,
                    sleeping: true,
                    colliders: [ { shape: 'cuboid', parameters: [ 0.46, 0.72, 0.24 ], category: 'object' } ]
                }
            )

            object.physical.colliders[0].setActiveEvents(this.game.RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
            object.physical.colliders[0].setContactForceEventThreshold(5)
            object.physical.onCollision = (force, position) =>
            {
                this.game.audio.groups.get('hitBrick').playRandomNext(force, position)
            }
        }
    }

    setKiosk()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('kioskInteractivePoint')[0].position,
            'Map',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.modals.open('map')
                // interactivePoint.hide()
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

        // this.game.map.items.get('map').events.on('close', () =>
        // {
        //     interactivePoint.show()
        // })
    }

    setControls()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('controlsInteractivePoint')[0].position,
            'How to play',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.menu.open('controls')
                interactivePoint.hide()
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

        // Menu instance
        const menuInstance = this.game.menu.items.get('controls')

        menuInstance.events.on('close', () =>
        {
            interactivePoint.show()
        })

        menuInstance.events.on('open', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
                menuInstance.tabs.goTo('gamepad')
            else if(this.game.inputs.mode === Inputs.MODE_MOUSEKEYBOARD)
                menuInstance.tabs.goTo('mouse-keyboard')
            else if(this.game.inputs.mode === Inputs.MODE_TOUCH)
                menuInstance.tabs.goTo('touch')
        })
    }

    setBonfire()
    {
        const position = this.references.items.get('bonfireHashes')[0].position

        // Particles
        let particles = null
        {
            const emissiveMaterial = this.game.materials.getFromName('emissiveOrangeRadialGradient')
    
            const count = 30
            const elevation = uniform(5)
            const positions = new Float32Array(count * 3)
            const scales = new Float32Array(count)
    
    
            for(let i = 0; i < count; i++)
            {
                const i3 = i * 3
    
                const angle = Math.PI * 2 * Math.random()
                const radius = Math.pow(Math.random(), 1.5) * 1
                positions[i3 + 0] = Math.cos(angle) * radius
                positions[i3 + 1] = Math.random()
                positions[i3 + 2] = Math.sin(angle) * radius
    
                scales[i] = 0.02 + Math.random() * 0.06
            }
            
            const positionAttribute = instancedArray(positions, 'vec3').toAttribute()
            const scaleAttribute = instancedArray(scales, 'float').toAttribute()
    
            const material = new THREE.SpriteNodeMaterial()
            material.outputNode = emissiveMaterial.outputNode
    
            const progress = float(0).toVar()
    
            material.positionNode = Fn(() =>
            {
                const newPosition = positionAttribute.toVar()
                progress.assign(newPosition.y.add(this.localTime.mul(newPosition.y)).fract())
    
                newPosition.y.assign(progress.mul(elevation))
                newPosition.xz.addAssign(this.game.wind.direction.mul(progress))
    
                const progressHide = step(0.8, progress).mul(100)
                newPosition.y.addAssign(progressHide)
                
                return newPosition
            })()
            material.scaleNode = Fn(() =>
            {
                const progressScale = progress.remapClamp(0.5, 1, 1, 0)
                return scaleAttribute.mul(progressScale)
            })()
    
            const geometry = new THREE.CircleGeometry(0.5, 8)
    
            particles = new THREE.Mesh(geometry, material)
            particles.visible = false
            particles.position.copy(position)
            particles.count = count
            this.game.scene.add(particles)
        }

        // Hashes
        {
            const alphaNode = Fn(() =>
            {
                const baseUv = uv(1)
                const distanceToCenter = baseUv.sub(0.5).length()
    
                const voronoi = texture(
                    this.game.noises.voronoi,
                    baseUv
                ).g
    
                voronoi.subAssign(distanceToCenter.remap(0, 0.5, 0.3, 0))
    
                return voronoi
            })()
    
            const material = new MeshDefaultMaterial({
                colorNode: color(0x6F6A87),
                alphaNode: alphaNode,
                hasWater: false,
                hasLightBounce: false
            })
    
            const mesh = this.references.items.get('bonfireHashes')[0]
            mesh.material = material
        }

        // Burn
        const burn = this.references.items.get('bonfireBurn')[0]
        burn.visible = false

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('bonfireInteractivePoint')[0].position,
            'Reset',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.reset()

                gsap.delayedCall(2, () =>
                {
                    // Bonfire
                    particles.visible = true
                    burn.visible = true
                    this.game.ticker.wait(2, () =>
                    {
                        particles.geometry.boundingSphere.center.y = 2
                        particles.geometry.boundingSphere.radius = 2
                    })

                    // Sound
                    this.game.audio.groups.get('campfire').items[0].positions.push(position)
                })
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

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'landing')
        })
        this.events.on('boundingOut', () =>
        {
            this.game.achievements.setProgress('landingLeave', 1)
        })
    }

    update()
    {
        this.localTime.value += this.game.ticker.deltaScaled * 0.1
    }
}