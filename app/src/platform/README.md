# Platform

The browser around the game. Game code never touches these services directly; `main.ts` connects them.

| File                | What                                                                                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input.ts`          | Taps in game-pixel coordinates; keeps the canvas at the largest whole-number scale inside the safe area                                                                                                                                   |
| `backdrop.ts`       | Fills the housing behind the game canvas while the game has something there (the main menu's wider scene), at the screen's scale and lined up with its pixels ([A-02](../../../specs/06-architecture.md))                                 |
| `audio.ts`          | `MusicPlayer`: plays the rendered pieces, a level's bed of sound under them (AU-17) and one-shot sounds through Web Audio; unlocked by the first tap ([ADR-0003](../../../specs/adr/0003-audio-synthesis.md))                             |
| `storage.ts`        | Remembers the music toggle under `jjg-music` ([A-01](../../../specs/06-architecture.md)); runs on where storage is refused. Every storage name starts with `jjg-` ([ADR-0004](../../../specs/adr/0004-pages-from-this-repository.md) R-2) |
| `service-worker.ts` | Registers the generated service worker: offline play; the page network first, a new version takes over as soon as it has downloaded ([A-03](../../../specs/06-architecture.md))                                                           |
| `boot.ts`           | Never a silent blank screen: hides the "did not start" line once the game draws, writes an error over the game ([A-04](../../../specs/06-architecture.md))                                                                                |
