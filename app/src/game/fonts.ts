import type { BitmapFont } from '../engine/font.ts'
import { TEXT_FONT } from '../generated/fonts.ts'

// specs/03-art-direction.md AR-13: the one stock face, 8 px a character, 20 px a line. Text drawn at
// y has its line's top at y (AR-12).
export const FONT: BitmapFont = TEXT_FONT
