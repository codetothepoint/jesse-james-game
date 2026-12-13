# ADR-0003 Music synthesised in the game

Status: Proposed (2026-12-05), built in P01.

## Context

- The spike made its two pieces with Python (numpy) and ffmpeg into MP3 files. The app depends on neither, and the scripts README left the choice of encoding open for Pass 1.
- In the spike's second round the music did not play when it came as separate files; the third round inlined it in the page.
- iPhone plays sound only after a tap, and Web Audio there follows the ringer switch unless the page declares it plays media.
- The pieces are short (about 40 s each), mono, and made of a few simple waveforms.

## Decision

- The scores are data in `app/src/game/music/`. A synthesiser in `app/src/engine/synth.ts` turns a score into samples: pure TypeScript, no browser, unit-tested in Node.
- The game renders its pieces at 32,000 samples a second, a few notes per frame starting after the first frame, so the title keeps drawing while they render (a few hundred milliseconds in all on Node). Since P04 each piece is handed to the player as soon as it is done, the frame's loop first, and a level's bed of sound (AU-17) renders the same way; its short one-shot sounds (AU-15, AU-18, AU-19) are made at once. Each note, its echo and each slice of the finishing passes (fades, low-pass, level) is its own step. Once a piece is handed to Web Audio, only its `AudioBuffer` is kept.
- `app/src/platform/audio.ts` plays them through Web Audio: one `AudioContext`, resumed on the first tap; an `AudioBuffer` per piece; a gain node for volume. The level piece loops with no gap. It sets `navigator.audioSession.type = "playback"` where the browser has it (AU-08).
- No audio files ship, so there is nothing to fetch, cache or fail to load.

## Alternatives considered

- **MP3 files made by a script** (the spike's way). Needs ffmpeg or an encoder package for the scripts, adds files to cache, and is what failed once.
- **WAV made at run time, played by an `<audio>` element.** Plays through the ringer switch everywhere, but loops with a gap, and each element needs its own tap on iPhone.

## Consequences

- Start-up spends a little time rendering, spread over frames (about 0.4 s of work for both pieces on Node in P01; slower on a phone).
- On an older iPhone without `navigator.audioSession`, music is silent while the ringer switch is off. The phone check records it.
- A change to the music is a change to code, reviewed like code.
