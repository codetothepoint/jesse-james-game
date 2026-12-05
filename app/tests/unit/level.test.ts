import { describe, expect, it } from 'vitest'
import { seeded } from '../../src/engine/random.ts'
import { hitsPicture, placement } from '../../src/game/art/picture.ts'
import { Level, PRESS, REACH, SWING_SETTLES, swingAt, WITHDRAW } from '../../src/game/level.ts'

// P01-W5: the picture level's rules (specs/features/F02-picture-level.md).

const STEP = 1 / 60

function run(level: Level, seconds: number): string[] {
  const events: string[] = []
  for (let t = 0; t < seconds - 1e-9; t += STEP) {
    const e = level.update(STEP)
    if (e) events.push(e.kind === 'card' ? `card ${String(e.nudge)}` : e.kind)
  }
  return events
}

// Taps the picture's centre and waits until the arm is back and the swing has settled.
function nudge(level: Level): string[] {
  const p = placement(level.tilt)
  level.tap(p.cx, p.cy)
  return run(level, SWING_SETTLES + REACH + 0.1)
}

describe('F02 starting tilt and the winning nudge', () => {
  it('F02-AC1 starts 7 to 11 degrees from level, both ways over many levels', () => {
    let left = 0
    let right = 0
    for (let seed = 1; seed <= 300; seed += 1) {
      const level = new Level(seeded(seed))
      expect(Math.abs(level.tilt)).toBeGreaterThanOrEqual(7)
      expect(Math.abs(level.tilt)).toBeLessThanOrEqual(11)
      if (level.tilt < 0) left += 1
      else right += 1
      expect(level.winningNudge).toBeGreaterThanOrEqual(14)
      expect(level.winningNudge).toBeLessThanOrEqual(19)
    }
    expect(left).toBeGreaterThan(50)
    expect(right).toBeGreaterThan(50)
  })
})

