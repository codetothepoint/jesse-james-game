import type { Framebuffer } from './framebuffer.ts'

// The largest whole-number scale at which a w x h screen fits the available area, never below 1.
// Whole numbers keep every game pixel square on the phone (ADR-0001).
export function integerScale(w: number, h: number, availW: number, availH: number): number {
  return Math.max(1, Math.floor(Math.min(availW / w, availH / h)))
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
