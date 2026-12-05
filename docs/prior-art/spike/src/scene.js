// The parlor wall, the horse picture, the glass, the reflection, the hand.
// Everything here is procedural pixel art drawn into the FB in engine.js.
import { FB, hex, mix, bayer, rng } from "./engine.js";

export const W = 180, H = 320;

const ramp = (...h) => h.map(hex);
export const PAL = {
  wall: ramp("#16110d", "#2c2119", "#45331f", "#64492c", "#86653d", "#ab8752", "#d2b072"),
  motif: ramp("#1d1510", "#382819", "#563d24", "#7a5733", "#9f7745", "#c79c5d", "#ebc985"),
  wood: ramp("#0d0806", "#1f120b", "#361f12", "#53311b", "#744626", "#985f33", "#bd7d45"),
  gold: ramp("#24160a", "#4c3112", "#7a5219", "#a77925", "#d0a43c", "#f0d070", "#fff3b8"),
  bay: ramp("#120a06", "#2a160b", "#472613", "#68391c", "#8a5028", "#ad6c38"),
  sky: ramp("#3d3a33", "#5c574a", "#7e7660", "#a59977", "#c9b98e", "#e3d3a2"),
  hill: ramp("#1a1d14", "#2b3020", "#41462c", "#5a5d39", "#757447"),
  field: ramp("#2e2513", "#4b3c1c", "#6b5627", "#8c7234", "#ad8f45"),
  skin: ramp("#4a2a1c", "#8a5638", "#b97d58", "#dca47a", "#f2c9a0"),
  shirt: ramp("#3a3730", "#5f5a4e", "#868070", "#aca592", "#d2cbb5", "#efe9d3"),
  ink: hex("#0c0907"),
  card: hex("#e8dcc0"),
  cardDim: hex("#8c7d62"),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
// Pick a shade from a ramp at light level L (0..1), dithered between neighbours.
export function shade(r, L, x, y) {
  const f = clamp(L) * (r.length - 1), i = Math.floor(f), t = f - i;
  return t > bayer(x, y) ? r[Math.min(i + 1, r.length - 1)] : r[i];
}

// Window light from the upper left, falling across the wall as a soft diagonal shaft.
export function lightAt(x, y) {
  const d = x - 0.42 * y - 6; // distance from the shaft's centre line
  const shaft = smooth(78, 30, Math.abs(d - 10)) * (1 - smooth(140, 300, y) * 0.55);
  return 0.24 + 0.5 * shaft + 0.06 * (1 - y / H);
}

// ---------- wall ----------
const FLEUR = [
  "...#...",
  "..###..",
  ".#.#.#.",
  "#..#..#",
  ".#.#.#.",
  "...#...",
  "..#.#..",
];
function drawWall(fb) {
  const RAIL = 252;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let L = lightAt(x, y);
      let r = PAL.wall;
      if (y < 9) { r = PAL.wood; L = L * 0.8 + (y === 7 ? 0.25 : 0) - (y === 8 ? 0.2 : 0); } // crown molding
      else if (y >= RAIL) {
        r = PAL.wood;
        if (y < RAIL + 5) L = L + (y === RAIL ? 0.35 : y === RAIL + 4 ? -0.15 : 0.12); // chair rail
        else {
          const px = (x + 3) % 44, py = y - RAIL - 12;
          const inPanel = px > 5 && px < 40 && py > 0 && py < 60;
          if (inPanel) L += px === 6 || py === 1 ? -0.12 : px === 39 || py === 59 ? 0.12 : 0.04;
          L *= 0.85;
        }
      } else {
        // stripe pair every 24 px, staggered fleur motifs between
        const sx = (x + 4) % 24;
        if (sx === 0 || sx === 3) r = PAL.motif;
        const col = Math.floor((x + 4) / 24), my = (y + (col % 2) * 14) % 28, mx = sx - 9;
        if (mx >= 0 && mx < 7 && my >= 4 && my < 11 && FLEUR[my - 4][mx] === "#") { r = PAL.motif; L += 0.05; }
        // age: faint blotches
        L += 0.03 * Math.sin(x * 0.11 + y * 0.07) * Math.sin(y * 0.05);
      }
      fb.px(x, y, shade(r, L, x, y));
    }
}

