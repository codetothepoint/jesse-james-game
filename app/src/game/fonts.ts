import type { BitmapFont } from '../engine/font.ts'
import { BOOK_FONT, POSTER_FONT, TEXT_FONT } from '../generated/fonts.ts'

// specs/03-art-direction.md AR-13: the one stock face, 8 px a character, 20 px a line. Text drawn at
// y has its line's top at y (AR-12).
export const FONT: BitmapFont = TEXT_FONT

// AR-21: the Book face, a plain period roman 11 px tall, for cards and thought bubbles; on cards a
// line is 14 px (F03-R14).
export const CARD_FONT: BitmapFont = BOOK_FONT

// AR-34: the Poster face, a bold slab-serif wood type of capitals 9 px tall, for the main menu's
// title and words. Lower case is set in its capitals.
export const MENU_FONT: BitmapFont = POSTER_FONT
