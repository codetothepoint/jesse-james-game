import type { Presenter } from '../engine/present.ts'

// Turns pointer events on the canvas into taps in game-pixel coordinates.
export function onTap(
  canvas: HTMLCanvasElement,
  size: { width: number; height: number },
  handler: (x: number, y: number) => void,
): void {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    const box = canvas.getBoundingClientRect()
    if (box.width === 0 || box.height === 0) {
      return
    }
    const x = ((event.clientX - box.left) / box.width) * size.width
    const y = ((event.clientY - box.top) / box.height) * size.height
    handler(x, y)
  })
}

// Keeps the canvas at the largest whole-number scale that fits the window, in CSS pixels.
export function fitToWindow(
  presenter: Presenter,
  size: { width: number; height: number },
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