// ---------- the picture (frame + canvas), drawn upright into its own buffer ----------
export const PIC = { w: 126, h: 98, frame: 10 };
function drawHorsePainting() {
  const { w, h, frame: F } = PIC;
  const pb = new FB(w, h);
  const cw = w - 2 * F, ch = h - 2 * F;
  // gilt frame with a rounded molding profile, lit from the upper left
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const e = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (e >= F) continue;
      const side = Math.min(x, w - 1 - x) < Math.min(y, h - 1 - y) ? (x < w / 2 ? "L" : "R") : (y < h / 2 ? "T" : "B");
      const lit = side === "L" || side === "T" ? 1 : -1;
      const prof = Math.sin(((e + 0.5) / F) * Math.PI); // bulge
      let L = 0.35 + 0.35 * prof * (lit > 0 ? 1 : 0.45) + (lit > 0 ? 0.08 : -0.12);
      if (e === 0) L = 0.1;
      if (e === F - 1) L = lit > 0 ? 0.15 : 0.55; // inner lip
      if (e === 3 && (x + y) % 3 === 0) L += 0.18; // beaded ornament
      pb.px(x, y, shade(PAL.gold, L, x, y));
    }
  // canvas
  const P = (x, y, c) => pb.px(x + F, y + F, c);
  const hor = 44;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      let c;
      const hillY = 36 + 5 * Math.sin(x * 0.07 + 1.2) + 3 * Math.sin(x * 0.19);
      if (y < hillY) c = shade(PAL.sky, 0.35 + 0.6 * (y / hor) + 0.1 * Math.sin(x * 0.05 + y * 0.2) * 0.5, x, y);
      else if (y < hor + 2) c = shade(PAL.hill, 0.25 + 0.4 * ((y - hillY) / 10) * 0.5 + 0.1 * Math.sin(x * 0.3), x, y);
      else c = shade(PAL.field, 0.55 - 0.35 * ((y - hor) / (ch - hor)) + 0.08 * Math.sin(x * 0.4 + y * 0.9), x, y);
      P(x, y, c);
    }
  // a lone tree, left
  const tr = rng(7);
  for (let i = 0; i < 160; i++) {
    const a = tr() * Math.PI * 2, r = Math.sqrt(tr()) * 11;
    const x = 11 + Math.cos(a) * r * 0.9, y = 24 + Math.sin(a) * r * 0.85;
    const L = 0.15 + 0.35 * clamp((24 - y + (11 - x) * 0.4) / 18 + 0.5) * tr();
    P(Math.round(x), Math.round(y), shade(PAL.hill, L, Math.round(x), Math.round(y)));
  }
  for (let y = 30; y < 47; y++) { P(10, y, PAL.wood[1]); P(11, y, PAL.wood[2]); }
  // the horse, in profile facing left (dark bay, black points, white blaze)
  const hb = new FB(cw, ch); hb.alpha = new Uint8Array(cw * ch);
  const H2 = (x, y, L) => { if (x >= 0 && y >= 0 && x < cw && y < ch) { hb.px(x, y, shade(PAL.bay, L, x, y)); hb.alpha[y * cw + x] = 1; } };
  const blob = (cx, cy, rx, ry, base) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) H2(x, y, base + 0.35 * (-v * 0.8 - u * 0.25));
      }
  };
  const polyH = (pts, base) => {
    const tmp = new FB(cw, ch);
    let minY = 1e9, maxY = -1e9;
    pts.forEach(([, y]) => { minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    tmp.poly(pts, (x, y) => { H2(x, y, base + 0.3 * (1 - (y - minY) / (maxY - minY + 1)) - 0.12); return [0, 0, 0]; });
  };
  const leg = (pts, r) => pts.slice(0, -1).forEach(([x0, y0], i) => {
    const [x1, y1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n;
      for (let dx = -r; dx <= r; dx++) H2(Math.round(x + dx), Math.round(y), 0.12 + (dx < 0 ? 0.12 : 0));
    }
  });
  // far legs first (darker)
  leg([[47, 50], [46, 60], [47, 67]], 1);
  leg([[75, 49], [79, 57], [77, 67]], 1);
  // tail
  for (let k = 0; k < 24; k++) { const y = 39 + k, x = 81 + Math.sin(k * 0.18) * 3 + k * 0.12; H2(Math.round(x), y, 0.05); H2(Math.round(x) + 1, y, 0.12); if (k > 6) H2(Math.round(x) - 1, y, 0.08); }
  blob(62, 44, 19, 9, 0.55); // barrel
  blob(77, 43, 8, 8.5, 0.6); // haunch
  blob(45, 43, 8, 9, 0.6); // chest/shoulder
  polyH([[38, 38], [44, 35], [49, 39], [46, 46], [40, 47]], 0.55); // base of neck
  polyH([[30, 22], [36, 20], [44, 34], [49, 39], [38, 44], [33, 34]], 0.55); // neck
  polyH([[29, 20], [31, 15], [33, 19], [36, 21], [33, 28], [25, 36], [21, 36], [20, 33], [26, 25]], 0.6); // head
  // mane, eye, blaze, nostril
  for (let k = 0; k < 18; k++) { const x = 32 + k * 0.62, y = 20 + k * 0.85; H2(Math.round(x), Math.round(y), 0.02); H2(Math.round(x) + 1, Math.round(y), 0.08); }
  H2(28, 24, 0.0);
  [[27, 25], [26, 27], [25, 29], [24, 31], [23, 33]].forEach(([x, y]) => { hb.px(x, y, PAL.shirt[4]); hb.alpha[y * cw + x] = 1; });
  H2(21, 34, 0.0);
  // near legs (black points below the knee) and hooves
  leg([[42, 49], [41, 59], [40, 67]], 1);
  leg([[71, 49], [74, 58], [71, 67]], 1);
  [[40, 68], [47, 68], [71, 68], [77, 68]].forEach(([x, y]) => { for (let d = -1; d <= 1; d++) { H2(x + d, y, 0.0); } });
  // cast shadow on the field
  for (let x = 36; x < 86; x++) for (let y = 67; y < 70; y++) { const t = clamp(1 - Math.abs(x - 60) / 26); if (t > bayer(x, y) * 1.3) P(x, y, PAL.field[0]); }
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (hb.alpha[y * cw + x]) P(x, y, hb.get(x, y));
  // old varnish: slight warm darkening toward the edges
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const v = Math.hypot((x - cw / 2) / cw, (y - ch / 2) / ch);
      if (v > 0.42 && (v - 0.42) * 6 > bayer(x, y)) pb.px(x + F, y + F, mix(pb.get(x + F, y + F), PAL.ink, 0.35));
    }
  return pb;
}
let PAINTING = null, WALL = null;

