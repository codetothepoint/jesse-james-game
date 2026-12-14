# F02 Picture level

Status: Withdrawn (taken out of the game in P04-W12, 2026-12-13)

## Purpose

The last level (FL-22): a crooked picture. The player taps it to straighten it; it overshoots, again and again; in the end it hangs true.

**A stand-in from P02.** The owner (2026-12-06): "For now, the reference level (leveling the painting) is just a placeholder." P02 keeps the level's rules so the frame has a level to play through, and draws it in placeholder shapes (AR-15). Its real look, Robert Ford in the glass, its cards and its cut scenes come in its own [level pass](../passes/README.md#a-level-pass).

**Taken out (2026-12-13).** The owner: "remove the place holder picture frame level". The stand-in, its words (TX-22 to TX-27) and its look (AR-15) left the game in [P04-W12](../passes/P04-level-stakeout.md#p04-w12-the-stand-in-picture-level-taken-out). This file stays as the record of the level's rules, for its own level pass if it comes back (LV-01). F02-R16 to F02-R18, the cut scenes round a level, are what every level does: FL-23 and each level's feature say it for their own level.

## Requirements

### The room

- **F02-R1** The scene is drawn as the stand-in of [03-art-direction.md](../03-art-direction.md) AR-15: the picture as a flat frame hanging from a nail on a wire, on black. (P01's room, glass and dust were withdrawn in P02.)
- **F02-R2** The picture is 96 x 64 px and hangs with its top edge 12 px below a nail at (160, 30), turning about the nail. Its tilt is an angle in degrees; positive turns it clockwise.

### Starting tilt and the hint

- **F02-R3** The level starts with the picture tilted by a random angle of 7° to 11°, to the left or right at random.
- **F02-R4** Until the first tap, the hint TX-22 shows, centred, with its top at y = 152. From the first tap it is gone. (P01's pulsing "TAP THE PICTURE", TX-04, was withdrawn in P02.)

### Your arm

- **F02-R5** A tap anywhere sends your arm (AR-15: a line from off-screen at (340, 200), the bottom right, ending in a fingertip) to the tapped point: it reaches over 0.32 s, easing out; presses for 0.18 s; then withdraws over 0.5 s. A tap in the level's first 0.5 s sends nothing (FL-27), so a quick second tap that ended the intro's last shot does not also send the arm.
- **F02-R6** A tap while the arm is reaching or pressing is ignored. A tap while it withdraws starts a new reach from where the fingertip is.
- **F02-R7** The press nudges the picture only if the tapped point was on the picture at the moment of the tap, as in the spike: inside its frame, turned with it, or within 4 px of the frame's edge.

### The nudge

- **F02-R8** Each nudge counts one (n = 1, 2, 3...). A nudge sets the picture swinging toward a new target tilt on the other side of level (to the left if it is tilted right or level, to the right if it is tilted left). The target's size is random, between 1.3° and the larger of 2.4° and 8.5° − 0.4° x n. It is never level, except on the winning nudge.
- **F02-R9** The winning nudge is chosen at random when the level starts, from nudge 14 to nudge 19. Its target is exactly level.
- **F02-R10** The picture swings to its target as a damped swing: tilt = target + (start - target) x e^(-t / 0.42) x cos(2π x 1.05 x t), t in seconds since the nudge. After 2.4 s it rests exactly on the target. A nudge during a swing starts the new swing from the current tilt.

### Robert Ford in the glass

Withdrawn in P02, with the POC's art: Robert Ford comes back in the level's own pass. F02-R11, F02-R12 and F02-AC7 below are kept as the record of P01's design and are not built.

- **F02-R11** Withdrawn (P02). The glass shows the room behind the player ([03-art-direction.md](../03-art-direction.md), AR-07), with Robert Ford in it as a dark backlit silhouette with a thin rim of light. He follows a 34 s loop, then starts it again. His position x is in pixels from the picture's centre; between rows it moves in a straight line, and his pose is the earlier row's:

| Time (s) | x | Pose |
|---|---|---|
| 0 | 34 | aim |
| 8 | 34 | aim |
| 10 | 22 | lower |
| 11 | 22 | aim |
| 18 | 22 | aim |
| 20 | 10 | lower |
| 21 | 10 | sit |
| 30 | 10 | sit |
| 31 | 10 | lower |
| 33 | 34 | lower |
| 34 | 34 | aim |

  "aim" holds the revolver out level toward the player's back; "lower" lets it hang; "sit" sits him on the sofa with the revolver in his lap.
- **F02-R12** Withdrawn (P02). The reflection is seen only through the glass, inside the frame; it moves with the picture's centre but does not turn with it.

### Monologue and winning

- **F02-R13** Withdrawn (P02), with the monologue cards' words (TX-05 to TX-09). When the arm had withdrawn after nudge 1, 4, 7, 10 or 13, the matching monologue card ([F03](F03-cards.md), TX-05 to TX-09) is shown, each once per level, never after the winning nudge. If a tap calls the arm back before it has withdrawn, the card waits until the arm next withdraws; a card still waiting when the winning nudge lands is not shown. (The spike skipped such a card; the owner decides in OQ-04.)
- **F02-R14** From the winning nudge on, taps are ignored, so nothing can knock the picture off level again. When the winning swing has settled, the level stays on screen, level, for 1.4 s, then the level's outro cut scene starts (F02-R17).
- **F02-R15** Withdrawn (P02), with the cards: the picture kept settling under a card.

## Intro cut scene

- **F02-R16** Before the level, every time it starts (from START, from the level picker, or straight on from the level before it), its intro cut scene plays ([F03](F03-cards.md)): a title card with TX-23, then an animated shot labelled TX-24. Then the level starts, fresh: a new starting tilt and a new winning nudge.

## Outro cut scene

- **F02-R17** After the level (F02-R14), its outro cut scene plays: an animated shot labelled TX-25, then a title card with TX-26.
- **F02-R18** After the outro, play goes straight on to the next level's intro (FL-23). The picture level is the last level (FL-22), so the final cut scenes follow it ([F04](F04-ending.md)).

## Acceptance criteria

- **F02-AC1** Given a new level, then the starting tilt is between 7° and 11° from level, either way.
- **F02-AC2** Given a tilted picture, when a tap lands on the picture, then after the press its target is on the other side of level, between 1.3° and the cap for that nudge.
- **F02-AC3** Given a tap off the picture, then the arm reaches and withdraws but the nudge count does not change.
- **F02-AC4** Given the arm is reaching or pressing, when the player taps, then nothing changes.
- **F02-AC5** Given the winning nudge is k (14 to 19), then nudges before k never rest level and nudge k rests exactly level.
- **F02-AC6** Given a nudge, then 2.4 s later the tilt equals its target.
- **F02-AC7** Withdrawn (P02). Given the Ford loop, then at each table time he is at that row's x and pose, and the loop repeats every 34 s.
- **F02-AC8** Withdrawn (P02), with F02-R13.
- **F02-AC9** Given the winning swing has settled, then taps are ignored, and 1.4 s later the outro cut scene starts.
- **F02-AC10** Given the level picked in the picker or started from START, then its intro plays before it, and each start is a fresh level.
- **F02-AC11** Given the outro has ended, then the final cut scenes start.

## Not in this feature

How cut scenes look and are skipped ([F03](F03-cards.md)); the final cut scenes and the credits ([F04](F04-ending.md)); the exact pixels ([03-art-direction.md](../03-art-direction.md)); the level's real look, cards and music (its own level pass).
