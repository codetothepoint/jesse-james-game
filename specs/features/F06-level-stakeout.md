# F06 Level: The stakeout

Status: Draft (P04). Written 2026-12-13 from the owner's design; the owner approved building it as written in [P04](../passes/P04-level-stakeout.md).

A level and the two cut scenes around it ([02-game-flow.md](../02-game-flow.md), FL-16), from the [level template](../templates/level.md). Its place in the game is LV-03 in [02-game-flow.md](../02-game-flow.md), Levels: the game's first level.

The owner's first outline (2026-12-06): "In the first level, you are playing as Robert Ford. The intro shows the back of your head wearing that beat up top hat moving toward a thicket of trees. You see Frank in the distance. Then, you have to maneuver one step at a time closer to Frank. You avoid twigs on the ground. Of you step on one, you hear a snap and Frank moves a little. But nothing ever really happens. There is no way to loose the level. You just keep approaching Frank. When you get close, the game transitions to the outro where Frank notices you and tells you to get lost."

His design (2026-12-13), which this file follows:

> The intro is simple. We see Bob inch forward. Frank shifts slightly.
>
> A title card appears showing the face of Bob wearing his top hat and coat. The card reads, "If I show them my prowess, Frank and Jesse will rightly have us in the James Gang." A second line reads, "I ought sneak up on Frank to show him my cunning." This card will follow the standard title card protocol we establish for look, font, duration, etc.
>
> When this intro fades, the game play begins. This will be a top down view of a small map. Bob is at the bottom of the map, Frank is at the top of the map looking over the edge of the tracks. An Objective Card shows on the screen telling you that you must slyly approach Frank to gain his trust. The objective is to use cardinal swipes to navigate Bob toward Frank. You must avoid obstacles like rocks and bushes and twigs. You can't move through obstacles except twigs. If you step on a trig, you hear a snap. Stepping on a twig causes Frank to shift position slightly and a thought bubble appears saying one of the following phrases: "My cunning!" (Need suggestions for a few old-timey phrases)
>
> Nothing bad actually happens. You continue to make your way toward Frank. Once you are a couple swipes away from Frank, you achieve the objective and the level ends without fanfare.
>
> An outro shows Frank turning and using a title card to say something disparaging. Bob replied (which his own title card) saying something about joining the James Gang. We return to a title card of Frank telling Bob to scram.

## The scene in the film

Near Blue Cut, Missouri, in 1881, the James gang waits in the woods for the train they mean to rob. Bob Ford seeks out Frank James, hoping to win a place in the gang through him, and Frank, who despises him, turns him away.

Sources: the film's Wikipedia article, read 2026-12-06 (the gang plans Blue Cut while Bob makes "unsuccessful attempts to join the gang"); Mapping Contemporary Cinema, [The Assassination of Jesse James by the Coward Robert Ford](https://mcc.sllf.qmul.ac.uk/?p=646), read 2026-12-13: the gang waits in the woods near Blue Cut, and while they wait Bob approaches Frank to win Jesse's favour; Frank openly despises him. Neither source says Bob creeps up through the trees; that is the owner's staging. No dialogue or narration from the film (G-02): every card's words are the game's own ([05-text.md](../05-text.md)).

## Purpose

The player is Robert Ford, creeping toward the man he wants to impress. Nothing can go wrong, and nothing quite goes right.

## Intro cut scene

- **F06-R1** Withdrawn (P04), replaced by F06-R8 and F06-R9. It described the owner's first outline.
- **F06-R8** **Bob inches forward.** One animated shot of the stakeout scene (AR-28): from behind Bob, over his shoulder, Frank crouched far off at the edge of the cut. Over the shot Bob inches forward, and once, part way through, Frank shifts slightly. The shot lasts 4 s and skips like any shot (F03-R7 to F03-R10).
- **F06-R9** **Bob's card.** Then a title card with Bob's portrait (AR-29) and his two lines, TX-36 and TX-37, the second under the first. It follows the game's title card standard (F03-R14).
- **F06-R10** When the card ends, the level begins.

## The level

