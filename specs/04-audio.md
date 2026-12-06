# Audio

Status: Draft (P01; Across the game added 2026-12-06). The P01 pieces below leave the game in P02 ([P02](passes/P02-game-frame.md), Plumbing only).

## The brief

The owner chose original 8-bit pieces over the film's own music (OQ-01), "as long as they carry the same profiles as the original score". The film's score is by Nick Cave and Warren Ellis. Per its soundtrack album's liner notes, Cave played piano, celesta and other keyboards, and Ellis played violin, viola, guitar and keyboards, with a small string ensemble on some pieces; one untitled piece is described as "the eerie, vacant sound heard during the intense moments in the film" ([Wikipedia: the soundtrack](https://en.wikipedia.org/wiki/The_Assassination_of_Jesse_James_by_the_Coward_Robert_Ford_(soundtrack)), read 2026-12-05).

- **AU-01 Profile.** Every piece carries that profile in NES voices: a keyboard part as a music-box arpeggio (the celesta and piano), a lone bowed-string lead (the violin and viola), a low string bass, and a near-silent pulse. Slow, sparse, minor, mournful, with room between the notes. Nothing quotes the film's score (G-02).
- **AU-02 Voices.** Square-wave pulse at 12.5% duty (music box, with a quiet echo 0.27 s later) and 25% duty (the lead, with vibrato that comes in late and an echo 0.36 s later), a 16-step triangle (bass), and 15-bit LFSR noise (a soft clock tick). Volume moves in 16 steps. The mix passes through a gentle one-pole low-pass, like a TV speaker.
- **AU-03 Made in the game.** The pieces are written as notes in code and synthesised by the game when it starts ([ADR-0003](adr/0003-audio-synthesis.md)). No audio files ship.

## Pieces

| ID | Piece | Plays | Shape |
|---|---|---|---|
| AU-04 | *Dust on the Frame* | The picture level, from the first tap on the title until the cut; loops | D minor, 3/4, 64 beats a minute, 16 bars (Dm Bb F C Dm Gm Asus A, then Dm Bb F C Dm Gm A Dm). Music box and bass throughout, a clock tick on every beat; the lead enters for the second eight bars. Fades in over 0.4 s and out over its last 3 s |
| AU-06 | *The Picture Hangs True* | The credits, once | D minor to D major, 4/4, 74 beats a minute, 12 bars (Dm F C Gm Bb F A Dm Bb C A D). Music box, a walking root-and-fifth bass, and the lead throughout, ending on D major. Fades in over 0.4 s and out over its last 3.5 s |

Both are the spike's pieces (`docs/prior-art/spike/tools/music.py`), kept note for note. They leave the game in P02: the owner wants nothing from the POC in the game (2026-12-06), and P02 plays a neutral placeholder until P03 brings the main theme.

## Playback

- **AU-05 Levels.** The level piece plays at 90% volume, and at 45% while a monologue card shows (F03-R5). The credits piece plays at 95%.
- **AU-07 First tap.** Sound starts on the first tap (iPhone allows no sound before a gesture), on Android as on iPhone. If the pieces are not ready yet, the level piece starts as soon as it is. Where the browser has no sound, or refuses it, the game plays on in silence.
- **AU-08 Ringer switch.** Where the browser lets the game say it plays media, it does, so music plays on an iPhone with the ringer switched off, as it did in the spike.
- **AU-09 Silence.** No music on the title before the first tap, during the cut, on the win card, or on the title after the credits.
- **AU-10 Out of sight.** While the game is hidden (another app in front, the screen locked), its music pauses, and it picks up where it was when the game comes back.

## Across the game

The owner (2026-12-06): "Each level also have an original 8-bit soundtrack. There will be a main theme that runs through all the soundtracks." These rules describe the finished game ([02-game-flow.md](02-game-flow.md), The whole game); each names the pass that builds it.

- **AU-11 Main theme.** One main theme, original and in the profile of AU-01, runs through every piece in the game: each piece states it, or a recognisable variation of it. Written in [P03](passes/P03-look-and-sound.md), with the owner.
- **AU-12 A soundtrack per level.** Every level has its own original 8-bit music, and its intro and outro cut scenes have music too. Whether the cut scenes get pieces of their own or share the level's is decided in that level's pass. Every new piece gets a row in [Pieces](#pieces). Built with each level.
- **AU-13 Music toggle.** The main menu's music toggle (FL-12) turns all music off or back on. Proposed for P02: the game remembers the choice on the phone, under a `jjg-` name (G-07). Built in P02.
