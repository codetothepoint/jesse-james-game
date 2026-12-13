import { renderScore, type Score } from '../engine/synth.ts'
import type { Sound } from './flow.ts'

// specs/04-audio.md AU-15: the stakeout's twig snap, made by the noise voice: a dry crack, loud at
// once and gone fast, and a second, quieter crack 0.04 s later, as a stick breaks in two places.
export const SNAP: Score = {
  events: [
    { voice: 'tick', start: 0, duration: 0.07, note: 14000, volume: 1 },
    { voice: 'tick', start: 0.04, duration: 0.05, note: 9000, volume: 0.5 },
  ],
  length: 0.12,
  fadeIn: 0,
  fadeOut: 0.02,
}

export const SOUND_VOLUME: Readonly<Record<Sound, number>> = { snap: 0.8 } // AU-15

export function renderSounds(rate: number): Record<Sound, Float32Array> {
  return { snap: renderScore(SNAP, rate) }
}
