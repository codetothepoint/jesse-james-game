import { animated, card, type Shot } from './shots.ts'
import {
  FINAL_1_CARD,
  FINAL_1_SHOT,
  FINAL_2_CARD,
  FINAL_2_SHOT,
  INTRO_CARD,
  INTRO_SHOT,
  PICTURE_INTRO_CARD,
  PICTURE_INTRO_SHOT,
  PICTURE_NAME,
  PICTURE_OUTRO_CARD,
  PICTURE_OUTRO_SHOT,
} from './text.ts'

// specs/02-game-flow.md: the built levels in game order (FL-13, FL-15, FL-22), each with its
// intro and outro cut scene, and the cut scenes around them. P02 has one level, the stand-in.

export interface LevelEntry {
  readonly name: string // its button in the picker
  readonly intro: readonly Shot[]
  readonly outro: readonly Shot[]
}

export const LEVEL_LIST: readonly LevelEntry[] = [
  {
    name: PICTURE_NAME, // TX-27
    intro: [card(PICTURE_INTRO_CARD), animated(PICTURE_INTRO_SHOT)], // F02-R16
    outro: [animated(PICTURE_OUTRO_SHOT), card(PICTURE_OUTRO_CARD)], // F02-R17
  },
]

export const INTRO: readonly Shot[] = [animated(INTRO_SHOT), card(INTRO_CARD)] // F12-R1

// F04-R8: two cut scenes in a row, played as one run.
export const FINAL_SCENES: readonly Shot[] = [
  animated(FINAL_1_SHOT),
  card(FINAL_1_CARD),
  animated(FINAL_2_SHOT),
  card(FINAL_2_CARD),
]
