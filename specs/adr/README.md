# Architecture decision records

One file per decision, made from the [ADR template](../templates/adr.md). A decision is Proposed until the owner accepts it; work may be built on a proposed one so it can be seen working, and changes if the owner says otherwise.

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-app-stack.md) | App stack: Vite and TypeScript PWA, canvas framebuffer, no UI framework | Proposed |
| [0002](0002-hosting-and-deploy.md) | Hosting: GitHub Pages from a public build-only repository, deployed by hand | Superseded by 0004 |
| [0003](0003-audio-synthesis.md) | Music synthesised in the game with Web Audio; no audio files | Proposed |
| [0004](0004-pages-from-this-repository.md) | Hosting: GitHub Pages from this repository, deployed on every green push to `main` | Accepted (2026-12-05) |
| [0005](0005-landscape.md) | Landscape: a 320 x 180 screen (size proposed), held sideways; replaces ADR-0001's portrait screen | Accepted (2026-12-06), size proposed |
