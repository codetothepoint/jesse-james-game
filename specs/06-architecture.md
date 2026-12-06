# Architecture

Status: Draft (P02)

Stack-neutral constraints: what the game stores, and how its screen meets the phone. Only what the passes so far need; later passes add to it. The stack itself is in [ADR-0001](adr/0001-app-stack.md).

- **A-01 What the game remembers.** One thing: the music toggle's choice (AU-13). It is kept in the browser's local storage under the key `jjg-music` (G-07), as `off` or `on`, written when the toggle is pressed and read once when the game opens. A missing key, or any other value, means on. Where storage is missing or refuses (private browsing, a full disk), the toggle still works until the game closes, and nothing else changes. The level picker stores nothing, since every level is open (FL-13).
- **A-02 The screen on the phone.** The 320 x 180 screen (AR-01) is enlarged by the largest whole number that fits inside the window's safe area, centred, on the housing colour, black (AR-14). The web app manifest asks for landscape. Held sideways on a long phone, the height sets the scale, with housing at the sides. Held upright, the same rule applies: the landscape screen shows as large as a whole number allows across the phone's width, smaller, letterboxed above and below, with no words or prompt to turn the phone. Turning the phone never resets or pauses the game; play goes on where it was.
