# P00 Scaffold

Status: In progress

## Goal

A tidy repository that is ready for spec-driven work, and an app shell that builds, tests, and installs as a PWA, before any spec is written.

## Demo

None on the phone yet: the first deploy waits for OQ-03 ([ADR-0002](../adr/0002-hosting-and-deploy.md)). Locally, `cd app && npm run dev` shows a dark screen with a gold frame that sways when tapped.

## Spec scope

| Document | Change in this pass |
|---|---|
| [specs/README.md](../README.md) | Created: document plan and conventions |
| [adr/0001](../adr/0001-app-stack.md), [adr/0002](../adr/0002-hosting-and-deploy.md) | Proposed |
| [open-questions.md](../open-questions.md) | OQ-01 to OQ-03 |
| [templates/](../templates/README.md) | Pass, feature, ADR |

Out of scope: any game behaviour, art, text or music.

## Work items

### P00-W1 Repository layout and navigation

- **Deliverables:** root README, `CLAUDE.md`, a README in every folder linked from its parent, `tools/check-docs.mjs`.
- **Done when:** `node tools/check-docs.mjs` passes.

### P00-W2 App shell

- **Deliverables:** `app/` per ADR-0001: Vite, strict TypeScript, ESLint with layer rules, Prettier, Vitest, Playwright; framebuffer, presenter, loop; a placeholder scene; manifest, generated icons, service worker; base path from ADR-0002.
- **Done when:** `npm run check` passes; `npm run e2e` passes in CI.

### P00-W3 CI and deploy

- **Deliverables:** `.github/workflows/ci.yml` on every push to `main`; `.github/workflows/deploy.yml` started by hand; `tools/check-build-output.mjs`; [docs/deploy.md](../../docs/deploy.md).
- **Done when:** CI is green on `main`. The deploy runs only after the owner's setup.

### P00-W4 Prior art

- **Deliverables:** the spike's source and stills, frozen in `docs/prior-art/spike/` for Pass 1 to port from.

## Review

Pending.

## Phone check

Not run in this pass (no deploy yet).
