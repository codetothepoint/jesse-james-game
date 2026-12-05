// Browser loop: title -> level -> the cut -> win card -> credits.
import { FB } from "./engine.js";
import { W, H, PAL, render, hitPicture, makeDust, drawCard } from "./scene.js";
import { drawTitle, drawCredits } from "./screens.js";

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");
canvas.width = W; canvas.height = H;
const img = ctx.createImageData(W, H);
const fb = new FB(W, H);

const AUDIO_SRC = globalThis.__AUDIO || { level: "audio/dust-on-the-frame.mp3", credits: "audio/the-picture-hangs-true.mp3" };
const music = { level: new Audio(AUDIO_SRC.level), credits: new Audio(AUDIO_SRC.credits) };
Object.values(music).forEach((a) => { a.preload = "auto"; a.setAttribute?.("playsinline", ""); });
let unlocked = false;
function unlock() { if (unlocked) return; unlocked = true; const c = music.credits; c.muted = true; c.play().then(() => { c.pause(); c.currentTime = 0; c.muted = muted; }).catch(() => { c.muted = muted; }); }
music.level.loop = true;
let muted = false;
const play = (a, vol = 1) => { a.volume = vol; a.muted = muted; a.currentTime = 0; a.play().catch(() => {}); };
const stopAll = () => Object.values(music).forEach((a) => a.pause());

const MONOLOGUE = {
  1: ["It has been crooked", "as long as I have", "lived in this house."],
  4: ["The horse does not know it is crooked.", "", "I have known it", "for some time."],
  7: ["A man takes off his guns", "and the room feels larger.", "", "Or smaller."],
  10: ["Someone is in the glass.", "", "Someone is always", "in the glass."],
  13: ["If I can fix this one thing,", "I can rest."],
};

// Bob's wandering, on a loop. x is relative to the picture; state is his pose.
const BOB = [[0, 34, "aim"], [8, 34, "aim"], [10, 22, "lower"], [11, 22, "aim"], [18, 22, "aim"], [20, 10, "lower"], [21, 10, "sit"], [30, 10, "sit"], [31, 10, "lower"], [33, 34, "lower"], [34, 34, "aim"]];
const BOB_T = 34;
function bobAt(t) {
  const u = t % BOB_T;
  for (let i = 0; i + 1 < BOB.length; i++) {
    const [t0, x0, s0] = BOB[i], [t1, x1] = BOB[i + 1];
    if (u >= t0 && u < t1) return { x: x0 + ((x1 - x0) * (u - t0)) / (t1 - t0), y: -18, state: s0 };
  }
  return { x: 34, y: -18, state: "aim" };
}

const rand = (a, b) => a + Math.random() * (b - a);
let S;
function reset() {
  S = { screen: "title", t: 0, st: 0, angle: (Math.random() < 0.5 ? -1 : 1) * rand(7, 11), swing: null, taps: 0,
        winTap: 14 + Math.floor(Math.random() * 6), arm: null, card: null, dust: makeDust(11), hint: 1, won: false };
}
reset();

function tap(x, y) {
  unlock();
  if (S.screen !== "title" && S.screen !== "credits" && S.screen !== "wincard" && S.screen !== "cut" && music.level.paused) music.level.play().catch(() => {});
  if (S.screen === "title") { S.screen = "level"; S.st = 0; play(music.level, 0.9); return; }
  if (S.screen === "card") { if (S.st - S.card.at > 2.4) closeCard(); return; }
  if (S.screen === "wincard") { if (S.st > 7.5) toCredits(); return; }
  if (S.screen === "credits") { if (S.st > 3) { stopAll(); reset(); } return; }
  if (S.screen !== "level" || S.won) return;
  if (S.arm && S.arm.phase !== "back") return;
  S.hint = Math.min(S.hint, 0.99);
  S.arm = { from: S.arm ? armTip() : [190, 380], to: [x, y], t0: S.st, phase: "reach", onPic: hitPicture(S, x, y) };
}
function armTip() {
  const a = S.arm, k = S.st - a.t0, ease = (u) => 1 - (1 - u) ** 3;
  if (a.phase === "reach") { const u = ease(Math.min(1, k / 0.32)); return [a.from[0] + (a.to[0] - a.from[0]) * u, a.from[1] + (a.to[1] - a.from[1]) * u]; }
  if (a.phase === "press") { const d = Math.sin(Math.min(1, k / 0.16) * Math.PI) * 2.5; return [a.to[0] - d * 0.3, a.to[1] - d]; }
  const u = ease(Math.min(1, k / 0.5)); return [a.to[0] + (190 - a.to[0]) * u, a.to[1] + (380 - a.to[1]) * u];
}
function nudge() {
  S.taps++;
  const sign = S.angle >= 0 ? -1 : 1;
  const hi = Math.max(2.4, 8.5 - S.taps * 0.4);
  const target = S.taps >= S.winTap ? 0 : sign * rand(1.3, hi);
  S.swing = { from: S.angle, to: target, t0: S.st };
  if (target === 0) S.won = true;
}
function openCard(lines) { S.card = { lines, at: S.st, prev: S.screen }; S.screen = "card"; music.level.volume = 0.45; }
function closeCard() { S.screen = "level"; S.card = null; music.level.volume = 0.9; }
function toCredits() { S.screen = "credits"; S.st = 0; play(music.credits, 0.95); }

