# Deploy

How the game gets from `main` to the phones, per [ADR-0002](../specs/adr/0002-hosting-and-deploy.md) (Proposed until OQ-03 is answered). Agents never run any step here.

## One-time owner setup

1. On GitHub, create the **public** repository `codetothepoint/jesse-james-game-app`, empty (no README, no licence).
2. Create a fine-grained personal access token: repository access **only** `jesse-james-game-app`; permissions Contents read and write (Metadata read-only is added automatically); an expiry date at most a year out.
3. In this repository, Settings, Secrets and variables, Actions: add the secret `APP_DEPLOY_TOKEN` with that token.
4. Before installing on a phone, check nutri-lab's ADR-0004 R-1 again: no custom domain on the account's user site, and every Pages site on the account is one you review. This game becomes one of them.

## Each deploy

1. Actions, **Deploy**, Run workflow, on `main`.
2. The `build` job runs every check and the browser tests, builds, and checks the build output. It holds no secrets.
3. The `publish` job pushes the build to `jesse-james-game-app` as one commit, "Deploy" and the source commit's short hash.
4. The first time only: in `jesse-james-game-app`, Settings, Pages, deploy from the `main` branch, root folder.
5. The game is at `https://codetothepoint.github.io/jesse-james-game-app/`. Run the [phone check](phone-check.md).

An installed game picks up the new version the next time it is opened after every window of it was closed.
