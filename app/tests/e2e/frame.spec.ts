import { expect, test, type Page } from '@playwright/test'
import { SCREEN } from '../../src/app.ts'
import { BLACK, DARK, GREY } from '../../src/game/colors.ts'
import { BUTTON, openPaused, pixelAt, tapAt, tapPastGuard, toMenu } from './helpers.ts'

// Pass 2, W4 (specs/passes/P02-game-frame.md): the frame in a real browser held sideways: the intro
// to the menu, the music toggle remembered across a reload, the picker into the stand-in level, and
// the screen held upright.

// The music button's pixels (F13-R2: 120 x 20, top-left at (100, 132)).
const musicButton = (page: Page) =>
  page
    .locator('canvas#screen')
    .evaluate((el: HTMLCanvasElement) =>
      Array.from(el.getContext('2d')?.getImageData(100, 132, 120, 20).data ?? []).join(','),
    )

// Shows the main menu: START's grey outline and dark fill (AR-18).
async function expectMenu(page: Page): Promise<void> {
  expect(await pixelAt(page, 100, 58)).toEqual([...GREY])
  expect(await pixelAt(page, 102, 66)).toEqual([...DARK])
}

test('FL-11 FL-12 F12-AC3 the intro ends on the main menu', async ({ page }) => {
  await openPaused(page)
  expect(await pixelAt(page, 100, 58)).not.toEqual([...GREY]) // F12-AC1: not the menu yet
  await toMenu(page)
  await page.clock.runFor(100)
  await expectMenu(page)
})

test('A-01 F13-AC4 F13-R6 music off is remembered after a reload', async ({ page }) => {
  // Real time here: the reload starts the game afresh, intro first.
  const tapAfterGuard = async (x: number, y: number) => {
    await page.waitForTimeout(700)
    await tapAt(page, x, y)
  }
  await page.goto('')
  await tapAfterGuard(1, 1)
  await tapAfterGuard(1, 1)
  await page.waitForTimeout(700)
  await expectMenu(page)
  expect(await page.evaluate(() => localStorage.getItem('jjg-music'))).toBeNull() // on by default
  const on = await musicButton(page)
  await tapAt(page, BUTTON.music.x, BUTTON.music.y)
  await expect.poll(() => musicButton(page)).not.toBe(on) // F13-R5: MUSIC: OFF at once
  const off = await musicButton(page)
  expect(await page.evaluate(() => localStorage.getItem('jjg-music'))).toBe('off')
  await page.reload()
  await tapAfterGuard(1, 1)
  await tapAfterGuard(1, 1)
  await page.waitForTimeout(700)
  await expectMenu(page)
  expect(await musicButton(page)).toBe(off) // still MUSIC: OFF
  await tapAt(page, BUTTON.music.x, BUTTON.music.y)
  await expect.poll(() => musicButton(page)).toBe(on)
  expect(await page.evaluate(() => localStorage.getItem('jjg-music'))).toBe('on')
})

test('FL-13 F13-AC6 the picker opens the stand-in level, its second, from its intro', async ({
  page,
}) => {
  await openPaused(page)
  await toMenu(page)
  await tapPastGuard(page, BUTTON.levels.x, BUTTON.levels.y)
  await page.clock.runFor(100)
  // F13-R8: BACK's outline at (8, 8) and the levels' at (60, 40) and (60, 66).
  expect(await pixelAt(page, 8, 18)).toEqual([...GREY])
  expect(await pixelAt(page, 60, 50)).toEqual([...GREY])
  expect(await pixelAt(page, 60, 76)).toEqual([...GREY])
  await tapPastGuard(page, BUTTON.secondLevel.x, BUTTON.secondLevel.y)
  await page.clock.runFor(100)
  expect(await pixelAt(page, 8, 90)).toEqual([...GREY]) // F02-R16: the intro's title card (AR-16)
  await tapPastGuard(page, 1, 1)
  await tapPastGuard(page, 1, 1)
  await page.clock.runFor(100)
  // AR-15: the stand-in level, with the white nail at (160, 30).
  expect(await pixelAt(page, 160, 30)).toEqual([255, 255, 255])
  expect(await pixelAt(page, 8, 90)).toEqual([...BLACK])
})

test('A-02 held upright, the landscape screen shows at phone width, letterboxed, and plays on', async ({
  page,
}) => {
  await openPaused(page)
  await toMenu(page)
  await page.clock.runFor(100)
  const landscape = page.viewportSize()
  if (!landscape) throw new Error('no viewport')
  await page.setViewportSize({ width: landscape.height, height: landscape.width })
  await page.clock.runFor(200)
  const canvas = page.locator('canvas#screen')
  const view = { width: landscape.height, height: landscape.width }
  // The browser fires its resize event in its own time, not the test's clock: wait for the fit.
  await expect
    .poll(async () => (await canvas.boundingBox())?.width ?? Infinity)
    .toBeLessThanOrEqual(view.width)
  const box = await canvas.boundingBox()
  if (!box) throw new Error('no canvas')
  expect(box.width).toBeLessThanOrEqual(view.width)
  expect(box.height).toBeLessThan(view.height / 2) // letterboxed: wide and short
  expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThanOrEqual(1)
  expect(box.width / box.height).toBeCloseTo(SCREEN.width / SCREEN.height, 2)
  const dpr = await page.evaluate(() => window.devicePixelRatio)
  const scale = (box.width * dpr) / SCREEN.width
  expect(Math.abs(scale - Math.round(scale))).toBeLessThan(0.01)
  await expectMenu(page) // turning it changed nothing: still the menu
})