// ---------- the reflection: the room behind you, with Bob in it ----------
// Drawn into a screen-space buffer around the picture. Values are "light" (0..1).
// pose: { x, y (feet offset), state: "aim" | "lower" | "sit", lift (0..1 for sit->stand) }
function drawReflection(rb, ox, oy, ford, t) {
  const L = (x, y, v) => { x = Math.round(x + ox); y = Math.round(y + oy); if (x >= 0 && y >= 0 && x < rb.w && y < rb.h) rb.d[y * rb.w + x] = v; };
  const S = (x, y) => { x = Math.round(x + ox); y = Math.round(y + oy); if (x >= 0 && y >= 0 && x < rb.w && y < rb.h) { rb.sil[y * rb.w + x] = 1; rb.d[y * rb.w + x] = 0; } };
  const box = (x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) L(x, y, f(x, y)); };
  // the room behind you: dim back wall, a bright doorway on the left, the window on the right
  box(-70, -60, 70, 60, (x, y) => 0.1 + 0.03 * Math.sin(x * 0.3));
  box(-46, -44, -8, 40, (x, y) => (x < -43 || x > -12 || y < -41 ? 0.05 : 0.68 + 0.06 * Math.sin(y * 0.15) - (x > -18 ? 0.25 : 0)));
  box(-6, -46, 60, 26, (x, y) => {
    const mx = x + 6, my = y + 46, edge = Math.min(mx, 59 - x, my, 25 - y);
    if (edge < 2) return 0.05;
    if (mx % 22 < 2 || my % 24 < 2) return 0.08;
    return 0.74 + 0.1 * Math.sin(x * 0.2 + y * 0.1) - (edge < 4 ? 0.2 : 0);
  });
  box(55, -50, 66, 40, (x) => 0.14 + 0.06 * Math.sin(x * 1.4)); // curtain
  // the sofa, low on the left, in front of the doorway
  const sx0 = -20, sx1 = 42, seat = 20;
  for (let x = sx0; x < sx1; x++) {
    const u = (x - sx0) / (sx1 - sx0), back = seat - 10 - Math.round(3 * Math.sin(u * Math.PI));
    for (let y = back; y < seat + 20; y++) L(x, y, y <= back ? 0.36 : y === seat ? 0.3 : y > seat + 15 ? 0.03 : 0.07);
  }
  for (const ax of [sx0 - 3, sx1 - 3]) for (let x = ax; x < ax + 7; x++) for (let y = seat - 5; y < seat + 16; y++) L(x, y, y === seat - 5 ? 0.34 : 0.05);
  // Bob: backlit, so a silhouette with a thin rim of light
  const { x: fx, y: fy, state } = ford;
  const sit = state === "sit";
  const by = Math.round(fy + (sit ? 9 : 0) + Math.sin(t * 1.7) * 0.6); // shoulder line
  const disc = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) S(x, y); };
  const limb = (pts, r) => pts.slice(0, -1).forEach(([x0, y0], i) => { const [x1, y1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k <= n; k++) disc(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r, r); });
  disc(fx, by - 12, 5.5, 7); // head
  disc(fx + 0.5, by - 16, 5.5, 3.5); // hair
  S(fx - 6, by - 12); S(fx + 6, by - 12); // ears
  limb([[fx, by - 6], [fx, by]], 2.5); // neck
  const torso = sit ? 22 : 60;
  for (let y = 0; y < torso; y++) { const half = 14 - Math.max(0, 6 - y) * 1.3 - (y > 20 ? (y - 20) * 0.1 : 0); for (let x = -half; x <= half; x++) S(fx + x, by + y); }
  if (sit) { disc(fx - 7, by + 25, 7, 5); disc(fx + 7, by + 25, 7, 5); limb([[fx - 8, by + 28], [fx - 9, by + 40]], 3); limb([[fx + 8, by + 28], [fx + 9, by + 40]], 3); }
  // the revolver at the end of a hand
  const revolver = (hx, hy, dx, dy) => {
    const n = Math.hypot(dx, dy); dx /= n; dy /= n; const px = -dy, py = dx;
    for (let k = -2; k < 13; k++) for (let w = -1; w <= 0; w++) S(hx + dx * k + px * w, hy + dy * k + py * w); // barrel
    for (let k = 0; k < 5; k++) for (let w = -2; w <= 1; w++) S(hx + dx * k + px * w, hy + dy * k + py * w); // cylinder
    for (let k = 0; k < 6; k++) for (let w = 0; w < 3; w++) S(hx - dx * (1 + w) + px * (1 + k), hy - dy * (1 + w) + py * (1 + k)); // grip
    S(hx + dx * 12 - px * 2, hy + dy * 12 - py * 2); // front sight
  };
  if (state === "aim") { limb([[fx - 11, by + 4], [fx - 20, by + 5], [fx - 27, by + 4]], 2.5); revolver(fx - 29, by + 3, -1, 0.08); }
  else if (state === "lower") { limb([[fx - 12, by + 5], [fx - 16, by + 18], [fx - 19, by + 27]], 2.5); revolver(fx - 20, by + 29, -0.5, 1); }
  else { limb([[fx - 12, by + 5], [fx - 16, by + 16], [fx - 17, by + 23]], 2.5); revolver(fx - 18, by + 22, -1, 0.05); }
  if (!sit) limb([[fx + 12, by + 4], [fx + 14, by + 22], [fx + 14, by + 34]], 2.5); // other arm hangs
}

