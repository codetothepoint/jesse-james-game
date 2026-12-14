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
- **Music and sound are ours to pick.** The owner first set music aside (2026-12-13, "We can work on the music later"), then left the soundtrack and the effects to us the same evening (quoted in F06's Music). So the level ships with its own piece, _Brush and Rail_ (AU-16), one piece through the intro, play and outro; the woods (AU-17); footsteps (AU-18); the snap (AU-15); and the buzz of Bob's mind (AU-19). All are his to change at the phone check.

## Waiting on the owner

Asked in this pass, one at a time; the build goes on with what does not depend on them.

- **Colours** ([OQ-19](../open-questions.md)), answered 2026-12-13: the level in Retro Diffusion's full colour, the same across intro, play and outro; every card in AR-19's eight colours.
- **The title card standard** ([OQ-20](../open-questions.md)): answered 2026-12-13 (F03-R14); the face is ours to pick, now the Book face (AR-21).
- **Bob's thought bubble phrases** (TX-39 to TX-44, TX-49, TX-50): eight placeholders, which the owner will rewrite (2026-12-13).
- **The top-down art** ([OQ-21](../open-questions.md), answered): the owner said "Yes, up to $2" of Retro Diffusion; the map is drawn from generated tiles and the figures from the locked turnarounds (AR-30).
- **The outro's words** (TX-45 to TX-47): drafted for his review; reviewed 2026-12-14, with "grit" for "sand" in TX-46.

## Goal

From the level picker, the stakeout plays whole on the phone: Bob inches forward and Frank shifts, Bob's card, the objective card, the sneak from the bottom of the map to Frank with swipes, twigs that snap, Frank shifting and Bob's thought bubbles, the quiet end, and Frank's outro cards; then play goes on to the next level.

## Demo

On Android and iPhone, held sideways, at `https://codetothepoint.github.io/jesse-james-game/`:

1. Tap LEVELS. The picker lists "The stakeout" (the only level since P04-W12). Tap it.
2. The intro: the woods from behind Bob, Frank crouched far off at the edge of the cut. Bob inches forward; Frank shifts. Tap after half a second to skip to the next shot.
3. Bob's card: his portrait and his two lines. Tap to move on, or wait.
4. The map from above, with the objective card over it. Swipe once: the card closes and Bob stays.
5. Swipe up, down, left and right: Bob steps one square each time. Swipe into a rock, bush or tree: he turns and stays.
6. Step on a twig: a snap, the twig breaks, Frank shifts, and Bob's first phrase rises over him, with a low buzz. Snap more twigs: the phrases go round in order. Each step shuffles through leaves; the woods and the level's own piece play throughout.
7. Come within two squares of Frank: everything stops, and a second later the outro plays: Frank turns, then his card, Bob's card and Frank's last card.
8. Play goes straight on to the final cut scenes and the credits. Tap START on the menu: the stakeout plays first.

## Spec scope

| Document                                          | Change in this pass                                                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [01-design-rules.md](../01-design-rules.md)       | G-03: a level may ask for swipes in the four directions                                                |
| [02-game-flow.md](../02-game-flow.md)             | LV-03 built; the stakeout first in the picker and the game                                             |
| [features/F06](../features/F06-level-stakeout.md) | Written in full from the owner's design                                                                |
| [features/F03](../features/F03-cards.md)          | F03-R14 the title card standard (proposed), F03-R15 the portrait card                                  |
| [features/F13](../features/F13-main-menu.md)      | The picker lists two levels                                                                            |
| [03-art-direction.md](../03-art-direction.md)     | AR-28 the stakeout scene, AR-29 portraits on cards, AR-30 the map from above, AR-31 the thought bubble |
| [04-audio.md](../04-audio.md)                     | AU-15 the snap, AU-16 _Brush and Rail_, AU-17 the woods, AU-18 footsteps, AU-19 Bob's mind             |
| [05-text.md](../05-text.md)                       | TX-36 to TX-48, the stakeout's words                                                                   |
| [open-questions.md](../open-questions.md)         | OQ-19 to OQ-21                                                                                         |

Out of scope: restyling the frame (P03); every other level.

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

### P04-W7 The level's music and sounds

- **Read:** AU-14 to AU-19, F06-R18.
- **Deliverables:** _Brush and Rail_ in `app/src/game/music/`; the woods, the shuffle and the buzz in `app/src/game/sounds.ts`, with the voices they need in the synthesiser; the flow's cues for the level's piece and the woods; a second channel in the player for the woods. Tests named by ID.
- **Covers:** AU-14 to AU-19, F06-R18, F06-AC12, F06-AC13.

### P04-W6 Review fixes

From the adversarial review below.

- **Read:** the review's findings.
- **Deliverables:** the tests that were missing (F06-AC2 with real snaps, F06-AC3 through the flow, F06-R16 on a second start); the vignette's mask, the pop-up card and wrapped words worked out once instead of every frame; the bubble placed under Bob when there is no room above (AR-31); a sound played again starts over (AU-19); the spec made to say what the code does where the review found it silent (AR-28, AR-30, AR-31, F03-R14, F06-R5, F06-R7, F06-R17).
- **Covers:** F06-AC2, F06-AC3, F06-R16, AR-28, AR-30, AR-31, F03-R14, AU-19, F06-R5, F06-R7, F06-R17.

### P04-W8 Menu, Resume, Start new game

Asked by the owner on 2026-12-13, after the stakeout went live: "We need a way to get back to the main menu from anywhere in the game." Not a level item, but small and asked for now, so it rides in this pass.

- **Read:** F13-R10 to F13-R13, FL-28, FL-29, TX-17, TX-51, TX-52.
- **Deliverables:** the MENU button on every screen of play; the pause, RESUME and START NEW GAME in the flow and the menu; unit tests and an end-to-end check named by ID.
- **Covers:** F13-R2, F13-R4, F13-R9 to F13-R13, F13-AC7 to F13-AC10, FL-28, FL-29.

### P04-W9 The main menu's scene

Asked by the owner on 2026-12-13: an exciting main-menu picture of Jesse in a shoot-out, then "go ahead and add this straight into the game. I want to see it in context". It rides in this pass, like P04-W8, and is the first part of "We'll have to adjust the design".

- **Read:** F13-R1, F13-R2, AR-32, TX-53.
- **Deliverables:** the scene in `app/assets/art/menu/` with its record; the scene, the outlined title and the menu's words down the left in the main menu; tests named by ID.
- **Covers:** F13-R1, F13-R2, F13-AC1, AR-32, TX-53.

### P04-W10 The scene widened

The owner wants the picture to fill his Pixel 10 Pro Fold held sideways while folded (its outer screen is 2364 x 1080, 20:9, wider than 16:9) with room at the top for the title.

- **Read:** AR-32, A-02.
- **Deliverables:** the widened scene (outpainting, request d3fb6bb8-3766-5814-8754-60a59bf130a9) in `app/assets/art/menu/` with its record; the scene moved down 16 px on the screen; `platform/backdrop.ts`, a second canvas behind the screen that shows the wide scene round it while the main menu shows; unit tests.
- **Covers:** A-02, AR-32, F13-R1.

### P04-W11 The train's steam moving

The owner: "let's make the steam from the train slowly billow out on a loop so the image has some motion".

- **Read:** AR-32.
- **Deliverables:** the steam cut from the scene by `build-art.py`; its slow ripple in the main menu; a unit test.
- **Covers:** AR-32.

### P04-W12 The stand-in picture level taken out

The owner (2026-12-13): "remove the place holder picture frame level".

- **Read:** F02, FL-22, F13-R8, F13-R10.
- **Deliverables:** the stand-in level, its screen, its words and its drawing gone from the app; the stakeout's outro goes straight on to the final cut scenes; tests that played through the stand-in play through the stakeout instead.
- **Covers:** F02, FL-22, FL-23, F13-R8, F13-R10, F13-AC7, TX-22 to TX-27, AR-15.

### P04-W13 MENU as a chevron

The owner (2026-12-13): "The menu button should be a bit smaller and should only show a discreet leftward pointing chevron. No text."

- **Read:** F13-R10, AR-33.
- **Deliverables:** the chevron in place of the MENU button, with its smaller tap area; tests named by ID.
- **Covers:** F13-R10, AR-33, TX-52.

### P04-W14 The map reworked

The owner's feedback of 2026-12-14 on the stakeout's map: "The contrast between the map and the two figures is not enough to clearly see where the player is. The map is way too "grid" looking. It should have more of an organic look with less clutter. Each twig should be unique and there should not be a path that avoids twigs entirely. You should always step on at least one twig to get to Frank."

- **Read:** AR-30, AR-20, F06-R3, F06-R17, the layout.
- **Deliverables:** a new, sparser layout with a line of brush across it whose gaps are twigs; the continuous ground field, the outlined figures and the twigs' colours from `build-art.py` (no new Retro Diffusion art); objects nudged and mirrored per square; each twig drawn from its own seed; no vignette on the map; unit tests (F06-AC4 reversed, every twig unlike the others).
- **Covers:** AR-20, AR-30, F06-R3, F06-AC4.

### P04-W15 The menu's words against the left edge

The owner (2026-12-13): "The menu items should float to the left with a margin on the left of the text."

- **Read:** A-02, F13-R1, F13-R2.
- **Deliverables:** on the main menu the screen sits against the left edge of the safe area; the game is told the housing's width and moves the scene, steam and title right by half of it; unit tests; the browser tests' menu check follows the shift.
- **Covers:** A-02, F13-R1, F13-R2.

### P04-W16 The menu's lettering

The owner (2026-12-13): "The title and menu font is very bland. Let's spice is up a bit without losing the 8-bit charm."

- **Read:** AR-32, AR-34, F13-R1, F13-R2.
- **Deliverables:** the Poster face drawn in `app/assets/fonts/posterface.py` and built into `generated/fonts.ts`; the title and the menu's words drawn in it with AR-34's colours, shadow and edge; the buttons' boxes widened to 128 px for the wider words; unit tests.
- **Covers:** AR-32, AR-34, F13-R1, F13-R2.

### P04-W17 The menu's scene repainted

The owner (2026-12-13), on the menu's scene: remove the seam, the railroad tracks and the billow of dust under Jesse, and "pull the elements of the image slightly apart so they have a little bit more breathing room".

- **Read:** AR-26, AR-32.
- **Deliverables:** the repainted `wide.png` and `scene.png` in `app/assets/art/menu/` with their records and the collage that fed the pass (`source/`); the steam's box moved to the new train in `scripts/build-art.py`; the steam's wave starts at the new stack; unit tests.
- **Covers:** AR-26, AR-32.

### P04-W18 The depot's fire and smoke move

The owner (2026-12-13): "Let's also animate the flames and smoke coming off the roof of the building."

- **Read:** A-02, AR-32.
- **Deliverables:** the flames and the roof smoke cut from `wide.png` as two layers by `scripts/build-art.py`; on the main menu they ripple in steps, 8 a second, on the screen and in the housing round it, which is redrawn once a step; unit tests.
- **Covers:** A-02, AR-32.

### P04-W19 Every screen fills the Pixel

The owner (2026-12-14): "Just to be clear, the intro, outro, and game play should all fit the dimensions of my Pixel".

- **Read:** A-02, AR-20, AR-28, AR-30.
- **Deliverables:** the housing round the screen goes on with every screen's picture: the map's ground field and rails during the stakeout's play, the stakeout shots mirrored under one wide vignette, and every other screen's edge colours carried out; redrawn only when that picture changes; unit tests.
- **Covers:** A-02, AR-20.

### P04-W20 The MENU chevron at the phone's top-left corner

The owner (2026-12-14): "One thing we can change now is the position of the return to menu chevron. It should float to the top left instead of sitting at a fixed position."

- **Read:** F13-R10, AR-33, A-02.
- **Deliverables:** the chevron and its tap area counted from the safe area's top-left corner, so with housing beside the centred screen they sit in the housing, drawn over its picture, and a tap there opens the menu; unit tests.
- **Covers:** F13-R10, AR-33, A-02.

## Later: the owner's notes of 2026-12-14

Recorded, not yet worked on. The owner (2026-12-14): "Getting better. I'm not terribly happy with how those changes turned out ... It's fine for now and we can come back to this later."

- **Smearing on the left edge.** "The intro and game play of the stakeout level didn't turn out great. There is a smearing along the left edge." Likely the housing fill of P04-W19 (A-02): the stakeout shots mirrored at the screen's edges, Bob's coat reflected on the left, and the map's ground field carried on past its 400 px. A painted scene wider than 320 x 180 for the shots, and a wider map, would replace the mirror and the carried edges.
- **The map, reimagined.** "The map needs a complete reimagining ... I might draw out a map by hand and have you work from that. But that can wait for later." The layout is data (F06-R17, `stakeout-layout.ts`), so a hand-drawn map can be worked from when it comes.
- **Jesse's face on the menu.** "The menu background is better, but Jesse's face is way off. It looks like a zombie face!" The repaint of P04-W17 (AR-32) changed his face; a later pass repaints or restores it, from his locked portrait (CH-02).

## Review

Run 2026-12-13 on commits 9de9d27 to deed6a4 by a second agent, read-only. No break of a requirement at runtime; `check`, `check-docs` and a rebuild of the generated files all clean. Findings and what was done (P04-W6):

1. F06-AC2, F06-AC3, F06-R16 not really tested: fixed, tests added.
2. Work every frame on the phone (a new pop-up framebuffer, the vignette's maths, re-wrapping words): fixed, each worked out once.
3. The bubble covered Bob's head near the top of the map, and AR-31 said 4 px where the code left 12: AR-31 now gives the 12 px and puts the bubble under Bob when there is no room above; coded.
4. The objective card's rule 4 px in and its dissolve over the map were not in F03-R14: written into F03-R14 and AR-31.
5. Frank's turn at 1.5 s was not in the spec, and "face the way Bob came" asked for a front view the scene does not have: AR-28 and F06-R7 now say what is drawn.
6. Swipe length measured on the larger axis: F06-R2 already says so; no change.
7. Two buzzes could overlap: a sound played again now starts over (AU-19).
8. A bubble may run out during the end hold: allowed, written into F06-R5.
9. A bad layout throws at start-up: F06-R17 now says the unit tests are what stop it reaching a player.
10. Figures stood 1 px above their square's bottom row: now on it (AR-30).

## Phone check

The stakeout's demo: not run yet.

P04-W8, 2026-12-13, on the owner's Android phone in Chrome: MENU, RESUME and START NEW GAME work. The owner: "Cool! That works. We'll have to adjust the design, but it works". The design change is to come.
