import { describe, expect, it } from 'vitest'
import { textWidth } from '../../src/engine/font.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { Game } from '../../src/game/flow.ts'
import { INTRO, LEVEL_LIST } from '../../src/game/levels.ts'
import {
  type Box,
  CHEVRON_AT,
  drawMenuButton,
  drawMenuItem,
  drawSteam,
  levelButton,
  MENU_BUTTON,
  MENU_BUTTONS,
  menuButtonAt,
  MENU_SCENE_AT,
  RESUME_MENU_BUTTONS,
  STEAM_PERIOD,
  steamShift,
} from '../../src/game/menu.ts'
import { MENU_SCENE } from '../../src/game/art.ts'
import { BLACK, LIGHT, WHITE } from '../../src/game/colors.ts'
import { MENU_FONT } from '../../src/game/fonts.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import { GUARD } from '../../src/game/shots.ts'
import { STEP_TIME } from '../../src/game/stakeout.ts'
import { STEPS } from '../../src/game/swipe.ts'
import { RESUME, START } from '../../src/game/text.ts'
import { pathTo } from './stakeout-way.ts'

// P04-W8: MENU on every screen of play, RESUME and START NEW GAME (F13-R10 to F13-R13, FL-28, FL-29).

const STEP = 1 / 60
const run = (game: Game, seconds: number): void => {
  for (let t = 0; t < seconds - 1e-9; t += STEP) game.update(STEP)
}
const tapBox = (game: Game, box: Box): void => {
  game.tap(box.x + box.w / 2, box.y + box.h / 2)
}
const screenOf = (game: Game): string => game.screen
function toMenu(game: Game): void {
  for (let i = 0; i < INTRO.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
  expect(game.screen).toBe('menu')
  game.update(GUARD)
}
function skipRun(game: Game): void {
  for (let i = game.run.index; i < game.run.shots.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
}
// START NEW GAME into the stakeout, with its objective card closed.
function intoStakeout(game: Game): void {
  tapBox(game, MENU_BUTTONS.start)
  skipRun(game)
  expect(game.screen).toBe('stakeout')
  game.update(GUARD)
  game.tap(1, 1)
  game.release(0, 0)
}
function stepBob(game: Game, n: number): void {
  for (const dir of (pathTo(() => true) ?? []).slice(0, n)) {
    const [dc, dr] = STEPS[dir]
    game.tap(100, 100)
    game.release(dc * 20, dr * 20)
    run(game, STEP_TIME + STEP)
  }
}
const region = (fb: Framebuffer, b: Box): string => {
  const out: string[] = []
  for (let y = b.y; y < b.y + b.h; y += 1)
    for (let x = b.x; x < b.x + b.w; x += 1) out.push(fb.get(x, y).join())
  return out.join(';')
}
// AR-33: the pixels the chevron paints (its stroke and black edge), as drawn on a screen.
const chevronOn = (draw: (fb: Framebuffer) => void): string => {
  const mask = new Framebuffer(WIDTH, HEIGHT)
  mask.clear(WHITE)
  drawMenuButton(mask)
  const fb = new Framebuffer(WIDTH, HEIGHT)
  draw(fb)
  const out: string[] = []
  for (let y = 0; y < HEIGHT; y += 1)
    for (let x = 0; x < WIDTH; x += 1)
      if (mask.get(x, y).join() !== WHITE.join()) out.push(fb.get(x, y).join())
  return out.join(';')
}

describe('F13-R10 to F13-R13 MENU, RESUME, START NEW GAME', () => {
  it('TX-17 TX-51 F13-R2 F13-R10 the layouts, and every word fits its button', () => {
    expect(MENU_BUTTON).toEqual({ x: 4, y: 4, w: 20, h: 20 })
    expect(Object.values(RESUME_MENU_BUTTONS).map((b) => [b.x, b.y, b.w, b.h])).toEqual([
      [6, 48, 128, 16],
      [6, 64, 128, 16],
      [6, 80, 128, 16],
      [6, 96, 128, 16],
      [6, 112, 128, 16],
    ])
    // AR-34: each word, drawn from x = 12 with its 1 px shadow and 1 px edge, stays inside its
    // 128 px box.
    for (const word of [START, RESUME, 'MUSIC: OFF', 'MUSIC: ON', 'LEVELS', 'CREDITS'])
      expect(textWidth(MENU_FONT, word) + 6 + 2, word).toBeLessThanOrEqual(128)
    expect(menuButtonAt(60, 50, false)).toBe(null) // above START NEW GAME's four-button place
    expect(menuButtonAt(60, 50, true)).toBe('resume')
    expect(menuButtonAt(60, 58, false)).toBe('start')
  })

  it('AR-33 F13-R10 MENU is a light grey chevron pointing left, edged in black, inside its tap area', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    fb.clear(WHITE)
    drawMenuButton(fb)
    const at = (x: number, y: number): string => fb.get(x, y).join()
    expect(CHEVRON_AT).toEqual({ x: 11, y: 9 })
    expect(at(11, 13)).toBe(LIGHT.join()) // the point, on the middle row
    expect(at(12, 13)).toBe(LIGHT.join())
    expect(at(15, 9)).toBe(LIGHT.join()) // the top row, 4 px to the right
    expect(at(16, 17)).toBe(LIGHT.join()) // the bottom row
    expect(at(10, 13)).toBe(BLACK.join()) // its edge
    expect(at(13, 13)).toBe(BLACK.join())
    let light = 0
    for (let y = 0; y < HEIGHT; y += 1)
      for (let x = 0; x < WIDTH; x += 1) {
        const c = at(x, y)
        if (c === LIGHT.join()) light += 1
        if (c !== WHITE.join()) {
          expect(x >= MENU_BUTTON.x && x < MENU_BUTTON.x + MENU_BUTTON.w, `x ${String(x)}`).toBe(
            true,
          )
          expect(y >= MENU_BUTTON.y && y < MENU_BUTTON.y + MENU_BUTTON.h, `y ${String(y)}`).toBe(
            true,
          )
        }
      }
    expect(light).toBe(18) // 9 rows, 2 px each: no box, no word
  })

  it('F13-AC10 F13-R11 MENU in the intro opens the menu with no RESUME', () => {
    const game = new Game(seeded(1))
    game.update(GUARD)
    tapBox(game, MENU_BUTTON)
    expect(game.screen).toBe('menu')
    expect(game.canResume).toBe(false)
  })

  it('F13-AC7 F13-R10 FL-27 MENU shows on cut scenes, levels and the stakeout; not in its first 0.5 s', () => {
    const game = new Game(seeded(2))
    toMenu(game)
    const ref = chevronOn((fb) => drawMenuButton(fb))
    expect(chevronOn((fb) => game.draw(fb))).not.toBe(ref) // not on the menu
    tapBox(game, MENU_BUTTONS.start)
    expect(game.screen).toBe('cut')
    expect(chevronOn((fb) => game.draw(fb))).toBe(ref)
    tapBox(game, MENU_BUTTON) // at 0 s: nothing at all
    expect(game.screen).toBe('cut')
    expect(game.run.index).toBe(0)
    game.update(GUARD)
    const shot = game.run.index
    tapBox(game, MENU_BUTTON)
    expect(game.screen).toBe('menu')
    expect(game.canResume).toBe(true)
    expect(game.run.index).toBe(shot) // the tap skipped nothing
  })

  it('F13-AC8 F13-R12 FL-29 RESUME brings the stakeout back as it was, once', () => {
    const game = new Game(seeded(3))
    toMenu(game)
    intoStakeout(game)
    stepBob(game, 2)
    const bob = game.stakeout.bob
    const takes = game.music().take
    expect(game.music().piece).toBe('stakeout')
    tapBox(game, MENU_BUTTON)
    game.release(0, 0) // the MENU touch is no swipe
    expect(game.screen).toBe('menu')
    expect(game.music().piece).toBe('frame') // F13-R13
    expect(game.bed().piece).toBe(null)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    game.draw(fb)
    const ref = new Framebuffer(WIDTH, HEIGHT)
    MENU_SCENE.draw(ref, MENU_SCENE_AT.x, MENU_SCENE_AT.y)
    drawSteam(ref, game.since, MENU_SCENE_AT.x, MENU_SCENE_AT.y)
    drawMenuItem(ref, RESUME_MENU_BUTTONS.resume, RESUME)
    expect(region(fb, RESUME_MENU_BUTTONS.resume)).toBe(region(ref, RESUME_MENU_BUTTONS.resume))
    run(game, 5) // nothing moves while paused
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.resume)
    expect(game.screen).toBe('stakeout')
    expect(game.stakeout.bob).toEqual(bob)
    expect(game.stakeout.objective).toBe(false)
    expect(game.music().piece).toBe('stakeout')
    expect(game.music().take).toBe(takes + 1) // F13-R12: from its beginning
    expect(game.canResume).toBe(false)
    tapBox(game, MENU_BUTTON)
    game.release(0, 0)
    expect(game.canResume).toBe(true)
  })

  it('F13-AC9 F13-R4 F13-R9 START NEW GAME, or a level from the picker, drops the pause', () => {
    const game = new Game(seeded(4))
    toMenu(game)
    intoStakeout(game)
    stepBob(game, 1)
    tapBox(game, MENU_BUTTON)
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.start)
    expect(game.runKind).toBe('level-intro')
    expect(game.levelIndex).toBe(0)
    expect(game.canResume).toBe(false)
    skipRun(game)
    expect(game.stakeout.bob).toEqual(new Game(seeded(9)).stakeout.bob) // fresh (F06-R16)

    game.update(GUARD)
    tapBox(game, MENU_BUTTON)
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.levels) // the pause stays through the picker
    expect(game.canResume).toBe(true)
    game.update(GUARD)
    tapBox(game, levelButton(0))
    expect(game.runKind).toBe('level-intro')
    expect(game.levelIndex).toBe(0)
    expect(game.canResume).toBe(false)
  })

  it('F13-R11 F13-R13 the pause survives the credits and the music button', () => {
    const game = new Game(seeded(5))
    toMenu(game)
    tapBox(game, MENU_BUTTONS.start)
    game.update(GUARD)
    tapBox(game, MENU_BUTTON)
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.music)
    tapBox(game, RESUME_MENU_BUTTONS.music)
    tapBox(game, RESUME_MENU_BUTTONS.credits)
    expect(game.screen).toBe('credits')
    game.update(GUARD)
    game.tap(160, 90)
    expect(screenOf(game)).toBe('menu')
    expect(game.canResume).toBe(true)
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.resume)
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('level-intro')
  })

  it('F13-R12 AU-06 RESUME in the final cut scenes starts The Picture Hangs True again', () => {
    const game = new Game(seeded(6))
    toMenu(game)
    const last = LEVEL_LIST.length - 1
    expect(LEVEL_LIST[last]?.kind).toBe('stakeout') // FL-22, P04-W12
    tapBox(game, MENU_BUTTONS.levels)
    game.update(GUARD)
    tapBox(game, levelButton(last))
    skipRun(game)
    expect(game.screen).toBe('stakeout')
    game.stakeout.metAt = 0 // the objective met: the outro is due
    for (let i = 0; i < 60 * 120 && game.runKind !== 'final'; i += 1) game.update(STEP)
    expect(game.runKind).toBe('final')
    const ending = game.music()
    expect(ending.piece).toBe('credits')
    game.update(GUARD)
    tapBox(game, MENU_BUTTON)
    expect(game.music().piece).toBe('frame')
    game.update(GUARD)
    tapBox(game, RESUME_MENU_BUTTONS.resume)
    expect(game.runKind).toBe('final')
    expect(game.music().piece).toBe('credits')
    expect(game.music().take).toBe(ending.take + 1)
  })
})

