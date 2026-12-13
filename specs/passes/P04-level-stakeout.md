# P04 Level: the stakeout

Status: In progress (2026-12-13)

The first [level pass](README.md#a-level-pass): the stakeout (LV-03, [F06](../features/F06-level-stakeout.md)), whole, with its intro and outro cut scenes and their title cards, playable from the level picker.

The owner (2026-12-13), after the look work: "I feel like we need to start building one of the levels." He agreed the stakeout comes first and gave its design the same day, quoted in [F06](../features/F06-level-stakeout.md). That design is built as written.

## Before P03 is done

P03 is still Proposed: its choices (palette, card font, vignette, the cast's art) are made, but the frame does not wear them yet. This pass builds the stakeout in them and leaves the frame's placeholders (the menu, the picker, the stand-in level and its cards) for P03 to restyle. So for a while the game mixes the two looks: the stakeout and its cards in the chosen look, the rest in greys.

## Decisions made in planning

Each follows from the owner's design; each is his to change at the phone check.

- **Swipes.** His design moves Bob with "cardinal swipes", so G-03 now allows a swipe in the four directions in a level that asks for one. Everywhere else a tap is still the only input.
- **The thought bubble is Bob's.** "My cunning!" is Bob's dismay at his own noise, so the bubble rises over Bob, not Frank.
- **"A couple swipes away"** is two squares or fewer from Frank, counting across plus down.
- **Frank shifts** 2 px to one side and back at each snap; his square does not change, so the goal does not move.
- **The map is data** (F06-R17): the owner asked that the mechanics work with any map design, so the layout lives in one file and any layout that follows the rules plays.
- **The objective card** closes on the player's first tap or swipe after the guard, and that swipe does not move Bob.
- **"Scram"** is American slang of about 1928, too late for 1881, so Frank's last card says the same thing in period words.
- **Music waits.** The owner (2026-12-13): "We can work on the music later." Until then the level and its cut scenes play the frame's loop, *Dust on the Frame*, against the level-pass rule that a level ships with its music. The snap is the level's one sound of its own (AU-15).

## Waiting on the owner

Asked in this pass, one at a time; the build goes on with what does not depend on them.

- **Colours** ([OQ-19](../open-questions.md)), answered 2026-12-13: the level in Retro Diffusion's full colour, the same across intro, play and outro; every card in AR-19's eight colours.
- **The title card standard** ([OQ-20](../open-questions.md)): answered 2026-12-13 (F03-R14); the face is ours to pick, now the Book face (AR-21).
- **Bob's thought bubble phrases** (TX-39 to TX-44, TX-49, TX-50): eight placeholders, which the owner will rewrite (2026-12-13).
- **The top-down art** ([OQ-21](../open-questions.md)): generating the map's tiles and the two figures seen from above with Retro Diffusion spends his plan. Drawn meanwhile in code (AR-30).
- **The outro's words** (TX-45 to TX-47): drafted for his review.

## Goal

From the level picker, the stakeout plays whole on the phone: Bob inches forward and Frank shifts, Bob's card, the objective card, the sneak from the bottom of the map to Frank with swipes, twigs that snap, Frank shifting and Bob's thought bubbles, the quiet end, and Frank's outro cards; then play goes on to the next level.

## Demo

On Android and iPhone, held sideways, at `https://codetothepoint.github.io/jesse-james-game/`:

1. Tap LEVELS. The picker lists "The stakeout" first, then the stand-in picture level. Tap "The stakeout".
2. The intro: the woods from behind Bob, Frank crouched far off at the edge of the cut. Bob inches forward; Frank shifts. Tap after half a second to skip to the next shot.
3. Bob's card: his portrait and his two lines. Tap to move on, or wait.
4. The map from above, with the objective card over it. Swipe once: the card closes and Bob stays.
5. Swipe up, down, left and right: Bob steps one square each time. Swipe into a rock, bush or tree: he turns and stays.
6. Step on a twig: a snap, the twig breaks, Frank shifts, and "My cunning!" rises over Bob. Snap more twigs: the phrases go round in order.
7. Come within two squares of Frank: everything stops, and a second later the outro plays: Frank turns, then his card, Bob's card and Frank's last card.
8. Play goes straight on to the stand-in picture level's intro. Tap START on the menu: the stakeout plays first.

## Spec scope

| Document | Change in this pass |
|---|---|
| [01-design-rules.md](../01-design-rules.md) | G-03: a level may ask for swipes in the four directions |
| [02-game-flow.md](../02-game-flow.md) | LV-03 built; the stakeout first in the picker and the game |
| [features/F06](../features/F06-level-stakeout.md) | Written in full from the owner's design |
| [features/F03](../features/F03-cards.md) | F03-R14 the title card standard (proposed), F03-R15 the portrait card |
| [features/F13](../features/F13-main-menu.md) | The picker lists two levels |
| [03-art-direction.md](../03-art-direction.md) | AR-28 the stakeout scene, AR-29 portraits on cards, AR-30 the map from above, AR-31 the thought bubble |
| [04-audio.md](../04-audio.md) | AU-15 the snap |
| [05-text.md](../05-text.md) | TX-36 to TX-48, the stakeout's words |
| [open-questions.md](../open-questions.md) | OQ-19 to OQ-21 |

Out of scope: the level's music; restyling the frame (P03); every other level.

## Work items

### P04-W1 Swipes

- **Read:** G-03, F06-R2, F06-AC9, `app/src/platform/input.ts`.
- **Deliverables:** the platform reports a swipe (direction) when a touch lifts having moved 8 game pixels or more; a tap still reports on touch-down. `Scene` gains `swipe(dir)`. The frame passes swipes to the screen on show.
- **Covers:** G-03, F06-R2, F06-AC9.

### P04-W2 Art into the game

- **Read:** AR-26, AR-28, AR-29, `app/scripts/README.md`.
- **Deliverables:** `app/scripts/build-art.py` turns the kept PNGs (the stakeout scene, Bob's and Frank's portraits) into `app/src/generated/art.ts`, the scene in full colour and the portraits reduced to AR-19 for cards (OQ-19); the engine draws an image from that data.
- **Covers:** AR-28, AR-29.

### P04-W3 The stakeout's rules

- **Read:** F06-R2 to F06-R5, F06-R11 to F06-R16, the layout.
- **Deliverables:** `app/src/game/stakeout.ts`: the map, steps, blocking, twigs, snaps, Frank's shift, the bubble's phrases, the objective card, the end. Tests named by ID.
- **Covers:** F06-R2 to F06-R5, F06-R11 to F06-R16, F06-AC1, AC2, AC4 to AC8, AC10.

### P04-W4 The title card standard and the card font

- **Read:** F03-R14, F03-R15, AR-21, AR-29.
- **Deliverables:** the Book face (AR-21) in `generated/fonts.ts` by script; title cards with and without a portrait; the card's time from its characters; the fade.
- **Covers:** F03-R14, F03-R15, AR-21, AR-29.

### P04-W5 Drawing the map, the snap, the cut scenes

- **Read:** AR-28, AR-30, AR-31, AU-15, F06-R7 to F06-R10.
- **Deliverables:** the map, the figures, the bubble and the objective card drawn; the intro and outro shots; the snap sound; the stakeout in the level list ahead of the stand-in.
- **Covers:** AR-28, AR-30, AR-31, AU-15, F06-R7 to F06-R10, F06-AC3, FL-20.

### P04-W6 Review fixes

From the adversarial review below.

## Review

Not run yet.

## Phone check

Not run yet.