describe('F02 the arm and the nudge', () => {
  it('F02-AC2 a tap on the picture swings it past level, between 1.3 degrees and the cap', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const level = new Level(seeded(seed))
      for (let n = 1; n < level.winningNudge; n += 1) {
        const before = level.tilt
        const p = placement(level.tilt)
        level.tap(p.cx, p.cy)
        run(level, REACH + STEP)
        expect(level.nudges).toBe(n)
        const target = level.target
        expect(Math.sign(target)).toBe(before >= 0 ? -1 : 1)
        expect(Math.abs(target)).toBeGreaterThanOrEqual(1.3)
        expect(Math.abs(target)).toBeLessThanOrEqual(Math.max(2.4, 8.5 - 0.4 * n))
        run(level, SWING_SETTLES + 1)
      }
    }
  })

  it('F02-AC3 a tap off the picture sends the arm but does not nudge', () => {
    const level = new Level(seeded(4))
    level.tap(10, 300)
    run(level, REACH / 2)
    expect(level.armPhase).toBe('reach')
    run(level, REACH + PRESS + WITHDRAW)
    expect(level.armPhase).toBeNull()
    expect(level.nudges).toBe(0)
    expect(level.swinging).toBe(false)
  })

  it('F02-AC4 a tap while the arm reaches or presses changes nothing', () => {
    const level = new Level(seeded(5))
    const p = placement(level.tilt)
    level.tap(10, 300)
    run(level, 0.1)
    level.tap(p.cx, p.cy) // reaching
    run(level, REACH)
    expect(level.armPhase).toBe('press')
    level.tap(p.cx, p.cy) // pressing
    run(level, PRESS + WITHDRAW + 0.1)
    expect(level.nudges).toBe(0)
  })

  it('F02-R6 a tap while the arm withdraws starts a new reach from the fingertip', () => {
    const level = new Level(seeded(6))
    level.tap(10, 300)
    run(level, REACH + PRESS + 0.1)
    expect(level.armPhase).toBe('withdraw')
    const tip = level.fingertip()
    level.tap(90, 150)
    expect(level.armPhase).toBe('reach')
    expect(level.fingertip()).toEqual(tip)
  })

  it('F02-AC5 nudges before the winning one never rest level; the winning one rests exactly level', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const level = new Level(seeded(seed))
      const k = level.winningNudge
      for (let n = 1; n < k; n += 1) {
        nudge(level)
        expect(level.tilt).not.toBe(0)
        expect(Math.abs(level.tilt)).toBeGreaterThanOrEqual(1.3)
      }
      const events = nudge(level)
      expect(level.nudges).toBe(k)
      expect(level.tilt).toBe(0)
      expect(events).toContain('settled')
    }
  })

  it('F02-AC6 2.4 s after a nudge the tilt equals its target', () => {
    const level = new Level(seeded(8))
    const p = placement(level.tilt)
    level.tap(p.cx, p.cy)
    run(level, REACH + STEP)
    const target = level.target
    run(level, SWING_SETTLES)
    expect(level.tilt).toBe(target)
    expect(swingAt(5, -2, SWING_SETTLES)).toBe(-2)
    expect(swingAt(5, -2, 0)).toBe(5)
  })

  it('F02-AC8 nudges 1, 4, 7, 10 and 13 each open their card once, after the arm withdraws', () => {
    const level = new Level(seeded(9))
    const cards: string[] = []
    for (let n = 1; n <= 13; n += 1) {
      const p = placement(level.tilt)
      level.tap(p.cx, p.cy)
      const before = run(level, REACH + PRESS + WITHDRAW - 0.05)
      expect(before.filter((e) => e.startsWith('card'))).toEqual([]) // not before the arm is back
      cards.push(...run(level, SWING_SETTLES))
    }
    expect(cards).toEqual(['card 1', 'card 4', 'card 7', 'card 10', 'card 13'])
  })

  it('F02-R7 the hit is judged when the tap lands, not when the finger arrives', () => {
    const on = new Level(seeded(12))
    const p = placement(on.tilt)
    on.tap(p.cx, p.cy)
    on.tilt += 40 // the picture has swung away by the press
    run(on, REACH + STEP)
    expect(on.nudges).toBe(1)
    const off = new Level(seeded(12))
    off.tilt = 90 // swung far round: the hanging-level centre is off the picture
    const centre = placement(0)
    expect(hitsPicture(off.tilt, centre.cx, centre.cy)).toBe(false)
    off.tap(centre.cx, centre.cy)
    off.tilt = 0 // by the press it is on the picture
    run(off, REACH + STEP)
    expect(off.nudges).toBe(0)
  })

  it('F02-R13 a card earned while the arm is called back waits for it to withdraw', () => {
    const level = new Level(seeded(10))
    const p = placement(level.tilt)
    level.tap(p.cx, p.cy)
    run(level, REACH + PRESS + 0.1) // withdrawing after nudge 1
    level.tap(10, 300) // a new reach, off the picture
    const events = run(level, REACH + PRESS + WITHDRAW + 0.1)
    expect(events).toEqual(['card 1'])
  })

  it('F02-R13 a card still waiting when the winning nudge lands is not shown', () => {
    let seed = 1
    while (new Level(seeded(seed)).winningNudge !== 14) seed += 1
    const level = new Level(seeded(seed))
    while (level.nudges < 12) nudge(level)
    let p = placement(level.tilt)
    level.tap(p.cx, p.cy) // nudge 13 earns its card
    const events = run(level, REACH + PRESS + 0.1)
    p = placement(level.tilt)
    level.tap(p.cx, p.cy) // called back before it withdrew: the winning nudge
    events.push(...run(level, REACH + PRESS + WITHDRAW + SWING_SETTLES + 1))
    expect(level.nudges).toBe(14)
    expect(events).toEqual(['settled'])
  })

  it('F02-AC9 F02-R14 after the winning nudge, taps do nothing', () => {
    const level = new Level(seeded(11))
    while (level.nudges < level.winningNudge - 1) nudge(level)
    const p = placement(level.tilt)
    level.tap(p.cx, p.cy)
    run(level, REACH + STEP)
    expect(level.won).toBe(true)
    run(level, PRESS + WITHDRAW + 0.1)
    level.tap(p.cx, p.cy)
    expect(level.armPhase).toBeNull()
  })
})
