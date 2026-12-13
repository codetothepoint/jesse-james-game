import { describe, expect, it } from 'vitest'
import { textWidth } from '../../src/engine/font.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { cardLines, cardTop } from '../../src/game/card.ts'
import { BLACK, GREY, LIGHT, WHITE } from '../../src/game/colors.ts'
import { FONT } from '../../src/game/fonts.ts'
import { FINAL_SCENES, INTRO, LEVEL_LIST } from '../../src/game/levels.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import {
  ANIMATED_TIME,
  animated,
  blockLeft,
  card,
  CARD_TIME,
  drawAnimated,
  GUARD,
  Run,
} from '../../src/game/shots.ts'

// P02-W2: cut scenes as runs of shots (specs/features/F03-cards.md, AR-16, AR-17).

const STEP = 1 / 60
const runFor = (run: Run, seconds: number): boolean => {
  let over = false
  for (let t = 0; t < seconds - 1e-9; t += STEP) over = run.update(STEP)
  return over
}

describe('F03 shots and runs', () => {
  it('F03-AC4 a tap at 0.4 s is ignored; at 0.5 s the next shot appears', () => {
    const run = new Run([card(['a']), card(['b'])])
    runFor(run, 0.4)
    run.tap()
    expect(run.index).toBe(0)
    runFor(run, GUARD - 0.4)
    run.tap()
    expect(run.index).toBe(1)
    expect(run.since).toBe(0) // F03-R10: the next shot starts fresh
  })

  it('F03-AC5 a title card ends at 5 s, an animated shot at 4 s', () => {
    expect(CARD_TIME).toBe(5)
    expect(ANIMATED_TIME).toBe(4)
    const run = new Run([card(['a']), animated('b')])
    runFor(run, CARD_TIME - STEP)
    expect(run.index).toBe(0)
    runFor(run, STEP)
    expect(run.index).toBe(1)
    expect(runFor(run, ANIMATED_TIME - STEP)).toBe(false)
    expect(runFor(run, STEP)).toBe(true)
  })

  it('F03-AC6 each tap past the guard moves on one shot; two taps 0.1 s apart move one', () => {
    const run = new Run([animated('a'), card(['b']), animated('c')])
    runFor(run, 1)
    run.tap()
    runFor(run, 0.1)
    run.tap()
    expect(run.index).toBe(1)
    runFor(run, 0.5)
    expect(run.tap()).toBe(false)
    expect(run.index).toBe(2)
    runFor(run, 0.5)
    expect(run.tap()).toBe(true)
    expect(run.over).toBe(true)
  })

  it('F03-AC7 every title card line fits inside the rule and the block fits on screen', () => {
    const shots = [
      ...INTRO,
      ...FINAL_SCENES,
      ...LEVEL_LIST.flatMap((l) => [...l.intro, ...l.outro]),
    ]
    for (const shot of shots) {
      if (shot.kind === 'animated') {
        expect(textWidth(FONT, shot.label), shot.label).toBeLessThanOrEqual(WIDTH)
        continue
      }
      if (shot.kind !== 'card') continue // the title card standard: title-card.test.ts
      const lines = cardLines(shot.lines)
      for (const line of lines) expect(textWidth(FONT, line), line).toBeLessThanOrEqual(280)
      const top = cardTop(lines)
      expect(top).toBe(90 - 10 * lines.length) // AR-16
      expect(top).toBeGreaterThan(8)
      expect(top + lines.length * FONT.height).toBeLessThan(HEIGHT - 9)
    }
  })
})

describe('AR-16 AR-17 how shots are drawn', () => {
  it('AR-16 a title card: black, a grey rule 8 px in, white words', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    new Run([card(['Intro'])]).draw(fb)
    expect(fb.get(4, 4)).toEqual([...BLACK])
    expect(fb.get(8, 8)).toEqual([...GREY])
    expect(fb.get(311, 171)).toEqual([...GREY])
    expect(fb.get(9, 9)).toEqual([...BLACK])
    let white = 0
    for (let y = 80; y < 100; y += 1)
      for (let x = 0; x < WIDTH; x += 1) if (fb.get(x, y).join() === WHITE.join()) white += 1
    expect(white).toBeGreaterThan(10)
  })

  it('AR-17 the block crosses from x = -16 to x = 320 on the line at y = 130', () => {
    expect(blockLeft(0)).toBe(-16)
    expect(blockLeft(1)).toBe(320)
    expect(blockLeft(0.5)).toBe(152)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    drawAnimated(fb, 'Label', 0.5)
    expect(fb.get(0, 130)).toEqual([...GREY])
    expect(fb.get(319, 130)).toEqual([...GREY])
    expect(fb.get(152, 114)).toEqual([...LIGHT])
    expect(fb.get(167, 129)).toEqual([...LIGHT])
    expect(fb.get(168, 129)).toEqual([...BLACK])
    expect(fb.get(152, 113)).toEqual([...BLACK])
    let white = 0
    for (let y = 40; y < 60; y += 1)
      for (let x = 0; x < WIDTH; x += 1) if (fb.get(x, y).join() === WHITE.join()) white += 1
    expect(white).toBeGreaterThan(10)
  })
})
