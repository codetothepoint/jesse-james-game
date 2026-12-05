// specs/features/F02-picture-level.md F02-R11: Robert Ford's 34 s loop in the glass. x is in
// pixels from the picture's centre; between rows he moves in a straight line, and his pose is the
// earlier row's.

export type Pose = 'aim' | 'lower' | 'sit'

export interface FordAt {
  readonly x: number
  readonly pose: Pose
}

export const FORD_LOOP = 34

const ROWS: readonly (readonly [number, number, Pose])[] = [
  [0, 34, 'aim'],
  [8, 34, 'aim'],
  [10, 22, 'lower'],
  [11, 22, 'aim'],
  [18, 22, 'aim'],
  [20, 10, 'lower'],
  [21, 10, 'sit'],
  [30, 10, 'sit'],
  [31, 10, 'lower'],
  [33, 34, 'lower'],
  [34, 34, 'aim'],
]

export function fordAt(seconds: number): FordAt {
  const u = ((seconds % FORD_LOOP) + FORD_LOOP) % FORD_LOOP
  for (let i = 0; i + 1 < ROWS.length; i += 1) {
    const [t0, x0, pose] = ROWS[i] ?? [0, 34, 'aim']
    const [t1, x1] = ROWS[i + 1] ?? [FORD_LOOP, 34]
    if (u >= t0 && u < t1) {
      return { x: x0 + ((x1 - x0) * (u - t0)) / (t1 - t0), pose }
    }
  }
  return { x: 34, pose: 'aim' }
}
