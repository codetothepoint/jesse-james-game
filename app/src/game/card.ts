import { mix } from '../engine/color.ts'
import { drawText, wrapText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { DIM_PARCHMENT, INK, PARCHMENT } from './art/palette.ts'
import { FONTS } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'

// specs/features/F03-cards.md: the title-card look shared by the monologue and the win card.

export const CARD_TEXT_WIDTH = 150 // F03-R2
export const ORNAMENT_FROM_EDGE = 56 // F03-R1

// F03-R2: the card's lines, wrapped; a blank line stays blank.
export function cardLines(text: readonly string[]): string[] {
  return text.flatMap((line) => (line === '' ? [''] : wrapText(FONTS.card, line, CARD_TEXT_WIDTH)))
}

// The top of the first line, so the block is centred on the screen.
export function cardTop(lines: readonly string[]): number {
  return Math.round(HEIGHT / 2 - (lines.length * FONTS.card.height) / 2)
}

// Draws a card faded in by `fade` (0..1): everything blends from ink toward its colour (AR-11).
export function drawCard(fb: Framebuffer, text: readonly string[], fade: number): void {
  fb.clear(INK)
  const dim = mix(INK, DIM_PARCHMENT, fade)
  const bright = mix(INK, PARCHMENT, fade)
  // F03-R1: two rules, inset 10 and 13 px from the sides and 34 and 37 px from top and bottom.
  for (const [side, top] of [
    [10, 34],
    [13, 37],
  ] as const) {
    const w = WIDTH - 2 * side
    const h = HEIGHT - 2 * top
    fb.rect(side, top, w, 1, dim)
    fb.rect(side, HEIGHT - 1 - top, w, 1, dim)
    fb.rect(side, top, 1, h, dim)
    fb.rect(WIDTH - 1 - side, top, 1, h, dim)
  }
  // A small square ornament on each inner corner.
  for (const [x, y] of [
    [13, 37],
    [WIDTH - 14, 37],
    [13, HEIGHT - 38],
    [WIDTH - 14, HEIGHT - 38],
  ] as const) {
    fb.rect(x - 2, y - 2, 5, 5, INK)
    fb.rect(x - 1, y - 1, 3, 3, dim)
    fb.set(x, y, bright)
  }
  // A short ornamented rule 56 px from the top and from the bottom.
  for (const y of [ORNAMENT_FROM_EDGE, HEIGHT - 1 - ORNAMENT_FROM_EDGE]) {
    fb.rect(WIDTH / 2 - 18, y, 36, 1, dim)
    fb.set(WIDTH / 2, y - 1, dim)
    fb.set(WIDTH / 2, y + 1, dim)
  }
  const lines = cardLines(text)
  let y = cardTop(lines)
  for (const line of lines) {
    drawText(fb, FONTS.card, line, WIDTH / 2, y, bright, 'center')
    y += FONTS.card.height
  }
}
