import { bayer, mix, shade } from '../../engine/color.ts'
import { Framebuffer, type Point } from '../../engine/framebuffer.ts'
import { seeded } from '../../engine/random.ts'
import { clamp } from './light.ts'
import { INK, RAMPS, tone } from './palette.ts'

// specs/03-art-direction.md AR-06: the picture, upright. A 10 px gilt frame with a rounded, beaded
// moulding lit from the upper left, around a landscape (sky, low hills, a field, a lone tree at the
// left) with a dark bay horse in profile facing left, black legs and a white blaze. Old varnish
// darkens the canvas toward its edges.

export const PICTURE = { width: 126, height: 98, frame: 10 } as const

function drawFrame(pb: Framebuffer): void {
  const { width: w, height: h, frame } = PICTURE
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const e = Math.min(x, y, w - 1 - x, h - 1 - y) // distance in from the outer edge
      if (e >= frame) continue
      const sideways = Math.min(x, w - 1 - x) < Math.min(y, h - 1 - y)
      const lit = sideways ? x < w / 2 : y < h / 2 // the left and top sides face the window
      const bulge = Math.sin(((e + 0.5) / frame) * Math.PI)
      let level = 0.35 + 0.35 * bulge * (lit ? 1 : 0.45) + (lit ? 0.08 : -0.12)
      if (e === 0) level = 0.1
      if (e === frame - 1) level = lit ? 0.15 : 0.55 // the inner lip
      if (e === 3 && (x + y) % 3 === 0) level += 0.18 // beading
      pb.set(x, y, shade(RAMPS.gold, level, x, y))
    }
  }
}

function drawLandscape(canvas: Framebuffer): void {
  const { width: cw, height: ch } = canvas
  const horizon = 44
  for (let y = 0; y < ch; y += 1) {
    for (let x = 0; x < cw; x += 1) {
      const hill = 36 + 5 * Math.sin(x * 0.07 + 1.2) + 3 * Math.sin(x * 0.19)
      if (y < hill) {
        const level = 0.35 + 0.6 * (y / horizon) + 0.05 * Math.sin(x * 0.05 + y * 0.2)
        canvas.set(x, y, shade(RAMPS.sky, level, x, y))
      } else if (y < horizon + 2) {
        const level = 0.25 + 0.2 * ((y - hill) / 10) + 0.1 * Math.sin(x * 0.3)
        canvas.set(x, y, shade(RAMPS.hill, level, x, y))
      } else {
        const level =
          0.55 - 0.35 * ((y - horizon) / (ch - horizon)) + 0.08 * Math.sin(x * 0.4 + y * 0.9)
        canvas.set(x, y, shade(RAMPS.field, level, x, y))
      }
    }
  }
  // The lone tree: a dappled crown, lit from the upper left, on a thin trunk.
  const random = seeded(7)
  for (let i = 0; i < 160; i += 1) {
    const a = random() * Math.PI * 2
    const r = Math.sqrt(random()) * 11
    const x = Math.round(11 + Math.cos(a) * r * 0.9)
    const y = Math.round(24 + Math.sin(a) * r * 0.85)
    const level = 0.15 + 0.35 * clamp((24 - y + (11 - x) * 0.4) / 18 + 0.5) * random()
    canvas.set(x, y, shade(RAMPS.hill, level, x, y))
  }
  for (let y = 30; y < 47; y += 1) {
    canvas.set(10, y, tone(RAMPS.wood, 1))
    canvas.set(11, y, tone(RAMPS.wood, 2))
  }
  // The horse's shadow on the field.
  for (let x = 36; x < 86; x += 1) {
    for (let y = 67; y < 70; y += 1) {
      if (clamp(1 - Math.abs(x - 60) / 26) > bayer(x, y) * 1.3)
        canvas.set(x, y, tone(RAMPS.field, 0))
    }
  }
}

