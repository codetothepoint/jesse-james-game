# P01 Walking skeleton

Status: In progress (2026-12-05)

## Goal

Every piece of the spike playing together in the app, fresh code from specs: the title, the picture level (tap, your arm, the nudge, overshoot at random until the winning tap, Robert Ford moving in the glass), the monologue cards, the cut and win card, the credits and The End, and both pieces of music. Details get fleshed out in later passes, once the owner has seen it whole.

The owner's go-ahead (2026-12-05): "Let's proceed with pass 1. No need to go nuts with the design, but all the major elements should work as we established in the proof of concept. We'll come back and flesh out the details after we see all the pieces integrated first. Take what you need from the POC, but I would like to see a fresh implementation." He approved building the Draft documents below on that basis; he reviews them with the result.

## Demo

On Android and iPhone, after the owner's deploy ([docs/deploy.md](../../docs/deploy.md)):

1. Open the game. The title shows the dim room, the crooked picture and "Jesse James Adventures".
2. Tap. The level starts and *Dust on the Frame* plays. "TAP THE PICTURE" pulses.
3. Tap the picture. The arm reaches, the picture swings past level to the other side. A card appears after the first nudge, and again after the 4th, 7th, 10th and 13th; each stays about 11 s, and a tap closes it after about 2.5 s.
4. Watch the glass: Robert Ford moves, lowers the revolver, sits on the sofa, stands and aims again.
5. Keep tapping (14 to 19 nudges). The picture hangs level, the music stops, the screen cuts to black, the win card shows, then "YOU WIN THE GAME".
6. Tap (after about 7.5 s). The credits roll with *The Picture Hangs True*, ending on "The End".
7. Tap. Back to the title, with a fresh crooked picture.

## Spec scope

| Document | Change in this pass |
|---|---|
| [00-vision.md](../00-vision.md), [01-design-rules.md](../01-design-rules.md), [02-game-flow.md](../02-game-flow.md) | Created |
| [F01](../features/F01-title.md), [F02](../features/F02-picture-level.md), [F03](../features/F03-cards.md), [F04](../features/F04-ending.md) | Created from what the spike does |
| [03-art-direction.md](../03-art-direction.md), [05-text.md](../05-text.md) | Created, for these scenes only |
| [04-audio.md](../04-audio.md), [ADR-0003](../adr/0003-audio-synthesis.md) | Created: the spike's two pieces, synthesised in the game |
| [open-questions.md](../open-questions.md), [ADR-0002](../adr/0002-hosting-and-deploy.md) | OQ-01 to OQ-03 answered; ADR-0002 accepted, then superseded by ADR-0004 the same day |
| [ADR-0004](../adr/0004-pages-from-this-repository.md), [OQ-05](../open-questions.md) | Created: GitHub Pages from this repository, deployed on every green push to `main` |

Out of scope: a sound switch, an app icon redesign, accessibility text for the canvas, `06-architecture.md`, more levels.

## Work items

### P01-W1 Specs

- **Deliverables:** the documents above.
- **Done when:** `node tools/check-docs.mjs` passes.

### P01-W2 Engine: drawing and text

- **Read:** [03-art-direction.md](../03-art-direction.md) AR-02, AR-10, AR-11; [app/src/engine/](../../app/src/engine/README.md).
- **Deliverables:** blending, lines, filled polygons and ellipses, rotated blits of a transparent sprite, ramp dither, seeded random; bitmap fonts drawn, measured and wrapped; `app/scripts/build-fonts.py` writes `app/src/generated/fonts.ts` from the OFL fonts in `app/assets/fonts/`.
- **Covers:** AR-02, AR-10, AR-11.
- **Done when:** unit tests for each primitive and font pass; `npm run check` passes.

### P01-W3 Music

- **Read:** [04-audio.md](../04-audio.md), [ADR-0003](../adr/0003-audio-synthesis.md).
- **Deliverables:** `engine/synth.ts`; the two scores in `game/music/`; `platform/audio.ts`.
- **Covers:** AU-01 to AU-10.
- **Done when:** unit tests on the rendered samples (length, level, loop, fades) pass.

