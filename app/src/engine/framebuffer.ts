import { bayer, type Rgb } from './color.ts'

// A software framebuffer of RGBA bytes. Scenes draw every pixel from code; present.ts copies the
// result to the canvas. The byte layout matches ImageData, so the copy is a single putImageData.
export class Framebuffer {
  readonly width: number
  readonly height: number
  readonly pixels: Uint8ClampedArray

  constructor(width: number, height: number) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      throw new Error(`Bad framebuffer size ${String(width)}x${String(height)}`)
    }
    this.width = width
    this.height = height
    this.pixels = new Uint8ClampedArray(width * height * 4)
  }

  clear(color: Rgb): void {
    for (let i = 0; i < this.pixels.length; i += 4) {
      this.pixels[i] = color[0]
      this.pixels[i + 1] = color[1]
      this.pixels[i + 2] = color[2]
      this.pixels[i + 3] = 255
    }
  }

  // Sets one pixel. Off-screen coordinates are ignored; fractional ones are floored.
  set(x: number, y: number, color: Rgb): void {
    const px = Math.floor(x)
    const py = Math.floor(y)
    if (px < 0 || py < 0 || px >= this.width || py >= this.height) {
      return
    }
    const i = (py * this.width + px) * 4
    this.pixels[i] = color[0]
    this.pixels[i + 1] = color[1]
    this.pixels[i + 2] = color[2]
    this.pixels[i + 3] = 255
  }

  get(x: number, y: number): Rgb {
    const i = (y * this.width + x) * 4
    return [this.pixels[i] ?? 0, this.pixels[i + 1] ?? 0, this.pixels[i + 2] ?? 0]
  }

  rect(x: number, y: number, w: number, h: number, color: Rgb): void {
    for (let j = y; j < y + h; j += 1) {
      for (let i = x; i < x + w; i += 1) {
        this.set(i, j, color)
      }
    }
  }

  // Ordered-dithered pixel: `to` wins over `from` where t beats the Bayer threshold.
  dither(x: number, y: number, from: Rgb, to: Rgb, t: number): void {
    this.set(x, y, t > bayer(Math.floor(x), Math.floor(y)) ? to : from)
  }
}
