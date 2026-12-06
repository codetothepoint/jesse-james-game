# Platform

The browser around the game. Game code never touches these services directly; `main.ts` connects them.

| File                | What                                                                                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input.ts`          | Taps in game-pixel coordinates; keeps the canvas at the largest whole-number scale inside the safe area                                                                                                                                   |
| `audio.ts`          | `MusicPlayer`: plays the rendered pieces through Web Audio; unlocked by the first tap ([ADR-0003](../../../specs/adr/0003-audio-synthesis.md))                                                                                            |
| `storage.ts`        | Remembers the music toggle under `jjg-music` ([A-01](../../../specs/06-architecture.md)); runs on where storage is refused. Every storage name starts with `jjg-` ([ADR-0004](../../../specs/adr/0004-pages-from-this-repository.md) R-2) |
| `service-worker.ts` | Registers the generated service worker: offline play; a new version takes over at a quiet moment ([A-03](../../../specs/06-architecture.md))                                                                                              |
| `update-moment.ts`  | `updateNow`: whether this is a quiet moment for an update (A-03)                                                                                                                                                                          |
