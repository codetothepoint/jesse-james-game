// An NES-style synthesiser (specs/04-audio.md AU-02, ADR-0003): a score of notes in, mono samples
// out. Pure arithmetic, so it runs and is tested in Node; platform/audio.ts plays the result.
//
// Voices:
//   arp  - music box: 12.5% pulse, quick decay, a quiet echo 0.27 s later
//   lead - bowed string: 25% pulse, slow attack, late vibrato, an echo 0.36 s later
//   bass - 16-step triangle
//   tick - a short click of 15-bit LFSR noise; `note` is the noise clock in Hz
//   hiss - the same noise held for `duration`, swelling in and away (wind, leaves)
//   chirp - a short, high 12.5% pulse with a quick decay (a far-off bird)
//   buzz - a 50% pulse with a slow swell in and away and no echo (Bob's mind)
// Volume envelopes move in 16 steps, and the mix goes through a one-pole low-pass.

export type Voice = 'arp' | 'lead' | 'bass' | 'tick' | 'hiss' | 'chirp' | 'buzz'

export interface NoteEvent {
  readonly voice: Voice
  // Seconds from the start of the piece.
  readonly start: number
  // Seconds the note is held (the arp rings on 0.6 s past it).
  readonly duration: number
  // MIDI note number (fractions bend the pitch); for `tick` and `hiss`, the noise clock in Hz.
  readonly note: number
  readonly volume: number
}

export interface Score {
  readonly events: readonly NoteEvent[]
  // Seconds; the piece is cut here.
  readonly length: number
  readonly fadeIn: number
  readonly fadeOut: number
}

// The loudest sample after rendering.
export const PEAK = 0.85
// The low-pass cutoff: a TV speaker's dullness (the spike's filter, as a frequency).
export const LOWPASS_HZ = 5600

const ARP_RING = 0.6
const NOISE_LENGTH = 0.03

export function midiToHz(note: number): number {
  return 440 * 2 ** ((note - 69) / 12)
}

const NOTE_NAMES: Readonly<Record<string, number>> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
}

// "D4" -> 62 (middle C is C4 = 60).
export function noteNumber(name: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(name)
  const pitch = match?.[1] === undefined ? undefined : NOTE_NAMES[match[1]]
  if (!match?.[2] || pitch === undefined) {
    throw new Error(`Not a note name: ${name}`)
  }
  return 12 * (Number(match[2]) + 1) + pitch
}

interface Envelope {
  attack?: number
  decayTo?: { time: number; level: number }
  fade?: number
  release: number
}

// Fills `levels` with the envelope of an n-sample note, in 16 steps. Exponentials are stepped by
// multiplication rather than recomputed, which keeps rendering fast on a phone.
function envelope(levels: Float32Array, n: number, rate: number, env: Envelope): void {
  const attackStep = env.attack ? 1 / (env.attack * rate) : 1
  const decayTime = env.fade ?? env.decayTo?.time
  const decayStep = decayTime === undefined ? 1 : Math.exp(-1 / (decayTime * rate))
  const floor = env.fade === undefined ? (env.decayTo?.level ?? 1) : 0
  const releaseSamples = Math.floor(env.release * rate)
  let rise = env.attack ? 0 : 1
  let decay = 1
  for (let i = 0; i < n; i += 1) {
    let e = Math.min(1, rise) * (floor + (1 - floor) * decay)
    if (releaseSamples > 0 && n > releaseSamples && i >= n - releaseSamples) {
      e *= (n - 1 - i) / Math.max(1, releaseSamples - 1)
    }
    levels[i] = Math.round(e * 15) / 15
    rise += attackStep
    decay *= decayStep
  }
}

let scratch = new Float32Array(0)
function envelopeFor(n: number, rate: number, env: Envelope): Float32Array {
  if (scratch.length < n) {
    scratch = new Float32Array(n)
  }
  envelope(scratch, n, rate, env)
  return scratch
}

function addPulse(
  out: Float32Array,
  rate: number,
  start: number,
  seconds: number,
  hz: number,
  duty: number,
  volume: number,
  env: Envelope,
  vibrato = 0,
): void {
  const first = Math.floor(start * rate)
  const n = Math.min(Math.floor(seconds * rate), out.length - first)
  const levels = envelopeFor(n, rate, env)
  const step = hz / rate
  const vibratoStart = Math.floor(0.3 * rate)
  let phase = 0
  for (let i = 0; i < n; i += 1) {
    if (vibrato !== 0 && i > vibratoStart) {
      const t = i / rate
      phase += step * (1 + vibrato * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, (t - 0.3) / 0.4))
    } else {
      phase += step
    }
    if (phase >= 1) phase -= Math.floor(phase)
    out[first + i] = (out[first + i] ?? 0) + (phase < duty ? volume : -volume) * (levels[i] ?? 0)
  }
}

function addTriangle(
  out: Float32Array,
  rate: number,
  start: number,
  seconds: number,
  hz: number,
  volume: number,
): void {
  const first = Math.floor(start * rate)
  const n = Math.min(Math.floor(seconds * rate), out.length - first)
  const levels = envelopeFor(n, rate, { attack: 0.01, release: 0.08 })
  const step = hz / rate
  let phase = 0
  for (let i = 0; i < n; i += 1) {
    const tri = 1 - 4 * Math.abs(phase - 0.5)
    const stepped = Math.round((tri + 1) * 7.5) / 7.5 - 1
    out[first + i] = (out[first + i] ?? 0) + stepped * (levels[i] ?? 0) * volume
    phase += step
    if (phase >= 1) phase -= 1
  }
}

