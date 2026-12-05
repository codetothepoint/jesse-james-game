# Scripts

Generate assets from code. Run with Node 22.18 or newer, which runs TypeScript directly.

| Script            | Run             | Makes                                                                                                     |
| ----------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| `render-icons.ts` | `npm run icons` | `public/icons/*.png`, drawn with the game's own framebuffer (placeholder art until the icon is specified) |
| `png.ts`          | –               | PNG encoder used by the other scripts, so no image library is needed                                      |

Pass 1 adds the music generator (ported from the [spike](../../docs/prior-art/spike/README.md)'s `music.py`) and the font builder.
