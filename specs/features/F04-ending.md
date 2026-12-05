# F04 Ending

Status: Draft (P01)

## Purpose

What follows the cut: the somber win card, the credits roll with its own music, and "The End", from which a tap starts over.

## Requirements

- **F04-R1** The win card (TX-10) appears 2.6 s after the cut starts, in the card look ([F03](F03-cards.md)), fading in over 1.5 s.
- **F04-R2** From 2.5 s, "YOU WIN THE GAME" (TX-11) fades in over 1 s in the small font, gilt, centred at y = 236.
- **F04-R3** A tap from 7.5 s on goes to the credits; at 27 s the credits start on their own. Earlier taps are ignored.
- **F04-R4** The credits start the credits music (AU-06) once, not looped.
- **F04-R5** The credits roll (TX-12) starts below the bottom of the screen and rises at 15 px a second, fading in over 1.5 s. Lines are centred; headings in the small font and dim, names in the body font and parchment, gilt lines (TX-12) in the body font and gilt. A line takes 22 px if gilt, 15 px if a heading, 17 px otherwise, blank lines included.
- **F04-R6** The roll's last line is "The End" (TX-13). When that line has risen to y = 152, the roll stops where it is, and "TAP TO PLAY AGAIN" (TX-14) pulses in the small font, dim, centred at y = 180. (The spike cleared the roll and drew "The End" again 6 px higher; the roll now simply stops.)
- **F04-R7** From 3 s after the credits start, a tap stops the music and returns to the title (FL-08, FL-09).

## Acceptance criteria

- **F04-AC1** Given the cut started at t = 0, then the win card shows from 2.6 s.
- **F04-AC2** Given the win card, when the player taps before 7.5 s, then it stays; from 7.5 s a tap opens the credits; with no tap the credits open at 27 s.
- **F04-AC3** Given the credits, then the roll rises 15 px a second and ends held on "The End".
- **F04-AC4** Given the credits, when the player taps before 3 s, nothing happens; from 3 s a tap returns to the title with a fresh level.

## Not in this feature

Credits text ([05-text.md](../05-text.md)); the credits piece ([04-audio.md](../04-audio.md)).
