import { expect, test, type Page } from '@playwright/test'
import { APP, SCREEN } from '../../src/app.ts'
import { MARKER } from '../../src/game/placeholder.ts'

// Pass 0 (specs/passes/P00-scaffold.md): the production build loads under the base path, draws into
// the canvas at a whole-number scale, maps taps to the right game pixel, and is installable.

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
  // The first frame has been drawn (the canvas starts black).
  await expect.poll(async () => (await pixelAt(page, 90, 10)).some((v) => v > 0)).toBe(true)
})

test('a tap lands on the game pixel under the finger', async ({ page }) => {
  await page.goto('')
  const canvas = page.locator('canvas#screen')
  const box = await canvas.boundingBox()
  expect(box).not.toBeNull()
  if (!box) return
  // Game pixel (30, 250), tapped at its centre.
  const target = { x: 30, y: 250 }
  await page.mouse.click(
    box.x + ((target.x + 0.5) / SCREEN.width) * box.width,
    box.y + ((target.y + 0.5) / SCREEN.height) * box.height,
  )
  await expect.poll(() => pixelAt(page, target.x, target.y)).toEqual([...MARKER])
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
