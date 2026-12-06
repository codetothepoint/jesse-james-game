import { describe, expect, it } from 'vitest'
import { drawText, missingGlyphs, textWidth, wrapText } from '../../src/engine/font.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { FONT } from '../../src/game/fonts.ts'

// P02-W1: the one stock face, VT323 at 20 px, 1-bit (specs/03-art-direction.md AR-13).

const PRINTABLE = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')

describe('AR-13 the stock font', () => {
  it('AR-13 has every printable ASCII glyph, each inside its 20 px line', () => {
    expect(FONT.height).toBe(20)
    expect(missingGlyphs(FONT, PRINTABLE)).toEqual([])
    for (const [ch, [advance, , top, width, rows]] of Object.entries(FONT.glyphs)) {
      expect(advance, ch).toBeGreaterThan(0)
      expect(top + rows.length, ch).toBeLessThanOrEqual(FONT.height)
      for (const row of rows) expect(row, ch).toBeLessThan(2 ** width)
    }
  })
  it('AR-13 every character is 8 px wide', () => {
    for (const ch of PRINTABLE) expect(textWidth(FONT, ch), ch).toBe(8)
    expect(textWidth(FONT, 'START')).toBe(40)
  })
})

describe('text drawing', () => {
  it('draws ink inside the measured box and centres on x', () => {
    const fb = new Framebuffer(120, 30)
    const w = textWidth(FONT, 'Hello')
    drawText(fb, FONT, 'Hello', 60, 4, [255, 255, 255], 'center')
    let minX = Infinity
    let maxX = -Infinity
    for (let y = 0; y < fb.height; y += 1) {
      for (let x = 0; x < fb.width; x += 1) {
        if (fb.opaque(x, y)) {
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
          expect(y).toBeGreaterThanOrEqual(4)
          expect(y).toBeLessThan(4 + FONT.height)
        }
      }
    }
    expect(minX).toBeGreaterThanOrEqual(Math.round(60 - w / 2) - 1)
    expect(maxX).toBeLessThan(Math.round(60 + w / 2) + 1)
  })
  it('wraps words greedily within the width', () => {
    const lines = wrapText(FONT, 'The horse does not know it is crooked.', 150)
    expect(lines.length).toBeGreaterThan(1)
    for (const line of lines) expect(textWidth(FONT, line)).toBeLessThanOrEqual(150)
    expect(lines.join(' ')).toBe('The horse does not know it is crooked.')
  })
})
