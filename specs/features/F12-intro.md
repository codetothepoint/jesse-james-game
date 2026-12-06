# F12 Intro

Status: Draft (P02)

## Purpose

The game opens on an intro scene that promises adventure and ends at the main menu (FL-11). In P02 it is a placeholder cut scene: it proves the game opens on a cut scene that can be watched or tapped through. What it shows and says is decided in [P03](../passes/P03-look-and-sound.md).

## Requirements

- **F12-R1** The game opens on the intro: a cut scene ([F03](F03-cards.md)) of two shots, an animated shot labelled TX-15, then a title card with TX-16.
- **F12-R2** When its last shot ends, by its time or by a tap, the main menu opens ([F13](F13-main-menu.md)). The intro plays once each time the game opens, never again on returning to the menu (FL-25).
- **F12-R3** The first tap anywhere in the intro, in its guard or not, also lets sound start (AU-07); the music asked for is *Dust on the Frame* (AU-04).

## Acceptance criteria

- **F12-AC1** Given the game has just opened, then the intro's first shot is on screen and the main menu is not.
- **F12-AC2** Given the intro and no taps, then the main menu opens once both shots have run their time (4 s, then 5 s).
- **F12-AC3** Given the intro, when the player taps once past each shot's guard, then two taps reach the main menu, one shot at a time.

## Not in this feature

The intro's real scene, words and music ([P03](../passes/P03-look-and-sound.md)); how a shot looks ([F03](F03-cards.md)).
