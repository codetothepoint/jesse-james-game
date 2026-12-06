# P02 The game's frame

Status: In progress (2026-12-06)

## Plumbing only

The owner (2026-12-06): "I don't want anything from the POC in the game. For now, the reference level (leveling the painting) is just a placeholder." He then agreed to split the frame from its look and sound ("Rewrite it that way"), and started the pass: "Start the frame pass. Feel free to use the existing tracks from the POC. Those are good". So P02 builds the game's frame as working plumbing, and nothing in it is final:

- **Placeholders throughout.** Scenes are plain: flat grey shapes on black, no drawn art ([03-art-direction.md](../03-art-direction.md), Placeholders). Text is in one stock font, VT323 (AR-13). Card text is placeholder wording ([05-text.md](../05-text.md)), which P03 and the level passes replace.
- **The POC's two pieces stay.** *Dust on the Frame* (AU-04) and *The Picture Hangs True* (AU-06) are the frame's music until P03 brings the main theme ([04-audio.md](../04-audio.md)). This is the one part of the POC that ships, on the owner's word above.
- **Nothing else from the POC ships.** Its art (the parlour, the glass, Robert Ford, the arm, the dust, every colour of its palette), its fonts (Jersey 10 and Micro 5) and its words (TX-02 to TX-14, the monologue cards among them) leave the game.
- **The picture level is a stand-in.** Its rules stay, so the frame has a level to play through, drawn as plainly as the rest ([F02](../features/F02-picture-level.md)). Its real version is made later, in its own [level pass](README.md#a-level-pass).
- **No look decided here.** Fonts, palette, art style, the main theme (AU-11) and every card's words belong to [P03](P03-look-and-sound.md) and the level passes.

The owner approved building the Draft documents below on that basis ("Start the frame pass"); he reviews them with the result at the phone check, and worked rules are his to change.

## Decisions made in planning

The owner left these to the build ("I trust your best judgement", 2026-12-05). Each is placeholder plumbing that P03 may change.

- **Stock font:** VT323 (SIL Open Font License), one face at 20 px, 8 px a character, 20 px a line: a plain terminal face that does not pass for a chosen look (AR-13).
- **Colours:** five greys on black (AR-14), so nothing reads as a chosen palette.
- **A cut scene is a run of shots.** Each shot is either a title card or an animated shot (a flat block crossing the screen, with a label). A tap after the 0.5 s guard ends the shot on screen and starts the next, so a tap never skips more than one shot (FL-18, FL-19, [F03](../features/F03-cards.md)).
- **Today's ending becomes the frame:** the cut and the win card become the picture level's outro cut scene; the final cut scenes are new; the credits roll stays, with placeholder lines ([F04](../features/F04-ending.md)).
- **The music:** *Dust on the Frame* loops through the intro, the menu, the picker, the level and its cut scenes without restarting; *The Picture Hangs True* plays once from the final cut scenes through the credits (AU-04, AU-06, AU-14).
- **Held upright:** the landscape screen, as large as a whole-number scale allows across the phone's width, and letterboxed; no words, and nothing resets (A-02).
- **The menu and picker ignore a tap in their first 0.5 s too**, so a tap that ends the screen before cannot press a button (FL-27).

## Goal

The whole game's shape, working end to end on the phone with placeholders, held sideways: an intro, then the main menu (Start, Levels, Credits and a music toggle that is remembered); the level picker, every level open, with the stand-in picture level in it; the picture level between its own intro and outro cut scenes; the final cut scenes and the credits; every title card and cut scene shot skippable with a tap after a 0.5 s guard; play going straight on from a level's outro to the next level's intro.

## Demo

On Android and iPhone, held sideways, at `https://codetothepoint.github.io/jesse-james-game/`:

1. Open the game. The intro plays: an animated shot (a grey block crossing a line, labelled), then a title card. Tap after half a second: each tap moves on one shot. The intro ends on the main menu.
2. The menu shows "Jesse James Adventures" and four buttons: START, LEVELS, CREDITS, MUSIC: ON. *Dust on the Frame* plays from the first tap.
3. Tap MUSIC: ON. The music stops and the button reads MUSIC: OFF. Close the game fully and open it again: the button still reads MUSIC: OFF. Tap it to turn the music back on.
4. Tap LEVELS. The picker lists the one level, "The picture (stand-in)", and BACK. Tap the level.
5. Its intro cut scene plays (a card, then an animated shot). Then the stand-in level: a grey frame hanging crooked on a nail. Tap it; a line reaches to your finger and the picture swings past level. Keep tapping (14 to 19 nudges) until it hangs level.
6. Its outro cut scene plays, then, since it is the last level, the two final cut scenes, with *The Picture Hangs True*. Then the credits roll and hold on their last line. Tap: back to the main menu.
7. Tap START: the same level's intro plays. Tap CREDITS on the menu: the credits roll; a tap goes back to the menu.
8. Turn the phone upright: the game shows smaller, letterboxed, and carries on where it was.

Nothing on screen comes from the POC; only its two pieces of music play.

## Spec scope

| Document | Change in this pass |
|---|---|
| [01-design-rules.md](../01-design-rules.md) | G-04 and G-06 lose their P01 notes: the 0.5 s guard and the 320 x 180 screen are built |
| [02-game-flow.md](../02-game-flow.md) | FL-11 to FL-13, FL-17 to FL-19, FL-22 and FL-23 built; "Built so far" rewritten for the frame (FL-01 to FL-10 withdrawn; FL-24 to FL-27 added) |
| [features/](../features/README.md) | [F12](../features/F12-intro.md) intro and [F13](../features/F13-main-menu.md) main menu and level picker, new. [F01](../features/F01-title.md) withdrawn. [F02](../features/F02-picture-level.md) becomes the stand-in, with placeholder intro and outro cut scenes. [F03](../features/F03-cards.md) becomes cut scenes and title cards (shots, skipping). [F04](../features/F04-ending.md) becomes the final cut scenes and the credits |
| [03-art-direction.md](../03-art-direction.md) | The POC's look (AR-02 to AR-10) withdrawn; the placeholders (AR-13 to AR-18) |
| [04-audio.md](../04-audio.md) | AU-04 and AU-06 kept, playing across the frame; AU-05 and AU-09 rewritten; AU-13 built; AU-14 added |
| [05-text.md](../05-text.md) | TX-02 to TX-14 withdrawn; placeholder words for the new screens (TX-15 to TX-34) |
| [06-architecture.md](../06-architecture.md) | Created: the music toggle's memory under `jjg-music` (A-01), the screen held upright (A-02) |
| [ADR-0005](../adr/0005-landscape.md) | Built; the 320 x 180 size stays proposed until the owner confirms it at the phone check |

Out of scope: the main theme (AU-11) and any new music; the title cards' words, fonts, palette and art style (all [P03](P03-look-and-sound.md) and the level passes); any level other than the stand-in; scrolling in the picker (it fits five levels; a level pass that adds a sixth lays it out, FL-20); the app icon.

## Work items

Each is one commit. Builders read the documents named and nothing else.

### P02-W1 Sideways, in a stock font, with the POC's look out

- **Read:** [ADR-0005](../adr/0005-landscape.md), [06-architecture.md](../06-architecture.md) A-02, [03-art-direction.md](../03-art-direction.md), [F02](../features/F02-picture-level.md).
- **Deliverables:** the screen is 320 x 180 (`app.ts`, `game/screen.ts`); the manifest asks for landscape; the browser tests run on phones held sideways. VT323 replaces Jersey 10 and Micro 5 in `assets/fonts/` and `generated/fonts.ts`, as one face. The parlour art (`game/art/`) is removed; the stand-in picture level is drawn in placeholder greys (AR-14, AR-15), with its geometry moved for the wide screen. The P01 flow and its words stay for now, drawn plainly at 320 x 180, until W2 replaces them.
- **Covers:** G-06, ADR-0005, A-02, AR-01, AR-13 to AR-15, F02-R1, F02-R2, F02-R5, F02-R7.
- **Done when:** `npm run check` and `npm run e2e` pass; no file from the POC's art or fonts is left in `app/`.

### P02-W2 The frame

- **Read:** [02-game-flow.md](../02-game-flow.md), [F02](../features/F02-picture-level.md), [F03](../features/F03-cards.md), [F04](../features/F04-ending.md), [F12](../features/F12-intro.md), [F13](../features/F13-main-menu.md), [05-text.md](../05-text.md), [03-art-direction.md](../03-art-direction.md) AR-16 to AR-18.
- **Deliverables:** the intro, the main menu and the level picker, cut scenes made of shots with the 0.5 s guard, the stand-in level's intro and outro, the final cut scenes, the credits with placeholder lines, play going straight on, and every move in "Built so far". The monologue cards and every P01 word (TX-02 to TX-14) leave the game. The menu's music button is drawn and flips, without memory or sound yet (W3).
- **Covers:** FL-11 to FL-13, FL-17 to FL-19, FL-22 to FL-27, F02-R4, F02-R14, F02-R16 to F02-R18, F03-R7 to F03-R13, F04-R8 to F04-R13, F12, F13, TX-15 to TX-34.
- **Done when:** unit tests cover each requirement by ID, including a full play from the intro through the credits and back to the menu.

### P02-W3 Music across the frame, and the toggle

- **Read:** [04-audio.md](../04-audio.md), [06-architecture.md](../06-architecture.md) A-01, [F13](../features/F13-main-menu.md) F13-R5, F13-R6.
- **Deliverables:** the music each screen asks for (AU-04 to AU-06, AU-09, AU-14); the toggle silences all music and starts it again; its choice is stored under `jjg-music` and read at start-up, and the game still runs where storage is refused.
- **Covers:** AU-04 to AU-07, AU-09, AU-13, AU-14, A-01, F13-R5, F13-R6, G-07.
- **Done when:** unit tests cover the cues and the stored choice; no storage name without `jjg-`.

### P02-W4 Browser tests and the phone check

- **Read:** this file's Demo, [docs/phone-check.md](../../docs/phone-check.md), `app/tests/README.md`.
- **Deliverables:** browser tests that play the intro to the menu, turn the music off and find it still off after a reload, and open the picker and the stand-in level; the phone check's landscape item rewritten for the sideways game and the upright view; READMEs brought up to date.
- **Covers:** FL-11, FL-12, FL-13, AU-13, A-01, A-02.
- **Done when:** `npm run e2e` passes on both phone profiles; `node tools/check-docs.mjs` passes.

## Review

An adversarial review (2026-12-06) of the build at cd8c7a3 found 12 issues, none serious. All are resolved on `main` in the commits titled "Review fix: ...".

| # | Finding | Resolution |
|---|---|---|
| 1 | The housing round the screen (and the browser's theme colour) was still the POC's ink, #0c0907, and the placeholder icon its gilt frame | The housing is black and the icon a light grey frame on black (AR-14, A-02); the real icon is in [OQ-17](../open-questions.md) for P03 |
| 2 | A-02 said the upright screen shows "at the phone's width", but a whole-number scale leaves housing at the sides | A-02, this pass and the phone check say "as large as a whole number allows" |
| 3 | The arm's phases ended on the first frame past 0.32 s and 0.18 s, so at 60 Hz the nudge landed late | The overshoot carries into the next phase; a test with eighth-second frames |
| 4 | Tests compared against the code's own constants (guard, hold, volumes), not the spec's numbers | Asserted as 0.5 s, 1.4 s, 90% and 95% |
| 5 | A toggle test never pressed the toggle | It presses it twice and checks what was reported |
| 6 | Nothing checked that only the five greys are drawn (AR-14) | A test draws every screen and checks every pixel |
| 7 | Which words go in which shot was unchecked | Tested for the intro, the level's intro and outro, and the final cut scenes |
| 8 | "Each start is a fresh level" was tested once only | Tested again after a full play and back to the menu |
| 9 | Sound starting on a tap inside the intro's guard (F12-R3, AU-07) has no automated test | Left to the phone check (demo step 2): headless browsers do not play sound |
| 10 | READMEs, a piece name in the audio tests and comments still named P01 rules | Updated |
| 11 | Gaps: no length limit for an animated shot's label or a level's name; the level had no tap guard, so a quick double tap that ended the intro also sent the arm; FL-12 spoke of "today's title screen" | AR-17 and F13-R8 give the limits (40 and 24 characters); FL-27 and F02-R5 give the level the 0.5 s guard (a judgement call for the owner's review); FL-12 reworded |
| 12 | A browser test named F13-AC5 did not check for silence | Renamed; silence when off is covered by the unit cue tests |

## Phone check

Not run yet. Extra items for this pass: the demo above, steps 1 to 8.
