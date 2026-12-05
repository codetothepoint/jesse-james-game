# Source

Plain TypeScript, no framework ([ADR-0001](../../specs/adr/0001-app-stack.md)). Imports use the `.ts` extension so Node can run the same files in scripts.

## Layers

Each layer may import only what this table allows. Lint enforces the rows for `engine/` and `game/`.

| Folder                          | Holds                                                                                                           | May import                        |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| [engine/](engine/README.md)     | Framebuffer, colour, presenting to the canvas, the game loop                                                    | `engine/` only                    |
| [game/](game/README.md)         | Scenes and game rules: what the spec describes                                                                  | `game/`, `engine/`                |
| [platform/](platform/README.md) | Browser services: input, window fitting, service worker, later audio and storage                                | `engine/`, packages, browser APIs |
| `main.ts`                       | Wires the layers together at start-up. No rules of its own                                                      | Everything                        |
| `app.ts`                        | Name, base path, colours and screen size. Read by the build config, tests and scripts too, so it touches no DOM | Nothing                           |
| `style.css`                     | The housing around the canvas                                                                                   | –                                 |

Why: game rules stay testable in Node without a browser, and the engine can be reused by asset scripts (`app/scripts/` draws the icons with it).
