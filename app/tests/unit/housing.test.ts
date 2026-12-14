import { describe, expect, it } from 'vitest'
import { Framebuffer } from '../../src/engine/framebuffer.ts'
import { vignette } from '../../src/engine/image.ts'
import { seeded } from '../../src/engine/random.ts'
import { MAP } from '../../src/game/art.ts'
import { CARD_BLACK } from '../../src/game/colors.ts'
import { Game } from '../../src/game/flow.ts'
import { drawExtended, extendedFrom, frameKey } from '../../src/game/housing.ts'
import { INTRO } from '../../src/game/levels.ts'
import type { MenuButton } from '../../src/game/menu.ts'
import { drawMenuButton, MENU_BUTTON, MENU_BUTTONS } from '../../src/game/menu.ts'
import { HEIGHT, WIDTH } from '../../src/game/screen.ts'
import { GUARD } from '../../src/game/shots.ts'
import { TILE } from '../../src/game/stakeout.ts'
import {
  drawStakeoutScene,
  drawStakeoutShot,
  shotVignette,
} from '../../src/game/stakeout-scenes.ts'

// A-02: the housing round the screen goes on with every screen's picture, so a phone wider than
// 16:9 (the owner's Pixel 10 Pro Fold folded) is filled edge to edge.

const HOUSING = 74 // the folded Fold held sideways: 2364 x 1080, so 394 game pixels wide
const SIDE = HOUSING / 2

