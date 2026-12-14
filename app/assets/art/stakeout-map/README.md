# The stakeout's map

Tiles for the stakeout's map seen from above ([AR-30](../../../../specs/03-art-direction.md)), generated with Retro Diffusion on 2026-12-13 under the owner's "Yes, up to $2" ([OQ-21](../../../../specs/open-questions.md)). Back to [art](../README.md). The test sheet and a frame of play are in [docs/samples/stakeout-rd/](../../../../docs/samples/stakeout-rd/README.md).

| File                           | What it is                                                         | Record                           |
| ------------------------------ | ------------------------------------------------------------------ | -------------------------------- |
| `ground-1.png`, `ground-2.png` | Leaf litter on dark earth, 16 x 16, `rd_tile__single_tile`         | `ground-1.json`, `ground-2.json` |
| `rock.png`                     | A mossy boulder, 16 x 16, `rd_tile__tile_object`                   | `rock.json`                      |
| `bush.png`                     | A low bush, 16 x 16, bright green as made; the script recolours it | `bush.json`                      |
| `tree.png`                     | A slender oak, 16 x 32, its foot at the bottom                     | `tree.json`                      |
| `twig.png`                     | A fallen stick, 16 x 16                                            | `twig.json`                      |
| `rails.png`                    | Rails on ballast from above, 16 x 16                               | `rails.json`                     |

[`scripts/build-art.py`](../../../scripts/build-art.py) puts them on the stakeout scene's colours, darkens and lightens them as AR-30 says, lays the two ground tiles into one continuous field of ground, makes the edge and the twig's colours, and scales Bob and Frank down from their turnarounds with an outline round each; the result goes to `src/generated/art.ts`. The game draws each twig from its own seed in those colours (`src/game/stakeout-twig.ts`).

Licence: generated for this game from its own descriptions, with no reference images.
