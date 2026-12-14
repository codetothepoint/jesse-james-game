# Game flow

Status: Draft (P01; the whole game's structure added 2026-12-06 from the owner's description; Built so far rewritten for the frame in P02)

The screens and how the player moves between them. Every screen is drawn into the game's 320 x 180 landscape framebuffer (G-06, [ADR-0005](adr/0005-landscape.md)). The only input is a tap (G-03).

This document has two parts. [The whole game](#the-whole-game) is the structure the owner set out on 2026-12-06: the finished game, built over many passes. [Built so far](#built-so-far) is the flow the game has today. Each rule in the first part names the pass that builds it; until then the game does not meet it, and that is expected. When a pass builds a rule, it moves the matching rows into the second part.

## The whole game

The owner's description (2026-12-06): "The game will be a collection of levels based on scenes from the film. Between each level will be cut scenes that progress the narrative using animation and title cards. The game will start with an intro scene that promises adventure. The intro concludes at the main menu."

```
Intro --> Main menu --start--> L1 intro > L1 > L1 outro > L2 intro > L2 > ... > Ln outro
              |                                                                     |
              +--level picker--> Lk intro > Lk > Lk outro > ...                     v
                                                              Final cut scenes > Credits
```

| ID | Rule | Built in |
|---|---|---|
| FL-11 | **Intro.** The game opens on an intro scene that promises adventure. It ends at the main menu. | P02 |
| FL-12 | **Main menu.** It replaces P01's title screen, and the intro plays before it. Its options: Resume (while a game is paused, FL-29), Start new game (from the first level), Levels (the level picker), Credits (the credits scroll), and a music on/off toggle ([OQ-08](open-questions.md), answered). | P02 |
| FL-13 | **Level picker.** Lists the game's levels in game order (FL-15), every one open from the start: it is a way to jump into the game at any point. Choosing a level plays its intro cut scene, then the level, and play goes on from there (FL-23) ([OQ-09](open-questions.md), [OQ-10](open-questions.md), answered). | P02 |
| FL-14 | **Levels.** Every level is based on a scene from the film. The levels are listed in [Levels](#levels). | One level per pass |
| FL-15 | **Order.** The levels play in the order their scenes come in the film. A level built later than another may still come before it. | One level per pass |
| FL-16 | **A level's cut scenes.** Every level has an intro cut scene before it and an outro cut scene after it. A cut scene moves the story on with animation and title cards. The cut scenes between two levels carry the story from one to the next. | With each level |
| FL-17 | **Ending.** After the last level's outro come a final series of cut scenes, then the credits scroll. | P02 |
| FL-18 | **Skipping.** Every title card and every cut scene can be skipped with a tap. A tap in its first 0.5 s is ignored, as a guard against a stray tap from the screen before; after that a tap skips at once ([OQ-07](open-questions.md), answered; G-04). | P02 |
| FL-19 | **Runs of cut scenes.** Where several cut scenes come in a row, a tap moves to the next one, never past the whole run. | P02 |
| FL-20 | **The picker grows.** Each pass that adds a level adds it to the level picker in its place in the order (FL-15). | One level per pass |
| FL-21 | **Music.** Every level, and the cut scenes around it, has its own original 8-bit music, and one main theme runs through all of it ([04-audio.md](04-audio.md) AU-11, AU-12). | P03 and each level |
| FL-22 | **The final level.** The last built level in game order (FL-15) is the last level, and the final cut scenes follow it (FL-17). The stand-in picture level ([F02](features/F02-picture-level.md)) was last until the owner had it taken out on 2026-12-13: "remove the place holder picture frame level". Which level ends the finished game is open ([OQ-16](open-questions.md)). | P02; P04-W12 |
| FL-23 | **Straight on.** Finishing a level goes on to its outro and then straight into the next level's intro, wherever play started; after the last level come the final cut scenes (FL-17) ([OQ-10](open-questions.md), answered). | P02 |

## Levels

The game's levels, in game order (FL-15). A level gets a row here when the owner picks it; candidates wait in [OQ-06](open-questions.md). `LV-nn` IDs are given in the order levels are picked, not the order they play, and are never reused.

| ID | Level | Scene in the film | Spec | Pass | Status |
|---|---|---|---|---|---|
| LV-03 | The stakeout (the first level) | Bob Ford creeps through the trees toward Frank James, who turns him away | [F06](features/F06-level-stakeout.md) | [P04](passes/P04-level-stakeout.md) | Picked 2026-12-06; designed by the owner 2026-12-13; built in P04 |
| LV-04 | The camp (the second level) | At the gang's camp: ladling soup for everyone | Idea in [OQ-06](open-questions.md), candidate 8; spec written in its pass | Its own level pass, after P03 | Picked 2026-12-06; details open |
| LV-02 | Blue Cut (the third level) | The James gang stops a train at night with a pile of railroad ties, Jesse on the pile with a lantern | [F05](features/F05-level-blue-cut.md) | Its own level pass, after P03 | Picked 2026-12-06 |
| LV-05 | Snow burial (the fourth level) | After Bob shoots Wood Hite at the Bolton house, the body is dumped in a ravine and covered with snow | [F07](features/F07-level-snow-burial.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-12](open-questions.md)) |
| LV-06 | Ed Miller's shack (the fifth level) | Jesse looks around Ed Miller's cluttered shack while Ed, pale with fear, tidies; Jesse offers to take him to town for dinner | [F08](features/F08-level-ed-miller.md) | Its own level pass, after P03 | Picked 2026-12-06; intro undecided ([OQ-13](open-questions.md)) |
| LV-07 | The frozen lake (the sixth level; order to confirm) | Jesse fires into a frozen lake; the player is the fish beneath | [F09](features/F09-level-frozen-lake.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-14](open-questions.md)) |
| LV-08 | The shoe box (the seventh level; order to confirm) | Bob Ford's box of Jesse James keepsakes, hidden under his bed | [F10](features/F10-level-shoe-box.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-14](open-questions.md)) |
| LV-01 | Straightening the picture | Jesse straightens a picture while Robert Ford, reflected in its glass, aims at his back | [F02](features/F02-picture-level.md) | P01; a stand-in from P02; taken out in P04-W12 | Taken out 2026-12-13 (the owner: "remove the place holder picture frame level"); not in the picker. Its real version, if it comes back, in its own level pass |
| LV-09 | The telegraph (after the picture level; order to confirm) | After the assassination, the news that Jesse is dead goes out by telegraph; the player is the operator | [F11](features/F11-level-telegraph.md) | Its own level pass, after P03 | Picked 2026-12-06; place and cut scenes undecided ([OQ-16](open-questions.md)) |

