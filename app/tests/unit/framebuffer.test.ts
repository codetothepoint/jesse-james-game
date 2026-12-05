import { describe, expect, it } from 'vitest'
import { bayer, hex, mix } from '../../src/engine/color.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'

describe('colour helpers', () => {
  it('parses #rrggbb', () => {
    expect(hex('#0c0907')).toEqual([12, 9, 7])
  })
  it('rejects other forms', () => {
    expect(() => hex('#fff')).toThrow()
  })
  it('mixes linearly', () => {
    expect(mix([0, 0, 0], [100, 200, 50], 0.5)).toEqual([50, 100, 25])
  })
  it('keeps every Bayer threshold strictly inside (0, 1)', () => {
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        const t = bayer(x, y)
        expect(t).toBeGreaterThan(0)
        expect(t).toBeLessThan(1)
      }
    }
  })
})

describe('Framebuffer', () => {
  it('stores opaque RGBA pixels', () => {
    const fb = new Framebuffer(2, 2)
    fb.set(1, 0, [10, 20, 30])
    expect(Array.from(fb.pixels.subarray(4, 8))).toEqual([10, 20, 30, 255])
    expect(fb.get(1, 0)).toEqual([10, 20, 30])
  })
  it('ignores off-screen writes', () => {
    const fb = new Framebuffer(2, 2)
    fb.set(-1, 0, [1, 1, 1])
    fb.set(2, 1, [1, 1, 1])
    fb.set(0, 2, [1, 1, 1])
    expect(fb.pixels.every((v) => v === 0)).toBe(true)
  })
  it('clears every pixel', () => {
    const fb = new Framebuffer(3, 2)
    fb.clear([5, 6, 7])
    expect(fb.get(2, 1)).toEqual([5, 6, 7])
  })
  it('dithers fully to one colour at t = 0 and t = 1', () => {
    const fb = new Framebuffer(4, 4)
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        fb.dither(x, y, [0, 0, 0], [255, 255, 255], 0)
      }
    }
    expect(fb.get(3, 3)).toEqual([0, 0, 0])
    fb.dither(3, 3, [0, 0, 0], [255, 255, 255], 1)
    expect(fb.get(3, 3)).toEqual([255, 255, 255])
  })
  it('refuses a non-integer size', () => {
    expect(() => new Framebuffer(1.5, 2)).toThrow()
  })
})
