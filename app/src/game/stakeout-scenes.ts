import type { Framebuffer } from '../engine/framebuffer.ts'
import type { VignetteArea } from '../engine/image.ts'
import { vignette } from '../engine/image.ts'
import { STAKEOUT } from './art.ts'
import { HEIGHT, WIDTH } from './screen.ts'

// specs/03-art-direction.md AR-28: the stakeout's animated shots, drawn on the scene the owner
// picked, in its own colours, with the vignette (AR-20).

export type StakeoutBeat = 'creep' | 'turn'

export const CREEP_STEPS = [1.2, 2.4] as const // Bob moves 1 px up and right at each
export const FRANK_SHIFTS_AT = 3.0 // Frank moves 1 px left
export const FRANK_TURNS_AT = 1.5 // in the outro's first shot

// How far Bob has crept, in px, `since` seconds into the intro's shot.
export const creptBy = (since: number): number => CREEP_STEPS.filter((t) => since >= t).length

// The shot's picture before the vignette: the scene and the two figures where they are now. The
// housing round the screen (A-02) goes on with it, mirrored at its edges.
export function drawStakeoutScene(fb: Framebuffer, beat: StakeoutBeat, since: number): void {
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
}

// The vignette over a screen with `side` px of housing each side of it (A-02, AR-20): measured over
// the whole width, so the screen and the housing darken as one picture.
export const shotVignette = (side: number): VignetteArea => ({
  left: 0 - side,
  top: 0,
  width: WIDTH + 2 * side,
  height: HEIGHT,
})

export function drawStakeoutShot(
  fb: Framebuffer,
  beat: StakeoutBeat,
  since: number,
  side = 0,
): void {
  drawStakeoutScene(fb, beat, since)
  vignette(fb, shotVignette(side))
}
