# P02 The game's frame

Status: Proposed (2026-12-06). An outline for the owner to agree. Its open questions (OQ-07 to OQ-10) are answered; its work items are written when it is planned.

## Plumbing only

The owner (2026-12-06): "I don't want anything from the POC in the game. For now, the reference level (leveling the painting) is just a placeholder." He then agreed to split the frame from its look and sound ("Rewrite it that way"). So P02 builds the game's frame as working plumbing, and nothing in it is final:

- **Placeholders throughout.** Scenes are plain (blank or flat shapes, no drawn art), text is in one stock font, and music is a neutral placeholder sound, enough to check the music toggle and the first-tap rule (AU-07). Which stock font and which placeholder sound are chosen when the pass is planned.
- **Nothing from the POC ships.** P02 takes out of the app the spike's two pieces (*Dust on the Frame*, AU-04, and *The Picture Hangs True*, AU-06), its art (the parlour and everything drawn after the spike, [03-art-direction.md](../03-art-direction.md)) and its fonts (Jersey 10 and Micro 5, AR-10).
- **The picture level is a stand-in.** It stays in the game only so the frame has a level to play through, drawn as plainly as the rest. Its real version is made later, in its own [level pass](README.md#a-level-pass).
- **No words, look or music decided here.** The title cards' words, the fonts, the palette, the art style, the main theme (AU-11) and every piece of music belong to [P03](P03-look-and-sound.md) and the level passes. Card text in P02 is placeholder wording, which P03 and the level passes replace.

## First: landscape

The owner chose landscape on 2026-12-06 ([ADR-0005](../adr/0005-landscape.md)). P02 starts by turning the build sideways, before anything else in the frame: a 320 x 180 screen, the manifest's orientation, the browser tests in landscape, and what the game shows on a phone held upright. It may be planned and built ahead of the rest of the pass.

## Goal

The whole game's shape, working end to end on the phone with placeholders: an intro, then the main menu (Start, Levels, Credits and a music toggle) in place of today's title screen; the level picker, every level open, with the stand-in picture level in it; the picture level between its own intro and outro cut scenes; the final cut scenes and the credits; every title card and cut scene skippable with a tap after a 0.5 s guard; play going straight on from each level's outro to the next level's intro. After P02 come the game's look and sound ([P03](P03-look-and-sound.md)), then one [level pass](README.md#a-level-pass) per level, each dropping into this frame.

## Demo

Written when the pass is planned. In outline: open the game, watch (or tap through) the placeholder intro to the main menu; turn the music off and on; start the game, or pick the picture level in the level picker; watch its placeholder intro, play it, watch its outro; then the placeholder final cut scenes and the credits; choose Credits from the menu. Nothing on screen or in the speaker comes from the POC.

## Spec scope

| Document | Change in this pass |
|---|---|
| [01-design-rules.md](../01-design-rules.md) G-06, [F01](../features/F01-title.md) to [F04](../features/F04-ending.md) | Every position and size rewritten for the 320 x 180 landscape screen ([ADR-0005](../adr/0005-landscape.md)) |
| [02-game-flow.md](../02-game-flow.md) | FL-11 to FL-13, FL-17 to FL-20, FL-22 and FL-23 built; their rows join "Built so far", which is rewritten for the new flow |
| [00-vision.md](../00-vision.md), [01-design-rules.md](../01-design-rules.md) | G-04 changed (done 2026-12-06): a tap skips after a 0.5 s guard. P02 builds it, replacing F03-R4's 2.4 s |
| features/ | New: the intro, the main menu and level picker, skipping, the final cut scenes, each with placeholder content. F01 (title) and F04 (ending) reworked to fit; F02 becomes the stand-in level and gains placeholder intro and outro cut scenes ([level template](../templates/level.md)) |
| [03-art-direction.md](../03-art-direction.md) | The spike's look (AR-02 to AR-10) taken out of the game; what the placeholders are |
| [04-audio.md](../04-audio.md) | AU-04 and AU-06 taken out of the game; the placeholder sound; the music toggle (AU-13) |
| [05-text.md](../05-text.md) | The P01 entries taken out; placeholder wording for the new screens |
| `06-architecture.md` | Created for the music toggle's memory (AU-13, proposed): what is stored, under a `jjg-` name (G-07). The picker stores nothing, since every level is open (FL-13) |

To decide when the pass is planned: the stock font, the placeholder sound, and how today's cut, win card and credits become the picture level's outro, the final cut scenes and the credits.

Out of scope: the main theme (AU-11), any music, the title cards' words, fonts, palette and art style (all [P03](P03-look-and-sound.md) and the level passes); any level other than the stand-in picture level.

## Work items

Written when the pass is planned.

## Review

Not run yet.

## Phone check

Not run yet.
