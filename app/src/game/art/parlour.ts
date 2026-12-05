import type { Framebuffer } from '../../engine/framebuffer.ts'
import { drawArm } from './arm.ts'
import { drawDust, type Mote } from './dust.ts'
import type { FordAt } from './ford.ts'
import { drawPicture } from './picture.ts'
import { wall } from './wall.ts'

// specs/features/F02-picture-level.md F02-R1: the whole room, back to front.

export interface ParlourView {
  readonly tilt: number
  readonly ford: FordAt
  readonly seconds: number // drives his breathing
  readonly dust: readonly Mote[]
  readonly fingertip: readonly [number, number] | null
}

export function drawParlour(fb: Framebuffer, view: ParlourView): void {
  fb.copyFrom(wall())
  drawPicture(fb, view.tilt, view.ford, view.seconds)
  drawDust(fb, view.dust)
  if (view.fingertip) drawArm(fb, view.fingertip[0], view.fingertip[1])
}
