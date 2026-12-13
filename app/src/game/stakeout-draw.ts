import { drawText, wrapText } from '../engine/font.ts'
import type { Rgb } from '../engine/color.ts'
import type { Framebuffer } from '../engine/framebuffer.ts'
import { type Picture, vignette } from '../engine/image.ts'
import { MAP } from './art.ts'
import { CARD_BLACK, CARD_WHITE } from './colors.ts'
import { CARD_FONT } from './fonts.ts'
import { HEIGHT, WIDTH } from './screen.ts'
import { OBJECTIVE_TIME, type Stakeout, TILE } from './stakeout.ts'
import { OBJECTIVE_CARD } from './text.ts'
import { cardLight, drawPopupCard } from './title-card.ts'

// specs/03-art-direction.md AR-30, AR-31: the stakeout's map from above in the Retro Diffusion
// art on the scene's colours (AR-30, OQ-19), with Bob, Frank, the thought bubble and the objective
// card.

// Which of the ground's looks a square takes: fixed per square, so the ground never changes.
function lookAt(col: number, row: number): number {
  let n = (col * 374761393 + row * 668265263) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) % MAP.ground.length
}

// The flat layer: the ground, the edge and the twigs, which Bob walks over.
function drawFloor(fb: Framebuffer, col: number, row: number, game: Stakeout): void {
  const x = game.map.left + col * TILE
  const y = game.map.top + row * TILE
  const cell = game.map.cellAt(col, row)
  if (cell === 'edge') {
    MAP.edge.drawAt(fb, x, y)
    return
  }
  MAP.ground[lookAt(col, row)]?.drawAt(fb, x, y)
  if (cell === 'twig') (game.twigWhole({ col, row }) ? MAP.twig : MAP.twigBroken).drawAt(fb, x, y)
}

// The standing layer: rocks, bushes and trees. A tree is two squares tall, its foot in its own
// square and its crown over the square above.
function drawStanding(fb: Framebuffer, col: number, row: number, game: Stakeout): void {
  const x = game.map.left + col * TILE
  const y = game.map.top + row * TILE
  switch (game.map.cellAt(col, row)) {
    case 'rock':
      MAP.rock.drawAt(fb, x, y)
      return
    case 'bush':
      MAP.bush.drawAt(fb, x, y)
      return
    case 'tree':
      MAP.tree.drawAt(fb, x, y + TILE - MAP.tree.height)
      return
    default:
      return
  }
}

// A figure standing in the square whose top-left is (x, y): centred, feet on the square's bottom.
function figureTop(picture: Picture, y: number): number {
  return y + TILE - picture.height
}
function drawFigure(fb: Framebuffer, picture: Picture, x: number, y: number): void {
  picture.drawAt(fb, x + Math.floor((TILE - picture.width) / 2), figureTop(picture, y))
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

// AR-31: the thought bubble over Bob's head, or under his feet when there is no room above.
export const BUBBLE_WIDTH = 120
export const BUBBLE_GAP = 12 // px between the bubble and Bob: 4 px, and 8 for the three circles
const bubbleLines = new Map<string, readonly string[]>()
function bubbleLinesOf(phrase: string): readonly string[] {
  let lines = bubbleLines.get(phrase)
  if (!lines) {
    lines = wrapText(CARD_FONT, phrase, BUBBLE_WIDTH - 12)
    bubbleLines.set(phrase, lines)
  }
  return lines
}

// Where the bubble goes, for Bob's figure from `hatTop` to `feet` (the rows of his top and lowest
// pixels): its top row and whether it is above him.
export function bubblePlace(
  h: number,
  hatTop: number,
  feet: number,
): { top: number; above: boolean } {
  const top = hatTop - BUBBLE_GAP - h
  return top >= 2 ? { top, above: true } : { top: feet + 1 + BUBBLE_GAP, above: false }
}

function drawBubble(
  fb: Framebuffer,
  phrase: string,
  bobX: number,
  hatTop: number,
  feet: number,
): void {
  const lines = bubbleLinesOf(phrase)
  const w = Math.max(...lines.map((l) => Math.ceil(textWidthOf(l)))) + 12
  const h = lines.length * 14 + 6
  const { top, above } = bubblePlace(h, hatTop, feet)
  const left = Math.min(Math.max(2, bobX + 8 - Math.round(w / 2)), WIDTH - 2 - w)
  // the box: a rounded white box with a 1 px black outline
  fb.rect(left + 1, top, w - 2, h, CARD_BLACK)
  fb.rect(left, top + 1, w, h - 2, CARD_BLACK)
  fb.rect(left + 2, top + 1, w - 4, h - 2, CARD_WHITE)
  fb.rect(left + 1, top + 2, w - 2, h - 4, CARD_WHITE)
  lines.forEach((line, i) => {
    drawText(fb, CARD_FONT, line, left + w / 2, top + 4 + i * 14, CARD_BLACK, 'center')
  })
  // three small circles from the bubble toward Bob, largest at the bubble
  const sx = bobX + 8
  const edge = above ? top + h : top - 1 // the bubble's row next to Bob
  const toward = above ? 1 : -1
  disc(fb, sx + 2, edge + toward * 3, 2.5, 2.5, CARD_BLACK)
  disc(fb, sx + 2, edge + toward * 3, 1.5, 1.5, CARD_WHITE)
  disc(fb, sx + 1, edge + toward * 7, 1.5, 1.5, CARD_BLACK)
  fb.set(sx + 1, edge + toward * 7, CARD_WHITE)
  fb.set(sx, edge + toward * 9, CARD_BLACK)
}

const textWidthOf = (line: string): number =>
  [...line].reduce((w, ch) => w + (CARD_FONT.glyphs[ch]?.[0] ?? 0), 0)

export const OBJECTIVE_W = 240 // AR-31
export const OBJECTIVE_H = 100

export function drawStakeoutPlay(fb: Framebuffer, game: Stakeout): void {
  fb.rect(0, 0, WIDTH, HEIGHT, CARD_BLACK)
  const { map } = game
  for (let row = 0; row < map.rows; row += 1) {
    for (let col = 0; col < map.cols; col += 1) drawFloor(fb, col, row, game)
  }
  // Row by row, top to bottom, so what is nearer the bottom of the screen stands in front. Each
  // figure is drawn after the row its feet are in.
  const bob = game.bobAt()
  const bobPicture = MAP.bob[game.facing]
  const bobRow = Math.floor((bob.y + TILE - 1 - map.top) / TILE)
  for (let row = 0; row < map.rows; row += 1) {
    for (let col = 0; col < map.cols; col += 1) drawStanding(fb, col, row, game)
    if (row === map.frank.row) {
      const x = map.left + map.frank.col * TILE + game.frankOffset
      drawFigure(fb, MAP.frank, x, map.top + map.frank.row * TILE)
    }
    if (row === bobRow) drawFigure(fb, bobPicture, bob.x, bob.y)
  }
  vignette(fb)
  if (game.bubble) {
    const hatTop = figureTop(bobPicture, bob.y)
    drawBubble(fb, game.bubble.phrase, bob.x, hatTop, hatTop + bobPicture.height - 1)
  }
  if (game.objective)
    drawPopupCard(
      fb,
      OBJECTIVE_CARD,
      OBJECTIVE_W,
      OBJECTIVE_H,
      cardLight(game.since, OBJECTIVE_TIME),
    )
}