## Built so far

The flow the game has from P02: the frame, with one level. From P04 that level is the stakeout (LV-03): START plays its intro, and its outro goes straight on to the final cut scenes (FL-22, FL-23). The stand-in picture level was the one level from P02 and came after the stakeout until P04-W12 took it out. FL-11 to FL-13, FL-17 to FL-19, FL-22 and FL-23 above are built; the moves below fill in the rest. Every screen is a placeholder ([P02](passes/P02-game-frame.md), Plumbing only).

```
Intro --> Main menu --START NEW GAME--> Stakeout intro > Stakeout > Stakeout outro > Final cut scenes > Credits --tap--> Main menu
            |  ^  |                 ^
            |  |  +--LEVELS--> Level picker --pick--+
            |  |                    |
            |  +-------BACK---------+
            +--CREDITS--> Credits --tap--> Main menu

Any screen of play --MENU--> Main menu --RESUME--> back where it was (FL-28, FL-29)
```

| ID | From | To | When | Spec |
|---|---|---|---|---|
| FL-24 | Main menu | Credits | CREDITS is tapped. The final cut scenes do not play first | [F13](features/F13-main-menu.md), [F04](features/F04-ending.md) |
| FL-25 | Credits | Main menu | A tap once the guard is over, however the credits were reached. The intro does not play again | [F04](features/F04-ending.md) |
| FL-26 | Level picker | Main menu | BACK is tapped | [F13](features/F13-main-menu.md) |
| FL-28 | Any screen of play: a cut scene, a title card, a level | Main menu | MENU, top left, is tapped past the guard. The game is paused where it was (except in the intro) | [F13](features/F13-main-menu.md) F13-R10, F13-R11 |
| FL-29 | Main menu | The paused screen, as it was | RESUME, shown only while a game is paused, is tapped. START NEW GAME, or a level from the picker, drops the pause instead | [F13](features/F13-main-menu.md) F13-R12 |
| FL-27 | Main menu, level picker, a level | – | A tap in a screen's first 0.5 s is ignored, as on a card (FL-18), so the tap that ended the screen before cannot press a button or play a move (added in P02's review) | [F13](features/F13-main-menu.md) |

- **FL-01 to FL-10** Withdrawn in P02: the P01 flow (title, picture level, monologue cards, the cut, win card, credits, title).
- Every start of a level, from START or the picker, is a fresh level ([F06](features/F06-level-stakeout.md) F06-R16 for the stakeout).
