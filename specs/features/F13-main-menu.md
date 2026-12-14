# F13 Main menu and level picker

Status: Draft (P02; MENU, RESUME and START NEW GAME added 2026-12-13 at the owner's request, P04-W8; the shoot-out scene, title and left-hand menu added 2026-12-13 at the owner's request, P04-W9)

## Purpose

The main menu replaces P01's title screen and follows the intro (FL-12). From it the player starts the game, jumps to any level through the level picker (FL-13), watches the credits, or turns the music off and on. In P02 both screens were placeholders in the look of AR-18. From P04-W9 the main menu has its own look (AR-32): the owner's shoot-out scene behind it, the title at the top and the menu's words down the left. The picker keeps AR-18 until its real look comes in [P03](../passes/P03-look-and-sound.md).

The owner (2026-12-13), on the menu's picture: "it should give the illusion that the game is going to be exciting. But as we know, the game is actually very boring, which is what makes the whole visual part of the joke." On the pick: "Number 2 for sure! Let's use this as the opening visual. The image should fit the full landscape dimensions of my Pixel 10 Pro Fold (while folded). There should be room at the top for a title: \"The Adventures of Jesse James\". The area to the left is perfect for the menu options. If possible, let's make the steam from the train slowly billow out on a loop so the image has some motion" and "go ahead and add this straight into the game. I want to see it in context".

## Main menu

- **F13-R1** The shoot-out scene (AR-32) fills the screen, moved right with the title by the menu's shift on a screen wider than 16:9 (A-02). Over it the title (TX-53) shows in two lines, centred, in the Poster face (AR-32, AR-34): `The Adventures of` at its own size with its top at y = 4, then `Jesse James` at twice the size with its top at y = 16.
- **F13-R2** Down the left, four buttons, each a word in the Poster face (AR-34) with no box drawn: START NEW GAME (TX-17), LEVELS (TX-18), CREDITS (TX-19), and the music button (TX-20 or TX-21, F13-R5). Each button's box is 128 x 16 px with its left edge at x = 6, the tops at y = 52, 70, 88 and 106; its word is drawn from x = 12, 3 px below the box's top. The words do not move with the scene: on the menu the screen sits against the phone's left edge (A-02), so x = 12 is the words' margin from that edge. While there is a game to resume (F13-R11), RESUME (TX-51) comes first and there are five buttons, the same size, with their tops at y = 48, 64, 80, 96 and 112: RESUME, START NEW GAME, LEVELS, CREDITS, music.
- **F13-R3** A tap inside a button's box presses it; a tap anywhere else does nothing. A tap in the menu's first 0.5 s presses nothing (FL-27).
- **F13-R4** START NEW GAME plays the first level in game order (FL-15) from its intro cut scene (F02-R16), and play goes straight on from there (FL-23). It drops any game waiting to be resumed (F13-R11). In P02 the first level is the stand-in picture level, the only one built; from P04 it is the stakeout (F06).
- **F13-R5** The music button turns all music off, or back on, at once (AU-13). It reads MUSIC: ON (TX-20) while music is on and MUSIC: OFF (TX-21) while it is off, and changes the moment it is pressed.
- **F13-R6** The choice is remembered on the phone ([06-architecture.md](../06-architecture.md) A-01): the menu opens with the music as it was left. The first time, music is on.
- **F13-R7** LEVELS opens the level picker. CREDITS opens the credits (FL-24, [F04](F04-ending.md) F04-R13).

## Level picker

- **F13-R8** The picker shows LEVELS (TX-18) centred with its top at y = 8, a BACK button (TX-28) 64 x 20 px with its top-left corner at (8, 8), and one button for each built level, in game order (FL-13, FL-15), every one open. Level buttons are 200 x 20 px, centred across the screen, with their tops at y = 40, 66, 92, 118 and 144, room for five. In P02 there was one: the stand-in picture level (TX-27). From P04 the stakeout (TX-48) comes first; from P04-W12 it is the only one, the stand-in having been taken out. A level's name fits its button: at most 24 characters (192 px).
- **F13-R9** Tapping a level plays its intro cut scene, then the level, and play goes straight on from there, wherever it started (FL-13, FL-23). It drops any game waiting to be resumed (F13-R11). BACK opens the main menu (FL-26). As on the menu, a tap in the picker's first 0.5 s presses nothing (FL-27).

