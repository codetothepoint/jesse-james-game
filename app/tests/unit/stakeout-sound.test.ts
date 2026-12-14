import { describe, expect, it } from 'vitest'
import { seeded } from '../../src/engine/random.ts'
import { midiToHz, PEAK, renderScore } from '../../src/engine/synth.ts'
import { DIP_TO, FRAME_VOLUME, Game, STAKEOUT_VOLUME } from '../../src/game/flow.ts'
import { INTRO, LEVEL_LIST } from '../../src/game/levels.ts'
import { MENU_BUTTONS, type MenuButton } from '../../src/game/menu.ts'
import { PROGRESSION } from '../../src/game/music/brush-and-rail.ts'
import { RENDER_ORDER, SCORES } from '../../src/game/music/index.ts'
import { GUARD } from '../../src/game/shots.ts'
import {
  BUZZ,
  BUZZ_HZ,
  renderSounds,
  SOUND_VOLUME,
  STEP,
  WOODS,
  WOODS_LOOP,
  WOODS_VOLUME,
} from '../../src/game/sounds.ts'
import { Stakeout, STEP_TIME } from '../../src/game/stakeout.ts'
import { StakeoutMap } from '../../src/game/stakeout-map.ts'

// P04-W7: the stakeout's music and sounds (specs/04-audio.md AU-16 to AU-19, F06-R18).

const RATE = 8000
const peak = (samples: Float32Array): number =>
  samples.reduce((p, s) => Math.max(p, Math.abs(s)), 0)

