# Game

Scenes and the rules the spec describes. Everything is drawn in placeholder shapes and greys until P03 settles the look. Imports only `game/`, `engine/` and `generated/`, so everything here runs in Node tests.

| File                        | What                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `flow.ts`                   | `Game`: the screens from title to The End, taps, timing, and the music each one asks for (FL-01 to FL-10) |
| `level.ts`                  | `Level`: the picture level's rules: tilt, arm, nudges, swing, winning nudge, cards earned (F02)           |
| `screens.ts`                | Title (F01), win card and credits (F04)                                                                   |
| `card.ts`                   | The title-card look (F03)                                                                                 |
| `text.ts`                   | Every word the game shows (specs/05-text.md)                                                              |
| `fonts.ts`                  | The one stock face, VT323 at 20 px (AR-13)                                                                |
| `colors.ts`                 | The five placeholder greys (AR-14)                                                                        |
| `stand-in.ts`               | The stand-in picture level drawn in flat shapes, and where a tap hits it (AR-15, F02-R2, F02-R7)          |
| `scene.ts`                  | The `Scene` interface: `update`, `draw`, `tap`                                                            |
| `screen.ts`                 | The screen size in game pixels, 320 x 180 landscape (G-06, ADR-0005)                                      |
| [`music/`](music/README.md) | The two pieces as scores (specs/04-audio.md)                                                              |

Rules take a `Random` (`engine/random.ts`); the game passes `Math.random`, tests a seeded one. Tests: `tests/unit/level.test.ts`, `flow.test.ts`, `stand-in.test.ts`, `music.test.ts`.
