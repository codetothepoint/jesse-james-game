import { describe, expect, it } from 'vitest'
import { textWidth } from '../../src/engine/font.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { AR19, CARD_DARK_TEAL } from '../../src/game/colors.ts'
import { CARD_FONT } from '../../src/game/fonts.ts'
import { LEVEL_LIST } from '../../src/game/levels.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import { Run, shotTime } from '../../src/game/shots.ts'
import { OBJECTIVE_CARD } from '../../src/game/text.ts'
import {
  blockHeight,
  cardLight,
  cardTime,
  drawPopupCard,
  drawTitleCard,
  FADE_IN,
  FADE_OUT,
  RULE_INSET,
  wordsSpace,
  wrapCard,
} from '../../src/game/title-card.ts'

// P04-W4: the title card standard (specs/features/F03-cards.md F03-R14, F03-R15; AR-21, AR-29).

const titles = LEVEL_LIST.flatMap((l) => [...l.intro, ...l.outro]).filter((s) => s.kind === 'title')
const allowed = new Set(AR19.map((c) => c.join()))
const offPalette = (fb: Framebuffer): string[] => {
  const bad: string[] = []
  for (let y = 0; y < fb.height; y += 1)
    for (let x = 0; x < fb.width; x += 1)
      if (!allowed.has(fb.get(x, y).join())) bad.push(`(${String(x)}, ${String(y)})`)
  return bad
}

describe('F03-R14 the title card standard', () => {
  it('F03-AC8 a card lasts 3 s and 0.1 s a character; it fades in over 0.6 s and out over 1 s', () => {
    expect(cardTime(['ABCDE', '', 'FGHIJ'])).toBeCloseTo(4)
    expect(cardTime(['A B'])).toBeCloseTo(3.3) // spaces count
    expect([FADE_IN, FADE_OUT]).toEqual([0.6, 1.0])
    const time = 10
    expect(cardLight(0, time)).toBe(0)
    expect(cardLight(0.3, time)).toBeCloseTo(0.5)
    expect(cardLight(2, time)).toBe(1)
    expect(cardLight(9.5, time)).toBeCloseTo(0.5)
    expect(cardLight(10, time)).toBe(0)
    // the stakeout's intro card, Bob's two lines
    const bob = LEVEL_LIST[0]?.intro[1]
    expect(bob?.kind).toBe('title')
    if (bob) expect(shotTime(bob)).toBeGreaterThan(15)
  })

  it('F03-AC8 untouched, a card runs its time; a tap past the guard ends it at once', () => {
    const shot = titles[0]
    if (!shot) throw new Error('no title card')
    const run = new Run([shot])
    run.update(shotTime(shot) - 0.05)
    expect(run.over).toBe(false)
    run.update(0.1)
    expect(run.over).toBe(true)
    const tapped = new Run([shot])
    tapped.update(0.4)
    expect(tapped.tap()).toBe(false)
    tapped.update(0.1)
    expect(tapped.tap()).toBe(true)
  })

  it('F03-AC9 F03-R15 every card line fits its space and the block fits inside the rule', () => {
    for (const shot of titles) {
      if (shot.kind !== 'title') continue
      const space = wordsSpace(shot.speaker)
      const lines = wrapCard(shot.lines, space.width)
      for (const line of lines)
        expect(textWidth(CARD_FONT, line), line).toBeLessThanOrEqual(space.width)
      expect(blockHeight(lines)).toBeLessThan(HEIGHT - 2 * RULE_INSET - 8)
    }
    const objective = wrapCard(OBJECTIVE_CARD, 240 - 8 - 16)
    expect(blockHeight(objective)).toBeLessThanOrEqual(100 - 8 - 4)
  })

  it('F03-AC10 every card, fading or not, with or without a portrait, keeps to AR-19', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    for (const shot of titles) {
      if (shot.kind !== 'title') continue
      const time = shotTime(shot)
      for (const t of [0.1, 0.3, 2, time - 0.5]) {
        drawTitleCard(fb, shot.lines, shot.speaker, t, time)
        expect(offPalette(fb), `${shot.lines[0] ?? ''} at ${String(t)} s`).toEqual([])
      }
    }
    // A pop-up card over the map: only its own pixels are checked.
    const card = new Framebuffer(240, 100)
    drawPopupCard(card, OBJECTIVE_CARD, 240, 100, 1)
    // drawn onto a 240 x 100 buffer the card sits at (40, 40): its corner is off the buffer, so
    // check a full-screen draw over black instead
    const screen = new Framebuffer(WIDTH, HEIGHT)
    screen.clear(AR19[0])
    drawPopupCard(screen, OBJECTIVE_CARD, 240, 100, 0.5)
    expect(offPalette(screen)).toEqual([])
  })

  it('AR-21 AR-29 a speaker card: dark teal, a grey rule, the portrait in its frame at (16, 26)', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    drawTitleCard(fb, ['WORDS'], 'bob', 2, 10)
    expect(fb.get(4, 4)).toEqual(CARD_DARK_TEAL)
    expect(fb.get(RULE_INSET, 50).join()).toBe('120,120,120')
    expect(fb.get(15, 25).join()).toBe('120,120,120') // the portrait's frame
    expect(fb.get(80, 90).join()).not.toBe(CARD_DARK_TEAL.join()) // the portrait
  })
})
