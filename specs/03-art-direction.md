# Art direction

Status: Draft (P01). Only what the P01 scenes use. The owner (2026-12-06): "I don't want anything from the POC in the game." P02 takes this look out of the game and uses plain placeholders; [P03](passes/P03-look-and-sound.md) sets the game's own look with him and rewrites this document.

The look is the [spike](../docs/prior-art/spike/README.md)'s, which the owner approved: its stills in `docs/prior-art/spike/stills/` are the visual reference for anything this document does not pin down. Every pixel is drawn from code (G-02).

## Pixels and light

- **AR-01 Screen.** 180 x 320 game pixels in P01. The game is moving to a 320 x 180 landscape screen (G-06, [ADR-0005](adr/0005-landscape.md)); P02 rewrites this document's positions for it.
- **AR-02 Ramps and dither.** Surfaces are shaded from a light level 0 to 1 by picking a colour from a ramp (below), with a 4 x 4 ordered (Bayer) dither between neighbouring colours. No smooth gradients.
- **AR-03 Window light.** Light falls from a window at the upper left as a soft diagonal shaft across the wall, brightest along the line x = 0.42 y + 16, dimmer lower down.

## Palette

**AR-04** The ramps, darkest first:

| Ramp                    | Colours                                                 |
| ----------------------- | ------------------------------------------------------- |
| wall                    | #16110d #2c2119 #45331f #64492c #86653d #ab8752 #d2b072 |
| motif (wallpaper print) | #1d1510 #382819 #563d24 #7a5733 #9f7745 #c79c5d #ebc985 |
| wood                    | #0d0806 #1f120b #361f12 #53311b #744626 #985f33 #bd7d45 |
| gold (frame, gilt text) | #24160a #4c3112 #7a5219 #a77925 #d0a43c #f0d070 #fff3b8 |
| bay (the horse)         | #120a06 #2a160b #472613 #68391c #8a5028 #ad6c38         |
| sky                     | #3d3a33 #5c574a #7e7660 #a59977 #c9b98e #e3d3a2         |
| hill                    | #1a1d14 #2b3020 #41462c #5a5d39 #757447                 |
| field                   | #2e2513 #4b3c1c #6b5627 #8c7234 #ad8f45                 |
| skin                    | #4a2a1c #8a5638 #b97d58 #dca47a #f2c9a0                 |
| shirt                   | #3a3730 #5f5a4e #868070 #aca592 #d2cbb5 #efe9d3         |

Single colours: ink #0c0907 (cards, the housing, black), parchment #e8dcc0 (text), dim parchment #8c7d62 (borders, headings). Gilt text is gold #f0d070.

## The parlour

- **AR-05 Wall.** Dark wood crown moulding (rows 0 to 8); striped wallpaper with a small staggered fleur print; a chair rail at y = 252 and panelled wainscot below it.
- **AR-06 The picture.** 126 x 98 px: a 10 px gilt frame with a rounded, beaded moulding lit from the upper left, around a painted landscape (sky, low hills, a field, a lone tree at the left) with a dark bay horse in profile facing left, black legs and a white blaze. Old varnish darkens the canvas toward its edges. It hangs 14 px below the nail on a wire to two points 14 px in from the frame's top corners, and casts a soft shadow 3 px right and 4 px down.
- **AR-07 The glass.** Over the canvas only, the room behind the player is screen-blended in: a dim back wall, a bright doorway on the left, a bright four-pane window on the right with a curtain, a sofa below; a soft diagonal glare band; Robert Ford as a dark silhouette with a light rim on his upper and right edges (F02-R11). The result is posterised into steps of 12 with dither, so it stays pixel art.
- **AR-08 Dust.** 26 motes drift slowly down through the upper room, brighter where the light is.
- **AR-09 Your arm.** A 20 x 27 px hand sprite (back of a right hand, index finger out) at the fingertip, turned to point along the arm, and a white shirt sleeve from a shoulder off-screen at (196, 440), 30 px across at the shoulder narrowing to 16 px at a cuff, shaded by the window light, with a few creases near the elbow.

## Type

- **AR-10 Fonts.** Three bitmap faces, made from OFL-licensed Google Fonts (`app/assets/fonts/`): _card_, Jersey 10 at 20 px; _body_, Jersey 10 at 16 px; _small_, Micro 5 at 16 px. Glyphs are 1-bit: no smoothing.
- **AR-12 Text positions.** Where a spec places text at a y, that is the top of its line; "centred" means centred across the screen.
- **AR-11 Fading text.** Text fades by blending toward what is behind it, never by changing size. A card's ink ground covers the scene at once, as in the spike; its rules, ornaments and text fade in and out on that ground.
