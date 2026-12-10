"""Builds the P03 look sample page: title card fonts and palettes, drawn at 320 x 180.

Run: python3 make.py   (Python 3 with Pillow and numpy; writes out/index.html and out/*.png)

Nothing here goes into the game. It only puts options in front of the owner (P03, OQ-17).
"""
import base64
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import scene
import scene3
import closeup
import drawnface
import photoface
import sound
import themes
import woodtype

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
W, H = 320, 180
SCALE = 4

# ---------------------------------------------------------------- palettes
# NES colours are from the common 2C02 table (FCEUX). Each palette maps the scene's roles to colours.
NES = {
    "0F": "#000000", "00": "#7c7c7c", "10": "#bcbcbc", "20": "#f8f8f8", "2D": "#787878",
    "07": "#881400", "08": "#503000", "17": "#e45c10", "18": "#ac7c00", "26": "#f87858",
    "27": "#fca044", "28": "#f8b800", "36": "#f0d0b0", "37": "#fce0a8", "38": "#f8d878",
    "0C": "#004058", "1C": "#008888", "02": "#0000bc", "12": "#0058f8", "22": "#6888fc",
    "31": "#a4e4fc", "21": "#3cbcfc", "0B": "#005800", "0A": "#006800",
}

ROLES = ["SKY0", "SKY1", "SKY2", "FAR", "TRUNK", "TRUNK_LIT", "LEAF", "LEAF_LIT", "GROUND_L",
         "GROUND_M", "GROUND_D", "TWIG", "FIG", "FIG_LIT", "COAT", "COAT_LIT", "HAT", "HAT_LIT",
         "HAIR", "SKIN", "SKIN_D", "CARD_BG", "CARD_RULE", "CARD_TEXT"]
R = {name: i for i, name in enumerate(ROLES)}

PALETTES = [
    {
        "key": "1", "name": "Prairie dusk",
        "note": "Warm late-day gold and rust. Colours from the NES's own set.",
        "colours": {
            "SKY0": "26", "SKY1": "27", "SKY2": "37", "FAR": "18", "TRUNK": "0F", "TRUNK_LIT": "08",
            "LEAF": "08", "LEAF_LIT": "18", "GROUND_L": "28", "GROUND_M": "18", "GROUND_D": "08",
            "TWIG": "37", "FIG": "0F", "FIG_LIT": "08", "COAT": "0F", "COAT_LIT": "07", "HAT": "0F",
            "HAT_LIT": "08", "HAIR": "08", "SKIN": "36", "SKIN_D": "18",
            "CARD_BG": "0F", "CARD_RULE": "18", "CARD_TEXT": "37",
        },
    },
    {
        "key": "2", "name": "Cold Missouri",
        "note": "Grey overcast, slate and teal, one warm skin tone. Colours from the NES's own set.",
        "colours": {
            "SKY0": "2D", "SKY1": "10", "SKY2": "20", "FAR": "00", "TRUNK": "0F", "TRUNK_LIT": "0C",
            "LEAF": "0C", "LEAF_LIT": "1C", "GROUND_L": "10", "GROUND_M": "2D", "GROUND_D": "0C",
            "TWIG": "20", "FIG": "0F", "FIG_LIT": "0C", "COAT": "0F", "COAT_LIT": "0C", "HAT": "0F",
            "HAT_LIT": "2D", "HAIR": "08", "SKIN": "36", "SKIN_D": "00",
            "CARD_BG": "0C", "CARD_RULE": "2D", "CARD_TEXT": "20",
        },
    },
    {
        "key": "3", "name": "Tintype",
        "note": "Five sepia tones and a dark vignette, like an old photograph. Not NES colours: a handheld-style ramp.",
        "hex": ["#16100b", "#4b3726", "#8c6c4b", "#c8a97e", "#efe3c8"],
        "colours": {
            "SKY0": 3, "SKY1": 4, "SKY2": 4, "FAR": 2, "TRUNK": 0, "TRUNK_LIT": 1,
            "LEAF": 1, "LEAF_LIT": 2, "GROUND_L": 3, "GROUND_M": 2, "GROUND_D": 1,
            "TWIG": 4, "FIG": 0, "FIG_LIT": 1, "COAT": 0, "COAT_LIT": 1, "HAT": 0,
            "HAT_LIT": 1, "HAIR": 1, "SKIN": 3, "SKIN_D": 2,
            "CARD_BG": 0, "CARD_RULE": 2, "CARD_TEXT": 4,
        },
        "vignette": True,
    },
]


