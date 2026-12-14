import { drawText, textWidth } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { hex } from '../engine/color.ts'
import type { Rgb } from '../engine/color.ts'
import { MENU_FIRE, MENU_SCENE, MENU_SMOKE, MENU_STEAM } from './art.ts'
import type { Picture } from '../engine/image.ts'
import { BLACK, DARK, GREY, LIGHT, WHITE } from './colors.ts'
import { FONT, MENU_FONT } from './fonts.ts'
import { LEVEL_LIST } from './levels.ts'
import { WIDTH } from './screen.ts'
import { BACK, CREDITS, LEVELS, MUSIC_OFF, MUSIC_ON, RESUME, START, TITLE } from './text.ts'

// specs/features/F13-main-menu.md: the main menu over the shoot-out scene (AR-32), and the level
// picker, in the placeholder look.

export interface Box {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

const centred = (w: number, y: number): Box => ({ x: (WIDTH - w) / 2, y, w, h: 20 })
export const inBox = (b: Box, x: number, y: number): boolean =>
  x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h

export type MenuButton = 'start' | 'levels' | 'credits' | 'music'
// What a tap on the menu can press: the four buttons, or RESUME while a game is paused (F13-R11).
export type MenuChoice = MenuButton | 'resume'

// F13-R2: the menu's words down the left, each in a 128 x 16 box at x = 6; the word is drawn
// from x = 12, 3 px below the box's top (AR-34).
const ITEM_X = 6
const ITEM_W = 128
const ITEM_H = 16
const ITEM_TEXT_X = 12
const ITEM_TEXT_DOWN = 3
const item = (y: number): Box => ({ x: ITEM_X, y, w: ITEM_W, h: ITEM_H })
// F13-R2: four, tops at y = 52, 70, 88, 106.
export const MENU_BUTTONS: Readonly<Record<MenuButton, Box>> = {
  start: item(52),
  levels: item(70),
  credits: item(88),
  music: item(106),
}
// F13-R2: with a game to resume, five, RESUME first, tops at y = 48, 64, 80, 96, 112.
export const RESUME_MENU_BUTTONS: Readonly<Record<MenuChoice, Box>> = {
  resume: item(48),
  start: item(64),
  levels: item(80),
  credits: item(96),
  music: item(112),
}
const menuButtons = (canResume: boolean): Readonly<Partial<Record<MenuChoice, Box>>> =>
  canResume ? RESUME_MENU_BUTTONS : MENU_BUTTONS

// F13-R10: MENU on every screen of play, top left: a 20 x 20 tap area round its chevron (AR-33).
export const MENU_BUTTON: Box = { x: 4, y: 4, w: 20, h: 20 }
// AR-33: the chevron's top-left corner, and each of its 9 rows' left pixel (2 wide), point left.
export const CHEVRON_AT = { x: 11, y: 9 } as const
export const CHEVRON_ROWS = [4, 3, 2, 1, 0, 1, 2, 3, 4] as const
const chevronPixels = (): [number, number][] =>
  CHEVRON_ROWS.flatMap((left, row): [number, number][] => [
    [CHEVRON_AT.x + left, CHEVRON_AT.y + row],
    [CHEVRON_AT.x + left + 1, CHEVRON_AT.y + row],
  ])
// F13-R1, AR-32: the title's two lines, centred: the first at 1x with its top at y = 4, the
// second at 2x with its top at y = 16.
export const TITLE_TOPS = [4, 16] as const
export const TITLE_SCALES = [1, 2] as const
// AR-32: where the 320 x 180 scene's top-left corner sits on the screen. MENU_SCENE is the
// widened scene, placed so its middle is that 320 x 180 scene; the rest falls off the screen.
export const MENU_SCENE_AT = { x: 0, y: 16 } as const
// A-02: on a screen wider than 16:9 the scene, steam and title move right by half the housing's
// width W (game pixels), at most as far as the wider scene reaches past the screen's left edge.
export const MAX_MENU_SHIFT = 96
export const menuShift = (housing: number): number =>
  Math.max(0, Math.min(MAX_MENU_SHIFT, Math.floor(housing / 2 + 1e-6)))

// F13-R8: BACK at (8, 8), 64 x 20; level buttons 200 x 20, tops at y = 40, 66, 92, 118, 144.
export const BACK_BUTTON: Box = { x: 8, y: 8, w: 64, h: 20 }
export const LEVEL_BUTTON_TOPS = [40, 66, 92, 118, 144] as const
export const HEADING_Y = 8
export const levelButton = (i: number): Box => centred(200, LEVEL_BUTTON_TOPS[i] ?? 0)

export function menuButtonAt(x: number, y: number, canResume = false): MenuChoice | null {
  for (const [name, box] of Object.entries(menuButtons(canResume)))
    if (inBox(box, x, y)) return name as MenuChoice
  return null
}

// The picker: 'back', a level's index in game order, or null.
export function pickerButtonAt(x: number, y: number): 'back' | number | null {
  if (inBox(BACK_BUTTON, x, y)) return 'back'
  for (let i = 0; i < Math.min(LEVEL_LIST.length, LEVEL_BUTTON_TOPS.length); i += 1)
    if (inBox(levelButton(i), x, y)) return i
  return null
}

// AR-18: a dark grey box with a 1 px grey outline, its word in white, centred, text top at the top.
export function drawButton(fb: Framebuffer, box: Box, word: string): void {
  fb.rect(box.x, box.y, box.w, box.h, DARK)
  fb.rect(box.x, box.y, box.w, 1, GREY)
  fb.rect(box.x, box.y + box.h - 1, box.w, 1, GREY)
  fb.rect(box.x, box.y, 1, box.h, GREY)
  fb.rect(box.x + box.w - 1, box.y, 1, box.h, GREY)
  drawText(fb, FONT, word, box.x + box.w / 2, box.y, WHITE, 'center')
}

// AR-32: the train's steam billows: each of its pixels shows the scene's pixel up to 2 px away, on
// a slow wave that runs out from the stack and repeats every STEAM_PERIOD seconds.
export const STEAM_PERIOD = 6
const STACK_X = 45
export function steamShift(x: number, y: number, t: number): readonly [number, number] {
  const amp = Math.min(2, 1 + Math.max(0, x - STACK_X) / 70)
  const phase = 2 * Math.PI * ((t % STEAM_PERIOD) / STEAM_PERIOD - (x - STACK_X) / 40 - y / 60)
  return [Math.round(amp * Math.sin(phase)), Math.round(0.7 * amp * Math.cos(phase + x / 17))]
}

type Shift = (x: number, y: number, t: number) => readonly [number, number]

// Draws a layer of the scene (steam, fire, smoke) at time t over the scene drawn with its top-left
// corner at (ox, oy): each pixel shows the layer's pixel `shift` away. A pixel whose shifted source
// falls outside the layer keeps the scene's own colour.
function drawRipple(
  fb: Framebuffer,
  s: Picture,
  shift: Shift,
  t: number,
  ox: number,
  oy: number,
): void {
  for (let j = 0; j < s.height; j += 1)
    for (let i = 0; i < s.width; i += 1) {
      if (!s.at(i, j)) continue
      const [dx, dy] = shift(s.left + i, s.top + j, t)
      const si = i - dx
      const sj = j - dy
      if (si < 0 || sj < 0 || si >= s.width || sj >= s.height) continue
      const color = s.at(si, sj)
      if (color) fb.set(ox + s.left + i, oy + s.top + j, color)
    }
}

export function drawSteam(fb: Framebuffer, t: number, ox: number, oy: number): void {
  drawRipple(fb, MENU_STEAM, steamShift, t, ox, oy)
}

// AR-32: the depot's flames and the smoke off its roof move in steps, FIRE_RATE a second (so the
// housing round the screen, redrawn once a step, keeps up with the screen). The flames lick up:
// each pixel shows the flame 0 to 2 px below it and up to 1 px aside, over FIRE_PERIOD seconds.
// The smoke rolls up and drifts, up to 2 px, over SMOKE_PERIOD seconds.
export const FIRE_RATE = 8
export const FIRE_PERIOD = 1
export const SMOKE_PERIOD = 4
const step = (t: number, period: number): number =>
  Math.floor((t % period) * FIRE_RATE) / (period * FIRE_RATE)

export function fireShift(x: number, y: number, t: number): readonly [number, number] {
  const phase = 2 * Math.PI * (step(t, FIRE_PERIOD) + y / 9 - x / 23)
  return [Math.round(0.8 * Math.sin(phase + x / 5)), Math.round(1 - Math.cos(phase))]
}

export function smokeShift(x: number, y: number, t: number): readonly [number, number] {
  const amp = Math.min(2, 1 + Math.max(0, 60 - y) / 50)
  const phase = 2 * Math.PI * (step(t, SMOKE_PERIOD) + y / 30 - x / 50)
  return [
    Math.round(0.6 * amp * Math.sin(phase + y / 13)),
    Math.round((amp / 2) * (1 - Math.cos(phase))),
  ]
}

export function drawFire(fb: Framebuffer, t: number, ox: number, oy: number): void {
  drawRipple(fb, MENU_SMOKE, smokeShift, t, ox, oy)
  drawRipple(fb, MENU_FIRE, fireShift, t, ox, oy)
}

// AR-34: the menu's lettering. Each row of the Poster face takes its colour from a ramp (the
// title's runs from pale gold through gold to the scene's sunset orange); a shadow of `depth` px
// falls down and to the right in deep plum; a 1 px near-black edge goes round letters and shadow.
export const POSTER_EDGE = hex('#14080a')
export const POSTER_SHADOW = hex('#3c1c30')
const PALE_GOLD = hex('#fbe2a0')
const GOLD = hex('#fbb956')
const SUNSET = hex('#f6752d')
export const TITLE_RAMP: readonly Rgb[] = [
  PALE_GOLD,
  PALE_GOLD,
  PALE_GOLD,
  GOLD,
  GOLD,
  GOLD,
  SUNSET,
  SUNSET,
  SUNSET,
]
const CREAM = hex('#fbe8b4')
const LIGHT_GOLD = hex('#fbc364')
export const WORD_RAMP: readonly Rgb[] = [
  CREAM,
  CREAM,
  CREAM,
  CREAM,
  CREAM,
  LIGHT_GOLD,
  LIGHT_GOLD,
  LIGHT_GOLD,
  LIGHT_GOLD,
]
// AR-34: the title's two lines: the shadow's depth in screen pixels.
export const TITLE_DEPTHS = [1, 2] as const

export function drawPoster(
  fb: Framebuffer,
  text: string,
  x: number,
  y: number,
  ramp: readonly Rgb[],
  depth: number,
  align: 'left' | 'center' = 'left',
  scale = 1,
): void {
  const ink = new Map<number, Rgb>() // key: y * 4096 + x
  let pen = Math.round(align === 'center' ? x - (textWidth(MENU_FONT, text) * scale) / 2 : x)
  const top = Math.round(y)
  for (const ch of text) {
    const glyph = MENU_FONT.glyphs[ch] ?? MENU_FONT.glyphs['?']
    if (!glyph) continue
    const [advance, left, glyphTop, width, rows] = glyph
    rows.forEach((bits, j) => {
      const color = ramp[glyphTop + j] ?? ramp[ramp.length - 1] ?? WHITE
      for (let i = 0; i < width; i += 1)
        if ((bits >> (width - 1 - i)) & 1)
          for (let v = 0; v < scale; v += 1)
            for (let u = 0; u < scale; u += 1) {
              const px = pen + (left + i) * scale + u
              const py = top + (glyphTop + j) * scale + v
              ink.set(py * 4096 + px, color)
            }
    })
    pen += advance * scale
  }
  const shadow = new Set<number>()
  for (const key of ink.keys())
    for (let d = 1; d <= depth; d += 1) if (!ink.has(key + d * 4097)) shadow.add(key + d * 4097)
  for (const key of [...ink.keys(), ...shadow])
    for (const [dx, dy] of OUTLINE) {
      const k = key + dy * 4096 + dx
      if (!ink.has(k) && !shadow.has(k)) fb.set(k % 4096, Math.floor(k / 4096), POSTER_EDGE)
    }
  for (const key of shadow) fb.set(key % 4096, Math.floor(key / 4096), POSTER_SHADOW)
  for (const [key, color] of ink) fb.set(key % 4096, Math.floor(key / 4096), color)
}

const OUTLINE: readonly (readonly [number, number])[] = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
]

