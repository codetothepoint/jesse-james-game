# Art

Images generated with Retro Diffusion, kept as [AR-26](../../../specs/03-art-direction.md) says: each kept PNG is committed with a JSON record beside it (prompt, style, size, seed, reference files, request id), so it can be traced and made again. Nobody edits a PNG here by hand; scripts in [scripts/](../../scripts/README.md) may cut, crop, scale or limit one to AR-19's colours into `public/` or `src/generated/art.ts`. The stakeout's art (its scene, its map and the figures of Bob and Frank) and the main menu's scene ship so far.

| Folder                                                          | Holds                                                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [ch-01-bob/](ch-01-bob/README.md)                               | Bob Ford's reference set ([CH-01](../../../specs/characters/CH-01-bob-ford.md))                         |
| [ch-02-jesse/](ch-02-jesse/README.md)                           | Jesse James's reference set ([CH-02](../../../specs/characters/CH-02-jesse-james.md))                   |
| [ch-03-frank/](ch-03-frank/README.md)                           | Frank James's reference set ([CH-03](../../../specs/characters/CH-03-frank-james.md))                   |
| [ch-04-charley/](ch-04-charley/README.md)                       | Charley Ford's reference set ([CH-04](../../../specs/characters/CH-04-charley-ford.md))                 |
| [ch-05-ed-miller/](ch-05-ed-miller/README.md)                   | Ed Miller's reference set ([CH-05](../../../specs/characters/CH-05-ed-miller.md))                       |
| [ch-06-wood-hite/](ch-06-wood-hite/README.md)                   | Wood Hite's reference set ([CH-06](../../../specs/characters/CH-06-wood-hite.md))                       |
| [ch-07-dick-liddil/](ch-07-dick-liddil/README.md)               | Dick Liddil's reference set ([CH-07](../../../specs/characters/CH-07-dick-liddil.md))                   |
| [ch-08-telegraph-operator/](ch-08-telegraph-operator/README.md) | The telegraph operator's reference set ([CH-08](../../../specs/characters/CH-08-telegraph-operator.md)) |
| [menu/](menu/README.md)                                         | The shoot-out scene behind the main menu ([AR-32](../../../specs/03-art-direction.md))                  |
| [stakeout/](stakeout/README.md)                                 | The stakeout scene, ground of the level's intro and outro ([AR-28](../../../specs/03-art-direction.md)) |
| [stakeout-map/](stakeout-map/README.md)                         | The stakeout's map tiles from above ([AR-30](../../../specs/03-art-direction.md))                       |

Each character's images are made in the order set in [specs/characters/](../../../specs/characters/README.md): portrait, then full figure and turnaround, then poses per level.
