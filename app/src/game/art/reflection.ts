import type { FordAt } from './ford.ts'

// specs/03-art-direction.md AR-07: the room behind the player, as the glass shows it. Drawn in
// screen space around the picture's centre, so it moves with the picture but does not turn with it
// (F02-R12). `light` holds how bright the room is at each pixel (0..1); `figure` marks Robert
// Ford's silhouette.

export interface Reflection {
  readonly width: number
  readonly height: number
  readonly light: Float32Array
  readonly figure: Uint8Array
}

// Where his shoulders sit above the picture's centre when standing (the spike's stills).
const SHOULDERS = -18

let buffers: { light: Float32Array; figure: Uint8Array } | null = null

// The result is valid until the next call, which reuses its buffers.
export function reflection(
  width: number,
  height: number,
  cx: number,
  cy: number,
  ford: FordAt,
  seconds: number,
): Reflection {
  // The buffers are reused from frame to frame (this runs every frame); the result is read at once.
  if (buffers?.light.length !== width * height) {
    buffers = { light: new Float32Array(width * height), figure: new Uint8Array(width * height) }
  }
  const { light, figure } = buffers
  light.fill(0)
  figure.fill(0)
  const index = (x: number, y: number): number => {
    const px = Math.round(x + cx)
    const py = Math.round(y + cy)
    return px >= 0 && py >= 0 && px < width && py < height ? py * width + px : -1
  }
  const room = (x: number, y: number, value: number): void => {
    const i = index(x, y)
    if (i >= 0) light[i] = value
  }
  const ink = (x: number, y: number): void => {
    const i = index(x, y)
    if (i >= 0) {
      figure[i] = 1
      light[i] = 0
    }
  }
  const box = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    f: (x: number, y: number) => number,
  ): void => {
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) room(x, y, f(x, y))
  }

  // A dim back wall, a bright doorway on the left, a four-pane window on the right with a curtain.
  box(-70, -60, 70, 60, (x) => 0.1 + 0.03 * Math.sin(x * 0.3))
  box(-46, -44, -8, 40, (x, y) =>
    x < -43 || x > -12 || y < -41 ? 0.05 : 0.68 + 0.06 * Math.sin(y * 0.15) - (x > -18 ? 0.25 : 0),
  )
  box(-6, -46, 60, 26, (x, y) => {
    const mx = x + 6
    const my = y + 46
    const edge = Math.min(mx, 59 - x, my, 25 - y)
    if (edge < 2) return 0.05
    if (mx % 22 < 2 || my % 24 < 2) return 0.08
    return 0.74 + 0.1 * Math.sin(x * 0.2 + y * 0.1) - (edge < 4 ? 0.2 : 0)
  })
  box(55, -50, 66, 40, (x) => 0.14 + 0.06 * Math.sin(x * 1.4))
  // The sofa, low down, its back curved, an arm at each end.
  const sofaLeft = -20
  const sofaRight = 42
  const seat = 20
  for (let x = sofaLeft; x < sofaRight; x += 1) {
    const u = (x - sofaLeft) / (sofaRight - sofaLeft)
    const back = seat - 10 - Math.round(3 * Math.sin(u * Math.PI))
    for (let y = back; y < seat + 20; y += 1) {
      room(x, y, y <= back ? 0.36 : y === seat ? 0.3 : y > seat + 15 ? 0.03 : 0.07)
    }
  }
  for (const ax of [sofaLeft - 3, sofaRight - 3]) {
    box(ax, seat - 5, ax + 7, seat + 16, (_, y) => (y === seat - 5 ? 0.34 : 0.05))
  }

  // Robert Ford, backlit: a silhouette. He breathes a little.
  const fx = ford.x
  const sitting = ford.pose === 'sit'
  const by = Math.round(SHOULDERS + (sitting ? 9 : 0) + Math.sin(seconds * 1.7) * 0.6)
  const disc = (dcx: number, dcy: number, rx: number, ry: number): void => {
    for (let y = Math.floor(dcy - ry); y <= dcy + ry; y += 1) {
      for (let x = Math.floor(dcx - rx); x <= dcx + rx; x += 1) {
        if (((x + 0.5 - dcx) / rx) ** 2 + ((y + 0.5 - dcy) / ry) ** 2 <= 1) ink(x, y)
      }
    }
  }
  const limb = (points: readonly (readonly [number, number])[], r: number): void => {
    for (let i = 0; i + 1 < points.length; i += 1) {
      const [x0, y0] = points[i] ?? [0, 0]
      const [x1, y1] = points[i + 1] ?? [0, 0]
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0))
      for (let k = 0; k <= n; k += 1) disc(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r, r)
    }
  }
  disc(fx, by - 12, 5.5, 7) // head
  disc(fx + 0.5, by - 16, 5.5, 3.5) // hair
  ink(fx - 6, by - 12) // ears
  ink(fx + 6, by - 12)
  limb(
    [
      [fx, by - 6],
      [fx, by],
    ],
    2.5,
  ) // neck
  const torso = sitting ? 22 : 60
  for (let y = 0; y < torso; y += 1) {
    const half = 14 - Math.max(0, 6 - y) * 1.3 - (y > 20 ? (y - 20) * 0.1 : 0)
    for (let x = -half; x <= half; x += 1) ink(fx + x, by + y)
  }
  if (sitting) {
    disc(fx - 7, by + 25, 7, 5)
    disc(fx + 7, by + 25, 7, 5)
    limb(
      [
        [fx - 8, by + 28],
        [fx - 9, by + 40],
      ],
      3,
    )
    limb(
      [
        [fx + 8, by + 28],
        [fx + 9, by + 40],
      ],
      3,
    )
  }
  // The revolver in his hand at (hx, hy), pointing along (dx, dy).
  const revolver = (hx: number, hy: number, dx0: number, dy0: number): void => {
    const n = Math.hypot(dx0, dy0)
    const dx = dx0 / n
    const dy = dy0 / n
    const px = -dy
    const py = dx
    for (let k = -2; k < 13; k += 1)
      for (let w = -1; w <= 0; w += 1) ink(hx + dx * k + px * w, hy + dy * k + py * w)
    for (let k = 0; k < 5; k += 1)
      for (let w = -2; w <= 1; w += 1) ink(hx + dx * k + px * w, hy + dy * k + py * w)
    for (let k = 0; k < 6; k += 1) {
      for (let w = 0; w < 3; w += 1)
        ink(hx - dx * (1 + w) + px * (1 + k), hy - dy * (1 + w) + py * (1 + k))
    }
    ink(hx + dx * 12 - px * 2, hy + dy * 12 - py * 2) // front sight
  }
  if (ford.pose === 'aim') {
    limb(
      [
        [fx - 11, by + 4],
        [fx - 20, by + 5],
        [fx - 27, by + 4],
      ],
      2.5,
    )
    revolver(fx - 29, by + 3, -1, 0.08)
  } else if (ford.pose === 'lower') {
    limb(
      [
        [fx - 12, by + 5],
        [fx - 16, by + 18],
        [fx - 19, by + 27],
      ],
      2.5,
    )
    revolver(fx - 20, by + 29, -0.5, 1)
  } else {
    limb(
      [
        [fx - 12, by + 5],
        [fx - 16, by + 16],
        [fx - 17, by + 23],
      ],
      2.5,
    )
    revolver(fx - 18, by + 22, -1, 0.05)
  }
  if (!sitting)
    limb(
      [
        [fx + 12, by + 4],
        [fx + 14, by + 22],
        [fx + 14, by + 34],
      ],
      2.5,
    ) // the other arm hangs
  return { width, height, light, figure }
}
