# Open questions

Status: Open (OQ-04 and OQ-06 to OQ-11 open; OQ-01 to OQ-03 and OQ-05 are answered)

Questions only the owner can answer. Agents add a question here instead of guessing, and stop if their work depends on it. An answered question keeps its ID, with the answer and date.

| ID | Question | Blocks | Raised | Answer |
|---|---|---|---|---|
| OQ-01 | Music: use the film's real themes (licensing needed) or only original NES-style pieces in the mood of each scene, as in the spike? | `04-audio.md`; any shipped music | 2026-12-05 | Answered 2026-12-05 by the owner: original 8-bit pieces, "as long as they carry the same profiles as the original score". Landed in `04-audio.md` (P01). |
| OQ-02 | The game's name. The spike used the working title "Straighten the Picture" for the page and the film's title on the title screen. | App name and icon in the manifest; `05-text.md` | 2026-12-05 | Answered 2026-12-05 by the owner: **Jesse James Adventures**. Landed in `app/src/app.ts` and `05-text.md` (P01). |
| OQ-03 | Hosting: accept [ADR-0002](adr/0002-hosting-and-deploy.md) (a public build-only repository on GitHub Pages, deployed by hand)? | The first deploy and phone check (P01) | 2026-12-05 | Answered 2026-12-05 by the owner: accepted ("This works!"). ADR-0002 was Accepted, then superseded the same day by [ADR-0004](adr/0004-pages-from-this-repository.md) at the owner's request. |
| OQ-04 | A monologue card is earned by a nudge, but the player taps again before the arm has withdrawn. The spike then skipped that card for the level. P01 holds it until the arm next withdraws (F02-R13), so every monologue line is seen. Keep P01's way, or skip as the spike did? | Nothing now: P01 keeps the card | 2026-12-05 | |
| OQ-05 | GitHub Pages on this repository ([ADR-0004](adr/0004-pages-from-this-repository.md)) needs the repository to be public (GitHub Free) or a paid plan such as GitHub Pro. Which? Public publishes the specs, source and history; the game site is public either way. | The first deploy (P01-W6) | 2026-12-05 | Answered 2026-12-05 by the owner: "Making it public". He made the repository public and set the Pages source to GitHub Actions. |
| OQ-06 | Which levels does the game have, and which is built next? The candidates are listed [below](#oq-06-candidate-levels). | Every level pass after P02 | 2026-12-06 | In part, 2026-12-06: the owner picked the stakeout as the first level (LV-03, [F06](features/F06-level-stakeout.md)) and the Blue Cut train robbery after it, reworked so no action takes place (LV-02, [F05](features/F05-level-blue-cut.md)). He raised a camp level between them (candidate 8). The picture level stays the last. The rest stay candidates. |
| OQ-07 | "Each title card and each cut scene can be skipped with a tap" (the owner, 2026-12-06) meets G-04, which holds text long enough to read twice and ignores a tap made before it could be read; today a monologue card takes a tap only after about 2.5 s (F03). Does a tap skip at once, or only after a short guard against stray taps? And does G-04 change to match? | FL-18, FL-19 (P02). Until answered, G-04 holds | 2026-12-06 | |
| OQ-08 | The main menu (FL-12): which options does it have besides the level picker (for example a start from the first level)? And does it replace today's title screen ("Jesse James Adventures", TAP TO BEGIN, 1 PLAYER), or follow it? | FL-12 (P02) | 2026-12-06 | |
| OQ-09 | The level picker (FL-13), which the owner calls a level tracker: is every level open from the start, or only the levels the player has reached? The second needs the game to remember progress on the phone (storage named `jjg-`, G-07). | FL-13 (P02) | 2026-12-06 | |
| OQ-10 | A jump from the level picker: does it start at the level's intro cut scene or the level itself? And after a level's outro, does play go on to the next level's intro (one run through to the credits) or back to the main menu? | FL-13, FL-16 (P02) | 2026-12-06 | |
| OQ-11 | Blue Cut's intro cut scene ([F05](features/F05-level-blue-cut.md)). The owner first said: "I don't know what the intro should be." Two candidates were offered on 2026-12-06: (a) Bob Ford arrives at the gang's camp and asks Frank to let him ride along; (b) the gang waits in the dark at the tracks, a whistle sounds in the distance, and Jesse sends them for the ties. Since then Bob's approach to Frank became the stakeout level ([F06](features/F06-level-stakeout.md)), which leaves (b); the owner has not yet confirmed it. Every card's words are the game's own (G-02). | Blue Cut's level pass | 2026-12-06 | |

## OQ-06 candidate levels

A shortlist in film order, posted 2026-12-06. Four came from the owner's earlier ideas; three are suggestions whose film details were written from memory and are **not verified** against the film. Nothing here is a decision: a level is decided when the owner picks it, and it then gets a row in [02-game-flow.md](02-game-flow.md), Levels.

| # | Candidate | From | Idea |
|---|---|---|---|
| 1 | Blue Cut train robbery | Suggestion, unverified | Stop the night train with a lantern in the fog. A timing level, and the game's grand opening. **Picked 2026-12-06 as the first level, reworked by the owner: stack the ties (LV-02, [F05](features/F05-level-blue-cut.md)).** |
| 2 | The stakeout | The owner | Bob creeps toward Frank through the brush, avoiding twigs. **Picked 2026-12-06 as the first level, with no way to lose: a snapped twig only makes Frank move a little (LV-03, [F06](features/F06-level-stakeout.md)).** |
| 3 | Shootout at the Bolton house | Suggestion, unverified | Bob and Dick Liddil against Wood Hite. A quick-draw cover level that ends with Bob's first kill. |
| 4 | Riding with Ed Miller | Suggestion, unverified | Jesse rides alongside Ed in the woods: a slow ride of tense questions that cannot be survived, because Jesse shoots him either way. |
| 5 | The frozen lake | The owner | Play the fish, slipping past slow bullets while the voice-over follows Jesse's unravelling mind. |
| 6 | The shoe box | The owner | Fit the dime novels and keepsakes in so the lid closes, then hide the box under the bed. |
| 7 | Straightening the picture | The owner | The final level, already built (LV-01): Ford stays in the glass the whole time. |
| 8 | The camp | The owner, 2026-12-06 | A level at the gang's camp, between the stakeout and Blue Cut. His idea: "I remember there is some great dialogue and story telling. Maybe something about ladeling soup into bowels for everyone at the camp?" Details open. The camp scene is not yet checked against the film, and its story is told in the game's own words (G-02). |

Before a candidate's level is specified, its pass checks the scene against a source and records what it read, and the level's cards tell the story in the game's own words (G-02: no dialogue or narration from the film).
