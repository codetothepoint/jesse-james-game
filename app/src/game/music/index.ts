import { renderScore, renderSteps } from '../../engine/synth.ts'
import { DUST_ON_THE_FRAME } from './dust-on-the-frame.ts'
import { THE_PICTURE_HANGS_TRUE } from './the-picture-hangs-true.ts'

// The game's two pieces (specs/04-audio.md), by the name the game flow asks for.
export type PieceName = 'level' | 'credits'

export const SCORES = { level: DUST_ON_THE_FRAME, credits: THE_PICTURE_HANGS_TRUE } as const

// ADR-0003: samples per second the pieces are rendered at.
export const SAMPLE_RATE = 32000

export function renderPieces(rate = SAMPLE_RATE): Record<PieceName, Float32Array> {
  return { level: renderScore(SCORES.level, rate), credits: renderScore(SCORES.credits, rate) }
}

// Both pieces, the level first, one note per step (see renderSteps).
export function* renderPiecesInSteps(
  rate = SAMPLE_RATE,
): Generator<void, Record<PieceName, Float32Array>> {
  const level = yield* renderSteps(SCORES.level, rate)
  const credits = yield* renderSteps(SCORES.credits, rate)
  return { level, credits }
}
