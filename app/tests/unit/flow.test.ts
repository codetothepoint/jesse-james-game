import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { BLACK, DARK, GREY, LIGHT, WHITE } from '../../src/game/colors.ts'
import { Game, LEVEL_HOLDS } from '../../src/game/flow.ts'
import { FINAL_SCENES, INTRO, LEVEL_LIST } from '../../src/game/levels.ts'
import {
  BACK_BUTTON,
  type Box,
  drawMenuItem,
  drawSteam,
  levelButton,
  MENU_BUTTONS,
  MENU_SCENE_AT,
  type MenuButton,
} from '../../src/game/menu.ts'
import { MENU_SCENE } from '../../src/game/art.ts'
import { CREDITS_SPEED, creditsTop } from '../../src/game/screens.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import {
  ANIMATED_TIME,
  animated,
  card,
  CARD_TIME,
  GUARD,
  shotTime,
  stakeoutShot,
  title,
} from '../../src/game/shots.ts'
import { END_HOLD, STEP_TIME } from '../../src/game/stakeout.ts'
import { STEPS } from '../../src/game/swipe.ts'
import { placement } from '../../src/game/stand-in.ts'
import * as TEXT from '../../src/game/text.ts'
import { CREDITS_ROLL, MUSIC_OFF, MUSIC_ON } from '../../src/game/text.ts'
import { pathTo } from './stakeout-way.ts'

// P02-W2: the frame (specs/02-game-flow.md, F02, F04, F12, F13).

