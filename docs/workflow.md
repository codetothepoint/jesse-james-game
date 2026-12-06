# Workflow

Spec-driven, built in passes, one commit per unit of work, on `main`.

## Principles

- **Spec first.** Nothing is built that the spec does not ask for. A behaviour change starts in `specs/`.
- **Visible early.** Every pass ends with something playable on the phone. A pass specifies only what it builds, so the spec and the game grow together.
- **Small context.** Every folder has a README; agents read the README of the folder they work in and follow links, rather than loading the repository.
- **Main stays green.** Every commit passes the checks.

## The pass loop

Each pass has a file in [specs/passes/](../specs/passes/README.md).

1. **Plan.** Write the pass file: goal, phone demo, which spec documents it creates or changes, open questions. The owner agrees the goal.
2. **Specify.** Write or extend those documents to Draft, with requirement IDs and acceptance criteria. Questions go to [open-questions.md](../specs/open-questions.md); the owner answers them and approves the Draft text (status Reviewed). Then break the pass into work items in the pass file.
3. **Build.** One commit per work item: the code, the tests named by requirement ID, and any README the change touches. `npm run check` and `node tools/check-docs.mjs` pass before each commit; CI runs on every push.
4. **Review.** An adversarial reviewer (a separate agent that reads the code and the spec, not the builder's summary) reviews the pass's commits. Every finding is fixed in its own commit or answered in the pass file. Nothing moves on with an open finding.
5. **Deploy and check.** The owner starts the deploy ([deploy.md](deploy.md)) and runs the [phone check](phone-check.md) on Android and iPhone. Results go in the pass file.
6. **Close.** Mark the pass Done, and plan the next one from what the owner saw.

## A level at a time

After the frame ([P02](../specs/passes/P02-game-frame.md)) and the game's look and sound ([P03](../specs/passes/P03-look-and-sound.md)), the game grows one level per pass, built to P03's style spec. Each level pass delivers the level whole, with its intro and outro cut scenes, their title cards, and the music for the level and its cut scenes, and adds the level to the main menu's level picker. The steps are in [specs/passes/README.md](../specs/passes/README.md#a-level-pass); the game's structure is in [specs/02-game-flow.md](../specs/02-game-flow.md#the-whole-game).

## Commits and branches

- Work happens on `main`. **A commit is the unit of work**: one work item, one spec change, or one review fix, small enough to read in one sitting.
- **Commit and push as you go.** Push each commit to `origin main` as soon as its checks pass. A crash or lost connection should never cost more than the unit in progress.
- Message: a short summary line, a blank line, what changed and why, and a last line `Covers: <IDs>`.
- Branches and pull requests are only for trying an alternative approach to the build, when the owner asks for one. Such a branch starts from `main` and either merges back or is deleted.
- Never rewrite history on `main`.

## Who does what

| Role | Work |
|---|---|
| Owner | Goals, answers to open questions, approving specs, phone checks, deploys, repository settings |
| Spec author (strongest model, with the owner) | Specs, ADRs, pass plans and work items, design reasoning |
| Builder (cheapest model tier that passes the checks) | Work items, one commit each |
| Reviewer (separate agent) | Adversarial review of every pass before it closes |

Right-size the model to the work. Because the specs are detailed, most building is routine: start agents on the cheapest tier that can do the job and move up only when the output fails the checks or the review. Keep stronger models for spec and design reasoning and the adversarial review, and don't spend tokens on menial work.

## Where new things go

| New thing | Place |
|---|---|
| A requirement, scene, rule | `specs/`, per [specs/README.md](../specs/README.md) |
| A decision with trade-offs | `specs/adr/` |
| Game code | `app/src/`, in the layer its README names |
| A test | `app/tests/unit/` or `app/tests/e2e/` |
| A source asset or a generated one | `app/assets/` |
| A script that makes assets | `app/scripts/` |
| A repository check | `tools/` |
| A process note | `docs/` |