function update(dt) {
  S.t += dt; S.st += dt;
  for (const m of S.dust) { m.x += m.vx * dt; m.y += m.vy * dt; if (m.y > 250) { m.y = 0; m.x = Math.random() * W; } if (m.x < 0) m.x += W; if (m.x > W) m.x -= W; }
  if (S.screen === "card" && S.st - S.card.at > 10.8) closeCard();
  if (S.screen !== "level") return;
  if (S.hint < 1) S.hint = Math.max(0, S.hint - dt);
  const a = S.arm;
  if (a) {
    const k = S.st - a.t0;
    if (a.phase === "reach" && k > 0.32) { a.phase = "press"; a.t0 = S.st; if (a.onPic) nudge(); }
    else if (a.phase === "press" && k > 0.18) { a.phase = "back"; a.t0 = S.st; }
    else if (a.phase === "back" && k > 0.5) {
      S.arm = null;
      if (MONOLOGUE[S.taps] && !S.won && !S.shown?.[S.taps]) { (S.shown ||= {})[S.taps] = 1; openCard(MONOLOGUE[S.taps]); }
    }
  }
  if (S.swing) {
    const k = S.st - S.swing.t0, d = S.swing.from - S.swing.to;
    S.angle = S.swing.to + d * Math.exp(-k / 0.42) * Math.cos(2 * Math.PI * 1.05 * k);
    if (k > 2.4) { S.angle = S.swing.to; S.swing = null; if (S.won) { S.screen = "cut"; S.st = 0; stopAll(); } }
  }
}

function draw() {
  const sc = S.screen;
  if (sc === "title") drawTitle(fb, { t: S.t, blink: Math.floor(S.t * 1.6) % 2 === 0 });
  else if (sc === "level" || (sc === "cut" && S.st < 1.4)) {
    const ford = sc === "cut" ? { x: bobAt(S.t).x, y: -18, state: "aim" } : bobAt(S.t);
    render(fb, { angle: S.angle, t: S.t, ford, tip: S.arm ? armTip() : null, dust: S.dust });
    if (S.hint > 0 && sc === "level") fb.text("TAP THE PICTURE", W / 2, 286, PAL.card, "plain", "center", Math.min(1, S.hint * 2) * (0.6 + 0.4 * Math.sin(S.t * 3)));
  } else if (sc === "cut") {
    fb.clear(PAL.ink);
    if (S.st > 2.6) { S.screen = "wincard"; S.st = 0; }
  } else if (sc === "card") {
    const k = S.st - S.card.at;
    drawCard(fb, S.card.lines, { fade: Math.min(1, k / 0.8, Math.max(0, (10.8 - k) / 0.8)) });
  } else if (sc === "wincard") {
    const f = Math.min(1, S.st / 1.5);
    drawCard(fb, ["It hangs true.", "", "Everything is", "where it should be."], { fade: f });
    if (S.st > 2.5) fb.text("YOU WIN THE GAME", W / 2, 236, PAL.gold[5], "small", "center", Math.min(1, (S.st - 2.5) / 1));
    if (S.st > 27) toCredits();
  } else if (sc === "credits") {
    const end = drawCredits(fb, Math.min(S.st * 15, 1e9), Math.min(1, S.st / 1.5));
    if (end < H / 2 + 20) { // hold on The End
      S.creditsHeld = true;
    }
    if (S.creditsHeld) { fb.clear(PAL.ink); fb.text("The End", W / 2, H / 2 - 8, PAL.gold[5], "title", "center"); fb.text("TAP TO PLAY AGAIN", W / 2, H / 2 + 20, PAL.cardDim, "small", "center", 0.5 + 0.5 * Math.sin(S.t * 3)); }
  }
  fb.toRGBA(img.data);
  ctx.putImageData(img, 0, 0);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  tap(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
});
const muteBtn = document.getElementById("mute");
muteBtn.addEventListener("click", () => { muted = !muted; Object.values(music).forEach((a) => (a.muted = muted)); muteBtn.textContent = muted ? "Sound off" : "Sound on"; muteBtn.setAttribute("aria-pressed", String(muted)); });

function fit() {
  const s0 = Math.min(innerWidth / W, (innerHeight - 56) / H);
  const s = s0 >= 2 ? Math.floor(s0) : s0;
  canvas.style.width = W * s + "px"; canvas.style.height = H * s + "px";
}
addEventListener("resize", fit); fit();
globalThis.__jjState = () => S; // for tests
