import type { Framebuffer } from '../../engine/framebuffer.ts'
import type { Random } from '../../engine/random.ts'
import { WIDTH } from '../screen.ts'
import { lightAt } from './light.ts'

// specs/03-art-direction.md AR-08: 26 motes drift slowly down through the upper room, brighter
// where the light is.

export interface Mote {
  x: number
  y: number
  readonly vx: number
  readonly vy: number
  readonly alpha: number
}

const MOTES = 26
const BOTTOM = 250
const GLOW = [255, 238, 200] as const

export function makeDust(random: Random): Mote[] {
  return Array.from({ length: MOTES }, () => ({
    x: random() * WIDTH,
    y: random() * 240,
    vx: (random() - 0.5) * 2,
    vy: 1 + random() * 2,
    alpha: 0.35 + random() * 0.5,
  }))
}

export function driftDust(dust: Mote[], dt: number, random: Random): void {
  for (const mote of dust) {
    mote.x += mote.vx * dt
    mote.y += mote.vy * dt
    if (mote.y > BOTTOM) {
      mote.y = 0
      mote.x = random() * WIDTH
    }
    if (mote.x < 0) mote.x += WIDTH
    if (mote.x >= WIDTH) mote.x -= WIDTH
  }
}

export function drawDust(fb: Framebuffer, dust: readonly Mote[]): void {
  for (const mote of dust) {
    const x = Math.floor(mote.x)
    const y = Math.floor(mote.y)
    fb.blend(x, y, GLOW, mote.alpha * lightAt(x, y))
  }
}
