import { expect, test } from '@playwright/test'
import { APP, SCREEN } from '../../src/app.ts'
import { BLACK, GREY, WHITE } from '../../src/game/colors.ts'
import { blockAt, openPaused, pixelAt, startPictureLevel, tapAt, tapPastGuard } from './helpers.ts'

// Pass 0 (specs/passes/P00-scaffold.md): the production build loads under the base path, draws into
// the canvas filling the window (A-02), maps taps to the right game pixel, and is installable.
// Pass 2 (specs/passes/P02-game-frame.md): held sideways, through the intro and the menu into a
// level's cut scene and the level, in placeholder shapes.

test('A-02 the game screen fills the window, height or width', async ({ page }) => {
  await page.goto('')
  await expect(page).toHaveTitle(APP.name)
  const canvas = page.locator('canvas#screen')
  await expect(canvas).toBeVisible()
  const size = await canvas.evaluate((el: HTMLCanvasElement) => ({
    backingW: el.width,
    backingH: el.height,
    cssW: el.getBoundingClientRect().width,
    cssH: el.getBoundingClientRect().height,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
  }))
  expect(size.backingW).toBe(SCREEN.width)
  expect(size.backingH).toBe(SCREEN.height)
  // It touches the window's sides or its top and bottom, whichever comes first.
  const fillsWidth = Math.abs(size.cssW - size.viewW) <= 1
  const fillsHeight = Math.abs(size.cssH - size.viewH) <= 1
  expect(fillsWidth || fillsHeight).toBe(true)
  // The first frame has been drawn: something on the black screen is lit.
  const lit = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const data = el.getContext('2d')?.getImageData(0, 0, el.width, el.height).data ?? []
      for (let i = 0; i < data.length; i += 4)
        if ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) > 0) return true
      return false
    })
  await expect.poll(lit).toBe(true)
  // A-04: the first frame takes the "did not start" line away, and nothing went wrong.
  await expect(page.locator('#boot')).toHaveCount(0)
  await expect(page.locator('#error')).toHaveCount(0)
})

// The fingertip dips a pixel or two as it presses (F02-R5), so look for white near the tap.
const isWhite = (c: number[]): boolean => c.every((v, i) => v === WHITE[i])

test('F12-AC3 F13-AC2 F02-R5 through the intro and menu; a tap lands under the finger', async ({
  page,
}) => {
  await openPaused(page)
  await startPictureLevel(page)
  await tapPastGuard(page, 1, 1) // the level's intro card
  await tapPastGuard(page, 1, 1) // its animated shot: the level starts
  await page.clock.runFor(600) // past the level's own guard (FL-27)
  // AR-15 F02-R5: the arm's white fingertip reaches the tapped game pixel in 0.32 s and holds it.
  const target = { x: 20, y: 40 }
  await tapAt(page, target.x, target.y)
  await page.clock.runFor(340)
  expect((await blockAt(page, target.x, target.y, 1)).some(isWhite)).toBe(true)
})

test('F02-R16 F03-AC4 the level intro card shows; a tap past the guard moves on one shot', async ({
  page,
}) => {
  await openPaused(page)
  await startPictureLevel(page)
  await page.clock.runFor(100)
  // AR-16: the card's grey rule, 8 px in, on black.
  expect(await pixelAt(page, 8, 90)).toEqual([...GREY])
  expect(await pixelAt(page, 4, 4)).toEqual([...BLACK])
  await tapPastGuard(page, 1, 1)
  await page.clock.runFor(100)
  // AR-17: the animated shot, with its grey line at y = 130 and no rule.
  expect(await pixelAt(page, 8, 90)).toEqual([...BLACK])
  expect(await pixelAt(page, 4, 130)).toEqual([...GREY])
})

test('the manifest and icons resolve under the base path', async ({ page, request }) => {
  await page.goto('')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const manifestUrl = new URL(href ?? '', page.url())
  const manifest = (await (await request.get(manifestUrl.href)).json()) as {
    start_url: string
    scope: string
    display: string
    icons: { src: string }[]
  }
  expect(manifest.start_url).toBe(APP.basePath)
  expect(manifest.scope).toBe(APP.basePath)
  expect(manifest.display).toBe('fullscreen')
  for (const icon of manifest.icons) {
    const response = await request.get(new URL(icon.src, manifestUrl).href)
    expect(response.status(), icon.src).toBe(200)
  }
  const touch = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  expect(touch?.startsWith(APP.basePath)).toBe(true)
  expect((await request.get(new URL(touch ?? '', page.url()).href)).status()).toBe(200)
})

test('a service worker takes control for offline play', async ({ page, browserName }) => {
  // WebKit in Playwright does not run service workers on localhost reliably; the phone check covers it.
  test.skip(browserName === 'webkit', 'covered by the phone check')
  await page.goto('')
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)
  expect(new URL(scope).pathname).toBe(APP.basePath)
})
