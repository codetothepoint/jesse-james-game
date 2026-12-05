# F01 Title

Status: Draft (P01)

## Purpose

The cartridge's title screen: the player sees the room and the crooked picture before they enter it, and a tap starts the game.

## Requirements

- **F01-R1** Behind the title, the picture level's room is drawn ([F02](F02-picture-level.md)) darkened to 38% of its brightness: the picture tilted 9° counter-clockwise and swaying by ±0.4° (`-9 + 0.4 sin(0.6 t)` degrees), Robert Ford aiming in the glass at his first position, dust drifting.
- **F01-R2** A dark band covers the screen from y = 186 down: it fades in over its first 6 rows and is 88% opaque below them.
- **F01-R3** On the band, in this order and centred: the game's name ([05-text.md](../05-text.md) TX-01) in the card font, its first line gilt and its second parchment; "TAP TO BEGIN" (TX-02) in the body font, blinking 0.625 s on and 0.625 s off; "1 PLAYER" (TX-03) in the small font, dim.
- **F01-R4** A tap anywhere starts the picture level (FL-02) and the level music ([04-audio.md](../04-audio.md) AU-04). On iPhone this tap is also the gesture that lets sound play.

## Acceptance criteria

- **F01-AC1** Given the game has just opened, when the first frame is drawn, then the title band and its text are on screen and the level has not started.
- **F01-AC2** Given the title, when the player taps anywhere, then the picture level starts and the level music is asked for.

## Not in this feature

Menus, options, a sound switch (none in this pass).
