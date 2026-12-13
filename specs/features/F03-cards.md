# F03 Cut scenes and title cards

Status: Draft (P01; reworked in P02 as the placeholder cut scenes and cards of the frame; the title card standard proposed in P04)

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
- **F03-R14** **The title card standard.** Set with the owner in [P04](../passes/P04-level-stakeout.md) ([OQ-20](../open-questions.md)); the owner (2026-12-13) asked for "the standard title card protocol we establish for look, font, duration, etc." and then set its colours and timing: "Let's use the eight-color pallette for designing the cards (both full-frame title cards and on-screen pop-up cards) a simple tap should dismiss any card. Otherwise, a duration of time lapses before the card fades out. The duration should be relative to character count of text and should be slow. Nothing is rushed anywhere in the game." Every card from P04 on, full-frame or over the play, follows it; the frame's placeholder cards keep AR-16 until P03 restyles them.
  - **Look.** Drawn only in the eight colours of AR-19. AR-21: a dark teal ground, a 1 px grey rule inset 8 px from every edge, the words in white, centred, 14 px a line. A blank line in the words is a gap of 7 px. A pop-up card, smaller than the screen, has its rule 4 px in and fades in and out over what is behind it (AR-31). The face is the Book face of AR-21, set in sentence case: "period appropriate and clear to read. Nothing too fancy or gaudy. Just simple to read old timey text." (owner, 2026-12-13).
  - **Time.** A card stays 3 s plus 0.1 s for each character of its words, spaces counted and blank lines not, so nothing is rushed (G-04). Bob's intro card (TX-36, TX-37) stays about 18 s; a card of 40 characters, 7 s.
  - **Fade.** A card fades in from black over its first 0.6 s and out to black over its last 1.0 s. A tap past the guard (F03-R9) dismisses it at once, without the fade out.
- **F03-R15** **A card with a portrait.** A card that names a speaker shows his portrait (AR-29) at its left, and the words in the space to its right, each line centred in that space and wrapped to fit it. Otherwise it is a standard card (F03-R14).
- **F03-R13** **Words.** Every shot's words are a placeholder entry in [05-text.md](../05-text.md), named by the cut scene's feature (F02, F04, F12).

## Acceptance criteria

- **F03-AC1** to **F03-AC3**: Withdrawn (P02), with F03-R1 to F03-R6.
- **F03-AC4** Given a shot that has just appeared, when the player taps at 0.4 s, then it stays; when they tap at 0.5 s or later, the next shot appears.
- **F03-AC5** Given a title card and no taps, then it ends at 5 s; given an animated shot, it ends at 4 s.
- **F03-AC6** Given a run of shots, then each tap past the guard moves on exactly one shot, and two taps 0.1 s apart move on one shot only.
- **F03-AC8** Given a standard card with n characters, when nobody taps, then it ends at 3 + 0.1 n s, fading in over 0.6 s and out over its last 1.0 s; given a tap past the guard, it ends at once.
- **F03-AC10** Given any card drawn, then every pixel of it is one of AR-19's eight colours.
- **F03-AC9** Given every standard card's words, with or without a portrait, then every wrapped line fits inside its space and the block fits inside the rule.
- **F03-AC7** Given every title card's words, then every wrapped line fits inside the card's rule and the block fits on the screen.

## Not in this feature

Which cut scenes there are and what they say (F02, F04, F12, [05-text.md](../05-text.md)); the real look of cards and scenes ([P03](../passes/P03-look-and-sound.md)).
