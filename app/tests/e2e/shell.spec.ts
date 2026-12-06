import { expect, test, type Page } from '@playwright/test'
import { APP, SCREEN } from '../../src/app.ts'
import { BLACK, GREY, WHITE } from '../../src/game/colors.ts'

// Pass 0 (specs/passes/P00-scaffold.md): the production build loads under the base path, draws into
// the canvas at a whole-number scale, maps taps to the right game pixel, and is installable.
// Pass 1 (specs/passes/P01-walking-skeleton.md): from the title into the level and through a card.
// Pass 2, W1 (specs/passes/P02-game-frame.md): the same, held sideways, in placeholder shapes.

const pixelAt = (page: Page, x: number, y: number) =>
  page
    .locator('canvas#screen')
    .evaluate(
      (el: HTMLCanvasElement, at) =>
        Array.from(el.getContext('2d')?.getImageData(at.x, at.y, 1, 1).data.slice(0, 3) ?? []),
      { x, y },
    )

test('the game screen draws at a whole-number scale', async ({ page }) => {
  await page.goto('')
  await expect(page).toHaveTitle(APP.name)
  const canvas = page.locator('canvas#screen')
  await expect(canvas).toBeVisible()
  const size = await canvas.evaluate((el: HTMLCanvasElement) => ({
    backingW: el.width,
    backingH: el.height,
    cssW: el.getBoundingClientRect().width,
    dpr: window.devicePixelRatio,
  }))
  expect(size.backingW).toBe(SCREEN.width)
  expect(size.backingH).toBe(SCREEN.height)
  const devicePixelsPerGamePixel = (size.cssW * size.dpr) / SCREEN.width
  expect(Math.abs(devicePixelsPerGamePixel - Math.round(devicePixelsPerGamePixel))).toBeLessThan(
    0.01,
  )
  // The first frame has been drawn: something on the black screen is lit.
  const lit = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const data = el.getContext('2d')?.getImageData(0, 0, el.width, el.height).data ?? []
      for (let i = 0; i < data.length; i += 4)
        if ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) > 0) return true
      return false
    })
  await expect.poll(lit).toBe(true)
})

// Taps game pixel (x, y) at its centre.
async function tapAt(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas#screen').boundingBox()
  if (!box) throw new Error('no canvas')
  await page.mouse.click(
    box.x + ((x + 0.5) / SCREEN.width) * box.width,
    box.y + ((y + 0.5) / SCREEN.height) * box.height,
  )
}

// The game on a paused clock, so each test moves time on exactly (page.clock.runFor). install()
// alone keeps the fake clock running in real time; pauseAt stops it.
async function openPaused(page: Page): Promise<void> {
  await page.clock.install({ time: 0 })
  await page.goto('')
  await page.clock.pauseAt(1000)
  await page.clock.runFor(200)
}

// The colours of the (2r + 1) x (2r + 1) game pixels around (x, y), read in one go.
const blockAt = (page: Page, x: number, y: number, r: number) =>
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

const isWhite = (c: number[]): boolean => c.every((v, i) => v === WHITE[i])

test('F01-AC2 a tap on the title starts the level; the next tap lands under the finger', async ({
  page,
}) => {
  await openPaused(page)
  await tapAt(page, 150, 40) // the title: starts the level
  await page.clock.runFor(200)
  // AR-15 F02-R5: the arm's white fingertip reaches the tapped game pixel in 0.32 s and holds it for the press.
  const target = { x: 20, y: 40 }
  await tapAt(page, target.x, target.y)
  await page.clock.runFor(340)
  expect((await blockAt(page, target.x, target.y, 1)).every(isWhite)).toBe(true)
})

test('F02-AC8 F03-AC1 the first nudge opens the first monologue card; a tap closes it', async ({
  page,
}) => {
  await openPaused(page)
  await tapAt(page, 150, 40) // the title
  await page.clock.runFor(200)
  await tapAt(page, 160, 74) // the middle of the picture, whichever way it tilts
  await page.clock.runFor(1200) // reach, press, withdraw: the card opens
  await page.clock.runFor(1200)
  // AR-16: the card's grey rule, 8 px in, on black.
  expect(await pixelAt(page, 8, 90)).toEqual([...GREY])
  expect(await pixelAt(page, 4, 4)).toEqual([...BLACK])
  // F03-R4: from 2.4 s a tap closes it and the level is back.
  await page.clock.runFor(1200)
  await tapAt(page, 1, 1)
  await page.clock.runFor(100)
  expect(await pixelAt(page, 8, 90)).not.toEqual([...GREY])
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
