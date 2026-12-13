# Tests

Test names start with the requirement ID they cover once specs exist (`F02-AC3 the picture ...`).

| Folder  | Runner                       | What                                                                                                               |
| ------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `unit/` | Vitest, in Node (`npm test`) | Engine and game logic, and the music player against a stand-in for Web Audio. No browser                           |
| `e2e/`  | Playwright (`npm run e2e`)   | The production build under the base path, on a Pixel 7 (Chromium) and an iPhone 14 (WebKit) profile, held sideways |

Rendering checks compare pixels in the framebuffer, not screenshots, so they run in Node.

`unit/text.test.ts` reads `specs/05-text.md` itself, so a word changed in one place and not the other fails.

In `e2e/`, `shell.spec.ts` checks the page itself (scale, taps, manifest, service worker) `frame.spec.ts` plays the frame (intro to menu, the music toggle across a reload, the picker, the phone held upright), and `stakeout.spec.ts` plays into the stakeout (intro, card, objective, a swipe); `helpers.ts` holds the steps they share. Most browser tests run on a paused clock (`page.clock`), so timings are exact.
