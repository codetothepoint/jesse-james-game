# Game

Scenes and the rules the spec describes. Everything is drawn in placeholder shapes and greys until P03 settles the look. Imports only `game/`, `engine/` and `generated/`, so everything here runs in Node tests.

| File                        | What                                                                                                                                                                   |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flow.ts`                   | `Game`: the frame from the intro through the menu, picker, levels and cut scenes to the credits, with taps, guards and the music each screen asks for (FL-11 to FL-27) |
| `level.ts`                  | `Level`: the stand-in picture level's rules: tilt, arm, nudges, swing, winning nudge (F02)                                                                             |
| `screens.ts`                | The credits roll and its hold (F04-R10, F04-R11)                                                                                                                       |
| `card.ts`                   | A title card's look (AR-16)                                                                                                                                            |
| `shots.ts`                  | Cut scenes as runs of shots, title cards and animated shots, with their times and the tap guard (F03, AR-17)                                                           |
| `levels.ts`                 | The built levels in game order with their intro and outro cut scenes, the intro and the final cut scenes (FL-13, F02, F04, F12)                                        |
| `menu.ts`                   | The main menu and the level picker: button boxes, what a tap presses, drawing (F13, AR-18)                                                                             |
| `text.ts`                   | Every word the game shows (specs/05-text.md)                                                                                                                           |
| `fonts.ts`                  | The one stock face, VT323 at 20 px (AR-13)                                                                                                                             |
| `colors.ts`                 | The five placeholder greys (AR-14)                                                                                                                                     |
| `stand-in.ts`               | The stand-in picture level drawn in flat shapes, and where a tap hits it (AR-15, F02-R2, F02-R7)                                                                       |
| `scene.ts`                  | The `Scene` interface: `update`, `draw`, `tap`                                                                                                                         |
| `screen.ts`                 | The screen size in game pixels, 320 x 180 landscape (G-06, ADR-0005)                                                                                                   |
| [`music/`](music/README.md) | The two pieces as scores (specs/04-audio.md)                                                                                                                           |

Rules take a `Random` (`engine/random.ts`); the game passes `Math.random`, tests a seeded one. Tests in `tests/unit/`: `flow.test.ts` (the frame), `music-cues.test.ts` (what music each screen asks for, and the remembered toggle), `shots.test.ts`, `level.test.ts`, `stand-in.test.ts`, `text.test.ts`, `font.test.ts`, `music.test.ts`.
