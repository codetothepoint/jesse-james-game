# Game flow

Status: Draft (P01)

The screens and how the player moves between them. Every screen is drawn into the game's 180 x 320 framebuffer; the only input is a tap (G-03).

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
