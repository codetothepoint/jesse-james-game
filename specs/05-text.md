# Text

Status: Draft (P01; P01's words withdrawn and the frame's placeholder words added in P02)

Every word the game shows, exactly. A blank line inside an entry is a blank line on screen. Code reads these from one place (`app/src/game/text.ts`); a change starts here.

Apart from the game's name (TX-01, the owner's), every word below is a **placeholder** ([P02](passes/P02-game-frame.md), Plumbing only): it labels what goes where, so the frame can be played. The frame's real words come in [P03](passes/P03-look-and-sound.md), and each level's in its level pass.

- **TX-35 Capitals on title cards.** The title card font (AR-21) has capitals only, so every title card's words are set in capitals, from the moment P03 puts that font in the game (the placeholders below keep the stock font until then).

## Withdrawn

- **TX-02** to **TX-14**: Withdrawn (P02). P01's words, all from the spike: the title's "TAP TO BEGIN" and "1 PLAYER", the level's "TAP THE PICTURE", the five monologue cards, the win card, "YOU WIN THE GAME", the credits roll, "The End" and "TAP TO PLAY AGAIN". The owner wants nothing from the POC in the game (2026-12-06). They are in the history and in `docs/prior-art/spike/`.

## The game's name

- **TX-01** Name: `Jesse James Adventures` (OQ-02). On the main menu, on one line ([F13](features/F13-main-menu.md)).

## Intro ([F12](features/F12-intro.md))

- **TX-15** Animated shot: `Intro: animation (placeholder)`
- **TX-16** Title card:
  ```
  Intro

  A title card (placeholder)
  ```

## Main menu and level picker ([F13](features/F13-main-menu.md))

- **TX-17** `START`
- **TX-18** `LEVELS` (the menu button and the picker's heading)
- **TX-19** `CREDITS`
- **TX-20** `MUSIC: ON`
- **TX-21** `MUSIC: OFF`
- **TX-27** The stand-in picture level's button: `The picture (stand-in)`
- **TX-28** `BACK`

## The stand-in picture level ([F02](features/F02-picture-level.md))

- **TX-22** Hint: `Tap the picture to level it`
- **TX-23** Intro title card:
  ```
  The picture

  Intro card (placeholder)
  ```
- **TX-24** Intro animated shot: `Picture intro: animation (placeholder)`
- **TX-25** Outro animated shot: `Picture outro: animation (placeholder)`
- **TX-26** Outro title card:
  ```
  The picture

  Outro card (placeholder)
  ```

## Ending ([F04](features/F04-ending.md))

- **TX-29** First final cut scene, animated shot: `Final scene 1: animation (placeholder)`
- **TX-30** First final cut scene, title card:
  ```
  Final scene 1

  A title card (placeholder)
  ```
- **TX-31** Second final cut scene, animated shot: `Final scene 2: animation (placeholder)`
- **TX-32** Second final cut scene, title card:
  ```
  Final scene 2

  A title card (placeholder)
  ```
- **TX-33** Credits roll, one line each:
  ```
  Credits (placeholder)

  Jesse James Adventures

  The real credits come later.

  The end
  ```
- **TX-34** Under the held roll: `Tap to go back to the menu`
