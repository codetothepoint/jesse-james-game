import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { drawCard } from './card.ts'
import { BLACK, GREY, LIGHT, WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import { WIDTH } from './screen.ts'

// specs/features/F03-cards.md: cut scenes as runs of shots, each a title card or an animated shot.

export type Shot =
  | { readonly kind: 'card'; readonly lines: readonly string[] }
  | { readonly kind: 'animated'; readonly label: string }

export const card = (lines: readonly string[]): Shot => ({ kind: 'card', lines })
export const animated = (label: string): Shot => ({ kind: 'animated', label })

export const CARD_TIME = 5 // F03-R8
export const ANIMATED_TIME = 4
export const GUARD = 0.5 // F03-R9, FL-18: a tap this soon after a screen appears is ignored

// Frame times add up in floating point; a nanosecond either way is the same moment.
export const EPSILON = 1e-9

export const shotTime = (shot: Shot): number => (shot.kind === 'card' ? CARD_TIME : ANIMATED_TIME)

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

  draw(fb: Framebuffer): void {
    if (this.over) {
      fb.clear(BLACK)
      return
    }
    const shot = this.shot
    if (shot.kind === 'card') drawCard(fb, shot.lines)
    else drawAnimated(fb, shot.label, this.since / ANIMATED_TIME)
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
