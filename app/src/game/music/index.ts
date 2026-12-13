import { renderScore, type Score } from '../../engine/synth.ts'
import { WOODS } from '../sounds.ts'
import { BRUSH_AND_RAIL } from './brush-and-rail.ts'
import { DUST_ON_THE_FRAME } from './dust-on-the-frame.ts'
import { THE_PICTURE_HANGS_TRUE } from './the-picture-hangs-true.ts'

// The game's pieces (specs/04-audio.md), by the name the game flow asks for: Dust on the Frame is
// the frame's loop (AU-04), Brush and Rail the stakeout's (AU-16), The Picture Hangs True the
// ending's piece (AU-06).
export type PieceName = 'frame' | 'stakeout' | 'credits'

export const SCORES = {
  frame: DUST_ON_THE_FRAME,
  stakeout: BRUSH_AND_RAIL,
  credits: THE_PICTURE_HANGS_TRUE,
} as const

// ADR-0003: samples per second the pieces are rendered at.
export const SAMPLE_RATE = 32000

export function renderPieces(rate = SAMPLE_RATE): Record<PieceName, Float32Array> {
  return {
    frame: renderScore(SCORES.frame, rate),
    stakeout: renderScore(SCORES.stakeout, rate),
    credits: renderScore(SCORES.credits, rate),
  }
}

// What the game renders in steps after its first frame (ADR-0003), in this order: the frame's loop
// first, since it plays from the first tap; then the stakeout's woods and piece; the ending last.
export const RENDER_ORDER: readonly {
  readonly name: PieceName | 'woods'
  readonly score: Score
}[] = [
  { name: 'frame', score: SCORES.frame },
  { name: 'woods', score: WOODS },
  { name: 'stakeout', score: SCORES.stakeout },
  { name: 'credits', score: SCORES.credits },
]
