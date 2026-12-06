import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { BLACK, GREY, WHITE } from './colors.ts'
import { drawCard } from './card.ts'
import { FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import {
  CREDITS,
  NAME,
  ONE_PLAYER,
  TAP_TO_BEGIN,
  TAP_TO_PLAY_AGAIN,
  WIN_CARD,
  YOU_WIN,
} from './text.ts'

// The screens other than the level, in the placeholder look (AR-14, AR-16), until P02-W2 replaces
// them with the frame: title, win card and credits.

const CENTRE = WIDTH / 2

export function drawTitle(fb: Framebuffer, t: number): void {
  fb.clear(BLACK)
  drawText(fb, FONT, `${NAME[0]} ${NAME[1]}`, CENTRE, 40, WHITE, 'center')
  if (Math.floor(t / 0.625) % 2 === 0) drawText(fb, FONT, TAP_TO_BEGIN, CENTRE, 90, WHITE, 'center')
  drawText(fb, FONT, ONE_PLAYER, CENTRE, 130, GREY, 'center')
}

export function drawWinCard(fb: Framebuffer, t: number): void {
  drawCard(fb, WIN_CARD)
  if (t > 2.5) drawText(fb, FONT, YOU_WIN, CENTRE, 140, WHITE, 'center')
}

export const CREDITS_SPEED = 15 // px a second
const LINE = FONT.height
const ROLL_LENGTH = CREDITS.length * LINE
const THE_END_Y = 70 // where the roll stops, by the top of its last line
export const CREDITS_HOLD = THE_END_Y + LINE

// The y of the roll's bottom edge, `t` seconds into the credits, as if it never stopped.
export function creditsBottom(t: number): number {
  return HEIGHT - CREDITS_SPEED * t + ROLL_LENGTH
}

export function drawCredits(fb: Framebuffer, t: number): void {
  fb.clear(BLACK)
  const held = creditsBottom(t) <= CREDITS_HOLD
  let y = held ? CREDITS_HOLD - ROLL_LENGTH : HEIGHT - CREDITS_SPEED * t
  for (const line of CREDITS) {
    if (line.kind !== 'blank' && y > -LINE && y < HEIGHT)
      drawText(
        fb,
        FONT,
        line.text,
        CENTRE,
        Math.round(y),
        line.kind === 'heading' ? GREY : WHITE,
        'center',
      )
    y += LINE
  }
  if (held) drawText(fb, FONT, TAP_TO_PLAY_AGAIN, CENTRE, 120, GREY, 'center')
}
