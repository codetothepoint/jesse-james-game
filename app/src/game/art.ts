import { Picture } from '../engine/image.ts'
import {
  PORTRAIT_BOB,
  PORTRAIT_FRANK,
  STAKEOUT_BOB,
  STAKEOUT_FRANK,
  STAKEOUT_GROUND,
} from '../generated/art.ts'

// The kept art (specs/03-art-direction.md AR-26), decoded once.

// AR-28: the stakeout scene in three layers, drawn in this order.
export const STAKEOUT = {
  ground: new Picture(STAKEOUT_GROUND),
  bob: new Picture(STAKEOUT_BOB),
  frank: new Picture(STAKEOUT_FRANK),
} as const

// AR-29: the portraits on cards, on AR-19's colours.
export type Speaker = 'bob' | 'frank'
export const PORTRAITS: Readonly<Record<Speaker, Picture>> = {
  bob: new Picture(PORTRAIT_BOB),
  frank: new Picture(PORTRAIT_FRANK),
}
