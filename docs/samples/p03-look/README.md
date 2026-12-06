# P03 look samples

The sample page for [P03](../../../specs/passes/P03-look-and-sound.md) (OQ-17): four title card fonts (A to D) and three palettes (1 to 3), each drawn as a real 320 x 180 title card, with a sketch of the stakeout ([F06](../../../specs/features/F06-level-stakeout.md)) in each palette. The owner picks; nothing here is in the game until P03 writes his choice into [03-art-direction.md](../../../specs/03-art-direction.md).

Fresh work: nothing comes from the [spike](../../prior-art/README.md).

Round 2 (2026-12-06): the owner picked 2D with the Tintype vignette (AR-19 to AR-21) and found the round 1 art far too simple, so the page now opens with the stakeout redrawn to the drawing standard (AR-22) and portraits of Jesse and Bob with original faces (AR-23). Round 1 stays below it, folded.

Round 3 (2026-12-06): the owner found round 2 still cartoonish and asked for a realistic look, 8-bit-ified, a dense wood with Frank kneeling half hidden in the brush, and period-accurate hats (AR-22, AR-24). The page now opens with round 3 and lists the period references; rounds 2 and 1 are folded below it.

Round 3b (2026-12-06): the owner approved the stakeout and Bob's hat but found the faces still cartoons, and asked for faces "realistic like they are out of an old western". The portraits were redrawn as one close-up each, which he called "uncanny corpses". So faces stay small in their scenes, with no close-up portraits (AR-23); both rounds of portraits are folded away on the page as rejected.

- `make.py` draws everything and writes `out/index.html` (one self-contained page) and the PNGs. Run `python3 make.py` here (Python 3, Pillow, numpy). `out/` is not committed.
- `scene.py` draws round 2: shading by material ramps with a restrained ordered dither, the vignette, the stakeout and the two portraits.
- `scene3.py` draws round 3 on `scene.py`'s ramps: forms as small height fields lit by a key light and the sky, drawn three times finer than the screen and averaged down; Frank as a hand-placed sprite.
- `closeup.py` draws round 3b's rejected close-ups of Jesse and Bob, kept as a record: each head a solid in 3D made of smoothly joined simple shapes, ray-marched three times finer than the screen, lit by one hard side light with cast shadows, a rim light and occlusion, then set on the same ramps.
- `woodtype.py` is font D, a slab-serif face drawn for this sample, capitals only.
- `page.html` is the page's frame.
- [fonts/](fonts/README.md) holds fonts A to C (Handjet, Silkscreen, Press Start 2P), each under the SIL Open Font License 1.1.
