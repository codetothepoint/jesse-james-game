# Art direction

Status: Draft (P01; the POC's look withdrawn and placeholders added in P02; palette, vignette, card font and drawing standard chosen in P03, AR-19 to AR-23). The owner (2026-12-06): "I don't want anything from the POC in the game." So P02 draws everything in plain placeholders ([Placeholders](#placeholders)); [P03](passes/P03-look-and-sound.md) sets the game's own look with him and rewrites this document.

Every pixel is drawn from code (G-02). The P01 rules below (AR-02 to AR-11), the [spike](../docs/prior-art/spike/README.md)'s look, are withdrawn and kept only as the record of P01; nothing in the game follows them.

## Pixels and light

- **AR-01 Screen.** 320 x 180 game pixels, landscape (G-06, [ADR-0005](adr/0005-landscape.md)). x runs right from the left edge, y down from the top.
- **AR-02** Withdrawn (P02). **Ramps and dither.** Surfaces are shaded from a light level 0 to 1 by picking a colour from a ramp (below), with a 4 x 4 ordered (Bayer) dither between neighbouring colours. No smooth gradients.
- **AR-03** Withdrawn (P02). **Window light.** Light falls from a window at the upper left as a soft diagonal shaft across the wall, brightest along the line x = 0.42 y + 16, dimmer lower down.

## Palette

**AR-04** Withdrawn (P02). The ramps, darkest first:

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

- **AR-05** Withdrawn (P02). **Wall.** Dark wood crown moulding (rows 0 to 8); striped wallpaper with a small staggered fleur print; a chair rail at y = 252 and panelled wainscot below it.
- **AR-06** Withdrawn (P02). **The picture.** 126 x 98 px: a 10 px gilt frame with a rounded, beaded moulding lit from the upper left, around a painted landscape (sky, low hills, a field, a lone tree at the left) with a dark bay horse in profile facing left, black legs and a white blaze. Old varnish darkens the canvas toward its edges. It hangs 14 px below the nail on a wire to two points 14 px in from the frame's top corners, and casts a soft shadow 3 px right and 4 px down.
- **AR-07** Withdrawn (P02). **The glass.** Over the canvas only, the room behind the player is screen-blended in: a dim back wall, a bright doorway on the left, a bright four-pane window on the right with a curtain, a sofa below; a soft diagonal glare band; Robert Ford as a dark silhouette with a light rim on his upper and right edges (F02-R11). The result is posterised into steps of 12 with dither, so it stays pixel art.
- **AR-08** Withdrawn (P02). **Dust.** 26 motes drift slowly down through the upper room, brighter where the light is.
- **AR-09** Withdrawn (P02). **Your arm.** A 20 x 27 px hand sprite (back of a right hand, index finger out) at the fingertip, turned to point along the arm, and a white shirt sleeve from a shoulder off-screen at (196, 440), 30 px across at the shoulder narrowing to 16 px at a cuff, shaded by the window light, with a few creases near the elbow.

## Type

- **AR-10** Withdrawn (P02). **Fonts.** Three bitmap faces, made from OFL-licensed Google Fonts (`app/assets/fonts/`): _card_, Jersey 10 at 20 px; _body_, Jersey 10 at 16 px; _small_, Micro 5 at 16 px. Glyphs are 1-bit: no smoothing.
- **AR-12 Text positions.** Where a spec places text at a y, that is the top of its line; "centred" means centred across the screen.
- **AR-11** Withdrawn (P02). **Fading text.** Text fades by blending toward what is behind it, never by changing size. A card's ink ground covers the scene at once, as in the spike; its rules, ornaments and text fade in and out on that ground.

## The game's look

Chosen by the owner on 2026-12-06 from the [P03 look samples](../docs/samples/p03-look/README.md): "2D is the right pick. But! I really like the vignette appearance of the third option." P03 builds it into the game in place of the placeholders below; until then the frame keeps them.

- **AR-19 Palette: Cold Missouri.** Colours from the NES's own set (the common 2C02 table): black #000000, dark teal #004058, teal #008888, grey #787878 and #7c7c7c, light grey #bcbcbc, white #f8f8f8, dark brown #503000, skin #f0d0b0. Grey overcast skies, slate and teal shadows, one warm skin tone. Further NES colours may join for shading only when the owner approves them.
- **AR-20 Vignette.** Every scene darkens toward its edges, as in an old photograph: past about 0.9 of the way from the centre to the edge (measured as an ellipse on the screen), pixels are replaced by black with a 4 x 4 ordered dither, denser toward the edge. Title cards have no vignette.
- **AR-21 Title card font: Wood type.** A condensed slab-serif face in the style of 1880s wanted posters, drawn for the game (no outside font, no licence), 12 px tall, capitals, figures and `. , ' - : ! ?` only. Its glyphs are in [docs/samples/p03-look/woodtype.py](../docs/samples/p03-look/woodtype.py) until P03 moves them into the app. A title card: ground dark teal, a 1 px grey rule inset 8 px from every edge, words in white, centred.
- **AR-22 Drawing standard.** The owner (2026-12-06): "The simple geometric shapes are way too simple for this game. It should look like the game studio really tried to make this game looks good." Scenes are detailed, carefully shaded pixel art in the manner of the best late 8-bit and 16-bit games, within AR-19: textured bark, leaves and ground, depth by fading toward the sky, figures with readable costume, posture and light. Characters are recognisable by the film's costume and staging (Bob Ford's beat-up top hat; Jesse's dark coat and beard), never by an actor's likeness: no portraits of real people (G-02).
- **AR-23 Faces.** The owner (2026-12-06): "We shouldn't match their real faces, but let's design faces that have similar qualities." Each character's face is designed from scratch to fit the role, never traced from or modelled on a photo of an actor:
  - **Jesse James:** lean and weathered, a trimmed dark beard and moustache, low level brows, narrow eyes with a hard, steady stare; a dark slouch hat with a pinched crown, a dark coat, a white collar and a dark cravat.
  - **Robert (Bob) Ford:** young and boyish, soft round features, clean-shaven, wide eager eyes under raised brows, lips a little parted, a little nervous; untidy hair under a tall, beat-up top hat with a dented crown and a curled, wavy brim; a coat a size too big.
  - **Frank James:** seen only far off so far: a long dark coat and a wide-brimmed hat. His face is designed when a level shows it close.

  The first drawings of Jesse and Bob are in the [P03 look samples](../docs/samples/p03-look/README.md) (round 2).


What P02 draws, until [P03](passes/P03-look-and-sound.md) sets the game's look. Deliberately plain: none of it is a chosen look.

- **AR-13 Stock font.** One face for all text: VT323 (by The VT323 Project Authors, SIL Open Font License 1.1, from Google Fonts), drawn 1-bit at 20 px, so a character is 8 px wide and a line 20 px tall. Text drawn at y has its line's top at y (AR-12).
- **AR-14 Colours.** Black #000000 (the ground), dark grey #404040, grey #808080, light grey #c0c0c0 and white #ffffff. Nothing else. The housing round the screen (A-02), the browser's theme and splash colour, and the placeholder app icon (a light grey crooked frame on black) use them too.
- **AR-15 The stand-in picture level.** On black: a 3 x 3 px white nail centred on (160, 30); the wire, two 1 px grey lines from the nail to the frame's top edge 12 px in from each top corner; the picture, 96 x 64 px, a 4 px light grey frame around a dark grey fill, turned about the nail by its tilt ([F02](features/F02-picture-level.md) F02-R2). Your arm is a 1 px light grey line from (340, 200), off-screen at the bottom right, to the fingertip, with a 3 x 3 px white square centred on the fingertip.
- **AR-16 A title card.** On black, a 1 px grey rule: a rectangle inset 8 px from every edge of the screen. The words in white, each line centred and wrapped to 280 px, 20 px a line, the block centred on the screen (its top at 90 less 10 px a line).
- **AR-17 An animated shot.** On black, a 1 px grey line across the screen at y = 130, and a 16 x 16 px light grey block resting on it (its top at y = 114) whose left edge moves at a steady speed from x = -16 when the shot starts to x = 320 when its time is up. Its label in white, centred, with its top at y = 40; a label is one line of at most 40 characters (320 px).
- **AR-18 Buttons and other text.** A button is a dark grey box with a 1 px grey outline, its word in white, centred, with the text's top at the box's top. Other text (the menu's name, the picker's heading, the hint, the credits) is white; the credits' closing hint is grey.