// AR-34: one of the menu's words in its box.
export function drawMenuItem(fb: Framebuffer, box: Box, word: string): void {
  drawPoster(fb, word, box.x + ITEM_TEXT_X - ITEM_X, box.y + ITEM_TEXT_DOWN, WORD_RAMP, 1)
}

// The main menu, `t` seconds after it opened (the clock of its steam, fire and smoke).
export function drawMenu(
  fb: Framebuffer,
  musicOn: boolean,
  canResume = false,
  t = 0,
  shift = 0, // A-02: menuShift
): void {
  fb.clear(BLACK)
  MENU_SCENE.draw(fb, MENU_SCENE_AT.x + shift, MENU_SCENE_AT.y) // AR-32
  drawSteam(fb, t, MENU_SCENE_AT.x + shift, MENU_SCENE_AT.y)
  drawFire(fb, t, MENU_SCENE_AT.x + shift, MENU_SCENE_AT.y)
  TITLE.forEach((line, i) => {
    const top = TITLE_TOPS[i] ?? 0
    drawPoster(
      fb,
      line,
      WIDTH / 2 + shift,
      top,
      TITLE_RAMP,
      TITLE_DEPTHS[i] ?? 1,
      'center',
      TITLE_SCALES[i],
    )
  }) // F13-R1
  const buttons = canResume ? RESUME_MENU_BUTTONS : MENU_BUTTONS
  if (canResume) drawMenuItem(fb, RESUME_MENU_BUTTONS.resume, RESUME) // F13-R12
  drawMenuItem(fb, buttons.start, START)
  drawMenuItem(fb, buttons.levels, LEVELS)
  drawMenuItem(fb, buttons.credits, CREDITS)
  drawMenuItem(fb, buttons.music, musicOn ? MUSIC_ON : MUSIC_OFF) // F13-R5
}

