# The stakeout's art

The stakeout scene ([AR-28](../../../../specs/03-art-direction.md)), the ground of the level's intro and outro shots ([F06](../../../../specs/features/F06-level-stakeout.md)).

| File         | Holds                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------- |
| `scene.png`  | The owner's pick of 2026-12-13, from behind Bob's shoulder with Frank far off, 320 x 180 |
| `scene.json` | Its record (AR-26): where it came from and the request that made it                      |

[`scripts/build-art.py`](../../../scripts/build-art.py) cuts Bob and Frank out of it, so each can move a pixel, and writes the result to `src/generated/art.ts`.
