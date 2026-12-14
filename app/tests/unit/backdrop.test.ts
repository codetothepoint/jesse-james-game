import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { seeded } from '../../src/engine/random.ts'
import { MENU_FIRE, MENU_SCENE, MENU_SMOKE } from '../../src/game/art.ts'
import { BLACK } from '../../src/game/colors.ts'
import { Game } from '../../src/game/flow.ts'
import { INTRO } from '../../src/game/levels.ts'
import {
  drawFire,
  drawMenu,
  drawMenuBackdrop,
  FIRE_PERIOD,
  FIRE_RATE,
  fireShift,
  SMOKE_PERIOD,
  smokeShift,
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

  it("A-02: the main menu's housing is its scene; the intro's goes on with the intro", () => {
    const game = new Game(seeded(1))
    expect(game.backdrop()).toBe('edges')
    for (let i = 0; i < INTRO.length; i += 1) {
      game.update(GUARD)
      game.tap(1, 1)
    }
    expect(game.screen).toBe('menu')
    expect(game.backdrop()).toBe('menu')
  })
})

// AR-32: the depot's flames and the smoke off its roof move, in steps, on the screen and round it.
describe('AR-32 the fire and smoke on the main menu', () => {
  const scene = (t: number): Framebuffer => {
    const fb = new Framebuffer(WIDTH + 80, HEIGHT)
    drawMenuBackdrop(fb, 0, 0, 0, t)
    return fb
  }
  const region = (fb: Framebuffer, x0: number, y0: number, x1: number, y1: number): string => {
    const out: string[] = []
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) out.push(fb.get(x, y).join())
    return out.join(';')
  }

  it('AR-32: the fire and smoke sit over the depot and reach past the screen on the right', () => {
    expect(MENU_FIRE.left).toBeGreaterThan(250)
    expect(MENU_FIRE.top + MENU_FIRE.height).toBeLessThanOrEqual(110)
    expect(MENU_SMOKE.top).toBe(-16) // up to the screen's top row
    expect(MENU_SMOKE.left + MENU_SMOKE.width).toBeGreaterThan(WIDTH)
  })

  it('AR-32: they move, never more than 2 px, step FIRE_RATE times a second and repeat', () => {
    const flames = (t: number): string => region(scene(t), 266, 66, 332, 124)
    const smoke = (t: number): string => region(scene(t), 276, 0, 360, 80)
    expect(flames(1 / FIRE_RATE)).not.toBe(flames(0))
    expect(smoke(1)).not.toBe(smoke(0))
    // Within one step nothing changes; a whole period later it is the same picture.
    expect(flames(0.3 + 0.2 / FIRE_RATE)).toBe(flames(0.3))
    expect(flames(0.25 + SMOKE_PERIOD)).toBe(flames(0.25))
    expect(smoke(1.5 + SMOKE_PERIOD)).toBe(smoke(1.5))
    for (let x = 266; x < 332; x += 3)
      for (let y = 50; y < 108; y += 3)
        expect(fireShift(x, y, 0.375 + FIRE_PERIOD)).toEqual(fireShift(x, y, 0.375))
    for (let t = 0; t < SMOKE_PERIOD; t += 1 / FIRE_RATE)
      for (let x = 260; x < 360; x += 5)
        for (let y = -16; y < 110; y += 5)
          for (const [dx, dy] of [fireShift(x, y, t), smokeShift(x, y, t)]) {
            expect(Math.abs(dx)).toBeLessThanOrEqual(2)
            expect(Math.abs(dy)).toBeLessThanOrEqual(2)
          }
    // The rest of the scene does not move: Jesse, the train, the ground.
    const still = (t: number): string => region(scene(t), 0, 100, 250, HEIGHT)
    expect(still(0.6)).toBe(still(0))
  })

  it('AR-32: drawFire alone changes only the fire and smoke', () => {
    const fb = new Framebuffer(WIDTH, HEIGHT)
    MENU_SCENE.draw(fb, 0, 16)
    const before = region(fb, 0, 0, 260, HEIGHT)
    drawFire(fb, 0.75, 0, 16)
    expect(region(fb, 0, 0, 260, HEIGHT)).toBe(before)
  })

  it('A-02 AR-32: the housing is redrawn a step at a time while the menu shows, and the screen agrees', () => {
    const game = new Game(seeded(1))
    expect(game.backdropStep()).toBe(0)
    for (let i = 0; i < INTRO.length; i += 1) {
      game.update(GUARD)
      game.tap(1, 1)
    }
    expect(game.screen).toBe('menu')
    const first = game.backdropStep()
    game.update(1 / FIRE_RATE)
    expect(game.backdropStep()).toBe(first + 1)
    // At a step's start the housing's fire and the screen's fire are the same picture.
    const t = game.backdropStep() / FIRE_RATE
    const back = new Framebuffer(WIDTH + 80, HEIGHT)
    drawMenuBackdrop(back, 0, 0, 0, t)
    const menu = new Framebuffer(WIDTH, HEIGHT)
    drawMenu(menu, true, false, t, 0)
    expect(region(back, 266, 70, WIDTH, 124)).toBe(region(menu, 266, 70, WIDTH, 124))
  })
})
