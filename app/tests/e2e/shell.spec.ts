import { expect, test } from '@playwright/test'
import { APP, SCREEN } from '../../src/app.ts'

// Pass 0 (specs/passes/P00-scaffold.md): the production build loads under the base path, draws into
// the canvas filling the window (A-02), maps taps to the right game pixel, and is installable.
// Taps into the menu, the picker and the stakeout are in frame.spec.ts and stakeout.spec.ts.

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
