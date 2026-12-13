import { describe, expect, it } from 'vitest'
import {
  BUBBLE_TIME,
  cellAt,
  COLS,
  distanceToFrank,
  END_HOLD,
  FRANK,
  LAYOUT,
  open,
  REACH,
  ROWS,
  type Square,
  Stakeout,
  START,
  STEP_TIME,
} from '../../src/game/stakeout.ts'
import { GUARD } from '../../src/game/shots.ts'
import { type Direction, STEPS, swipeOf } from '../../src/game/swipe.ts'
import { BUBBLE_PHRASES } from '../../src/game/text.ts'

// P04-W3: the stakeout's rules (specs/features/F06-level-stakeout.md).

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
const key = (q: Square): string => `${String(q.col)},${String(q.row)}`

// Every way from the start, through squares `allowed` lets Bob stand on, as a path of directions to
// the nearest square within reach of Frank, or null.
function pathTo(allowed: (q: Square) => boolean): Direction[] | null {
  const prev = new Map<string, [string, Direction]>([[key(START), ['', 'up']]])
  const queue: Square[] = [START]
  while (queue.length) {
    const q = queue.shift() as Square
    if (distanceToFrank(q) <= REACH) {
      const path: Direction[] = []
      let k = key(q)
      while (k !== key(START)) {
        const [p, d] = prev.get(k) as [string, Direction]
        path.unshift(d)
        k = p
      }
      return path
    }
    for (const d of ['up', 'left', 'right', 'down'] as const) {
      const [dc, dr] = STEPS[d]
      const n = { col: q.col + dc, row: q.row + dr }
      if (prev.has(key(n)) || !open(n.col, n.row) || !allowed(n)) continue
      prev.set(key(n), [key(q), d])
      queue.push(n)
    }
  }
  return null
}
const notTwig = (q: Square): boolean => cellAt(q.col, q.row) !== 'twig'

describe('F06 the stakeout', () => {
  it('F06-AC4 F06-R11 F06-R3 the layout: its size, Frank, the start, the edge, a twig-free way', () => {
    expect(LAYOUT).toHaveLength(ROWS)
    for (const row of LAYOUT) expect(row).toHaveLength(COLS)
    expect(FRANK).toEqual({ col: 10, row: 1 })
    expect(START).toEqual({ col: 9, row: 10 })
    for (let c = 0; c < COLS; c += 1) expect(cellAt(c, 0)).toBe('edge')
    const quiet = pathTo(notTwig)
    const shortest = pathTo(() => true)
    expect(quiet).not.toBeNull()
    expect(shortest).not.toBeNull()
    // The shortest way crosses a twig, so the quiet way is longer.
    expect((shortest as Direction[]).length).toBeLessThan((quiet as Direction[]).length)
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
    // Three squares left of the start is a twig, at (6, 10).
    walk(s, 'left')
    walk(s, 'left')
    expect(s.bob).toEqual({ col: 7, row: 10 })
    s.swipe('left')
    let snapped = s.update(STEP_TIME)
    expect(cellAt(6, 10)).toBe('twig')
    expect(snapped).toBe(true)
    expect(s.twigWhole({ col: 6, row: 10 })).toBe(false)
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

  it('F06-AC8 seven snaps: the phrases in order then round again; Frank right, left, right...', () => {
    const s = ready()
    const phrases: string[] = []
    const offsets: number[] = []
    // Snap twigs by stepping onto each whole twig square directly (the rules allow it in any order).
    const twigs: Square[] = []
    for (let row = 1; row < ROWS; row += 1)
      for (let col = 0; col < COLS; col += 1)
        if (cellAt(col, row) === 'twig') twigs.push({ col, row })
    for (const t of twigs.slice(0, 7)) {
      // Place Bob beside the twig and step on: the rules care only for the step's end.
      s.bob = { col: t.col, row: t.row + 1 }
      s.step = { from: s.bob, to: t, t: 0 }
      expect(s.update(STEP_TIME)).toBe(true)
      phrases.push(s.bubble?.phrase ?? '')
      offsets.push(s.frankOffset)
    }
    expect(phrases).toEqual([...BUBBLE_PHRASES, BUBBLE_PHRASES[0]])
    expect(offsets).toEqual([2, 0, 2, 0, 2, 0, 2])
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
    const s = ready()
    for (let i = 0; i < 40; i += 1) {
      walk(s, 'left')
      walk(s, 'right')
    }
    expect(s.met).toBe(false)
  })
})
