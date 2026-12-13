import { HEIGHT, WIDTH } from './screen.ts'
import { type Direction, STEPS } from './swipe.ts'

// specs/features/F06-level-stakeout.md F06-R11, F06-R17: a stakeout map read from a layout of
// characters (stakeout-layout.ts), so the map can be redesigned without touching the rules.

export type Cell = 'edge' | 'ground' | 'rock' | 'bush' | 'tree' | 'twig'

export interface Square {
  readonly col: number
  readonly row: number
}

export const TILE = 16 // F06-R11, px a square
export const MAX_COLS = WIDTH / TILE // 20: the most that fit on the screen
export const MAX_ROWS = Math.floor(HEIGHT / TILE) // 11
export const REACH = 2 // F06-R5: squares across plus squares down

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

export const key = (q: Square): string => `${String(q.col)},${String(q.row)}`

export class StakeoutMap {
  readonly cols: number
  readonly rows: number
  readonly frank: Square
  readonly start: Square
  // The map's top-left corner on the screen, in game pixels: the map is centred (F06-R17).
  readonly left: number
  readonly top: number
  readonly #cells: readonly (readonly Cell[])[]

  constructor(layout: readonly string[]) {
    const problem = (why: string): Error => new Error(`Stakeout layout: ${why}`)
    this.rows = layout.length
    this.cols = layout[0]?.length ?? 0
    if (this.rows === 0 || this.cols === 0) throw problem('it is empty')
    if (this.cols > MAX_COLS || this.rows > MAX_ROWS)
      throw problem(`${String(this.cols)} x ${String(this.rows)} is more than 20 x 11 squares`)
    let frank: Square | null = null
    let start: Square | null = null
    this.#cells = layout.map((line, row) => {
      if (line.length !== this.cols)
        throw problem(`row ${String(row)} is not ${String(this.cols)} long`)
      return [...line].map((ch, col) => {
        const cell = CELLS[ch]
        if (!cell)
          throw problem(`unknown square '${ch}' at column ${String(col)}, row ${String(row)}`)
        if (ch === 'F') {
          if (frank) throw problem('more than one F')
          frank = { col, row }
        }
        if (ch === 'S') {
          if (start) throw problem('more than one S')
          start = { col, row }
        }
        return cell
      })
    })
    if (!frank) throw problem('no F (Frank)')
    if (!start) throw problem("no S (Bob's start)")
    this.frank = frank
    this.start = start
    this.left = Math.floor((WIDTH - this.cols * TILE) / 2)
    this.top = Math.floor((HEIGHT - this.rows * TILE) / 2)
    if (this.distanceToFrank(this.start) <= REACH) throw problem('S is already within reach of F')
    if (!this.wayToFrank(() => true)) throw problem('there is no way from S to within reach of F')
  }

  // The square's kind, or null off the map.
  cellAt(col: number, row: number): Cell | null {
    return this.#cells[row]?.[col] ?? null
  }

  // F06-R13: can Bob stand on this square?
  open(col: number, row: number): boolean {
    if (col === this.frank.col && row === this.frank.row) return false
    const cell = this.cellAt(col, row)
    return cell === 'ground' || cell === 'twig'
  }

  distanceToFrank(q: Square): number {
    return Math.abs(q.col - this.frank.col) + Math.abs(q.row - this.frank.row)
  }

  // The fewest steps from the start to a square within reach of Frank, through open squares that
  // `allowed` also accepts, as directions; null if there is no such way (F06-R3, F06-R17).
  wayToFrank(allowed: (q: Square) => boolean): Direction[] | null {
    const prev = new Map<string, [string, Direction]>([[key(this.start), ['', 'up']]])
    const queue: Square[] = [this.start]
    for (let i = 0; i < queue.length; i += 1) {
      const q = queue[i] as Square
      if (this.distanceToFrank(q) <= REACH) {
        const path: Direction[] = []
        for (let k = key(q); k !== key(this.start);) {
          const [p, d] = prev.get(k) as [string, Direction]
          path.unshift(d)
          k = p
        }
        return path
      }
      for (const d of ['up', 'left', 'right', 'down'] as const) {
        const [dc, dr] = STEPS[d]
        const n = { col: q.col + dc, row: q.row + dr }
        if (prev.has(key(n)) || !this.open(n.col, n.row) || !allowed(n)) continue
        prev.set(key(n), [key(q), d])
        queue.push(n)
      }
    }
    return null
  }
}
