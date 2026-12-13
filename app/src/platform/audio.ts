// Plays the game's music through Web Audio (ADR-0003, specs/04-audio.md). The game renders the
// samples; this file only owns the AudioContext. Each frame main.ts tells it what should be
// playing; it starts, stops and turns pieces up or down to match.

// What the game wants to hear. `take` changes whenever a piece must start again from its beginning.
export interface MusicWish {
  readonly piece: string | null
  readonly volume: number
  readonly loop: boolean
  readonly take: number
}

interface Playing {
  readonly piece: string
  readonly take: number
  readonly source: AudioBufferSourceNode
  readonly gain: GainNode
  volume: number
}

// Safari's Audio Session API (AU-08): "playback" lets music play with the ringer switched off.
interface AudioSessionNavigator {
  audioSession?: { type: string }
}

// iPhones before iOS 14.5 have only the prefixed constructor, and some browsers have neither.
interface SoundWindow {
  AudioContext?: typeof AudioContext
  webkitAudioContext?: typeof AudioContext
}

export class MusicPlayer {
  readonly #rate: number
  readonly #samples = new Map<string, Float32Array>()
  readonly #buffers = new Map<string, AudioBuffer>()
  #context: AudioContext | null = null
  #playing: Playing | null = null
  // The last take that started, so a finished piece that does not loop is not started again.
  #started: { piece: string; take: number } | null = null

  constructor(sampleRate: number) {
    this.#rate = sampleRate
    document.addEventListener('visibilitychange', () => {
      // AU-10: hidden, the music pauses; back, it picks up where it was.
      if (document.hidden) {
        void this.#context?.suspend()
      } else {
        void this.#context?.resume()
      }
    })
  }

  // Call from inside a tap: iPhone allows sound only after a gesture (AU-07).
  unlock(): void {
    if (!this.#context) {
      const session = (navigator as AudioSessionNavigator).audioSession
      if (session) {
        session.type = 'playback'
      }
      const sound = window as SoundWindow
      const Context = sound.AudioContext ?? sound.webkitAudioContext
      if (!Context) {
        return // no Web Audio: the game plays on in silence
      }
      this.#context = new Context()
      // A silent sound started inside the gesture opens audio on older iPhones.
      const silence = this.#context.createBufferSource()
      silence.buffer = this.#context.createBuffer(1, 1, this.#context.sampleRate)
      silence.connect(this.#context.destination)
      silence.start()
    }
    if (this.#context.state !== 'running') {
      void this.#context.resume()
    }
  }

  // Hands over a rendered piece. It can arrive before or after the first tap.
  add(piece: string, samples: Float32Array): void {
    this.#samples.set(piece, samples)
  }

  has(piece: string): boolean {
    return this.#samples.has(piece) || this.#buffers.has(piece)
  }

  update(wish: MusicWish): void {
    const context = this.#context
    if (!context) {
      return
    }
    const playing = this.#playing
    const same = playing && playing.piece === wish.piece && playing.take === wish.take
    if (playing && !same) {
      this.#stop()
    }
    if (same) {
      if (playing.volume !== wish.volume) {
        playing.volume = wish.volume
        playing.gain.gain.setTargetAtTime(wish.volume, context.currentTime, 0.08)
      }
      return
    }
    if (wish.piece === null) {
      return
    }
    if (this.#started?.piece === wish.piece && this.#started.take === wish.take) {
      return
    }
    const buffer = this.#buffer(context, wish.piece)
    if (!buffer) {
      return // AU-07: not rendered yet; it starts on a later frame
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = wish.loop
    const gain = context.createGain()
    gain.gain.value = wish.volume
    source.connect(gain)
    gain.connect(context.destination)
    source.start()
    const started: Playing = {
      piece: wish.piece,
      take: wish.take,
      source,
      gain,
      volume: wish.volume,
    }
    source.addEventListener('ended', () => {
      if (this.#playing === started) {
        this.#playing = null
      }
    })
    this.#playing = started
    this.#started = { piece: wish.piece, take: wish.take }
  }

  // Plays a short sound once, over whatever music is playing (AU-15). Before the first tap there
  // is no sound at all, so it is dropped.
  playOnce(name: string, samples: Float32Array, volume: number): void {
    const context = this.#context
    if (!context) {
      return
    }
    let buffer = this.#buffers.get(name)
    if (!buffer) {
      buffer = context.createBuffer(1, samples.length, this.#rate)
      buffer.getChannelData(0).set(samples)
      this.#buffers.set(name, buffer)
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    const gain = context.createGain()
    gain.gain.value = volume
    source.connect(gain)
    gain.connect(context.destination)
    source.addEventListener('ended', () => {
      source.disconnect()
      gain.disconnect()
    })
    source.start()
  }

  #stop(): void {
    const playing = this.#playing
    if (playing) {
      this.#playing = null
      playing.source.stop()
      playing.source.disconnect()
      playing.gain.disconnect()
    }
  }

  #buffer(context: AudioContext, piece: string): AudioBuffer | null {
    const cached = this.#buffers.get(piece)
    if (cached) {
      return cached
    }
    const samples = this.#samples.get(piece)
    if (!samples) {
      return null
    }
    const buffer = context.createBuffer(1, samples.length, this.#rate)
    buffer.getChannelData(0).set(samples)
    this.#buffers.set(piece, buffer)
    this.#samples.delete(piece) // the buffer holds them now; keep one copy, not two
    return buffer
  }
}