const STEP = 1 / 60
const run = (game: Game, seconds: number): void => {
  for (let t = 0; t < seconds - 1e-9; t += STEP) game.update(STEP)
}
// The screen now (a call, so TypeScript does not narrow it across updates).
const screenOf = (game: Game): string => game.screen
const runUntil = (game: Game, screen: string): void => {
  for (let i = 0; i < 60 * 300 && screenOf(game) !== screen; i += 1) game.update(STEP)
  expect(screenOf(game)).toBe(screen)
}
const tapBox = (game: Game, box: Box): void => {
  game.tap(box.x + box.w / 2, box.y + box.h / 2)
}
const press = (game: Game, button: MenuButton): void => {
  tapBox(game, MENU_BUTTONS[button])
}
// Opens the game and taps through the intro to the menu, past its guard.
function toMenu(game: Game): void {
  for (let i = 0; i < INTRO.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
  expect(game.screen).toBe('menu')
  game.update(GUARD)
}
// Taps through a run of cut scenes, one shot at a time.
function skipRun(game: Game): void {
  expect(game.screen).toBe('cut')
  const shots = game.run.shots.length
  for (let i = 0; i < shots; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
}
// The stand-in picture level comes after the stakeout from P04 (F13).
const PICTURE = LEVEL_LIST.findIndex((l) => l.kind === 'picture')
// From the menu, through the picker, to the picture level's intro.
function toPicture(game: Game): void {
  press(game, 'levels')
  game.update(GUARD)
  tapBox(game, levelButton(PICTURE))
  expect(game.runKind).toBe('level-intro')
}
// Closes the objective card and swipes Bob along the shortest way to Frank (F06-R2, F06-R12).
function winStakeout(game: Game): void {
  expect(game.screen).toBe('stakeout')
  game.update(GUARD)
  game.tap(1, 1)
  game.release(0, 0)
  for (const dir of pathTo(() => true) ?? []) {
    const [dc, dr] = STEPS[dir]
    game.tap(100, 100)
    game.release(dc * 20, dr * 20)
    run(game, STEP_TIME + STEP)
  }
  expect(game.stakeout.met).toBe(true)
}
// Plays the level until the winning swing has settled.
function winLevel(game: Game): void {
  expect(game.screen).toBe('level')
  for (let i = 0; i < 30 && !game.level.won; i += 1) {
    const p = placement(game.level.tilt)
    game.tap(p.cx, p.cy)
    // Until the swing settles, or only until the winning nudge lands.
    for (let t = 0; t < 3 && !game.level.won; t += STEP) game.update(STEP)
  }
  expect(game.level.won).toBe(true)
}
const region = (fb: Framebuffer, b: Box): string => {
  const out: string[] = []
  for (let y = b.y; y < b.y + b.h; y += 1)
    for (let x = b.x; x < b.x + b.w; x += 1) out.push(fb.get(x, y).join())
  return out.join(';')
}
const whiteIn = (fb: Framebuffer, y0: number, y1: number): number => {
  let n = 0
  for (let y = y0; y < y1; y += 1)
    for (let x = 0; x < WIDTH; x += 1) if (fb.get(x, y).join() === WHITE.join()) n += 1
  return n
}

describe('the numbers in the spec', () => {
  it('FL-18 FL-27 F03-R9 the guard is 0.5 s; F02-R14 the level holds 1.4 s before its outro', () => {
    expect(GUARD).toBe(0.5)
    expect(LEVEL_HOLDS).toBe(1.4)
  })

  it('F12-R1 F02-R16 F02-R17 F04-R8 each cut scene has its own words, in order', () => {
    expect(INTRO).toEqual([animated(TEXT.INTRO_SHOT), card(TEXT.INTRO_CARD)])
    expect(LEVEL_LIST.map((l) => l.kind)).toEqual(['stakeout', 'picture']) // F13, P04
    expect(LEVEL_LIST[0]?.name).toBe(TEXT.STAKEOUT_NAME)
    expect(LEVEL_LIST[0]?.intro).toEqual([stakeoutShot('creep'), title(TEXT.BOB_INTRO_CARD, 'bob')])
    expect(LEVEL_LIST[0]?.outro).toEqual([
      stakeoutShot('turn'),
      title(TEXT.FRANK_OUTRO_CARD, 'frank'),
      title(TEXT.BOB_OUTRO_CARD, 'bob'),
      title(TEXT.FRANK_LAST_CARD, 'frank'),
    ])
    expect(LEVEL_LIST[1]?.name).toBe(TEXT.PICTURE_NAME)
    expect(LEVEL_LIST[1]?.intro).toEqual([
      card(TEXT.PICTURE_INTRO_CARD),
      animated(TEXT.PICTURE_INTRO_SHOT),
    ])
    expect(LEVEL_LIST[1]?.outro).toEqual([
      animated(TEXT.PICTURE_OUTRO_SHOT),
      card(TEXT.PICTURE_OUTRO_CARD),
    ])
    expect(FINAL_SCENES).toEqual([
      animated(TEXT.FINAL_1_SHOT),
      card(TEXT.FINAL_1_CARD),
      animated(TEXT.FINAL_2_SHOT),
      card(TEXT.FINAL_2_CARD),
    ])
  })
})

describe('F12 the intro', () => {
  it('F12-AC1 the game opens on the intro, not the menu', () => {
    const game = new Game(seeded(1))
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('intro')
    expect(game.run.shots).toBe(INTRO)
    expect(INTRO.map((s) => s.kind)).toEqual(['animated', 'card'])
  })

  it('F12-AC2 with no taps the menu opens after 4 s then 5 s', () => {
    const game = new Game(seeded(1))
    run(game, ANIMATED_TIME)
    expect(game.run.index).toBe(1)
    run(game, CARD_TIME - 0.05)
    expect(game.screen).toBe('cut')
    run(game, 0.1)
    expect(game.screen).toBe('menu')
  })

  it('F12-AC3 two taps past each guard reach the menu, one shot at a time', () => {
    const game = new Game(seeded(1))
    game.update(GUARD)
    game.tap(1, 1)
    expect(game.run.index).toBe(1)
    game.tap(1, 1) // inside the next shot's guard
    expect(game.screen).toBe('cut')
    game.update(GUARD)
    game.tap(1, 1)
    expect(game.screen).toBe('menu')
  })
})

describe('F13 the main menu and the level picker', () => {
  it('F13-AC1 F13-R1 F13-R2 AR-32 the scene, the title and four buttons; the music button reads its state', () => {
    for (const on of [true, false]) {
      const game = new Game(seeded(2), { musicOn: on })
      toMenu(game)
      const fb = new Framebuffer(WIDTH, HEIGHT)
      game.draw(fb)
      const scene = new Framebuffer(WIDTH, HEIGHT)
      MENU_SCENE.draw(scene, MENU_SCENE_AT.x, MENU_SCENE_AT.y)
      // AR-32: the scene shows where nothing is drawn over it (the lower right).
      const corner = { x: 200, y: 140, w: 120, h: 40 }
      expect(region(fb, corner)).toBe(region(scene, corner))
      expect(whiteIn(fb, 3, 16) - whiteIn(scene, 3, 16)).toBeGreaterThan(100) // the title's first line
      expect(whiteIn(fb, 16, 40) - whiteIn(scene, 16, 40)).toBeGreaterThan(200) // its second, twice the size
      const words: Record<MenuButton, string> = {
        start: TEXT.START,
        levels: TEXT.LEVELS,
        credits: TEXT.CREDITS,
        music: on ? MUSIC_ON : MUSIC_OFF,
      }
      for (const [name, box] of Object.entries(MENU_BUTTONS) as [MenuButton, Box][]) {
        const word = words[name]
        const ref = new Framebuffer(WIDTH, HEIGHT)
        MENU_SCENE.draw(ref, MENU_SCENE_AT.x, MENU_SCENE_AT.y)
        drawSteam(ref, game.since, MENU_SCENE_AT.x, MENU_SCENE_AT.y)
        drawMenuItem(ref, box, word)
        expect(region(fb, box), name).toBe(region(ref, box))
      }
    }
    expect(Object.values(MENU_BUTTONS).map((b) => [b.x, b.y, b.w, b.h])).toEqual([
      [6, 52, 112, 16],
      [6, 70, 112, 16],
      [6, 88, 112, 16],
      [6, 106, 112, 16],
    ])
  })

  it('F13-AC2 FL-27 START at 0.4 s does nothing; at 0.5 s the first level intro starts', () => {
    const game = new Game(seeded(3))
    for (let i = 0; i < INTRO.length; i += 1) {
      game.update(GUARD)
      game.tap(1, 1)
    }
    game.update(0.4)
    press(game, 'start')
    expect(game.screen).toBe('menu')
    game.update(0.1)
    press(game, 'start')
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('level-intro')
    expect(game.levelIndex).toBe(0)
  })

  it('F13-AC3 a tap between buttons does nothing', () => {
    const game = new Game(seeded(3))
    toMenu(game)
    for (const y of [40, 60, 78, 96, 114, 160]) {
      game.tap(160, y) // right of the words
      expect(game.screen).toBe('menu')
    }
    game.tap(60, 50) // just above START NEW GAME
    expect(game.screen).toBe('menu')
    game.tap(60, 122) // just below the music button
    expect(game.screen).toBe('menu')
    game.tap(120, 58) // just right of START NEW GAME's box
    expect(game.screen).toBe('menu')
    expect(game.musicOn).toBe(true)
  })

  it('F13-AC4 F13-R5 the music button flips at once and reports the choice', () => {
    const told: boolean[] = []
    const game = new Game(seeded(4), { onMusicChange: (on) => told.push(on) })
    toMenu(game)
    expect(game.musicOn).toBe(true) // F13-R6: on the first time
    press(game, 'music')
    expect(game.musicOn).toBe(false)
    press(game, 'music')
    expect(game.musicOn).toBe(true)
    expect(told).toEqual([false, true])
    expect(game.screen).toBe('menu')
  })

  it('F13-AC6 F13-R8 F13-R9 the picker lists the built levels; one starts its intro; BACK returns', () => {
    const game = new Game(seeded(5))
    toMenu(game)
    press(game, 'levels')
    expect(game.screen).toBe('picker')
    tapBox(game, BACK_BUTTON) // inside the guard
    expect(game.screen).toBe('picker')
    game.update(GUARD)
    tapBox(game, BACK_BUTTON)
    expect(game.screen).toBe('menu') // FL-26
    game.update(GUARD)
    press(game, 'levels')
    game.update(GUARD)
    game.tap(160, 30) // between BACK and the first level
    expect(game.screen).toBe('picker')
    expect(LEVEL_LIST).toHaveLength(2)
    expect(levelButton(0)).toEqual({ x: 60, y: 40, w: 200, h: 20 })
    expect(levelButton(1)).toEqual({ x: 60, y: 66, w: 200, h: 20 })
    tapBox(game, levelButton(0))
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('level-intro')
    expect(game.run.shots).toBe(LEVEL_LIST[0]?.intro)
  })
})

describe('F06 the stakeout in the flow', () => {
  it('F06-AC3 F06-R5 the outro begins 1.0 s after the objective is met, with its four shots', () => {
    const game = new Game(seeded(11))
    toMenu(game)
    press(game, 'start')
    skipRun(game)
    winStakeout(game)
    run(game, END_HOLD - 0.05)
    expect(game.screen).toBe('stakeout')
    run(game, 0.1)
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('level-outro')
    expect(game.run.shots).toBe(LEVEL_LIST[0]?.outro)
  })

  it('F06-R16 every start of the stakeout is fresh', () => {
    const game = new Game(seeded(12))
    toMenu(game)
    press(game, 'start')
    skipRun(game)
    winStakeout(game)
    const played = game.stakeout
    expect(played.snaps + played.steps).toBeGreaterThan(0)
    // Through the outro and the next level to the credits, back to the menu, and START again.
    runUntil(game, 'cut')
    skipRun(game)
    skipRun(game)
    winLevel(game)
    runUntil(game, 'credits')
    game.update(GUARD)
    game.tap(1, 1)
    expect(game.screen).toBe('menu')
    game.update(GUARD)
    press(game, 'start')
    skipRun(game)
    const s = game.stakeout
    expect(s).not.toBe(played)
    expect(s.bob).toEqual(s.map.start)
    expect(s.snaps).toBe(0)
    expect(s.broken.size).toBe(0)
    expect(s.frankOffset).toBe(0)
    expect(s.objective).toBe(true)
    expect(s.met).toBe(false)
  })
})

describe('F02 the stand-in level and its cut scenes', () => {
  it('F02-AC10 F02-R16 its intro plays first: a card then an animated shot; each start is fresh', () => {
    const game = new Game(seeded(6))
    toMenu(game)
    toPicture(game)
    expect(game.run.shots.map((s) => s.kind)).toEqual(['card', 'animated'])
    const before = game.level
    runUntil(game, 'level')
    expect(game.level).not.toBe(before)
    expect(game.level.nudges).toBe(0)
    expect(Math.abs(game.level.tilt)).toBeGreaterThanOrEqual(7)
    // Played through, back to the menu, and started again: another fresh level.
    winLevel(game)
    runUntil(game, 'credits')
    game.update(GUARD)
    game.tap(1, 1)
    game.update(GUARD)
    const played = game.level
    toPicture(game)
    skipRun(game)
    expect(game.level).not.toBe(played)
    expect(game.level.nudges).toBe(0)
    expect(game.level.won).toBe(false)
  })

  it('F02-R4 the hint shows until the first tap', () => {
    const game = new Game(seeded(7))
    toMenu(game)
    toPicture(game)
    skipRun(game)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    game.draw(fb)
    expect(whiteIn(fb, 152, 172)).toBeGreaterThan(20)
    game.tap(4, 176) // FL-27: in the level's first 0.5 s, nothing
    expect(game.level.firstTap).toBeNull()
    game.update(GUARD)
    game.tap(4, 176) // off the picture
    run(game, 1.2)
    game.draw(fb)
    expect(whiteIn(fb, 152, 172)).toBe(0)
  })

  it('F02-AC9 F02-R14 F02-R17 after the swing settles, taps do nothing, and 1.4 s later the outro', () => {
    const game = new Game(seeded(8))
    toMenu(game)
    toPicture(game)
    skipRun(game)
    winLevel(game)
    // Wait for the settle: the screen stays the level for 1.4 s after it.
    let settledFor = 0
    for (let i = 0; i < 600 && screenOf(game) === 'level'; i += 1) {
      const tilt = game.level.tilt
      game.update(STEP)
      if (tilt === 0 && game.level.tilt === 0 && !game.level.swinging) settledFor += STEP
      game.tap(4, 176)
      expect(game.level.armPhase).not.toBe('reach') // the tap sent no arm
      expect(game.level.nudges).toBe(game.level.winningNudge)
    }
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('level-outro')
    expect(settledFor).toBeGreaterThanOrEqual(LEVEL_HOLDS - 2 * STEP)
    expect(settledFor).toBeLessThanOrEqual(LEVEL_HOLDS + 2 * STEP)
    expect(game.run.shots.map((s) => s.kind)).toEqual(['animated', 'card'])
  })

  it('F02-AC11 F04-AC5 after the outro, the four final shots in order, then the credits', () => {
    const game = new Game(seeded(9))
    toMenu(game)
    toPicture(game) // F13-R9: from the picker, play goes straight on just the same
    skipRun(game)
    winLevel(game)
    runUntil(game, 'cut')
    skipRun(game)
    expect(game.screen).toBe('cut')
    expect(game.runKind).toBe('final')
    expect(game.run.shots).toBe(FINAL_SCENES)
    expect(FINAL_SCENES.map((s) => s.kind)).toEqual(['animated', 'card', 'animated', 'card'])
    // With no taps, each shot runs its time, then the credits.
    let t = 0
    for (const shot of FINAL_SCENES) t += shotTime(shot)
    run(game, t - 0.05)
    expect(game.screen).toBe('cut')
    run(game, 0.1)
    expect(game.screen).toBe('credits')
  })
})

describe('F04 the credits', () => {
  it('F04-AC6 F04-R10 F04-R11 the roll rises 20 px a second from y = 180 and holds at y = 80', () => {
    expect(CREDITS_SPEED).toBe(20)
    expect(creditsTop(0)).toBe(180)
    expect(creditsTop(1)).toBe(160)
    const last = CREDITS_ROLL.length - 1
    const holdAt = (180 - 80 + 20 * last) / 20
    expect(creditsTop(holdAt) + 20 * last).toBe(80)
    expect(creditsTop(holdAt + 10)).toBe(creditsTop(holdAt))
    const game = new Game(seeded(10))
    toMenu(game)
    press(game, 'credits')
    run(game, holdAt - 0.1)
    expect(game.creditsHeld).toBe(false)
    const fb = new Framebuffer(WIDTH, HEIGHT)
    game.draw(fb)
    run(game, 0.2)
    expect(game.creditsHeld).toBe(true)
    const held = new Framebuffer(WIDTH, HEIGHT)
    game.draw(held)
    expect(whiteIn(held, 80, 100)).toBeGreaterThan(10) // the last line, held
    // TX-34 under it, grey, from the hold on.
    const grey = (f: Framebuffer): number => {
      let n = 0
      for (let y = 150; y < 170; y += 1)
        for (let x = 0; x < WIDTH; x += 1) if (f.get(x, y).join() === '128,128,128') n += 1
      return n
    }
    expect(grey(fb)).toBe(0)
    expect(grey(held)).toBeGreaterThan(10)
  })

  it('F04-AC7 FL-25 a tap at 0.4 s does nothing; at 0.5 s the menu opens, not the intro', () => {
    const game = new Game(seeded(11))
    toMenu(game)
    press(game, 'credits')
    game.update(0.4)
    game.tap(1, 1)
    expect(game.screen).toBe('credits')
    game.update(0.1)
    game.tap(1, 1)
    expect(game.screen).toBe('menu')
  })

  it('F04-AC8 FL-24 CREDITS on the menu opens the credits with no final cut scenes', () => {
    const game = new Game(seeded(12))
    toMenu(game)
    press(game, 'credits')
    expect(game.screen).toBe('credits')
    expect(game.since).toBe(0)
  })
})

describe('the whole frame', () => {
  it('AR-14 every screen is drawn in the five placeholder colours and nothing else', () => {
    const allowed = new Set([BLACK, DARK, GREY, LIGHT, WHITE].map((c) => c.join()))
    const fb = new Framebuffer(WIDTH, HEIGHT)
    const check = (game: Game, label: string): void => {
      game.draw(fb)
      for (let y = 0; y < HEIGHT; y += 1)
        for (let x = 0; x < WIDTH; x += 1) {
          const c = fb.get(x, y).join()
          if (!allowed.has(c)) expect(`${label} (${String(x)}, ${String(y)}) ${c}`).toBe('')
        }
    }
    const game = new Game(seeded(14), { musicOn: false })
    check(game, 'intro shot')
    game.update(2)
    check(game, 'intro shot moving')
    game.update(GUARD)
    game.tap(1, 1)
    check(game, 'intro card')
    game.update(GUARD)
    game.tap(1, 1)
    game.update(GUARD)
    // The menu is in its scene's own colours (AR-32).
    press(game, 'music')
    press(game, 'levels')
    check(game, 'picker')
    game.update(GUARD)
    tapBox(game, levelButton(PICTURE)) // the stakeout is in its own colours (OQ-19)
    skipRun(game)
    check(game, 'level')
    game.update(GUARD)
    const p = placement(game.level.tilt)
    game.tap(p.cx, p.cy)
    for (let i = 0; i < 40; i += 1) {
      game.update(STEP)
      if (i % 8 === 0) check(game, `level, arm out ${String(i)}`)
    }
    winLevel(game)
    runUntil(game, 'credits')
    check(game, 'credits rising')
    run(game, 12)
    check(game, 'credits held')
  })

  it('FL-11 to FL-27 plays from the intro through the credits and back to the menu', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    const game = new Game(seeded(13))
    const screens = new Set<string>()
    const look = (): void => {
      game.draw(fb)
      screens.add(game.screen)
    }
    look()
    toMenu(game)
    look()
    press(game, 'levels')
    look()
    game.update(GUARD)
    tapBox(game, BACK_BUTTON)
    game.update(GUARD)
    press(game, 'start') // F13-R4: the first level, the stakeout
    look()
    skipRun(game)
    look()
    winStakeout(game)
    look()
    runUntil(game, 'cut') // its outro, then straight on to the next level's intro (FL-23)
    expect(game.runKind).toBe('level-outro')
    look()
    skipRun(game)
    expect(game.runKind).toBe('level-intro')
    skipRun(game)
    look()
    winLevel(game)
    look()
    runUntil(game, 'cut')
    look()
    runUntil(game, 'credits')
    look()
    run(game, 15)
    look()
    game.tap(1, 1) // FL-25: back to the menu, not the intro
    expect(game.screen).toBe('menu')
    expect([...screens].sort()).toEqual(['credits', 'cut', 'level', 'menu', 'picker', 'stakeout'])
  })
})
