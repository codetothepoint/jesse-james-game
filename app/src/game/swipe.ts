// specs/01-design-rules.md G-03, specs/features/F06-level-stakeout.md F06-R2: a touch that moves
// at least 8 game pixels between where it starts and where it lifts is a swipe, in the direction of
// its larger movement (a tie goes across). A shorter touch is a tap.

export type Direction = 'up' | 'down' | 'left' | 'right'

export const SWIPE_MIN = 8

export function swipeOf(dx: number, dy: number): Direction | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return null
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left'
  return dy > 0 ? 'down' : 'up'
}

export const STEPS: Readonly<Record<Direction, readonly [number, number]>> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}
