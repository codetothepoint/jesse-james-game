import { Framebuffer } from '../engine/framebuffer.ts'
import { vignette } from '../engine/image.ts'
import type { Random } from '../engine/random.ts'
import { BLACK } from './colors.ts'
import { drawExtended, frameKey } from './housing.ts'
import { FINAL_SCENES, INTRO, LEVEL_LIST } from './levels.ts'
import {
  drawMenu,
  drawMenuBackdrop,
  FIRE_RATE,
  drawMenuButton,
  drawPicker,
  inBox,
  MENU_BUTTON,
  menuButtonAt,
  menuShift,
  pickerButtonAt,
} from './menu.ts'
import type { Box } from './menu.ts'
import type { PieceName } from './music/index.ts'
import type { Scene } from './scene.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import { creditsHeldAt, drawCredits } from './screens.ts'
import { EPSILON, GUARD, Run } from './shots.ts'
import { WOODS_VOLUME } from './sounds.ts'
import { Stakeout } from './stakeout.ts'
import { drawStakeoutHousing, drawStakeoutPlay } from './stakeout-draw.ts'
import { drawStakeoutScene, shotVignette } from './stakeout-scenes.ts'
import { swipeOf } from './swipe.ts'

// specs/02-game-flow.md: the frame. The intro, the main menu, the level picker, each level with
// its cut scenes, the final cut scenes and the credits, the moves between them, and the music
// each one asks for.

export type Screen = 'cut' | 'menu' | 'picker' | 'stakeout' | 'credits'
// A one-shot sound the game asks for (specs/04-audio.md AU-15, AU-18, AU-19).
export type Sound = 'snap' | 'step' | 'buzz'
// Which cut scene run is playing: the intro (F12), a level's intro or outro (F02-R16, F02-R17),
// or the final cut scenes (F04-R8).
// A-02: what fills the housing round the screen. 'menu': the menu scene's wider surroundings
// (AR-32); 'map': the stakeout's ground field (AR-30); 'scene': a stakeout shot's picture mirrored
// at its edges, under one vignette (AR-20, AR-28); 'edges': the screen's edge colours carried out
// to the window's edges (cards, the picker, the credits).
export type Backdrop = 'menu' | 'map' | 'scene' | 'edges'
export type RunKind = 'intro' | 'level-intro' | 'level-outro' | 'final'

// What should be playing (specs/04-audio.md). `take` changes when a piece must start over.
export interface MusicCue {
  readonly piece: PieceName | null
  readonly volume: number
  readonly loop: boolean
  readonly take: number
}

// The bed of sound under a level (AU-17): the stakeout's woods, or nothing.
export interface BedCue {
  readonly piece: 'woods' | null
  readonly volume: number
  readonly loop: boolean
  readonly take: number
}

// AU-05
export const FRAME_VOLUME = 0.9
export const ENDING_VOLUME = 0.95
export const STAKEOUT_VOLUME = 0.7 // AU-16
// AU-20: under the buzz the music falls to 35% of its volume over the buzz's 0.4 s swell in, holds,
// and comes back over its 0.8 s swell away (AU-19's 2.5 s).
export const DIP_TO = 0.35
export const DIP_IN = 0.4
export const DIP_OUT = 0.8
export const DIP_HOLD_UNTIL = 2.5 - DIP_OUT

export interface GameOptions {
  // F13-R6: whether music is on when the game opens (the remembered choice, A-01).
  readonly musicOn?: boolean
  // Told each time the music button is pressed, so the choice can be remembered (A-01).
  readonly onMusicChange?: (on: boolean) => void
}

// F13-R11: a game paused by MENU, kept until RESUME, START NEW GAME or a level from the picker.
interface Paused {
  readonly screen: Screen
  readonly since: number
  readonly run: Run
  readonly runKind: RunKind
  readonly levelIndex: number
  readonly stakeout: Stakeout
  readonly stepsHeard: number
  readonly ending: boolean
}

export class Game implements Scene {
  screen: Screen = 'cut'
  since = 0 // seconds on this screen
  run: Run = new Run(INTRO) // F12-R1: the game opens on the intro
  runKind: RunKind = 'intro'
  levelIndex = 0 // the level in game order being played, or about to be
  stakeout = new Stakeout()
  musicOn: boolean
  readonly #onMusicChange: ((on: boolean) => void) | undefined
  // Each take is one start of a piece from its beginning (AU-14).
  #frameTakes = 0
  #endingTakes = 0
  #stakeoutTakes = 0 // AU-16: Brush and Rail starts from its beginning each time the level is entered
  #stepsHeard = 0 // AU-18: the stakeout's steps already given a shuffle
  #ending = false // The Picture Hangs True has the music: the final cut scenes or the credits
  #sounds: Sound[] = []
  // Each screen shown gets a new number. A touch counts as a swipe only on the screen it began on,
  // and not at all when its press closed the objective card (F06-R12).
  #shown = 0
  #touchOn: number | null = null
  #swallowRelease = false
  #paused: Paused | null = null
  #buzzAge = Infinity // AU-20: seconds since the last buzz began
  #dip = 0 // AU-20: how far the music has dipped, 0 (none) to 1 (down to DIP_TO)
  #housing = 0 // A-02: the width of the housing round the screen, in game pixels
  readonly #source = new Framebuffer(WIDTH, HEIGHT) // A-02: what the housing goes on with
  #sourceKey = 0 // its fingerprint: the housing is redrawn when it changes

