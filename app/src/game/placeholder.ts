import { hex, mix, type Rgb } from '../engine/color.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import type { Scene } from './scene.ts'

// Pass 0 placeholder (specs/passes/P00-scaffold.md): proves the pipeline from framebuffer to an
// installed phone screen, and that taps land where the finger is. Not game content; Pass 1 replaces
// it. Its colours are placeholder art, not the spec's palette.

const WALL_TOP = hex('#2b2118')
const WALL_BOTTOM = hex('#0c0907')
const FRAME = hex('#f0d070')
// The tap marker. Exported so the e2e test can look for it at the tapped game pixel.
export const MARKER: Rgb = hex('#e8dcc0')

export function createPlaceholder(): Scene {
  let knock = 0
  let time = 0
  let lastTap: { x: number; y: number } | null = null
  return {
    update(dt) {
      time += dt
      knock = Math.max(0, knock - dt)
    },
    draw(fb: Framebuffer) {
      for (let y = 0; y < fb.height; y += 1) {
        const t = y / (fb.height - 1)
        for (let x = 0; x < fb.width; x += 1) {
          fb.dither(x, y, WALL_TOP, WALL_BOTTOM, t)
        }
      }
      // An empty frame; a tap knocks it and it swings back to rest over one second.
      const sway = Math.round(Math.cos(time * 9) * 6 * knock)
      const left = 50 + sway
      const top = 100
      const shade = mix(FRAME, WALL_TOP, 0.25)
      fb.rect(left, top, 80, 4, FRAME)
      fb.rect(left, top + 56, 80, 4, shade)
      fb.rect(left, top, 4, 60, FRAME)
      fb.rect(left + 76, top, 4, 60, shade)
      // A small cross where the last tap landed.
      if (lastTap) {
        const cx = Math.floor(lastTap.x)
        const cy = Math.floor(lastTap.y)
        for (let d = -2; d <= 2; d += 1) {
          fb.set(cx + d, cy, MARKER)
          fb.set(cx, cy + d, MARKER)
        }
      }
    },
    tap(x, y) {
      knock = 1
      time = 0
      lastTap = { x, y }
    },
  }
}