describe('AR-32 the train steam on the main menu', () => {
  it('AR-32 moves, never more than 2 px, and repeats every STEAM_PERIOD seconds', () => {
    const at = (t: number): string => {
      const fb = new Framebuffer(WIDTH, HEIGHT)
      MENU_SCENE.draw(fb, 0, 0)
      drawSteam(fb, t, 0, 0)
      return region(fb, { x: 0, y: 0, w: WIDTH, h: HEIGHT })
    }
    expect(at(1)).not.toBe(at(0))
    expect(at(STEAM_PERIOD + 1.5)).toBe(at(1.5))
    for (let t = 0; t < STEAM_PERIOD; t += 0.25)
      for (let x = 30; x < 180; x += 7)
        for (let y = 50; y < 120; y += 5) {
          const [dx, dy] = steamShift(x, y, t)
          expect(Math.abs(dx)).toBeLessThanOrEqual(2)
          expect(Math.abs(dy)).toBeLessThanOrEqual(2)
        }
    // Away from the steam the scene does not move.
    const still = { x: 200, y: 120, w: 120, h: 60 }
    const fb0 = new Framebuffer(WIDTH, HEIGHT)
    MENU_SCENE.draw(fb0, 0, 0)
    drawSteam(fb0, 2.2, 0, 0)
    const fb1 = new Framebuffer(WIDTH, HEIGHT)
    MENU_SCENE.draw(fb1, 0, 0)
    expect(region(fb0, still)).toBe(region(fb1, still))
  })
})
