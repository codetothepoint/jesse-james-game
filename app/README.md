# App

The game: an installable web app (PWA) for Android and iPhone, built per [ADR-0001](../specs/adr/0001-app-stack.md). It does only what [specs/](../specs/README.md) says.

## Layout

| Path                                                      | What it holds                                                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [src/](src/README.md)                                     | Game source, in layers: engine, game, platform                                                                     |
| [tests/](tests/README.md)                                 | Unit tests (Vitest) and browser tests (Playwright)                                                                 |
| [assets/](assets/README.md)                               | Source and generated assets: fonts, music, sound                                                                   |
| [scripts/](scripts/README.md)                             | Scripts that generate assets (icons now; music and fonts later)                                                    |
| `public/`                                                 | Files copied into the build as they are. Holds only generated icons; no README here because everything in it ships |
| `index.html`                                              | The page: one canvas, nothing else                                                                                 |
| `vite.config.ts`                                          | Build, base path, content security policy, PWA manifest and service worker                                         |
| `playwright.config.ts`                                    | Browser tests against the production build on phone-sized Chromium and WebKit                                      |
| `eslint.config.js`, `.prettierrc.json`, `tsconfig.*.json` | Lint (including the layer rules), formatting, strict types                                                         |

## Commands

| Command           | Does                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm ci`          | Install the exact locked versions                                                                                                          |
| `npm run dev`     | Dev server with hot reload (no service worker)                                                                                             |
| `npm run check`   | Lint, format check, type-check, unit tests, build. Must pass before every commit                                                           |
| `npm run e2e`     | Browser tests against `dist/` (run `npm run build` first). Needs Playwright browsers: `npx playwright install --with-deps chromium webkit` |
| `npm run preview` | Serve the built `dist/` at `http://localhost:4173/jesse-james-game-app/`                                                                   |
| `npm run icons`   | Redraw the icons in `public/icons/`                                                                                                        |
| `npm run format`  | Fix formatting                                                                                                                             |

## Fixed values

The app name, base path, background colour and screen size live in one place, `src/app.ts`. The build config, tests and scripts read them from there.
