import { shade } from '../../engine/color.ts'
import { Framebuffer } from '../../engine/framebuffer.ts'
import { lightAt } from './light.ts'
import { RAMPS, tone } from './palette.ts'

// specs/03-art-direction.md AR-09: your arm. A 20 x 27 hand sprite (back of a right hand, index
// finger out) at the fingertip, turned to point along the arm, and a white shirt sleeve from a
// shoulder off-screen at (196, 440), 30 px across at the shoulder narrowing to 16 px at the cuff,
// shaded by the window light, with a few creases near the elbow.

export const SHOULDER = [196, 440] as const

// o outline, D dark, M mid, L light. The fingertip is the middle of the top row's three pixels.
const FINGERTIP = [7.5, 0] as const
const HAND = [
  '......ooo...........',
  '.....oLMMo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oDMDo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oLMDo..........',
  '.....oLMDoooo.......',
  '.....oLMDoLMDoo.....',
  '.oo..oLMDoLMDoMoo...',
  'oLMDooLMMoLMMoLMDo..',
  '.oLMMDoMMMMMMMMMMDo.',
  '..oLMMDMMMMMMMMMMDo.',
  '..oLMMMMMMMMMMMMMDo.',
  '...oLMMMMMMMMMMMDDo.',
  '....oLMMMMMMMMMMDDo.',
  '.....oLMMMMMMMMMDo..',
  '.....oLMMMMMMMMDDo..',
  '.....oLMMMMMMMMDDo..',
  '.....oLMMMMMMMDDo...',
  '.....oLMMMMMMMDDo...',
  '.....oLMMMMMMMDDo...',
  '.....oLMMMMMMMDDo...',
]

let handCache: Framebuffer | null = null

export function hand(): Framebuffer {
  if (handCache) return handCache
  const fb = new Framebuffer(20, HAND.length)
  const colors = {
    o: tone(RAMPS.skin, 0),
    D: tone(RAMPS.skin, 2),
    M: tone(RAMPS.skin, 3),
    L: tone(RAMPS.skin, 4),
  }
  HAND.forEach((row, y) => {
    ;[...row].forEach((ch, x) => {
      if (ch === 'o' || ch === 'D' || ch === 'M' || ch === 'L') fb.set(x, y, colors[ch])
    })
  })
  handCache = fb
  return fb
}

// Draws the arm with the fingertip at (tx, ty).
export function drawArm(fb: Framebuffer, tx: number, ty: number): void {
  const [shx, shy] = SHOULDER
  const length = Math.hypot(tx - shx, ty - shy)
  const dx = (tx - shx) / length
  const dy = (ty - shy) / length
  const sprite = hand()
  const reach = sprite.height
  // Turn the sprite to point along the arm, with the tip of its finger on (tx, ty).
  const angle = Math.atan2(dx, -dy)
  const u = FINGERTIP[0] - sprite.width / 2
  const v = FINGERTIP[1] - sprite.height / 2
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  fb.blitRotated(sprite, tx - (cos * u - sin * v), ty - (sin * u + cos * v), angle)
  // The sleeve, from the shoulder to the wrist, lit from the upper left.
  const wx = tx - dx * (reach - 5)
  const wy = ty - dy * (reach - 5)
  const nx = -dy
  const ny = dx
  const n = Math.ceil(Math.hypot(wx - shx, wy - shy))
  for (let k = 0; k <= n; k += 1) {
    const f = k / n
    const cx = shx + (wx - shx) * f
    const cy = shy + (wy - shy) * f
    const half = 14.5 - 7 * f // half the width, centre to edge: 30 px across, then 16
    const cuff = k > n - 5
    for (let s = -half; s <= half; s += 0.5) {
      const x = Math.round(cx + nx * s)
      const y = Math.round(cy + ny * s)
      const across = s / half
      let level = 0.2 + lightAt(x, y) * 0.8 - 0.32 * nx * across + 0.18 * (1 - across * across)
      if (Math.abs(across) > 0.88) level -= 0.3
      if (!cuff && f > 0.55 && f < 0.8 && Math.sin(k * 0.5 + across * 0.8) > 0.92) level -= 0.14
      if (cuff) level += k === n - 4 ? -0.3 : 0.05
      fb.set(x, y, shade(RAMPS.shirt, level, x, y))
    }
  }
}
