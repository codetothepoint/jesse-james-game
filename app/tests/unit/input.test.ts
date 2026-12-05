import { describe, expect, it } from 'vitest'
import { toGamePixel } from '../../src/platform/input.ts'

const size = { width: 180, height: 320 }
// A canvas shown at 2 CSS px per game pixel, offset by 10, 20.
const box = { left: 10, top: 20, width: 360, height: 640 }

describe('toGamePixel', () => {
  it('maps a point inside the canvas to game pixels', () => {
    expect(toGamePixel(10, 20, box, size)).toEqual({ x: 0, y: 0 })
    expect(toGamePixel(190, 340, box, size)).toEqual({ x: 90, y: 160 })
  })
  it('drops a point outside the canvas', () => {
    expect(toGamePixel(9, 30, box, size)).toBeNull()
    expect(toGamePixel(370, 30, box, size)).toBeNull()
    expect(toGamePixel(50, 660, box, size)).toBeNull()
  })
  it('drops everything while the canvas has no size', () => {
    expect(toGamePixel(0, 0, { left: 0, top: 0, width: 0, height: 0 }, size)).toBeNull()
  })
})
