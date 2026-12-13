import { drawText, wrapText } from '../engine/font.ts'
import { hex, type Rgb } from '../engine/color.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { vignette } from '../engine/image.ts'
import { CARD_BLACK, CARD_WHITE } from './colors.ts'
import { CARD_FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import { OBJECTIVE_TIME, type Stakeout, TILE } from './stakeout.ts'
import { type Direction, STEPS } from './swipe.ts'
import { OBJECTIVE_CARD } from './text.ts'
import { cardLight, drawPopupCard } from './title-card.ts'

// specs/03-art-direction.md AR-30, AR-31: the stakeout's map from above, drawn in code in colours
// taken from the stakeout scene (AR-28), with Bob, Frank, the thought bubble and the objective card.

// Colours from the scene's own palette (AR-30, OQ-19).
const C = {
  soil: hex('#251e11'),
  soilLight: hex('#372b19'),
  litter: hex('#503c28'),
  litterLight: hex('#76532f'),
  ash: hex('#312f28'),
  dropFace: hex('#5b5243'),
  dropTop: hex('#87846b'),
  drop: hex('#0c0d0b'),
  rail: hex('#171610'),
  railLight: hex('#645d45'),
  rock: hex('#514a39'),
  rockLight: hex('#87846b'),
  rockShade: hex('#312f28'),
  bush: hex('#3c381a'),
  bushLight: hex('#554b21'),
  bushShade: hex('#1f1a0f'),
  crown: hex('#403b1b'),
  crownLight: hex('#635725'),
  crownShade: hex('#171610'),
  trunk: hex('#473622'),
  twig: hex('#a07b32'),
  twigShade: hex('#5a4229'),
  hat: hex('#060706'),
  brim: hex('#1c1d1b'),
  hatBand: hex('#3e301e'),
  coat: hex('#0c0d0b'),
  coatLight: hex('#232320'),
  frankBrim: hex('#724c2f'),
  frankCrown: hex('#5a4229'),
  frankCoat: hex('#3e301e'),
  frankCoatLight: hex('#473622'),
} as const

// A fixed noise, so the ground looks the same every frame.
function noise(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function disc(fb: Framebuffer, cx: number, cy: number, rx: number, ry: number, color: Rgb): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      const dx = (x + 0.5 - cx) / rx
      const dy = (y + 0.5 - cy) / ry
      if (dx * dx + dy * dy <= 1) fb.set(x, y, color)
    }
  }
}

// A lit mound: shade, body, then a light patch toward the upper left.
function mound(
  fb: Framebuffer,
  cx: number,
  cy: number,
  r: number,
  shade: Rgb,
  body: Rgb,
  light: Rgb,
): void {
  disc(fb, cx + 1, cy + 1, r, r, shade)
  disc(fb, cx, cy, r, r, body)
  disc(fb, cx - r / 3, cy - r / 3, r / 2.2, r / 2.2, light)
}

function drawGround(fb: Framebuffer, x0: number, y0: number): void {
  for (let y = y0; y < y0 + TILE; y += 1) {
    for (let x = x0; x < x0 + TILE; x += 1) {
      const n = noise(x, y)
      const leaf = noise(Math.floor(x / 2), Math.floor(y / 2))
      let c: Rgb = n < 0.5 ? C.soil : C.soilLight
      if (leaf > 0.72) c = leaf > 0.9 ? C.litterLight : C.litter
      else if (n > 0.93) c = C.ash
      fb.set(x, y, c)
    }
  }
}

function drawEdge(fb: Framebuffer, x0: number, y0: number): void {
  // The lip of the cut, its face, and two rails far below.
  fb.rect(x0, y0, TILE, TILE, C.drop)
  for (let x = x0; x < x0 + TILE; x += 1) {
    fb.set(x, y0 + TILE - 1, C.dropTop)
    fb.set(x, y0 + TILE - 2, noise(x, y0) > 0.5 ? C.dropFace : C.dropTop)
    fb.set(x, y0 + TILE - 3, noise(x, y0 + 1) > 0.6 ? C.dropFace : C.drop)
  }
  fb.rect(x0, y0 + 3, TILE, 1, C.railLight)
  fb.rect(x0, y0 + 4, TILE, 1, C.rail)
  fb.rect(x0, y0 + 8, TILE, 1, C.railLight)
  fb.rect(x0, y0 + 9, TILE, 1, C.rail)
}

function drawTwig(fb: Framebuffer, x0: number, y0: number, broken: boolean): void {
  if (!broken) {
    for (let i = 0; i < 11; i += 1) {
      fb.set(x0 + 2 + i, y0 + 10 - Math.floor(i / 2), C.twig)
      fb.set(x0 + 2 + i, y0 + 11 - Math.floor(i / 2), C.twigShade)
    }
    fb.set(x0 + 8, y0 + 5, C.twig) // a side shoot
    fb.set(x0 + 9, y0 + 4, C.twig)
    return
  }
  for (let i = 0; i < 5; i += 1) {
    fb.set(x0 + 2 + i, y0 + 10 - Math.floor(i / 2), C.twig)
    fb.set(x0 + 9 + i, y0 + 5 + Math.floor(i / 2), C.twig)
  }
}

