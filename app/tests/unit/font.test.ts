import { describe, expect, it } from 'vitest'
import { drawText, missingGlyphs, textWidth, wrapText } from '../../src/engine/font.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { BODY_FONT, CARD_FONT, SMALL_FONT } from '../../src/generated/fonts.ts'

// P01-W2: bitmap fonts (specs/03-art-direction.md AR-10).

const FONTS = { card: CARD_FONT, body: BODY_FONT, small: SMALL_FONT }
const PRINTABLE = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')

describe('AR-10 bitmap fonts', () => {
  for (const [name, font] of Object.entries(FONTS)) {
    it(`AR-10 ${name} has every printable ASCII glyph, each inside its line`, () => {
      expect(missingGlyphs(font, PRINTABLE)).toEqual([])
      for (const [ch, [advance, , top, width, rows]] of Object.entries(font.glyphs)) {
        expect(advance, ch).toBeGreaterThan(0)
        expect(top + rows.length, ch).toBeLessThanOrEqual(font.height)
        for (const row of rows) expect(row, ch).toBeLessThan(2 ** width)
      }
    })
  }
  it('AR-10 the card face is larger than the body face', () => {
    expect(textWidth(CARD_FONT, 'The horse')).toBeGreaterThan(textWidth(BODY_FONT, 'The horse'))
  })
})

describe('text drawing', () => {
  it('draws ink inside the measured box and centres on x', () => {
    const fb = new Framebuffer(120, 30)
    const w = textWidth(BODY_FONT, 'Hello')
    drawText(fb, BODY_FONT, 'Hello', 60, 4, [255, 255, 255], 'center')
    let minX = Infinity
    let maxX = -Infinity
    for (let y = 0; y < fb.height; y += 1) {
      for (let x = 0; x < fb.width; x += 1) {
        if (fb.opaque(x, y)) {
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
          expect(y).toBeGreaterThanOrEqual(4)
          expect(y).toBeLessThan(4 + BODY_FONT.height)
        }
      }
    }
    expect(minX).toBeGreaterThanOrEqual(Math.round(60 - w / 2) - 1)
    expect(maxX).toBeLessThan(Math.round(60 + w / 2) + 1)
  })
  it('wraps words greedily within the width', () => {
    const lines = wrapText(CARD_FONT, 'The horse does not know it is crooked.', 150)
    expect(lines.length).toBeGreaterThan(1)
    for (const line of lines) expect(textWidth(CARD_FONT, line)).toBeLessThanOrEqual(150)
    expect(lines.join(' ')).toBe('The horse does not know it is crooked.')
  })
})
