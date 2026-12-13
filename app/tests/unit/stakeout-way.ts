import {
  cellAt,
  distanceToFrank,
  open,
  REACH,
  type Square,
  START,
} from '../../src/game/stakeout.ts'
import { type Direction, STEPS } from '../../src/game/swipe.ts'

// Shared by the stakeout tests: ways across the stakeout's map (F06-R3, F06-R11).

export const key = (q: Square): string => `${String(q.col)},${String(q.row)}`

// Every way from the start, through squares `allowed` lets Bob stand on, as a path of directions to
// the nearest square within reach of Frank, or null.
export function pathTo(allowed: (q: Square) => boolean): Direction[] | null {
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
export const notTwig = (q: Square): boolean => cellAt(q.col, q.row) !== 'twig'
