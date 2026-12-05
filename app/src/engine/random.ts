// A random source: returns numbers in [0, 1). Game rules take one as a parameter, so tests can
// pass a fixed sequence and the game passes Math.random.
export type Random = () => number

// A small seeded generator (mulberry32) for art that must look the same every time, and for tests.
// Nearby seeds give unrelated sequences.
export function seeded(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A number in [low, high).
export function between(random: Random, low: number, high: number): number {
  return low + random() * (high - low)
}
