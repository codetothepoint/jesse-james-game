// A random source: returns numbers in [0, 1). Game rules take one as a parameter, so tests can
// pass a fixed sequence and the game passes Math.random.
export type Random = () => number

// A small seeded generator (linear congruential) for art that must look the same every time.
export function seeded(seed: number): Random {
  let state = seed >>> 0 || 1
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// A number in [low, high).
export function between(random: Random, low: number, high: number): number {
  return low + random() * (high - low)
}
