import type { Framebuffer } from '../engine/framebuffer.ts'
import { vignette } from '../engine/image.ts'
import { STAKEOUT } from './art.ts'

// specs/03-art-direction.md AR-28: the stakeout's animated shots, drawn on the scene the owner
// picked, in its own colours, with the vignette (AR-20).

export type StakeoutBeat = 'creep' | 'turn'

export const CREEP_STEPS = [1.2, 2.4] as const // Bob moves 1 px up and right at each
export const FRANK_SHIFTS_AT = 3.0 // Frank moves 1 px left
export const FRANK_TURNS_AT = 1.5 // in the outro's first shot

// How far Bob has crept, in px, `since` seconds into the intro's shot.
export const creptBy = (since: number): number => CREEP_STEPS.filter((t) => since >= t).length

export function drawStakeoutShot(fb: Framebuffer, beat: StakeoutBeat, since: number): void {
  STAKEOUT.ground.draw(fb)
  if (beat === 'creep') {
    STAKEOUT.frank.draw(fb, since >= FRANK_SHIFTS_AT ? -1 : 0, 0)
    const d = creptBy(since)
    STAKEOUT.bob.draw(fb, d, -d)
  } else {
    // The outro opens where the intro left them; Frank turns.
    STAKEOUT.frank.draw(fb, -1, 0, since >= FRANK_TURNS_AT)
    STAKEOUT.bob.draw(fb, CREEP_STEPS.length, -CREEP_STEPS.length)
  }
  vignette(fb)
}
