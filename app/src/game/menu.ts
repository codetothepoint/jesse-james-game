import { drawText } from '../engine/font.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { BLACK, DARK, GREY, WHITE } from './colors.ts'
import { FONT } from './fonts.ts'
import { LEVEL_LIST } from './levels.ts'
import { WIDTH } from './screen.ts'
import { BACK, CREDITS, LEVELS, MENU, MUSIC_OFF, MUSIC_ON, NAME, RESUME, START } from './text.ts'

// specs/features/F13-main-menu.md: the main menu and the level picker, in the placeholder look.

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

// F13-R2: four 120 x 20 buttons, centred, tops at y = 48, 76, 104, 132.
export const MENU_BUTTONS: Readonly<Record<MenuButton, Box>> = {
  start: centred(120, 48),
  levels: centred(120, 76),
  credits: centred(120, 104),
  music: centred(120, 132),
}
// F13-R2: with a game to resume, five, RESUME first, tops at y = 40, 66, 92, 118, 144.
export const RESUME_MENU_BUTTONS: Readonly<Record<MenuChoice, Box>> = {
  resume: centred(120, 40),
  start: centred(120, 66),
  levels: centred(120, 92),
  credits: centred(120, 118),
  music: centred(120, 144),
}
const menuButtons = (canResume: boolean): Readonly<Partial<Record<MenuChoice, Box>>> =>
  canResume ? RESUME_MENU_BUTTONS : MENU_BUTTONS

// F13-R10: MENU on every screen of play, top left, 64 x 20.
export const MENU_BUTTON: Box = { x: 8, y: 8, w: 64, h: 20 }
export const NAME_Y = 12 // F13-R1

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

export function drawMenu(fb: Framebuffer, musicOn: boolean, canResume = false): void {
  fb.clear(BLACK)
  drawText(fb, FONT, NAME, WIDTH / 2, NAME_Y, WHITE, 'center')
  const buttons = canResume ? RESUME_MENU_BUTTONS : MENU_BUTTONS
  if (canResume) drawButton(fb, RESUME_MENU_BUTTONS.resume, RESUME) // F13-R12
  drawButton(fb, buttons.start, START)
  drawButton(fb, buttons.levels, LEVELS)
  drawButton(fb, buttons.credits, CREDITS)
  drawButton(fb, buttons.music, musicOn ? MUSIC_ON : MUSIC_OFF) // F13-R5
}

// F13-R10: the MENU button, drawn over a screen of play.
export function drawMenuButton(fb: Framebuffer): void {
  drawButton(fb, MENU_BUTTON, MENU)
}

export function drawPicker(fb: Framebuffer): void {
  fb.clear(BLACK)
  drawText(fb, FONT, LEVELS, WIDTH / 2, HEADING_Y, WHITE, 'center')
  drawButton(fb, BACK_BUTTON, BACK)
  LEVEL_LIST.slice(0, LEVEL_BUTTON_TOPS.length).forEach((level, i) => {
    drawButton(fb, levelButton(i), level.name)
  })
}
