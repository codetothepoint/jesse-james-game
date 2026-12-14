import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { drawCard } from './card.ts'
import { BLACK, GREY, LIGHT, WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import type { Speaker } from './art.ts'
import { WIDTH } from './screen.ts'
import { drawStakeoutShot, type StakeoutBeat } from './stakeout-scenes.ts'
import { cardTime, drawTitleCard } from './title-card.ts'

// specs/features/F03-cards.md: cut scenes as runs of shots, each a title card or an animated shot.
// `card` and `animated` are the frame's placeholders (AR-16, AR-17); `title` is the title card
// standard (F03-R14, F03-R15) and `stakeout` an animated shot on the stakeout's scene (AR-28).

export type Shot =
  | { readonly kind: 'card'; readonly lines: readonly string[] }
  | { readonly kind: 'animated'; readonly label: string }
  | { readonly kind: 'title'; readonly lines: readonly string[]; readonly speaker: Speaker | null }
  | { readonly kind: 'stakeout'; readonly beat: StakeoutBeat }

export const card = (lines: readonly string[]): Shot => ({ kind: 'card', lines })
export const animated = (label: string): Shot => ({ kind: 'animated', label })
export const title = (lines: readonly string[], speaker: Speaker | null = null): Shot => ({
  kind: 'title',
  lines,
  speaker,
})
export const stakeoutShot = (beat: StakeoutBeat): Shot => ({ kind: 'stakeout', beat })

export const CARD_TIME = 5 // F03-R8
export const ANIMATED_TIME = 4
export const GUARD = 0.5 // F03-R9, FL-18: a tap this soon after a screen appears is ignored

// Frame times add up in floating point; a nanosecond either way is the same moment.
export const EPSILON = 1e-9

export function shotTime(shot: Shot): number {
  switch (shot.kind) {
    case 'card':
      return CARD_TIME
    case 'title':
      return cardTime(shot.lines) // F03-R14
    case 'animated':
    case 'stakeout':
      return ANIMATED_TIME
  }
}

// F03-R7 to F03-R10: one run of shots. Each shot starts fresh; a tap past its guard ends only it.
export class Run {
  readonly shots: readonly Shot[]
  index = 0
  since = 0 // seconds the shot on screen has been up

  constructor(shots: readonly Shot[]) {
    if (shots.length === 0) throw new Error('a run needs at least one shot')
    this.shots = shots
  }

  get shot(): Shot {
    const shot = this.shots[this.index]
    if (!shot) throw new Error('the run is over')
    return shot
  }

  get over(): boolean {
    return this.index >= this.shots.length
  }

  // Moves time on; returns true once the last shot has ended.
  update(dt: number): boolean {
    if (this.over) return true
    this.since += dt
    if (this.since >= shotTime(this.shot) - EPSILON) this.#next()
    return this.over
  }

  // Returns true if the tap ended the run's last shot.
  tap(): boolean {
    if (this.over || this.since < GUARD - EPSILON) return this.over
    this.#next()
    return this.over
  }

  #next(): void {
    this.index += 1
    this.since = 0
  }

  // What kind of shot is up, or null once the run is over.
  get kind(): Shot['kind'] | null {
    return this.shots[this.index]?.kind ?? null
  }

  // `side`: how many px of housing there are each side of the screen (A-02), for the stakeout
  // shots' vignette.
  draw(fb: Framebuffer, side = 0): void {
    if (this.over) {
      fb.clear(BLACK)
      return
    }
    const shot = this.shot
    switch (shot.kind) {
      case 'card':
        drawCard(fb, shot.lines)
        return
      case 'animated':
        drawAnimated(fb, shot.label, this.since / ANIMATED_TIME)
        return
      case 'title':
        drawTitleCard(fb, shot.lines, shot.speaker, this.since, shotTime(shot))
        return
      case 'stakeout':
        drawStakeoutShot(fb, shot.beat, this.since, side)
        return
    }
  }
}

export const ANIMATED_LINE_Y = 130 // AR-17
export const BLOCK = 16
export const LABEL_Y = 40

// AR-17: the block's left edge runs from x = -16 at u = 0 to x = 320 at u = 1, along the line.
export function blockLeft(u: number): number {
  return Math.round(-BLOCK + (WIDTH + BLOCK) * Math.min(1, Math.max(0, u)))
}

export function drawAnimated(fb: Framebuffer, label: string, u: number): void {
  fb.clear(BLACK)
  fb.rect(0, ANIMATED_LINE_Y, WIDTH, 1, GREY)
  fb.rect(blockLeft(u), ANIMATED_LINE_Y - BLOCK, BLOCK, BLOCK, LIGHT)
  drawText(fb, FONT, label, WIDTH / 2, LABEL_Y, WHITE, 'center')
}
