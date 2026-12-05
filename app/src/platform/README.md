# Platform

The browser around the game. Game code never touches these services directly; `main.ts` connects them.

| File                | What                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `input.ts`          | Taps in game-pixel coordinates; keeps the canvas at the largest whole-number scale inside the safe area |
| `service-worker.ts` | Registers the generated service worker (offline play, updates on next launch)                           |

Later passes add audio (iPhone needs a tap before sound plays) and storage (names prefixed `jjg-`, [ADR-0002](../../../specs/adr/0002-hosting-and-deploy.md) R-2).