const press = (game: Game, button: MenuButton): void => {
  const b = MENU_BUTTONS[button]
  game.tap(b.x + b.w / 2, b.y + b.h / 2)
}
function toMenu(game: Game): void {
  for (let i = 0; i < INTRO.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
  game.update(GUARD)
}
function skipRun(game: Game): void {
  for (let i = game.run.index; i < game.run.shots.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
}
// From the menu, START: the stakeout's intro, then the level with its card closed.
function intoPlay(game: Game): void {
  press(game, 'start')
  expect(game.runKind).toBe('level-intro')
  skipRun(game)
  expect(game.screen).toBe('stakeout')
  game.update(GUARD)
  game.tap(1, 1) // closes the objective card
}
function swipe(game: Game, dx: number, dy: number): void {
  game.tap(100, 100)
  game.release(dx, dy)
  for (let t = 0; t < STEP_TIME + 0.05; t += 1 / 60) game.update(1 / 60)
}
// A small map: Bob two squares below a twig, a rock to his left, Frank far enough off.
const SMALL = new StakeoutMap(['=====', '.TF..', '.....', '..w..', '.R...', '..S..'])

describe('AU-16 Brush and Rail', () => {
  it('AU-16 A minor, 3/4 at 56 beats a minute, 16 bars; no clock; the lead from bar 9', () => {
    const bar = 3 * (60 / 56)
    expect(PROGRESSION).toHaveLength(16)
    expect(PROGRESSION[0]).toBe('Am')
    expect(PROGRESSION.at(-1)).toBe('Am')
    const score = SCORES.stakeout
    expect(score.events.some((e) => e.voice === 'tick')).toBe(false)
    const leads = score.events.filter((e) => e.voice === 'lead')
    expect(Math.min(...leads.map((e) => e.start))).toBeGreaterThanOrEqual(8 * bar - 0.001)
    expect(score.events.filter((e) => e.voice === 'arp')).toHaveLength(16 * 3)
    expect(score.fadeIn).toBe(1)
    expect(score.fadeOut).toBe(3)
    expect(STAKEOUT_VOLUME).toBe(0.7)
    expect(STAKEOUT_VOLUME).toBeLessThan(FRAME_VOLUME)
  })

  it('AU-16 AU-03 renders to its length at the peak, fading in and ending in silence', () => {
    const out = renderScore(SCORES.stakeout, RATE)
    expect(out.length).toBe(Math.floor(SCORES.stakeout.length * RATE))
    expect(peak(out)).toBeCloseTo(PEAK, 5)
    expect(Math.abs(out[0] ?? 1)).toBeLessThan(0.001)
    expect(Math.abs(out.at(-1) ?? 1)).toBeLessThan(0.01)
  })

  it('ADR-0003 the frame loop renders first, then the woods and the stakeout, the ending last', () => {
    expect(RENDER_ORDER.map((r) => r.name)).toEqual(['frame', 'woods', 'stakeout', 'credits'])
  })
})

describe('AU-15 AU-17 AU-18 AU-19 the stakeout sounds', () => {
  it('AU-17 the woods: a 16 s loop of wind swells and two far-off birds, at 20%', () => {
    expect(WOODS.length).toBe(WOODS_LOOP)
    expect(WOODS_LOOP).toBe(16)
    expect(WOODS.events.filter((e) => e.voice === 'hiss').length).toBeGreaterThanOrEqual(3)
    expect(WOODS.events.filter((e) => e.voice === 'chirp')).toHaveLength(4)
    for (const e of WOODS.events) expect(e.start + e.duration).toBeLessThanOrEqual(WOODS_LOOP)
    expect(WOODS_VOLUME).toBe(0.2)
    const out = renderScore(WOODS, RATE)
    expect(out.length).toBe(16 * RATE)
    expect(peak(out)).toBeCloseTo(PEAK, 5)
    // It loops without a click: both ends are near silence.
    expect(Math.abs(out[0] ?? 1)).toBeLessThan(0.05)
    expect(Math.abs(out.at(-1) ?? 1)).toBeLessThan(0.05)
  })

  it('AU-18 a step is two short swells of noise, 0.06 s apart, about 0.2 s', () => {
    const hisses = STEP.events.filter((e) => e.voice === 'hiss')
    expect(hisses).toHaveLength(2)
    expect((hisses[1]?.start ?? 0) - (hisses[0]?.start ?? 0)).toBeCloseTo(0.06)
    expect(STEP.length).toBeCloseTo(0.2)
  })

  it('AU-19 the buzz: two square waves at 220 and 221.6 Hz, 2.5 s, the bubble time', () => {
    expect(BUZZ.events.map((e) => e.voice)).toEqual(['buzz', 'buzz'])
    expect(BUZZ.events.map((e) => midiToHz(e.note))).toEqual([
      expect.closeTo(BUZZ_HZ[0], 3),
      expect.closeTo(BUZZ_HZ[1], 3),
    ])
    expect(BUZZ.length).toBe(2.5)
  })

  it('AU-15 AU-18 AU-19 their volumes; each renders to its length', () => {
    expect(SOUND_VOLUME).toEqual({ snap: 0.8, step: 0.25, buzz: 0.5 })
    const sounds = renderSounds(RATE)
    expect(sounds.step.length).toBe(Math.floor(0.2 * RATE))
    expect(sounds.buzz.length).toBe(Math.floor(2.5 * RATE))
    for (const s of Object.values(sounds)) expect(peak(s)).toBeCloseTo(PEAK, 5)
  })
})

describe('F06-R18 the level sound in the flow', () => {
  it('F06-AC12 Brush and Rail from intro through outro with the woods; then Dust starts over', () => {
    expect(LEVEL_LIST[0]?.kind).toBe('stakeout')
    const game = new Game(seeded(1))
    toMenu(game)
    const frameBefore = game.music()
    expect(game.bed().piece).toBeNull()
    press(game, 'start')
    const cue = game.music()
    expect(cue).toMatchObject({ piece: 'stakeout', volume: STAKEOUT_VOLUME, loop: true })
    const bed = game.bed()
    expect(bed).toMatchObject({ piece: 'woods', volume: WOODS_VOLUME, loop: true })
    skipRun(game)
    expect(game.screen).toBe('stakeout')
    expect(game.music()).toEqual(cue)
    expect(game.bed()).toEqual(bed)
    game.stakeout.metAt = 0 // the objective met: the outro is due
    game.update(1.5)
    expect(game.runKind).toBe('level-outro')
    expect(game.music()).toEqual(cue)
    expect(game.bed()).toEqual(bed)
    skipRun(game)
    // FL-22: the stakeout is the last level, so the final cut scenes follow, with their piece.
    expect(game.runKind).toBe('final')
    expect(game.music().piece).toBe('credits') // AU-06
    expect(game.bed().piece).toBeNull()
    for (let i = 0; i < 60 * 300 && game.screen !== 'credits'; i += 1) game.update(1 / 60)
    game.update(1)
    game.tap(1, 1)
    expect(game.screen).toBe('menu')
    const after = game.music()
    expect(after.piece).toBe('frame')
    expect(after.take).toBeGreaterThan(frameBefore.take) // AU-14: from its beginning
  })

  it('F06-AC12 with the music off, the woods still play and no piece does', () => {
    const off = new Game(seeded(2), { musicOn: false })
    toMenu(off)
    press(off, 'start')
    expect(off.music().piece).toBeNull()
    expect(off.bed().piece).toBe('woods')
  })

  it('F06-AC13 a step shuffles; a blocked swipe is quiet; a snap comes with the buzz', () => {
    const game = new Game(seeded(4))
    toMenu(game)
    intoPlay(game)
    game.takeSounds()
    game.stakeout = new Stakeout(SMALL)
    game.stakeout.update(GUARD)
    game.stakeout.closeObjective()
    swipe(game, -40, 0) // left of the start: open
    expect(game.takeSounds()).toEqual(['step'])
    swipe(game, 40, 0) // back
    expect(game.takeSounds()).toEqual(['step'])
    swipe(game, 0, -40) // up
    expect(game.takeSounds()).toEqual(['step'])
    swipe(game, -40, 0) // into the rock: he turns and stays
    expect(game.takeSounds()).toEqual([])
    swipe(game, 0, -40) // onto the twig
    expect(game.takeSounds()).toEqual(['step', 'snap', 'buzz'])
  })

  it('AU-20 the music ramps down to 35% as the buzz swells in, holds, and comes back', () => {
    const game = new Game(seeded(5))
    toMenu(game)
    intoPlay(game)
    game.stakeout = new Stakeout(SMALL)
    game.stakeout.update(GUARD)
    game.stakeout.closeObjective()
    expect(game.music().volume).toBeCloseTo(STAKEOUT_VOLUME)
    swipe(game, 0, -40)
    swipe(game, 0, -40) // onto the twig: the snap and the buzz, part way through the step
    expect(game.takeSounds()).toContain('buzz')
    const at = (seconds: number): number => {
      for (let t = 0; t < seconds - 1e-9; t += 1 / 60) game.update(1 / 60)
      return game.music().volume
    }
    expect(at(1)).toBeCloseTo(STAKEOUT_VOLUME * DIP_TO, 3) // down by now, held
    expect(game.bed().volume).toBe(WOODS_VOLUME) // the woods do not dip
    expect(at(1.5)).toBeCloseTo(STAKEOUT_VOLUME, 3) // back after the buzz's 2.5 s
    expect(DIP_TO).toBe(0.35)
  })
})
