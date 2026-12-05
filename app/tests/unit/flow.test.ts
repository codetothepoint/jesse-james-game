import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { DIM_PARCHMENT, GILT, INK, PARCHMENT } from '../../src/game/art/palette.ts'
import { wall } from '../../src/game/art/wall.ts'
import { placement } from '../../src/game/art/picture.ts'
import { cardLines, cardTop, ORNAMENT_FROM_EDGE } from '../../src/game/card.ts'
import { FONTS } from '../../src/game/fonts.ts'
import { textWidth } from '../../src/engine/font.ts'
import {
  CARD_STAYS,
  CARD_TAP_FROM,
  CREDITS_TAP_FROM,
  CUT_TO_WIN,
  Game,
  WIN_ALONE,
  WIN_TAP_FROM,
} from '../../src/game/flow.ts'
import {
  CREDITS_HOLD,
  CREDITS_SPEED,
  creditsBottom,
  drawCredits,
  drawWinCard,
} from '../../src/game/screens.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import { MONOLOGUE, WIN_CARD } from '../../src/game/text.ts'

// P01-W5: the flow from title to The End (specs/02-game-flow.md, F01, F03, F04).

const STEP = 1 / 60
const run = (game: Game, seconds: number): void => {
  for (let t = 0; t < seconds - 1e-9; t += STEP) game.update(STEP)
}
// Runs until the game has been on its screen for `seconds`, so timings are checked exactly.
const runTo = (game: Game, seconds: number): void => {
  while (game.since < seconds) game.update(STEP)
}
// Runs until the game moves on to `screen`.
const runUntil = (game: Game, screen: string): void => {
  for (let guard = 0; guard < 60 * 120 && game.screen !== screen; guard += 1) game.update(STEP)
}
const tapPicture = (game: Game): void => {
  const p = placement(game.level.tilt)
  game.tap(p.cx, p.cy)
}
// Plays the level until the first card is up.
function toFirstCard(game: Game): void {
  game.tap(1, 1)
  tapPicture(game)
  run(game, 1.1)
  expect(game.screen).toBe('card')
}
// Plays the level through to the cut, closing cards as they come.
// The screen now (a call, so TypeScript does not narrow it across updates).
const screenOf = (game: Game): string => game.screen
function toCut(game: Game): void {
  if (screenOf(game) === 'title') game.tap(1, 1)
  for (let guard = 0; guard < 40 && screenOf(game) !== 'cut'; guard += 1) {
    if (screenOf(game) === 'card') {
      run(game, CARD_TAP_FROM + 0.1)
      game.tap(1, 1)
    }
    tapPicture(game)
    for (let t = 0; t < 3 && screenOf(game) !== 'cut'; t += STEP) game.update(STEP)
  }
  expect(game.screen).toBe('cut')
}

describe('F01 title', () => {
  it('F01-AC1 the game opens on the title with its band, and no music', () => {
    const game = new Game(seeded(1))
    expect(game.screen).toBe('title')
    expect(game.music().piece).toBeNull()
    const fb = new Framebuffer(WIDTH, HEIGHT)
    run(game, 0.1)
    game.draw(fb)
    // The band below y = 186 is darker than the room above it.
    const lum = (x: number, y: number): number => fb.get(x, y).reduce((a, b) => a + b, 0)
    expect(lum(170, 300)).toBeLessThan(40)
  })

  it('F01-AC2 FL-02 a tap starts the level and asks for the level music', () => {
    const game = new Game(seeded(1))
    game.tap(150, 20)
    expect(game.screen).toBe('level')
    expect(game.music()).toMatchObject({ piece: 'level', loop: true, volume: 0.9 })
  })
})

