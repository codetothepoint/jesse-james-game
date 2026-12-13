# Rules for coding agents

Read this file, then the README of the folder you are working in. Follow the links from there; do not load the whole repository.

## Source of truth

- `specs/` is the source of truth. Code follows the spec, never the reverse.
- Build only what the current pass ([specs/passes/](specs/passes/README.md)) and its work item ask for. Do not invent features, text, colours, or music.
- If the spec is silent, ambiguous, or contradicts itself, stop and report it. Add the question to [specs/open-questions.md](specs/open-questions.md); do not guess.
- A behaviour change starts with a spec change, in the same commit or an earlier one.
- Every requirement has an ID (see [specs/README.md](specs/README.md), Conventions). Cite the IDs a change implements in the commit message and in test names.

## Commits

- Work on `main`. One commit is one unit of work: a work item, a spec change, or a review fix. No branches or pull requests unless the owner asks for an alternative approach ([docs/workflow.md](docs/workflow.md)).
- `cd app && npm run check` and `node tools/check-docs.mjs` pass before every commit. `main` stays green.
- Commit message: a short summary line, a blank line, then what changed and why, ending with the IDs covered (`Covers: P01, F01-R2`).
- Commit and push as you go: each unit of work is committed and pushed to `origin main` as soon as its checks pass, so a crash or lost connection never loses more than one unit. Never hold a long run of uncommitted or unpushed work.

- Everything durable: the owner (2026-12-13): "Nothing should be held in Claude sessions only. Everything must be durable." Every decision, answer, choice and generated asset goes into the repository (specs, READMEs, `assets/`) before it is relied on; a chat is never the record.

## Models

- Right-size the model to the work. Specs are detailed, so builders and other worker agents start on the cheapest tier that can do the job and move up only when the output fails the checks or the review. Stronger models are for spec and design reasoning and the adversarial review. Keep token spend low on routine work ([docs/workflow.md](docs/workflow.md), Who does what). The owner (2026-12-13): "Make sure to right size the agent models so we're not over or under spending on tokens".

## Layout rules

- The layers of `app/src/` and what each may import are in [app/src/README.md](app/src/README.md) and enforced by lint.
- New folder: add a `README.md` that says what lives there, and link it from the parent folder's README.
- Generated files are made by a script in `app/scripts/` and committed with the script that made them: images in `app/public/`, binary assets in `app/assets/`, TypeScript data in `app/src/generated/`. Art generated with Retro Diffusion is kept as [AR-26](specs/03-art-direction.md) says. Never hand-edit a generated file.
- Change files under `.github/` only when a work item or the owner asks for it, and say so in the commit message: every green push to `main` publishes the game (ADR-0004).
- `docs/prior-art/` is a frozen reference. Read it; never edit it, import from it, or build it.

## Never

- Never change repository settings (Pages included), and never deploy except by pushing a commit to `main` that passes the checks ([specs/adr/0004-pages-from-this-repository.md](specs/adr/0004-pages-from-this-repository.md)). A push to `main` goes live on the owner's phone.
- Never add networking, analytics, accounts, ads, or tracking.
- Never add the film's music, images, dialogue, or other copyrighted material. The music is original (OQ-01, answered).
- Never add storage names that are not prefixed `jjg-`. This game shares a web origin with another app of the owner's (ADR-0004 R-2).