  // `random` is for levels that play by chance; the stakeout needs none.
  constructor(random: Random, options: GameOptions = {}) {
    void random
    this.musicOn = options.musicOn ?? true
    this.#onMusicChange = options.onMusicChange
  }

  // F13-R11: whether the menu offers RESUME.
  get canResume(): boolean {
    return this.#paused !== null
  }

  // F13-R10: the screens of play, which show MENU.
  get #showsMenuButton(): boolean {
    return this.screen === 'cut' || this.screen === 'stakeout'
  }

  // FL-28, F13-R11, F13-R13: MENU pauses the game where it is (not the intro) and opens the menu.
  #pause(): void {
    if (!(this.screen === 'cut' && this.runKind === 'intro'))
      this.#paused = {
        screen: this.screen,
        since: this.since,
        run: this.run,
        runKind: this.runKind,
        levelIndex: this.levelIndex,
        stakeout: this.stakeout,
        stepsHeard: this.#stepsHeard,
        ending: this.#ending,
      }
    // AU-14: Dust on the Frame from its beginning when another piece had the music.
    if (this.#inStakeout && !this.#ending) this.#frameTakes += 1
    this.#backToMenu()
  }

  // FL-29, F13-R12: back to the paused screen as it was; its piece starts again from its beginning.
  #resume(): void {
    const p = this.#paused
    if (!p) return
    this.#paused = null
    this.run = p.run
    this.runKind = p.runKind
    this.levelIndex = p.levelIndex
    this.stakeout = p.stakeout
    this.#stepsHeard = p.stepsHeard
    if (p.ending) this.#startEnding() // AU-06
    this.screen = p.screen
    this.since = p.since
    this.#shown += 1
    if (this.#inStakeout) this.#stakeoutTakes += 1 // F06-R18: Brush and Rail from its beginning
  }

  #go(screen: Screen): void {
    this.screen = screen
    this.since = 0
    this.#shown += 1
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
    if (entry.kind === 'stakeout') this.#stakeoutTakes += 1 // F06-R18
    this.#play('level-intro', new Run(entry.intro))
  }

  // F04-R9, F04-R13. AU-06: The Picture Hangs True starts with the final cut scenes, or with the
  // credits when they are opened from the menu.
  #toCredits(): void {
    if (!this.#ending) this.#startEnding()
    this.#go('credits')
  }

  #startEnding(): void {
    this.#ending = true
    this.#endingTakes += 1
  }

  // Back to the menu from the credits. AU-14: Dust on the Frame starts again from its beginning.
  #backToMenu(): void {
    if (this.#ending) {
      this.#ending = false
      this.#frameTakes += 1
    }
    this.#go('menu')
  }

  // Where play goes when a run of cut scenes ends.
  #afterRun(): void {
    switch (this.runKind) {
      case 'intro':
        this.#go('menu') // F12-R2
        return
      case 'level-intro':
        // F06-R16: the stakeout starts fresh.
        this.stakeout = new Stakeout()
        this.#stepsHeard = 0
        this.#go('stakeout')
        return
      case 'level-outro': {
        // AU-14, F06-R18: after a level with its own piece, Dust on the Frame starts over.
        if (this.#inStakeout) this.#frameTakes += 1
        // FL-23, F02-R18: straight on to the next level's intro; after the last, the final scenes.
        const next = this.levelIndex + 1
        if (next < LEVEL_LIST.length) this.#playLevel(next)
        else {
          this.#startEnding()
          this.#play('final', new Run(FINAL_SCENES))
        }
        return
      }
      case 'final':
        this.#toCredits()
        return
    }
  }

  tap(x: number, y: number): void {
    this.#touchOn = this.#shown
    this.#swallowRelease = false
    // F13-R10: MENU, past the guard (FL-27), opens the menu and does nothing else.
    if (this.#showsMenuButton && inBox(this.menuButton(), x, y)) {
      this.#swallowRelease = true
      if (this.since >= GUARD - EPSILON) this.#pause()
      return
    }
    switch (this.screen) {
      case 'cut':
        if (this.run.tap()) this.#afterRun() // F03-R9
        return
      case 'menu':
        if (this.since < GUARD - EPSILON) return // FL-27
        switch (menuButtonAt(x, y, this.canResume)) {
          case 'resume':
            this.#resume() // F13-R12
            return
          case 'start':
            this.#paused = null // F13-R4
            this.#playLevel(0)
            return
          case 'levels':
            this.#go('picker') // F13-R7
            return
          case 'credits':
            this.#toCredits() // FL-24
            return
          case 'music':
            this.musicOn = !this.musicOn // F13-R5, AU-13
            if (this.musicOn) this.#frameTakes += 1 // AU-14: back on, from its beginning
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
        else if (button !== null) {
          this.#paused = null // F13-R9
          this.#playLevel(button)
        }
        return
      }
      case 'stakeout':
        // F06-R12: a tap past the guard closes the objective card; its touch moves nobody.
        if (this.stakeout.closeObjective()) this.#swallowRelease = true
        return
      case 'credits':
        if (this.since >= GUARD - EPSILON) this.#backToMenu() // F04-R12, FL-25
        return
    }
  }

  // The end of a touch, `dx` and `dy` game pixels from where it began. G-03, F06-R2: on the
  // stakeout, a long enough one is a swipe that steps Bob.
  release(dx: number, dy: number): void {
    const own = this.#touchOn === this.#shown
    const swallow = this.#swallowRelease
    this.#touchOn = null
    this.#swallowRelease = false
    if (this.screen !== 'stakeout' || !own || swallow) return
    const dir = swipeOf(dx, dy)
    if (dir === null) return
    if (this.stakeout.objective)
      this.stakeout.closeObjective() // F06-R12
    else this.stakeout.swipe(dir)
  }

  // The one-shot sounds asked for since the last call (AU-15). They play with the music off too.
  takeSounds(): Sound[] {
    const sounds = this.#sounds
    this.#sounds = []
    return sounds
  }

  update(dt: number): void {
    this.since += dt
    this.#updateDip(dt)
    switch (this.screen) {
      case 'cut':
        if (this.run.update(dt)) this.#afterRun()
        return
      case 'stakeout': {
        if (this.stakeout.update(dt)) {
          this.#sounds.push('snap', 'buzz') // F06-R4, AU-15, AU-19
          this.#buzzAge = 0 // AU-20
        }
        if (this.stakeout.steps > this.#stepsHeard) {
          this.#stepsHeard = this.stakeout.steps
          this.#sounds.push('step') // AU-18
        }
        const entry = LEVEL_LIST[this.levelIndex]
        if (entry && this.stakeout.over) this.#play('level-outro', new Run(entry.outro)) // F06-R5
        return
      }
      case 'menu':
      case 'picker':
      case 'credits':
        return
    }
  }

  // AU-20: the dip follows the buzz, from wherever it is when a new buzz begins.
  #updateDip(dt: number): void {
    this.#buzzAge += dt
    if (this.#buzzAge < DIP_HOLD_UNTIL) this.#dip = Math.min(1, this.#dip + dt / DIP_IN)
    else this.#dip = Math.max(0, this.#dip - dt / DIP_OUT)
  }

  // F04-R11: the roll has stopped with its last line at y = 80.
  get creditsHeld(): boolean {
    return this.screen === 'credits' && creditsHeldAt(this.since)
  }

  // F06-R18: the stakeout's intro cut scenes, its play or its outro.
  get #inStakeout(): boolean {
    if (LEVEL_LIST[this.levelIndex]?.kind !== 'stakeout') return false
    if (this.screen === 'stakeout') return true
    return (
      this.screen === 'cut' && (this.runKind === 'level-intro' || this.runKind === 'level-outro')
    )
  }

  // What should be playing now. The platform holds it back until the first tap (AU-07).
  music(): MusicCue {
    if (!this.musicOn) return { piece: null, volume: 0, loop: false, take: 0 } // AU-09, AU-13
    // AU-06, AU-09: once, from the final cut scenes through the credits; after its end, silence.
    if (this.#ending)
      return { piece: 'credits', volume: ENDING_VOLUME, loop: false, take: this.#endingTakes }
    // AU-16, F06-R18: the stakeout's own piece, from its intro through its outro.
    if (this.#inStakeout)
      return {
        piece: 'stakeout',
        volume: STAKEOUT_VOLUME * (1 - (1 - DIP_TO) * this.#dip), // AU-20
        loop: true,
        take: this.#stakeoutTakes,
      }
    // AU-04, AU-14: one loop through the intro, menu, picker, levels and their cut scenes.
    return { piece: 'frame', volume: FRAME_VOLUME, loop: true, take: this.#frameTakes }
  }

  // The bed of sound under the play, music toggle or not (AU-17): the stakeout's woods.
  bed(): BedCue {
    if (!this.#inStakeout) return { piece: null, volume: 0, loop: false, take: 0 }
    return { piece: 'woods', volume: WOODS_VOLUME, loop: true, take: this.#stakeoutTakes }
  }

  // A-02: told by the platform how wide the housing round the screen is, in game pixels.
  setHousing(width: number): void {
    this.#housing = width
  }

  // A-02: the main menu sits against the left edge, so its words do; other screens are centred.
  frameAlign(): 'left' | 'center' {
    return this.screen === 'menu' ? 'left' : 'center'
  }

  // F13-R10: the MENU button's tap area, counted from the safe area's top-left corner: with
  // housing beside the centred screen it sits in the housing.
  menuButton(): Box {
    return { ...MENU_BUTTON, x: MENU_BUTTON.x - this.#side }
  }

  // A-02, F13-R10: a tap on the housing, in game pixels from the screen's top-left corner (so x
  // is below 0 or past the screen). Only the MENU button is there to press.
  tapHousing(x: number, y: number): void {
    if (!this.#showsMenuButton || !inBox(this.menuButton(), x, y)) return
    if (this.since >= GUARD - EPSILON) this.#pause() // FL-27, FL-28
  }

  // A-02: the housing each side of the (centred) screen, in game pixels.
  get #side(): number {
    return Math.round(this.#housing / 2)
  }

  // A-02: what fills the housing round the screen, so every screen fills the window edge to edge.
  backdrop(): Backdrop {
    switch (this.screen) {
      case 'menu':
        return 'menu'
      case 'stakeout':
        return 'map'
      case 'cut':
        return this.run.kind === 'stakeout' ? 'scene' : 'edges'
      default:
        return 'edges'
    }
  }

  // A-02, AR-32: which step of the backdrop's movement shows (the menu's fire and smoke move
  // FIRE_RATE steps a second; a screen the housing goes on with, each time it changes); the housing
  // is redrawn only when this changes.
  backdropStep(): number {
    switch (this.backdrop()) {
      case 'menu':
        return Math.floor(this.since * FIRE_RATE)
      case 'map':
        return this.#showsMenuButton ? 1 : 0
      default:
        return (this.#sourceKey ^ (this.#showsMenuButton ? 0x9e3779b9 : 0)) >>> 0
    }
  }

  // A-02: draws the housing's picture, the screen's top-left corner at (frameX, frameY) in fb.
  drawBackdrop(fb: Framebuffer, frameX: number, frameY: number): void {
    this.#drawHousing(fb, frameX, frameY)
    // F13-R10, AR-33: the MENU chevron at the safe area's top-left corner, over the housing.
    if (this.#showsMenuButton && this.backdrop() !== 'menu')
      drawMenuButton(fb, frameX - this.#side, frameY)
  }

  #drawHousing(fb: Framebuffer, frameX: number, frameY: number): void {
    switch (this.backdrop()) {
      case 'menu':
        drawMenuBackdrop(
          fb,
          frameX,
          frameY,
          menuShift(this.#housing),
          this.backdropStep() / FIRE_RATE,
        )
        return
      case 'map':
        fb.clear(BLACK)
        drawStakeoutHousing(fb, frameX, frameY, this.stakeout)
        return
      case 'scene': {
        drawExtended(fb, this.#source, frameX, frameY, 'mirror')
        const area = shotVignette(this.#side)
        vignette(fb, { ...area, left: frameX + area.left, top: frameY + area.top })
        return
      }
      case 'edges':
        drawExtended(fb, this.#source, frameX, frameY, 'edges')
        return
    }
  }

  draw(fb: Framebuffer): void {
    this.#drawScreen(fb)
    this.#keepSource(fb)
    if (this.#showsMenuButton) drawMenuButton(fb, -this.#side) // F13-R10, AR-33
  }

  // A-02: keeps what the housing goes on with, before the MENU button is drawn on the screen.
  #keepSource(fb: Framebuffer): void {
    const backdrop = this.backdrop()
    if (backdrop === 'edges') this.#source.pixels.set(fb.pixels)
    else if (backdrop === 'scene') {
      const shot = this.run.shot
      if (shot.kind === 'stakeout') drawStakeoutScene(this.#source, shot.beat, this.run.since)
    } else return
    this.#sourceKey = frameKey(this.#source)
  }

  #drawScreen(fb: Framebuffer): void {
    switch (this.screen) {
      case 'cut':
        this.run.draw(fb, this.#side)
        return
      case 'menu':
        drawMenu(fb, this.musicOn, this.canResume, this.since, menuShift(this.#housing))
        return
      case 'picker':
        drawPicker(fb)
        return
      case 'stakeout':
        drawStakeoutPlay(fb, this.stakeout)
        return
      case 'credits':
        drawCredits(fb, this.since)
        return
    }
  }
}
