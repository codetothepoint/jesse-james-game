import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { drawArm } from '../../src/game/art/arm.ts'
import { driftDust, makeDust } from '../../src/game/art/dust.ts'
import { FORD_LOOP, fordAt } from '../../src/game/art/ford.ts'
import { PICTURE } from '../../src/game/art/painting.ts'
import { drawParlour } from '../../src/game/art/parlour.ts'
import { drawPicture, hitsPicture, NAIL, placement } from '../../src/game/art/picture.ts'
import { CHAIR_RAIL, wall } from '../../src/game/art/wall.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'

// P01-W4: the parlour (specs/03-art-direction.md, specs/features/F02-picture-level.md).

const HANG = 14 + PICTURE.height / 2

describe('F02-R2 the picture turns about the nail', () => {
  it('F02-R2 hangs straight below the nail when level', () => {
    const p = placement(0)
    expect(p.cx).toBeCloseTo(NAIL[0])
    expect(p.cy).toBeCloseTo(NAIL[1] + HANG)
  })
  it('F02-R2 keeps its distance from the nail at any tilt; positive tilt is clockwise', () => {
    for (const tilt of [-11, -3, 2.5, 9]) {
      const p = placement(tilt)
      expect(Math.hypot(p.cx - NAIL[0], p.cy - NAIL[1])).toBeCloseTo(HANG)
    }
    // Clockwise about a nail above it swings the picture's bottom, and its centre, to the left.
    expect(placement(8).cx).toBeLessThan(NAIL[0])
    expect(placement(-8).cx).toBeGreaterThan(NAIL[0])
  })
})

describe('F02-R7 what counts as on the picture', () => {
  it('F02-R7 inside the frame, turned with it, or within 4 px of its edge', () => {
    for (const tilt of [0, 9, -10]) {
      const p = placement(tilt)
      const at = (u: number, v: number): [number, number] => [
        p.cx + p.cos * u - p.sin * v,
        p.cy + p.sin * u + p.cos * v,
      ]
      expect(hitsPicture(tilt, p.cx, p.cy)).toBe(true)
      expect(hitsPicture(tilt, ...at(PICTURE.width / 2 + 3.5, 0))).toBe(true)
      expect(hitsPicture(tilt, ...at(0, -PICTURE.height / 2 - 3.5))).toBe(true)
      expect(hitsPicture(tilt, ...at(PICTURE.width / 2 + 5, 0))).toBe(false)
      expect(hitsPicture(tilt, ...at(0, PICTURE.height / 2 + 5))).toBe(false)
    }
    expect(hitsPicture(0, 10, 300)).toBe(false)
  })
})

describe('F02-R11 Robert Ford in the glass', () => {
  const rows: [number, number, string][] = [
    [0, 34, 'aim'],
    [8, 34, 'aim'],
    [10, 22, 'lower'],
    [11, 22, 'aim'],
    [18, 22, 'aim'],
    [20, 10, 'lower'],
    [21, 10, 'sit'],
    [30, 10, 'sit'],
    [31, 10, 'lower'],
    [33, 34, 'lower'],
  ]
  it('F02-AC7 at each table time he is at that row and pose, and the loop repeats every 34 s', () => {
    for (const [t, x, pose] of rows) {
      expect(fordAt(t)).toEqual({ x, pose })
      expect(fordAt(t + FORD_LOOP)).toEqual({ x, pose })
      expect(fordAt(t + 3 * FORD_LOOP)).toEqual({ x, pose })
    }
    expect(fordAt(FORD_LOOP)).toEqual({ x: 34, pose: 'aim' })
  })
  it('F02-R11 moves in a straight line between rows, keeping the earlier pose', () => {
    expect(fordAt(9)).toEqual({ x: 28, pose: 'aim' })
    expect(fordAt(32)).toEqual({ x: 22, pose: 'lower' })
  })

  it('F02-R12 the reflection shows only through the glass, and moves with the picture', () => {
    for (const tilt of [0, -9, 7]) {
      const a = new Framebuffer(WIDTH, HEIGHT)
      const b = new Framebuffer(WIDTH, HEIGHT)
      a.copyFrom(wall())
      b.copyFrom(wall())
      drawPicture(a, tilt, { x: 34, pose: 'aim' }, 0)
      drawPicture(b, tilt, { x: 10, pose: 'sit' }, 0)
      const p = placement(tilt)
      let differ = 0
      for (let y = 0; y < HEIGHT; y += 1) {
        for (let x = 0; x < WIDTH; x += 1) {
          if (a.get(x, y).join() === b.get(x, y).join()) continue
          differ += 1
          const dx = x + 0.5 - p.cx
          const dy = y + 0.5 - p.cy
          const u = p.cos * dx + p.sin * dy
          const v = -p.sin * dx + p.cos * dy
          // Inside the canvas: the frame's inner edge, give or take a pixel of rounding.
          expect(Math.abs(u)).toBeLessThanOrEqual(PICTURE.width / 2 - PICTURE.frame + 1)
          expect(Math.abs(v)).toBeLessThanOrEqual(PICTURE.height / 2 - PICTURE.frame + 1)
        }
      }
      expect(differ).toBeGreaterThan(100)
    }
  })
})

