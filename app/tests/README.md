# Tests

Test names start with the requirement ID they cover once specs exist (`F02-AC3 the picture ...`).

| Folder  | Runner                       | What                                                                                                |
| ------- | ---------------------------- | --------------------------------------------------------------------------------------------------- |
| `unit/` | Vitest, in Node (`npm test`) | Engine and game logic. No browser                                                                   |
| `e2e/`  | Playwright (`npm run e2e`)   | The production build under the base path, on a Pixel 7 (Chromium) and an iPhone 14 (WebKit) profile |

Rendering checks compare pixels in the framebuffer, not screenshots, so they run in Node.
