# Deploy

How the game gets from `main` to the phones, per [ADR-0004](../specs/adr/0004-pages-from-this-repository.md).

The game is at **https://codetothepoint.github.io/jesse-james-game/**.

## One-time owner setup

1. GitHub Pages needs this repository to be public, or a paid plan such as GitHub Pro ([OQ-05](../specs/open-questions.md)). To make it public: Settings, General, Danger Zone, **Change visibility**, Public.
2. Settings, **Pages**, Build and deployment, Source: **GitHub Actions**.
3. Re-run the latest CI run on `main` (Actions, CI, the newest run, **Re-run all jobs**), or push any commit to `main`. Later deploys need nothing.

## Each deploy

1. A commit lands on `main`. CI's `checks` job runs every check, the build and the browser tests, then checks the build output. It holds no secrets.
2. On `main` only, the same job uploads the tested `app/dist/` as the Pages artifact.
3. The `deploy` job, which needs `checks`, publishes that artifact with `actions/deploy-pages`. It holds only the workflow's own token (`pages: write`, `id-token: write`) and runs no repository code.
4. If the deploy changed what a pass shows, run the [phone check](phone-check.md).

Pushes to other branches and pull requests run the checks but never deploy. Agents never change the Pages settings (ADR-0004 R-4).

An installed game picks up the new version the next time it is opened after every window of it was closed.
