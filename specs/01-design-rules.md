# Design rules

Status: Draft (P01; G-04 and G-06 changed 2026-12-06 and built in P02; G-02 changed 2026-12-13 for generated art; G-03 changed 2026-12-13 for swipes, P04)

Rules every scene and pass follows. They win over every other document ([README.md](README.md), Conventions).

- **G-01 Hushed.** No score, timer, lives or failure. The player cannot lose; they can only keep trying.
- **G-02 Nothing from the film.** Every note is synthesised by the game's own code. Images are drawn in code or generated with Retro Diffusion from the game's own descriptions and public-domain references ([AR-26](03-art-direction.md); the owner, 2026-12-13). The film's music, images and dialogue are never used; the music is original and carries the score's profile ([04-audio.md](04-audio.md)).
- **G-03 One finger.** The input is a tap anywhere on the game screen. A level may also ask for a swipe up, down, left or right, as the stakeout does (the owner, 2026-12-13: "use cardinal swipes to navigate Bob"; [F06](features/F06-level-stakeout.md) F06-R2); everywhere else a swipe is only a tap where it starts.
- **G-04 Time to read.** Text stays long enough to read twice unless the player skips it. A tap skips a title card or cut scene at once, except in its first 0.5 s, which ignores a stray tap from the screen before (FL-18; the owner, 2026-12-06, OQ-07).
- **G-05 Private.** No networking, analytics, accounts, ads or tracking. The game works fully offline once installed.
- **G-06 Square pixels, landscape.** The game is a landscape screen, held sideways, enlarged by whole numbers ([ADR-0005](adr/0005-landscape.md), 2026-12-06: 320 x 180, size proposed).
- **G-07 Own storage.** Any browser storage name starts with `jjg-` ([ADR-0004](adr/0004-pages-from-this-repository.md) R-2).
