# P00 Scaffold

Status: Done (2026-12-05). CI green on main, browser tests included.

## Goal

A tidy repository that is ready for spec-driven work, and an app shell that builds, tests, and installs as a PWA, before any spec is written.

## Demo

None on the phone yet: the first deploy waits for OQ-03 ([ADR-0002](../adr/0002-hosting-and-deploy.md)). Locally, `cd app && npm run dev` shows a dark screen with a gold frame; a tap makes it sway and leaves a small cross where the finger landed.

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
- **Done when:** `npm run check` passes; the browser tests pass in CI.

### P00-W3 CI and deploy

- **Deliverables:** `.github/workflows/ci.yml` on every push; `.github/workflows/deploy.yml` started by hand; `tools/check-build-output.mjs`; [docs/deploy.md](../../docs/deploy.md).
- **Done when:** CI is green on `main`. The deploy runs only after the owner's setup.

### P00-W4 Prior art

- **Deliverables:** the spike's source and stills, frozen in `docs/prior-art/spike/` for Pass 1 to port from.

## Review

An adversarial review of the whole scaffold (2026-12-05) found 13 problems; all are fixed.

| # | Finding | Fix |
|---|---|---|
| 1 | The layer rule was a regex on import strings: `./../` slipped past it, packages were not checked, and legitimate subfolder imports failed | `import-x/no-restricted-paths` on resolved paths, plus a ban on package imports in `engine/`, `generated/` and `game/` ([src/README.md](../../app/src/README.md)) |
| 2 | Generated font and audio data had no legal place in the layers | `src/generated/` for TypeScript data, `assets/` for binary files loaded only by `platform/`; READMEs, CLAUDE.md and ADR-0001 updated |
| 3 | The deploy token is readable by any workflow on `main` | Risk and alternatives recorded in ADR-0002; CLAUDE.md limits changes under `.github/` |
| 4 | Taps were not tested and the placeholder ignored where they landed | Pure `toGamePixel()` with unit tests; the placeholder marks the tap; a browser test taps and reads the pixel back |
| 5 | The housing colour was written in three places | `APP.backgroundColor` only: body style, `theme-color` and the icons all read it |
| 6 | Browser tests compared the scale loosely and raced the first frame | Whole-number check to 0.01; the painted check polls |
| 7 | `npm run e2e` tested whatever stale build was on disk | It builds first; CI and deploy run Playwright straight after their own build |
| 8 | `check-docs` missed unlinked Markdown files, reference links, `~~~` fences and walked ignored folders | Rewritten over `git ls-files`; checks all four |
| 9 | One status vocabulary did not fit passes, ADRs and open questions; ADR rule IDs were undeclared | Status words per kind and `ADR-nnnn R-n` in the [Conventions](../README.md) |
| 10 | The apple-touch-icon path broke on pages below the base path | Root-relative path, which Vite prefixes with the base path; tested |
| 11 | Shipped file types were listed twice | `SHIPPED_EXTENSIONS` in `app/src/app.ts`, read by the precache list and the build check |
| 12 | CI ran only on `main` | CI runs on every push to any branch |
| 13 | `npm audit` warnings; the Node version floor was unexplained | Patched transitive versions pinned in `overrides`; both explained in ADR-0001 |

## Phone check

Not run in this pass (no deploy yet).
