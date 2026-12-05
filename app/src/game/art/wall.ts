import { shade, type Rgb } from '../../engine/color.ts'
import { Framebuffer } from '../../engine/framebuffer.ts'
import { HEIGHT, WIDTH } from '../screen.ts'
import { lightAt } from './light.ts'
import { RAMPS } from './palette.ts'

// specs/03-art-direction.md AR-05: crown moulding (rows 0 to 8), striped wallpaper with a small
// staggered fleur print, a chair rail at y = 252 and panelled wainscot below it.

export const CHAIR_RAIL = 252
const MOULDING_ROWS = 9

const FLEUR = ['...#...', '..###..', '.#.#.#.', '#..#..#', '.#.#.#.', '...#...', '..#.#..']

function wallPixel(x: number, y: number): Rgb {
  let level = lightAt(x, y)
  if (y < MOULDING_ROWS) {
    level = level * 0.8 + (y === 7 ? 0.25 : 0) - (y === 8 ? 0.2 : 0)
    return shade(RAMPS.wood, level, x, y)
  }
  if (y >= CHAIR_RAIL) {
    if (y < CHAIR_RAIL + 5) {
      level += y === CHAIR_RAIL ? 0.35 : y === CHAIR_RAIL + 4 ? -0.15 : 0.12
    } else {
      // Panels 44 px apart, 60 px tall: a dark top-left edge and a light bottom-right one.
      const px = (x + 3) % 44
      const py = y - CHAIR_RAIL - 12
      if (px > 5 && px < 40 && py > 0 && py < 60) {
        level += px === 6 || py === 1 ? -0.12 : px === 39 || py === 59 ? 0.12 : 0.04
      }
      level *= 0.85
    }
    return shade(RAMPS.wood, level, x, y)
  }
  // Paper: a pair of stripes every 24 px, a fleur between them, staggered every other column.
  let ramp = RAMPS.wall
  const sx = (x + 4) % 24
  if (sx === 0 || sx === 3) ramp = RAMPS.motif
  const column = Math.floor((x + 4) / 24)
  const my = (y + (column % 2) * 14) % 28
  const mx = sx - 9
  if (FLEUR[my - 4]?.[mx] === '#') {
    ramp = RAMPS.motif
    level += 0.05
  }
  // Age: faint blotches.
  level += 0.03 * Math.sin(x * 0.11 + y * 0.07) * Math.sin(y * 0.05)
  return shade(ramp, level, x, y)
}

let cached: Framebuffer | null = null

// The wall never changes, so it is drawn once and copied each frame.
export function wall(): Framebuffer {
  if (!cached) {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        fb.set(x, y, wallPixel(x, y))
      }
    }
    cached = fb
  }
  return cached
}
