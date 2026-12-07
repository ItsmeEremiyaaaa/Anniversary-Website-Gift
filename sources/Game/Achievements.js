import { uniform } from 'three/tsl'
import { Events } from './Events.js'

export class Achievements
{
    constructor()
    {
        this.events = new Events()
        this.groups = new Map()
        this.globalProgress = {
            achieved: false,
            achievedCount: 0,
            totalCount: 1,
            ratioUniform: uniform(1)
        }
        this.rewards = {
            default: { name: 'red' },
            current: { name: 'red' }
        }
        this.sounds = {
            achieve: { play() {} },
            paint: { play() {} }
        }
    }

    setProgress() {}
    addProgress() {}
    reset() {}
}
