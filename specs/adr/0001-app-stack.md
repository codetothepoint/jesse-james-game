# ADR-0001 App stack

Status: Proposed (2026-12-05). The Pass 0 scaffold is built on it. Its portrait screen and portrait orientation are replaced by [ADR-0005](0005-landscape.md) (landscape, 2026-12-06); the rest stands.

## Context

- The owner wants a game that installs on Android and iPhone from one code base, like the nutri-lab project: a PWA, not app-store builds.
- The spike (`docs/prior-art/spike/`) drew everything into a 180 x 320 software framebuffer from plain JavaScript and played music as MP3 files. The owner liked the result. Nothing in it needed a game engine or a UI framework.
- The game is one screen at a time with tap input. It has no forms, lists or text fields.
- Agents write most of the code, so the stack should be small, strict, and checked by tools.

## Decision

- **Language and build:** TypeScript (strict, erasable syntax only, so Node can run scripts without a compile step) and Vite.
- **No UI or game framework.** The page is one `<canvas>`. `app/src/engine/` holds a software framebuffer of RGBA bytes, copied to the canvas once per frame and enlarged with pixelated scaling. Amended 2026-12-13 (A-02): the scale was a whole number so every game pixel stayed exactly square; the owner asked for the picture to fill his phone with no large black margins, so the scale now fills the window and may fall between whole numbers, and a game pixel may be one device pixel wider or taller than its neighbour.
- **Screen:** 180 x 320 game pixels, portrait (`SCREEN` in `app/src/app.ts`). Letterboxed on the housing colour when the phone's shape differs.
- **Loop:** fixed 60 steps a second for game logic, drawing on each display frame in which a step ran (so a 120 Hz screen does not draw the same picture twice), long gaps clamped.
- **PWA:** `vite-plugin-pwa` in `generateSW` mode. Every build file is precached so the game plays offline; the build may hold only the file types in `SHIPPED_EXTENSIONS` (`app/src/app.ts`), which both the precache list and `tools/check-build-output.mjs` read. The page is fetched network first (the saved copy only offline or after 4 seconds), and a new version's offline copy takes over as soon as it has downloaded, so no update waits and nothing reloads mid-scene ([A-03](../06-architecture.md)). (Until 2026-12-06 an update waited for every window of the game to close; until 2026-12-13 it waited for a quiet moment and reloaded. Both stranded the owner's Android phone.) Display mode `fullscreen`, portrait.
- **Tests:** Vitest for engine and game logic in Node; Playwright against the production build under the real base path, on a Pixel 7 profile (Chromium) and an iPhone 14 profile (WebKit).
- **Source layout:** layers in `app/src/` (engine, generated data, game, platform), each limited in what it may import, as `app/src/README.md` lists. Binary assets live in `app/assets/` and only the platform layer loads them; data the game logic reads is generated as TypeScript into `app/src/generated/`.
- **Quality gates:** ESLint (typescript-eslint strict, plus `import-x/no-restricted-paths` rules on resolved paths that keep those layers apart) and Prettier.
- **Versions:** exact versions in `app/package.json`, matched to the set nutri-lab already runs, with a lock file. Node 22.18 or newer (`engines`), the first 22.x that runs `.ts` files without flags, which the scripts and tools rely on. `overrides` pin four transitive packages (minimatch, glob under workbox-build, terser, cross-spawn) to patched versions so `npm audit` is clean; drop each once the package that pulls it in ships the fix.

## Alternatives considered

- **React, as in nutri-lab.** Its strength is DOM UI, which this game has none of. It would add weight and a second rendering model.
- **Phaser or PixiJS.** Sprite engines built around image assets and WebGL. The art here is procedural pixels in a tiny framebuffer, which the spike drew fast enough in plain code.
- **Native apps or Capacitor.** App-store accounts and builds for a hobby game; the owner asked for a PWA.

## Consequences

- Audio is handled in the audio pass. iPhone plays sound only after a user gesture, so the first tap must start it (the spike did this).
- Text is drawn as pixel fonts inside the canvas. Accessibility for the canvas (a label, and any spoken text) is specified in `06-architecture.md` when it is written.
- If a later pass needs WebGL effects, a new ADR replaces the presenter, not the framebuffer API.
