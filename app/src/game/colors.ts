import { hex } from '../engine/color.ts'

// specs/03-art-direction.md AR-14: the placeholder colours. Nothing else is drawn until P03.
export const BLACK = hex('#000000')
export const DARK = hex('#404040')
export const GREY = hex('#808080')
export const LIGHT = hex('#c0c0c0')
export const WHITE = hex('#ffffff')

// specs/03-art-direction.md AR-19 Cold Missouri: the colours every card is drawn in (F03-R14).
export const CARD_BLACK = hex('#000000')
export const CARD_DARK_TEAL = hex('#004058')
export const CARD_TEAL = hex('#008888')
export const CARD_GREY = hex('#787878')
export const CARD_LIGHT_GREY = hex('#bcbcbc')
export const CARD_WHITE = hex('#f8f8f8')
export const AR19 = [
  CARD_BLACK,
  CARD_DARK_TEAL,
  CARD_TEAL,
  CARD_GREY,
  hex('#7c7c7c'),
  CARD_LIGHT_GREY,
  CARD_WHITE,
  hex('#503000'),
  hex('#f0d0b0'),
] as const
