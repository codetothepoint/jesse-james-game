import type { Rgb } from './color.ts'
import { bayer } from './color.ts'
import type { Framebuffer } from './framebuffer.ts'

// Images made by scripts/build-art.py into src/generated/art.ts: a palette of 0xrrggbb colours and
// one palette index a pixel, base64, row by row; index 255 is see-through. `left` and `top` place
// the image in the scene it was cut from. The engine takes the data as a parameter, so it does not
// depend on which images the game has.
export interface IndexedImage {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  readonly palette: readonly number[]
  readonly pixels: string
}

export const CLEAR = 255
const BLACK: Rgb = [0, 0, 0] // shared, so darkening a screen allocates nothing

function decodeBase64(text: string): Uint8Array {
  const binary = atob(text)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

// An image decoded once, ready to draw.
export class Picture {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  readonly #colors: Rgb[]
  readonly #indices: Uint8Array

  constructor(data: IndexedImage) {
    this.left = data.left
    this.top = data.top
    this.width = data.width
    this.height = data.height
    this.#colors = data.palette.map((n): Rgb => [(n >> 16) & 255, (n >> 8) & 255, n & 255])
    this.#indices = decodeBase64(data.pixels)
    if (this.#indices.length !== data.width * data.height) {
      throw new Error(
        `Image data is ${String(this.#indices.length)} pixels, not ${String(data.width * data.height)}`,
      )
    }
  }

  // The colour at (x, y) inside the image, or null where it is see-through.
  at(x: number, y: number): Rgb | null {
    const i = this.#indices[y * this.width + x]
    if (i === undefined || i === CLEAR) return null
    return this.#colors[i] ?? null
  }

  // Draws the image at its own place moved by (dx, dy). Mirrored, it is flipped left to right
  // within its own box.
  draw(fb: Framebuffer, dx = 0, dy = 0, mirrored = false): void {
    this.drawAt(fb, this.left + dx, this.top + dy, mirrored)
  }

  // Draws the part of the image from (sx, sy), w by h pixels, with that part's top-left at (x, y).
  drawPart(
    fb: Framebuffer,
    sx: number,
    sy: number,
    w: number,
    h: number,
    x: number,
    y: number,
  ): void {
    for (let j = 0; j < h; j += 1) {
      if (sy + j < 0 || sy + j >= this.height) continue
      for (let i = 0; i < w; i += 1) {
        if (sx + i < 0 || sx + i >= this.width) continue
        const color = this.at(sx + i, sy + j)
        if (color) fb.set(x + i, y + j, color)
      }
    }
  }

  // Draws the image with its top-left corner at (x, y).
  drawAt(fb: Framebuffer, x: number, y: number, mirrored = false): void {
    for (let j = 0; j < this.height; j += 1) {
      for (let i = 0; i < this.width; i += 1) {
        const color = this.at(mirrored ? this.width - 1 - i : i, j)
        if (color) fb.set(x + i, y + j, color)
      }
    }
  }
}

// Darkens the whole framebuffer toward black as an ordered dissolve: at `light` 1 nothing changes,
// at 0 all is black, between them pixels go black where `light` is below their Bayer threshold. It
// keeps to the colours already drawn, so a card stays within its palette as it fades (F03-R14).
export function dissolveToBlack(fb: Framebuffer, light: number): void {
  if (light >= 1) return
  for (let y = 0; y < fb.height; y += 1) {
    for (let x = 0; x < fb.width; x += 1) {
      if (light <= bayer(x, y)) fb.set(x, y, BLACK)
    }
  }
}

// Draws `sprite` (a framebuffer whose untouched pixels are see-through) over `fb` at (x, y) as an
// ordered dissolve: at `light` 1 all of it shows, at 0 none, between them only the pixels whose
// Bayer threshold is below `light`. A pop-up card fades in and out this way over what is behind it.
export function drawDissolved(
  fb: Framebuffer,
  sprite: Framebuffer,
  x: number,
  y: number,
  light: number,
): void {
  if (light <= 0) return
  const from = sprite.pixels
  const to = fb.pixels
  for (let j = 0; j < sprite.height; j += 1) {
    const ty = y + j
    if (ty < 0 || ty >= fb.height) continue
    for (let i = 0; i < sprite.width; i += 1) {
      const tx = x + i
      if (tx < 0 || tx >= fb.width) continue
      const si = (j * sprite.width + i) * 4
      if (from[si + 3] === 0) continue
      if (light < 1 && light <= bayer(tx, ty)) continue
      const di = (ty * fb.width + tx) * 4
      to[di] = from[si] ?? 0
      to[di + 1] = from[si + 1] ?? 0
      to[di + 2] = from[si + 2] ?? 0
      to[di + 3] = 255
    }
  }
}

// specs/03-art-direction.md AR-20: past 0.9 of the way from the centre to the edge, measured as an
// ellipse on the screen, pixels turn black with a 4 x 4 ordered dither, denser toward the edge.
export const VIGNETTE_START = 0.9
export const VIGNETTE_FULL = 1.25

// Where the vignette's ellipse is measured, in the framebuffer's own pixels: a box `width` by
// `height` with its top-left corner at (left, top). By default the framebuffer itself; a screen
// widened by its housing (A-02) measures it over the whole window, so the screen and the housing
// darken as one picture.
export interface VignetteArea {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

// Which pixels the vignette turns black, worked out once for each size and area: their indices.
// Rows above or below the area count as its top or bottom row.
const vignettes = new Map<string, Uint32Array>()
function vignetteMask(width: number, height: number, area: VignetteArea): Uint32Array {
  const key = [width, height, area.left, area.top, area.width, area.height].join()
  const known = vignettes.get(key)
  if (known) return known
  const cx = area.width / 2
  const cy = area.height / 2
  const dark: number[] = []
  for (let y = 0; y < height; y += 1) {
    const ay = Math.min(area.height - 1, Math.max(0, y - area.top))
    for (let x = 0; x < width; x += 1) {
      const ax = Math.min(area.width - 1, Math.max(0, x - area.left))
      const r = Math.hypot((ax + 0.5 - cx) / cx, (ay + 0.5 - cy) / cy)
      if (r <= VIGNETTE_START) continue
      const density = (r - VIGNETTE_START) / (VIGNETTE_FULL - VIGNETTE_START)
      if (density > bayer(ax, ay)) dark.push(y * width + x)
    }
  }
  const mask = Uint32Array.from(dark)
  vignettes.set(key, mask)
  return mask
}

export function vignette(
  fb: Framebuffer,
  area: VignetteArea = { left: 0, top: 0, width: fb.width, height: fb.height },
): void {
  const px = fb.pixels
  for (const i of vignetteMask(fb.width, fb.height, area)) {
    px[i * 4] = 0
    px[i * 4 + 1] = 0
    px[i * 4 + 2] = 0
    px[i * 4 + 3] = 255
  }
}
