# The main menu's art

The shoot-out scene behind the main menu ([AR-32](../../../../specs/03-art-direction.md), [F13](../../../../specs/features/F13-main-menu.md)): Jesse in mid-leap firing two revolvers, a burning depot, a locomotive and horses at sunset. The excitement is the joke: the game itself is quiet.

| File         | Holds                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `scene.png`  | The middle 320 x 180 of `wide.png`, at (96, 48); the owner picked the first scene on 2026-12-13                             |
| `scene.json` | Its record (AR-26), with the first scene's request, prompt, style and reference                                             |
| `wide.png`   | The scene, 512 x 256, repainted on 2026-12-14 (no seam, tracks or dust); its edges fill the housing round the screen (A-02) |
| `wide.json`  | Its record: the repaint's request, prompt and settings                                                                      |

[`scripts/build-art.py`](../../../scripts/build-art.py) writes `wide.png` to `src/generated/art.ts` as `MENU_SCENE` (placed so its middle is `scene.png`) and cuts the train's steam from `scene.png` as `MENU_STEAM`.

[`source/`](source/README.md) holds the collage that fed the repaint.
