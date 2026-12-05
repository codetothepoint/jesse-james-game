// Bundle the ES modules into one inline script for the published page: node tools/build.js
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const order = ["fonts", "engine", "scene", "screens", "game"];
const code = order.map((f) => `// ---- ${f}.js\n` + readFileSync(`src/${f}.js`, "utf8").replace(/^import .*;$/gm, "").replace(/^export /gm, "")).join("\n");
const b64 = (f) => "data:audio/mpeg;base64," + readFileSync(`out/${f}`).toString("base64");
const audio = `globalThis.__AUDIO = { level: "${b64("dust-on-the-frame.mp3")}", credits: "${b64("the-picture-hangs-true.mp3")}" };\n`;
const html = readFileSync("src/index.template.html", "utf8").replace("/*BUNDLE*/", () => audio + `(() => {\n${code}\n})();`);
mkdirSync("dist/audio", { recursive: true });
writeFileSync("dist/index.html", html);
for (const a of ["dust-on-the-frame.mp3", "the-picture-hangs-true.mp3"]) copyFileSync(`out/${a}`, `dist/audio/${a}`);
console.log("dist/index.html", html.length, "bytes");
