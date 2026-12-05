# Platform

The browser around the game. Game code never touches these services directly; `main.ts` connects them.

| File                | What                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `input.ts`          | Taps in game-pixel coordinates; keeps the canvas at the largest whole-number scale inside the safe area                                        |
| `audio.ts`          | `MusicPlayer`: plays the rendered pieces through Web Audio; unlocked by the first tap ([ADR-0003](../../../specs/adr/0003-audio-synthesis.md)) |
| `service-worker.ts` | Registers the generated service worker (offline play, updates on next launch)                                                                  |

Later passes add storage (names prefixed `jjg-`, [ADR-0002](../../../specs/adr/0002-hosting-and-deploy.md) R-2).
