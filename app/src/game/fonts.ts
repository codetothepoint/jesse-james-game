import type { BitmapFont } from '../engine/font.ts'
import { BODY_FONT, CARD_FONT, SMALL_FONT } from '../generated/fonts.ts'

// specs/03-art-direction.md AR-10: the three faces. Text positions in the specs give the line's top.
export const FONTS: {
  readonly card: BitmapFont
  readonly body: BitmapFont
  readonly small: BitmapFont
} = {
  card: CARD_FONT,
  body: BODY_FONT,
  small: SMALL_FONT,
}
