# Music

The game's pieces, written as notes ([specs/04-audio.md](../../../../specs/04-audio.md)). The engine's synthesiser turns them into samples ([ADR-0003](../../../../specs/adr/0003-audio-synthesis.md)).

| File                        | What                                                                    |
| --------------------------- | ----------------------------------------------------------------------- |
| `chords.ts`                 | Chords and the music-box arpeggio figures the pieces share              |
| `brush-and-rail.ts`         | AU-16, the stakeout's piece                                             |
| `dust-on-the-frame.ts`      | AU-04, the frame's loop                                                 |
| `the-picture-hangs-true.ts` | AU-06, the ending's piece                                               |
| `index.ts`                  | `SCORES`, `SAMPLE_RATE`, `renderPieces`, and `RENDER_ORDER` for main.ts |

Tests: `tests/unit/music.test.ts`, `tests/unit/stakeout-sound.test.ts`.
