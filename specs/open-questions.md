# Open questions

Status: Open (OQ-04 open; OQ-01 to OQ-03 and OQ-05 are answered)

Questions only the owner can answer. Agents add a question here instead of guessing, and stop if their work depends on it. An answered question keeps its ID, with the answer and date.

| ID | Question | Blocks | Raised | Answer |
|---|---|---|---|---|
| OQ-01 | Music: use the film's real themes (licensing needed) or only original NES-style pieces in the mood of each scene, as in the spike? | `04-audio.md`; any shipped music | 2026-12-05 | Answered 2026-12-05 by the owner: original 8-bit pieces, "as long as they carry the same profiles as the original score". Landed in `04-audio.md` (P01). |
| OQ-02 | The game's name. The spike used the working title "Straighten the Picture" for the page and the film's title on the title screen. | App name and icon in the manifest; `05-text.md` | 2026-12-05 | Answered 2026-12-05 by the owner: **Jesse James Adventures**. Landed in `app/src/app.ts` and `05-text.md` (P01). |
| OQ-03 | Hosting: accept [ADR-0002](adr/0002-hosting-and-deploy.md) (a public build-only repository on GitHub Pages, deployed by hand)? | The first deploy and phone check (P01) | 2026-12-05 | Answered 2026-12-05 by the owner: accepted ("This works!"). ADR-0002 was Accepted, then superseded the same day by [ADR-0004](adr/0004-pages-from-this-repository.md) at the owner's request. |
| OQ-04 | A monologue card is earned by a nudge, but the player taps again before the arm has withdrawn. The spike then skipped that card for the level. P01 holds it until the arm next withdraws (F02-R13), so every monologue line is seen. Keep P01's way, or skip as the spike did? | Nothing now: P01 keeps the card | 2026-12-05 | |
| OQ-05 | GitHub Pages on this repository ([ADR-0004](adr/0004-pages-from-this-repository.md)) needs the repository to be public (GitHub Free) or a paid plan such as GitHub Pro. Which? Public publishes the specs, source and history; the game site is public either way. | The first deploy (P01-W6) | 2026-12-05 | Answered 2026-12-05 by the owner: "Making it public". He made the repository public and set the Pages source to GitHub Actions. |
