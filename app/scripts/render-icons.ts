// Draws the placeholder app icons with the game's own framebuffer and writes them to public/icons/.
// Run: npm run icons. The art is drawn on a 64x64 grid and enlarged by whole numbers, so the icons
// keep hard pixel edges. Placeholder until P03 settles the icon (specs/open-questions.md OQ-17).
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APP } from '../src/app.ts'
import { hex } from '../src/engine/color.ts'
import { Framebuffer } from '../src/engine/framebuffer.ts'
import { encodePng } from './png.ts'

const GRID = 64
const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')

function drawArt(): Framebuffer {
  // AR-14: the placeholder icon in the placeholder colours, a light grey crooked frame on black.
  const fb = new Framebuffer(GRID, GRID)
  fb.clear(hex(APP.backgroundColor))
  // A crooked frame inside the maskable safe zone (the central 80% circle).
  const frame = hex('#c0c0c0')
  for (let i = 0; i < 30; i += 1) {
    const tilt = Math.round(i / 10)
    fb.set(17 + i, 22 + tilt, frame)
    fb.set(17 + i, 23 + tilt, frame)
    fb.set(17 + i, 40 + tilt, frame)
    fb.set(17 + i, 41 + tilt, frame)
  }
  for (let j = 0; j < 20; j += 1) {
    fb.set(17, 22 + j, frame)
    fb.set(18, 22 + j, frame)
    fb.set(45, 24 + j, frame)
    fb.set(46, 24 + j, frame)
  }
  return fb
}

function enlarge(art: Framebuffer, factor: number): Framebuffer {
  const out = new Framebuffer(art.width * factor, art.height * factor)
  for (let y = 0; y < out.height; y += 1) {
    for (let x = 0; x < out.width; x += 1) {
      out.set(x, y, art.get(Math.floor(x / factor), Math.floor(y / factor)))
    }
  }
  return out
}

const art = drawArt()
const icons = [
  { name: 'icon-192.png', factor: 3 },
  { name: 'icon-512.png', factor: 8 },
  { name: 'icon-maskable-512.png', factor: 8 },
  { name: 'apple-touch-icon.png', factor: 3 },
]
mkdirSync(outDir, { recursive: true })
for (const icon of icons) {
  const fb = enlarge(art, icon.factor)
  writeFileSync(resolve(outDir, icon.name), encodePng(fb.width, fb.height, fb.pixels))
  console.log(`${icon.name} ${String(fb.width)}x${String(fb.height)}`)
}
