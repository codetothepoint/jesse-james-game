import { mix } from '../engine/color.ts'
import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import type { Mote } from './art/dust.ts'
import { fordAt } from './art/ford.ts'
import { DIM_PARCHMENT, GILT, INK, PARCHMENT } from './art/palette.ts'
import { drawParlour } from './art/parlour.ts'
import { drawCard } from './card.ts'
import { FONTS } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import {
  CREDITS,
  NAME,
  ONE_PLAYER,
  TAP_TO_BEGIN,
  TAP_TO_PLAY_AGAIN,
  THE_END,
  WIN_CARD,
  YOU_WIN,
  type CreditKind,
} from './text.ts'

// The screens other than the level: title (F01), win card and credits (F04).

const CENTRE = WIDTH / 2

// F01-R1 to F01-R3. `t` is seconds on the title.
export const TITLE_BAND = 186
export function drawTitle(fb: Framebuffer, t: number, dust: readonly Mote[]): void {
  drawParlour(fb, {
    tilt: -9 + 0.4 * Math.sin(0.6 * t),
    ford: { x: fordAt(0).x, pose: 'aim' },
    seconds: t,
    dust,
    fingertip: null,
  })
  fb.dim(0.38)
  for (let y = TITLE_BAND; y < HEIGHT; y += 1) {
    const alpha = y < TITLE_BAND + 6 ? (y - TITLE_BAND) / 6 : 0.88
    for (let x = 0; x < WIDTH; x += 1) fb.blend(x, y, INK, alpha)
  }
  drawText(fb, FONTS.card, NAME[0], CENTRE, 196, GILT, 'center')
  drawText(fb, FONTS.card, NAME[1], CENTRE, 219, PARCHMENT, 'center')
  if (Math.floor(t / 0.625) % 2 === 0)
    drawText(fb, FONTS.body, TAP_TO_BEGIN, CENTRE, 260, PARCHMENT, 'center')
  drawText(fb, FONTS.small, ONE_PLAYER, CENTRE, 290, mix(INK, DIM_PARCHMENT, 0.8), 'center')
}

// F04-R1, F04-R2. `t` is seconds since the win card appeared.
export function drawWinCard(fb: Framebuffer, t: number): void {
  drawCard(fb, WIN_CARD, Math.min(1, t / 1.5))
  if (t > 2.5)
    drawText(fb, FONTS.small, YOU_WIN, CENTRE, 236, GILT, 'center', Math.min(1, (t - 2.5) / 1))
}

export const CREDITS_SPEED = 15 // px a second, F04-R5
export const CREDITS_HOLD = 180 // F04-R6
const LINE_HEIGHT: Readonly<Record<CreditKind, number>> = {
  gilt: 22,
  heading: 15,
  name: 17,
  blank: 17,
}

// The y of the roll's bottom edge, `t` seconds into the credits.
export function creditsBottom(t: number): number {
  return HEIGHT - CREDITS_SPEED * t + CREDITS.reduce((sum, line) => sum + LINE_HEIGHT[line.kind], 0)
}

// F04-R5, F04-R6. `t` is seconds since the credits started.
export function drawCredits(fb: Framebuffer, t: number): void {
  fb.clear(INK)
  if (creditsBottom(t) < CREDITS_HOLD) {
    drawText(fb, FONTS.body, THE_END, CENTRE, 152, GILT, 'center')
    const pulse = 0.5 + 0.5 * Math.sin(t * 3)
    drawText(fb, FONTS.small, TAP_TO_PLAY_AGAIN, CENTRE, 180, DIM_PARCHMENT, 'center', pulse)
    return
  }
  const fade = Math.min(1, t / 1.5)
  let y = HEIGHT - CREDITS_SPEED * t
  for (const line of CREDITS) {
    if (line.kind !== 'blank' && y > -24 && y < HEIGHT) {
      const font = line.kind === 'heading' ? FONTS.small : FONTS.body
      const color =
        line.kind === 'heading' ? DIM_PARCHMENT : line.kind === 'gilt' ? GILT : PARCHMENT
      drawText(fb, font, line.text, CENTRE, Math.round(y), color, 'center', fade)
    }
    y += LINE_HEIGHT[line.kind]
  }
}
