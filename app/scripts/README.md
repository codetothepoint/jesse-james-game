# Scripts

Generate assets from code: images into `public/`, binary assets into [`assets/`](../assets/README.md), and TypeScript data into [`src/generated/`](../src/generated/README.md). Run with Node 22.18 or newer, which runs TypeScript directly.

| Script            | Run                           | Makes                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `render-icons.ts` | `npm run icons`               | `public/icons/*.png`, drawn with the game's own framebuffer (placeholder art until the icon is specified)                                                                                                                               |
| `png.ts`          | –                             | PNG encoder used by the other scripts, so no image library is needed                                                                                                                                                                    |
| `build-fonts.py`  | `npm run fonts`               | `src/generated/fonts.ts` from the fonts in `assets/fonts/`. Needs Python 3 and Pillow; the output is committed, so only a font change needs it                                                                                          |
| `build-art.py`    | `npm run art`                 | `src/generated/art.ts` from `assets/art/`: the stakeout scene cut into ground, Bob and Frank, the portraits reduced to AR-19, and the map's tiles and figures on the scene's colours (AR-28 to AR-30). Needs Python 3, Pillow and NumPy |
| `swap-hat.py`     | `python3 scripts/swap-hat.py` | `assets/art/ch-02-jesse/portrait.png`: one test portrait's face with another's hat (AR-26). Needs Python 3, Pillow and NumPy; the output is committed                                                                                   |

Music needs no script: the game synthesises it at start-up ([ADR-0003](../../specs/adr/0003-audio-synthesis.md)).

Scripts may import `src/` (the icons are drawn with the engine); `src/` never imports a script.
