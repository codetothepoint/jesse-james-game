# Generated

TypeScript data written by a script in [scripts/](../../scripts/README.md), for the game to read: for example the glyph bitmaps of a font, so text can be drawn into the framebuffer.

| File       | Script                                     | Holds                                                                                                                       |
| ---------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `fonts.ts` | `scripts/build-fonts.py` (`npm run fonts`) | The stock menu face (AR-13) and the Book face (AR-21), from [specs/03-art-direction.md](../../../specs/03-art-direction.md) |
| `art.ts`   | `scripts/build-art.py` (`npm run art`)     | Images as a palette and indices: the stakeout scene, map and portraits, the menu scene (AR-28 to AR-30, AR-32)              |

- Every file starts with a comment naming the script that wrote it, and is committed with that script.
- Never edit a file here by hand; change the script and run it again.
- Files here import nothing. `game/` may import them; see the layers table in [src/README.md](../README.md).
