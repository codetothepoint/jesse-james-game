import { noteNumber, type NoteEvent, type Score } from '../../engine/synth.ts'
import { CHORDS, type ChordName } from './chords.ts'

// "Brush and Rail", the stakeout's piece (specs/04-audio.md AU-16). Original; written for P04 in
// the profile of AU-01: Bob waiting in the woods above the tracks. A minor, 3/4, 56 beats a minute.
// A sparse music box, three notes a bar, a held bass, and from bar 9 a low, slow fiddle. No clock:
// the woods (AU-17) fill the quiet.

const BEAT = 60 / 56
const BAR = 3 * BEAT

export const PROGRESSION: readonly ChordName[] = [
  'Am', 'F3', 'C3', 'G', 'Am', 'Dm3', 'Esus', 'E',
  'Am', 'F3', 'C3', 'G', 'Am', 'Dm3', 'E', 'Am',
] // prettier-ignore

// The music box plays every other note of the chord's figure: root, octave, fifth.
const SPARSE = [0, 2, 4] as const

// The fiddle, from bar 9: note and length in beats.
const MELODY: readonly (readonly [string, number])[] = [
  ['E4', 2], ['C4', 1], ['A3', 3], ['G3', 2], ['E3', 1], ['G3', 2], ['D4', 1],
  ['C4', 2], ['B3', 1], ['A3', 2], ['F3', 1], ['G#3', 2], ['B3', 1], ['A3', 3],
] // prettier-ignore

function events(): NoteEvent[] {
  const out: NoteEvent[] = []
  PROGRESSION.forEach((name, bar) => {
    const { root, figure, bass } = CHORDS[name]
    const t0 = bar * BAR
    SPARSE.forEach((k, j) => {
      out.push({
        voice: 'arp',
        start: t0 + j * BEAT,
        duration: BEAT * 0.8,
        note: root + (figure[k] ?? 0) + 12,
        volume: j === 0 ? 0.18 : 0.13,
      })
    })
    out.push({ voice: 'bass', start: t0, duration: BAR * 0.96, note: bass, volume: 0.22 })
  })
  let t = 8 * BAR
  for (const [name, beats] of MELODY) {
    out.push({
      voice: 'lead',
      start: t,
      duration: beats * BEAT * 0.98,
      note: noteNumber(name) + 12,
      volume: 0.2,
    })
    t += beats * BEAT
  }
  return out
}

export const BRUSH_AND_RAIL: Score = {
  events: events(),
  length: PROGRESSION.length * BAR + 2.5,
  fadeIn: 1,
  fadeOut: 3,
}
