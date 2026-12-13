# Assets

Binary files the game ships, and source files the scripts read. A file here ships only if `src/platform/` imports it.

| Folder                    | Holds                                                                                | Ships                                                     |
| ------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| [fonts/](fonts/README.md) | The OFL font the bitmap face is made from                                            | No: only the glyph bitmaps in `src/generated/fonts.ts` do |
| [art/](art/README.md)     | Art generated with Retro Diffusion, with a record of how each image was made (AR-26) | Not yet                                                   |

- Only `src/platform/` loads them, by URL (a Vite `?url` import), so the build fingerprints and precaches them. Game logic never imports a file here; data it reads, such as glyph shapes, goes to [src/generated/](../src/generated/README.md).
- Their file types must be in `SHIPPED_EXTENSIONS` in `src/app.ts`, or the build check refuses them.

- Each subfolder (for example `fonts/`) gets its own README listing every file, where it came from, and its licence.
- A generated asset is committed next to its README and made by a script in [scripts/](../scripts/README.md); the README names the script. Never edit a generated file by hand.
- Nothing from the film (music, images, dialogue) goes here. The music is original (OQ-01, [open-questions.md](../../specs/open-questions.md)).
