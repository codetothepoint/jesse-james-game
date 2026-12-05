// Colours are [r, g, b] with each channel 0..255.
export type Rgb = readonly [number, number, number]

export function hex(value: string): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(value)
  if (!match?.[1]) {
    throw new Error(`Not a #rrggbb colour: ${value}`)
  }
  const n = parseInt(match[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

// 4x4 ordered-dither thresholds in (0, 1), the look of the spike's gradients.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

export function bayer(x: number, y: number): number {
  return BAYER[(y & 3) * 4 + (x & 3)] ?? 0
}

// A ramp is a list of colours from dark to light. Picks the colour for light level `level` (0..1)
// at pixel (x, y), dithering between the two nearest colours (specs/03-art-direction.md AR-02).
export function shade(ramp: readonly Rgb[], level: number, x: number, y: number): Rgb {
  const last = ramp.length - 1
  const f = Math.min(1, Math.max(0, level)) * last
  const i = Math.floor(f)
  const lower = ramp[i] ?? ramp[last] ?? [0, 0, 0]
  const upper = ramp[Math.min(i + 1, last)] ?? lower
  return f - i > bayer(Math.floor(x), Math.floor(y)) ? upper : lower
}
