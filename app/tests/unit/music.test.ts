import { describe, expect, it } from 'vitest'
import {
  midiToHz,
  noteNumber,
  PEAK,
  renderScore,
  renderSteps,
  type Score,
} from '../../src/engine/synth.ts'
import { renderPieces, SAMPLE_RATE, SCORES } from '../../src/game/music/index.ts'

// P01-W3: the synthesiser and the pieces (P04-W7 added the stakeout's voices; its piece is tested in stakeout-sound.test.ts) (specs/04-audio.md, ADR-0003).

const RATE = 8000 // low rate keeps the tests quick; the shapes are the same

function peak(samples: Float32Array): number {
  let p = 0
  for (const s of samples) p = Math.max(p, Math.abs(s))
  return p
}

describe('synthesiser', () => {
  it('names notes the usual way', () => {
    expect(noteNumber('C4')).toBe(60)
    expect(noteNumber('D4')).toBe(62)
    expect(noteNumber('Bb2')).toBe(46)
    expect(midiToHz(69)).toBeCloseTo(440)
    expect(() => noteNumber('H2')).toThrow()
  })

  it('AU-02 a single note comes out normalised to the peak', () => {
    const score: Score = {
      events: [{ voice: 'lead', start: 0.1, duration: 0.5, note: 62, volume: 0.5 }],
      length: 1,
      fadeIn: 0,
      fadeOut: 0,
    }
    const out = renderScore(score, RATE)
    expect(out.length).toBe(RATE)
    expect(peak(out)).toBeCloseTo(PEAK, 5)
    expect(out[0]).toBe(0) // nothing before the note starts
  })

  it('AU-02 every voice makes sound, and notes past the end are cut', () => {
    for (const voice of ['arp', 'lead', 'bass', 'tick', 'hiss', 'chirp', 'buzz'] as const) {
      const note = voice === 'tick' || voice === 'hiss' ? 11025 : 50
      const score: Score = {
        events: [{ voice, start: 0.8, duration: 1, note, volume: 0.3 }],
        length: 1,
        fadeIn: 0,
        fadeOut: 0,
      }
      const out = renderScore(score, RATE)
      expect(out.length, voice).toBe(RATE)
      expect(peak(out), voice).toBeCloseTo(PEAK, 5)
    }
  })

  it('renders the same samples in steps as in one go, every time', () => {
    const a = renderScore(SCORES.credits, RATE)
    const steps = renderSteps(SCORES.credits, RATE)
    let count = 0
    let result = steps.next()
    while (!result.done) {
      count += 1
      result = steps.next()
    }
    // ADR-0003: a step per note and per echo, and the finishing passes in slices.
    const echoes = SCORES.credits.events.filter((e) => e.voice === 'arp' || e.voice === 'lead')
    expect(count).toBeGreaterThan(SCORES.credits.events.length + echoes.length)
    expect(result.value).toEqual(a)
    expect(renderScore(SCORES.credits, RATE)).toEqual(a)
  })
})

describe('the pieces', () => {
  const pieces = renderPieces(RATE)

  it('AU-03 ADR-0003 both pieces render at the game rate to their full length', () => {
    expect(SAMPLE_RATE).toBe(32000)
    expect(SCORES.frame.length).toBeGreaterThan(40)
    expect(SCORES.credits.length).toBeGreaterThan(35)
    expect(pieces.frame.length).toBe(Math.floor(SCORES.frame.length * RATE))
    expect(pieces.credits.length).toBe(Math.floor(SCORES.credits.length * RATE))
  })

  for (const name of ['frame', 'credits'] as const) {
    it(`AU-04 AU-06 ${name}: peak is ${PEAK}, it ends in silence`, () => {
      const out = pieces[name]
      expect(peak(out)).toBeCloseTo(PEAK, 5)
      expect(Math.abs(out[out.length - 1] ?? 1)).toBeLessThan(0.01)
    })
  }

  for (const name of ['frame', 'credits'] as const) {
    it(`AU-04 AU-06 ${name}: fades in from silence over 0.4 s`, () => {
      const out = pieces[name]
      expect(Math.abs(out[0] ?? 1)).toBeLessThan(0.001)
      expect(peak(out.subarray(0, Math.floor(0.05 * RATE)))).toBeLessThan(0.2)
      expect(SCORES[name].fadeIn).toBe(0.4)
    })
  }

  it('AU-04 the frame loop: music box, bass and a tick on every beat; the lead from bar 9', () => {
    const beat = 60 / 64
    const bar = 3 * beat
    const ticks = SCORES.frame.events.filter((e) => e.voice === 'tick')
    expect(ticks.length).toBe(16 * 3)
    const leads = SCORES.frame.events.filter((e) => e.voice === 'lead')
    expect(leads.length).toBeGreaterThan(0)
    expect(Math.min(...leads.map((e) => e.start))).toBeGreaterThanOrEqual(8 * bar - 0.001)
    expect(SCORES.frame.events.some((e) => e.voice === 'arp')).toBe(true)
    expect(SCORES.frame.events.some((e) => e.voice === 'bass')).toBe(true)
  })

  it('AU-06 the credits end on D major', () => {
    const last = Math.max(...SCORES.credits.events.map((e) => e.start))
    const finalNotes = SCORES.credits.events
      .filter((e) => e.start >= last - (60 / 74) * 4 + 0.001 && e.voice !== 'tick')
      .map((e) => e.note % 12)
    expect(finalNotes).toContain(6) // F#, the major third of D
    expect(finalNotes).not.toContain(5) // no F natural
  })
})
