import type { Framebuffer } from '../engine/framebuffer.ts'
import { drawText } from '../engine/font.ts'
import type { Random } from '../engine/random.ts'
import { driftDust, makeDust, type Mote } from './art/dust.ts'
import { fordAt } from './art/ford.ts'
import { INK, PARCHMENT } from './art/palette.ts'
import { drawParlour } from './art/parlour.ts'
import { drawCard } from './card.ts'
import { FONTS } from './fonts.ts'
import { Level } from './level.ts'
import type { PieceName } from './music/index.ts'
import type { Scene } from './scene.ts'
import { creditsBottom, CREDITS_HOLD, drawCredits, drawTitle, drawWinCard } from './screens.ts'
import { WIDTH } from './screen.ts'
import { MONOLOGUE, TAP_THE_PICTURE } from './text.ts'

// specs/02-game-flow.md: the screens and the moves between them, and the music each one asks for.

export type Screen = 'title' | 'level' | 'card' | 'cut' | 'win' | 'credits'

// What should be playing (FL-10, specs/04-audio.md). `take` changes when a piece must start over.
export interface MusicCue {
  readonly piece: PieceName | null
  readonly volume: number
  readonly loop: boolean
  readonly take: number
}

// F03-R3, F03-R4
export const CARD_FADE = 0.8
export const CARD_STAYS = 10.8
export const CARD_TAP_FROM = 2.4
// F02-R14, FL-06
export const CUT_SHOWS_LEVEL = 1.4
export const CUT_TO_WIN = 2.6
// F04-R3, F04-R7
export const WIN_TAP_FROM = 7.5
export const WIN_ALONE = 27
export const CREDITS_TAP_FROM = 3
// AU-05
const LEVEL_VOLUME = 0.9
const CARD_VOLUME = 0.45
const CREDITS_VOLUME = 0.95
const HINT_FADE = 0.5 // F02-R4

export class Game implements Scene {
  screen: Screen = 'title' // FL-01
  since = 0 // seconds on this screen
  level: Level
  card: { readonly nudge: number } | null = null
  readonly #random: Random
  readonly #dust: Mote[]
  #levelTakes = 0
  #creditsTakes = 0
  #titleTime = 0

  constructor(random: Random) {
    this.#random = random
    this.#dust = makeDust(random)
    this.level = new Level(random)
  }

  #go(screen: Screen): void {
    this.screen = screen
    this.since = 0
  }

  tap(x: number, y: number): void {
    switch (this.screen) {
      case 'title':
        // FL-02, FL-09: a fresh level each time.
        this.level = new Level(this.#random)
        this.#levelTakes += 1
        this.#go('level')
        return
      case 'level':
        this.level.tap(x, y)
        return
      case 'card':
        if (this.since >= CARD_TAP_FROM) this.#closeCard()
        return
      case 'cut':
        return
      case 'win':
        if (this.since >= WIN_TAP_FROM) this.#toCredits()
        return
      case 'credits':
        if (this.since >= CREDITS_TAP_FROM) {
          this.#titleTime = 0
          this.#go('title')
        }
        return
    }
  }

  update(dt: number): void {
    this.since += dt
    driftDust(this.#dust, dt, this.#random)
    switch (this.screen) {
      case 'title':
        this.#titleTime += dt
        return
      case 'level':
      case 'card': {
        // F02-R15: the picture keeps settling under a card.
        const event = this.level.update(dt)
        if (this.screen === 'card' && this.since >= CARD_STAYS) this.#closeCard()
        if (event?.kind === 'card') {
          this.card = { nudge: event.nudge }
          this.#go('card')
        } else if (event?.kind === 'settled') {
          this.#go('cut') // FL-05
        }
        return
      }
      case 'cut':
        if (this.since >= CUT_TO_WIN) this.#go('win') // FL-06
        return
      case 'win':
        if (this.since >= WIN_ALONE) this.#toCredits() // FL-07
        return
      case 'credits':
        return
    }
  }

  #closeCard(): void {
    this.card = null
    this.#go('level') // FL-04
  }

  #toCredits(): void {
    this.#creditsTakes += 1
    this.#go('credits')
  }

  music(): MusicCue {
    switch (this.screen) {
      case 'level':
        return { piece: 'level', volume: LEVEL_VOLUME, loop: true, take: this.#levelTakes }
      case 'card':
        return { piece: 'level', volume: CARD_VOLUME, loop: true, take: this.#levelTakes }
      case 'credits':
        return { piece: 'credits', volume: CREDITS_VOLUME, loop: false, take: this.#creditsTakes }
      default:
        return { piece: null, volume: 0, loop: false, take: 0 } // AU-09
    }
  }

  draw(fb: Framebuffer): void {
    switch (this.screen) {
      case 'title':
        drawTitle(fb, this.#titleTime, this.#dust)
        return
      case 'level':
        this.#drawLevel(fb)
        return
      case 'card': {
        const k = this.since
        const fade = Math.max(0, Math.min(1, k / CARD_FADE, (CARD_STAYS - k) / CARD_FADE))
        drawCard(fb, MONOLOGUE[this.card?.nudge ?? 0] ?? [], fade)
        return
      }
      case 'cut':
        if (this.since < CUT_SHOWS_LEVEL) this.#drawLevel(fb, true)
        else fb.clear(INK)
        return
      case 'win':
        drawWinCard(fb, this.since)
        return
      case 'credits':
        drawCredits(fb, this.since)
        return
    }
  }

  // F04-R6: the roll has risen past y = 180 and the screen holds on The End.
  get creditsHeld(): boolean {
    return this.screen === 'credits' && creditsBottom(this.since) <= CREDITS_HOLD
  }

  #drawLevel(fb: Framebuffer, aiming = false): void {
    const level = this.level
    const ford = fordAt(level.time)
    drawParlour(fb, {
      tilt: level.tilt,
      ford: aiming ? { x: ford.x, pose: 'aim' } : ford,
      seconds: level.time,
      dust: this.#dust,
      fingertip: aiming ? null : level.fingertip(),
    })
    if (aiming) return
    // F02-R4: the hint pulses until the first tap, then fades out over 0.5 s.
    const faded = level.firstTap === null ? 1 : 1 - (level.time - level.firstTap) / HINT_FADE
    if (faded > 0) {
      const alpha = faded * (0.6 + 0.4 * Math.sin(level.time * 3))
      drawText(fb, FONTS.body, TAP_THE_PICTURE, WIDTH / 2, 286, PARCHMENT, 'center', alpha)
    }
  }
}
