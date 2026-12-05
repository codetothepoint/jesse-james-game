import { hex, mix } from '../engine/color.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import type { Scene } from './scene.ts'

// Pass 0 placeholder (specs/passes/P00-scaffold.md): proves the pipeline from framebuffer to an
// installed phone screen. It is not game content and is replaced in Pass 1.

const WALL_TOP = hex('#2b2118')
const WALL_BOTTOM = hex('#0c0907')
const FRAME = hex('#f0d070')

export function createPlaceholder(): Scene {
  let tilt = 0
  let time = 0
  return {
    update(dt) {
      time += dt
      tilt = Math.max(0, tilt - dt * 2)
    },
    draw(fb: Framebuffer) {
      for (let y = 0; y < fb.height; y += 1) {
        const t = y / (fb.height - 1)
        for (let x = 0; x < fb.width; x += 1) {
          fb.dither(x, y, WALL_TOP, WALL_BOTTOM, t)
        }
      }
      // An empty frame that sways a little and settles; a tap knocks it again.
      const sway = Math.round(Math.sin(time * 1.5) * 2 * tilt)
      const left = 50 + sway
      const top = 100
      const glow = mix(FRAME, WALL_TOP, 0.25)
      fb.rect(left, top, 80, 4, FRAME)
      fb.rect(left, top + 56, 80, 4, glow)
      fb.rect(left, top, 4, 60, FRAME)
      fb.rect(left + 76, top, 4, 60, glow)
    },
    tap() {
      tilt = 1
    },
  }
}
