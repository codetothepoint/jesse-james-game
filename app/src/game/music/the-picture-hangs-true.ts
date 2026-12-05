import { noteNumber, type NoteEvent, type Score } from '../../engine/synth.ts'
import { CHORDS, type ChordName } from './chords.ts'

// "The Picture Hangs True", the credits piece (specs/04-audio.md AU-06). Original; written for the
// spike. Same key as the level, 4/4, 74 beats a minute, a little warmer, ending on D major.

const BEAT = 60 / 74
const BAR = 4 * BEAT

export const PROGRESSION: readonly ChordName[] = [
  'Dm', 'F', 'C', 'Gm', 'Bb', 'F', 'A', 'Dm', 'Bb', 'C', 'A', 'D',
] // prettier-ignore

// The lead, from the first bar: note and length in beats.
const MELODY: readonly (readonly [string, number])[] = [
  ['D5', 1.5], ['E5', 0.5], ['F5', 2], ['A5', 2], ['G5', 1], ['F5', 1], ['E5', 1.5], ['D5', 0.5],
  ['C5', 2], ['D5', 3], ['Bb4', 1], ['F5', 1.5], ['D5', 0.5], ['Bb4', 2], ['C5', 1], ['A4', 1],
  ['C5', 1], ['F5', 1], ['E5', 2], ['C#5', 1], ['A4', 1], ['D5', 4], ['F5', 1.5], ['G5', 0.5],
  ['A5', 2], ['G5', 2], ['E5', 2], ['C#5', 1], ['E5', 1], ['A5', 2], ['F#5', 4],
] // prettier-ignore

function events(): NoteEvent[] {
  const out: NoteEvent[] = []
  PROGRESSION.forEach((name, bar) => {
    const { root, figure, bass } = CHORDS[name]
    const t0 = bar * BAR
    const last = bar === PROGRESSION.length - 1
    const pattern = [...figure, ...figure.slice(1, 3)]
    pattern.forEach((step, k) => {
      if (last && k > 3) return
      out.push({
        voice: 'arp',
        start: t0 + (k * BEAT) / 2,
        duration: BEAT / 2,
        note: root + step,
        volume: 0.11,
      })
    })
    out.push({ voice: 'bass', start: t0, duration: BAR * 0.48, note: bass, volume: 0.32 })
    out.push({
      voice: 'bass',
      start: t0 + BAR / 2,
      duration: BAR * 0.46,
      note: bass + 7,
      volume: 0.26,
    })
  })
  let t = 0
  for (const [name, beats] of MELODY) {
    out.push({
      voice: 'lead',
      start: t,
      duration: beats * BEAT * 0.97,
      note: noteNumber(name),
      volume: 0.22,
    })
    t += beats * BEAT
  }
  return out
}

export const THE_PICTURE_HANGS_TRUE: Score = {
  events: events(),
  length: PROGRESSION.length * BAR + 3,
  fadeIn: 0.4,
  fadeOut: 3.5,
}
