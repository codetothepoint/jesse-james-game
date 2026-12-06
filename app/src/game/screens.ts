import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { BLACK, GREY, WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import { CREDITS_HINT, CREDITS_ROLL } from './text.ts'

// specs/features/F04-ending.md F04-R10, F04-R11: the credits roll and its hold.

export const CREDITS_SPEED = 20 // px a second
export const LINE = 20 // one line every 20 px
export const CREDITS_HOLD = 80 // the last line's top holds here
export const CREDITS_HINT_Y = 150

const LAST = CREDITS_ROLL.length - 1

// The first line's top, t seconds into the credits: from y = 180, rising, until the last line's
// top reaches y = 80.
export function creditsTop(t: number): number {
  const held = CREDITS_HOLD - LAST * LINE
  return Math.max(held, HEIGHT - CREDITS_SPEED * t)
}

export const creditsHeldAt = (t: number): boolean => creditsTop(t) <= CREDITS_HOLD - LAST * LINE

export function drawCredits(fb: Framebuffer, t: number): void {
  fb.clear(BLACK)
  const top = Math.round(creditsTop(t))
  CREDITS_ROLL.forEach((line, i) => {
    const y = top + i * LINE
    if (line !== '' && y < HEIGHT && y + LINE > 0)
      drawText(fb, FONT, line, WIDTH / 2, y, WHITE, 'center')
  })
  if (creditsHeldAt(t)) drawText(fb, FONT, CREDITS_HINT, WIDTH / 2, CREDITS_HINT_Y, GREY, 'center')
}
