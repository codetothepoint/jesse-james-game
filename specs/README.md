# Specification

The source of truth for what the game does. Code follows these documents ([CLAUDE.md](../CLAUDE.md)).

The spec grows one pass at a time ([passes/](passes/README.md)): each pass writes only the documents and sections it builds, at the depth that pass needs. The one exception is the whole game's structure ([02-game-flow.md](02-game-flow.md), The whole game, and [04-audio.md](04-audio.md), Across the game), which the owner set out ahead of the passes that build it; each of its rules names its pass. A document listed below as **Planned** does not exist yet; the pass that needs it creates it from a [template](templates/README.md).

## Documents

Read top to bottom. Lower rows build on higher ones.

| Layer | Document | Answers | Status |
|---|---|---|---|
| 0 | [00-vision.md](00-vision.md) | What the game is, the feeling it aims for, what is out of scope | Draft (P01) |
| 0 | [01-design-rules.md](01-design-rules.md) | What the game must never do; tone and pillars. Overrides everything below | Draft (P01) |
| 1 | [02-game-flow.md](02-game-flow.md) | The whole game's structure (intro, main menu, levels, cut scenes, ending), the levels in order, and how the player moves between screens | Draft (P01; whole game added; frame built in P02) |
| 2 | [features/](features/README.md) | One file per scene or mechanic: requirements and acceptance criteria | Draft (P01, P02) |
| 2 | [03-art-direction.md](03-art-direction.md) | Palette, pixel rules, type, motion; in P02, the placeholders | Draft (P02) |
| 2 | [characters/](characters/README.md) | The cast: who each character is, how he looks, and the public-domain period photos behind it | Draft (2026-12-13) |
| 2 | [04-audio.md](04-audio.md) | Music and sound: pieces, moods, when each plays | Draft (P02) |
| 2 | [05-text.md](05-text.md) | Every word the game shows; in P02, placeholders | Draft (P02) |
| 3 | [06-architecture.md](06-architecture.md) | Stack-neutral constraints: storage, the screen on the phone; later loop, input, offline, performance | Draft (P02) |
| 3 | [adr/](adr/README.md) | Decisions and their status | 2 proposed, 2 accepted, 1 superseded |
| 4 | [passes/](passes/README.md) | The build plan: what each pass delivers and its work items; how a level is added | P01 in progress, P02 in progress, P03 proposed |
| – | [open-questions.md](open-questions.md) | Questions that need the owner's answer | Open |
| – | [templates/](templates/README.md) | Skeletons for new spec documents | Ready |

## Conventions

- **Requirement IDs.** `G-nn` design rule, `FL-nn` game flow rule, `AR-nn` art direction rule, `AU-nn` audio rule, `TX-nn` text entry, `F01-R1` feature requirement, `F01-AC1` acceptance criterion, `A-nn` architecture constraint, `ADR-nnnn` decision, `ADR-nnnn R-n` a rule inside a decision, `Pnn` pass, `Pnn-Wn` work item, `OQ-nn` open question, `LV-nn` level (given in the order levels are picked, not the order they play), `CH-nn` character. A new prefix is added to this list before it is used. IDs are never reused or renumbered; a removed requirement keeps its ID and is marked "Withdrawn".
- **Keywords.** "Must" is required. "Should" is expected unless a stated reason prevents it. "May" is optional.
- **Acceptance criteria** use Given / When / Then and are written to become automated tests. Tests are named with the ID they cover.
- **Status line.** Every document starts with `Status:` and one word from the list for its kind:
  - spec documents (vision, design rules, flow, features, art, audio, text, architecture): Draft, Reviewed (by the owner), Accepted, or Withdrawn (a feature replaced by others; its IDs are kept). Only Reviewed or Accepted text may be built; a pass may build Draft text the owner has approved in its pass file.
  - passes: Proposed (an outline), Planned (work items written and approved), In progress, or Done.
  - ADRs: Proposed, Accepted (with the date and who accepted it), or Superseded by a later ADR.
  - open questions: each entry is Open until answered, then Answered with the answer and where it landed.
- **Conflicts.** Design rules win over everything. Then game flow wins over features, and features win over art, audio and text.
- **Links.** Documents link to each other with relative links. `tools/check-docs.mjs` fails on a broken one.
