# F04 Ending

Status: Draft (P01; reworked in P02 as the final cut scenes and the credits)

## Purpose

What follows the last level: a final series of cut scenes, then the credits scroll (FL-17), from which a tap goes back to the main menu. In P02 the final cut scenes and the credits' lines are placeholders; their scenes and words come with [P03](../passes/P03-look-and-sound.md).

## Requirements

- **F04-R1** to **F04-R7**: Withdrawn (P02). The P01 ending: the cut to black, the win card with "YOU WIN THE GAME", the credits roll of the POC's jokes rising 15 px a second to "The End", and a tap back to the title. The cut and the win card's place is now the picture level's outro ([F02](F02-picture-level.md) F02-R14, F02-R17).
- **F04-R8** **Final cut scenes.** After the last level's outro come two cut scenes in a row ([F03](F03-cards.md)): the first an animated shot labelled TX-29 then a title card with TX-30; the second an animated shot labelled TX-31 then a title card with TX-32. A tap moves on one shot at a time (FL-19).
- **F04-R9** **Then the credits.** When the final cut scenes end, the credits start.
- **F04-R10** **The roll.** The credits lines (TX-33) are centred, one every 20 px, in the placeholder look (AR-18). The roll starts with its first line's top at y = 180, just below the screen, and rises 20 px a second.
- **F04-R11** **The hold.** When the last line's top reaches y = 80, the roll stops there, and TX-34 shows centred with its top at y = 150.
- **F04-R12** **Back to the menu.** A tap in the credits' first 0.5 s is ignored. After that, a tap ends the credits and opens the main menu (FL-25), whether the roll is rising or held. The intro does not play again.
- **F04-R13** **From the menu.** CREDITS on the main menu opens the same credits (FL-24), without the final cut scenes.

## Acceptance criteria

- **F04-AC1** to **F04-AC4**: Withdrawn (P02), with F04-R1 to F04-R7.
- **F04-AC5** Given the last level's outro has ended, then the final cut scenes play, four shots in order, then the credits.
- **F04-AC6** Given the credits, then the roll rises 20 px a second and holds with its last line at y = 80, with TX-34 below it.
- **F04-AC7** Given the credits, when the player taps at 0.4 s, nothing happens; at 0.5 s or later, the main menu opens.
- **F04-AC8** Given the main menu, when the player taps CREDITS, then the credits start, with no final cut scenes before them.

## Not in this feature

The credits' real lines and the final scenes' real content ([P03](../passes/P03-look-and-sound.md)); the music ([04-audio.md](../04-audio.md) AU-06).
