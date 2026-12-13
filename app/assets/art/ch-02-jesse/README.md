# Jesse James reference set

Jesse James's images ([CH-02](../../../../specs/characters/CH-02-jesse-james.md)), generated with Retro Diffusion on 2026-12-13 (AR-26). Back to [art](../README.md).

| File                   | What it is                                                                                                                                                                                                      | Record            |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `portrait.png`         | Head and shoulders, 128 x 128: the face of test A with the hat of test B, as the owner chose on 2026-12-13 ("The first portion with the second hat"), put together by [swap-hat.py](../../../scripts/README.md) | `portrait.json`   |
| `full-front.png`       | The full figure facing the viewer, 64 x 64 canvas, figure 62 px tall, made from the portrait                                                                                                                    | `full-front.json` |
| `turnaround-input.png` | `full-front.png` centred on a 96 x 96 transparent canvas, the input to the rotate tool                                                                                                                          | `turnaround.json` |
| `turnaround-sheet.png` | Eight views in a 3 x 3 grid of 96 x 96 cells (front and back three-quarters, sides, back), made from the full figure with the rotate tool                                                                       | `turnaround.json` |

Known issues, recorded so they can be fixed in a later round:

- The collar folds down in the portrait; CH-02 asks for a stiff wing collar.
- The hands in the back view are a few white pixels.

Licence: generated for this game from its own descriptions and a public-domain photo ([refs/](../../../../specs/characters/refs/README.md)).
