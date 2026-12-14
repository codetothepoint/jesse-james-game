import type { Framebuffer } from './framebuffer.ts'

// A-02: the scale at which a w x h screen just fits the available area, not rounded to a whole
// number, so the screen fills the phone's height held sideways (ADR-0001, amended); never below 1.
export function fillScale(w: number, h: number, availW: number, availH: number): number {
  return Math.max(1, Math.min(availW / w, availH / h))
}

// Copies the framebuffer to a canvas whose backing store is the framebuffer's own size; CSS scales
// it up with pixelated sampling. `cssScale` is in CSS pixels per game pixel.
export class Presenter {
  readonly #canvas: HTMLCanvasElement
  readonly #context: CanvasRenderingContext2D
  readonly #image: ImageData

  constructor(canvas: HTMLCanvasElement, fb: Framebuffer) {
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) {
      throw new Error('2D canvas is not available')
    }
    canvas.width = fb.width
    canvas.height = fb.height
    this.#canvas = canvas
    this.#context = context
    this.#image = context.createImageData(fb.width, fb.height)
  }

  fit(cssScale: number): void {
    this.#canvas.style.width = `${String(this.#canvas.width * cssScale)}px`
    this.#canvas.style.height = `${String(this.#canvas.height * cssScale)}px`
  }

  present(fb: Framebuffer): void {
    this.#image.data.set(fb.pixels)
    this.#context.putImageData(this.#image, 0, 0)
  }
}
