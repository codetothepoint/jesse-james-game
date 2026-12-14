import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  BUBBLE_TIME,
  END_HOLD,
  REACH,
  type Square,
  Stakeout,
  STAKEOUT_MAP,
  STEP_TIME,
} from '../../src/game/stakeout.ts'
import { STAKEOUT_LAYOUT } from '../../src/game/stakeout-layout.ts'
import { BUBBLE_GAP, bubblePlace } from '../../src/game/stakeout-draw.ts'
import { StakeoutMap, TILE } from '../../src/game/stakeout-map.ts'
import { twigShape } from '../../src/game/stakeout-twig.ts'
import { GUARD } from '../../src/game/shots.ts'
import { type Direction, swipeOf } from '../../src/game/swipe.ts'
import { BUBBLE_PHRASES } from '../../src/game/text.ts'
import { notTwig, pathTo } from './stakeout-way.ts'

// P04-W3: the stakeout's rules (specs/features/F06-level-stakeout.md).

const MAP = STAKEOUT_MAP
const { start: START, frank: FRANK, cols: COLS, rows: ROWS } = MAP
const cellAt = (col: number, row: number) => MAP.cellAt(col, row)
const open = (col: number, row: number) => MAP.open(col, row)
const distanceToFrank = (q: Square) => MAP.distanceToFrank(q)

const ready = (): Stakeout => {
  const s = new Stakeout()
  s.update(GUARD)
  expect(s.closeObjective()).toBe(true)
  return s
}
const walk = (s: Stakeout, dir: Direction): void => {
  s.swipe(dir)
  s.update(STEP_TIME)
}

