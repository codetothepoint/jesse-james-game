import { expect, type Page } from '@playwright/test'
import { SCREEN } from '../../src/app.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { drawMenu, menuShift } from '../../src/game/menu.ts'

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

// The centres of the menu's buttons (F13-R2) and the picker's one level, the stakeout (F13-R8).
export const BUTTON = {
  start: { x: 62, y: 60 },
  levels: { x: 62, y: 78 },
  credits: { x: 62, y: 96 },
  music: { x: 62, y: 114 },
  resume: { x: 62, y: 56 },
  firstLevel: { x: 160, y: 50 },
  back: { x: 40, y: 18 },
} as const

// From the intro, through the menu, START into the first level's intro: the stakeout (F06).
export async function startLevel(page: Page): Promise<void> {
  await toMenu(page)
  await tapPastGuard(page, BUTTON.start.x, BUTTON.start.y)
}

// The main menu as the game draws it (F13-R1, AR-32), moved right on a wide window as the game
// moves it (A-02), and points on it that no button covers: the scene's lower right, the title, Jesse.
async function menuAsDrawn(page: Page): Promise<Framebuffer> {
  const housing = await page.locator('canvas#screen').evaluate((el: HTMLCanvasElement) => {
    const scale = el.getBoundingClientRect().width / el.width
    return document.body.clientWidth / scale - el.width
  })
  const fb = new Framebuffer(SCREEN.width, SCREEN.height)
  drawMenu(fb, true, false, 0, menuShift(housing))
  return fb
}
const MENU_POINTS = [
  [300, 170],
  [160, 20],
  [250, 100],
] as const
export async function isMenu(page: Page): Promise<boolean> {
  const menu = await menuAsDrawn(page)
  for (const [x, y] of MENU_POINTS)
    if ((await pixelAt(page, x, y)).join() !== menu.get(x, y).join()) return false
  return true
}
export async function expectMenu(page: Page): Promise<void> {
  expect(await isMenu(page)).toBe(true)
}

// F13-R10, AR-33: the MENU chevron counts from the window's top-left corner, so on a phone wider
// than 16:9 it sits in the housing, half the housing's width left of the screen (A-02). Returns
// that shift in game pixels: the screen's left edge from the window's, at the screen's scale.
export async function menuSide(page: Page): Promise<number> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  return Math.round(box.x / (box.width / SCREEN.width))
}

// The colour of game pixel (x, y) as the phone shows it, on the screen or in the housing round it.
export async function windowPixelAt(page: Page, x: number, y: number): Promise<number[]> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  if (x >= 0 && y >= 0 && x < SCREEN.width && y < SCREEN.height) return pixelAt(page, x, y)
  const scale = box.width / SCREEN.width
  return page.locator('canvas#backdrop').evaluate(
    (el: HTMLCanvasElement, at) => {
      const r = el.getBoundingClientRect()
      const px = Math.floor((at.cx - r.left) / at.scale)
      const py = Math.floor((at.cy - r.top) / at.scale)
      return Array.from(el.getContext('2d')?.getImageData(px, py, 1, 1).data.slice(0, 3) ?? [])
    },
    { cx: box.x + (x + 0.5) * scale, cy: box.y + (y + 0.5) * scale, scale },
  )
}

// Taps game pixel (x, y), which may lie in the housing round the screen.
export async function tapWindowAt(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  const scale = box.width / SCREEN.width
  await page.mouse.click(box.x + (x + 0.5) * scale, box.y + (y + 0.5) * scale)
}
