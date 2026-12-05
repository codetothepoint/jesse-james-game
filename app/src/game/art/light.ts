import { HEIGHT } from '../screen.ts'

// specs/03-art-direction.md AR-03: window light from the upper left, a soft diagonal shaft across
// the wall, brightest along x = 0.42 y + 16 and dimmer lower down. Returns a light level 0..1.

export function clamp(value: number, low = 0, high = 1): number {
  return Math.max(low, Math.min(high, value))
}

// Smoothstep from edge0 to edge1 (either order).
export function smooth(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export function lightAt(x: number, y: number): number {
  const off = x - (0.42 * y + 16)
  const shaft = smooth(78, 30, Math.abs(off)) * (1 - smooth(140, 300, y) * 0.55)
  return 0.24 + 0.5 * shaft + 0.06 * (1 - y / HEIGHT)
}
