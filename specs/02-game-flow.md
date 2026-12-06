# Game flow

Status: Draft (P01; the whole game's structure added 2026-12-06 from the owner's description)

The screens and how the player moves between them. Every screen is drawn into the game's framebuffer: landscape from P02 on (G-06, [ADR-0005](adr/0005-landscape.md)), 180 x 320 portrait in the P01 build. The only input is a tap (G-03).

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
| FL-12 | **Main menu.** It replaces today's title screen, and the intro plays before it. Its options: Start (from the first level), Levels (the level picker), Credits (the credits scroll), and a music on/off toggle ([OQ-08](open-questions.md), answered). | P02 |
| FL-13 | **Level picker.** Lists the game's levels in game order (FL-15), every one open from the start: it is a way to jump into the game at any point. Choosing a level plays its intro cut scene, then the level, and play goes on from there (FL-23) ([OQ-09](open-questions.md), [OQ-10](open-questions.md), answered). | P02 |
| FL-14 | **Levels.** Every level is based on a scene from the film. The levels are listed in [Levels](#levels). | One level per pass |
| FL-15 | **Order.** The levels play in the order their scenes come in the film. A level built later than another may still come before it. | One level per pass |
| FL-16 | **A level's cut scenes.** Every level has an intro cut scene before it and an outro cut scene after it. A cut scene moves the story on with animation and title cards. The cut scenes between two levels carry the story from one to the next. | With each level |
| FL-17 | **Ending.** After the last level's outro come a final series of cut scenes, then the credits scroll. | P02 |
| FL-18 | **Skipping.** Every title card and every cut scene can be skipped with a tap. A tap in its first 0.5 s is ignored, as a guard against a stray tap from the screen before; after that a tap skips at once ([OQ-07](open-questions.md), answered; G-04). | P02 |
| FL-19 | **Runs of cut scenes.** Where several cut scenes come in a row, a tap moves to the next one, never past the whole run. | P02 |
| FL-20 | **The picker grows.** Each pass that adds a level adds it to the level picker in its place in the order (FL-15). | One level per pass |
| FL-21 | **Music.** Every level, and the cut scenes around it, has its own original 8-bit music, and one main theme runs through all of it ([04-audio.md](04-audio.md) AU-11, AU-12). | P03 and each level |
| FL-22 | **The final level.** The picture level ([F02](features/F02-picture-level.md)) is the last level. Now in question: the telegraph comes after it in the film ([OQ-16](open-questions.md)). | P02 |
| FL-23 | **Straight on.** Finishing a level goes on to its outro and then straight into the next level's intro, wherever play started; after the last level come the final cut scenes (FL-17) ([OQ-10](open-questions.md), answered). | P02 |

## Levels

The game's levels, in game order (FL-15). A level gets a row here when the owner picks it; candidates wait in [OQ-06](open-questions.md). `LV-nn` IDs are given in the order levels are picked, not the order they play, and are never reused.

| ID | Level | Scene in the film | Spec | Pass | Status |
|---|---|---|---|---|---|
| LV-03 | The stakeout (the first level) | Bob Ford creeps through the trees toward Frank James, who turns him away | [F06](features/F06-level-stakeout.md) | Its own level pass, after P03 | Picked 2026-12-06 |
| LV-04 | The camp (the second level) | At the gang's camp: ladling soup for everyone | Idea in [OQ-06](open-questions.md), candidate 8; spec written in its pass | Its own level pass, after P03 | Picked 2026-12-06; details open |
| LV-02 | Blue Cut (the third level) | The James gang stops a train at night with a pile of railroad ties, Jesse on the pile with a lantern | [F05](features/F05-level-blue-cut.md) | Its own level pass, after P03 | Picked 2026-12-06 |
| LV-05 | Snow burial (the fourth level) | After Bob shoots Wood Hite at the Bolton house, the body is dumped in a ravine and covered with snow | [F07](features/F07-level-snow-burial.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-12](open-questions.md)) |
| LV-06 | Ed Miller's shack (the fifth level) | Jesse looks around Ed Miller's cluttered shack while Ed, pale with fear, tidies; Jesse offers to take him to town for dinner | [F08](features/F08-level-ed-miller.md) | Its own level pass, after P03 | Picked 2026-12-06; intro undecided ([OQ-13](open-questions.md)) |
| LV-07 | The frozen lake (the sixth level; order to confirm) | Jesse fires into a frozen lake; the player is the fish beneath | [F09](features/F09-level-frozen-lake.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-14](open-questions.md)) |
| LV-08 | The shoe box (the seventh level; order to confirm) | Bob Ford's box of Jesse James keepsakes, hidden under his bed | [F10](features/F10-level-shoe-box.md) | Its own level pass, after P03 | Picked 2026-12-06; intro and outro undecided ([OQ-14](open-questions.md)) |
| LV-01 | Straightening the picture | Jesse straightens a picture while Robert Ford, reflected in its glass, aims at his back | [F02](features/F02-picture-level.md) | P01; a stand-in from P02; its real version in its own level pass | Built, without its own intro and outro; a placeholder (the owner, 2026-12-06) |
| LV-09 | The telegraph (after the picture level; order to confirm) | After the assassination, the news that Jesse is dead goes out by telegraph; the player is the operator | [F11](features/F11-level-telegraph.md) | Its own level pass, after P03 | Picked 2026-12-06; place and cut scenes undecided ([OQ-16](open-questions.md)) |

## Built so far

The flow the game has today (P01): the picture level on its own, between a title and the credits.

```
Title --tap--> Picture level <--> Monologue card
                    |
             winning nudge settles
                    v
                 The cut --> Win card --> Credits (ending on The End) --tap--> Title
```

| ID | From | To | When | Spec |
|---|---|---|---|---|
| FL-01 | Start | Title | The game opens | [F01](features/F01-title.md) |
| FL-02 | Title | Picture level | Any tap | [F01](features/F01-title.md) |
| FL-03 | Picture level | Monologue card | After certain nudges | [F02](features/F02-picture-level.md), [F03](features/F03-cards.md) |
| FL-04 | Monologue card | Picture level | Its time is up, or a tap once it can be dismissed | [F03](features/F03-cards.md) |
| FL-05 | Picture level | The cut | The winning nudge's swing settles | [F02](features/F02-picture-level.md) |
| FL-06 | The cut | Win card | 2.6 s after the cut starts | [F04](features/F04-ending.md) |
| FL-07 | Win card | Credits | A tap once allowed, or on its own | [F04](features/F04-ending.md) |
| FL-08 | Credits | Title | A tap once allowed | [F04](features/F04-ending.md) |

- **FL-09** Going back to the title starts a fresh level: a new starting tilt, a new winning nudge, no cards shown yet.
- **FL-10** Music follows the screen ([04-audio.md](04-audio.md)): the level piece from the first tap on the title until the cut, the credits piece through the credits, silence elsewhere.
