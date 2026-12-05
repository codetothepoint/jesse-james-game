// Title screen and credits.
import { mix } from "./engine.js";
import { W, H, PAL, render, makeDust } from "./scene.js";

const DUST = makeDust(5);
export function drawTitle(fb, { t = 0, blink = true }) {
  render(fb, { angle: -9 + Math.sin(t * 0.6) * 0.4, t, ford: { x: 34, y: -18, state: "aim" }, tip: null, dust: DUST });
  for (let i = 0; i < fb.w * fb.h * 3; i++) fb.d[i] *= 0.38;
  // title band
  for (let y = 186; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, PAL.ink, y < 192 ? (y - 186) / 6 : 0.88);
  const gold = PAL.gold[5], dim = PAL.cardDim;
  const L = ["The Assassination", "of Jesse James", "by the Coward", "Robert Ford"];
  L.forEach((l, i) => fb.text(l, W / 2, 194 + i * 17, i % 2 ? PAL.card : gold, "title", "center"));
  fb.text("THE VIDEO GAME", W / 2, 263, dim, "small", "center");
  if (blink) fb.text("TAP TO BEGIN", W / 2, 281, PAL.card, "plain", "center");
  fb.text("1 PLAYER", W / 2, 302, mix(PAL.ink, dim, 0.8), "small", "center");
}

export const CREDITS = [
  ["title", "Thank you for playing."],
  ["", ""],
  ["small", "PICTURE STRAIGHTENING"], ["plain", "Jesse"], ["", ""],
  ["small", "STANDING BEHIND YOU"], ["plain", "Robert Ford"], ["", ""],
  ["small", "SITTING DOWN, BRIEFLY"], ["plain", "Robert Ford"], ["", ""],
  ["small", "THE HORSE"], ["plain", "The Horse"], ["", ""],
  ["small", "THE SOFA"], ["plain", "Itself"], ["", ""],
  ["small", "NAIL"], ["plain", "One (1) Nail"], ["", ""],
  ["small", "DUST"], ["plain", "Courtesy of Missouri"], ["", ""],
  ["small", "LEVEL DESIGN"], ["plain", "Gravity"], ["", ""],
  ["", ""],
  ["title", "No pictures were harmed."],
  ["", ""], ["", ""],
  ["title", "The End"],
];
// scroll: pixels scrolled so far
export function drawCredits(fb, scroll, fade = 1) {
  fb.clear(PAL.ink);
  let y = H - scroll;
  for (const [font, txt] of CREDITS) {
    if (txt && y > -20 && y < H) {
      const col = font === "small" ? PAL.cardDim : font === "title" ? PAL.gold[5] : PAL.card;
      fb.text(txt, W / 2, Math.round(y), mix(PAL.ink, col, fade), font, "center");
    }
    y += font === "title" ? 22 : font === "small" ? 15 : 17;
  }
  return y; // bottom of the roll, for knowing when it ends
}
