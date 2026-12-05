import { describe, expect, it } from 'vitest'
import { MAX_STEPS_PER_FRAME, stepsFor } from '../../src/engine/loop.ts'
import { integerScale } from '../../src/engine/present.ts'

describe('integerScale', () => {
  it('picks the largest whole scale that fits', () => {
    // A 1080x2400 phone screen fits the 180x320 game at 6x (limited by width).
    expect(integerScale(180, 320, 1080, 2400)).toBe(6)
    expect(integerScale(180, 320, 1079, 2400)).toBe(5)
  })
  it('is limited by height in landscape', () => {
    expect(integerScale(180, 320, 2400, 1080)).toBe(3)
  })
  it('never drops below 1', () => {
    expect(integerScale(180, 320, 100, 100)).toBe(1)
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
