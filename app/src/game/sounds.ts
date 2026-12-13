import { renderScore, type NoteEvent, type Score } from '../engine/synth.ts'
import type { Sound } from './flow.ts'

// The stakeout's sounds (specs/04-audio.md AU-15, AU-17 to AU-19), made by the game's own voices.
// They play over the music, and with the music toggle off too, since they are part of the play.

// AU-15: a twig snapping: a dry crack, loud at once and gone fast, and a second, quieter crack
// 0.04 s later, as a stick breaks in two places.
export const SNAP: Score = {
  events: [
    { voice: 'tick', start: 0, duration: 0.07, note: 14000, volume: 1 },
    { voice: 'tick', start: 0.04, duration: 0.05, note: 9000, volume: 0.5 },
  ],
  length: 0.12,
  fadeIn: 0,
  fadeOut: 0.02,
}

// AU-18: a soft shuffle through leaf litter as a step begins: two short swells of noise.
export const STEP: Score = {
  events: [
    { voice: 'hiss', start: 0, duration: 0.11, note: 7000, volume: 1 },
    { voice: 'hiss', start: 0.06, duration: 0.13, note: 4800, volume: 0.7 },
  ],
  length: 0.2,
  fadeIn: 0,
  fadeOut: 0,
}

// AU-19: Bob's mind: two square waves a hair apart (110 Hz and 111.2 Hz), beating slowly, for the
// bubble's 2.5 s.
const A2 = 45
export const BUZZ_HZ = [110, 111.2] as const
export const BUZZ: Score = {
  events: BUZZ_HZ.map((hz) => ({
    voice: 'buzz' as const,
    start: 0,
    duration: 2.5,
    note: A2 + 12 * Math.log2(hz / 110),
    volume: 0.5,
  })),
  length: 2.5,
  fadeIn: 0,
  fadeOut: 0,
}

// AU-17: the woods, a 16 s loop: wind in long, soft swells of low noise, and twice a far-off bird.
export const WOODS_LOOP = 16
// Each swell: when it starts, how long it lasts, its noise clock in Hz and its loudness.
const SWELLS: readonly (readonly [number, number, number, number])[] = [
  [0, 6, 1800, 0.5],
  [4.5, 5, 2600, 0.35],
  [8.5, 7, 1500, 0.55],
  [12.5, 3.4, 2200, 0.3],
]
// Each bird: when it calls, and its two notes (MIDI).
const BIRDS: readonly (readonly [number, number, number])[] = [
  [3.2, 95, 91],
  [11.1, 93, 88],
]
function woods(): NoteEvent[] {
  const out: NoteEvent[] = SWELLS.map(([start, duration, note, volume]) => ({
    voice: 'hiss' as const,
    start,
    duration,
    note,
    volume,
  }))
  for (const [start, first, second] of BIRDS) {
    out.push({ voice: 'chirp', start, duration: 0.08, note: first, volume: 0.12 })
    out.push({ voice: 'chirp', start: start + 0.14, duration: 0.1, note: second, volume: 0.1 })
  }
  return out
}
export const WOODS: Score = { events: woods(), length: WOODS_LOOP, fadeIn: 0, fadeOut: 0 }
export const WOODS_VOLUME = 0.2 // AU-17

// AU-15, AU-18, AU-19
export const SOUND_VOLUME: Readonly<Record<Sound, number>> = { snap: 0.8, step: 0.25, buzz: 0.25 }

export function renderSounds(rate: number): Record<Sound, Float32Array> {
  return {
    snap: renderScore(SNAP, rate),
    step: renderScore(STEP, rate),
    buzz: renderScore(BUZZ, rate),
  }
}
