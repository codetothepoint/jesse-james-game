# P02 The game's frame

Status: Proposed (2026-12-06). An outline for the owner to agree; its work items are written once [OQ-07 to OQ-10](../open-questions.md) are answered.

## Goal

The whole game's shape, playable on the phone with the one level built so far: an intro that promises adventure, then the main menu; the level picker, with the picture level in it; the picture level between its own intro and outro cut scenes; the final cut scenes and the credits; every title card and cut scene skippable with a tap; and the main theme, written and running through the music. After P02, each new level is a [level pass](README.md#a-level-pass) that drops into this frame.

## Demo

Written when the pass is planned. In outline: open the game, watch (or tap through) the intro to the main menu; start the game, or pick the picture level in the level picker; watch its intro, play it, watch its outro; then the final cut scenes and the credits, hearing the main theme throughout.

## Spec scope

| Document | Change in this pass |
|---|---|
| [02-game-flow.md](../02-game-flow.md) | FL-11 to FL-13 and FL-17 to FL-22 built; their rows join "Built so far", which is rewritten for the new flow |
| [00-vision.md](../00-vision.md), [01-design-rules.md](../01-design-rules.md) | G-04 changed if the owner's answer to OQ-07 calls for it |
| features/ | New: the intro, the main menu and level picker, skipping, the final cut scenes. F01 (title) and F04 (ending) reworked to fit; F02 gains its intro and outro cut scenes ([level template](../templates/level.md)) |
| [03-art-direction.md](../03-art-direction.md), [05-text.md](../05-text.md) | The new screens and every new card's words |
| [04-audio.md](../04-audio.md) | The main theme (AU-11); the music for the intro, the picture level's cut scenes and the final cut scenes; how *Dust on the Frame* and *The Picture Hangs True* take up the main theme |
| `06-architecture.md` | Created if the level picker remembers progress (OQ-09): what is stored, under a `jjg-` name (G-07) |

To decide when the pass is planned: how today's cut, win card ("YOU WIN THE GAME") and credits become the picture level's outro, the final cut scenes and the credits.

Out of scope: any level other than the picture level.

## Work items

Written when the pass is planned.

## Review

Not run yet.

## Phone check

Not run yet.
