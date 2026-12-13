# F13 Main menu and level picker

Status: Draft (P02)

## Purpose

The main menu replaces P01's title screen and follows the intro (FL-12). From it the player starts the game, jumps to any level through the level picker (FL-13), watches the credits, or turns the music off and on. In P02 both screens are placeholders in the look of AR-18; their real look comes in [P03](../passes/P03-look-and-sound.md).

## Main menu

- **F13-R1** The game's name (TX-01) shows on one line, centred, with its top at y = 12.
- **F13-R2** Under it, four buttons (AR-18), each 120 x 20 px and centred across the screen, with their tops at y = 48, 76, 104 and 132: START (TX-17), LEVELS (TX-18), CREDITS (TX-19), and the music button (TX-20 or TX-21, F13-R5).
- **F13-R3** A tap inside a button's box presses it; a tap anywhere else does nothing. A tap in the menu's first 0.5 s presses nothing (FL-27).
- **F13-R4** START plays the first level in game order (FL-15) from its intro cut scene (F02-R16), and play goes straight on from there (FL-23). In P02 the first level is the stand-in picture level, the only one built; from P04 it is the stakeout (F06).
- **F13-R5** The music button turns all music off, or back on, at once (AU-13). It reads MUSIC: ON (TX-20) while music is on and MUSIC: OFF (TX-21) while it is off, and changes the moment it is pressed.
- **F13-R6** The choice is remembered on the phone ([06-architecture.md](../06-architecture.md) A-01): the menu opens with the music as it was left. The first time, music is on.
- **F13-R7** LEVELS opens the level picker. CREDITS opens the credits (FL-24, [F04](F04-ending.md) F04-R13).

## Level picker

- **F13-R8** The picker shows LEVELS (TX-18) centred with its top at y = 8, a BACK button (TX-28) 64 x 20 px with its top-left corner at (8, 8), and one button for each built level, in game order (FL-13, FL-15), every one open. Level buttons are 200 x 20 px, centred across the screen, with their tops at y = 40, 66, 92, 118 and 144, room for five. In P02 there is one: the stand-in picture level (TX-27). From P04 there are two: the stakeout (TX-48), then the stand-in picture level. A level's name fits its button: at most 24 characters (192 px).
- **F13-R9** Tapping a level plays its intro cut scene, then the level, and play goes straight on from there, wherever it started (FL-13, FL-23). BACK opens the main menu (FL-26). As on the menu, a tap in the picker's first 0.5 s presses nothing (FL-27).

## Acceptance criteria

- **F13-AC1** Given the main menu, then it shows the name and the four buttons; the music button reads MUSIC: ON or MUSIC: OFF as music is on or off.
- **F13-AC2** Given the main menu has just opened, when the player taps START at 0.4 s, then nothing happens; at 0.5 s or later, the first level's intro starts.
- **F13-AC3** Given the main menu, when the player taps between buttons, then nothing happens.
- **F13-AC4** Given music is on, when the player taps the music button, then the music stops, the button reads MUSIC: OFF, and the choice is stored; another tap turns it back on.
- **F13-AC5** Given a stored choice of off, when the game opens, then the menu reads MUSIC: OFF and no music plays.
- **F13-AC6** Given the level picker, then it lists the built levels in game order; tapping one starts its intro; BACK returns to the menu.

## Not in this feature

Scrolling in the picker, needed only past five levels (FL-20, that level's pass); a settings screen (out of scope, [00-vision.md](../00-vision.md)); the real look ([P03](../passes/P03-look-and-sound.md)).
