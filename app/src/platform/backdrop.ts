import { Framebuffer } from '../engine/framebuffer.ts'

// A-02: behind the game's canvas, a second canvas fills the housing round the screen (the main
// menu's wider scene, AR-32, or what the game draws to go on with its screen). It is drawn in game
// pixels at the screen's own scale and placed so its pixels line up with the screen's, the screen's
// top-left corner at (frameX, frameY) inside it.

interface Size {
  readonly width: number
  readonly height: number
}

export type BackdropDraw = (fb: Framebuffer, frameX: number, frameY: number) => void

const EPSILON = 1e-6

export class Backdrop {
  readonly #canvas: HTMLCanvasElement
  readonly #context: CanvasRenderingContext2D
  readonly #screen: HTMLCanvasElement
  readonly #size: Size
  #drawn = '' // what is on it now and where, so it is redrawn only when that changes

  constructor(canvas: HTMLCanvasElement, screen: HTMLCanvasElement, size: Size) {
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('2D canvas is not available')
    this.#canvas = canvas
    this.#context = context
    this.#screen = screen
    this.#size = size
    canvas.style.display = 'none'
  }

  // Each frame: `name` says what the backdrop shows (null: nothing, the housing stays black) and
  // `step` which step of its movement; it is redrawn only when one of them or the layout changes.
  update(name: string | null, draw: BackdropDraw, step = 0): void {
    if (name === null) {
      if (this.#drawn !== '') this.#canvas.style.display = 'none'
      this.#drawn = ''
      return
    }
    const rect = this.#screen.getBoundingClientRect()
    const scale = rect.width / this.#size.width // CSS pixels a game pixel
    if (!(scale > 0)) return
    const viewW = window.innerWidth
    const viewH = window.innerHeight
    const key = [name, step, rect.left, rect.top, rect.width, viewW, viewH].join()
    if (key === this.#drawn) return
    const left = Math.max(0, Math.ceil(rect.left / scale - EPSILON))
    const top = Math.max(0, Math.ceil(rect.top / scale - EPSILON))
    const right = Math.max(0, Math.ceil((viewW - rect.right) / scale - EPSILON))
    const bottom = Math.max(0, Math.ceil((viewH - rect.bottom) / scale - EPSILON))
    const fb = new Framebuffer(this.#size.width + left + right, this.#size.height + top + bottom)
    draw(fb, left, top)
    const canvas = this.#canvas
    canvas.width = fb.width
    canvas.height = fb.height
    const image = this.#context.createImageData(fb.width, fb.height)
    image.data.set(fb.pixels)
    this.#context.putImageData(image, 0, 0)
    canvas.style.width = `${String(fb.width * scale)}px`
    canvas.style.height = `${String(fb.height * scale)}px`
    canvas.style.left = `${String(rect.left - left * scale)}px`
    canvas.style.top = `${String(rect.top - top * scale)}px`
    canvas.style.display = 'block'
    this.#drawn = key
  }
}
