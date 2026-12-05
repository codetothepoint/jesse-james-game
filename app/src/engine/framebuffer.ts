import { bayer, mix, type Rgb } from './color.ts'

export type Point = readonly [number, number]

// A software framebuffer of RGBA bytes. Scenes draw every pixel from code; present.ts copies the
// result to the canvas. The byte layout matches ImageData, so the copy is a single putImageData.
// A new framebuffer is fully transparent (alpha 0); every drawing call writes opaque pixels, so an
// off-screen framebuffer doubles as a sprite whose untouched pixels are see-through.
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

  // Is (x, y) inside the buffer and drawn on? Off-screen points are not.
  opaque(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
      return false
    }
    return (this.pixels[(Math.floor(y) * this.width + Math.floor(x)) * 4 + 3] ?? 0) > 0
  }

  // Blends `color` over the pixel by `alpha` (0..1). Alpha 1 or more sets it; 0 or less does nothing.
  blend(x: number, y: number, color: Rgb, alpha: number): void {
    if (alpha >= 1) {
      this.set(x, y, color)
    } else if (alpha > 0) {
      const px = Math.floor(x)
      const py = Math.floor(y)
      if (px < 0 || py < 0 || px >= this.width || py >= this.height) {
        return
      }
      this.set(px, py, mix(this.get(px, py), color, alpha))
    }
  }

  // Blends `color` over a rectangle by `alpha` (0..1), in place. The same result as blend() on each
  // pixel, without a new colour per pixel, for large areas drawn every frame.
  blendRect(x: number, y: number, w: number, h: number, color: Rgb, alpha: number): void {
    if (alpha <= 0) {
      return
    }
    const a = Math.min(1, alpha)
    const x0 = Math.max(0, Math.floor(x))
    const y0 = Math.max(0, Math.floor(y))
    const x1 = Math.min(this.width, Math.floor(x) + w)
    const y1 = Math.min(this.height, Math.floor(y) + h)
    const px = this.pixels
    for (let j = y0; j < y1; j += 1) {
      for (let i = (j * this.width + x0) * 4, end = (j * this.width + x1) * 4; i < end; i += 4) {
        for (let k = 0; k < 3; k += 1) {
          const c = px[i + k] ?? 0
          px[i + k] = c + ((color[k] ?? 0) - c) * a
        }
        px[i + 3] = 255
      }
    }
  }

  // Multiplies every pixel's colour by `factor` (0..1): dims the whole screen.
  dim(factor: number): void {
    for (let i = 0; i < this.pixels.length; i += 4) {
      this.pixels[i] = (this.pixels[i] ?? 0) * factor
      this.pixels[i + 1] = (this.pixels[i + 1] ?? 0) * factor
      this.pixels[i + 2] = (this.pixels[i + 2] ?? 0) * factor
    }
  }

  // Copies another framebuffer of the same size over this one.
  copyFrom(other: Framebuffer): void {
    if (other.width !== this.width || other.height !== this.height) {
      throw new Error('copyFrom needs framebuffers of the same size')
    }
    this.pixels.set(other.pixels)
  }

  // A one-pixel line from (x0, y0) to (x1, y1), ends included (Bresenham).
  line(x0: number, y0: number, x1: number, y1: number, color: Rgb): void {
    let x = Math.round(x0)
    let y = Math.round(y0)
    const xe = Math.round(x1)
    const ye = Math.round(y1)
    const dx = Math.abs(xe - x)
    const dy = -Math.abs(ye - y)
    const sx = x < xe ? 1 : -1
    const sy = y < ye ? 1 : -1
    let err = dx + dy
    for (;;) {
      this.set(x, y, color)
      if (x === xe && y === ye) {
        return
      }
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        x += sx
      }
      if (e2 <= dx) {
        err += dx
        y += sy
      }
    }
  }

  // Fills a polygon by scanlines (even-odd rule). `paint` gives each covered pixel its colour.
  polygon(points: readonly Point[], paint: (x: number, y: number) => Rgb): void {
    if (points.length < 3) {
      return
    }
    let minY = Infinity
    let maxY = -Infinity
    for (const [, py] of points) {
      minY = Math.min(minY, py)
      maxY = Math.max(maxY, py)
    }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y += 1) {
      const xs: number[] = []
      for (let i = 0; i < points.length; i += 1) {
        const [ax, ay] = points[i] ?? [0, 0]
        const [bx, by] = points[(i + 1) % points.length] ?? [0, 0]
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay))
        }
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k] ?? 0); x < Math.round(xs[k + 1] ?? 0); x += 1) {
          this.set(x, y, paint(x, y))
        }
      }
    }
  }

  // Fills the pixels whose centres lie inside the ellipse. `paint` gets the pixel and its position
  // inside the ellipse (u, v in -1..1).
  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    paint: (x: number, y: number, u: number, v: number) => Rgb,
  ): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const u = (x + 0.5 - cx) / rx
        const v = (y + 0.5 - cy) / ry
        if (u * u + v * v <= 1) {
          this.set(x, y, paint(x, y, u, v))
        }
      }
    }
  }

  // Draws `sprite` turned by `angle` radians (clockwise on screen) about its centre, with that centre
  // at (cx, cy). Transparent sprite pixels are skipped. `onPixel` sees each pixel drawn, with the
  // sprite pixel it came from, and may return a colour to draw instead.
  blitRotated(
    sprite: Framebuffer,
    cx: number,
    cy: number,
    angle: number,
    onPixel?: (x: number, y: number, sx: number, sy: number, color: Rgb) => Rgb,
  ): void {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const hw = sprite.width / 2
    const hh = sprite.height / 2
    const reach = Math.ceil(Math.hypot(hw, hh)) + 1
    const x0 = Math.max(0, Math.floor(cx - reach))
    const x1 = Math.min(this.width - 1, Math.ceil(cx + reach))
    const y0 = Math.max(0, Math.floor(cy - reach))
    const y1 = Math.min(this.height - 1, Math.ceil(cy + reach))
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x + 0.5 - cx
        const dy = y + 0.5 - cy
        const sx = Math.floor(cos * dx + sin * dy + hw)
        const sy = Math.floor(-sin * dx + cos * dy + hh)
        if (!sprite.opaque(sx, sy)) {
          continue
        }
        const color = sprite.get(sx, sy)
        this.set(x, y, onPixel ? onPixel(x, y, sx, sy, color) : color)
      }
    }
  }
}