// ---------- the hand (yours): back of a right hand, index finger out, pointing up ----------
const HAND = [
  "......ooo...........",
  ".....oLMMo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oDMDo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oLMDo..........",
  ".....oLMDoooo.......",
  ".....oLMDoLMDoo.....",
  ".oo..oLMDoLMDoMoo...",
  "oLMDooLMMoLMMoLMDo..",
  ".oLMMDoMMMMMMMMMMDo.",
  "..oLMMDMMMMMMMMMMDo.",
  "..oLMMMMMMMMMMMMMDo.",
  "...oLMMMMMMMMMMMDDo.",
  "....oLMMMMMMMMMMDDo.",
  ".....oLMMMMMMMMMDo..",
  ".....oLMMMMMMMMDDo..",
  ".....oLMMMMMMMMDDo..",
  ".....oLMMMMMMMDDo...",
  ".....oLMMMMMMMDDo...",
  ".....oLMMMMMMMDDo...",
  ".....oLMMMMMMMDDo...",
];
function handSprite() {
  const hs = new FB(20, HAND.length);
  hs.alpha = new Uint8Array(hs.w * hs.h);
  const pal = { o: PAL.skin[0], D: PAL.skin[2], M: PAL.skin[3], L: PAL.skin[4] };
  HAND.forEach((r, j) => [...r].forEach((c, i) => { if (pal[c]) { hs.px(i, j, pal[c]); hs.alpha[j * hs.w + i] = 1; } }));
  return hs;
}
let HANDSPR = null;

