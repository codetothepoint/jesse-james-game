import type { Square } from './stakeout-map.ts'
import { TILE } from './stakeout-map.ts'

// specs/03-art-direction.md AR-30: each twig on the stakeout's map is its own, drawn from its
// square's seed: a stick 9 to 13 px long at any angle, a little bent, with up to two side shoots,
// and a shadow 1 px below and right. Snapped, it is split near its middle and its halves moved
// apart, with a pale splinter at the break. Pixels are relative to the square's top-left corner.

export const SHADOW = 0
export const DARK = 1
export const MID = 2
export const LIGHT = 3
export type Shade = typeof SHADOW | typeof DARK | typeof MID | typeof LIGHT

export interface TwigPixel {
  readonly x: number
  readonly y: number
  readonly shade: Shade
}

// A small seeded random source (mulberry32), the same numbers for the same square every time.
function seeded(col: number, row: number): () => number {
  let a = (Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263) ^ 0x5bd1e995) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Piece {
  readonly x: number
  readonly y: number
  readonly shade: Shade
  readonly half: 0 | 1 // which side of the break it lies on
}

// A line of pixels from (x0, y0) along angle `a`, `n` pixels, bent sideways by up to `bend` px.
function line(x0: number, y0: number, a: number, n: number, bend: number): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < n; i += 1) {
    const t = n > 1 ? i / (n - 1) : 0
    const side = bend * (1 - (2 * t - 1) ** 2)
    const x = Math.round(x0 + Math.cos(a) * i - Math.sin(a) * side)
    const y = Math.round(y0 + Math.sin(a) * i + Math.cos(a) * side)
    const last = out[out.length - 1]
    if (!last || last[0] !== x || last[1] !== y) out.push([x, y])
  }
  return out
}

function pieces(col: number, row: number): { pieces: Piece[]; a: number; brk: [number, number] } {
  const rnd = seeded(col, row)
  const length = 9 + Math.floor(rnd() * 5)
  const a = rnd() * Math.PI
  const bend = (rnd() - 0.5) * 3
  const cx = TILE / 2 + (rnd() - 0.5) * 2
  const cy = TILE / 2 + (rnd() - 0.5) * 2
  const x0 = cx - (Math.cos(a) * (length - 1)) / 2
  const y0 = cy - (Math.sin(a) * (length - 1)) / 2
  const stick = line(x0, y0, a, length, bend)
  const breakAt = Math.floor(stick.length / 2) + Math.floor(rnd() * 3) - 1
  const out: Piece[] = []
  const knots = new Set([Math.floor(rnd() * stick.length), Math.floor(rnd() * stick.length)])
  stick.forEach(([x, y], i) => {
    const end = i === 0 || i === stick.length - 1
    const shade: Shade = end || knots.has(i) ? MID : LIGHT
    out.push({ x, y, shade, half: i < breakAt ? 0 : 1 })
  })
  // A thicker butt at one end.
  if (rnd() < 0.5) {
    const [bx, by] = (rnd() < 0.5 ? stick[0] : stick[stick.length - 1]) ?? [0, 0]
    const half: 0 | 1 = bx === stick[0]?.[0] && by === stick[0][1] ? 0 : 1
    out.push({
      x: bx + Math.round(-Math.sin(a)),
      y: by + Math.round(Math.cos(a)),
      shade: DARK,
      half,
    })
  }
  const shoots = rnd() < 0.3 ? 0 : rnd() < 0.7 ? 1 : 2
  for (let k = 0; k < shoots; k += 1) {
    const from = 2 + Math.floor(rnd() * Math.max(1, stick.length - 4))
    const [sx, sy] = stick[from] ?? [0, 0]
    const turn = (0.6 + rnd() * 0.5) * (rnd() < 0.5 ? -1 : 1)
    const n = 3 + Math.floor(rnd() * 3)
    line(sx, sy, a + turn, n, 0)
      .slice(1)
      .forEach(([x, y], i, all) => {
        const shade: Shade = i === all.length - 1 ? DARK : MID
        out.push({ x, y, shade, half: from < breakAt ? 0 : 1 })
      })
  }
  const brk = stick[breakAt] ?? [cx, cy]
  return { pieces: out, a, brk: [brk[0], brk[1]] }
}

const shapes = new Map<string, readonly TwigPixel[]>()

// The twig in this square, whole or snapped: shadow pixels first, then the twig over them.
export function twigShape(q: Square, broken: boolean): readonly TwigPixel[] {
  const id = `${String(q.col)},${String(q.row)},${broken ? 'b' : 'w'}`
  const known = shapes.get(id)
  if (known) return known
  const { pieces: parts, a, brk } = pieces(q.col, q.row)
  const along: [number, number] = [Math.cos(a), Math.sin(a)]
  const across: [number, number] = [-Math.sin(a), Math.cos(a)]
  const shift = (half: 0 | 1): [number, number] => {
    if (!broken) return [0, 0]
    const s = half === 0 ? -1 : 1
    return [
      Math.round(s * along[0] + s * across[0] * 0.9),
      Math.round(s * along[1] + s * across[1] * 0.9),
    ]
  }
  const twig = new Map<string, TwigPixel>()
  for (const p of parts) {
    const [dx, dy] = shift(p.half)
    if (broken && p.x === brk[0] && p.y === brk[1]) continue // the break itself
    twig.set(`${String(p.x + dx)},${String(p.y + dy)}`, {
      x: p.x + dx,
      y: p.y + dy,
      shade: p.shade,
    })
  }
  if (broken) {
    const [dx, dy] = shift(1)
    const sx = brk[0] + dx
    const sy = brk[1] + dy
    twig.set(`${String(sx)},${String(sy)}`, { x: sx, y: sy, shade: LIGHT })
  }
  const shadow: TwigPixel[] = []
  for (const p of twig.values()) {
    const k = `${String(p.x + 1)},${String(p.y + 1)}`
    if (!twig.has(k)) shadow.push({ x: p.x + 1, y: p.y + 1, shade: SHADOW })
  }
  const shape = [...shadow, ...twig.values()]
  shapes.set(id, shape)
  return shape
}
