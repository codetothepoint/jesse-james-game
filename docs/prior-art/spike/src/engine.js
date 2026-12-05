// Tiny software framebuffer: every pixel is drawn from code, no image assets.
import { FONTS } from "./fonts.js";

export const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

// Seeded RNG so stills are reproducible.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export class FB {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.d = new Float32Array(w * h * 3);
  }
  clear(c) { for (let i = 0; i < this.w * this.h; i++) this.d.set(c, i * 3); }
  get(x, y) { const i = (y * this.w + x) * 3; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  px(x, y, c, a = 1) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3, d = this.d;
    if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; return; }
    d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a;
  }
  // Dithered pixel: picks c2 over c1 when t beats the Bayer threshold.
  dpx(x, y, c1, c2, t) { this.px(x, y, t > bayer(x, y) ? c2 : c1); }
  rect(x, y, w, h, c, a = 1) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c, a); }
  line(x0, y0, x1, y1, c, a = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.px(x0, y0, c, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // Scanline polygon fill; shade(x,y) may return a color per pixel.
  poly(pts, c, a = 1) {
    let minY = Infinity, maxY = -Infinity;
    for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.px(x, y, typeof c === "function" ? c(x, y) : c, a);
    }
  }
  ellipse(cx, cy, rx, ry, c, a = 1) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) this.px(x, y, typeof c === "function" ? c(x, y, u, v) : c, a);
      }
  }
  // Thick line as a run of discs.
  stroke(pts, r, c, a = 1) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= n; k++) this.ellipse(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r, r, c, a);
    }
  }
  // Draw an ASCII sprite: rows of chars, palette maps char -> color, '.' transparent.
  sprite(rows, pal, x, y) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) this.px(x + i, y + j, pal[ch]); }));
  }
  // Blit `src` rotated by `ang` (radians) about its center, centered at (cx, cy).
  // mask(fx, fy) can tag destination pixels (e.g. "this pixel is glass").
  blitRot(src, cx, cy, ang, opts = {}) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hw = src.w / 2, hh = src.h / 2, R = Math.ceil(Math.hypot(hw, hh)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++)
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const sx = Math.floor(c * dx + s * dy + hw), sy = Math.floor(-s * dx + c * dy + hh);
        if (sx < 0 || sy < 0 || sx >= src.w || sy >= src.h) continue;
        if (src.alpha && !src.alpha[sy * src.w + sx]) continue;
        this.px(x, y, src.get(sx, sy));
        if (opts.onPixel) opts.onPixel(x, y, sx, sy);
      }
  }
  // Bitmap text. align: "left" | "center". Returns width.
  textWidth(str, font = "title") {
    const F = FONTS[font];
    let w = 0;
    for (const ch of str) w += (F.glyphs[ch] || F.glyphs["?"])[0];
    return w;
  }
  text(str, x, y, c, font = "title", align = "left", a = 1) {
    const F = FONTS[font];
    if (align === "center") x = Math.round(x - this.textWidth(str, font) / 2);
    for (const ch of str) {
      const [adv, , rows] = F.glyphs[ch] || F.glyphs["?"];
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "1") this.px(x + i - F.ox, y + j, c, a); });
      x += adv;
    }
  }
  // Greedy word wrap.
  wrap(str, maxW, font = "title") {
    const out = [];
    for (const para of str.split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const t = line ? line + " " + word : word;
        if (this.textWidth(t, font) > maxW && line) { out.push(line); line = word; } else line = t;
      }
      out.push(line);
    }
    return out;
  }
  toRGBA(out) {
    for (let i = 0, n = this.w * this.h; i < n; i++) {
      out[i * 4] = this.d[i * 3]; out[i * 4 + 1] = this.d[i * 3 + 1]; out[i * 4 + 2] = this.d[i * 3 + 2]; out[i * 4 + 3] = 255;
    }
    return out;
  }
}