function drawArm(fb, tip) {
  const [tx, ty] = tip;
  const sh = [196, 440]; // shoulder, off screen bottom right
  let dx = tx - sh[0], dy = ty - sh[1];
  const len = Math.hypot(dx, dy); dx /= len; dy /= len;
  const handLen = HANDSPR.h;
  fb.blitRot(HANDSPR, tx - dx * (handLen / 2), ty - dy * (handLen / 2), Math.atan2(dx, -dy));
  // sleeve: white shirt, tapering toward the cuff, lit from the upper left
  const wx = tx - dx * (handLen - 5), wy = ty - dy * (handLen - 5);
  const nx = -dy, ny = dx;
  const n = Math.ceil(Math.hypot(wx - sh[0], wy - sh[1]));
  for (let k = 0; k <= n; k++) {
    const f = k / n;
    const cx = sh[0] + (wx - sh[0]) * f, cy = sh[1] + (wy - sh[1]) * f;
    const r = 15 - 7 * f;
    const cuff = k > n - 5;
    for (let s = -r; s <= r; s += 0.5) {
      const x = Math.round(cx + nx * s), y = Math.round(cy + ny * s);
      const across = s / r;
      let L = 0.2 + lightAt(x, y) * 0.8 - 0.32 * nx * across + 0.18 * (1 - across * across);
      if (Math.abs(across) > 0.88) L -= 0.3;
      if (!cuff && f > 0.55 && f < 0.8 && Math.sin(k * 0.5 + across * 0.8) > 0.92) L -= 0.14; // a few creases near the elbow
      if (cuff) L += k === n - 4 ? -0.3 : 0.05;
      fb.px(x, y, shade(PAL.shirt, L, x, y));
    }
  }
}

