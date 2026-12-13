import { EPSILON, GUARD } from './shots.ts'
import { type Direction, STEPS } from './swipe.ts'
import { BUBBLE_PHRASES, OBJECTIVE_CARD } from './text.ts'
import { cardTime } from './title-card.ts'

// specs/features/F06-level-stakeout.md: the stakeout's rules. Bob steps one square a swipe toward
// Frank across a map of rocks, bushes, trees and twigs; a twig snaps, Frank shifts and a thought
// bubble rises; within two squares of Frank the level ends. Nothing can be lost (G-01).

export type Cell = 'edge' | 'ground' | 'rock' | 'bush' | 'tree' | 'twig'

export const COLS = 20 // F06-R11
export const ROWS = 11
export const TILE = 16
export const MAP_TOP = 2 // the map's top edge on the screen, in game pixels

// F06-R11, The layout. Row 0 is the top.
export const LAYOUT: readonly string[] = [
  '====================',
  '.T..B.w...F.w.B..R.T',
  '..R..w.B.w.w..T..B..',
  '.T..B..w..R..w..B...',
  '...w..T.B..w..R..T..',
  '.B..w....w..T..w..B.',
  '..T..R.w..B...w..R..',
  '.w..B...T..w.B..T.w.',
  '..R..w....w....w..B.',
  '.T..B..w.T..R.w..T..',
  '...R..w..S..w..B..R.',
]

export interface Square {
  readonly col: number
  readonly row: number
}

function find(ch: string): Square {
  for (let row = 0; row < LAYOUT.length; row += 1) {
    const col = (LAYOUT[row] ?? '').indexOf(ch)
    if (col >= 0) return { col, row }
  }
  throw new Error(`the layout has no ${ch}`)
}

export const FRANK = find('F')
export const START = find('S')

const CELLS: Readonly<Record<string, Cell>> = {
  '=': 'edge',
  '.': 'ground',
  F: 'ground',
  S: 'ground',
  R: 'rock',
  B: 'bush',
  T: 'tree',
  w: 'twig',
}

export function cellAt(col: number, row: number): Cell | null {
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return null
  const ch = LAYOUT[row]?.[col]
  return ch === undefined ? null : (CELLS[ch] ?? null)
}

export const STEP_TIME = 0.2 // F06-R2
export const BUBBLE_TIME = 2.5 // F06-R15
export const REACH = 2 // F06-R5: squares across plus squares down
export const END_HOLD = 1.0 // F06-R5: the outro begins this long after the objective is met
export const FRANK_SHIFT = 2 // F06-R14, px
export const OBJECTIVE_TIME = cardTime(OBJECTIVE_CARD) // F06-R12, F03-R14

export const distanceToFrank = (s: Square): number =>
  Math.abs(s.col - FRANK.col) + Math.abs(s.row - FRANK.row)

// F06-R13: can Bob stand on this square?
export function open(col: number, row: number): boolean {
  if (col === FRANK.col && row === FRANK.row) return false
  const cell = cellAt(col, row)
  return cell === 'ground' || cell === 'twig'
}

export interface Bubble {
  readonly phrase: string
  left: number // seconds it has left on screen
}

export class Stakeout {
  since = 0 // seconds on the level
  objective = true // F06-R12: the objective card shows
  bob: Square = START
  facing: Direction = 'up'
  step: { readonly from: Square; readonly to: Square; t: number } | null = null
  queued: Direction | null = null // F06-R2: the latest swipe made during a step
  readonly broken = new Set<string>() // twigs snapped, as "col,row"
  snaps = 0
  bubble: Bubble | null = null
  metAt: number | null = null // when the objective was met, in seconds on the level

  // F06-R14: right after an odd number of snaps, back in place after an even number.
  get frankOffset(): number {
    return this.snaps % 2 === 1 ? FRANK_SHIFT : 0
  }

  get met(): boolean {
    return this.metAt !== null
  }

  // F06-R5: the outro is due.
  get over(): boolean {
    return this.metAt !== null && this.since - this.metAt >= END_HOLD - EPSILON
  }

  twigWhole(s: Square): boolean {
    return cellAt(s.col, s.row) === 'twig' && !this.broken.has(`${String(s.col)},${String(s.row)}`)
  }

  // F06-R12: a tap or swipe after the guard closes the objective card. Returns true if it did,
  // so the swipe that closed it does not also move Bob.
  closeObjective(): boolean {
    if (!this.objective || this.since < GUARD - EPSILON) return false
    this.objective = false
    return true
  }

  swipe(dir: Direction): void {
    if (this.objective || this.met) return
    if (this.step) {
      this.queued = dir
      return
    }
    this.#try(dir)
  }

  #try(dir: Direction): void {
    this.facing = dir
    const [dc, dr] = STEPS[dir]
    const to = { col: this.bob.col + dc, row: this.bob.row + dr }
    if (!open(to.col, to.row)) return // F06-R13: he turns and stays
    this.step = { from: this.bob, to, t: 0 }
  }

  // Moves time on. Returns true when a twig snapped in this update (F06-R4, AU-15).
  update(dt: number): boolean {
    this.since += dt
    // F06-R12: untouched, the objective card fades out after its time (F03-R14).
    if (this.objective && this.since >= OBJECTIVE_TIME - EPSILON) this.objective = false
    if (this.bubble) {
      this.bubble.left -= dt
      if (this.bubble.left <= EPSILON) this.bubble = null
    }
    const step = this.step
    if (!step) return false
    step.t += dt
    if (step.t < STEP_TIME - EPSILON) return false
    this.step = null
    this.bob = step.to
    let snapped = false
    if (this.twigWhole(step.to)) {
      // F06-R4, F06-R14, F06-R15
      this.broken.add(`${String(step.to.col)},${String(step.to.row)}`)
      this.snaps += 1
      const phrase = BUBBLE_PHRASES[(this.snaps - 1) % BUBBLE_PHRASES.length] ?? ''
      this.bubble = { phrase, left: BUBBLE_TIME }
      snapped = true
    }
    if (distanceToFrank(this.bob) <= REACH) {
      this.metAt = this.since // F06-R5: nothing more moves
      this.queued = null
      return snapped
    }
    const next = this.queued
    this.queued = null
    if (next) this.#try(next)
    return snapped
  }

  // Bob's place on the screen, in game pixels: the top-left corner of his square, moving smoothly
  // during a step.
  bobAt(): { x: number; y: number } {
    const step = this.step
    const u = step ? Math.min(1, step.t / STEP_TIME) : 0
    const from = step ? step.from : this.bob
    const to = step ? step.to : this.bob
    return {
      x: Math.round((from.col + (to.col - from.col) * u) * TILE),
      y: Math.round(MAP_TOP + (from.row + (to.row - from.row) * u) * TILE),
    }
  }
}
