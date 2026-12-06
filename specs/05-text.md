# Text

Status: Draft (P01). The P01 entries leave the game in P02 (nothing from the POC ships, the owner, 2026-12-06); the frame's own words come in [P03](passes/P03-look-and-sound.md) and each level's in its level pass.

Every word the game shows, exactly. A blank line inside an entry is a blank line on screen. Code reads these from one place (`app/src/game/text.ts`); a change starts here.

## Title ([F01](features/F01-title.md))

- **TX-01** Name, two lines: `Jesse James` / `Adventures` (OQ-02).
- **TX-02** `TAP TO BEGIN`
- **TX-03** `1 PLAYER`

## Picture level ([F02](features/F02-picture-level.md))

- **TX-04** `TAP THE PICTURE`

Monologue cards ([F03](features/F03-cards.md)), by the nudge after which each appears:

- **TX-05** (nudge 1)
  ```
  It has been crooked
  as long as I have
  lived in this house.
  ```
- **TX-06** (nudge 4)
  ```
  The horse does not know it is crooked.

  I have known it
  for some time.
  ```
- **TX-07** (nudge 7)
  ```
  A man takes off his guns
  and the room feels larger.

  Or smaller.
  ```
- **TX-08** (nudge 10)
  ```
  Someone is in the glass.

  Someone is always
  in the glass.
  ```
- **TX-09** (nudge 13)
  ```
  If I can fix this one thing,
  I can rest.
  ```

## Ending ([F04](features/F04-ending.md))

- **TX-10** Win card:
  ```
  It hangs true.

  Everything is
  where it should be.
  ```
- **TX-11** `YOU WIN THE GAME`
- **TX-12** Credits roll, one line each. *(gilt)* lines are in gilt, *(heading)* lines are headings, others are names; `–` is a blank line.

  | Line | Kind |
  |---|---|
  | Thank you for playing. | gilt |
  | – | |
  | PICTURE STRAIGHTENING | heading |
  | Jesse | name |
  | – | |
  | STANDING BEHIND YOU | heading |
  | Robert Ford | name |
  | – | |
  | SITTING DOWN, BRIEFLY | heading |
  | Robert Ford | name |
  | – | |
  | THE HORSE | heading |
  | The Horse | name |
  | – | |
  | THE SOFA | heading |
  | Itself | name |
  | – | |
  | NAIL | heading |
  | One (1) Nail | name |
  | – | |
  | DUST | heading |
  | Courtesy of Missouri | name |
  | – | |
  | LEVEL DESIGN | heading |
  | Gravity | name |
  | – | |
  | – | |
  | No pictures were harmed. | gilt |
  | – | |
  | – | |
  | The End | gilt |

- **TX-13** `The End`
- **TX-14** `TAP TO PLAY AGAIN`

All of this text is from the spike, which the owner approved, except TX-01, his chosen name, which replaces the film's title and the line "THE VIDEO GAME" on the spike's title screen.