describe('the room', () => {
  it('AR-05 the chair rail and moulding are wood, the paper between them is not', () => {
    const fb = wall()
    expect(fb.width).toBe(WIDTH)
    expect(fb.height).toBe(HEIGHT)
    expect(CHAIR_RAIL).toBe(252)
    // The rail's top edge is lit brighter than the paper just above it.
    const sum = (c: readonly number[]): number => c.reduce((s, v) => s + v, 0)
    expect(sum(fb.get(150, CHAIR_RAIL))).toBeGreaterThan(sum(fb.get(150, CHAIR_RAIL - 20)))
  })

  it('AR-09 the arm puts the fingertip where it was sent', () => {
    for (const [tx, ty] of [
      [90, 150],
      [20, 40],
      [170, 300],
    ] as const) {
      const fb = new Framebuffer(WIDTH, HEIGHT)
      drawArm(fb, tx, ty)
      let near = false
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) near ||= fb.opaque(tx + dx, ty + dy)
      }
      expect(near).toBe(true)
      expect(fb.opaque(tx, ty)).toBe(true)
      expect(fb.opaque(tx, ty - 6)).toBe(false) // nothing past the fingertip along the arm
    }
  })

  it('AR-09 the sleeve is 30 px across at the shoulder and narrows to 16 px at the cuff', () => {
    // A buffer big enough to hold the shoulder, with the arm pointing straight up.
    const fb = new Framebuffer(400, 500)
    drawArm(fb, 196, 100)
    const across = (y: number): number => {
      let n = 0
      for (let x = 0; x < fb.width; x += 1) if (fb.opaque(x, y)) n += 1
      return n
    }
    expect(across(440)).toBe(30)
    expect(across(130)).toBe(16) // just below the hand, which ends at y = 126
  })

  it('AR-08 26 motes drift down and stay in the upper room', () => {
    const random = seeded(1)
    const dust = makeDust(random)
    expect(dust).toHaveLength(26)
    for (let i = 0; i < 2000; i += 1) driftDust(dust, 1 / 30, random)
    for (const mote of dust) {
      expect(mote.x).toBeGreaterThanOrEqual(0)
      expect(mote.x).toBeLessThan(WIDTH)
      expect(mote.y).toBeLessThanOrEqual(250)
    }
  })

  it('F02-R1 draws the whole room without throwing at any tilt', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    for (const tilt of [-11, 0, 11]) {
      drawParlour(fb, {
        tilt,
        ford: fordAt(25),
        seconds: 25,
        dust: makeDust(seeded(2)),
        fingertip: [90, 150],
      })
    }
    expect(fb.opaque(0, 0)).toBe(true)
  })
})
