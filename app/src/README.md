# Source

Plain TypeScript, no framework ([ADR-0001](../../specs/adr/0001-app-stack.md)). Imports use the `.ts` extension so Node can run the same files in scripts.

## Layers

Each layer may import only what this table allows. Lint enforces every row (`eslint.config.js`): a forbidden import, a package import in `engine/`, `generated/` or `game/`, or any import of `tests/`, `scripts/` or files outside `app/` fails `npm run check`.

| Folder                            | Holds                                                                                                            | May import                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [engine/](engine/README.md)       | Framebuffer, colour, presenting to the canvas, the game loop                                                     | `engine/` only                                            |
| [generated/](generated/README.md) | Data a script in `scripts/` writes as TypeScript, such as bitmap font glyphs. Never edited by hand               | Nothing                                                   |
| [game/](game/README.md)           | Scenes and game rules: what the spec describes                                                                   | `game/`, `engine/`, `generated/`                          |
| [platform/](platform/README.md)   | Browser services: input, window fitting, service worker, music playback; later storage                           | `engine/`, `app.ts`, `../assets/`, packages, browser APIs |
| `main.ts`                         | Wires the layers together at start-up. No rules of its own                                                       | Everything in `src/`                                      |
| `app.ts`                          | Name, base path, colours, screen size and shipped file types. Read by the build config, tools, tests and scripts | Nothing                                                   |
| `style.css`                       | The housing around the canvas                                                                                    | –                                                         |

Binary assets live in [`app/assets/`](../assets/README.md), outside `src/`; only `platform/` loads them, by URL. In P01 the only ones are the font files, which do not ship: their glyph shapes go to `generated/`. The music is not a file: `game/music/` holds the scores and the game synthesises them at start-up (ADR-0003).

Why: game rules stay testable in Node without a browser, and the engine can be reused by asset scripts (`app/scripts/` draws the icons with it).