- **F06-R11** **The map.** Seen from above (AR-30): a grid of 20 columns by 11 rows of 16 px squares filling the screen's top 176 px plus 2 px above and below. The top row is the edge of the cut, where the ground drops to the railroad tracks; it cannot be entered. Frank sits in row 1 at column 10, looking out over the edge, his back to the player. Bob starts in row 10 at column 9. The rest of the squares are open ground, or hold a rock, a bush, a tree or a twig, as laid out in [The layout](#the-layout).
- **F06-R12** **The objective card.** When the level begins, the objective card (TX-38) shows over the map, centred. It is a card, so it follows the title card standard's time and fade (F03-R14): it closes on the player's first tap or swipe after the 0.5 s guard (FL-27), which only closes it (Bob does not move on that swipe), or else fades out when its time is up. While it shows, nothing else on the map moves.
- **F06-R2** **Swipes.** A swipe up, down, left or right (G-03, the four cardinal directions) moves Bob one square that way. A swipe is a touch that moves at least 8 game pixels between where it starts and where it lifts; its direction is the larger of its movement across and its movement down (a tie goes across). A shorter touch is a tap and does nothing on the map. A step takes 0.2 s, and Bob is drawn moving smoothly between the two squares, facing the way he steps. A swipe during a step is kept and taken when the step ends; only one is kept, the latest.
- **F06-R13** **What blocks.** Bob cannot step off the map, into the edge row, into a rock, a bush or a tree, or onto Frank's square. A swipe toward one of them does nothing: Bob turns to face that way and stays.
- **F06-R3** **Twigs.** A twig can be stepped on. Every way to Frank crosses at least one twig: the owner (2026-12-14): "there should not be a path that avoids twigs entirely. You should always step on at least one twig to get to Frank." The layout does this with a line of brush across the map, rocks, bushes and trees touching at their corners, whose only gaps are twigs.
- **F06-R4** **A snap.** When Bob steps onto a whole twig, as the step ends: a snap sounds (AU-15), the twig is drawn broken from then on, Frank shifts (F06-R14), and a thought bubble rises over Bob (F06-R15). A broken twig is quiet: stepping on it again does nothing more. Nothing else happens: there is no way to lose (G-01).
- **F06-R14** **Frank shifts.** Frank's figure moves 2 px sideways, to the right after the first snap, back to the left after the second, and so on. His square, and so the end of the level, does not change.
- **F06-R15** **The thought bubble.** A bubble over Bob's head shows one of the eight phrases TX-39 to TX-44, TX-49 and TX-50, in that order: the first snap shows the first phrase, the next snap the next, and after the last the list starts again. The bubble stays 2.5 s and follows Bob as he moves. A new snap replaces it with the next phrase at once, for a new 2.5 s.
- **F06-R5** **The end.** When a step ends with Bob two squares or fewer from Frank (counting squares across plus squares down), the objective is met. The level ends without fanfare: no words, no sound of its own (the music and the woods go on), nothing more moves; a thought bubble already showing runs out its time (F06-R15). Swipes do nothing from then on. 1.0 s later the outro begins.
- **F06-R6** Withdrawn (P04): its questions are answered by F06-R2 and F06-R11 to F06-R15.
- **F06-R17** **The map is data.** The owner (2026-12-13): "The level mechanics should work with any map design, so we should be able to redesign the map easily." The rules and the drawing read the map only from its layout (below, and the same rows in `app/src/game/stakeout-layout.ts`), so a redesign changes the layout and nothing else. Any layout the level can use plays: one character a square from the legend below; rows of equal length, at most 20 squares across and 11 down, the map centred on the screen; exactly one `F` and one `S`, both on open ground; `S` more than two squares from `F`; and some way from `S` to within two squares of `F` through open ground and twigs. A layout that breaks one of these is turned down when the game starts, naming what is wrong, and the unit tests load the layout, so a bad one fails the checks and is never deployed to a player. Edge squares (`=`) may be anywhere. F06-R3's every-way-crosses-a-twig is a rule for a good layout, checked by the tests, not by the game.
- **F06-R16** Every start of the level, from START, the picker or the run from the level before, is fresh: Bob at his start, every twig whole, Frank in his place, the phrases from the first, and the objective card showing.

### The layout

Row 0 is the top. `=` the edge of the cut, `.` open ground, `R` a rock, `B` a bush, `T` a tree, `w` a twig, `F` Frank, `S` Bob's start.

```
====================
.T........F.......T.
....R..w........B...
...B.........w......
....................
BRwB...BTwRB........
...BRwBB...BBwR..BTw
..............RBwB..
.....R.w...B........
..T.........w.T.w...
TB.......S........BT
```

