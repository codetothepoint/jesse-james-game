import { noteNumber } from '../../engine/synth.ts'

// The chords the pieces share (specs/04-audio.md): the arpeggio's root, the music-box figure
// above it in semitones, and the bass note.
export interface Chord {
  readonly root: number
  readonly figure: readonly number[]
  readonly bass: number
}

const MINOR = [0, 7, 12, 15, 12, 7]
const MAJOR = [0, 7, 12, 16, 12, 7]
const SUS4 = [0, 7, 12, 17, 12, 7]

const chord = (root: string, figure: readonly number[], bass: string): Chord => ({
  root: noteNumber(root),
  figure,
  bass: noteNumber(bass),
})

export const CHORDS = {
  Dm: chord('D4', MINOR, 'D2'),
  D: chord('D4', MAJOR, 'D2'),
  Bb: chord('Bb3', MAJOR, 'Bb1'),
  F: chord('F4', MAJOR, 'F2'),
  C: chord('C4', MAJOR, 'C2'),
  Gm: chord('G3', MINOR, 'G1'),
  Asus: chord('A3', SUS4, 'A1'),
  A: chord('A3', MAJOR, 'A1'),
  Am: chord('A3', MINOR, 'A1'),
  G: chord('G3', MAJOR, 'G1'),
  Dm3: chord('D3', MINOR, 'D2'),
  E: chord('E3', MAJOR, 'E1'),
  Esus: chord('E3', SUS4, 'E1'),
  F3: chord('F3', MAJOR, 'F1'),
  C3: chord('C3', MAJOR, 'C2'),
} as const satisfies Record<string, Chord>

export type ChordName = keyof typeof CHORDS
