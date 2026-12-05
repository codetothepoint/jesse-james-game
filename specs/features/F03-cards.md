# F03 Cards

Status: Draft (P01)

## Purpose

Full-screen title cards, as in a silent film: the monologue that interrupts the level, and the win card. They are the only story the game tells, so they stay long enough to read (G-04).

## Requirements

- **F03-R1** A card fills the screen in ink, framed by two thin rules in dim parchment inset 10 px and 13 px from the sides and 34 px and 37 px from top and bottom, with a small square ornament on each inner corner and a short ornamented rule 56 px from the top and from the bottom.
- **F03-R2** Its text is in the card font, centred, wrapped to 150 px wide, 23 px apart, the block centred on the screen. A blank line in the text leaves a blank line on the card.
- **F03-R3** A monologue card fades in over 0.8 s, stays until 10.8 s after it opened, fading out over its last 0.8 s, then returns to the level (FL-04).
- **F03-R4** A tap closes a monologue card only from 2.4 s after it opened; taps before then are ignored.
- **F03-R5** While a monologue card shows, the level music plays at half its volume ([04-audio.md](../04-audio.md) AU-05).
- **F03-R6** The win card ([F04](F04-ending.md)) uses the same look, with its own timing.

## Acceptance criteria

- **F03-AC1** Given a monologue card opened at t = 0, when the player taps at 2.3 s, then it stays; at 2.5 s it closes.
- **F03-AC2** Given a monologue card and no taps, then it is gone at 10.8 s and the level is back.
- **F03-AC3** Given every card's text, then every wrapped line fits inside the inner rule and the block fits between the ornamented rules.

## Not in this feature

What the cards say ([05-text.md](../05-text.md)); when they appear ([F02](F02-picture-level.md) F02-R13).
