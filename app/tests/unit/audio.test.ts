import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MusicPlayer, type MusicWish } from '../../src/platform/audio.ts'

// AU-07 to AU-10: the music player, with a stand-in for the browser's Web Audio.

class FakeSource {
  buffer: unknown = null
  loop = false
  started = 0
  stopped = 0
  readonly #ended: (() => void)[] = []
  connect(): void {}
  disconnect(): void {}
  start(): void {
    this.started += 1
  }
  stop(): void {
    this.stopped += 1
  }
  addEventListener(_type: string, listener: () => void): void {
    this.#ended.push(listener)
  }
  end(): void {
    for (const listener of this.#ended) listener()
  }
}

class FakeGain {
  readonly gain = {
    value: 1,
    targets: [] as number[],
    setTargetAtTime(v: number) {
      this.targets.push(v)
    },
  }
  connect(): void {}
  disconnect(): void {}
}

class FakeContext {
  static made: FakeContext[] = []
  readonly sampleRate = 48000
  readonly destination = {}
  currentTime = 0
  state = 'suspended'
  readonly sources: FakeSource[] = []
  readonly gains: FakeGain[] = []
  suspended = 0
  constructor() {
    FakeContext.made.push(this)
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return { length, getChannelData: () => data }
  }
  createBufferSource(): FakeSource {
    const source = new FakeSource()
    this.sources.push(source)
    return source
  }
  createGain(): FakeGain {
    const gain = new FakeGain()
    this.gains.push(gain)
    return gain
  }
  resume(): Promise<void> {
    this.state = 'running'
    return Promise.resolve()
  }
  suspend(): Promise<void> {
    this.suspended += 1
    this.state = 'suspended'
    return Promise.resolve()
  }
}

let visibility: (() => void) | null = null
const page = { hidden: false }
const session: { type: string } = { type: 'auto' }

beforeEach(() => {
  FakeContext.made = []
  visibility = null
  page.hidden = false
  session.type = 'auto'
  vi.stubGlobal('document', {
    get hidden() {
      return page.hidden
    },
    addEventListener: (_type: string, listener: () => void) => {
      visibility = listener
    },
  })
  vi.stubGlobal('window', { AudioContext: FakeContext })
  vi.stubGlobal('navigator', { audioSession: session })
})
afterEach(() => {
  vi.unstubAllGlobals()
})

const wish = (piece: string | null, take: number, volume = 0.9, loop = true): MusicWish => ({
  piece,
  take,
  volume,
  loop,
})
const music = (rendered = true): MusicPlayer => {
  const player = new MusicPlayer(32000)
  if (rendered) {
    player.add('frame', new Float32Array(10))
    player.add('credits', new Float32Array(10))
    player.add('stakeout', new Float32Array(10))
    player.add('woods', new Float32Array(10))
  }
  return player
}
const context = (): FakeContext => {
  const made = FakeContext.made[0]
  if (!made) throw new Error('no AudioContext was made')
  return made
}

describe('MusicPlayer', () => {
  it('AU-07 AU-09 plays nothing before the first tap, then starts on it', () => {
    const player = music()
    player.update(wish('frame', 1))
    expect(FakeContext.made).toHaveLength(0)
    player.unlock()
    expect(context().state).toBe('running')
    player.update(wish('frame', 1))
    const level = context().sources.find((s) => s.loop)
    expect(level?.started).toBe(1)
  })

  it('AU-08 asks to play as media, so the ringer switch does not mute it', () => {
    music().unlock()
    expect(session.type).toBe('playback')
  })

  it('AU-07 a piece not rendered yet starts on a later frame, once it is', () => {
    const player = music(false)
    player.unlock()
    const silent = context().sources.length // the gesture's silent sound
    player.update(wish('frame', 1))
    expect(context().sources).toHaveLength(silent)
    player.add('frame', new Float32Array(10))
    player.update(wish('frame', 1))
    expect(context().sources).toHaveLength(silent + 1)
  })

  it('AU-05 a new volume glides; the same take never restarts', () => {
    const player = music()
    player.unlock()
    player.update(wish('frame', 1))
    const count = context().sources.length
    player.update(wish('frame', 1, 0.45))
    expect(context().sources).toHaveLength(count)
    expect(context().gains.at(-1)?.gain.targets).toEqual([0.45])
  })

  it('AU-09 FL-10 silence stops the piece; a new take starts it from the beginning', () => {
    const player = music()
    player.unlock()
    player.update(wish('frame', 1))
    const first = context().sources.at(-1)
    player.update(wish(null, 1))
    expect(first?.stopped).toBe(1)
    player.update(wish('frame', 2))
    expect(context().sources.at(-1)).not.toBe(first)
    expect(context().sources.at(-1)?.started).toBe(1)
  })

  it('AU-06 the credits play once: an ended take is not started again', () => {
    const player = music()
    player.unlock()
    player.update(wish('credits', 3, 0.95, false))
    const credits = context().sources.at(-1)
    credits?.end()
    const count = context().sources.length
    player.update(wish('credits', 3, 0.95, false))
    expect(context().sources).toHaveLength(count)
  })

  it('AU-17 the woods play on a line of their own, under the music, and stop on their own', () => {
    const player = music()
    player.unlock()
    player.update(wish('stakeout', 1, 0.7))
    player.updateBed(wish('woods', 1, 0.2))
    const [piece, woods] = context().sources.slice(-2)
    expect(piece?.started).toBe(1)
    expect(woods?.started).toBe(1)
    expect(woods?.loop).toBe(true)
    player.update(wish('frame', 2))
    expect(piece?.stopped).toBe(1)
    expect(woods?.stopped ?? 0).toBe(0) // a new piece leaves the woods alone
    player.updateBed(wish(null, 0))
    expect(woods?.stopped).toBe(1)
    expect(context().sources.at(-1)?.stopped ?? 0).toBe(0) // the frame plays on
  })

  it('AU-19 a sound played again before it ends starts over; others play on', () => {
    const player = music()
    player.unlock()
    const sound = new Float32Array(10)
    player.playOnce('buzz', sound, 0.25)
    const first = context().sources.at(-1)
    player.playOnce('snap', sound, 0.8)
    const snap = context().sources.at(-1)
    player.playOnce('buzz', sound, 0.25)
    expect(first?.stopped).toBe(1)
    expect(snap?.stopped ?? 0).toBe(0)
    expect(context().sources.at(-1)?.started).toBe(1)
  })

  it('AU-10 hidden, the music pauses; back, it resumes', () => {
    const player = music()
    player.unlock()
    page.hidden = true
    visibility?.()
    expect(context().suspended).toBe(1)
    page.hidden = false
    visibility?.()
    expect(context().state).toBe('running')
  })

  it('AU-07 with no Web Audio at all, it stays silent and does not throw', () => {
    vi.stubGlobal('window', {})
    const player = music()
    expect(() => {
      player.unlock()
      player.update(wish('frame', 1))
    }).not.toThrow()
  })
})
