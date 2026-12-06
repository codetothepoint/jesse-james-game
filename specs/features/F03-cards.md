# F03 Cut scenes and title cards

Status: Draft (P01; reworked in P02 as the placeholder cut scenes and cards of the frame)

## Purpose

Cut scenes move the story on between levels with animation and title cards (FL-16). In P02 every cut scene is a placeholder made of shots, so the frame can be played and skipped end to end; the scenes themselves come with [P03](../passes/P03-look-and-sound.md) and each level's pass.

## Requirements

- **F03-R1** to **F03-R6**: Withdrawn (P02). The P01 monologue and win card look and timing: the ink card with ornamented rules in the POC's colours and fonts, fading over 0.8 s, staying 10.8 s, a tap from 2.4 s, the level music at half volume under it. The monologue cards left the game with the POC's words (TX-05 to TX-09).
- **F03-R7** **Shots.** A cut scene is a run of shots shown one after another. A shot is a title card (lines of words) or an animated shot (a label and a moving block). Cut scenes that come in a row play as one run of their shots, in order.
- **F03-R8** **Times.** A title card shows for 5 s and an animated shot for 4 s; then the next shot starts, and after the last shot play moves on. Placeholder words are a line or two, so 5 s reads them twice (G-04).
- **F03-R9** **Skipping.** A tap in a shot's first 0.5 s is ignored (the guard). After that, a tap ends the shot on screen at once and starts the next one, or moves on after the last (FL-18). A tap ends only the shot on screen, never more of the run (FL-19).
- **F03-R10** **Each shot is fresh.** A shot's time and its guard start from 0 when it appears, whether the shot before ended by its time or by a tap.
- **F03-R11** **A title card** is drawn as AR-16: its words centred, wrapped to fit inside its rule, the block centred on the screen.
- **F03-R12** **An animated shot** is drawn as AR-17: a block crossing the screen along a line over the shot's time, under its label.
- **F03-R13** **Words.** Every shot's words are a placeholder entry in [05-text.md](../05-text.md), named by the cut scene's feature (F02, F04, F12).

## Acceptance criteria

- **F03-AC1** to **F03-AC3**: Withdrawn (P02), with F03-R1 to F03-R6.
- **F03-AC4** Given a shot that has just appeared, when the player taps at 0.4 s, then it stays; when they tap at 0.5 s or later, the next shot appears.
- **F03-AC5** Given a title card and no taps, then it ends at 5 s; given an animated shot, it ends at 4 s.
- **F03-AC6** Given a run of shots, then each tap past the guard moves on exactly one shot, and two taps 0.1 s apart move on one shot only.
- **F03-AC7** Given every title card's words, then every wrapped line fits inside the card's rule and the block fits on the screen.

## Not in this feature

Which cut scenes there are and what they say (F02, F04, F12, [05-text.md](../05-text.md)); the real look of cards and scenes ([P03](../passes/P03-look-and-sound.md)).
