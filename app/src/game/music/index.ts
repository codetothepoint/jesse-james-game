import { renderScore, renderSteps } from '../../engine/synth.ts'
import { DUST_ON_THE_FRAME } from './dust-on-the-frame.ts'
import { THE_PICTURE_HANGS_TRUE } from './the-picture-hangs-true.ts'

// The game's two pieces (specs/04-audio.md), by the name the game flow asks for: Dust on the Frame
// is the frame's loop (AU-04), The Picture Hangs True the ending's piece (AU-06).
export type PieceName = 'frame' | 'credits'

export const SCORES = { frame: DUST_ON_THE_FRAME, credits: THE_PICTURE_HANGS_TRUE } as const

// ADR-0003: samples per second the pieces are rendered at.
export const SAMPLE_RATE = 32000

export function renderPieces(rate = SAMPLE_RATE): Record<PieceName, Float32Array> {
  return { frame: renderScore(SCORES.frame, rate), credits: renderScore(SCORES.credits, rate) }
}

// Both pieces, the frame's loop first, one note per step (see renderSteps).
export function* renderPiecesInSteps(
  rate = SAMPLE_RATE,
): Generator<void, Record<PieceName, Float32Array>> {
  const frame = yield* renderSteps(SCORES.frame, rate)
  const credits = yield* renderSteps(SCORES.credits, rate)
  return { frame, credits }
}
