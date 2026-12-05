import { between, type Random } from '../engine/random.ts'
import { hitsPicture } from './art/picture.ts'
import { MONOLOGUE } from './text.ts'

// specs/features/F02-picture-level.md: the picture level's rules, with no drawing, so tests can
// play it. Time is in seconds since the level started.

export const REACH = 0.32 // F02-R5
export const PRESS = 0.18
export const WITHDRAW = 0.5
export const REST: readonly [number, number] = [190, 380] // off-screen, bottom right
export const SWING_SETTLES = 2.4 // F02-R10
const SWING_DECAY = 0.42
const SWING_HZ = 1.05

type ArmPhase = 'reach' | 'press' | 'withdraw'
interface Arm {
  readonly from: readonly [number, number]
  readonly to: readonly [number, number]
  readonly hit: boolean // F02-R7: the tapped point was on the picture when tapped
  phase: ArmPhase
  since: number
}

interface Swing {
  readonly from: number
  readonly to: number
  readonly since: number
}

// What a step of the level asks the flow to do.
export type LevelEvent =
  { readonly kind: 'card'; readonly nudge: number } | { readonly kind: 'settled' }

const easeOut = (u: number): number => 1 - (1 - u) ** 3

export class Level {
  readonly winningNudge: number
  time = 0
  tilt: number
  nudges = 0
  won = false // the winning nudge has landed
  firstTap: number | null = null // when the first tap came, for the hint
  readonly #random: Random
  #arm: Arm | null = null
  #swing: Swing | null = null
  readonly #owed: number[] = [] // cards earned but not shown yet
  readonly #shown = new Set<number>()

  constructor(random: Random) {
    this.#random = random
    // F02-R3: 7 to 11 degrees, either way. F02-R9: the winning nudge, 14 to 19.
    this.tilt = (random() < 0.5 ? -1 : 1) * between(random, 7, 11)
    this.winningNudge = 14 + Math.min(5, Math.floor(random() * 6))
  }

  // The target the picture is swinging to, or its tilt if it is at rest.
  get target(): number {
    return this.#swing ? this.#swing.to : this.tilt
  }

  get swinging(): boolean {
    return this.#swing !== null
  }

  get armPhase(): ArmPhase | null {
    return this.#arm?.phase ?? null
  }

  // F02-R5, F02-R6, F02-R14: a tap sends the arm, unless it is reaching or pressing or the
  // winning nudge has landed.
  tap(x: number, y: number): void {
    if (this.won) return
    const arm = this.#arm
    if (arm && arm.phase !== 'withdraw') return
    this.firstTap ??= this.time
    this.#arm = {
      from: arm ? (this.fingertip() ?? REST) : REST,
      to: [x, y],
      hit: hitsPicture(this.tilt, x, y),
      phase: 'reach',
      since: this.time,
    }
  }

  // Where the fingertip is, or null when the arm is off-screen.
  fingertip(): readonly [number, number] | null {
    const arm = this.#arm
    if (!arm) return null
    const k = this.time - arm.since
    const [tx, ty] = arm.to
    if (arm.phase === 'reach') {
      const u = easeOut(Math.min(1, k / REACH))
      return [arm.from[0] + (tx - arm.from[0]) * u, arm.from[1] + (ty - arm.from[1]) * u]
    }
    if (arm.phase === 'press') {
      const d = Math.sin(Math.min(1, k / (PRESS - 0.02)) * Math.PI) * 2.5
      return [tx - d * 0.3, ty - d]
    }
    const u = easeOut(Math.min(1, k / WITHDRAW))
    return [tx + (REST[0] - tx) * u, ty + (REST[1] - ty) * u]
  }

  update(dt: number): LevelEvent | null {
    this.time += dt
    let event: LevelEvent | null = null
    const arm = this.#arm
    if (arm) {
      const k = this.time - arm.since
      if (arm.phase === 'reach' && k >= REACH) {
        arm.phase = 'press'
        arm.since = this.time
        if (arm.hit) this.#nudge()
      } else if (arm.phase === 'press' && k >= PRESS) {
        arm.phase = 'withdraw'
        arm.since = this.time
      } else if (arm.phase === 'withdraw' && k >= WITHDRAW) {
        this.#arm = null
        // F02-R13: a card earned by a nudge opens once the arm has withdrawn.
        const nudge = this.#owed.shift()
        if (nudge !== undefined && !this.won) event = { kind: 'card', nudge }
      }
    }
    const swing = this.#swing
    if (swing) {
      const k = this.time - swing.since
      if (k >= SWING_SETTLES) {
        this.tilt = swing.to
        this.#swing = null
        if (this.won) event = { kind: 'settled' }
      } else {
        this.tilt = swingAt(swing.from, swing.to, k)
      }
    }
    return event
  }

  // F02-R8, F02-R9: the picture swings toward a target on the other side of level.
  #nudge(): void {
    this.nudges += 1
    const n = this.nudges
    const side = this.tilt >= 0 ? -1 : 1 // tilted right (clockwise) or level: to the left
    let to: number
    if (n === this.winningNudge) {
      to = 0
      this.won = true
      this.#owed.length = 0
    } else {
      to = side * between(this.#random, 1.3, Math.max(2.4, 8.5 - 0.4 * n))
      if (MONOLOGUE[n] && !this.#shown.has(n)) {
        this.#shown.add(n)
        this.#owed.push(n)
      }
    }
    this.#swing = { from: this.tilt, to, since: this.time }
  }
}

// F02-R10: the damped swing from `from` to `to`, t seconds in.
export function swingAt(from: number, to: number, t: number): number {
  if (t >= SWING_SETTLES) return to
  return to + (from - to) * Math.exp(-t / SWING_DECAY) * Math.cos(2 * Math.PI * SWING_HZ * t)
}
