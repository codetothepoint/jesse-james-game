import { STAKEOUT_MAP } from '../../src/game/stakeout.ts'
import type { Square } from '../../src/game/stakeout-map.ts'
import type { Direction } from '../../src/game/swipe.ts'

// Shared by the stakeout tests: ways across the stakeout's map (F06-R3, F06-R11).

export const pathTo = (allowed: (q: Square) => boolean, map = STAKEOUT_MAP): Direction[] | null =>
  map.wayToFrank(allowed)
export const notTwig = (q: Square): boolean => STAKEOUT_MAP.cellAt(q.col, q.row) !== 'twig'
