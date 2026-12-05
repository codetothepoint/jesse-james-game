# Scripts

Generate assets from code: images into `public/`, binary assets into [`assets/`](../assets/README.md), and TypeScript data into [`src/generated/`](../src/generated/README.md). Run with Node 22.18 or newer, which runs TypeScript directly.

| Script            | Run             | Makes                                                                                                                                          |
| ----------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `render-icons.ts` | `npm run icons` | `public/icons/*.png`, drawn with the game's own framebuffer (placeholder art until the icon is specified)                                      |
| `png.ts`          | –               | PNG encoder used by the other scripts, so no image library is needed                                                                           |
| `build-fonts.py`  | `npm run fonts` | `src/generated/fonts.ts` from the fonts in `assets/fonts/`. Needs Python 3 and Pillow; the output is committed, so only a font change needs it |

Music needs no script: the game synthesises it at start-up ([ADR-0003](../../specs/adr/0003-audio-synthesis.md)).

Scripts may import `src/` (the icons are drawn with the engine); `src/` never imports a script.
