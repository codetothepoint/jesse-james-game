import { animated, card, type Shot, stakeoutShot, title } from './shots.ts'
import {
  BOB_INTRO_CARD,
  BOB_OUTRO_CARD,
  FINAL_1_CARD,
  FINAL_1_SHOT,
  FINAL_2_CARD,
  FINAL_2_SHOT,
  FRANK_LAST_CARD,
  FRANK_OUTRO_CARD,
  INTRO_CARD,
  INTRO_SHOT,
  PICTURE_INTRO_CARD,
  PICTURE_INTRO_SHOT,
  PICTURE_NAME,
  PICTURE_OUTRO_CARD,
  PICTURE_OUTRO_SHOT,
  STAKEOUT_NAME,
} from './text.ts'

// specs/02-game-flow.md: the built levels in game order (FL-13, FL-15, FL-22), each with its
// intro and outro cut scene, and the cut scenes around them. From P04 the stakeout comes first
// (F13); the stand-in picture level stays after it until its own pass.

export type LevelKind = 'stakeout' | 'picture'

export interface LevelEntry {
  readonly kind: LevelKind
  readonly name: string // its button in the picker
  readonly intro: readonly Shot[]
  readonly outro: readonly Shot[]
}

export const LEVEL_LIST: readonly LevelEntry[] = [
  {
    kind: 'stakeout',
    name: STAKEOUT_NAME, // TX-48
    intro: [stakeoutShot('creep'), title(BOB_INTRO_CARD, 'bob')], // F06-R8, F06-R9
    outro: [
      stakeoutShot('turn'), // F06-R7
      title(FRANK_OUTRO_CARD, 'frank'),
      title(BOB_OUTRO_CARD, 'bob'),
      title(FRANK_LAST_CARD, 'frank'),
    ],
  },
  {
    kind: 'picture',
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
