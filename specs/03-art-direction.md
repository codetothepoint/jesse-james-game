# Art direction

Status: Draft (P01; the POC's look withdrawn and placeholders added in P02; palette, vignette, card font, drawing standard and portraits of Bob and Jesse chosen in P03, AR-19 to AR-24; faces from historical photos and generated art, AR-25 and AR-26, 2026-12-13). The owner (2026-12-06): "I don't want anything from the POC in the game." So P02 draws everything in plain placeholders ([Placeholders](#placeholders)); [P03](passes/P03-look-and-sound.md) sets the game's own look with him and rewrites this document.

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
- **AR-22 Drawing standard.** The owner (2026-12-06): "The simple geometric shapes are way too simple for this game. It should look like the game studio really tried to make this game looks good." Scenes are detailed, carefully shaded pixel art in the manner of the best late 8-bit and 16-bit games, within AR-19: textured bark, leaves and ground, depth by fading toward the sky, figures with readable costume, posture and light. Characters are recognisable by the film's costume and staging (Bob Ford's beat-up top hat; Jesse's dark coat and beard), never by an actor's likeness. The real people of the story may be drawn from their own period photographs (AR-25); the film's actors never are (G-02).
  The owner again (2026-12-06), on round 2: "everything still looks pretty cartoonish. I was hoping for a more "realistic" look (8-bit-ified of course)". So the look is realistic, reduced to 8-bit: true proportions, forms modelled and lit by one key light and the sky rather than outlined, and set on AR-19's colours; small far figures are placed by hand as clean silhouettes. Scenes are as dense as the place they show (the stakeout is "a dense forest", Frank "nestled in the thick brush that fills the woods").
- **AR-24 Period accuracy.** The owner (2026-12-06): "as a hat person, you know I'm looking for period accuracy." Hats, coats, collars and the rest are what was worn in Missouri about 1881, checked against museum records and descriptions of the film's costumes ([Period references](#period-references)), and the film's choice of city hats over cowboy hats is kept. Where no reference shows what the film used, a character wears period dress of our own choosing, said so here.
- **AR-23 Faces.** The owner (2026-12-06): "We shouldn't match their real faces, but let's design faces that have similar qualities." Each character's face is designed from scratch to fit the role, never traced from or modelled on a photo of an actor:
  - **Jesse James:** broad cheekbones and a hard face, a heavy brow drawn down over deep-set, narrow eyes with a fixed, faraway stare, a long nose, a mouth turned down under a moustache, a trimmed dark beard (his face since 2026-12-10, below). Dress as in the film's costumes (BAMF Style): a black felt hat with a lengthwise crease in the crown, a black grosgrain band and a bound, curled brim (for the generated art, the wide-brimmed hat with a pinched crown the owner chose on 2026-12-13, [CH-02](characters/CH-02-jesse-james.md)); a white shirt with a stiff wing collar, or none; a black silk tie; a black waistcoat; a black frock coat with peak lapels.
  - **Robert (Bob) Ford:** young, a long face with a strong jaw, ears that stand out a little, clean-shaven, straight level brows over open eyes, a slight smile; short dark hair (his face since 2026-12-10, below). In the film he wears a ragged top hat (TV Tropes), drawn as one of about 1880 (Concord Museum): about 7 in tall overall and 10.5 in across the brim on a head about 6 in wide, the crown a little wider at the top than at the band, a flat top, a black grosgrain band, the brim turned up at the sides; black silk plush, rubbed dull in patches, dented, the band frayed. Not the tall, straight-sided stovepipe of the 1850s (FIDM Museum). Our choice, as no reference showed the film's: a black sack coat a size too big, a checked waistcoat, a white stand collar and a narrow knotted tie.
  - **Frank James:** seen only far off so far: a long dark coat with the collar up and a soft felt hat with a pinched crown and a wide brim (soft felt hats came in during the second half of the century: V&A). Our choice, as no reference showed the film's. Like every face, his stays small in the scene (below).
  - 2026-12-13: the owner set the family photos aside ("Let's not use the family photos for now"). Faces now come from the historical people's own photographs (AR-25, [characters/](characters/README.md)); the dress above stays.

  How faces are shown. The owner asked for faces "realistic like they are out of an old western" (2026-12-06), then saw them drawn that way as close-ups: "Those are wild. They look horrible ... These look like uncanny corpses." So there are no close-up portraits of faces. A face stays small in its scene, as Bob's is in the stakeout: a few pixels of light and shadow under a hat brim. Where a scene needs a closer look at someone, they are shown in silhouette or half-shadow, the brim hiding the eyes. The rejected portraits and close-ups are folded away in the [P03 look samples](../docs/samples/p03-look/README.md) (rounds 3 and 3b).

  Portraits. The owner then asked for "8-bit portraits of these two characters (Bob and Jesse)" (2026-12-10), with reference photos of his own for the faces' shapes. Shrunk copies of the photos in an oval did not work ("I was hoping the portraits would actually look like human faces"). Drawn by hand, they did: "Now that's much better! Still a bit cartoonish, but these actually look like faces that were drawn. I think we should lock these in for now." So a portrait is allowed where a scene or card shows one character up close. Since 2026-12-13 portraits are generated (AR-26) from the historical photos (AR-25); before that they were drawn this way: every pixel placed by hand in code, a dark outline, two or three flat tones per area on AR-19's colours, one key light from the upper left, the face looking out, head and shoulders in the character's dress (AR-24), in a dark card mount with a 1 px grey rule. A reference photo guides only the shapes of the face; no pixel is taken from it, and the photos are not in this repository. The accepted portraits of Bob and Jesse are round 5 of the [P03 look samples](../docs/samples/p03-look/README.md) (`drawnface.py`); they may be refined later. Faces in scenes stay small, as above.

- **AR-25 Historical likeness.** The owner (2026-12-13): "Let's use historical references as a basis for the characters. I mean, there's no issue using historical likenesses, right?" Then: "Gather relevant historical photos for the whole cast and write the character descriptions accordingly. Let's not use the family photos for now." Each real person in the cast is drawn from public-domain period photographs of him and written descriptions, kept with their sources in [characters/](characters/README.md); where none is reliable, from written sources and period dress (AR-24). Never from the film's actors (G-02). Each character's description says which details come from a photo, a written source, the film's costume or our own design.

- **AR-26 Generated art.** The owner chose Retro Diffusion for the art on 2026-12-12 ("We found the solution! This will do") and on 2026-12-13 asked for the rule to be updated (OQ-18). So images may be generated with Retro Diffusion from a character's description ([characters/](characters/README.md)) and public-domain reference photos, never from the film or its actors (G-02). Each kept image is a committed PNG in `app/assets/art/`, with a JSON record beside it of the prompt, style, size, seed, reference files and request id, so the image can be traced and made again. Scripts in `app/scripts/` may crop, scale or limit it to AR-19's colours into `app/public/`; nobody edits the PNG by hand afterwards. Test images shown to the owner go in [docs/samples/](../docs/samples/README.md).

- **AR-27 Worn clothes.** The owner (2026-12-13), on Bob's first test portraits: "let's do one more round where the hat looks a little worn (like in the film, the hat is slightly crumpled). Everyone's outfits should be slightly worn or used." So every character's hat and clothes look lived in: creases, rubbed nap, frayed bands, softened collars, dust at the hems. Slightly worn, not ragged, except where a character's description says more (Bob's hat). Every image prompt says so.

