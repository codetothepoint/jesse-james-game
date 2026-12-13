# Bob Ford reference set

Bob Ford's images ([CH-01](../../../../specs/characters/CH-01-bob-ford.md)), generated with Retro Diffusion on 2026-12-13 (AR-26). Back to [art](../README.md).

| File                   | What it is                                                                                                                                | Record            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `portrait.png`         | Head and shoulders, 128 x 128, locked by the owner on 2026-12-13 ("Nailed it! Let's make the full set")                                   | `portrait.json`   |
| `full-front.png`       | The full figure facing the viewer, 64 x 64 canvas, figure 62 px tall, made from the portrait                                              | `full-front.json` |
| `turnaround-input.png` | `full-front.png` centred on a 96 x 96 transparent canvas, the input to the rotate tool                                                    | `turnaround.json` |
| `turnaround-sheet.png` | Eight views in a 3 x 3 grid of 96 x 96 cells (front and back three-quarters, sides, back), made from the full figure with the rotate tool | `turnaround.json` |

Known issues, recorded so they can be fixed in a later round:

- In `full-front.png` the hair at the sides of the face reads grey; Bob's hair is dark. The side and back views have it dark.
- The rotate tool's front cell has a whitened face, so `full-front.png` is the front view.
- The rotate tool made the top hat's crown lower than in `full-front.png`.

Licence: generated for this game from its own descriptions and a public-domain photo ([refs/](../../../../specs/characters/refs/README.md)).
