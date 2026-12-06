import type { Framebuffer } from '../engine/framebuffer.ts'
import { BLACK, DARK, GREY, LIGHT, WHITE } from './colors.ts'

// The stand-in picture level, drawn in placeholder shapes (specs/03-art-direction.md AR-15).
// specs/features/F02-picture-level.md F02-R2: the picture is 96 x 64 px and hangs with its top edge
// 12 px below the nail, turning about it. Tilt is in degrees; positive turns it clockwise.

export const NAIL = [160, 30] as const
export const PICTURE = { width: 96, height: 64 } as const
const DROP = 12 // from the nail to the top of the frame
const FRAME = 4 // the frame's width
const WIRE_INSET = 12 // where the wire meets the frame's top edge, from each corner
const TAP_MARGIN = 4 // F02-R7
// F02-R5, AR-15: where the arm comes from, off-screen at the bottom right.
export const ARM_REST: readonly [number, number] = [340, 200]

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

// A point given in the picture's upright coordinates, on screen.
function toScreen(p: Placement, u: number, v: number): readonly [number, number] {
  return [p.cx + p.cos * u - p.sin * v, p.cy + p.sin * u + p.cos * v]
}

// F02-R7: inside the frame, turned with it, or within 4 px of its edge.
export function hitsPicture(tilt: number, x: number, y: number): boolean {
  const [u, v] = toPicture(placement(tilt), x, y)
  return (
    Math.abs(u) <= PICTURE.width / 2 + TAP_MARGIN && Math.abs(v) <= PICTURE.height / 2 + TAP_MARGIN
  )
}

// AR-15: on black, the wire, the nail, the picture turned by its tilt, and the arm if it is out.
export function drawStandIn(
  fb: Framebuffer,
  tilt: number,
  fingertip: readonly [number, number] | null,
): void {
  fb.clear(BLACK)
  const p = placement(tilt)
  const halfW = PICTURE.width / 2
  const halfH = PICTURE.height / 2
  for (const u of [-halfW + WIRE_INSET, halfW - WIRE_INSET]) {
    const [x, y] = toScreen(p, u, -halfH)
    fb.line(NAIL[0], NAIL[1], Math.round(x), Math.round(y), GREY)
  }
  // The picture: every pixel whose centre falls inside the turned rectangle.
  const reach = Math.ceil(Math.hypot(halfW, halfH)) + 1
  for (let y = Math.floor(p.cy - reach); y <= p.cy + reach; y += 1) {
    for (let x = Math.floor(p.cx - reach); x <= p.cx + reach; x += 1) {
      const [u, v] = toPicture(p, x + 0.5, y + 0.5)
      const inside = Math.abs(u) < halfW && Math.abs(v) < halfH
      if (!inside) continue
      const frame = Math.abs(u) >= halfW - FRAME || Math.abs(v) >= halfH - FRAME
      fb.set(x, y, frame ? LIGHT : DARK)
    }
  }
  fb.rect(NAIL[0] - 1, NAIL[1] - 1, 3, 3, WHITE)
  if (fingertip) {
    const [fx, fy] = [Math.round(fingertip[0]), Math.round(fingertip[1])]
    fb.line(ARM_REST[0], ARM_REST[1], fx, fy, LIGHT)
    fb.rect(fx - 1, fy - 1, 3, 3, WHITE)
  }
}
