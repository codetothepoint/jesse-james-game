import { expect, type Page } from '@playwright/test'
import { SCREEN } from '../../src/app.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { drawMenu } from '../../src/game/menu.ts'

// Shared steps for the browser tests. Coordinates are game pixels (320 x 180).

export const pixelAt = (page: Page, x: number, y: number) =>
  page
    .locator('canvas#screen')
    .evaluate(
      (el: HTMLCanvasElement, at) =>
        Array.from(el.getContext('2d')?.getImageData(at.x, at.y, 1, 1).data.slice(0, 3) ?? []),
      { x, y },
    )

// Taps game pixel (x, y) at its centre.
export async function tapAt(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  await page.mouse.click(
    box.x + ((x + 0.5) / SCREEN.width) * box.width,
    box.y + ((y + 0.5) / SCREEN.height) * box.height,
  )
}

// The game on a paused clock, so each test moves time on exactly (page.clock.runFor). install()
// alone keeps the fake clock running in real time; pauseAt stops it.
export async function openPaused(page: Page): Promise<void> {
  await page.clock.install({ time: 0 })
  await page.goto('')
  await page.clock.pauseAt(1000)
  await page.clock.runFor(200)
}

// The colours of the (2r + 1) x (2r + 1) game pixels around (x, y), read in one go.
export const blockAt = (page: Page, x: number, y: number, r: number) =>
  page.locator('canvas#screen').evaluate(
    (el: HTMLCanvasElement, at) => {
      const data = el
        .getContext('2d')
        ?.getImageData(at.x - at.r, at.y - at.r, 2 * at.r + 1, 2 * at.r + 1).data
      const out: number[][] = []
      for (let i = 0; data && i < data.length; i += 4)
        out.push([data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0])
      return out
    },
    { x, y, r },
  )

// Taps once past the guard of the screen or shot now showing (F03-R9, FL-27).
export async function tapPastGuard(page: Page, x: number, y: number): Promise<void> {
  await page.clock.runFor(600)
  await tapAt(page, x, y)
}

// From the intro to the main menu, tapping once past each shot's guard (F12-R2, F03-R9).
export async function toMenu(page: Page): Promise<void> {
  await tapPastGuard(page, 1, 1) // the intro's animated shot
  await tapPastGuard(page, 1, 1) // the intro's title card: the main menu opens
}

// The centres of the menu's buttons (F13-R2) and the picker's levels (F13-R8): the stakeout
// first, the stand-in picture level second.
export const BUTTON = {
  start: { x: 62, y: 60 },
  levels: { x: 62, y: 78 },
  credits: { x: 62, y: 96 },
  music: { x: 62, y: 114 },
  resume: { x: 62, y: 56 },
  firstLevel: { x: 160, y: 50 },
  secondLevel: { x: 160, y: 76 },
  back: { x: 40, y: 18 },
} as const

// From the intro, through the menu, START into the first level's intro: the stakeout (F06).
export async function startLevel(page: Page): Promise<void> {
  await toMenu(page)
  await tapPastGuard(page, BUTTON.start.x, BUTTON.start.y)
}

// From the intro, through the menu and the picker, into the stand-in picture level's intro.
export async function startPictureLevel(page: Page): Promise<void> {
  await toMenu(page)
  await tapPastGuard(page, BUTTON.levels.x, BUTTON.levels.y)
  await tapPastGuard(page, BUTTON.secondLevel.x, BUTTON.secondLevel.y)
}

// The main menu as the game draws it (F13-R1, AR-32), and points on it that no button covers:
// the scene's lower right, the title, Jesse.
const MENU = new Framebuffer(SCREEN.width, SCREEN.height)
drawMenu(MENU, true, false)
const MENU_POINTS = [
  [300, 170],
  [160, 20],
  [250, 100],
] as const
export async function isMenu(page: Page): Promise<boolean> {
  for (const [x, y] of MENU_POINTS)
    if ((await pixelAt(page, x, y)).join() !== MENU.get(x, y).join()) return false
  return true
}
export async function expectMenu(page: Page): Promise<void> {
  expect(await isMenu(page)).toBe(true)
}
