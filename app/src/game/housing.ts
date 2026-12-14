import type { Framebuffer } from '../engine/framebuffer.ts'
import type { Picture } from '../engine/image.ts'
import { HEIGHT, WIDTH } from './screen.ts'

// specs/06-architecture.md A-02: on screens with no wider picture of their own, the housing round
// the screen goes on with the screen's own picture, so a phone wider or taller than 16:9 is
// filled edge to edge. 'edges' carries each row's (and column's) edge colour out to the window's
// edge (cards, credits, the picker: flat colours); 'mirror' reflects the picture at its edges
// (a painted scene).
export type Extend = 'edges' | 'mirror'

// Where a housing pixel takes its colour from: a coordinate on the screen, 0 to size - 1.
export function extendedFrom(p: number, size: number, how: Extend): number {
  if (p >= 0 && p < size) return p
  if (how === 'edges') return p < 0 ? 0 : size - 1
  const m = p < 0 ? -p - 1 : 2 * size - 1 - p // the pixel as far inside as p is outside
  return Math.min(size - 1, Math.max(0, m))
}

// Draws `screen` (the 320 x 180 frame just drawn) into fb with its top-left corner at
// (frameX, frameY), and the housing round it as `how` says.
export function drawExtended(
  fb: Framebuffer,
  screen: Framebuffer,
  frameX: number,
  frameY: number,
  how: Extend,
): void {
  const src = screen.pixels
  const out = fb.pixels
  for (let y = 0; y < fb.height; y += 1) {
    const sy = extendedFrom(y - frameY, HEIGHT, how)
    for (let x = 0; x < fb.width; x += 1) {
      const sx = extendedFrom(x - frameX, WIDTH, how)
      const s = (sy * WIDTH + sx) * 4
      const o = (y * fb.width + x) * 4
      out[o] = src[s] ?? 0
      out[o + 1] = src[s + 1] ?? 0
      out[o + 2] = src[s + 2] ?? 0
      out[o + 3] = 255
    }
  }
}

// A cheap fingerprint of the frame, so the housing is redrawn only when the screen changes.
export function frameKey(screen: Framebuffer): number {
  const words = new Uint32Array(
    screen.pixels.buffer,
    screen.pixels.byteOffset,
    screen.pixels.length / 4,
  )
  let h = 0x811c9dc5
  for (let i = 0; i < words.length; i += 1) h = Math.imul(h ^ (words[i] ?? 0), 0x01000193)
  return h >>> 0
}

// Draws `picture` with its top-left corner at (x, y) in fb and carries its edge colours on to fb's
// edges where fb is bigger (the stakeout's ground field round the map, AR-30).
export function drawPictureExtended(fb: Framebuffer, picture: Picture, x: number, y: number): void {
  for (let j = 0; j < fb.height; j += 1) {
    const py = extendedFrom(j - y, picture.height, 'edges')
    for (let i = 0; i < fb.width; i += 1) {
      const color = picture.at(extendedFrom(i - x, picture.width, 'edges'), py)
      if (color) fb.set(i, j, color)
    }
  }
}