def lut(pal):
    out = np.zeros((len(ROLES), 3), np.uint8)
    for role, c in pal["colours"].items():
        hexc = pal["hex"][c] if "hex" in pal else NES[c]
        out[R[role]] = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return out


def swatches(pal):
    if "hex" in pal:
        return pal["hex"]
    seen = []
    for c in pal["colours"].values():
        if NES[c] not in seen:
            seen.append(NES[c])
    return sorted(seen, key=lambda h: sum(int(h[i:i + 2], 16) for i in (1, 3, 5)))


# ---------------------------------------------------------------- the stakeout sketch
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32


def ramp(t, roles, x, y):
    """t from 0 to 1 across a list of roles, ordered-dithered between neighbours."""
    v = np.clip(t, 0, 0.9999) * (len(roles) - 1)
    base = np.floor(v).astype(int)
    frac = v - base
    pick = np.where(frac > BAYER[y % 4, x % 4], base + 1, base)
    return np.array([R[r] for r in roles])[np.clip(pick, 0, len(roles) - 1)]


def stakeout():
    rng = np.random.default_rng(1881)
    ys, xs = np.mgrid[0:H, 0:W]
    m = np.zeros((H, W), np.uint8)
    horizon = 98
    sky = ys < horizon
    m[sky] = ramp(ys / horizon, ["SKY0", "SKY1", "SKY2"], xs, ys)[sky]
    ground = ~sky
    m[ground] = ramp((ys - horizon) / (H - horizon) * 1.15, ["GROUND_L", "GROUND_M", "GROUND_D"], xs, ys)[ground]

    img = Image.fromarray(m, "L")
    d = ImageDraw.Draw(img)

    # far tree line
    for x in range(W):
        top = horizon - 7 - 4 * np.sin(x / 9) - 3 * np.sin(x / 3.7 + 1) - 2 * rng.random()
        d.line([(x, int(top)), (x, horizon + 2)], fill=R["FAR"])

    def tree(x, base, height, width):
        top = base - height
        d.rectangle([x, top, x + width - 1, base], fill=R["TRUNK"])
        d.line([(x, top), (x, base)], fill=R["TRUNK_LIT"])
        for _ in range(4):
            by = top + rng.integers(4, height // 2)
            dx = int(rng.choice([-1, 1]) * rng.integers(6, 16))
            d.line([(x + width // 2, by), (x + width // 2 + dx, by - rng.integers(5, 12))], fill=R["TRUNK"])
        for _ in range(9):
            cx = x + width // 2 + rng.integers(-16, 17)
            cy = top + rng.integers(-6, height // 3)
            r = rng.integers(4, 9)
            d.ellipse([cx - r, cy - r, cx + r, cy + r // 1.4], fill=R["LEAF"])
            d.ellipse([cx - r + 1, cy - r, cx + r // 3, cy - r // 3], fill=R["LEAF_LIT"])

    # the thicket: back row, then nearer trees
    for x, base, hgt, w in [(14, 104, 62, 3), (40, 103, 58, 3), (96, 104, 60, 3), (122, 103, 50, 2),
                            (214, 104, 60, 3), (300, 103, 64, 3)]:
        tree(x, base, hgt, w)

    # Frank James, far off between the trees, a little left of centre
    fx, fy = 158, 108  # feet
    d.rectangle([fx - 1, fy - 3, fx, fy], fill=R["FIG"])           # legs
    d.rectangle([fx + 2, fy - 3, fx + 3, fy], fill=R["FIG"])
    d.rectangle([fx - 2, fy - 10, fx + 4, fy - 4], fill=R["FIG"])  # coat
    d.line([(fx - 2, fy - 10), (fx - 2, fy - 4)], fill=R["FIG_LIT"])
    d.rectangle([fx, fy - 13, fx + 2, fy - 11], fill=R["FIG"])     # head
    d.rectangle([fx - 2, fy - 14, fx + 4, fy - 14], fill=R["FIG"])  # brim
    d.rectangle([fx - 1, fy - 16, fx + 3, fy - 15], fill=R["FIG"])  # crown

    for x, base, hgt, w in [(-4, 128, 112, 7), (58, 122, 100, 5), (108, 116, 86, 4), (184, 118, 92, 4)]:
        tree(x, base, hgt, w)

    # grass tufts
    for _ in range(260):
        x, y = rng.integers(0, W), rng.integers(horizon + 3, H)
        h = 1 + (y - horizon) // 18
        d.line([(x, y), (x + rng.integers(-1, 2), y - h)], fill=R[rng.choice(["GROUND_L", "GROUND_D"])])

    # twigs on the ground between Bob and Frank
    for x, y, dx, dy in [(70, 150, 10, -2), (118, 138, 8, 2), (150, 162, 12, -3), (96, 170, 9, 1),
                         (176, 146, 7, -2), (132, 125, 6, 1), (40, 165, 8, 2)]:
        d.line([(x, y), (x + dx, y + dy)], fill=R["TWIG"])
        d.line([(x + dx // 2, y + dy // 2), (x + dx // 2 + 2, y + dy // 2 - 2)], fill=R["TWIG"])

    # Bob Ford from behind, bottom right: shoulders, neck, hair, the beat-up top hat
    cx = 258
    d.ellipse([cx - 66, 150, cx + 66, 230], fill=R["COAT"])
    d.arc([cx - 66, 150, cx + 66, 230], 185, 265, fill=R["COAT_LIT"])
    d.polygon([(cx - 12, 138), (cx + 12, 138), (cx + 15, 158), (cx - 15, 158)], fill=R["SKIN_D"])
    d.rectangle([cx - 9, 140, cx - 5, 154], fill=R["SKIN"])
    collar = [(cx - 30, 160), (cx - 17, 146), (cx - 12, 152), (cx, 158), (cx + 12, 152), (cx + 17, 146), (cx + 30, 160)]
    d.polygon(collar + [(cx + 30, 172), (cx - 30, 172)], fill=R["COAT"])
    d.line(collar[:4], fill=R["COAT_LIT"])
    d.ellipse([cx - 20, 104, cx + 20, 146], fill=R["HAIR"])
    for i in range(-18, 19, 4):  # ragged hair at the collar
        d.line([(cx + i, 138), (cx + i + 1, 144 + (i % 3))], fill=R["HAIR"])
    # crown, leaning a little and dented on top
    crown = [(cx - 17, 108), (cx - 15, 66), (cx - 6, 64), (cx - 1, 69), (cx + 6, 63), (cx + 16, 65), (cx + 18, 108)]
    d.polygon(crown, fill=R["HAT"])
    d.line([(cx - 17, 108), (cx - 15, 66)], fill=R["HAT_LIT"])
    d.line([(cx - 15, 66), (cx - 6, 64), (cx - 1, 69)], fill=R["HAT_LIT"])
    d.line([(cx - 10, 80), (cx - 7, 92)], fill=R["HAT_LIT"])  # a crease
    d.rectangle([cx - 17, 100, cx + 18, 105], fill=R["COAT"])  # band
    d.ellipse([cx - 38, 103, cx + 38, 117], fill=R["HAT"])     # brim
    d.arc([cx - 38, 103, cx + 38, 117], 180, 300, fill=R["HAT_LIT"])

    m = np.array(img)
    return m


def vignette(rgb, pal):
    """Darkens the edges toward the palette's darkest tone, with ordered dither."""
    ys, xs = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xs - W / 2) / (W / 2)) ** 2 + ((ys - H / 2) / (H / 2)) ** 2)
    t = np.clip((r - 0.9) / 0.45, 0, 1) ** 1.5
    dark = np.array([int(pal["hex"][0][i:i + 2], 16) for i in (1, 3, 5)], np.uint8)
    mask = t > BAYER[ys % 4, xs % 4]
    rgb = rgb.copy()
    rgb[mask] = dark
    return rgb


# ---------------------------------------------------------------- fonts
FONTS = [
    {"key": "A", "name": "Handjet", "file": "fonts/Handjet.ttf", "size": 16,
     "note": "Tall and condensed, like a narrow poster face. Upper and lower case. OFL."},
    {"key": "B", "name": "Silkscreen", "file": "fonts/Silkscreen-Regular.ttf", "size": 16,
     "note": "Square capitals, drawn here at double pixels for weight. Capitals only. OFL."},
    {"key": "C", "name": "Press Start 2P", "file": "fonts/PressStart2P-Regular.ttf", "size": 8,
     "note": "The classic 8 x 8 console face. Upper and lower case. OFL."},
    {"key": "D", "name": "Wood type", "file": None, "size": 12,
     "note": "A condensed slab serif in the style of 1880s wanted posters, drawn for this game. Capitals only."},
]


def text_mask(font, text):
    """A 1-bit mask of one line of text, cropped to the line's height (ascent + descent)."""
    if font["file"] is None:
        text = text.upper()
        cols = []
        for ch in text:
            if ch == " ":
                cols.append(np.zeros((woodtype.HEIGHT, woodtype.SPACE), bool))
                continue
            g = woodtype.GLYPHS[ch]
            cols.append(np.array([[c == "#" for c in row] for row in g]))
            cols.append(np.zeros((woodtype.HEIGHT, woodtype.GAP), bool))
        return np.hstack(cols[:-1])
    f = ImageFont.truetype(str(HERE / font["file"]), font["size"])
    asc, desc = f.getmetrics()
    w = int(f.getlength(text)) + 4
    img = Image.new("1", (w, asc + desc), 0)
    dr = ImageDraw.Draw(img)
    dr.fontmode = "1"
    dr.text((0, asc), text, font=f, fill=1, anchor="ls")
    a = np.array(img, bool)
    cols = np.where(a.any(0))[0]
    rows = np.where(a.any(1))[0]
    return a[rows.min():rows.max() + 1, cols.min():cols.max() + 1] if len(cols) else a


def title_card(font, lines):
    m = np.full((H, W), R["CARD_BG"], np.uint8)
    m[8, 8:W - 8] = m[H - 9, 8:W - 8] = R["CARD_RULE"]
    m[8:H - 8, 8] = m[8:H - 8, W - 9] = R["CARD_RULE"]
    masks = [text_mask(font, t) for t in lines]
    gap = max(6, masks[0].shape[0] // 2)
    total = sum(k.shape[0] for k in masks) + gap * (len(masks) - 1)
    y = (H - total) // 2
    for k in masks:
        x = (W - k.shape[1]) // 2
        region = m[y:y + k.shape[0], x:x + k.shape[1]]
        region[k] = R["CARD_TEXT"]
        y += k.shape[0] + gap
    return m


def specimen(font):
    lines = ["ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz", "0123456789 .,'-:!?"]
    if font["file"] is None or font["name"] == "Silkscreen":
        lines = [lines[0], lines[2]]
    masks = [text_mask(font, t) for t in lines]
    width = max(k.shape[1] for k in masks) + 8
    height = sum(k.shape[0] + 4 for k in masks) + 4
    m = np.full((height, width), R["CARD_BG"], np.uint8)
    y = 4
    for k in masks:
        m[y:y + k.shape[0], 4:4 + k.shape[1]][k] = R["CARD_TEXT"]
        y += k.shape[0] + 4
    return m


# ---------------------------------------------------------------- page
def png(m, pal, scale=SCALE, vig=False):
    rgb = lut(pal)[m]
    if vig:
        rgb = vignette(rgb, pal)
    img = Image.fromarray(rgb, "RGB").resize((m.shape[1] * scale, m.shape[0] * scale), Image.NEAREST)
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return buf.getvalue()


def data_uri(b):
    return "data:image/png;base64," + base64.b64encode(b).decode()


def rgb_png(rgb):
    img = Image.fromarray(rgb, "RGB").resize((W * SCALE, H * SCALE), Image.NEAREST)
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return buf.getvalue()


def round_two():
    """Round 2: the owner's pick (2D, with the vignette) at the AR-22 drawing standard."""
    body = ['<h2>Round 2: 2D with the vignette</h2>',
            '<p>Your pick, palette 2 (Cold Missouri) with font D (Wood type), and the Tintype vignette on scenes. '
            'The art is redrawn to a much higher bar: shaded bark, grass and fog, Bob drawn properly, and two original faces.</p>']
    st = scene.stakeout().render()
    b = rgb_png(st)
    (OUT / "r2-stakeout.png").write_bytes(b)
    body.append(f'<figure><img src="{data_uri(b)}" alt="The stakeout, redrawn"><figcaption>The stakeout. Bob from behind in his '
                'beat-up top hat, Frank far off in the thicket, a trodden path with twigs across it.</figcaption></figure>')
    cv = scene.cast()
    for name, x0 in (("JESSE JAMES", 24), ("ROBERT FORD", 176)):
        k = text_mask(FONTS[3], name)
        x = x0 + (120 - k.shape[1]) // 2
        cv.fixed[164:164 + k.shape[0], x:x + k.shape[1]][k] = "W"
    b = rgb_png(cv.render(vignette=False))
    (OUT / "r2-cast.png").write_bytes(b)
    body.append(f'<figure><img src="{data_uri(b)}" alt="Jesse and Bob, portraits"><figcaption>Original faces, not the actors. Jesse: lean, '
                'weathered, trimmed dark beard, a hard level stare. Bob: young and soft-featured, wide eager eyes, a little nervous.'
                '</figcaption></figure>')
    b = png(title_card(FONTS[3], ["Blue Cut, Missouri.", "1881."]), PALETTES[1])
    body.append(f'<figure><img src="{data_uri(b)}" alt="Title card 2D"><figcaption>The title card, 2D.</figcaption></figure>')
    return body


def round_three():
    """Round 3: a realistic look, 8-bit-ified; a dense wood; period hats and clothes (AR-22, AR-23)."""
    body = ['<h2>Round 3: realistic, and period-correct</h2>',
            '<p>Same palette, font and vignette. Forms are now modelled and lit rather than outlined, so the pictures read '
            'like photographs reduced to 8-bit rather than like cartoons. The stakeout is a dense wood with Frank kneeling '
            'in the brush at the lip of the cut, and the hats and clothes follow the references listed below.</p>']
    st = scene3.stakeout().render(solid=scene3.SOLID_STAKEOUT)
    b = rgb_png(st)
    (OUT / "r3-stakeout.png").write_bytes(b)
    body.append(f'<figure><img src="{data_uri(b)}" alt="The stakeout, round 3"><figcaption>The stakeout. Bob from behind in a '
                'ragged top hat of about 1880; Frank kneeling in the brush at the lip of the Blue Cut, looking down at the track, '
                'lit from the gap.</figcaption></figure>')
    rej = ['<details><summary>Rejected: face portraits and close-ups</summary>'
           '<p>The owner on round 3b: "These look like uncanny corpses." So faces stay small in their scenes, as Bob\'s '
           'does in the stakeout; a closer look is a figure in silhouette or half-shadow, the brim hiding the eyes '
           '(AR-23).</p>']
    for who, alt in (("jesse", "Jesse James, close up, rejected"), ("bob", "Robert Ford, close up, rejected")):
        b = rgb_png(closeup.still(who).render(solid=closeup.SOLID))
        (OUT / f"r3b-{who}.png").write_bytes(b)
        rej.append(f'<figure><img src="{data_uri(b)}" alt="{alt}"><figcaption>Round 3b: a solid head, lit hard from '
                   'the side. Uncanny.</figcaption></figure>')
    cv = scene3.cast()
    for name, x0 in (("JESSE JAMES", 24), ("ROBERT FORD", 176)):
        k = text_mask(FONTS[3], name)
        x = x0 + (120 - k.shape[1]) // 2
        cv.fixed[164:164 + k.shape[0], x:x + k.shape[1]][k] = "W"
    b = rgb_png(cv.render(vignette=False, solid=scene3.SOLID_CAST))
    (OUT / "r3-cast.png").write_bytes(b)
    rej.append(f'<figure><img src="{data_uri(b)}" alt="Jesse and Bob, portraits, round 3, rejected"><figcaption>Round 3: '
               'studio portraits. Too cartoonish.</figcaption></figure></details>')
    body += rej
    refs = [
        ("TV Tropes, the film's page", "https://tvtropes.org/pmwiki/pmwiki.php/Film/TheAssassinationOfJesseJamesByTheCowardRobertFord",
         "in the film Bob wears a ragged top hat, so he keeps one."),
        ("FIDM Museum, silk plush top hat, c. 1855-60", "https://fidmmuseum.org/learn/articles/silk-plush-top-hat-c-1855-60",
         "the tallest, straight-sided top hats are of the 1850s: round 2's hat was that shape."),
        ("Concord Museum, top hat, ca. 1880", "https://concord.emuseum.com/objects/27605/top-hat",
         "about 7 in tall and 10.5 in across; the crown widens at the top; the brim is turned up at the sides. "
         "Bob's hat now has these proportions."),
        ("Concord Museum, top hat, ca. 1890", "https://concord.emuseum.com/objects/29136/top-hat",
         "a black grosgrain band and an upturned brim."),
        ("BAMF Style, Brad Pitt as Jesse James", "https://bamfstyle.com/2022/04/03/brad-pitt-as-jesse-james/",
         "the film's Jesse: black felt hat with a grosgrain band and a bound, curled brim; white shirt, worn with a wing "
         "collar or none; black silk tie; waistcoat; black frock coat with peak lapels."),
        ("BAMF Style, Paul Schneider as Dick Liddil", "https://bamfstyle.com/2025/01/22/schneider-liddil/",
         "the film's costume designer chose city hats (derbies and the like) for the gang over cowboy hats."),
        ("V&A, top hat", "https://collections.vam.ac.uk/item/O78788",
         "soft felt hats came in during the second half of the century; Frank's soft hat is one."),
    ]
    items = "".join(f'<li><a href="{u}">{t}</a>: {n}</li>' for t, u, n in refs)
    body.append(f'<h3>Period references</h3><ul>{items}</ul>'
                '<p>Not found anywhere I could read: a description of Bob\'s coat or Frank\'s hat in the film. '
                'Those two are drawn in period dress of our own choosing.</p>')
    return body


def round_five():
    """Round 5: Bob and Jesse drawn by hand, the family photos used only for shape (drawnface.py)."""
    b = rgb_png(drawnface.portraits())
    (OUT / "r5-portraits.png").write_bytes(b)
    body = ['<h2>Round 5: portraits drawn by hand</h2>',
            '<p>Every pixel is placed by hand now, with a dark outline and a few flat tones per area, lit from the upper '
            'left. Your photos guided only the shapes. Jesse: broad cheekbones, a heavy brow drawn down over deep-set eyes, '
            'a long nose, a mouth turned down under a moustache, a trimmed dark beard. Bob: a long face, strong jaw, ears '
            'that stand out, short dark hair, a slight smile. Each sits in a cabinet-card mount.</p>',
            f'<figure><img src="{data_uri(b)}" alt="Jesse and Bob, drawn portraits, on the game screen"><figcaption>On the '
            'game screen, at game size.</figcaption></figure>']
    for who, rgb in zip(("Jesse", "Bob"), drawnface.closeups()):
        c = Image.fromarray(rgb, "RGB").resize((rgb.shape[1] * 6, rgb.shape[0] * 6), Image.NEAREST)
        bio = io.BytesIO()
        c.save(bio, "PNG")
        (OUT / f"r5-{who.lower()}.png").write_bytes(bio.getvalue())
        body.append(f'<figure><img src="{data_uri(bio.getvalue())}" alt="{who}, close"><figcaption>{who}, enlarged.'
                    '</figcaption></figure>')
    return body


def round_four():
    """Round 4, rejected: faces taken from the owner's family photos (photoface.py)."""
    if not photoface.have_photos():
        return []
    b = rgb_png(photoface.portraits())
    (OUT / "r4-portraits.png").write_bytes(b)
    return ['<details><summary>Rejected: round 4, portraits from your family photos</summary>',
            '<p>The faces come from your photos: Jesse from the older man\'s photo, drawn younger with dark hair and a trimmed beard, '
            'the brow and eyes deepened for the hard, faraway stare; Bob from the young man\'s, kept as he is. Each face is '
            'scaled down and set on the palette\'s skin colours with a fine dither, so it keeps the photo\'s light '
            'rather than being modelled by hand. Hats, hair, collars and coats are drawn: Jesse\'s creased black felt '
            'and wing collar, Bob\'s 1880 top hat and plain stand collar.</p>',
            f'<figure><img src="{data_uri(b)}" alt="Jesse and Bob, portraits from family photos"><figcaption>Jesse (left) '
            'and Bob (right), each in a tintype oval. Rejected: shrunk photos in an oval did not read as drawn faces.'
            '</figcaption></figure></details>']


def main_theme():
    """The main theme (AU-11): three sketches to hear on the phone."""
    body = ['<h2>Main theme: three sketches</h2>',
            '<p>One main theme runs through every piece in the game (AU-11). Each sketch is original, in the score\'s '
            'profile (AU-01): a music box, a lone fiddle, a low bass, a soft clock tick; slow and minor. Each states its '
            'theme and then varies it, the way a level would take it up. Made with the game\'s own synthesiser, so this '
            'is how it would sound in the game. Pick one, or say what to change.</p>']
    for key, name, note, samples in themes.render_all():
        b = sound.mp3(samples)
        (OUT / f"theme-{key}.mp3").write_bytes(b)
        uri = "data:audio/mpeg;base64," + base64.b64encode(b).decode()
        body.append(f'<div class="opt"><h3>Theme {key}: {name}</h3><p>{note}</p>'
                    f'<audio controls preload="none" src="{uri}" style="width:100%"></audio></div>')
    return body


def main():
    OUT.mkdir(exist_ok=True)
    lines = ["Blue Cut, Missouri.", "1881."]
    scene_map = stakeout()
    body = round_five() + round_four() + main_theme() + round_three()
    body.append("<details><summary>Round 2: the first redraw</summary>")
    body += round_two()
    body.append("</details>")
    body.append("<details><summary>Round 1: all the options</summary>")
    body.append("<h2>Fonts</h2>")
    for f in FONTS:
        b = png(specimen(f), PALETTES[0], scale=3)
        body.append(f'<div class="opt"><h3>Font {f["key"]}: {f["name"]}</h3><p>{f["note"]}</p>'
                    f'<img class="spec" src="{data_uri(b)}" alt="Font {f["key"]} specimen"></div>')
    for p in PALETTES:
        sw = "".join(f'<span class="sw" style="background:{c}"></span>' for c in swatches(p))
        body.append(f'<h2>Palette {p["key"]}: {p["name"]}</h2><p>{p["note"]}</p><div class="sws">{sw}</div>')
        b = png(scene_map, p, vig=p.get("vignette", False))
        (OUT / f"stakeout-{p['key']}.png").write_bytes(b)
        body.append(f'<figure><img src="{data_uri(b)}" alt="Stakeout sketch, palette {p["key"]}">'
                    f'<figcaption>{p["key"]}: the stakeout. Bob from behind, Frank far off in the trees, twigs on the ground.</figcaption></figure>')
        for f in FONTS:
            b = png(title_card(f, lines), p)
            (OUT / f"card-{p['key']}{f['key']}.png").write_bytes(b)
            body.append(f'<figure><img src="{data_uri(b)}" alt="Title card {p["key"]}{f["key"]}">'
                        f'<figcaption>{p["key"]}{f["key"]}: {p["name"]}, {f["name"]}</figcaption></figure>')
    body.append("</details>")
    html = (HERE / "page.html").read_text().replace("<!--BODY-->", "\n".join(body))
    (OUT / "index.html").write_text(html)
    print("wrote", OUT / "index.html", len(html) // 1024, "KB")


if __name__ == "__main__":
    main()
