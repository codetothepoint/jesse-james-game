# Passes

The game is built in passes. Each pass ends with something the owner can install and play on a phone, and each is fully specified before its code is written. A pass specifies only what it builds; later passes deepen the same documents. The loop each pass follows is in [docs/workflow.md](../../docs/workflow.md).

A pass file (from the [pass template](../templates/pass.md)) holds the goal, the demo, which spec documents it writes or changes, its work items, the review findings, and the phone check results.

| Pass | Goal | Status |
|---|---|---|
| [P00](P00-scaffold.md) | Scaffold: layout, tooling, workflow; an installable placeholder | Done |
| [P01](P01-walking-skeleton.md) | Walking skeleton: every piece of the spike, specified and built fresh in the app, playing end to end | In progress |
| P02 and on | Planned at the end of P01, from what the owner sees on the phone | – |
