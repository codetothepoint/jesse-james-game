import { describe, expect, it } from 'vitest'
import { shade, type Rgb } from '../../src/engine/color.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { between, seeded } from '../../src/engine/random.ts'

// P01-W2: the engine's drawing primitives. (The P01 art rules they were written for, AR-02 and
// AR-11, were withdrawn in P02; the primitives stay for P03's art.)

const RED: Rgb = [255, 0, 0]
const BLUE: Rgb = [0, 0, 255]
const count = (fb: Framebuffer, color: Rgb): number => {
  let n = 0
  for (let y = 0; y < fb.height; y += 1) {
    for (let x = 0; x < fb.width; x += 1) {
      const c = fb.get(x, y)
      if (c[0] === color[0] && c[1] === color[1] && c[2] === color[2] && fb.opaque(x, y)) n += 1
    }
  }
  return n
}

describe('ramp shading', () => {
  const ramp: Rgb[] = [
    [0, 0, 0],
    [100, 100, 100],
    [200, 200, 200],
  ]
  it('gives the end colours at levels 0 and 1, clamped beyond', () => {
    expect(shade(ramp, 0, 0, 0)).toEqual([0, 0, 0])
    expect(shade(ramp, 1, 3, 3)).toEqual([200, 200, 200])
    expect(shade(ramp, -5, 1, 2)).toEqual([0, 0, 0])
    expect(shade(ramp, 7, 1, 2)).toEqual([200, 200, 200])
  })
  it('dithers between neighbours in proportion to the level', () => {
    let upper = 0
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        if (shade(ramp, 0.375, x, y)[0] === 100) upper += 1
      }
    }
    // Level 0.375 is three quarters of the way from colour 0 to colour 1: 12 of 16 cells.
    expect(upper).toBe(12)
  })
})

describe('Framebuffer drawing', () => {
  it('starts transparent; drawing makes pixels opaque', () => {
    const fb = new Framebuffer(3, 3)
    expect(fb.opaque(1, 1)).toBe(false)
    fb.set(1, 1, RED)
    expect(fb.opaque(1, 1)).toBe(true)
    expect(fb.opaque(-1, 0)).toBe(false)
  })
  it('blends by alpha, and ignores alpha 0', () => {
    const fb = new Framebuffer(1, 1)
    fb.set(0, 0, [0, 0, 0])
    fb.blend(0, 0, [200, 100, 0], 0)
    expect(fb.get(0, 0)).toEqual([0, 0, 0])
    fb.blend(0, 0, [200, 100, 0], 0.5)
    expect(fb.get(0, 0)).toEqual([100, 50, 0])
    fb.blend(0, 0, RED, 1)
    expect(fb.get(0, 0)).toEqual(RED)
  })
  it('blendRect gives the same pixels as blend, clipped to the buffer', () => {
    const a = new Framebuffer(6, 5)
    const b = new Framebuffer(6, 5)
    const random = seeded(4)
    for (let y = 0; y < 5; y += 1)
      for (let x = 0; x < 6; x += 1) {
        const c: Rgb = [random() * 255, random() * 255, random() * 255]
        a.set(x, y, c)
        b.set(x, y, c)
      }
    for (let y = 1; y < 5; y += 1) for (let x = 2; x < 6; x += 1) a.blend(x, y, BLUE, 0.37)
    b.blendRect(2, 1, 9, 9, BLUE, 0.37)
    expect(b.pixels).toEqual(a.pixels)
  })
  it('dims every pixel', () => {
    const fb = new Framebuffer(2, 1)
    fb.clear([200, 100, 50])
    fb.dim(0.5)
    expect(fb.get(1, 0)).toEqual([100, 50, 25])
  })
  it('draws lines including both ends', () => {
    const fb = new Framebuffer(10, 10)
    fb.line(1, 1, 8, 4, RED)
    expect(fb.get(1, 1)).toEqual(RED)
    expect(fb.get(8, 4)).toEqual(RED)
    expect(count(fb, RED)).toBe(8)
  })
  it('fills a polygon', () => {
    const fb = new Framebuffer(10, 10)
    fb.polygon(
      [
        [2, 2],
        [8, 2],
        [8, 6],
        [2, 6],
      ],
      () => RED,
    )
    // Rows 2 to 5 (the bottom edge is exclusive), columns 2 to 7.
    expect(count(fb, RED)).toBe(6 * 4)
  })
  it('fills an ellipse symmetric about its centre', () => {
    const fb = new Framebuffer(20, 20)
    fb.ellipse(10, 10, 5, 3, () => RED)
    expect(fb.get(10, 10)).toEqual(RED)
    expect(fb.opaque(10, 15)).toBe(false)
    expect(count(fb, RED) % 2).toBe(0)
  })
  it('blits a sprite unturned, skipping its transparent pixels', () => {
    const sprite = new Framebuffer(4, 2)
    sprite.rect(0, 0, 4, 2, RED)
    sprite.pixels[3] = 0 // (0, 0) transparent
    const fb = new Framebuffer(10, 10)
    fb.clear(BLUE)
    fb.blitRotated(sprite, 5, 5, 0)
    expect(count(fb, RED)).toBe(7)
    expect(fb.get(3, 4)).toEqual(BLUE)
    expect(fb.get(4, 4)).toEqual(RED)
  })
  it('turns a blitted sprite clockwise for a positive angle', () => {
    const sprite = new Framebuffer(9, 1)
    sprite.rect(0, 0, 9, 1, RED)
    sprite.set(8, 0, BLUE) // the right end
    const fb = new Framebuffer(20, 20)
    fb.blitRotated(sprite, 10, 10, Math.PI / 2)
    // A quarter turn clockwise puts the right end at the bottom.
    expect(count(fb, BLUE)).toBe(1)
    expect(fb.get(10, 13)).toEqual(BLUE)
    expect(count(fb, RED)).toBe(8)
  })
  it('lets onPixel recolour what a blit draws', () => {
    const sprite = new Framebuffer(2, 2)
    sprite.rect(0, 0, 2, 2, RED)
    const fb = new Framebuffer(4, 4)
    fb.blitRotated(sprite, 2, 2, 0, () => BLUE)
    expect(count(fb, BLUE)).toBe(4)
  })
})

describe('random', () => {
  it('repeats a sequence for the same seed and stays in [0, 1)', () => {
    const a = seeded(7)
    const b = seeded(7)
    for (let i = 0; i < 100; i += 1) {
      const v = a()
      expect(v).toBe(b())
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
  it('maps into a range', () => {
    expect(between(() => 0, 7, 11)).toBe(7)
    expect(between(() => 0.5, 7, 11)).toBe(9)
  })
})
