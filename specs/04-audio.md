# Audio

Status: Draft (P01; Across the game added 2026-12-06; playback rewritten for the frame in [P02](passes/P02-game-frame.md); the stakeout's sound added in [P04](passes/P04-level-stakeout.md), 2026-12-13)

## The brief

The owner chose original 8-bit pieces over the film's own music (OQ-01), "as long as they carry the same profiles as the original score". The film's score is by Nick Cave and Warren Ellis. Per its soundtrack album's liner notes, Cave played piano, celesta and other keyboards, and Ellis played violin, viola, guitar and keyboards, with a small string ensemble on some pieces; one untitled piece is described as "the eerie, vacant sound heard during the intense moments in the film" ([Wikipedia: the soundtrack](https://en.wikipedia.org/wiki/The_Assassination_of_Jesse_James_by_the_Coward_Robert_Ford_(soundtrack)), read 2026-12-05).

- **AU-01 Profile.** Every piece carries that profile in NES voices: a keyboard part as a music-box arpeggio (the celesta and piano), a lone bowed-string lead (the violin and viola), a low string bass, and a near-silent pulse. Slow, sparse, minor, mournful, with room between the notes. Nothing quotes the film's score (G-02).
- **AU-02 Voices.** Square-wave pulse at 12.5% duty (music box, with a quiet echo 0.27 s later) and 25% duty (the lead, with vibrato that comes in late and an echo 0.36 s later), a 16-step triangle (bass), and 15-bit LFSR noise (a soft clock tick). Volume moves in 16 steps. The mix passes through a gentle one-pole low-pass, like a TV speaker.
- **AU-03 Made in the game.** The pieces are written as notes in code and synthesised by the game when it starts ([ADR-0003](adr/0003-audio-synthesis.md)). No audio files ship.

## Pieces

| ID | Piece | Plays | Shape |
|---|---|---|---|
| AU-04 | *Dust on the Frame* | The frame's loop (P02): from the first tap through the intro, the main menu, the level picker, and every level and its cut scenes that has no music of its own yet (AU-12, AU-14); loops | D minor, 3/4, 64 beats a minute, 16 bars (Dm Bb F C Dm Gm Asus A, then Dm Bb F C Dm Gm A Dm). Music box and bass throughout, a clock tick on every beat; the lead enters for the second eight bars. Fades in over 0.4 s and out over its last 3 s |
| AU-16 | *Brush and Rail* | The stakeout's piece (AU-12, [F06](features/F06-level-stakeout.md)): from the start of its intro cut scenes, through the level, to the end of its outro; loops. Written for P04; the owner left the choice to us (2026-12-13) | A minor, 3/4, 56 beats a minute, 16 bars (Am F C G Am Dm Esus E, then Am F C G Am Dm E Am). A sparser music box than the frame's (three notes a bar, not six) and a held bass; no clock, since the woods (AU-17) fill the quiet; the lead, low and slow, enters for the second eight bars. Plays at 70%, below the frame's loop, so the steps, the snaps and the woods are heard. Fades in over 1 s and out over its last 3 s |
| AU-06 | *The Picture Hangs True* | Once, from the start of the final cut scenes through the credits; from the start of the credits when they are opened from the main menu; from its beginning again when a game paused in the final cut scenes is resumed (F13-R12) | D minor to D major, 4/4, 74 beats a minute, 12 bars (Dm F C Gm Bb F A Dm Bb C A D). Music box, a walking root-and-fifth bass, and the lead throughout, ending on D major. Fades in over 0.4 s and out over its last 3.5 s |

AU-04 and AU-06 are the spike's pieces (`docs/prior-art/spike/tools/music.py`), kept note for note. They are the one part of the POC that stays in the game: the owner (2026-12-06), starting P02, "Feel free to use the existing tracks from the POC. Those are good". They play across the frame until [P03](passes/P03-look-and-sound.md) brings the main theme and the level passes bring each level's music.

## Playback

- **AU-05 Volume.** *Dust on the Frame* plays at 90% volume, *The Picture Hangs True* at 95%. (P01 halved the level piece under a monologue card; the cards left the game in P02.)
- **AU-07 First tap.** Sound starts on the first tap (iPhone allows no sound before a gesture), on Android as on iPhone, whichever screen it lands on. If the pieces are not ready yet, the one asked for starts as soon as it is. Where the browser has no sound, or refuses it, the game plays on in silence.
- **AU-08 Ringer switch.** Where the browser lets the game say it plays media, it does, so music plays on an iPhone with the ringer switched off, as it did in the spike.
- **AU-09 Silence.** No music before the first tap, or while the music toggle is off (AU-13). Once *The Picture Hangs True* has played to its end, the credits go on in silence.
- **AU-10 Out of sight.** While the game is hidden (another app in front, the screen locked), its music pauses, and it picks up where it was when the game comes back.
- **AU-14 One loop across the frame.** *Dust on the Frame* plays on, without starting over, as the player moves between the intro, the main menu, the level picker, a level and its cut scenes. It starts again from its beginning only after *The Picture Hangs True*, after a level with its own piece (AU-16), after MENU leaves a screen that had another piece (F13-R13), or when the music toggle turns music back on.

## Across the game

The owner (2026-12-06): "Each level also have an original 8-bit soundtrack. There will be a main theme that runs through all the soundtracks." These rules describe the finished game ([02-game-flow.md](02-game-flow.md), The whole game); each names the pass that builds it.

- **AU-11 Main theme.** One main theme, original and in the profile of AU-01, runs through every piece in the game: each piece states it, or a recognisable variation of it. Written in [P03](passes/P03-look-and-sound.md), with the owner.
- **AU-12 A soundtrack per level.** Every level has its own original 8-bit music, and its intro and outro cut scenes have music too. Whether the cut scenes get pieces of their own or share the level's is decided in that level's pass. Every new piece gets a row in [Pieces](#pieces). Built with each level.
- **AU-15 The snap.** In the stakeout ([F06](features/F06-level-stakeout.md) F06-R4), a twig snapping: a short dry crack made by the game's own noise voice (AU-02), about 0.12 s, loud at once and gone fast, with a second, quieter crack 0.04 s after the first, as a stick breaks in two places. It plays over the music at 80% volume, and plays even when the music toggle is off, since it is part of the play, not the music. Built in [P04](passes/P04-level-stakeout.md).
- **AU-17 The woods.** In the stakeout, from the start of its intro cut scenes to the end of its outro, a quiet bed of woods sound loops under everything: wind rising and falling in long, soft swells of low noise (AU-02's noise voice, held), and now and then a far-off bird, two short high notes. It loops every 16 s, plays at 20% volume, and plays even when the music toggle is off, since it is part of the play, like the snap. Built in [P04](passes/P04-level-stakeout.md).
- **AU-18 Footsteps.** In the stakeout, as each step of Bob's begins (F06-R2), a soft shuffle through leaf litter: two short bursts of noise, 0.06 s apart, each swelling in and away, about 0.2 s in all. It plays at 25% volume, music toggle or not. A swipe into something that blocks him (F06-R13) makes no sound. Built in P04.
- **AU-19 Bob's mind.** With each thought bubble (F06-R15), a subtle low buzz, so the player hears that we are in Bob's head: two square waves a hair apart in pitch (110 Hz and 111.2 Hz), beating slowly against each other, swelling in over 0.4 s and away over 0.8 s, 2.5 s in all, the bubble's time. It plays with the snap, at 25% volume, music toggle or not. A snap while the last buzz still sounds starts it over rather than laying a second over it; the snap (AU-15) and the footsteps (AU-18) do the same. Built in P04.
- **AU-13 Music toggle.** The main menu's music toggle (FL-12) turns all music off or back on, at once. The game remembers the choice on the phone ([06-architecture.md](06-architecture.md) A-01, under a `jjg-` name, G-07), so the game opens with the music as it was left; the first time, it is on. Built in P02.