interface Lfsr {
  state: number
  value: number
  clock: number
}

const TICK_ENVELOPE: Envelope = { attack: 0.005, fade: 0.008, release: 0 }

function addNoise(
  out: Float32Array,
  rate: number,
  start: number,
  clockHz: number,
  volume: number,
  lfsr: Lfsr,
  seconds = NOISE_LENGTH,
  env: Envelope = TICK_ENVELOPE,
): void {
  const first = Math.floor(start * rate)
  const n = Math.min(Math.floor(seconds * rate), out.length - first)
  const levels = envelopeFor(n, rate, env)
  for (let i = 0; i < n; i += 1) {
    lfsr.clock += clockHz / rate
    while (lfsr.clock >= 1) {
      lfsr.clock -= 1
      const bit = (lfsr.state ^ (lfsr.state >> 1)) & 1
      lfsr.state = (lfsr.state >> 1) | (bit << 14)
      lfsr.value = lfsr.state & 1 ? 1 : -1
    }
    out[first + i] = (out[first + i] ?? 0) + lfsr.value * (levels[i] ?? 0) * volume
  }
}

// Renders a score to mono samples in -PEAK..PEAK at `rate` samples a second.
export function renderScore(score: Score, rate: number): Float32Array {
  const steps = renderSteps(score, rate)
  for (;;) {
    const step = steps.next()
    if (step.done) {
      return step.value
    }
  }
}

const CHIRP_ENVELOPE: Envelope = { attack: 0.004, fade: 0.05, release: 0.01 }
const BUZZ_ENVELOPE: Envelope = { attack: 0.4, release: 0.8 }

// The same, one note at a time: each next() renders one note, and the last returns the samples.
// The game drives it a few milliseconds per frame, so rendering never stalls the screen.
// Samples per step of the finishing passes: a few milliseconds of work on a phone.
const FINISH_CHUNK = 16384

export function* renderSteps(score: Score, rate: number): Generator<void, Float32Array> {
  const out = new Float32Array(Math.floor(score.length * rate))
  const lfsr: Lfsr = { state: 1, value: 1, clock: 0 }
  for (const ev of score.events) {
    yield
    const hz = midiToHz(ev.note)
    switch (ev.voice) {
      case 'arp': {
        const env: Envelope = { attack: 0.005, fade: 0.45, release: 0.05 }
        const seconds = ev.duration + ARP_RING
        addPulse(out, rate, ev.start, seconds, hz, 0.125, ev.volume, env)
        yield // the echo is a second step: long notes are the slowest work
        addPulse(out, rate, ev.start + 0.27, seconds, hz, 0.125, ev.volume * 0.3, env)
        break
      }
      case 'lead': {
        const env: Envelope = {
          attack: 0.04,
          decayTo: { time: 0.5, level: 0.6 },
          release: 0.18,
        }
        addPulse(out, rate, ev.start, ev.duration, hz, 0.25, ev.volume, env, 0.006)
        yield
        addPulse(out, rate, ev.start + 0.36, ev.duration, hz, 0.25, ev.volume * 0.25, env, 0.006)
        break
      }
      case 'bass':
        addTriangle(out, rate, ev.start, ev.duration, hz, ev.volume)
        break
      case 'tick':
        addNoise(out, rate, ev.start, ev.note, ev.volume, lfsr)
        break
      case 'hiss': {
        const env: Envelope = { attack: ev.duration * 0.4, release: ev.duration * 0.55 }
        addNoise(out, rate, ev.start, ev.note, ev.volume, lfsr, ev.duration, env)
        break
      }
      case 'chirp':
        addPulse(out, rate, ev.start, ev.duration, hz, 0.125, ev.volume, CHIRP_ENVELOPE)
        break
      case 'buzz':
        addPulse(out, rate, ev.start, ev.duration, hz, 0.5, ev.volume, BUZZ_ENVELOPE, 0.004)
        break
    }
  }
  // Fades, then the low-pass, then normalise to PEAK, yielding every FINISH_CHUNK samples so no
  // single step holds up a frame.
  const fadeIn = Math.floor(score.fadeIn * rate)
  const fadeOut = Math.floor(score.fadeOut * rate)
  for (let i = 0; i < fadeIn && i < out.length; i += 1) {
    out[i] = (out[i] ?? 0) * (i / fadeIn)
  }
  for (let k = 0; k < fadeOut && k < out.length; k += 1) {
    const i = out.length - 1 - k
    out[i] = (out[i] ?? 0) * (k / fadeOut)
  }
  const a = 1 - Math.exp((-2 * Math.PI * LOWPASS_HZ) / rate)
  let acc = 0
  let peak = 0
  for (let start = 0; start < out.length; start += FINISH_CHUNK) {
    yield
    const end = Math.min(out.length, start + FINISH_CHUNK)
    for (let i = start; i < end; i += 1) {
      acc += a * ((out[i] ?? 0) - acc)
      out[i] = acc
      peak = Math.max(peak, Math.abs(acc))
    }
  }
  if (peak > 0) {
    const gain = PEAK / peak
    for (let start = 0; start < out.length; start += FINISH_CHUNK) {
      yield
      const end = Math.min(out.length, start + FINISH_CHUNK)
      for (let i = start; i < end; i += 1) {
        out[i] = (out[i] ?? 0) * gain
      }
    }
  }
  return out
}
