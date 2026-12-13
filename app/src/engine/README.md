# Engine

Drawing and timing, with no game rules and no imports outside this folder.

| File             | What                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `color.ts`       | `Rgb`, `hex()`, `mix()`, Bayer thresholds, `shade()` (dithered colour ramps)                                                       |
| `framebuffer.ts` | `Framebuffer`: RGBA bytes; pixels, blend, lines, polygons, ellipses, rotated sprite blits                                          |
| `font.ts`        | Bitmap fonts: draw, measure, wrap. Glyph data comes from `generated/` through the game layer                                       |
| `random.ts`      | `Random` type, seeded generator, `between()`                                                                                       |
| `present.ts`     | `Presenter`: copies the framebuffer to the canvas; `integerScale()`                                                                |
| `loop.ts`        | Fixed-step loop: `startLoop()`, and `stepsFor()` for tests                                                                         |
| `image.ts`       | `Picture`: an indexed image from `generated/`, drawn (or mirrored) into a framebuffer; the ordered dissolve to black; the vignette |
| `synth.ts`       | NES-style synthesiser: a score of notes in, mono samples out ([ADR-0003](../../../specs/adr/0003-audio-synthesis.md))              |

A new framebuffer is transparent, so an off-screen one serves as a sprite. Tests: [tests/](../../tests/README.md).
