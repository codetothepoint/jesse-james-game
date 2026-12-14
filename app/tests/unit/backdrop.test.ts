import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { MENU_SCENE } from '../../src/game/art.ts'
import { BLACK } from '../../src/game/colors.ts'
import { Game } from '../../src/game/flow.ts'
import { INTRO } from '../../src/game/levels.ts'
import {
  drawMenu,
  drawMenuBackdrop,
  MENU_BUTTONS,
  MENU_SCENE_AT,
  menuShift,
} from '../../src/game/menu.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import { GUARD } from '../../src/game/shots.ts'

// A-02, AR-32: round the screen, the main menu's scene goes on, lined up pixel for pixel.
describe('A-02 AR-32 the menu scene round the screen', () => {
  it('AR-32: the widened scene holds the 320 x 180 scene at (96, 48) and sits 16 px down', () => {
    expect([MENU_SCENE.left, MENU_SCENE.top, MENU_SCENE.width, MENU_SCENE.height]).toEqual([
      -96, -48, 512, 256,
    ])
    expect(MENU_SCENE_AT).toEqual({ x: 0, y: 16 })
  })

  it('A-02: the backdrop matches the menu screen where they meet, and goes on past its edges', () => {
    // A wide housing as on the folded Fold: 40 game pixels each side.
    const frameX = 40
    const frameY = 0
    const back = new Framebuffer(WIDTH + 2 * frameX, HEIGHT)
    drawMenuBackdrop(back, frameX, frameY)
    const menu = new Framebuffer(WIDTH, HEIGHT)
    drawMenu(menu, true)
    // Right corner of the screen, under no word or steam: the same pixels.
    for (let y = 150; y < HEIGHT; y += 3)
      for (let x = 260; x < WIDTH; x += 3)
        expect(back.get(frameX + x, frameY + y)).toEqual(menu.get(x, y))
    // Past both sides: the scene's own pixels, not black housing.
    for (const x of [0, 20, frameX - 1, frameX + WIDTH, back.width - 1])
      for (const y of [40, 100, 170])
        expect(back.get(x, y)).toEqual(
          MENU_SCENE.at(
            x - frameX - MENU_SCENE_AT.x - MENU_SCENE.left,
            y - frameY - MENU_SCENE_AT.y - MENU_SCENE.top,
          ),
        )
  })

  it("A-02: past the wide scene's own edges the housing is black", () => {
    const frameX = 120 // wider than the 96 px the scene adds each side
    const back = new Framebuffer(WIDTH + 2 * frameX, HEIGHT)
    drawMenuBackdrop(back, frameX, 0)
    expect(back.get(0, 90)).toEqual(BLACK)
    expect(back.get(back.width - 1, 90)).toEqual(BLACK)
  })

  it('A-02 F13-R1 F13-R2: on a wide phone the menu sits left, its scene and title move right by half the housing', () => {
    expect(menuShift(0)).toBe(0)
    expect(menuShift(74.6)).toBe(37)
    expect(menuShift(500)).toBe(96) // no further than the wide scene reaches
    // The screen against the left edge, 74 px of housing on the right: the screen's own pixels and
    // the backdrop's agree everywhere they meet, and the picture is centred in the window.
    const shift = menuShift(74)
    const back = new Framebuffer(WIDTH + 74, HEIGHT)
    drawMenuBackdrop(back, 0, 0, shift)
    const menu = new Framebuffer(WIDTH, HEIGHT)
    drawMenu(menu, true, false, 0, shift)
    for (let y = 150; y < HEIGHT; y += 3)
      for (let x = 260; x < WIDTH; x += 3) expect(back.get(x, y)).toEqual(menu.get(x, y))
    expect(back.get(WIDTH + 37 + 20, 100)).toEqual(
      MENU_SCENE.at(WIDTH + 37 + 20 - shift - MENU_SCENE.left, 100 - 16 - MENU_SCENE.top),
    )
    // The words stay where they were: the menu with no shift has the same START NEW GAME.
    const plain = new Framebuffer(WIDTH, HEIGHT)
    drawMenu(plain, true, false, 0, 0)
    const b = MENU_BUTTONS.start
    for (let y = b.y; y < b.y + b.h; y += 1)
      for (let x = b.x; x < b.x + b.w; x += 1)
        if (plain.get(x, y).join() === '255,255,255')
          expect(menu.get(x, y).join(), `${String(x)}, ${String(y)}`).toBe('255,255,255')
    // The menu asks to sit left; other screens centred.
    const game = new Game(seeded(2))
    expect(game.frameAlign()).toBe('center')
    for (let i = 0; i < INTRO.length; i += 1) {
      game.update(GUARD)
      game.tap(1, 1)
    }
    expect(game.frameAlign()).toBe('left')
  })

  it('A-02: only the main menu has a backdrop', () => {
    const game = new Game(seeded(1))
    expect(game.backdrop()).toBeNull()
    for (let i = 0; i < INTRO.length; i += 1) {
      game.update(GUARD)
      game.tap(1, 1)
    }
    expect(game.screen).toBe('menu')
    expect(game.backdrop()).toBe('menu')
  })
})
