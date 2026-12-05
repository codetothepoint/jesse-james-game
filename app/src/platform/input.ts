import type { Presenter } from '../engine/present.ts'

interface Size {
  width: number
  height: number
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

// Maps a point in CSS pixels to game pixels inside the canvas box, or null when it falls outside.
// Pure, so it is unit-tested (tests/unit/input.test.ts).
export function toGamePixel(
  clientX: number,
  clientY: number,
  box: Box,
  size: Size,
): { x: number; y: number } | null {
  if (box.width <= 0 || box.height <= 0) {
    return null
  }
  const x = ((clientX - box.left) / box.width) * size.width
  const y = ((clientY - box.top) / box.height) * size.height
  if (x < 0 || y < 0 || x >= size.width || y >= size.height) {
    return null
  }
  return { x, y }
}

// Turns pointer events on the canvas into taps in game-pixel coordinates.
export function onTap(
  canvas: HTMLCanvasElement,
  size: Size,
  handler: (x: number, y: number) => void,
): void {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    const point = toGamePixel(event.clientX, event.clientY, canvas.getBoundingClientRect(), size)
    if (point) {
      handler(point.x, point.y)
    }
  })
}

// Calls `handler` at the end of each touch or click on the canvas. A touch's pointerdown does not
// count as a user gesture in every browser (Android Chrome), its pointerup and touchend do, so
// anything that needs one, like starting sound (AU-07), listens here as well as on the tap.
export function onGestureEnd(canvas: HTMLCanvasElement, handler: () => void): void {
  for (const type of ['pointerup', 'touchend', 'click'] as const) {
    canvas.addEventListener(type, handler)
  }
}

// Keeps the canvas at the largest whole-number scale that fits inside the body's safe area.
export function fitToWindow(
  presenter: Presenter,
  size: Size,
  scaleFor: (w: number, h: number, availW: number, availH: number) => number,
): void {
  const fit = (): void => {
    const dpr = window.devicePixelRatio || 1
    // The body's content box: the window less the safe-area padding of style.css (notches, bars).
    const body = document.body
    const style = getComputedStyle(body)
    const availW = body.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const availH =
      body.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    // Scale in device pixels so game pixels land on whole device pixels, then convert to CSS.
    const deviceScale = scaleFor(size.width, size.height, availW * dpr, availH * dpr)
    presenter.fit(deviceScale / dpr)
  }
  fit()
  window.addEventListener('resize', fit)
}