describe('F03 cards', () => {
  it('F03-AC1 a tap just before 2.4 s leaves the card; at 2.4 s it closes', () => {
    const game = new Game(seeded(2))
    toFirstCard(game)
    runTo(game, CARD_TAP_FROM - STEP)
    game.tap(1, 1)
    expect(game.screen).toBe('card')
    runTo(game, CARD_TAP_FROM)
    game.tap(1, 1)
    expect(game.screen).toBe('level')
  })

  it('F03-AC2 F03-R5 with no taps the card is gone at 10.8 s; the music is at half under it', () => {
    const game = new Game(seeded(3))
    toFirstCard(game)
    expect(game.music()).toMatchObject({ piece: 'level', volume: 0.45 })
    runTo(game, CARD_STAYS - STEP)
    expect(game.screen).toBe('card')
    game.update(STEP)
    expect(game.screen).toBe('level')
    expect(game.music().volume).toBe(0.9)
  })

  it('F03-AC3 every card line fits inside the inner rule and the block between the ornaments', () => {
    for (const text of [...Object.values(MONOLOGUE), WIN_CARD]) {
      const lines = cardLines(text)
      for (const line of lines)
        expect(textWidth(FONTS.card, line), line).toBeLessThanOrEqual(WIDTH - 2 * 14)
      const top = cardTop(lines)
      expect(top).toBeGreaterThan(ORNAMENT_FROM_EDGE)
      expect(top + lines.length * FONTS.card.height).toBeLessThan(HEIGHT - 1 - ORNAMENT_FROM_EDGE)
    }
  })

  it('F03-R1 the card is ink with dim parchment rules', () => {
    const game = new Game(seeded(2))
    toFirstCard(game)
    run(game, 1)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    game.draw(fb)
    expect(fb.get(5, 5)).toEqual([...INK])
    expect(fb.get(10, 100)).toEqual([...DIM_PARCHMENT])
    expect(fb.get(13, 100)).toEqual([...DIM_PARCHMENT])
  })

  it('F02-R15 the picture keeps settling under a card', () => {
    const game = new Game(seeded(2))
    toFirstCard(game)
    const target = game.level.target
    run(game, 3)
    expect(game.level.tilt).toBe(target)
  })
})

describe('the cut and the ending', () => {
  it('F02-AC9 FL-05 when the winning swing settles the cut starts, taps do nothing and the music stops', () => {
    const game = new Game(seeded(4))
    toCut(game)
    expect(game.level.nudges).toBe(game.level.winningNudge)
    expect(game.music().piece).toBeNull()
    game.tap(90, 150)
    expect(game.screen).toBe('cut')
  })

  it('F04-AC1 the win card shows 2.6 s after the cut starts', () => {
    const game = new Game(seeded(5))
    toCut(game)
    runTo(game, CUT_TO_WIN - STEP)
    expect(game.screen).toBe('cut')
    game.update(STEP)
    expect(game.screen).toBe('win')
    expect(game.music().piece).toBeNull()
  })

  it('F04-AC2 a tap before 7.5 s leaves the win card; from 7.5 s it opens the credits', () => {
    const game = new Game(seeded(6))
    toCut(game)
    runUntil(game, 'win')
    runTo(game, WIN_TAP_FROM - STEP)
    game.tap(1, 1)
    expect(game.screen).toBe('win')
    runTo(game, WIN_TAP_FROM)
    game.tap(1, 1)
    expect(game.screen).toBe('credits')
    expect(game.music()).toMatchObject({ piece: 'credits', loop: false, volume: 0.95 })
  })

  it('F04-AC2 with no tap the credits open at 27 s', () => {
    const game = new Game(seeded(7))
    toCut(game)
    runUntil(game, 'win')
    runTo(game, WIN_ALONE - STEP)
    expect(game.screen).toBe('win')
    game.update(STEP)
    expect(game.screen).toBe('credits')
  })

  it('F04-AC3 the roll rises 15 px a second and ends held on The End', () => {
    expect(creditsBottom(0) - creditsBottom(1)).toBe(CREDITS_SPEED)
    expect(creditsBottom(0)).toBeGreaterThan(HEIGHT)
    const game = new Game(seeded(8))
    toCut(game)
    run(game, CUT_TO_WIN + 0.05)
    run(game, WIN_ALONE)
    expect(game.creditsHeld).toBe(false)
    run(game, 60)
    expect(game.creditsHeld).toBe(true)
  })

  it('F04-R6 the roll stops with The End at y = 152, with no jump, and TAP TO PLAY AGAIN below', () => {
    const hold = (creditsBottom(0) - CREDITS_HOLD) / CREDITS_SPEED
    const before = new Framebuffer(WIDTH, HEIGHT)
    const after = new Framebuffer(WIDTH, HEIGHT)
    drawCredits(before, hold - 0.02)
    drawCredits(after, hold + 5)
    // Everything down to the gap above y = 180 is the same: the roll stopped where it was.
    const rows = (fb: Framebuffer): number[] => [...fb.pixels.subarray(0, WIDTH * 176 * 4)]
    expect(rows(after)).toEqual(rows(before))
    // The End's glyphs sit between y = 152 and 174; the line below it is empty until 180.
    const inkRows = (fb: Framebuffer, y0: number, y1: number): number => {
      let n = 0
      for (let y = y0; y < y1; y += 1)
        for (let x = 0; x < WIDTH; x += 1) if (fb.get(x, y).join() !== INK.join()) n += 1
      return n
    }
    expect(inkRows(after, 152, 174)).toBeGreaterThan(0)
    expect(inkRows(after, 140, 152)).toBe(0)
    expect(inkRows(before, 180, 200)).toBe(0)
    // It pulses, so look at two moments half a pulse apart.
    const later = new Framebuffer(WIDTH, HEIGHT)
    drawCredits(later, hold + 5 + Math.PI / 3)
    expect(inkRows(after, 180, 200) + inkRows(later, 180, 200)).toBeGreaterThan(0)
  })

  it('F04-AC4 FL-08 FL-09 a tap before 3 s does nothing; from 3 s it returns to a fresh title and level', () => {
    const game = new Game(seeded(9))
    toCut(game)
    const old = game.level
    runUntil(game, 'win')
    runUntil(game, 'credits')
    expect(game.screen).toBe('credits')
    runTo(game, CREDITS_TAP_FROM - STEP)
    game.tap(1, 1)
    expect(game.screen).toBe('credits')
    runTo(game, CREDITS_TAP_FROM)
    game.tap(1, 1)
    expect(game.screen).toBe('title')
    expect(game.music().piece).toBeNull()
    game.tap(1, 1)
    expect(game.level).not.toBe(old)
    expect(game.level.nudges).toBe(0)
    expect(Math.abs(game.level.tilt)).toBeGreaterThanOrEqual(7)
  })

  it('FL-10 each new level asks for the level piece from its start', () => {
    const game = new Game(seeded(10))
    game.tap(1, 1)
    const first = game.music().take
    toCut(game)
    run(game, CUT_TO_WIN + WIN_ALONE + 0.2)
    run(game, CREDITS_TAP_FROM)
    game.tap(1, 1)
    game.tap(1, 1)
    expect(game.music().take).not.toBe(first)
  })

  it('draws every screen without throwing', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    const game = new Game(seeded(11))
    const screens = new Set<string>()
    game.draw(fb)
    game.tap(1, 1)
    for (let i = 0; i < 4000 && screens.size < 6; i += 1) {
      if (game.screen === 'level' && i % 30 === 0) tapPicture(game)
      if (game.screen === 'win' && game.since > WIN_TAP_FROM) game.tap(1, 1)
      game.update(1 / 20)
      if (i % 25 === 0 || !screens.has(game.screen)) game.draw(fb)
      screens.add(game.screen)
    }
    expect([...screens].sort()).toEqual(['card', 'credits', 'cut', 'level', 'win'])
  })
})

