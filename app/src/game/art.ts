import type { Rgb } from '../engine/color.ts'
import { Picture } from '../engine/image.ts'
import type { Direction } from './swipe.ts'
import {
  MAP_BOB_DOWN,
  MAP_BOB_LEFT,
  MAP_BOB_RIGHT,
  MAP_BOB_UP,
  MAP_BUSH,
  MAP_EDGE,
  MAP_FRANK,
  MAP_FIELD,
  MAP_ROCK,
  MAP_TREE,
  MAP_TWIG_SHADES,
  MENU_SCENE as MENU_SCENE_DATA,
  MENU_STEAM as MENU_STEAM_DATA,
  MENU_FIRE as MENU_FIRE_DATA,
  MENU_SMOKE as MENU_SMOKE_DATA,
  PORTRAIT_BOB,
  PORTRAIT_FRANK,
  STAKEOUT_BOB,
  STAKEOUT_FRANK,
  STAKEOUT_GROUND,
} from '../generated/art.ts'

// The kept art (specs/03-art-direction.md AR-26), decoded once.

// AR-28: the stakeout scene in three layers, drawn in this order.
export const STAKEOUT = {
  ground: new Picture(STAKEOUT_GROUND),
  bob: new Picture(STAKEOUT_BOB),
  frank: new Picture(STAKEOUT_FRANK),
} as const

// AR-29: the portraits on cards, on AR-19's colours.
export type Speaker = 'bob' | 'frank'
export const PORTRAITS: Readonly<Record<Speaker, Picture>> = {
  bob: new Picture(PORTRAIT_BOB),
  frank: new Picture(PORTRAIT_FRANK),
}

// AR-30: the stakeout's map from above, on the scene's colours.
export const MAP = {
  // The ground, one field wider than the screen: its `left` is where it sits on the screen.
  field: new Picture(MAP_FIELD),
  edge: new Picture(MAP_EDGE),
  rock: new Picture(MAP_ROCK),
  bush: new Picture(MAP_BUSH),
  tree: new Picture(MAP_TREE),
  // A twig's shadow, then its dark, middle and light colour (stakeout-twig.ts draws each twig).
  twigShades: MAP_TWIG_SHADES.map((n): Rgb => [(n >> 16) & 255, (n >> 8) & 255, n & 255]),
  bob: {
    up: new Picture(MAP_BOB_UP),
    down: new Picture(MAP_BOB_DOWN),
    left: new Picture(MAP_BOB_LEFT),
    right: new Picture(MAP_BOB_RIGHT),
  } satisfies Record<Direction, Picture>,
  frank: new Picture(MAP_FRANK),
} as const

// AR-32: the shoot-out scene behind the main menu.
export const MENU_SCENE = new Picture(MENU_SCENE_DATA)
// AR-32: its train's steam, with a little sky round it, placed in the scene by its left and top.
export const MENU_STEAM = new Picture(MENU_STEAM_DATA)
export const MENU_FIRE = new Picture(MENU_FIRE_DATA)
export const MENU_SMOKE = new Picture(MENU_SMOKE_DATA)
