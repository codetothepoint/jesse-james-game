import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { BLACK, DARK, GREY, LIGHT, WHITE } from '../../src/game/colors.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import {
  ARM_REST,
  drawStandIn,
  hitsPicture,
  NAIL,
  PICTURE,
  placement,
} from '../../src/game/stand-in.ts'

// P02-W1: the stand-in picture level in placeholder shapes (specs/03-art-direction.md AR-15,
// specs/features/F02-picture-level.md F02-R2, F02-R5, F02-R7).

const draw = (tilt: number, tip: readonly [number, number] | null = null): Framebuffer => {
  const fb = new Framebuffer(WIDTH, HEIGHT)
  drawStandIn(fb, tilt, tip)
  return fb
}

describe('F02-R2 AR-15 the picture hangs from the nail', () => {
  it('F02-R2 hanging level, the picture is 96 x 64 with its top edge 12 px below the nail', () => {
    const p = placement(0)
    expect(p.cx).toBe(NAIL[0])
    expect(p.cy).toBe(NAIL[1] + 12 + PICTURE.height / 2)
    const fb = draw(0)
    // AR-15: a 4 px light grey frame round a dark fill.
    const top = NAIL[1] + 12
    const left = NAIL[0] - PICTURE.width / 2
    expect(fb.get(left, top + 30)).toEqual([...LIGHT])
    expect(fb.get(left + 3, top + 30)).toEqual([...LIGHT])
    expect(fb.get(left + 4, top + 30)).toEqual([...DARK])
    expect(fb.get(left - 1, top + 30)).toEqual([...BLACK])
    expect(fb.get(left + PICTURE.width - 1, top + 30)).toEqual([...LIGHT])
    expect(fb.get(left + PICTURE.width, top + 30)).toEqual([...BLACK])
    expect(fb.get(NAIL[0], top + PICTURE.height - 1)).toEqual([...LIGHT])
    expect(fb.get(NAIL[0], top + PICTURE.height)).toEqual([...BLACK])
  })

  it('AR-15 the nail is a 3 x 3 white square; the wire is grey', () => {
    const fb = draw(0)
    for (let dy = -1; dy <= 1; dy += 1)
      for (let dx = -1; dx <= 1; dx += 1)
        expect(fb.get(NAIL[0] + dx, NAIL[1] + dy)).toEqual([...WHITE])
    // Halfway along the left wire, from the nail to 12 px in from the frame's top-left corner.
    const wx = Math.round((NAIL[0] + NAIL[0] - 48 + 12) / 2)
    const wy = Math.round((NAIL[1] + NAIL[1] + 12) / 2)
    const near = [-1, 0, 1].some((d) => fb.get(wx + d, wy).join() === GREY.join())
    expect(near).toBe(true)
  })

  it('F02-R2 the picture turns about the nail', () => {
    const p = placement(10)
    expect(Math.hypot(p.cx - NAIL[0], p.cy - NAIL[1])).toBeCloseTo(12 + PICTURE.height / 2)
    expect(p.cx).toBeLessThan(NAIL[0]) // turned clockwise, the bottom swings left
  })
})

describe('F02-R7 what counts as a tap on the picture', () => {
  it('F02-R7 inside the turned frame or within 4 px of its edge', () => {
    for (const tilt of [-9, 0, 9]) {
      const p = placement(tilt)
      expect(hitsPicture(tilt, p.cx, p.cy)).toBe(true)
      // 3.5 px beyond the edge along the picture's own axis counts; 6 px does not.
      const edge = PICTURE.width / 2
      expect(hitsPicture(tilt, p.cx + p.cos * (edge + 3.5), p.cy + p.sin * (edge + 3.5))).toBe(true)
      expect(hitsPicture(tilt, p.cx + p.cos * (edge + 6), p.cy + p.sin * (edge + 6))).toBe(false)
    }
    expect(hitsPicture(0, 10, 170)).toBe(false)
  })
})

describe('F02-R5 AR-15 the arm', () => {
  it('AR-15 a light line from off-screen bottom right to a white 3 x 3 fingertip', () => {
    expect(ARM_REST).toEqual([340, 200])
    const fb = draw(0, [40, 120])
    for (let dy = -1; dy <= 1; dy += 1)
      for (let dx = -1; dx <= 1; dx += 1) expect(fb.get(40 + dx, 120 + dy)).toEqual([...WHITE])
    // The line enters at the bottom edge and runs up to the fingertip.
    let light = 0
    for (let x = 0; x < WIDTH; x += 1)
      for (let y = 140; y < HEIGHT; y += 1) if (fb.get(x, y).join() === LIGHT.join()) light += 1
    expect(light).toBeGreaterThan(100)
    // With no arm out, nothing light is drawn there.
    const none = draw(0)
    for (let x = 250; x < WIDTH; x += 1)
      for (let y = 140; y < HEIGHT; y += 1) expect(none.get(x, y)).toEqual([...BLACK])
  })
})
