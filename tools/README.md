# Tools

Repository checks that sit outside the app. Plain Node, no dependencies. Run from the repository root.

| Tool | Run | Checks |
|---|---|---|
| `check-docs.mjs` | `node tools/check-docs.mjs` | Every folder has a README, every README is linked from its parent's README, and every relative link in every Markdown file resolves |
| `check-build-output.mjs` | `node tools/check-build-output.mjs app/dist` | The build holds only file types the game ships and no source maps ([ADR-0004](../specs/adr/0004-pages-from-this-repository.md) R-1) |

CI runs both on every push, and the deploy publishes only a build that passed them.