## Menu and Resume

The owner (2026-12-13): "We need a way to get back to the main menu from anywhere in the game. Then, we'll need a "resume" button on the main menu screen. A button should be on the top left to return to "menu". The resume button should accompany a separate "Start new game" button on the main menu."

- **F13-R10** Every screen of play shows the MENU button, drawn over the screen as a small chevron pointing left with no word (AR-33); its tap area is 20 x 20 px with its top-left corner at (4, 4), counted from the top-left corner of the window's safe area rather than of the screen. The owner (2026-12-14): "the return to menu chevron. It should float to the top left instead of sitting at a fixed position." So where the screen is centred with housing at its sides (A-02), the button sits in the housing at the phone's top-left corner: its x is 4 less half the housing's width W (rounded), and the housing takes its taps; with no housing it is where it always was. The owner (2026-12-13): "The menu button should be a bit smaller and should only show a discreet leftward pointing chevron. No text." (Until P04-W13 it was a 64 x 20 px button reading MENU, TX-52.) It shows on the cut scenes and title cards (the intro, a level's intro and outro, the final cut scenes), and the stakeout (and, until P04-W12, the stand-in picture level). The main menu, the level picker (which has BACK there) and the credits (where any tap already returns to the menu, FL-25) do not show it. A tap inside it opens the main menu (FL-28) and does nothing else: it skips no card, closes no card, moves nobody, and its touch is no swipe. As with every tap, one in the screen's first 0.5 s presses nothing (FL-27).
- **F13-R11** MENU pauses the game where it is: the screen, the cut scene and card, the level and everything in it, as they were. The intro is the exception: MENU there opens the menu with nothing to resume, as a skip. One paused game is kept at a time, while the game stays open; closing the game drops it ([OQ-22](../open-questions.md)).
- **F13-R12** RESUME takes play back to the paused screen exactly as it was left, and the pause is used up (FL-29). The music starts its piece again from the beginning (AU-14): the level's own piece where it has one (F06-R18), The Picture Hangs True in the final cut scenes (AU-06), Dust on the Frame elsewhere, which keeps playing if it was already.
- **F13-R13** Opening the menu with MENU changes the music as returning from the credits does: Dust on the Frame, from its beginning if another piece was playing (AU-14). The pause is kept while the player visits the level picker (until a level is picked), the credits or the music button.

## Acceptance criteria

- **F13-AC1** Given the main menu, then it shows the shoot-out scene, the title and the four buttons; the music button reads MUSIC: ON or MUSIC: OFF as music is on or off.
- **F13-AC2** Given the main menu has just opened, when the player taps START at 0.4 s, then nothing happens; at 0.5 s or later, the first level's intro starts.
- **F13-AC3** Given the main menu, when the player taps between buttons, then nothing happens.
- **F13-AC4** Given music is on, when the player taps the music button, then the music stops, the button reads MUSIC: OFF, and the choice is stored; another tap turns it back on.
- **F13-AC5** Given a stored choice of off, when the game opens, then the menu reads MUSIC: OFF and no music plays.
- **F13-AC6** Given the level picker, then it lists the built levels in game order; tapping one starts its intro; BACK returns to the menu.
- **F13-AC7** Given a cut scene, a title card or the stakeout, past its first 0.5 s, when the player taps MENU, then the main menu opens with RESUME first and five buttons; the tap skipped nothing and moved nobody.
- **F13-AC8** Given a game paused on the stakeout with Bob part way along, when the player taps RESUME, then the stakeout is back with Bob where he was, and the menu no longer shows RESUME the next time it opens unless MENU is pressed again.
- **F13-AC9** Given a paused game, when the player taps START NEW GAME, or picks a level in the picker, then that level's intro plays and RESUME is gone.
- **F13-AC10** Given the intro, when the player taps MENU, then the menu opens with four buttons and no RESUME.

## Not in this feature

Keeping a paused game after the game is closed ([OQ-22](../open-questions.md)); scrolling in the picker, needed only past five levels (FL-20, that level's pass); a settings screen (out of scope, [00-vision.md](../00-vision.md)); the picker's real look ([P03](../passes/P03-look-and-sound.md)).
