import { drawText, wrapText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { BLACK, GREY, WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'

// specs/03-art-direction.md AR-16: the placeholder title card.

export const CARD_TEXT_WIDTH = 280
export const CARD_RULE_INSET = 8

// The card's lines, wrapped; a blank line stays blank.
export function cardLines(text: readonly string[]): string[] {
  return text.flatMap((line) => (line === '' ? [''] : wrapText(FONT, line, CARD_TEXT_WIDTH)))
}

// The top of the first line: the block is centred on the screen.
export function cardTop(lines: readonly string[]): number {
  return Math.round(HEIGHT / 2 - (lines.length * FONT.height) / 2)
}

export function drawCard(fb: Framebuffer, text: readonly string[]): void {
  fb.clear(BLACK)
  const i = CARD_RULE_INSET
  fb.rect(i, i, WIDTH - 2 * i, 1, GREY)
  fb.rect(i, HEIGHT - 1 - i, WIDTH - 2 * i, 1, GREY)
  fb.rect(i, i, 1, HEIGHT - 2 * i, GREY)
  fb.rect(WIDTH - 1 - i, i, 1, HEIGHT - 2 * i, GREY)
  const lines = cardLines(text)
  let y = cardTop(lines)
  for (const line of lines) {
    drawText(fb, FONT, line, WIDTH / 2, y, WHITE, 'center')
    y += FONT.height
  }
}
