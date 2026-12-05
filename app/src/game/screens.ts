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
    fb.blendRect(0, y, WIDTH, 1, INK, alpha)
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
const THE_END_Y = 152 // F04-R6: where the roll stops, by the top of its last line
const TAP_AGAIN_Y = 180
const LINE_HEIGHT: Readonly<Record<CreditKind, number>> = {
  gilt: 22,
  heading: 15,
  name: 17,
  blank: 17,
}
const ROLL_LENGTH = CREDITS.reduce((sum, line) => sum + LINE_HEIGHT[line.kind], 0)
// The roll holds once its bottom edge, under its last line "The End", is this high.
export const CREDITS_HOLD = THE_END_Y + LINE_HEIGHT.gilt

// The y of the roll's bottom edge, `t` seconds into the credits, as if it never stopped.
export function creditsBottom(t: number): number {
  return HEIGHT - CREDITS_SPEED * t + ROLL_LENGTH
}

// F04-R5, F04-R6. `t` is seconds since the credits started. The roll rises until its last line,
// "The End", reaches y = 152, then stays there with "TAP TO PLAY AGAIN" pulsing below it.
export function drawCredits(fb: Framebuffer, t: number): void {
  fb.clear(INK)
  const held = creditsBottom(t) <= CREDITS_HOLD
  const fade = Math.min(1, t / 1.5)
  let y = held ? CREDITS_HOLD - ROLL_LENGTH : HEIGHT - CREDITS_SPEED * t
  for (const line of CREDITS) {
    if (line.kind !== 'blank' && y > -24 && y < HEIGHT) {
      const font = line.kind === 'heading' ? FONTS.small : FONTS.body
      const color =
        line.kind === 'heading' ? DIM_PARCHMENT : line.kind === 'gilt' ? GILT : PARCHMENT
      drawText(fb, font, line.text, CENTRE, Math.round(y), color, 'center', fade)
    }
    y += LINE_HEIGHT[line.kind]
  }
  if (held) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3)
    drawText(
      fb,
      FONTS.small,
      TAP_TO_PLAY_AGAIN,
      CENTRE,
      TAP_AGAIN_Y,
      DIM_PARCHMENT,
      'center',
      pulse,
    )
  }
}
