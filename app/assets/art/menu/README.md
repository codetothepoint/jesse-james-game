# The main menu's art

The shoot-out scene behind the main menu ([AR-32](../../../../specs/03-art-direction.md), [F13](../../../../specs/features/F13-main-menu.md)): Jesse in mid-leap firing two revolvers, a burning depot, a locomotive and horses at sunset. The excitement is the joke: the game itself is quiet.

| File         | Holds                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `scene.png`  | The owner's pick of 2026-12-13, 320 x 180                                                                                            |
| `scene.json` | Its record (AR-26): the request, prompt, style and reference                                                                         |
| `wide.png`   | The scene widened to 512 x 256 by outpainting, `scene.png` unchanged at (96, 48); its edges fill the housing round the screen (A-02) |
| `wide.json`  | Its record: the request, prompt, settings and its seam                                                                               |

[`scripts/build-art.py`](../../../scripts/build-art.py) writes `wide.png` to `src/generated/art.ts` as `MENU_SCENE` (placed so its middle is `scene.png`) and cuts the train's steam from `scene.png` as `MENU_STEAM`.