function horse(width: number, height: number): Framebuffer {
  const hb = new Framebuffer(width, height)
  const dab = (x: number, y: number, level: number): void => {
    hb.set(x, y, shade(RAMPS.bay, level, x, y))
  }
  // Rounded body parts, lit from the upper left.
  const blob = (cx: number, cy: number, rx: number, ry: number, base: number): void => {
    hb.ellipse(cx, cy, rx, ry, (x, y, u, v) =>
      shade(RAMPS.bay, base + 0.35 * (-v * 0.8 - u * 0.25), x, y),
    )
  }
  // Flat parts, lighter toward their top.
  const plate = (points: readonly Point[], base: number): void => {
    const ys = points.map(([, y]) => y)
    const top = Math.min(...ys)
    const span = Math.max(...ys) - top + 1
    hb.polygon(points, (x, y) => shade(RAMPS.bay, base + 0.3 * (1 - (y - top) / span) - 0.12, x, y))
  }
  // A leg: a 3 px wide stroke along the points, its left edge a shade lighter.
  const leg = (points: readonly Point[]): void => {
    for (let i = 0; i + 1 < points.length; i += 1) {
      const [x0, y0] = points[i] ?? [0, 0]
      const [x1, y1] = points[i + 1] ?? [0, 0]
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0))
      for (let k = 0; k <= n; k += 1) {
        const x = x0 + ((x1 - x0) * k) / n
        const y = Math.round(y0 + ((y1 - y0) * k) / n)
        for (let dx = -1; dx <= 1; dx += 1) dab(Math.round(x + dx), y, dx < 0 ? 0.24 : 0.12)
      }
    }
  }
  // Far legs first.
  leg([
    [47, 50],
    [46, 60],
    [47, 67],
  ])
  leg([
    [75, 49],
    [79, 57],
    [77, 67],
  ])
  // Tail.
  for (let k = 0; k < 24; k += 1) {
    const y = 39 + k
    const x = Math.round(81 + Math.sin(k * 0.18) * 3 + k * 0.12)
    dab(x, y, 0.05)
    dab(x + 1, y, 0.12)
    if (k > 6) dab(x - 1, y, 0.08)
  }
  blob(62, 44, 19, 9, 0.55) // barrel
  blob(77, 43, 8, 8.5, 0.6) // haunch
  blob(45, 43, 8, 9, 0.6) // chest and shoulder
  plate(
    [
      [38, 38],
      [44, 35],
      [49, 39],
      [46, 46],
      [40, 47],
    ],
    0.55,
  ) // base of the neck
  plate(
    [
      [30, 22],
      [36, 20],
      [44, 34],
      [49, 39],
      [38, 44],
      [33, 34],
    ],
    0.55,
  ) // neck
  plate(
    [
      [29, 20],
      [31, 15],
      [33, 19],
      [36, 21],
      [33, 28],
      [25, 36],
      [21, 36],
      [20, 33],
      [26, 25],
    ],
    0.6,
  ) // head
  // Mane, eye, blaze, nostril.
  for (let k = 0; k < 18; k += 1) {
    const x = Math.round(32 + k * 0.62)
    const y = Math.round(20 + k * 0.85)
    dab(x, y, 0.02)
    dab(x + 1, y, 0.08)
  }
  dab(28, 24, 0)
  for (const [x, y] of [
    [27, 25],
    [26, 27],
    [25, 29],
    [24, 31],
    [23, 33],
  ] as const) {
    hb.set(x, y, tone(RAMPS.shirt, 4))
  }
  dab(21, 34, 0)
  // Near legs, black below the knee, and hooves.
  leg([
    [42, 49],
    [41, 59],
    [40, 67],
  ])
  leg([
    [71, 49],
    [74, 58],
    [71, 67],
  ])
  for (const [x, y] of [
    [40, 68],
    [47, 68],
    [71, 68],
    [77, 68],
  ] as const) {
    for (let d = -1; d <= 1; d += 1) dab(x + d, y, 0)
  }
  return hb
}

let cached: Framebuffer | null = null

// The picture as a sprite, drawn once.
export function painting(): Framebuffer {
  if (cached) return cached
  const { width: w, height: h, frame } = PICTURE
  const pb = new Framebuffer(w, h)
  drawFrame(pb)
  const cw = w - 2 * frame
  const ch = h - 2 * frame
  const canvas = new Framebuffer(cw, ch)
  drawLandscape(canvas)
  const hb = horse(cw, ch)
  for (let y = 0; y < ch; y += 1) {
    for (let x = 0; x < cw; x += 1) {
      let color = hb.opaque(x, y) ? hb.get(x, y) : canvas.get(x, y)
      // Old varnish: a warm darkening toward the edges.
      const v = Math.hypot((x - cw / 2) / cw, (y - ch / 2) / ch)
      if (v > 0.42 && (v - 0.42) * 6 > bayer(x, y)) color = mix(color, INK, 0.35)
      pb.set(x + frame, y + frame, color)
    }
  }
  cached = pb
  return pb
}