// A-02, AR-32: the housing round the screen while the main menu shows: the widened scene, the
// screen's top-left corner at (frameX, frameY) in fb, black past the scene's edges, its fire and
// smoke at time t (they reach past the screen's right edge).
export function drawMenuBackdrop(
  fb: Framebuffer,
  frameX: number,
  frameY: number,
  shift = 0,
  t = 0,
): void {
  fb.clear(BLACK)
  const x = frameX + MENU_SCENE_AT.x + shift
  const y = frameY + MENU_SCENE_AT.y
  MENU_SCENE.draw(fb, x, y)
  drawFire(fb, t, x, y)
}

// F13-R10, AR-33: the MENU button, drawn over a screen of play: a light grey chevron pointing
// left with a 1 px black edge, no box and no word, moved by (ox, oy) (into the housing, A-02).
export function drawMenuButton(fb: Framebuffer, ox = 0, oy = 0): void {
  const stroke = chevronPixels()
  for (const [x, y] of stroke)
    for (let dy = -1; dy <= 1; dy += 1)
      for (let dx = -1; dx <= 1; dx += 1) fb.set(x + ox + dx, y + oy + dy, BLACK)
  for (const [x, y] of stroke) fb.set(x + ox, y + oy, LIGHT)
}

export function drawPicker(fb: Framebuffer): void {
  fb.clear(BLACK)
  drawText(fb, FONT, LEVELS, WIDTH / 2, HEADING_Y, WHITE, 'center')
  drawButton(fb, BACK_BUTTON, BACK)
  LEVEL_LIST.slice(0, LEVEL_BUTTON_TOPS.length).forEach((level, i) => {
    drawButton(fb, levelButton(i), level.name)
  })
}
