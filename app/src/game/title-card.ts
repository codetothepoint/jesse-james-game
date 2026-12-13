import { drawText, wrapText } from '../engine/font.ts'
import { Framebuffer } from '../engine/framebuffer.ts'
import { dissolveToBlack, drawDissolved } from '../engine/image.ts'
import { PORTRAITS, type Speaker } from './art.ts'
import { CARD_DARK_TEAL, CARD_GREY, CARD_WHITE } from './colors.ts'
import { CARD_FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'

// specs/features/F03-cards.md F03-R14, F03-R15: the title card standard, drawn only in AR-19's
// colours. Full-frame title cards and pop-up cards over play both follow it.

export const LINE = 14 // px a line
export const BLANK = 7 // px for a blank line
export const RULE_INSET = 8 // AR-21, full-frame cards
export const POPUP_RULE_INSET = 4
export const FADE_IN = 0.6
export const FADE_OUT = 1.0

// F03-R14: 3 s plus 0.1 s a character, spaces counted, blank lines not.
export function cardTime(lines: readonly string[]): number {
  return 3 + 0.1 * lines.reduce((n, line) => n + line.length, 0)
}

// F03-R14: how much of the card shows, 0..1, `since` seconds into a card that lasts `time`.
export function cardLight(since: number, time: number): number {
  return Math.max(0, Math.min(1, since / FADE_IN, (time - since) / FADE_OUT))
}

// The words wrapped to `width`; a blank line stays blank.
// Worked out once for each card and width, since a card is drawn every frame.
const wrapped = new WeakMap<readonly string[], Map<number, string[]>>()
export function wrapCard(text: readonly string[], width: number): readonly string[] {
  let byWidth = wrapped.get(text)
  if (!byWidth) {
    byWidth = new Map()
    wrapped.set(text, byWidth)
  }
  let lines = byWidth.get(width)
  if (!lines) {
    lines = text.flatMap((line) => (line === '' ? [''] : wrapText(CARD_FONT, line, width)))
    byWidth.set(width, lines)
  }
  return lines
}

export const blockHeight = (lines: readonly string[]): number =>
  lines.reduce((h, line) => h + (line === '' ? BLANK : LINE), 0) - (LINE - CARD_FONT.height)

// Draws the wrapped lines centred on x, the block centred on y.
function drawBlock(fb: Framebuffer, lines: readonly string[], x: number, y: number): void {
  let top = Math.round(y - blockHeight(lines) / 2)
  for (const line of lines) {
    if (line !== '') drawText(fb, CARD_FONT, line, x, top, CARD_WHITE, 'center')
    top += line === '' ? BLANK : LINE
  }
}

function rule(fb: Framebuffer, x: number, y: number, w: number, h: number): void {
  fb.rect(x, y, w, 1, CARD_GREY)
  fb.rect(x, y + h - 1, w, 1, CARD_GREY)
  fb.rect(x, y, 1, h, CARD_GREY)
  fb.rect(x + w - 1, y, 1, h, CARD_GREY)
}

// AR-29: the portrait's place and the words' space beside it.
export const PORTRAIT_X = 16
export const PORTRAIT_Y = 26
export const PORTRAIT_SIZE = 128
export const WORDS_LEFT = 152
export const WORDS_RIGHT = 304
export const TEXT_WIDTH = WIDTH - 2 * RULE_INSET - 24 // 280, with a margin inside the rule

// The words' space on a full-frame card: its centre and its width.
export function wordsSpace(speaker: Speaker | null): { x: number; width: number } {
  return speaker
    ? { x: (WORDS_LEFT + WORDS_RIGHT) / 2, width: WORDS_RIGHT - WORDS_LEFT }
    : { x: WIDTH / 2, width: TEXT_WIDTH }
}

// F03-R14, F03-R15, AR-21, AR-29: a full-frame title card, `since` seconds into its `time`.
export function drawTitleCard(
  fb: Framebuffer,
  text: readonly string[],
  speaker: Speaker | null,
  since: number,
  time: number,
): void {
  fb.clear(CARD_DARK_TEAL)
  rule(fb, RULE_INSET, RULE_INSET, WIDTH - 2 * RULE_INSET, HEIGHT - 2 * RULE_INSET)
  if (speaker) {
    rule(fb, PORTRAIT_X - 1, PORTRAIT_Y - 1, PORTRAIT_SIZE + 2, PORTRAIT_SIZE + 2)
    PORTRAITS[speaker].drawAt(fb, PORTRAIT_X, PORTRAIT_Y)
  }
  const space = wordsSpace(speaker)
  drawBlock(fb, wrapCard(text, space.width), space.x, HEIGHT / 2)
  dissolveToBlack(fb, cardLight(since, time))
}

// AR-31: a pop-up card over play, w x h centred on the screen, faded by `light`.
export function drawPopupCard(
  fb: Framebuffer,
  text: readonly string[],
  w: number,
  h: number,
  light: number,
): void {
  const card = popupSprite(text, w, h)
  drawDissolved(fb, card, Math.round((WIDTH - w) / 2), Math.round((HEIGHT - h) / 2), light)
}

// The pop-up drawn once off screen, then only copied each frame.
const popups = new WeakMap<readonly string[], Map<string, Framebuffer>>()
function popupSprite(text: readonly string[], w: number, h: number): Framebuffer {
  let bySize = popups.get(text)
  if (!bySize) {
    bySize = new Map()
    popups.set(text, bySize)
  }
  const key = `${String(w)}x${String(h)}`
  let card = bySize.get(key)
  if (!card) {
    card = new Framebuffer(w, h)
    card.clear(CARD_DARK_TEAL)
    rule(
      card,
      POPUP_RULE_INSET,
      POPUP_RULE_INSET,
      w - 2 * POPUP_RULE_INSET,
      h - 2 * POPUP_RULE_INSET,
    )
    drawBlock(card, wrapCard(text, w - 2 * POPUP_RULE_INSET - 16), w / 2, h / 2)
    bySize.set(key, card)
  }
  return card
}
