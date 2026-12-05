# Game

Scenes and the rules the spec describes. Imports only `game/`, `engine/` and `generated/`, so everything here runs in Node tests.

| File                        | What                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `flow.ts`                   | `Game`: the screens from title to The End, taps, timing, and the music each one asks for (FL-01 to FL-10) |
| `level.ts`                  | `Level`: the picture level's rules: tilt, arm, nudges, swing, winning nudge, cards earned (F02)           |
| `screens.ts`                | Title (F01), win card and credits (F04)                                                                   |
| `card.ts`                   | The title-card look (F03)                                                                                 |
| `text.ts`                   | Every word the game shows (specs/05-text.md)                                                              |
| `fonts.ts`                  | The three bitmap faces (AR-10)                                                                            |
| `scene.ts`                  | The `Scene` interface: `update`, `draw`, `tap`                                                            |
| `screen.ts`                 | The screen size in game pixels (G-06)                                                                     |
| [`art/`](art/README.md)     | The parlour's pixel art (specs/03-art-direction.md)                                                       |
| [`music/`](music/README.md) | The two pieces as scores (specs/04-audio.md)                                                              |

Rules take a `Random` (`engine/random.ts`); the game passes `Math.random`, tests a seeded one. Tests: `tests/unit/level.test.ts`, `flow.test.ts`, `parlour.test.ts`, `music.test.ts`.
