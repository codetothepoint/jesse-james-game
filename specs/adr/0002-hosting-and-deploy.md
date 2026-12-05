# ADR-0002 Hosting and deploy

Status: Superseded by [ADR-0004](0004-pages-from-this-repository.md) (2026-12-05). Accepted earlier the same day by the owner, answering OQ-03; the deploy it describes never ran.

## Context

1. **This repository is private.** GitHub Pages on the Free plan publishes only from public repositories (nutri-lab ADR-0004 records the same fact).
2. **The source may hold material that should not be public**: specs that discuss the film, (OQ-01 settled on original music, so no licensed material is planned).
3. **A PWA is tied to its origin and path.** Moving it later means reinstalling it on each phone.
4. **Shared origin.** All Pages project sites of the account are served from `codetothepoint.github.io`, where `nutri-lab-app` already runs and keeps its data in browser storage. Browser storage is per origin, not per path, so code published here can read that app's data on a phone that has both. nutri-lab ADR-0004 R-1 allows another Pages site on the account only if the owner reviews everything it publishes.

## Decision

The same pattern as nutri-lab:

| Repository | Visibility | Holds |
|---|---|---|
| `codetothepoint/jesse-james-game` (this one) | Private | Specs, source, tests, tools, history |
| `codetothepoint/jesse-james-game-app` | Public | The built game only: the contents of `app/dist/` |

- **Address:** `https://codetothepoint.github.io/jesse-james-game-app/`, base path `/jesse-james-game-app/` (`APP.basePath` in `app/src/app.ts`).
- **Deploy:** `.github/workflows/deploy.yml`, started by hand (`workflow_dispatch`) on `main` by the owner. One job builds and checks with no secrets; a second job, holding only the token, pushes `app/dist/` to the public repository in one commit with an empty `.nojekyll`.
- **Token:** a fine-grained personal access token stored as the Actions secret `APP_DEPLOY_TOKEN`: repository access `jesse-james-game-app` only, Contents read and write, an expiry date at most a year out.
- **Build output check:** `tools/check-build-output.mjs` fails the deploy if `app/dist/` holds a source map or any file type the game does not ship.

## Rules

- **R-1 Owner-reviewed code only.** Everything this repository publishes runs on the same origin as nutri-lab-app (fact 4), so it is published only after the owner has reviewed it, through the hand-started deploy.
- **R-2 Own storage names.** Every storage name the game uses (localStorage keys, IndexedDB databases, Cache Storage outside the service worker's own) starts with `jjg-`, so it never touches nutri-lab-app's data.
- **R-3 Agents never deploy.** Agents never start the deploy workflow and never hold the token.

## Alternatives considered

- **Make this repository public and publish from it.** Simpler, one repository. Publishes the specs and any licensed material (facts 1 and 2).
- **A custom domain, or another host (Netlify, Cloudflare Pages).** Gives the game its own origin, which removes fact 4. Costs a domain or another account, and the owner already runs this pattern for nutri-lab.

## Consequences

- Owner setup before the first deploy: [docs/deploy.md](../../docs/deploy.md).
- GitHub Actions minutes on this private repository count against the Free plan's allowance; CI uses a few minutes per push.
- The deploy token is a repository secret. On the Free plan a private repository cannot keep it in a protected environment, so any workflow file on `main` could read it, and a commit that edits a workflow could leak or misuse it. The token is scoped to the public build repository only, so the worst case is a bad or defaced build there. CLAUDE.md therefore limits changes under `.github/` to work items or owner requests, named in the commit message, and the owner can revoke the token at any time. Alternative if this ever matters more: a custom domain, or a paid plan with environment secrets and required reviewers.
