# P03 look samples

The sample page for [P03](../../../specs/passes/P03-look-and-sound.md) (OQ-17): four title card fonts (A to D) and three palettes (1 to 3), each drawn as a real 320 x 180 title card, with a sketch of the stakeout ([F06](../../../specs/features/F06-level-stakeout.md)) in each palette. The owner picks; nothing here is in the game until P03 writes his choice into [03-art-direction.md](../../../specs/03-art-direction.md).

Fresh work: nothing comes from the [spike](../../prior-art/README.md).

- `make.py` draws everything and writes `out/index.html` (one self-contained page) and the PNGs. Run `python3 make.py` here (Python 3, Pillow, numpy). `out/` is not committed.
- `woodtype.py` is font D, a slab-serif face drawn for this sample, capitals only.
- `page.html` is the page's frame.
- [fonts/](fonts/README.md) holds fonts A to C (Handjet, Silkscreen, Press Start 2P), each under the SIL Open Font License 1.1.
