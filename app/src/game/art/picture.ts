import { bayer, mix, type Rgb } from '../../engine/color.ts'
import type { Framebuffer } from '../../engine/framebuffer.ts'
import type { FordAt } from './ford.ts'
import { smooth } from './light.ts'
import { painting, PICTURE } from './painting.ts'
import { INK, RAMPS, tone } from './palette.ts'
import { reflection } from './reflection.ts'

// specs/features/F02-picture-level.md F02-R2, F02-R7, F02-R12; specs/03-art-direction.md AR-06,
// AR-07. The picture hangs 14 px below the nail on a wire and turns about the nail. The tilt is in
// degrees; positive turns it clockwise.

export const NAIL = [90, 92] as const
const DROP = 14 // from the nail to the top of the frame
const WIRE_INSET = 14
const SHADOW = [3, 4] as const
const TAP_MARGIN = 4 // F02-R7

export interface Placement {
  readonly cx: number
  readonly cy: number
  readonly cos: number
  readonly sin: number
}

// Where the picture's centre is at this tilt.
export function placement(tilt: number): Placement {
  const a = (tilt * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  const r = DROP + PICTURE.height / 2
  return { cx: NAIL[0] - sin * r, cy: NAIL[1] + cos * r, cos, sin }
}

// A screen point in the picture's own upright coordinates, from its centre.
function toPicture(p: Placement, x: number, y: number): readonly [number, number] {
  const dx = x - p.cx
  const dy = y - p.cy
  return [p.cos * dx + p.sin * dy, -p.sin * dx + p.cos * dy]
}

// F02-R7: inside the frame, turned with it, or within 4 px of its edge.
export function hitsPicture(tilt: number, x: number, y: number): boolean {
  const [u, v] = toPicture(placement(tilt), x, y)
  return (
    Math.abs(u) <= PICTURE.width / 2 + TAP_MARGIN && Math.abs(v) <= PICTURE.height / 2 + TAP_MARGIN
  )
}

// A point given in the picture's upright coordinates, on screen.
function toScreen(p: Placement, u: number, v: number): readonly [number, number] {
  return [p.cx + p.cos * u - p.sin * v, p.cy + p.sin * u + p.cos * v]
}

const DUSK: Rgb = [34, 38, 48] // the silhouette's colour, mixed in by half
const RIM: Rgb = [255, 236, 190] // window light catching his edge

// The shadow, the wire and nail, the picture, and the glass with the room and Robert Ford in it.
export function drawPicture(
  fb: Framebuffer,
  tilt: number,
  ford: FordAt,
  seconds: number,
): Placement {
  const p = placement(tilt)
  const { width: w, height: h, frame } = PICTURE
  // A soft shadow, 3 px right and 4 px down, a pixel bigger all round. Only the box the turned
  // shadow can reach is visited, and pixels are mixed in place: this runs every frame.
  const halfW = w / 2 + 1
  const halfH = h / 2 + 1
  const sx = p.cx + SHADOW[0]
  const sy = p.cy + SHADOW[1]
  const reach = Math.ceil(Math.hypot(halfW, halfH)) + 1
  const px = fb.pixels
  for (let y = Math.max(0, Math.floor(sy - reach)); y < Math.min(fb.height, sy + reach); y += 1) {
    for (let x = Math.max(0, Math.floor(sx - reach)); x < Math.min(fb.width, sx + reach); x += 1) {
      const dx = x + 0.5 - sx
      const dy = y + 0.5 - sy
      const u = p.cos * dx + p.sin * dy
      const v = -p.sin * dx + p.cos * dy
      if (Math.abs(u) <= halfW && Math.abs(v) <= halfH) {
        const i = (y * fb.width + x) * 4
        for (let k = 0; k < 3; k += 1) {
          const c = px[i + k] ?? 0
          px[i + k] = c + ((INK[k] ?? 0) - c) * 0.55
        }
        px[i + 3] = 255
      }
    }
  }
  // The wire to two points 14 px in from the frame's top corners, and the nail.
  const [lx, ly] = toScreen(p, -w / 2 + WIRE_INSET, -h / 2)
  const [rx, ry] = toScreen(p, w / 2 - WIRE_INSET, -h / 2)
  fb.line(NAIL[0], NAIL[1], lx, ly, tone(RAMPS.wall, 0))
  fb.line(NAIL[0], NAIL[1], rx, ry, tone(RAMPS.wall, 0))
  fb.rect(NAIL[0] - 1, NAIL[1] - 1, 3, 2, tone(RAMPS.gold, 1))
  fb.set(NAIL[0], NAIL[1] - 1, tone(RAMPS.gold, 4))
  // The glass, over the canvas only.
  const room = reflection(fb.width, fb.height, p.cx, p.cy, ford, seconds)
  fb.blitRotated(painting(), p.cx, p.cy, (tilt * Math.PI) / 180, (x, y, sx, sy, color) => {
    if (sx < frame || sy < frame || sx >= w - frame || sy >= h - frame) return color
    const i = y * fb.width + x
    const glare = 0.13 * smooth(10, 0, Math.abs(sx - sy * 0.9 - 70))
    const r = (room.light[i] ?? 0) * 0.6 + glare
    let c: Rgb = [
      255 - (255 - color[0]) * (1 - r),
      255 - (255 - color[1]) * (1 - r),
      255 - (255 - color[2]) * (1 - r),
    ]
    if (room.figure[i]) {
      c = mix(c, DUSK, 0.5)
      const right = x + 1 < fb.width ? room.figure[i + 1] : 1
      const above = y > 0 ? room.figure[i - fb.width] : 1
      if (!right || !above) c = mix(c, RIM, 0.3)
    }
    // Posterised into steps of 12 with dither, so it stays pixel art.
    return [
      Math.round(c[0] / 12 + bayer(x, y) - 0.5) * 12,
      Math.round(c[1] / 12 + bayer(x + 1, y) - 0.5) * 12,
      Math.round(c[2] / 12 + bayer(x + 2, y) - 0.5) * 12,
    ]
  })
  return p
}