### Period references

Read 2026-12-06. Each says what it was used for.

- TV Tropes, [The Assassination of Jesse James by the Coward Robert Ford](https://tvtropes.org/pmwiki/pmwiki.php/Film/TheAssassinationOfJesseJamesByTheCowardRobertFord) (Signature Headgear): in the film Bob has a ragged top hat.
- BAMF Style, [Brad Pitt as Jesse James](https://bamfstyle.com/2022/04/03/brad-pitt-as-jesse-james/): Jesse's hat, shirts, collar, tie, waistcoats and frock coats in the film (costume designer Patricia Norris).
- BAMF Style, [Paul Schneider as Dick Liddil](https://bamfstyle.com/2025/01/22/schneider-liddil/): the film dresses the gang in city hats, derbies and the like, not cowboy hats.
- FIDM Museum, [Silk plush top hat, c. 1855-60](https://fidmmuseum.org/learn/articles/silk-plush-top-hat-c-1855-60): the tallest, straight-sided top hats are of the 1850s; later in the century the derby rose.
- Concord Museum, [top hat, ca. 1880](https://concord.emuseum.com/objects/27605/top-hat): 10 1/2 x 7 x 13 in; the crown widens at the top; the brim is upturned on two sides.
- Concord Museum, [top hat, ca. 1890](https://concord.emuseum.com/objects/29136/top-hat): a cylindrical crown with a flat top, a black grosgrain band, an upturned brim.
- V&A, [top hat](https://collections.vam.ac.uk/item/O78788): top hats were kept for formal wear by the 1880s, and soft felt hats came in during the second half of the century.
- The Met, [top hat, ca. 1875](https://www.metmuseum.org/art/collection/search/156249): silk plush, which needed frequent brushing (so it shows wear).

What P02 draws, until [P03](passes/P03-look-and-sound.md) sets the game's look. Deliberately plain: none of it is a chosen look.

- **AR-13 Stock font.** One face for all text: VT323 (by The VT323 Project Authors, SIL Open Font License 1.1, from Google Fonts), drawn 1-bit at 20 px, so a character is 8 px wide and a line 20 px tall. Text drawn at y has its line's top at y (AR-12).
- **AR-14 Colours.** Black #000000 (the ground), dark grey #404040, grey #808080, light grey #c0c0c0 and white #ffffff. Nothing else. The housing round the screen (A-02), the browser's theme and splash colour, and the placeholder app icon (a light grey crooked frame on black) use them too.
- **AR-15 The stand-in picture level.** On black: a 3 x 3 px white nail centred on (160, 30); the wire, two 1 px grey lines from the nail to the frame's top edge 12 px in from each top corner; the picture, 96 x 64 px, a 4 px light grey frame around a dark grey fill, turned about the nail by its tilt ([F02](features/F02-picture-level.md) F02-R2). Your arm is a 1 px light grey line from (340, 200), off-screen at the bottom right, to the fingertip, with a 3 x 3 px white square centred on the fingertip.
- **AR-16 A title card.** On black, a 1 px grey rule: a rectangle inset 8 px from every edge of the screen. The words in white, each line centred and wrapped to 280 px, 20 px a line, the block centred on the screen (its top at 90 less 10 px a line).
- **AR-17 An animated shot.** On black, a 1 px grey line across the screen at y = 130, and a 16 x 16 px light grey block resting on it (its top at y = 114) whose left edge moves at a steady speed from x = -16 when the shot starts to x = 320 when its time is up. Its label in white, centred, with its top at y = 40; a label is one line of at most 40 characters (320 px).
- **AR-18 Buttons and other text.** A button is a dark grey box with a 1 px grey outline, its word in white, centred, with the text's top at the box's top. Other text (the menu's name, the picker's heading, the hint, the credits) is white; the credits' closing hint is grey.
