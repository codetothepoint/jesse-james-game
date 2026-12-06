# Design rules

Status: Draft (P01; G-04 and G-06 changed 2026-12-06)

Rules every scene and pass follows. They win over every other document ([README.md](README.md), Conventions).

- **G-01 Hushed.** No score, timer, lives or failure. The player cannot lose; they can only keep trying.
- **G-02 Made from code, nothing from the film.** Every image is drawn and every note synthesised by the game's own code. The film's music, images and dialogue are never used; the music is original and carries the score's profile ([04-audio.md](04-audio.md)).
- **G-03 One finger.** The only input is a tap anywhere on the game screen.
- **G-04 Time to read.** Text stays long enough to read twice unless the player skips it. A tap skips a title card or cut scene at once, except in its first 0.5 s, which ignores a stray tap from the screen before (FL-18; the owner, 2026-12-06, OQ-07). Until P02 builds this, P01's cards keep their own guard (F03-R4).
- **G-05 Private.** No networking, analytics, accounts, ads or tracking. The game works fully offline once installed.
- **G-06 Square pixels, landscape.** The game is a landscape screen, held sideways, enlarged by whole numbers ([ADR-0005](adr/0005-landscape.md), 2026-12-06: 320 x 180, size proposed). Until P02's landscape work lands, the build is P01's 180 x 320 portrait screen ([ADR-0001](adr/0001-app-stack.md)).
- **G-07 Own storage.** Any browser storage name starts with `jjg-` ([ADR-0004](adr/0004-pages-from-this-repository.md) R-2).
