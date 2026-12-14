# Fonts

The game's fonts. `scripts/build-fonts.py` makes them into `src/generated/fonts.ts`; these files themselves do not ship.

- `bookface.py`: the Book face ([AR-21](../../../specs/03-art-direction.md)), the card and thought-bubble face, drawn pixel by pixel for the game, so it has no licence of its own.
- `posterface.py`: the Poster face ([AR-34](../../../specs/03-art-direction.md)), the main menu's title and words, a bold wood type of capitals drawn pixel by pixel for the game, so it has no licence of its own.
- `VT323-Regular.ttf`: the stock menu face ([AR-13](../../../specs/03-art-direction.md)), a placeholder until [P03](../../../specs/passes/P03-look-and-sound.md) restyles the menus.

| File                | Font                                | Source       | Licence                                    |
| ------------------- | ----------------------------------- | ------------ | ------------------------------------------ |
| `VT323-Regular.ttf` | VT323, by The VT323 Project Authors | Google Fonts | SIL Open Font License 1.1, `OFL-VT323.txt` |

The font file and its licence text come from the `google/fonts` repository (`ofl/vt323/VT323-Regular.ttf`, `ofl/vt323/OFL.txt`), fetched 2026-12-06.
