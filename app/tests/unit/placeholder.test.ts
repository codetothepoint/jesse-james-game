import { describe, expect, it } from 'vitest'
import { SCREEN } from '../../src/app.ts'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { createPlaceholder, MARKER } from '../../src/game/placeholder.ts'

describe('Pass 0 placeholder', () => {
  it('draws a marker at the tapped game pixel', () => {
    const fb = new Framebuffer(SCREEN.width, SCREEN.height)
    const scene = createPlaceholder()
    scene.draw(fb)
    expect(fb.get(30, 250)).not.toEqual(MARKER)
    scene.tap(30.6, 250.2)
    scene.draw(fb)
    expect(fb.get(30, 250)).toEqual(MARKER)
  })
})
