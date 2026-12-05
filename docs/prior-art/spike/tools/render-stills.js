// Render stills from the same code the mockup uses: node tools/render-stills.js
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { FB } from "../src/engine.js";
import { W, H, render, drawCard, makeDust } from "../src/scene.js";
import { drawTitle } from "../src/screens.js";

function png(fb, scale, path) {
  const w = fb.w * scale, h = fb.h * scale;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fb.get((x / scale) | 0, (y / scale) | 0);
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
    }
  }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]));
  console.log("wrote", path, w + "x" + h);
}

const out = process.argv[2] || "out";
const S = 4;
let fb = new FB(W, H);
render(fb, { angle: -7.5, t: 0.4, ford: { x: 34, y: -18, state: "aim" }, tip: [62, 160], dust: makeDust() });
png(fb, S, `${out}/level-aim.png`);

fb = new FB(W, H);
render(fb, { angle: 4.2, t: 2.1, ford: { x: 10, y: -18, state: "sit" }, tip: [52, 150], dust: makeDust(9) });
png(fb, S, `${out}/level-sofa.png`);

fb = new FB(W, H);
drawCard(fb, ["The horse does not know it is crooked.", "", "I have known it", "for some time."]);
png(fb, S, `${out}/title-card.png`);

fb = new FB(W, H);
drawTitle(fb, { t: 1.2, blink: true });
png(fb, S, `${out}/title-screen.png`);
