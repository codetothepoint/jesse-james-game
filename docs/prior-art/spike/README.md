# Art and music spike (2026-12-05)

Evidence, not the game: it showed that the look and sound work before any spec was written. The owner played it as a private mockup and liked it ("captures the spirit"). Pass 1 ([P01](../../../specs/passes/P01-walking-skeleton.md)) specifies what it does and rebuilds it properly in `app/`.

Copied here frozen, as it was after its third round. Not built, linted, or tested by this repository.

## What is here

| Path | What |
|---|---|
| `src/engine.js` | Software framebuffer: dither, polygons, rotation, bitmap text |
| `src/scene.js` | Wall, horse picture, glass reflection (Robert Ford, window, sofa), the pointing hand |
| `src/screens.js` | Title screen and credits |
| `src/game.js` | Tap, overshoot, win, monologue cards, credits loop |
| `src/index.template.html` | The page around the canvas |
| `tools/music.py` | Two original NES-style pieces (2 pulse, triangle, noise), written in the scene's mood; they do not quote the film's score |
| `tools/render-stills.js`, `tools/build.js`, `tools/make_fonts.py` | Stills, the single-page bundle with audio inlined, the bitmap font generator |
| `stills/` | Native 180 x 320 renders: title card, title screen, the level (aim and sofa) |

## Not copied

- `src/fonts.js` (118 KB, generated) and the font files it came from: Jersey 10, Micro 5, Pixelify Sans and Jacquarda Bastarda 9, all Google Fonts under the SIL Open Font License. The pass that needs fonts adds the chosen ones under `app/assets/` with their licence.
- The MP3s and the built page. `tools/music.py` regenerates the music.

## What the owner said

- Round 1: loved it; the blackletter font was very hard to read; title cards went by far too fast; the music was great.
- Round 2: music was silent in that build; card font should be bigger.
- Round 3 (final): Jersey 10 throughout, card font about 25% bigger, cards about 11 seconds, music inlined in the page.

Whether the shipped game uses the film's real themes or original pieces like these is open (OQ-01).