### P01-W4 The parlour

- **Read:** [03-art-direction.md](../03-art-direction.md), F02-R1, F02-R2, F02-R11, F02-R12.
- **Deliverables:** wall, picture, glass and Ford, dust and arm drawing in `game/art/`.
- **Covers:** AR-03 to AR-09, F02-R1, F02-R2, F02-R11, F02-R12.
- **Done when:** unit tests check the picture turns about the nail, the reflection stays inside the glass, and the Ford loop.

### P01-W5 Scenes and flow

- **Read:** [02-game-flow.md](../02-game-flow.md), [F01](../features/F01-title.md) to [F04](../features/F04-ending.md), [05-text.md](../05-text.md).
- **Deliverables:** the level rules, the flow from title to The End, the screens, music cues; `main.ts` wired to them; the placeholder removed.
- **Covers:** FL-01 to FL-10, F01, F02, F03, F04, TX-01 to TX-14.
- **Done when:** unit tests named by acceptance criterion pass; browser tests play from the title into the level and through a card on both phone profiles.

### P01-W6 Deploy and phone check

- **Owner:** the one-time setup in [docs/deploy.md](../../docs/deploy.md) (hosting moved to [ADR-0004](../adr/0004-pages-from-this-repository.md); every green push to `main` deploys), and the [phone check](../../docs/phone-check.md) with the demo above. Extra items: music starts on the title tap itself, not a later one, on both phones (AU-07); it plays with the ringer switch off on iPhone (AU-08).

## Review

An adversarial review (2026-12-05) of the build at 59c49d4 found 11 issues. All are resolved on `main`; each fix is its own commit, titled "Review fix: ...".

| # | Finding | Resolution |
|---|---|---|
| 1 | A touch's pointerdown is not a user gesture on Android Chrome, so music could wait for a second tap | Sound also unlocks on pointerup, touchend and click; AU-07 says Android too; the phone check checks music on the title tap |
| 2 | A throw from the audio player (no `AudioContext` on old iPhones) froze the title or stopped the loop | The tap reaches the game first; every audio call is caught; falls back to `webkitAudioContext` |
| 3 | Frames too heavy for phones (7.4 ms title, 4.9 ms level on a desktop), drawn on every animation frame; render steps up to 34 ms | Shadow limited to its box, reflection buffers reused, in-place band blend, draw only when a step ran, echoes and finishing passes as separate steps: 3.5 ms and 3.1 ms; longest render step about 11 ms (one long lead note), which a phone may still feel once while the title shows |
| 4 | The credits piece lacked the spike's 0.4 s fade-in | Added, with AU-06 and a test |
| 5 | F02-R7 and F02-R13 had been changed away from the spike without the owner | F02-R7 is the spike's again (hit judged at the tap). F02-R13 keeps a card earned during a quick second tap, where the spike skipped it: [OQ-04](../open-questions.md) asks the owner |
| 6 | Claimed IDs with no test: the music player, TX-01 to TX-14, title and hint text, a dropped waiting card | Tests for each, including one that reads `05-text.md` itself |
| 7 | The browser tests' clock was not paused; no browser test closed a card | Clock paused with `pauseAt`; the card test now closes the card |
| 8 | Card and ending timing tests were loose by about 0.08 s | They count from the screen's own clock, a step either side |
| 9 | Sleeve 31 to 17 px against AR-09's 30 to 16; stale READMEs on music files | Fixed, with a sleeve test |
| 10 | AR-11, F04-R5, F04-R6 and the flow diagram disagreed with the code or were unclear; the credits jumped 6 px at the hold | Specs reworded; the roll now stops on its own "The End" line |
| 11 | Each piece held in memory twice | The samples are dropped once the `AudioBuffer` exists |

Judgement calls made overnight without the owner, for his review: F02-R13 (OQ-04); F04-R6's roll now stops rather than redrawing "The End" (the spike's 6 px jump); seeded random is mulberry32; sounds start on Android's first tap as on iPhone. The phone preview page used for a first look is a private claude.ai page built from `main`, not the deploy.

## Phone check

Not run yet.