// ---------- compose a frame ----------
// state: { angle (deg), ford: {x,y,state}, tip: [x,y] | null, t, dust: [...] }
export const PIC_CENTER = { x: 90, y: 92 }; // the nail
export function render(fb, st) {
  if (!PAINTING) { PAINTING = drawHorsePainting(); HANDSPR = handSprite(); WALL = new FB(W, H); drawWall(WALL); }
  fb.d.set(WALL.d);
  const a = (st.angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const nail = PIC_CENTER, hang = 14; // wire drop from nail to top of frame
  const cx = nail.x - s * (hang + PIC.h / 2), cy = nail.y + c * (hang + PIC.h / 2);
  // drop shadow on the wall
  for (let y = 0; y < fb.h; y++)
    for (let x = 0; x < fb.w; x++) {
      const dx = x + 0.5 - cx - 3, dy = y + 0.5 - cy - 4;
      const sx = c * dx + s * dy + PIC.w / 2, sy = -s * dx + c * dy + PIC.h / 2;
      if (sx >= -1 && sy >= -1 && sx < PIC.w + 1 && sy < PIC.h + 1) fb.px(x, y, mix(fb.get(x, y), PAL.ink, 0.55));
    }
  // wire and nail
  const topL = [cx + c * (-PIC.w / 2 + 14) - s * (-PIC.h / 2) , cy + s * (-PIC.w / 2 + 14) + c * (-PIC.h / 2)];
  const topR = [cx + c * (PIC.w / 2 - 14) - s * (-PIC.h / 2), cy + s * (PIC.w / 2 - 14) + c * (-PIC.h / 2)];
  fb.line(nail.x, nail.y, topL[0], topL[1], PAL.wall[0]);
  fb.line(nail.x, nail.y, topR[0], topR[1], PAL.wall[0]);
  fb.rect(nail.x - 1, nail.y - 1, 3, 2, PAL.gold[1]); fb.px(nail.x, nail.y - 1, PAL.gold[4]);
  // the picture, with the glass reflection composited in screen space
  const rb = { w: fb.w, h: fb.h, d: new Float32Array(fb.w * fb.h), sil: new Uint8Array(fb.w * fb.h) };
  drawReflection(rb, cx, cy, st.ford, st.t);
  const F = PIC.frame;
  fb.blitRot(PAINTING, cx, cy, a, {
    onPixel: (x, y, sx, sy) => {
      if (sx < F || sy < F || sx >= PIC.w - F || sy >= PIC.h - F) return;
      if (x < 0 || y < 0 || x >= fb.w || y >= fb.h) return;
      const i = y * fb.w + x;
      let p = fb.get(x, y);
      // glass: screen-blend the room behind you, plus a soft glare band
      const glare = 0.13 * smooth(10, 0, Math.abs((sx - sy * 0.9) - 70)) ;
      const r = rb.d[i] * 0.6 + glare;
      p = p.map((v) => 255 - (255 - v) * (1 - r));
      if (rb.sil[i]) {
        p = mix(p, [34, 38, 48], 0.5);
        // rim light where the window glows just past his outline
        const nb = (dx, dy) => (x + dx >= 0 && x + dx < fb.w ? rb.sil[i + dx + dy * fb.w] : 1);
        if (!nb(1, 0) || !nb(0, -1)) p = mix(p, [255, 236, 190], 0.3);
      }
      // a few posterized steps keep it reading as pixel art
      p = p.map((v, k) => Math.round(v / 12 + bayer(x + k, y) - 0.5) * 12);
      fb.px(x, y, p);
    },
  });
  // dust motes drifting in the light
  for (const m of st.dust || []) {
    const x = Math.round(m.x), y = Math.round(m.y);
    if (x >= 0 && y >= 0 && x < fb.w && y < fb.h) fb.px(x, y, mix(fb.get(x, y), [255, 238, 200], m.a * lightAt(x, y)));
  }
  if (st.tip) drawArm(fb, st.tip);
  return { cx, cy, c, s };
}

// Is a screen point on the picture (for taps)?
export function hitPicture(st, x, y) {
  const a = (st.angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const hang = 14, cx = PIC_CENTER.x - s * (hang + PIC.h / 2), cy = PIC_CENTER.y + c * (hang + PIC.h / 2);
  const dx = x - cx, dy = y - cy;
  const sx = c * dx + s * dy, sy = -s * dx + c * dy;
  return Math.abs(sx) <= PIC.w / 2 + 4 && Math.abs(sy) <= PIC.h / 2 + 4;
}

export function makeDust(seed = 3, n = 26) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r() * W, y: r() * 240, vx: (r() - 0.5) * 2, vy: 1 + r() * 2, a: 0.35 + r() * 0.5 }));
}

// ---------- cards ----------
export function drawCard(fb, lines, opts = {}) {
  const { fade = 1, border = true, font = "card", y0 = null, color = PAL.card } = opts;
  fb.clear(PAL.ink);
  const col = mix(PAL.ink, color, fade), dim = mix(PAL.ink, PAL.cardDim, fade);
  if (border) {
    fb.rect(10, 34, W - 20, 1, dim); fb.rect(10, H - 35, W - 20, 1, dim);
    fb.rect(10, 34, 1, H - 68, dim); fb.rect(W - 11, 34, 1, H - 68, dim);
    fb.rect(13, 37, W - 26, 1, dim); fb.rect(13, H - 38, W - 26, 1, dim);
    fb.rect(13, 37, 1, H - 74, dim); fb.rect(W - 14, 37, 1, H - 74, dim);
    for (const [x, y] of [[13, 37], [W - 14, 37], [13, H - 38], [W - 14, H - 38]]) { fb.rect(x - 2, y - 2, 5, 5, PAL.ink); fb.rect(x - 1, y - 1, 3, 3, dim); fb.px(x, y, col); }
    // small ornament rules
    fb.rect(W / 2 - 18, 56, 36, 1, dim); fb.px(W / 2, 55, dim); fb.px(W / 2, 57, dim);
    fb.rect(W / 2 - 18, H - 57, 36, 1, dim); fb.px(W / 2, H - 58, dim); fb.px(W / 2, H - 56, dim);
  }
  const wrapped = lines.flatMap((l) => (l === "" ? [""] : fb.wrap(l, W - 30, font)));
  const lh = font === "card" ? 23 : font === "title" ? 19 : 17;
  let y = y0 ?? Math.round(H / 2 - (wrapped.length * lh) / 2) - 2;
  for (const l of wrapped) { fb.text(l, W / 2, y, col, font, "center"); y += lh; }
}
