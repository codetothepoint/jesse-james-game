# Scripts

Generate assets from code: images into `public/`, binary assets into [`assets/`](../assets/README.md), and TypeScript data into [`src/generated/`](../src/generated/README.md). Run with Node 22.18 or newer, which runs TypeScript directly.

| Script            | Run             | Makes                                                                                                     |
| ----------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| `render-icons.ts` | `npm run icons` | `public/icons/*.png`, drawn with the game's own framebuffer (placeholder art until the icon is specified) |
| `png.ts`          | –               | PNG encoder used by the other scripts, so no image library is needed                                      |

Pass 1 adds the music generator (ported from the [spike](../../docs/prior-art/spike/README.md)'s `music.py`) and the font builder. Pass 1 also has to choose how audio is encoded: the spike used Python and ffmpeg, neither of which this app depends on yet.

Scripts may import `src/` (the icons are drawn with the engine); `src/` never imports a script.
