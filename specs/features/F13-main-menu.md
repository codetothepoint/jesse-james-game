# F13 Main menu and level picker

Status: Draft (P02; MENU, RESUME and START NEW GAME added 2026-12-13 at the owner's request, P04-W8)

## Purpose

The main menu replaces P01's title screen and follows the intro (FL-12). From it the player starts the game, jumps to any level through the level picker (FL-13), watches the credits, or turns the music off and on. In P02 both screens are placeholders in the look of AR-18; their real look comes in [P03](../passes/P03-look-and-sound.md).

## Main menu

- **F13-R1** The game's name (TX-01) shows on one line, centred, with its top at y = 12.
- **F13-R2** Under it, four buttons (AR-18), each 120 x 20 px and centred across the screen, with their tops at y = 48, 76, 104 and 132: START NEW GAME (TX-17), LEVELS (TX-18), CREDITS (TX-19), and the music button (TX-20 or TX-21, F13-R5). While there is a game to resume (F13-R11), RESUME (TX-51) comes first and there are five buttons, the same size, with their tops at y = 40, 66, 92, 118 and 144: RESUME, START NEW GAME, LEVELS, CREDITS, music.
- **F13-R3** A tap inside a button's box presses it; a tap anywhere else does nothing. A tap in the menu's first 0.5 s presses nothing (FL-27).
- **F13-R4** START NEW GAME plays the first level in game order (FL-15) from its intro cut scene (F02-R16), and play goes straight on from there (FL-23). It drops any game waiting to be resumed (F13-R11). In P02 the first level is the stand-in picture level, the only one built; from P04 it is the stakeout (F06).
- **F13-R5** The music button turns all music off, or back on, at once (AU-13). It reads MUSIC: ON (TX-20) while music is on and MUSIC: OFF (TX-21) while it is off, and changes the moment it is pressed.
- **F13-R6** The choice is remembered on the phone ([06-architecture.md](../06-architecture.md) A-01): the menu opens with the music as it was left. The first time, music is on.
- **F13-R7** LEVELS opens the level picker. CREDITS opens the credits (FL-24, [F04](F04-ending.md) F04-R13).

## Level picker

- **F13-R8** The picker shows LEVELS (TX-18) centred with its top at y = 8, a BACK button (TX-28) 64 x 20 px with its top-left corner at (8, 8), and one button for each built level, in game order (FL-13, FL-15), every one open. Level buttons are 200 x 20 px, centred across the screen, with their tops at y = 40, 66, 92, 118 and 144, room for five. In P02 there is one: the stand-in picture level (TX-27). From P04 there are two: the stakeout (TX-48), then the stand-in picture level. A level's name fits its button: at most 24 characters (192 px).
- **F13-R9** Tapping a level plays its intro cut scene, then the level, and play goes straight on from there, wherever it started (FL-13, FL-23). It drops any game waiting to be resumed (F13-R11). BACK opens the main menu (FL-26). As on the menu, a tap in the picker's first 0.5 s presses nothing (FL-27).

## Menu and Resume

The owner (2026-12-13): "We need a way to get back to the main menu from anywhere in the game. Then, we'll need a "resume" button on the main menu screen. A button should be on the top left to return to "menu". The resume button should accompany a separate "Start new game" button on the main menu."

- **F13-R10** Every screen of play shows a MENU button (TX-52, AR-18), 64 x 20 px with its top-left corner at (8, 8), drawn over the screen: the cut scenes and title cards (the intro, a level's intro and outro, the final cut scenes), the stand-in picture level and the stakeout. The main menu, the level picker (which has BACK there) and the credits (where any tap already returns to the menu, FL-25) do not show it. A tap inside it opens the main menu (FL-28) and does nothing else: it skips no card, closes no card, moves nobody, and its touch is no swipe. As with every tap, one in the screen's first 0.5 s presses nothing (FL-27).
- **F13-R11** MENU pauses the game where it is: the screen, the cut scene and card, the level and everything in it, as they were. The intro is the exception: MENU there opens the menu with nothing to resume, as a skip. One paused game is kept at a time, while the game stays open; closing the game drops it ([OQ-22](../open-questions.md)).
- **F13-R12** RESUME takes play back to the paused screen exactly as it was left, and the pause is used up (FL-29). The music starts its piece again from the beginning (AU-14): the level's own piece where it has one (F06-R18), The Picture Hangs True in the final cut scenes (AU-06), Dust on the Frame elsewhere, which keeps playing if it was already.
- **F13-R13** Opening the menu with MENU changes the music as returning from the credits does: Dust on the Frame, from its beginning if another piece was playing (AU-14). The pause is kept while the player visits the level picker (until a level is picked), the credits or the music button.

## Acceptance criteria

- **F13-AC1** Given the main menu, then it shows the name and the four buttons; the music button reads MUSIC: ON or MUSIC: OFF as music is on or off.
- **F13-AC2** Given the main menu has just opened, when the player taps START at 0.4 s, then nothing happens; at 0.5 s or later, the first level's intro starts.
- **F13-AC3** Given the main menu, when the player taps between buttons, then nothing happens.
- **F13-AC4** Given music is on, when the player taps the music button, then the music stops, the button reads MUSIC: OFF, and the choice is stored; another tap turns it back on.
- **F13-AC5** Given a stored choice of off, when the game opens, then the menu reads MUSIC: OFF and no music plays.
- **F13-AC6** Given the level picker, then it lists the built levels in game order; tapping one starts its intro; BACK returns to the menu.
- **F13-AC7** Given a cut scene, a title card, the picture level or the stakeout, past its first 0.5 s, when the player taps MENU, then the main menu opens with RESUME first and five buttons; the tap skipped nothing and moved nobody.
- **F13-AC8** Given a game paused on the stakeout with Bob part way along, when the player taps RESUME, then the stakeout is back with Bob where he was, and the menu no longer shows RESUME the next time it opens unless MENU is pressed again.
- **F13-AC9** Given a paused game, when the player taps START NEW GAME, or picks a level in the picker, then that level's intro plays and RESUME is gone.
- **F13-AC10** Given the intro, when the player taps MENU, then the menu opens with four buttons and no RESUME.

## Not in this feature

Keeping a paused game after the game is closed ([OQ-22](../open-questions.md)); scrolling in the picker, needed only past five levels (FL-20, that level's pass); a settings screen (out of scope, [00-vision.md](../00-vision.md)); the real look ([P03](../passes/P03-look-and-sound.md)).