// Pixels of exactly `color` in rows y0 (inclusive) to y1 (exclusive).
function countColor(fb: Framebuffer, color: readonly number[], y0: number, y1: number): number {
  let n = 0
  for (let y = y0; y < y1; y += 1)
    for (let x = 0; x < fb.width; x += 1) if (fb.get(x, y).join() === color.join()) n += 1
  return n
}
const rows = (fb: Framebuffer, y0: number, y1: number): number[] => [
  ...fb.pixels.subarray(y0 * fb.width * 4, y1 * fb.width * 4),
]

describe('text on screen', () => {
  it('F01-R2 F01-R3 the name in gilt and parchment; TAP TO BEGIN blinks', () => {
    const game = new Game(seeded(12))
    const fb = new Framebuffer(WIDTH, HEIGHT)
    run(game, 0.1)
    game.draw(fb)
    expect(countColor(fb, GILT, 196, 219)).toBeGreaterThan(20) // "Jesse James"
    expect(countColor(fb, PARCHMENT, 219, 242)).toBeGreaterThan(20) // "Adventures"
    expect(countColor(fb, PARCHMENT, 260, 280)).toBeGreaterThan(20) // TAP TO BEGIN, shown
    run(game, 0.625)
    game.draw(fb)
    expect(countColor(fb, PARCHMENT, 260, 280)).toBe(0) // and hidden
  })

  it('F02-R4 TAP THE PICTURE shows until the first tap, then is gone', () => {
    const game = new Game(seeded(13))
    game.tap(1, 1)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    run(game, 0.5)
    game.draw(fb)
    expect(rows(fb, 286, 302)).not.toEqual(rows(wall(), 286, 302))
    game.tap(10, 30) // off the picture: no nudge, no card
    run(game, 2)
    game.draw(fb)
    expect(rows(fb, 286, 302)).toEqual(rows(wall(), 286, 302))
  })

  it('F04-R2 YOU WIN THE GAME appears from 2.5 s, gilt, at y = 236', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    drawWinCard(fb, 2.4)
    expect(countColor(fb, GILT, 236, 252)).toBe(0)
    drawWinCard(fb, 4)
    expect(countColor(fb, GILT, 236, 252)).toBeGreaterThan(20)
    expect(countColor(fb, GILT, 220, 236)).toBe(0)
  })
})
