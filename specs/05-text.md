# Text

Status: Draft (P01; P01's words withdrawn and the frame's placeholder words added in P02; the stakeout's words added in P04)

Every word the game shows, exactly. A blank line inside an entry is a blank line on screen. Code reads these from one place (`app/src/game/text.ts`); a change starts here.

Apart from the game's name (TX-01, the owner's), every word below is a **placeholder** ([P02](passes/P02-game-frame.md), Plumbing only): it labels what goes where, so the frame can be played. The frame's real words come in [P03](passes/P03-look-and-sound.md), and each level's in its level pass.

- **TX-35** Withdrawn (P04). Title cards were to be set in capitals because the Wood type face had no lower case. The owner scrapped that face (2026-12-13), and the Book face (AR-21) has both cases, so cards are set in ordinary sentence case like the rest of the game.

## Withdrawn

- **TX-02** to **TX-14**: Withdrawn (P02). P01's words, all from the spike: the title's "TAP TO BEGIN" and "1 PLAYER", the level's "TAP THE PICTURE", the five monologue cards, the win card, "YOU WIN THE GAME", the credits roll, "The End" and "TAP TO PLAY AGAIN". The owner wants nothing from the POC in the game (2026-12-06). They are in the history and in `docs/prior-art/spike/`.

## The game's name

- **TX-01** Name: `Jesse James Adventures` (OQ-02). On the main menu until P04-W9, which shows TX-53 there instead; the credits still name the game so (TX-33).
- **TX-53** The title over the main menu's scene, the owner's words (2026-12-13), in two lines (F13-R1): `The Adventures of` / `Jesse James`.

## Intro ([F12](features/F12-intro.md))

- **TX-15** Animated shot: `Intro: animation (placeholder)`
- **TX-16** Title card:
  ```
  Intro

  A title card (placeholder)
  ```

## Main menu and level picker ([F13](features/F13-main-menu.md))

- **TX-17** `START NEW GAME` (was START until 2026-12-13, when the owner asked for a separate "Start new game" button beside Resume)
- **TX-51** `RESUME` (the main menu, F13-R12)
- **TX-52** Withdrawn (P04-W13): `MENU`, the word on the button on every game screen. The button is a chevron with no word now (F13-R10, AR-33).
- **TX-18** `LEVELS` (the menu button and the picker's heading)
- **TX-19** `CREDITS`
- **TX-20** `MUSIC: ON`
- **TX-21** `MUSIC: OFF`
- **TX-27** Withdrawn (P04-W12): the stand-in picture level's button, `The picture (stand-in)`.
- **TX-28** `BACK`

## The stand-in picture level ([F02](features/F02-picture-level.md))

TX-22 to TX-26 are withdrawn (P04-W12): the owner had the stand-in taken out on 2026-12-13, "remove the place holder picture frame level". Kept as the record.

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

## The stakeout ([F06](features/F06-level-stakeout.md))

The owner wrote TX-36 and TX-37 (2026-12-13). The thought bubble's phrases are **placeholders** the owner will rewrite: "I'll have to work on the phrases. These are better, but they need work. For now, let's use a set of placeholder phrases. 8 total is fine." (2026-12-13). They follow his brief: "odd-sounding phrases that convey the strange way Bob's mind works. He should use a mix of simple and oddly specific vocabulary that makes you feel he is injecting \"fancy\" words into speech or thought." His first bubble line, `My cunning!`, and the common oaths suggested before (`Tarnation!` and the like, which he turned down as "too common") are not in the set. TX-38 is a draft for his review. TX-45 to TX-47 were drafts; the owner reviewed them (2026-12-14): "The dialogue between Bob and Frank is almost perfect. But Bob should use \"grit\" instead of \"sand\"", so TX-46 says grit.

- **TX-48** The picker's button: `The stakeout`
- **TX-36** Bob's intro card, first line: `If I show them my prowess, Frank and Jesse will rightly have us in the James Gang.`
- **TX-37** Bob's intro card, second line, under the first after a blank line: `I ought sneak up on Frank to show him my cunning.`
- **TX-38** The objective card:
  ```
  Objective

  Slyly approach Frank to gain his trust.

  Swipe up, down, left or right to step.
  ```
- **TX-39** The thought bubble, first phrase: `A most injudicious twig.`
- **TX-40** Second: `Hush, feet. Be circumspect.`
- **TX-41** Third: `I am a shadow. A sizeable, audible shadow.`
- **TX-42** Fourth: `That twig was not in my stratagem.`
- **TX-43** Fifth: `Steady, Robert. Exhibit the prowess.`
- **TX-44** Sixth: `The ground is in cahoots with Frank, evidently.`
- **TX-49** Seventh: `Quieter, boots. With more decorum.`
- **TX-50** Eighth, the last: `A trifling noise. Inconsequential, near enough.`
- **TX-45** Frank's first outro card: `I heard you coming clear back at the creek, boy. A hog in a corncrib makes less racket.`
- **TX-46** Bob's outro card: `I aim to ride with the James Gang, Mr. James. I've got grit, and I'm handy.`
- **TX-47** Frank's last outro card: `Git on home, boy. And don't come creeping back.`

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
