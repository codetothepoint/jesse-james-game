# F02 Picture level

Status: Draft (P01)

## Purpose

The game's one level: a crooked picture of a horse in a gilt frame. The player taps it to straighten it; it overshoots, again and again, while Robert Ford's reflection moves about in the glass behind them. In the end it hangs true.

## Requirements

### The room

- **F02-R1** The scene is drawn as [03-art-direction.md](../03-art-direction.md) describes: the papered wall in a shaft of window light, the picture hanging from a nail on a wire, its drop shadow, the glass with the room's reflection, and dust drifting in the light.
- **F02-R2** The picture hangs from the nail at (90, 92) and turns about it. Its tilt is an angle in degrees; positive turns it clockwise.

### Starting tilt and the hint

- **F02-R3** The level starts with the picture tilted by a random angle of 7° to 11°, to the left or right at random.
- **F02-R4** Until the first tap, "TAP THE PICTURE" (TX-04) pulses in the body font, centred at y = 286. After the first tap it fades out over 0.5 s and does not come back.

### Your arm

- **F02-R5** A tap anywhere sends your arm (white shirt sleeve, hand with the index finger out) from off-screen at the bottom right to the tapped point: it reaches over 0.32 s, easing out; presses for 0.18 s; then withdraws over 0.5 s.
- **F02-R6** A tap while the arm is reaching or pressing is ignored. A tap while it withdraws starts a new reach from where the fingertip is.
- **F02-R7** The press nudges the picture only if the tapped point was on the picture at the moment of the tap, as in the spike: inside its frame, turned with it, or within 4 px of the frame's edge.

### The nudge

- **F02-R8** Each nudge counts one (n = 1, 2, 3...). A nudge sets the picture swinging toward a new target tilt on the other side of level (to the left if it is tilted right or level, to the right if it is tilted left). The target's size is random, between 1.3° and the larger of 2.4° and 8.5° − 0.4° x n. It is never level, except on the winning nudge.
- **F02-R9** The winning nudge is chosen at random when the level starts, from nudge 14 to nudge 19. Its target is exactly level.
- **F02-R10** The picture swings to its target as a damped swing: tilt = target + (start - target) x e^(-t / 0.42) x cos(2π x 1.05 x t), t in seconds since the nudge. After 2.4 s it rests exactly on the target. A nudge during a swing starts the new swing from the current tilt.

### Robert Ford in the glass

- **F02-R11** The glass shows the room behind the player ([03-art-direction.md](../03-art-direction.md), AR-07), with Robert Ford in it as a dark backlit silhouette with a thin rim of light. He follows a 34 s loop, then starts it again. His position x is in pixels from the picture's centre; between rows it moves in a straight line, and his pose is the earlier row's:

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
- **F02-R12** The reflection is seen only through the glass, inside the frame; it moves with the picture's centre but does not turn with it.

### Monologue and winning

- **F02-R13** When the arm has withdrawn after nudge 1, 4, 7, 10 or 13, the matching monologue card ([F03](F03-cards.md), TX-05 to TX-09) is shown, each once per level, never after the winning nudge. If a tap calls the arm back before it has withdrawn, the card waits until the arm next withdraws; a card still waiting when the winning nudge lands is not shown. (The spike skipped such a card; the owner decides in OQ-04.)
- **F02-R14** From the winning nudge on, taps are ignored, so nothing can knock the picture off level again. When the winning swing has settled, the cut begins (FL-05): the level music stops, and the level stays on screen for 1.4 s with Robert Ford aiming wherever he stands; then the screen is black until the win card at 2.6 s ([F04](F04-ending.md)).
- **F02-R15** While a card is shown, the picture keeps settling, so it rests on its target when the level comes back.

## Acceptance criteria

- **F02-AC1** Given a new level, then the starting tilt is between 7° and 11° from level, either way.
- **F02-AC2** Given a tilted picture, when a tap lands on the picture, then after the press its target is on the other side of level, between 1.3° and the cap for that nudge.
- **F02-AC3** Given a tap off the picture, then the arm reaches and withdraws but the nudge count does not change.
- **F02-AC4** Given the arm is reaching or pressing, when the player taps, then nothing changes.
- **F02-AC5** Given the winning nudge is k (14 to 19), then nudges before k never rest level and nudge k rests exactly level.
- **F02-AC6** Given a nudge, then 2.4 s later the tilt equals its target.
- **F02-AC7** Given the Ford loop, then at each table time he is at that row's x and pose, and the loop repeats every 34 s.
- **F02-AC8** Given nudges 1, 4, 7, 10 and 13, then each opens its card once, after the arm has withdrawn.
- **F02-AC9** Given the winning swing has settled, then the cut starts, taps are ignored, and the level music stops.

## Not in this feature

The cards' look and timing ([F03](F03-cards.md)); what follows the cut ([F04](F04-ending.md)); the exact pixels ([03-art-direction.md](../03-art-direction.md)).
