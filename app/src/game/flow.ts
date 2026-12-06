import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import type { Random } from '../engine/random.ts'
import { WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import { Level } from './level.ts'
import { FINAL_SCENES, INTRO, LEVEL_LIST } from './levels.ts'
import { drawMenu, drawPicker, menuButtonAt, pickerButtonAt } from './menu.ts'
import type { PieceName } from './music/index.ts'
import type { Scene } from './scene.ts'
import { creditsHeldAt, drawCredits } from './screens.ts'
import { WIDTH } from './screen.ts'
import { EPSILON, GUARD, Run } from './shots.ts'
import { drawStandIn } from './stand-in.ts'
import { PICTURE_HINT } from './text.ts'

// specs/02-game-flow.md: the frame. The intro, the main menu, the level picker, each level with
// its cut scenes, the final cut scenes and the credits, the moves between them, and the music
// each one asks for.

export type Screen = 'cut' | 'menu' | 'picker' | 'level' | 'credits'
// Which cut scene run is playing: the intro (F12), a level's intro or outro (F02-R16, F02-R17),
// or the final cut scenes (F04-R8).
export type RunKind = 'intro' | 'level-intro' | 'level-outro' | 'final'

// What should be playing (specs/04-audio.md). `take` changes when a piece must start over.
export interface MusicCue {
  readonly piece: PieceName | null
  readonly volume: number
  readonly loop: boolean
  readonly take: number
}

export const LEVEL_HOLDS = 1.4 // F02-R14: the level stays on screen, level, before its outro
// AU-05
const LEVEL_VOLUME = 0.9
const CREDITS_VOLUME = 0.95

export interface GameOptions {
  // F13-R6: whether music is on when the game opens (the remembered choice, A-01).
  readonly musicOn?: boolean
  // Told each time the music button is pressed, so the choice can be remembered (A-01).
  readonly onMusicChange?: (on: boolean) => void
}

export class Game implements Scene {
  screen: Screen = 'cut'
  since = 0 // seconds on this screen
  run: Run = new Run(INTRO) // F12-R1: the game opens on the intro
  runKind: RunKind = 'intro'
  levelIndex = 0 // the level in game order being played, or about to be
  level: Level
  musicOn: boolean
  readonly #random: Random
  readonly #onMusicChange: ((on: boolean) => void) | undefined
  #settledAt: number | null = null // when the winning swing settled, in seconds on the level
  #levelTakes = 0
  #creditsTakes = 0

  constructor(random: Random, options: GameOptions = {}) {
    this.#random = random
    this.level = new Level(random)
    this.musicOn = options.musicOn ?? true
    this.#onMusicChange = options.onMusicChange
  }

  #go(screen: Screen): void {
    this.screen = screen
    this.since = 0
  }

  #play(kind: RunKind, run: Run): void {
    this.run = run
    this.runKind = kind
    this.#go('cut')
  }

  // F02-R16, F13-R4, F13-R9: a level's intro cut scene, then the level.
  #playLevel(index: number): void {
    const entry = LEVEL_LIST[index]
    if (!entry) return
    this.levelIndex = index
    this.#play('level-intro', new Run(entry.intro))
  }

  // F04-R9, F04-R13
  #toCredits(): void {
    this.#creditsTakes += 1
    this.#go('credits')
  }

  // Where play goes when a run of cut scenes ends.
  #afterRun(): void {
    switch (this.runKind) {
      case 'intro':
        this.#go('menu') // F12-R2
        return
      case 'level-intro':
        // F02-R16: the level starts fresh, with a new starting tilt and winning nudge.
        this.level = new Level(this.#random)
        this.#settledAt = null
        this.#levelTakes += 1
        this.#go('level')
        return
      case 'level-outro': {
        // FL-23, F02-R18: straight on to the next level's intro; after the last, the final scenes.
        const next = this.levelIndex + 1
        if (next < LEVEL_LIST.length) this.#playLevel(next)
        else this.#play('final', new Run(FINAL_SCENES))
        return
      }
      case 'final':
        this.#toCredits()
        return
    }
  }

  tap(x: number, y: number): void {
    switch (this.screen) {
      case 'cut':
        if (this.run.tap()) this.#afterRun() // F03-R9
        return
      case 'menu':
        if (this.since < GUARD - EPSILON) return // FL-27
        switch (menuButtonAt(x, y)) {
          case 'start':
            this.#playLevel(0) // F13-R4
            return
          case 'levels':
            this.#go('picker') // F13-R7
            return
          case 'credits':
            this.#toCredits() // FL-24
            return
          case 'music':
            this.musicOn = !this.musicOn // F13-R5
            this.#onMusicChange?.(this.musicOn)
            return
          case null:
            return
        }
        return
      case 'picker': {
        if (this.since < GUARD - EPSILON) return // FL-27
        const button = pickerButtonAt(x, y)
        if (button === 'back')
          this.#go('menu') // FL-26
        else if (button !== null) this.#playLevel(button) // F13-R9
        return
      }
      case 'level':
        this.level.tap(x, y)
        return
      case 'credits':
        if (this.since >= GUARD - EPSILON) this.#go('menu') // F04-R12, FL-25
        return
    }
  }

  update(dt: number): void {
    this.since += dt
    switch (this.screen) {
      case 'cut':
        if (this.run.update(dt)) this.#afterRun()
        return
      case 'level': {
        const event = this.level.update(dt)
        if (event?.kind === 'settled') this.#settledAt = this.since
        // F02-R14: 1.4 s after the winning swing settles, the outro starts.
        const entry = LEVEL_LIST[this.levelIndex]
        if (
          entry &&
          this.#settledAt !== null &&
          this.since - this.#settledAt >= LEVEL_HOLDS - EPSILON
        )
          this.#play('level-outro', new Run(entry.outro))
        return
      }
      case 'menu':
      case 'picker':
      case 'credits':
        return
    }
  }

  // F04-R11: the roll has stopped with its last line at y = 80.
  get creditsHeld(): boolean {
    return this.screen === 'credits' && creditsHeldAt(this.since)
  }

  music(): MusicCue {
    if (this.screen === 'level')
      return { piece: 'level', volume: LEVEL_VOLUME, loop: true, take: this.#levelTakes }
    if (this.screen === 'credits')
      return { piece: 'credits', volume: CREDITS_VOLUME, loop: false, take: this.#creditsTakes }
    return { piece: null, volume: 0, loop: false, take: 0 }
  }

  draw(fb: Framebuffer): void {
    switch (this.screen) {
      case 'cut':
        this.run.draw(fb)
        return
      case 'menu':
        drawMenu(fb, this.musicOn)
        return
      case 'picker':
        drawPicker(fb)
        return
      case 'level': {
        const level = this.level
        drawStandIn(fb, level.tilt, level.fingertip())
        // F02-R4: the hint shows until the first tap.
        if (level.firstTap === null)
          drawText(fb, FONT, PICTURE_HINT, WIDTH / 2, 152, WHITE, 'center')
        return
      }
      case 'credits':
        drawCredits(fb, this.since)
        return
    }
  }
}
