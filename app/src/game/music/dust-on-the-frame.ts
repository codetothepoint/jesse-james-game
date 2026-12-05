import { noteNumber, type NoteEvent, type Score } from '../../engine/synth.ts'
import { CHORDS, type ChordName } from './chords.ts'

// "Dust on the Frame", the picture level's loop (specs/04-audio.md AU-04). Original; written for
// the spike in the scene's mood. D minor, 3/4, 64 beats a minute. A music box, a clock, and, the
// second time round, a lone fiddle.

const BEAT = 60 / 64
const BAR = 3 * BEAT

export const PROGRESSION: readonly ChordName[] = [
  'Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'Asus', 'A',
  'Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'A', 'Dm',
] // prettier-ignore

// The fiddle, from bar 9: note and length in beats.
const MELODY: readonly (readonly [string, number])[] = [
  ['A4', 2], ['G4', 1], ['F4', 3], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 3],
  ['D5', 2], ['C5', 1], ['Bb4', 2], ['A4', 1], ['E4', 2], ['C#4', 1], ['D4', 3],
] // prettier-ignore

// The two clock-tick sounds, as noise clocks in Hz (tick, tock).
const TICK_HZ = [11025, 6300] as const

function events(): NoteEvent[] {
  const out: NoteEvent[] = []
  PROGRESSION.forEach((name, bar) => {
    const { root, figure, bass } = CHORDS[name]
    const t0 = bar * BAR
    const last = bar === PROGRESSION.length - 1
    figure.forEach((step, k) => {
      if (last && k > 2) return
      out.push({
        voice: 'arp',
        start: t0 + (k * BEAT) / 2,
        duration: BEAT / 2,
        note: root + step,
        volume: k === 0 ? 0.2 : 0.16,
      })
    })
    out.push({ voice: 'bass', start: t0, duration: BAR * 0.92, note: bass, volume: 0.24 })
    for (let k = 0; k < 3; k += 1) {
      out.push({
        voice: 'tick',
        start: t0 + k * BEAT,
        duration: 0,
        note: k % 2 === 0 ? TICK_HZ[0] : TICK_HZ[1],
        volume: 0.05,
      })
    }
  })
  let t = 8 * BAR
  for (const [name, beats] of MELODY) {
    out.push({
      voice: 'lead',
      start: t,
      duration: beats * BEAT * 0.98,
      note: noteNumber(name),
      volume: 0.2,
    })
    t += beats * BEAT
  }
  return out
}

export const DUST_ON_THE_FRAME: Score = {
  events: events(),
  length: PROGRESSION.length * BAR + 2.5,
  fadeIn: 0.4,
  fadeOut: 3,
}
