# Jesse James Adventures

An 8-bit cartridge for the wrong film: a hushed, somber mobile game set inside *The Assassination of Jesse James by the Coward Robert Ford*. Its first level is the quietest scene of the film: straighten a crooked picture of a horse while Robert Ford's reflection aims at your back.

It ships as a web app (PWA) that installs to the home screen on Android and iPhone and plays offline. Every pixel and every note is made from code.

## Status

**Pass 0, scaffold: done.** The repository layout, tooling and workflow exist; the app is an installable placeholder. No game specs are written yet; Pass 1 (walking skeleton) is next. See [specs/passes/](specs/passes/README.md) for what each pass delivers.

## Where things are

| Path | What it holds | Start at |
|---|---|---|
| `specs/` | The specification: the source of truth for what the game does | [specs/README.md](specs/README.md) |
| `app/` | The game: source, tests, assets, scripts | [app/README.md](app/README.md) |
| `docs/` | How we work, phone checks, deploy setup, prior art | [docs/README.md](docs/README.md) |
| `tools/` | Repository checks that are not part of the app | [tools/README.md](tools/README.md) |
| `.github/workflows/` | CI on every push; deploy started by hand | [docs/deploy.md](docs/deploy.md) |
| `CLAUDE.md` | Rules for coding agents | [CLAUDE.md](CLAUDE.md) |

Every folder has a README that says what lives there and links onward, so an agent can find its way by reading one README at a time instead of loading the whole tree. `tools/check-docs.mjs` keeps that true.

## How work happens

Spec first, built in visible passes, one commit per unit of work, straight to `main`. The full loop is in [docs/workflow.md](docs/workflow.md).

## Quick start

```
cd app
npm ci
npm run dev        # local dev server
npm run check      # lint, format, types, unit tests, build
npm run e2e        # browser tests against the build (needs Playwright browsers)
```

Node 22.18 or newer.
