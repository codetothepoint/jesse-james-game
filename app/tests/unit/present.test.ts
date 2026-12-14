import { describe, expect, it } from 'vitest'
import { MAX_STEPS_PER_FRAME, stepsFor } from '../../src/engine/loop.ts'
import { fillScale } from '../../src/engine/present.ts'

describe('A-02 fillScale', () => {
  it('fills the height held sideways, not rounded to a whole number', () => {
    expect(fillScale(320, 180, 2364, 1080)).toBe(6)
    expect(fillScale(320, 180, 2364, 930)).toBeCloseTo(930 / 180)
  })
  it('fills the width held upright', () => {
    expect(fillScale(320, 180, 1080, 2364)).toBeCloseTo(1080 / 320)
  })
  it('never drops below 1', () => {
    expect(fillScale(320, 180, 100, 100)).toBe(1)
  })
})

describe('stepsFor', () => {
  const step = 1 / 60
  it('runs whole steps and carries the rest', () => {
    const { steps, rest } = stepsFor(0, 2.5 * step, step)
    expect(steps).toBe(2)
    expect(rest).toBeCloseTo(0.5 * step)
  })
  it('clamps a long gap instead of racing to catch up', () => {
    expect(stepsFor(0, 10, step)).toEqual({ steps: MAX_STEPS_PER_FRAME, rest: 0 })
  })
  it('ignores a negative gap', () => {
    expect(stepsFor(0, -1, step).steps).toBe(0)
  })
})
