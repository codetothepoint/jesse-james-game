# ADR-0004 Hosting: GitHub Pages from this repository

Status: Accepted (2026-12-05, by the owner: "we can just use a GitHub page associated with this repo", with no deploy key). Supersedes [ADR-0002](0002-hosting-and-deploy.md). The trigger (every green push to `main`, rather than a hand-started run) is the spec author's choice, put to the owner with the first deploy; changing it changes only the deploy job's `on`/`if`.

## Context

1. **The owner asked for a simpler deploy**: Pages on this repository, no separate build repository and no deploy key (2026-12-05).
2. **Pages needs a public repository or a paid plan.** On GitHub Free, Pages publishes only from public repositories; GitHub Pro and up also publish from private ones. This repository was private; the owner made it public (2026-12-05, [OQ-05](../open-questions.md)). The published site is public either way.
3. **A PWA is tied to its origin and path.** Nothing has been installed from ADR-0002's address, because that deploy never ran, so moving now costs no reinstall.
4. **Shared origin.** Every Pages project site of the account is served from `codetothepoint.github.io`, where `nutri-lab-app` already runs and keeps its data in browser storage. Browser storage is per origin, not per path.
5. **Pages can be deployed from a workflow** with the workflow's own short-lived token (`pages: write`, `id-token: write`), so no secret is stored anywhere.

## Decision

- **Address:** `https://codetothepoint.github.io/jesse-james-game/`, base path `/jesse-james-game/` (`APP.basePath` in `app/src/app.ts`). The PWA manifest's `id`, `start_url` and `scope`, and the service worker's scope, all follow it.
- **Deploy:** a `deploy` job in `.github/workflows/ci.yml`. On every push to `main`, once every check, the build and the browser tests have passed, the checked `app/dist/` is uploaded as the Pages artifact and published with `actions/deploy-pages`. Pushes to other branches and pull requests never deploy.
- **Until Pages is on:** the deploy job first asks the API whether Pages is on with source GitHub Actions. If not, it skips the publish with a notice and passes, so `main` stays green before the owner's setting.
- **Repository setting (owner, once):** Settings, Pages, Source: **GitHub Actions** ([docs/deploy.md](../../docs/deploy.md)).

## Rules

- **R-1 Checked builds only.** The deploy job runs only after the checks job has passed on the same commit, and publishes the build those checks tested, after `tools/check-build-output.mjs` has accepted it.
- **R-2 Own storage names.** Every storage name the game uses (localStorage keys, IndexedDB databases, Cache Storage outside the service worker's own) starts with `jjg-`, so it never touches nutri-lab-app's data (fact 4). Carried over from ADR-0002 R-2.
- **R-3 No stored secrets.** The deploy uses only the workflow's own token, granted `pages: write` and `id-token: write` in the deploy job alone. No personal access token or repository secret is added for it.
- **R-4 Settings are the owner's.** Agents never change the repository's settings, Pages included, and never deploy by any route other than a push to `main` that passes the checks.

## Alternatives considered

- **Keep ADR-0002** (private source, public build-only repository, hand-started deploy with a token). Keeps the source private on the Free plan, but needs a second repository, a token to create, store and renew, and a hand-started run per deploy: the complexity the owner asked to drop.
- **Hand-started deploy from this repository** (`workflow_dispatch` only). Every published build would be one the owner chose to publish (nutri-lab ADR-0004 R-1), but the phone would lag behind `main` until someone ran it. Not chosen: the owner wants the latest pass on the phone without extra steps. It can be switched to by changing the job's trigger.
- **A custom domain or another host.** Gives the game its own origin and removes fact 4. Costs a domain or another account.

## Consequences

- Every push to `main` that passes the checks is live within minutes. `main` staying green ([docs/workflow.md](../../docs/workflow.md)) now also means the phone always has a working build.
- Code published here shares an origin with nutri-lab-app (fact 4) without the owner reviewing each deploy, which nutri-lab ADR-0004 R-1 asked for. Mitigations: R-2; CLAUDE.md forbids networking; the content security policy (`connect-src 'self'`, `app/vite.config.ts`) blocks fetch and XHR to other sites, though not navigation, and `'self'` is the whole shared origin. Before installing, the owner rechecks nutri-lab ADR-0004 R-1 ([docs/deploy.md](../../docs/deploy.md)).
- `.github/workflows/deploy.yml`, the `APP_DEPLOY_TOKEN` secret and the `jesse-james-game-app` repository are no longer used. The token, if it was ever created, can be revoked.
- If the repository goes public (OQ-05), its specs, source and full history become readable by anyone. It holds no film material (OQ-01; CLAUDE.md "Never").
- Actions minutes: a private repository on Free uses its monthly allowance for CI and deploys; a public one does not.
