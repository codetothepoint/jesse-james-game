# Passes

The game is built in passes. Each pass ends with something the owner can install and play on a phone, and each is fully specified before its code is written. A pass specifies only what it builds; later passes deepen the same documents. The loop each pass follows is in [docs/workflow.md](../../docs/workflow.md).

A pass file (from the [pass template](../templates/pass.md)) holds the goal, the demo, which spec documents it writes or changes, its work items, the review findings, and the phone check results.

| Pass | Goal | Status |
|---|---|---|
| [P00](P00-scaffold.md) | Scaffold: layout, tooling, workflow; an installable placeholder | Done |
| [P01](P01-walking-skeleton.md) | Walking skeleton: every piece of the spike, specified and built fresh in the app, playing end to end | In progress |
| [P02](P02-game-frame.md) | Landscape first ([ADR-0005](../adr/0005-landscape.md)), then the game's frame as plumbing with placeholders: intro, main menu with music toggle, level picker, cut scenes and title cards, skipping, play-through, final cut scenes and credits. The picture level is a stand-in; nothing from the POC ships but its two pieces of music | In progress |
| [P03](P03-look-and-sound.md) | The game's look and sound, decided with the owner: title card fonts, palette, art style, the main theme and how each level's music takes it up. Its result is the style spec every level pass follows | Proposed; needs the owner ([OQ-17](../open-questions.md)) |
| [P04](P04-level-stakeout.md) | The stakeout (LV-03), whole, from the owner's design of 2026-12-13 | In progress |
| P05 and on | One level each, in the order the owner picks them ([OQ-06](../open-questions.md)), as [a level pass](#a-level-pass) | – |

## The plan from P02

The owner's plan (2026-12-06): "As we build the game, let's focus on a level at a time with the accompanying intro and outro cut scenes (and all the respective title cards) (and soundtrack(s) for that level and cut scenes). As we add levels, we will need to update the level picker from the main menu."

Then (2026-12-06): "I don't want anything from the POC in the game. For now, the reference level (leveling the painting) is just a placeholder." He agreed to split the frame from its look and sound ("Rewrite it that way").

So the game is built in three kinds of pass:

1. **The frame (P02), once.** Everything around the levels that every level relies on, as working plumbing with placeholders: the intro, the main menu and its music toggle, the level picker, cut scenes and title cards, tap-to-skip, play going straight on, the final cut scenes and the credits ([02-game-flow.md](../02-game-flow.md), The whole game). The picture level is a stand-in, so the frame can be played end to end on the phone. Nothing from the POC ships except its two pieces of music, which the owner kept ("Those are good", 2026-12-06).
2. **Look and sound (P03), once.** Decided with the owner: title card fonts, palette, art style, the main theme, and how each level's music takes it up. It becomes the style spec, and the frame's placeholders are replaced.
3. **A level pass, once per level, from P04.** One new level, whole, with everything that comes with it, built to the style spec. The stakeout comes first. Each one ends with the new level playable from the level picker on the phone. The picture level gets its real version in its own level pass, like any other.

## A level pass

A level pass follows the [pass loop](../../docs/workflow.md#the-pass-loop) like any other. It is named `Pnn-level-short-name.md` and delivers, together, everything below. Nothing of a level ships half-made: a level that is in the picker has its cut scenes, cards and music.

1. **Pick.** The owner picks the level ([OQ-06](../open-questions.md)). It gets the next `LV-nn` ID and a row in [02-game-flow.md](../02-game-flow.md), Levels, in its place in film order (FL-15).
2. **Check the scene.** Before specifying, read a source for the scene (what happens, who is there, where it falls in the film) and record the source and date in the level's spec. The game tells the story in its own words: no dialogue or narration from the film (G-02).
3. **Specify.** Everything follows the style spec from [P03](P03-look-and-sound.md). One feature file from the [level template](../templates/level.md) covering the intro cut scene, the level and the outro cut scene, linked from [features/](../features/README.md). With it: the words of every title card in [05-text.md](../05-text.md); what the scenes look like in [03-art-direction.md](../03-art-direction.md); the level's music, and the cut scenes', in [04-audio.md](../04-audio.md), each piece carrying the main theme (AU-11, AU-12). A level may not break a design rule ([01-design-rules.md](../01-design-rules.md)); where an idea needs one changed, that is a question for the owner first.
4. **Fit it in.** Add the level to the level picker (FL-20). Read the cut scenes of the levels before and after it: if the story no longer runs on from one to the next (FL-16), their changes are part of this pass's spec.
5. **Build, review, check.** As in the loop. The demo in the pass file starts from the main menu: pick the new level in the picker, watch its intro (and skip a card with a tap), play it, watch its outro, and see where play goes next.