const press = (game: Game, button: MenuButton): void => {
  const b = MENU_BUTTONS[button]
  game.tap(b.x + b.w / 2, b.y + b.h / 2)
}
function toMenu(game: Game): void {
  for (let i = 0; i < INTRO.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
  game.update(GUARD)
}
function skipRun(game: Game): void {
  for (let i = game.run.index; i < game.run.shots.length; i += 1) {
    game.update(GUARD)
    game.tap(1, 1)
  }
}
// The screen and its housing as the phone shows them: the backdrop with the screen over it.
function window(game: Game): { screen: Framebuffer; back: Framebuffer } {
  const screen = new Framebuffer(WIDTH, HEIGHT)
  game.draw(screen)
  const back = new Framebuffer(WIDTH + HOUSING, HEIGHT)
  game.drawBackdrop(back, SIDE, 0)
  return { screen, back }
}
const same = (a: readonly number[], b: readonly number[]): boolean => a.join() === b.join()

describe('A-02 the housing goes on with every screen', () => {
  it('A-02: a housing pixel takes its colour from the edge, or from as far inside as it is outside', () => {
    expect([-3, -1, 0, 5, 9, 10, 12].map((p) => extendedFrom(p, 10, 'edges'))).toEqual([
      0, 0, 0, 5, 9, 9, 9,
    ])
    expect([-3, -1, 0, 5, 9, 10, 12].map((p) => extendedFrom(p, 10, 'mirror'))).toEqual([
      2, 0, 0, 5, 9, 9, 7,
    ])
    expect(extendedFrom(-50, 10, 'mirror')).toBe(9) // past a whole width: held at the far edge
  })

  it('A-02: drawExtended copies the screen and carries it out round it', () => {
    const screen = new Framebuffer(WIDTH, HEIGHT)
    for (let x = 0; x < WIDTH; x += 1) screen.set(x, 7, [x % 256, 0, 0])
    const out = new Framebuffer(WIDTH + 20, HEIGHT + 4)
    drawExtended(out, screen, 10, 2, 'edges')
    expect(out.get(15, 9)).toEqual(screen.get(5, 7))
    expect(out.get(0, 9)).toEqual(screen.get(0, 7))
    expect(out.get(WIDTH + 19, 9)).toEqual(screen.get(WIDTH - 1, 7))
    expect(out.get(0, 0)).toEqual(screen.get(0, 0))
    drawExtended(out, screen, 10, 2, 'mirror')
    expect(out.get(9, 9)).toEqual(screen.get(0, 7))
    expect(out.get(0, 9)).toEqual(screen.get(9, 7))
    expect(out.get(WIDTH + 10, 9)).toEqual(screen.get(WIDTH - 1, 7))
    expect(out.get(WIDTH + 19, 9)).toEqual(screen.get(WIDTH - 10, 7))
  })

  it('A-02: every screen has a picture for its housing', () => {
    const game = new Game(seeded(1))
    expect(game.backdrop()).toBe('edges') // the intro's shots
    toMenu(game)
    expect(game.backdrop()).toBe('menu')
    press(game, 'start')
    expect(game.run.kind).toBe('stakeout')
    expect(game.backdrop()).toBe('scene') // the stakeout's intro shot
    game.update(GUARD)
    game.tap(1, 1)
    expect(game.backdrop()).toBe('edges') // Bob's card
    skipRun(game)
    expect(game.screen).toBe('stakeout')
    expect(game.backdrop()).toBe('map')
  })

  it("A-02: on a card the housing carries the card's edges out, not the MENU chevron", () => {
    const game = new Game(seeded(1))
    game.setHousing(HOUSING)
    toMenu(game)
    press(game, 'start')
    game.update(GUARD)
    game.tap(1, 1) // to Bob's card
    game.update(2)
    const { screen, back } = window(game)
    const plain = new Framebuffer(WIDTH, HEIGHT)
    game.run.draw(plain)
    for (const y of [0, 40, MENU_BUTTON.y + 4, 120, HEIGHT - 1]) {
      expect(back.get(0, y)).toEqual(plain.get(0, y))
      expect(back.get(SIDE - 1, y)).toEqual(plain.get(0, y))
      expect(back.get(WIDTH + HOUSING - 1, y)).toEqual(plain.get(WIDTH - 1, y))
    }
    expect(same(screen.get(0, 0), plain.get(0, 0))).toBe(true)
  })

  it('A-02: the housing is redrawn only when the picture it goes on with changes', () => {
    const game = new Game(seeded(1))
    toMenu(game)
    press(game, 'start')
    game.update(GUARD)
    game.tap(1, 1) // to Bob's card
    game.update(3) // its fade-in is over
    window(game)
    const held = game.backdropStep()
    game.update(0.1)
    window(game)
    expect(game.backdropStep()).toBe(held)
    skipRun(game) // through the cards into play: the field, which never moves
    window(game)
    const field = game.backdropStep()
    game.update(1)
    window(game)
    expect(game.backdropStep()).toBe(field)
  })

  it('A-02: frameKey tells two pictures apart and gives one picture one key', () => {
    const a = new Framebuffer(WIDTH, HEIGHT)
    const b = new Framebuffer(WIDTH, HEIGHT)
    expect(frameKey(a)).toBe(frameKey(b))
    b.set(200, 100, [1, 0, 0])
    expect(frameKey(a)).not.toBe(frameKey(b))
  })
})

describe('A-02 AR-20 AR-28 the stakeout shots round the screen', () => {
  it('AR-20: with housing, the shot is the middle of one vignette over the whole width', () => {
    const shot = new Framebuffer(WIDTH, HEIGHT)
    drawStakeoutShot(shot, 'creep', 1, SIDE)
    const wide = new Framebuffer(WIDTH + HOUSING, HEIGHT)
    const scene = new Framebuffer(WIDTH, HEIGHT)
    drawStakeoutScene(scene, 'creep', 1)
    drawExtended(wide, scene, SIDE, 0, 'mirror')
    vignette(wide)
    for (let y = 0; y < HEIGHT; y += 3)
      for (let x = 0; x < WIDTH; x += 1) expect(shot.get(x, y)).toEqual(wide.get(x + SIDE, y))
    // With no housing it is the vignette on the screen alone, as before.
    const alone = new Framebuffer(WIDTH, HEIGHT)
    drawStakeoutShot(alone, 'creep', 1)
    const plain = new Framebuffer(WIDTH, HEIGHT)
    drawStakeoutScene(plain, 'creep', 1)
    vignette(plain)
    expect(frameKey(alone)).toBe(frameKey(plain))
    expect(shotVignette(0)).toEqual({ left: 0, top: 0, width: WIDTH, height: HEIGHT })
  })

  it("A-02: the housing beside a stakeout shot is the shot's scene mirrored, under the same vignette", () => {
    const game = new Game(seeded(1))
    game.setHousing(HOUSING)
    toMenu(game)
    press(game, 'start')
    game.update(1)
    const { screen, back } = window(game)
    const scene = new Framebuffer(WIDTH, HEIGHT)
    drawStakeoutScene(scene, 'creep', game.run.since)
    const wide = new Framebuffer(WIDTH + HOUSING, HEIGHT)
    drawExtended(wide, scene, SIDE, 0, 'mirror')
    vignette(wide)
    drawMenuButton(wide) // F13-R10: the chevron at the window's top-left corner, in the housing
    expect(frameKey(back)).toBe(frameKey(wide))
    // The screen and its housing meet with no line: the screen's vignette is the wide one's middle.
    for (let y = 0; y < HEIGHT; y += 5)
      for (let x = MENU_BUTTON.x + MENU_BUTTON.w; x < WIDTH; x += 7)
        expect(screen.get(x, y)).toEqual(back.get(x + SIDE, y))
  })
})

describe('A-02 AR-30 the map round the screen', () => {
  it('A-02: round the map, the ground field goes on, the rails run on and the rest is black', () => {
    const game = new Game(seeded(1))
    game.setHousing(HOUSING)
    toMenu(game)
    press(game, 'start')
    skipRun(game)
    expect(game.screen).toBe('stakeout')
    const { back } = window(game)
    const { map } = game.stakeout
    const field = MAP.field
    // Beside the map's ground rows: the field, lined up with the map.
    const groundRow = Array.from({ length: map.rows }, (_, r) => r).find(
      (r) => map.cellAt(0, r) !== 'edge',
    )
    expect(groundRow).toBeDefined()
    const y = map.top + (groundRow ?? 0) * TILE + 5
    for (const x of [-SIDE, -20, -1, WIDTH, WIDTH + SIDE - 1]) {
      const fx = Math.min(field.width - 1, Math.max(0, x - field.left))
      expect(back.get(x + SIDE, y)).toEqual(field.at(fx, y - field.top))
    }
    // The rails' row: the edge square repeated, in step with the map's own squares.
    const edgeRow = Array.from({ length: map.rows }, (_, r) => r).find(
      (r) => map.cellAt(0, r) === 'edge' && map.cellAt(map.cols - 1, r) === 'edge',
    )
    expect(edgeRow).toBeDefined()
    const ey = map.top + (edgeRow ?? 0) * TILE
    for (let j = 0; j < TILE; j += 1)
      for (const x of [-1, -TILE, WIDTH, WIDTH + TILE - 1]) {
        const ex = (((x - map.left) % TILE) + TILE) % TILE
        const color = MAP.edge.at(ex, j)
        if (color) expect(back.get(x + SIDE, ey + j)).toEqual(color)
      }
    // Above and below the map's rows, black as on the screen.
    if (map.top > 0) expect(back.get(0, 0)).toEqual(CARD_BLACK)
    const bottom = map.top + map.rows * TILE
    if (bottom < HEIGHT) expect(back.get(0, HEIGHT - 1)).toEqual(CARD_BLACK)
  })
})

// F13-R10, AR-33: on a wide phone the MENU chevron sits at the safe area's top-left corner, in the
// housing, and a tap there opens the menu.
describe('F13-R10 AR-33 the MENU chevron at the top-left corner', () => {
  const onStakeout = (housing: number): Game => {
    const game = new Game(seeded(1))
    game.setHousing(housing)
    toMenu(game)
    press(game, 'start')
    game.update(1)
    return game
  }

  it('F13-R10: the tap area moves left by half the housing; with none it stays at (4, 4)', () => {
    expect(onStakeout(0).menuButton()).toEqual(MENU_BUTTON)
    expect(onStakeout(HOUSING).menuButton()).toEqual({ ...MENU_BUTTON, x: MENU_BUTTON.x - SIDE })
  })

  it('AR-33: the chevron is drawn in the housing, not on the screen', () => {
    const game = onStakeout(HOUSING)
    const { screen, back } = window(game)
    const bare = new Framebuffer(WIDTH, HEIGHT)
    game.run.draw(bare, SIDE)
    expect(frameKey(screen)).toBe(frameKey(bare)) // nothing of it on the screen
    const chevron = new Framebuffer(40, 30)
    drawMenuButton(chevron)
    for (let y = 0; y < 30; y += 1)
      for (let x = 0; x < 40; x += 1) {
        const c = chevron.get(x, y)
        if (c.join() !== '0,0,0') expect(back.get(x, y)).toEqual(c)
      }
  })

  it('F13-R10: a tap on it in the housing opens the menu; elsewhere in the housing, nothing', () => {
    const game = onStakeout(HOUSING)
    const b = game.menuButton()
    game.tapHousing(b.x + b.w + 5, b.y + 5) // beside it
    expect(game.screen).toBe('cut')
    game.tapHousing(b.x + b.w / 2, b.y + b.h / 2)
    expect(game.screen).toBe('menu')
    expect(game.canResume).toBe(true)
  })

  it('F13-R10: where the chevron is not shown, a tap in the housing does nothing', () => {
    const game = new Game(seeded(1))
    game.setHousing(HOUSING)
    toMenu(game)
    const b = game.menuButton()
    game.tapHousing(b.x + b.w / 2, b.y + b.h / 2)
    expect(game.screen).toBe('menu')
  })
})
