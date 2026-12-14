import { expect, test, type Page } from '@playwright/test'
import { SCREEN } from '../../src/app.ts'
import { CARD_DARK_TEAL, CARD_GREY, LIGHT } from '../../src/game/colors.ts'
import {
  blockAt,
  BUTTON,
  expectMenu,
  menuSide,
  openPaused,
  pixelAt,
  startLevel,
  tapPastGuard,
  tapWindowAt,
  windowPixelAt,
} from './helpers.ts'

// Pass 4 (specs/passes/P04-level-stakeout.md): the stakeout in a real browser: START opens its
// intro, Bob's title card, the map with the objective card, and a swipe that moves Bob.

// A swipe of (dx, dy) game pixels from (x, y), pressed, moved and lifted like a finger.
async function swipe(page: Page, x: number, y: number, dx: number, dy: number): Promise<void> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  const at = (gx: number, gy: number) =>
    [
      box.x + ((gx + 0.5) / SCREEN.width) * box.width,
      box.y + ((gy + 0.5) / SCREEN.height) * box.height,
    ] as const
  await page.mouse.move(...at(x, y))
  await page.mouse.down()
  await page.mouse.move(...at(x + dx / 2, y + dy / 2))
  await page.mouse.move(...at(x + dx, y + dy))
  await page.mouse.up()
}

test('F06-R8 F06-R9 F06-R12 F06-R2 START opens the stakeout: intro, card, map, a step', async ({
  page,
}) => {
  await openPaused(page)
  await startLevel(page)
  await page.clock.runFor(100)
  // F06-R8: the stakeout scene in full colour, not a card.
  expect(await pixelAt(page, 4, 4)).not.toEqual([...CARD_DARK_TEAL])
  await tapPastGuard(page, 1, 1)
  await page.clock.runFor(700) // past the card's fade in (F03-R14)
  // F06-R9, AR-21: Bob's title card, dark teal with its grey rule 8 px in.
  expect(await pixelAt(page, 4, 4)).toEqual([...CARD_DARK_TEAL])
  expect(await pixelAt(page, 8, 90)).toEqual([...CARD_GREY])
  await tapPastGuard(page, 1, 1)
  await page.clock.runFor(700)
  // F06-R12, AR-31: the objective card, 240 x 100 and centred, over the map.
  expect(await pixelAt(page, 42, 90)).toEqual([...CARD_DARK_TEAL])
  await tapPastGuard(page, 160, 90) // closes it at once
  await page.clock.runFor(100)
  expect(await pixelAt(page, 42, 90)).not.toEqual([...CARD_DARK_TEAL])
  // F06-R2: a swipe right moves Bob off his start square (column 9, row 10).
  const before = await blockAt(page, 152, 170, 6)
  await swipe(page, 120, 120, 40, 0)
  await page.clock.runFor(400)
  expect(await blockAt(page, 152, 170, 6)).not.toEqual(before)
})

test('F13-AC7 F13-AC8 FL-28 FL-29 MENU pauses the stakeout; RESUME brings it back as it was', async ({
  page,
}) => {
  await openPaused(page)
  await startLevel(page)
  await tapPastGuard(page, 1, 1) // the intro's shots, then Bob's title card
  await tapPastGuard(page, 1, 1)
  await page.clock.runFor(700)
  await tapPastGuard(page, 160, 90) // closes the objective card
  await swipe(page, 120, 120, 40, 0)
  await page.clock.runFor(400)
  const map = await blockAt(page, 152, 170, 6)
  // F13-R10, AR-33: MENU's chevron at the window's top-left corner, over the map or its housing.
  const side = await menuSide(page)
  expect(await windowPixelAt(page, 11 - side, 13)).toEqual([...LIGHT])
  await page.clock.runFor(600)
  await tapWindowAt(page, 14 - side, 14)
  await page.clock.runFor(100)
  // F13-R2: the menu, with RESUME first.
  await expectMenu(page)
  await tapPastGuard(page, BUTTON.resume.x, BUTTON.resume.y)
  await page.clock.runFor(100)
  expect(await blockAt(page, 152, 170, 6)).toEqual(map)
})
