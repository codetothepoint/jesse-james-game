# Engine

Drawing and timing, with no game rules and no imports outside this folder.

| File             | What                                                                |
| ---------------- | ------------------------------------------------------------------- |
| `color.ts`       | `Rgb`, `hex()`, `mix()`, Bayer ordered-dither thresholds            |
| `framebuffer.ts` | `Framebuffer`: RGBA bytes at game resolution; pixel, rect, dither   |
| `present.ts`     | `Presenter`: copies the framebuffer to the canvas; `integerScale()` |
| `loop.ts`        | Fixed-step loop: `startLoop()`, and `stepsFor()` for tests          |

Pass 1 adds what the spike's engine had (polygons, rotation, bitmap text); see [the spike](../../../docs/prior-art/spike/README.md). Tests: [tests/](../../tests/README.md).