function drawCell(fb: Framebuffer, col: number, row: number, game: Stakeout): void {
  const x = game.map.left + col * TILE
  const y = game.map.top + row * TILE
  const cell = game.map.cellAt(col, row)
  if (cell === 'edge') {
    drawEdge(fb, x, y)
    return
  }
  drawGround(fb, x, y)
  switch (cell) {
    case 'rock':
      mound(fb, x + 8, y + 9, 5.5, C.rockShade, C.rock, C.rockLight)
      return
    case 'bush':
      mound(fb, x + 8, y + 8, 7, C.bushShade, C.bush, C.bushLight)
      disc(fb, x + 4, y + 11, 3, 3, C.bush)
      disc(fb, x + 12, y + 5, 2.5, 2.5, C.bushLight)
      return
    case 'tree':
      fb.rect(x + 7, y + 11, 3, 4, C.trunk) // its foot, below the crown
      mound(fb, x + 8, y + 7, 7.5, C.crownShade, C.crown, C.crownLight)
      return
    case 'twig':
      drawTwig(fb, x, y, !game.twigWhole({ col, row }))
      return
    default:
      return
  }
}

// Bob from above (AR-30): shoulders across his way, his top hat's brim and crown over them.
function drawBob(fb: Framebuffer, x: number, y: number, facing: Direction): void {
  const cx = x + 8
  const cy = y + 8
  const across = facing === 'up' || facing === 'down'
  disc(fb, cx, cy, across ? 6 : 3, across ? 3 : 6, C.coat)
  disc(fb, cx - 1, cy - 1, across ? 4 : 2, across ? 2 : 4, C.coatLight)
  const [fx, fy] = STEPS[facing]
  disc(fb, cx + fx, cy + fy, 4.5, 4.5, C.brim)
  disc(fb, cx + fx, cy + fy, 3, 3, C.hatBand)
  disc(fb, cx + fx, cy + fy, 2.4, 2.4, C.hat)
}

// Frank from above, crouched and facing the edge: a wide brown brim over his shoulders.
function drawFrank(fb: Framebuffer, game: Stakeout): void {
  const { map } = game
  const cx = map.left + map.frank.col * TILE + 8 + game.frankOffset
  const cy = map.top + map.frank.row * TILE + 8
  disc(fb, cx, cy + 2, 6.5, 4, C.frankCoat)
  disc(fb, cx - 2, cy + 1, 3, 2, C.frankCoatLight)
  disc(fb, cx, cy - 1, 5.5, 5, C.frankBrim)
  disc(fb, cx, cy - 1, 2.5, 3, C.frankCrown)
}

// AR-31: the thought bubble over Bob's head, kept on the screen.
export const BUBBLE_WIDTH = 120
function drawBubble(fb: Framebuffer, phrase: string, bobX: number, bobY: number): void {
  const lines = wrapText(CARD_FONT, phrase, BUBBLE_WIDTH - 12)
  const w = Math.max(...lines.map((l) => Math.ceil(textWidthOf(l)))) + 12
  const h = lines.length * 14 + 6
  const hatTop = bobY + 3
  let bottom = hatTop - 4 - 8 // room for the three falling circles
  let top = bottom - h
  if (top < 2) {
    top = 2
    bottom = top + h
  }
  const left = Math.min(Math.max(2, bobX + 8 - Math.round(w / 2)), WIDTH - 2 - w)
  // the box: a rounded white box with a 1 px black outline
  fb.rect(left + 1, top, w - 2, h, CARD_BLACK)
  fb.rect(left, top + 1, w, h - 2, CARD_BLACK)
  fb.rect(left + 2, top + 1, w - 4, h - 2, CARD_WHITE)
  fb.rect(left + 1, top + 2, w - 2, h - 4, CARD_WHITE)
  lines.forEach((line, i) => {
    drawText(fb, CARD_FONT, line, left + w / 2, top + 4 + i * 14, CARD_BLACK, 'center')
  })
  // three small circles falling toward Bob
  const sx = bobX + 8
  if (bottom < hatTop) {
    disc(fb, sx + 2, bottom + 3, 2.5, 2.5, CARD_BLACK)
    disc(fb, sx + 2, bottom + 3, 1.5, 1.5, CARD_WHITE)
    disc(fb, sx + 1, bottom + 7, 1.5, 1.5, CARD_BLACK)
    fb.set(sx + 1, bottom + 7, CARD_WHITE)
    fb.set(sx, bottom + 9, CARD_BLACK)
  }
}

const textWidthOf = (line: string): number =>
  [...line].reduce((w, ch) => w + (CARD_FONT.glyphs[ch]?.[0] ?? 0), 0)

export const OBJECTIVE_W = 240 // AR-31
export const OBJECTIVE_H = 100

export function drawStakeoutPlay(fb: Framebuffer, game: Stakeout): void {
  fb.rect(0, 0, WIDTH, HEIGHT, CARD_BLACK)
  for (let row = 0; row < game.map.rows; row += 1) {
    for (let col = 0; col < game.map.cols; col += 1) drawCell(fb, col, row, game)
  }
  drawFrank(fb, game)
  const bob = game.bobAt()
  drawBob(fb, bob.x, bob.y, game.facing)
  vignette(fb)
  if (game.bubble) drawBubble(fb, game.bubble.phrase, bob.x, bob.y)
  if (game.objective)
    drawPopupCard(
      fb,
      OBJECTIVE_CARD,
      OBJECTIVE_W,
      OBJECTIVE_H,
      cardLight(game.since, OBJECTIVE_TIME),
    )
}