describe('F06 the stakeout', () => {
  it('F06-AC4 F06-R11 F06-R3 the layout: its size, Frank, the start, the edge, no twig-free way', () => {
    const map = STAKEOUT_MAP
    expect([map.cols, map.rows, map.left, map.top]).toEqual([20, 11, 0, 2])
    expect(map.frank).toEqual({ col: 10, row: 1 })
    expect(map.start).toEqual({ col: 9, row: 10 })
    for (let c = 0; c < map.cols; c += 1) expect(map.cellAt(c, 0)).toBe('edge')
    // Every way to Frank crosses a twig: there is a way, but none through open ground alone.
    expect(pathTo(() => true)).not.toBeNull()
    expect(pathTo(notTwig)).toBeNull()
  })

  it('AR-30 every twig on the layout is drawn unlike the others, whole and snapped', () => {
    const twigs: Square[] = []
    STAKEOUT_LAYOUT.forEach((line, row) => {
      ;[...line].forEach((ch, col) => {
        if (ch === 'w') twigs.push({ col, row })
      })
    })
    expect(twigs.length).toBeGreaterThan(5)
    const looks = (broken: boolean): Set<string> =>
      new Set(twigs.map((q) => JSON.stringify(twigShape(q, broken))))
    expect(looks(false).size).toBe(twigs.length)
    expect(looks(true).size).toBe(twigs.length)
    for (const q of twigs) {
      const whole = twigShape(q, false)
      const snapped = twigShape(q, true)
      expect(snapped).not.toEqual(whole)
      // 9 to 13 px of stick, in the square but for a pixel of shadow or shoot at its side.
      for (const p of [...whole, ...snapped]) {
        expect(p.x).toBeGreaterThanOrEqual(-1)
        expect(p.x).toBeLessThanOrEqual(TILE)
        expect(p.y).toBeGreaterThanOrEqual(-1)
        expect(p.y).toBeLessThanOrEqual(TILE)
      }
    }
  })

  it('F06-AC9 a touch under 8 px is a tap; 8 or more is a swipe along its larger movement', () => {
    expect(swipeOf(7, 0)).toBeNull()
    expect(swipeOf(-7, 7)).toBeNull()
    expect(swipeOf(8, 0)).toBe('right')
    expect(swipeOf(-8, 3)).toBe('left')
    expect(swipeOf(2, 8)).toBe('down')
    expect(swipeOf(2, -30)).toBe('up')
    expect(swipeOf(9, 9)).toBe('right') // a tie goes across
  })

  it('F06-AC6 F06-R12 the objective card: a swipe at 0.4 s does nothing; at 0.5 s it closes it only', () => {
    const s = new Stakeout()
    expect(s.objective).toBe(true)
    s.update(0.4)
    expect(s.closeObjective()).toBe(false)
    s.swipe('up')
    s.update(STEP_TIME)
    expect(s.bob).toEqual(START)
    s.update(0.1)
    expect(s.closeObjective()).toBe(true)
    expect(s.objective).toBe(false)
    expect(s.bob).toEqual(START)
    walk(s, 'left')
    expect(s.bob).toEqual({ col: 8, row: 10 })
  })

  it('F06-R2 a swipe moves Bob one square in 0.2 s, facing the way he steps', () => {
    const s = ready()
    s.swipe('left')
    expect(s.facing).toBe('left')
    s.update(STEP_TIME / 2)
    expect(s.bob).toEqual(START)
    expect(s.bobAt().x).toBe(START.col * 16 - 8)
    s.update(STEP_TIME / 2)
    expect(s.bob).toEqual({ col: 8, row: 10 })
  })

  it('F06-AC10 a swipe during a step is taken when it ends; of two, only the latest', () => {
    const s = ready()
    s.swipe('left')
    s.swipe('up')
    s.update(STEP_TIME)
    expect(s.bob).toEqual({ col: 8, row: 10 })
    s.update(STEP_TIME)
    expect(s.bob).toEqual({ col: 8, row: 9 })
    s.swipe('up')
    s.swipe('left')
    s.swipe('right')
    s.update(STEP_TIME)
    s.update(STEP_TIME)
    expect(s.bob).toEqual({ col: 9, row: 8 })
  })

  it('F06-AC5 F06-R13 rocks, bushes, trees, the edge, Frank and the side block; Bob turns and stays', () => {
    for (let row = 0; row < ROWS; row += 1)
      for (let col = 0; col < COLS; col += 1) {
        const cell = cellAt(col, row)
        const isFrank = col === FRANK.col && row === FRANK.row
        expect(open(col, row)).toBe(!isFrank && (cell === 'ground' || cell === 'twig'))
      }
    expect(open(-1, 5)).toBe(false)
    expect(open(COLS, 5)).toBe(false)
    expect(open(5, ROWS)).toBe(false)
    // At the start, down is off the map: he turns and stays.
    const s = ready()
    walk(s, 'down')
    expect(s.bob).toEqual(START)
    expect(s.facing).toBe('down')
    expect(s.step).toBeNull()
  })

  it('F06-AC1 F06-R4 F06-R14 F06-R15 a twig snaps once: broken, Frank shifts, the next phrase', () => {
    const s = ready()
    // Two up and two left of the start is a twig, at (7, 8).
    walk(s, 'up')
    walk(s, 'up')
    walk(s, 'left')
    expect(s.bob).toEqual({ col: 8, row: 8 })
    s.swipe('left')
    let snapped = s.update(STEP_TIME)
    expect(cellAt(7, 8)).toBe('twig')
    expect(snapped).toBe(true)
    expect(s.twigWhole({ col: 7, row: 8 })).toBe(false)
    expect(s.frankOffset).toBe(2)
    expect(s.bubble?.phrase).toBe(BUBBLE_PHRASES[0])
    // F06-AC7: back and onto it again, nothing more.
    walk(s, 'right')
    s.swipe('left')
    snapped = s.update(STEP_TIME)
    expect(snapped).toBe(false)
    expect(s.snaps).toBe(1)
    expect(s.frankOffset).toBe(2)
    // The bubble goes after 2.5 s.
    s.update(BUBBLE_TIME)
    expect(s.bubble).toBeNull()
  })

  it('F06-AC8 nine snaps: the phrases in order then round again; Frank right, left, right...', () => {
    const s = ready()
    const phrases: string[] = []
    const offsets: number[] = []
    // Snap twigs by stepping onto each whole twig square directly (the rules allow it in any order).
    const twigs: Square[] = []
    for (let row = 1; row < ROWS; row += 1)
      for (let col = 0; col < COLS; col += 1)
        if (cellAt(col, row) === 'twig') twigs.push({ col, row })
    for (const t of twigs.slice(0, 9)) {
      // Place Bob beside the twig and step on: the rules care only for the step's end.
      s.bob = { col: t.col, row: t.row + 1 }
      s.step = { from: s.bob, to: t, t: 0 }
      expect(s.update(STEP_TIME)).toBe(true)
      phrases.push(s.bubble?.phrase ?? '')
      offsets.push(s.frankOffset)
    }
    expect(phrases).toEqual([...BUBBLE_PHRASES, BUBBLE_PHRASES[0]])
    expect(offsets).toEqual([2, 0, 2, 0, 2, 0, 2, 0, 2])
  })

  it('F06-AC2 F06-R5 the level ends only within two squares of Frank, then holds 1.0 s', () => {
    const s = ready()
    const path = pathTo(() => true) as Direction[]
    for (const [i, d] of path.entries()) {
      expect(s.met).toBe(false)
      walk(s, d)
      if (i < path.length - 1) expect(distanceToFrank(s.bob)).toBeGreaterThan(REACH)
    }
    expect(s.met).toBe(true)
    expect(distanceToFrank(s.bob)).toBeLessThanOrEqual(REACH)
    const at = s.bob
    walk(s, 'down') // nothing moves now
    expect(s.bob).toEqual(at)
    expect(s.over).toBe(false)
    s.update(END_HOLD - STEP_TIME - 0.05)
    expect(s.over).toBe(false)
    s.update(0.1)
    expect(s.over).toBe(true)
  })

  it('F06-AC2 any number of snaps never ends the level', () => {
    // A field of twigs far from Frank: Bob snaps every one of them and the level goes on.
    const field = new StakeoutMap(['F....', '.....', '.....', 'wwwww', 'wwwww', 'wwSww'])
    const s = new Stakeout(field)
    s.update(GUARD)
    expect(s.closeObjective()).toBe(true)
    const tour: Direction[] = ['left', 'left', 'up', 'right', 'right', 'right', 'right', 'up']
    tour.push('left', 'left', 'left', 'left', 'down', 'down', 'right', 'right', 'right', 'right')
    for (const dir of tour) {
      walk(s, dir)
      s.update(BUBBLE_TIME) // let each bubble go, so the next snap is its own
    }
    expect(s.snaps).toBe(14)
    expect(s.met).toBe(false)
    expect(s.over).toBe(false)
  })

  it('AR-31 the bubble sits 12 px over Bob, or under him when there is no room above', () => {
    expect(bubblePlace(34, 100, 120)).toEqual({ top: 100 - BUBBLE_GAP - 34, above: true })
    expect(bubblePlace(34, 20, 40)).toEqual({ top: 40 + 1 + BUBBLE_GAP, above: false })
  })

  it('F06-R17 the layout in the code is the layout in the spec', () => {
    const spec = readFileSync(
      new URL('../../../specs/features/F06-level-stakeout.md', import.meta.url),
      'utf8',
    )
    const block = /### The layout[\s\S]*?```\n([\s\S]*?)\n```/.exec(spec)?.[1] ?? ''
    expect(block.split('\n')).toEqual([...STAKEOUT_LAYOUT])
  })

  it('F06-R17 any layout plays: a small map, centred, walked to its end', () => {
    const map = new StakeoutMap(['=====', '.TF..', '.....', '..w..', '.R...', '..S..'])
    expect([map.left, map.top]).toEqual([120, 42])
    const s = new Stakeout(map)
    s.update(GUARD)
    s.closeObjective()
    expect(s.bobAt()).toEqual({ x: 120 + 2 * 16, y: 42 + 5 * 16 })
    const way = map.wayToFrank(() => true) as Direction[]
    expect(way).toEqual(['up', 'up'])
    for (const d of way) walk(s, d)
    expect(s.snaps).toBe(1) // the twig on the way snapped
    expect(s.met).toBe(true)
  })

  it('F06-R17 a layout the level cannot use is turned down with the reason', () => {
    const bad: [string[], RegExp][] = [
      [[], /empty/],
      [['=F', '.'], /row 1/],
      [['=F.', '.x.', '..S', '...'], /unknown square 'x'/],
      [['FF.', '...', '...', '..S'], /more than one F/],
      [['F..', '...', '...', '...'], /no S/],
      [['.F.', '...', 'RRR', '...', '.S.'], /no way/],
      [['F.S'], /already within reach/],
      [['.'.repeat(21) + 'F', 'S'], /more than 20 x 11|row 1/],
    ]
    for (const [layout, why] of bad)
      expect(() => new StakeoutMap(layout), layout.join('/')).toThrow(why)
  })
})