## Outro cut scene

- **F06-R7** Frank notices Bob and sends him off, in four shots (F03-R7):
  1. An animated shot of the stakeout scene (AR-28), 4 s: Frank turns toward the way Bob came (drawn as AR-28 says).
  2. A title card with Frank's portrait (AR-29): TX-45, Frank's disparaging word.
  3. A title card with Bob's portrait: TX-46, Bob saying he means to join the James Gang.
  4. A title card with Frank's portrait: TX-47, Frank telling Bob to clear off.

  Every card follows the title card standard (F03-R14). Then play goes straight on to the next level's intro (FL-23).

## Music

The owner first said (2026-12-13) "We can work on the music later", then the same evening left it to us: "I'll leave it to you to pick a mood appropriate sound track. You also pick the sound effects to go along with the action - twigs snapping, shuffling through the space, and some light ambient sounds. A subtle buzzing when one of the thought bubbles shows indicating we are in Bob's mind."

- **F06-R18** **The level's sound.** From the start of the intro cut scenes to the end of the outro, the stakeout's own piece, *Brush and Rail*, plays and loops (AU-16), from its beginning each time the level is entered, while the music toggle is on. Under it, the woods loop (AU-17), toggle or not. A step begins with a shuffle (AU-18); a snap (AU-15) comes with the buzz of Bob's mind (AU-19). When the outro ends, *Dust on the Frame* comes back from its beginning (AU-14); while the stakeout is the last level (FL-22, since P04-W12), the final cut scenes follow it and *The Picture Hangs True* starts with them instead (AU-06), and *Dust on the Frame* comes back from its beginning after that piece.

## Acceptance criteria

- **F06-AC1** Given Bob steps onto a whole twig, then as the step ends a snap sounds, the twig is broken, Frank's figure is 2 px to the side, a thought bubble shows the next phrase, and the level goes on.
- **F06-AC2** Given any number of snaps, then the level never ends except by Bob coming within two squares of Frank.
- **F06-AC3** Given Bob ends a step two squares or fewer from Frank, then 1.0 s later the outro begins, and its cards are TX-45, TX-46 and TX-47 in that order.
- **F06-AC4** Given the layout, then there is a way from Bob's start to within two squares of Frank through open ground and twigs, there is none through open ground alone, and Bob's start, Frank's square and the edge row are as F06-R11 says.
- **F06-AC5** Given a swipe toward a rock, a bush, a tree, the edge, Frank or the map's side, then Bob stays on his square.
- **F06-AC6** Given the objective card shows, when the player swipes at 0.4 s, then nothing happens; at 0.5 s or later, the card closes and Bob does not move; the next swipe moves him.
- **F06-AC7** Given a broken twig, when Bob steps on it again, then no snap sounds, Frank does not move, and no new bubble shows.
- **F06-AC8** Given nine snaps, then the bubbles show TX-39 to TX-44, TX-49, TX-50 and then TX-39 again, and Frank's figure has moved right, left, right, left, right, left, right, left, right.
- **F06-AC9** Given a touch that moves 7 game pixels, then it is a tap; given one that moves 8 or more, it is a swipe in the direction of its larger movement.
- **F06-AC11** Given another layout that the level can use, such as a 5 x 6 map, then it is centred on the screen and Bob can walk it to its end; given one that breaks a rule of F06-R17, then the game names what is wrong and does not start.
- **F06-AC12** Given the stakeout is entered, with the music on, then *Brush and Rail* plays from its beginning through the intro, the level and the outro, and the woods loop under it; with the music off, the woods still play and no piece does; after the outro, *Dust on the Frame* plays from its beginning, or, while the stakeout is the last level, *The Picture Hangs True* with the final cut scenes, then *Dust on the Frame* from its beginning back on the menu.
- **F06-AC13** Given Bob begins a step, then a shuffle sounds; given a swipe into a rock, then none does; given a snap, then the buzz sounds with it.
- **F06-AC10** Given a swipe during a step, then Bob takes it as soon as the step ends; given two, only the second is taken.

## Not in this feature

Restyling the main menu, the picker and the frame's other cards (P03). Blue Cut, the next level in the game, which is not built yet: after this outro, play goes to the next built level (FL-23).
