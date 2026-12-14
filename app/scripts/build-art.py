"""Turns the kept art (specs/03-art-direction.md AR-26) into src/generated/art.ts for the game to draw.

Run: npm run art   (Python 3 with Pillow; the output is committed, so only an art change needs it)

- The stakeout scene (AR-28) in its own full colour (OQ-19), cut into three layers so Bob and Frank
  can each move a pixel: the ground with both figures taken out and the hole filled from the pixels
  around it, Bob's figure and Frank's figure. Drawn in that order at their offsets, the three give
  back the scene pixel for pixel.
- Bob's and Frank's portraits (AR-29) reduced to AR-19's colours with an ordered dither, since cards
  are drawn in those colours only (F03-R14).
- The stakeout's map from above (AR-30): the Retro Diffusion tiles in stakeout-map/ and small figures
  of Bob and Frank scaled down from their turnarounds, all put on the scene's own colours (OQ-19) so
  play matches the intro and outro. The ground is darkened and the twig lightened so a twig can be
  seen; the ground tiles are turned and flipped into eight looks; the broken twig is the whole one
  split in two; the edge is the rails tile far below a lit lip.
- The shoot-out scene behind the main menu (AR-32), widened (wide.png, the 320 x 180 scene.png at
  (96, 48) inside it, checked pixel for pixel), whole, in its own colours with every pixel made
  opaque; the train's steam cut from scene.png as its own layer (the grey and beige plume from the stack,
  and 2 px of sky round it), and the depot's flames and roof smoke cut from wide.png as two more, which
  the game ripples (AR-32).

Each image is stored as a palette (0xrrggbb numbers) and one palette index a pixel, base64, row by
row; index 255 is see-through.
"""
import base64
import colorsys
import random
from collections import deque
from pathlib import Path

from PIL import Image

APP = Path(__file__).resolve().parent.parent
ART = APP / "assets" / "art"
OUT = APP / "src" / "generated" / "art.ts"
CLEAR = 255

# AR-19 Cold Missouri
AR19 = ["#000000", "#004058", "#008888", "#787878", "#7c7c7c", "#bcbcbc", "#f8f8f8", "#503000", "#f0d0b0"]
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

# Where the figures stand in the scene: a box each to search, and points known to be on them.
FRANK_BOX = (138, 92, 178, 136)
FRANK_SEEDS = [(150, 120), (145, 125), (160, 100)]
BOB_BOX = (0, 12, 142, 180)
BOB_SEEDS = [(70, 150)]
BOB_FACE_BOX = (86, 68, 108, 93)  # his cheek and ear, turned toward Frank
BOB_LIFT = 2  # Bob moves up 2 px at most (AR-28), so his figure is drawn 2 rows longer at the bottom


def lum(c):
    return (c[0] * 3 + c[1] * 6 + c[2]) / 10


def flood(px, box, pred, seeds):
    x0, y0, x1, y1 = box
    m, q = set(), deque(seeds)
    while q:
        x, y = q.popleft()
        if (x, y) in m or not (x0 <= x < x1 and y0 <= y < y1) or not pred(px[x, y]):
            continue
        m.add((x, y))
        q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    return m


def grow(px, m, box, pred, times):
    x0, y0, x1, y1 = box
    for _ in range(times):
        add = set()
        for x, y in m:
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n not in m and x0 <= n[0] < x1 and y0 <= n[1] < y1 and pred(px[n]):
                    add.add(n)
        m |= add
    return m


def fill_holes(m, box, largest):
    """Adds every gap in m that does not reach the box's edge and has at most `largest` pixels."""
    x0, y0, x1, y1 = box
    seen, add = set(), set()
    for x in range(x0, x1):
        for y in range(y0, y1):
            if (x, y) in m or (x, y) in seen:
                continue
            comp, q, edge = [], deque([(x, y)]), False
            while q:
                p = q.popleft()
                if p in seen or p in m:
                    continue
                if not (x0 <= p[0] < x1 and y0 <= p[1] < y1):
                    edge = True
                    continue
                seen.add(p)
                comp.append(p)
                a, b = p
                q.extend([(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)])
            if not edge and len(comp) <= largest:
                add |= set(comp)
    return m | add


def frank_mask(px):
    pred = lambda c: lum(c) < 55 or (lum(c) < 125 and c[0] >= c[1] * 1.12)
    return fill_holes(flood(px, FRANK_BOX, pred, FRANK_SEEDS), FRANK_BOX, 25)


def bob_mask(px):
    coat = lambda c: lum(c) < 90 and abs(c[0] - c[2]) <= 14
    m = flood(px, BOB_BOX, coat, BOB_SEEDS)
    neutral = lambda c: lum(c) < 45 or (max(c) - min(c) < 14 and lum(c) < 135)
    m = grow(px, m, BOB_BOX, neutral, 2)
    skin = lambda c: (c[0] - c[2] > 35 and lum(c) > 70) or lum(c) < 45
    m = grow(px, m, BOB_FACE_BOX, skin, 12)
    return fill_holes(m, BOB_BOX, 10_000)


def fill_ground(img, mask):
    """Fills the masked pixels from outside in, each taking a neighbour's colour, so the hole is
    patched with the texture around it. Seeded, so the output never changes between runs."""
    rng = random.Random(1881)
    out = img.copy()
    px = out.load()
    w, h = img.size
    left = set(mask)
    while left:
        ring = []
        for x, y in sorted(left):
            known = [
                n
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                if 0 <= n[0] < w and 0 <= n[1] < h and n not in left
            ]
            if known:
                ring.append(((x, y), known))
        if not ring:
            raise SystemExit("ground fill stuck")
        for p, known in ring:
            px[p] = px[rng.choice(known)]
        left -= {p for p, _ in ring}
    return out


def layer(img, mask, extend_bottom=0):
    """The masked pixels of img, cropped to their box; rows past the image's bottom repeat its last row."""
    xs = [x for x, _ in mask]
    ys = [y for _, y in mask]
    x0, y0, x1, y1 = min(xs), min(ys), max(xs) + 1, max(ys) + 1
    px = img.load()
    rows = []
    for y in range(y0, y1 + extend_bottom):
        sy = min(y, img.size[1] - 1)
        rows.append([px[x, sy] if (x, sy) in mask else None for x in range(x0, x1)])
    return x0, y0, rows


# AR-32: where scene.png sits inside the widened menu scene, wide.png.
MENU_IN_WIDE = (96, 48)

# AR-32: where the train's steam is in the menu scene.
STEAM_BOX = (38, 62, 168, 117)  # the plume from the stack toward Jesse's coat
STEAM_FLOOR = 114  # the train's roofs start here: no steam at or below this row
STEAM_COAT = (150, 96)  # Jesse's coat: no steam right of x 150 below row 96
STEAM_MIN_PART = 30  # smaller specks of grey are not steam
STEAM_EDGE = 2  # px of sky round the steam, so its edge can move


def steam_area(img):
    """AR-32: the steam's pixels (grey or warm beige, neither dark nor the train) and a little sky round them."""
    px = img.load()

    def hls(c):
        return colorsys.rgb_to_hls(*[v / 255 for v in c])

    def is_steam(x, y):
        h, l, s = hls(px[x, y])
        warm = h < 0.14 or h > 0.97
        greyish = s < 0.12 or (warm and s < 0.42)
        return greyish and 0.20 < l < 0.97 and y < STEAM_FLOOR and not (x >= STEAM_COAT[0] and y >= STEAM_COAT[1])

    x0, y0, x1, y1 = STEAM_BOX
    found = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if is_steam(x, y)}
    steam, seen = set(), set()
    for p in sorted(found):
        if p in seen:
            continue
        part, todo = [], [p]
        seen.add(p)
        while todo:
            x, y = todo.pop()
            part.append((x, y))
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in found and n not in seen:
                    seen.add(n)
                    todo.append(n)
        if len(part) >= STEAM_MIN_PART:
            steam |= set(part)
    area = set(steam)
    for _ in range(STEAM_EDGE):
        grown = set()
        for x, y in area:
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n not in area and hls(px[n])[1] > 0.25 and n[1] < STEAM_FLOOR and not (n[0] >= STEAM_COAT[0] and n[1] >= STEAM_COAT[1]):
                    grown.add(n)
        area |= grown
    return area


# AR-32: the depot's fire and the smoke off its roof, in scene.png's coordinates (they are cut from
# wide.png, so the smoke reaches the rows above the scene and the housing round the screen).
DEPOT_ROOF = [(258, 108), (284, 84), (306, 96), (338, 104)]  # the roof's top edge, left to right
FIRE_BOX = (266, 50, 332, 108)
SMOKE_BOX = (276, -16, 360, 74)
LAYER_EDGE = 2  # px of sky grown round the fire and the smoke, so their edges can move


def roof_line(x):
    """AR-32: the y of the depot roof's top edge at x (flames are only above it)."""
    for (a, b), (c, d) in zip(DEPOT_ROOF, DEPOT_ROOF[1:]):
        if a <= x <= c:
            return b + (d - b) * (x - a) / (c - a)
    return DEPOT_ROOF[-1][1]


def grow_area(area, ok, steps):
    for _ in range(steps):
        grown = set()
        for x, y in area:
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n not in area and ok(*n):
                    grown.add(n)
        area = area | grown
    return area


def fire_and_smoke(wide):
    """AR-32: the flames above the depot's roof and the dark smoke above them, each with a little
    sky round it, as pixel sets in wide.png's coordinates."""
    px = wide.load()
    wx, wy = MENU_IN_WIDE

    def hls(x, y):
        return colorsys.rgb_to_hls(*[v / 255 for v in px[x + wx, y + wy]])

    def is_fire(x, y):
        h, l, s = hls(x, y)
        return (h < 0.15 or h > 0.96) and s > 0.45 and l > 0.28 and y < roof_line(x)

    def is_smoke(x, y):
        h, l, s = hls(x, y)
        return s < 0.30 and 0.08 < l < 0.42

    x0, y0, x1, y1 = FIRE_BOX
    fire = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if is_fire(x, y)}
    fire = grow_area(fire, lambda x, y: x0 <= x < x1 and y0 <= y < y1 and y < roof_line(x) and not is_smoke(x, y), LAYER_EDGE)
    x0, y0, x1, y1 = SMOKE_BOX
    smoke = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if is_smoke(x, y) and (x, y) not in fire}
    smoke = grow_area(smoke, lambda x, y: x0 <= x < x1 and y0 <= y < y1 and (x, y) not in fire and 0.2 < hls(x, y)[1] < 0.6, LAYER_EDGE)
    return ({(x + wx, y + wy) for x, y in fire}, {(x + wx, y + wy) for x, y in smoke})


def in_scene(x0, y0, rows):
    """A layer cut from wide.png, placed in scene.png's coordinates."""
    return x0 - MENU_IN_WIDE[0], y0 - MENU_IN_WIDE[1], rows


def whole(img):
    px = img.load()
    return 0, 0, [[px[x, y] for x in range(img.size[0])] for y in range(img.size[1])]


def mix_plan(pal, c):
    """The two AR-19 colours and the share of the second whose mix comes nearest to c (pattern dither)."""
    best = None
    for a in pal:
        for b in pal:
            for k in range(17):
                t = k / 16
                m = [a[i] + (b[i] - a[i]) * t for i in range(3)]
                # light counted more than hue; a penalty keeps far-apart pairs from mixing into noise
                err = sum(w * (m[i] - c[i]) ** 2 for i, w in enumerate((3, 6, 1))) + 0.15 * t * (1 - t) * sum(
                    (a[i] - b[i]) ** 2 for i in range(3)
                )
                if best is None or err < best[0]:
                    best = (err, a, b, t)
    return best[1:]


def to_ar19(img):
    """Pattern dither onto AR-19: each colour becomes the nearest mix of two AR-19 colours, laid out by
    the 4x4 Bayer matrix, so a face keeps its warmth and light instead of rounding to grey."""
    pal = [tuple(int(c[i : i + 2], 16) for i in (1, 3, 5)) for c in AR19]
    px = img.convert("RGB").load()
    w, h = img.size
    plans = {}
    rows = []
    for y in range(h):
        row = []
        for x in range(w):
            c = px[x, y]
            if c not in plans:
                plans[c] = mix_plan(pal, c)
            a, b, t = plans[c]
            row.append(b if t > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 else a)
        rows.append(row)
    return 0, 0, rows


def encode(name, comment, left, top, rows):
    palette, index, data = [], {}, bytearray()
    for row in rows:
        for c in row:
            if c is None:
                data.append(CLEAR)
                continue
            c = tuple(c[:3])
            if c not in index:
                if len(palette) == CLEAR:
                    raise SystemExit(f"{name}: more than {CLEAR} colours")
                index[c] = len(palette)
                palette.append(c)
            data.append(index[c])
    pal = ", ".join("0x%02x%02x%02x" % c for c in palette)
    b64 = base64.b64encode(bytes(data)).decode()
    chunks = [b64[i : i + 96] for i in range(0, len(b64), 96)]
    # an array joined, not a chain of +, which is too deep for prettier on a large image
    body = "    [\n" + "\n".join(f"      '{c}'," for c in chunks) + "\n    ].join('')"
    return (
        f"// {comment}\n"
        f"export const {name}: ImageData = {{\n"
        f"  left: {left},\n  top: {top},\n  width: {len(rows[0])},\n  height: {len(rows)},\n"
        f"  palette: [{pal}],\n"
        f"  pixels:\n{body},\n}}\n"
    )


# --- AR-30: the stakeout's map from above -------------------------------------------------------

MAP = ART / "stakeout-map"
SCENE_COLOURS = 48  # the scene's palette the map is put on (OQ-19)
GROUND_LIGHT = 0.72  # the ground darkened, so the twigs show
FIELD_W, FIELD_H = 400, 180  # the ground field: wide enough for a screen wider than 16:9
FIELD_LEFT = (FIELD_W - 320) // 2  # the field's x at the screen's left edge
FIELD_SEED = 30
MOSS = (88, 96, 46)  # the scene's moss green, mixed a little into some patches of ground
BOB_OUTLINE = (255, 246, 210)  # light cream round Bob, so the player always finds him
FRANK_OUTLINE = (176, 158, 118)  # a dimmer tan round Frank
SHADOW = (20, 18, 14)  # a twig's shadow
TWIG_LIGHT = 1.35  # and the twig lightened
EDGE_LIGHT = 0.55  # the rails far below in the cut's shadow
TREE_LIGHT = 0.7  # the trees a little darker than made, as in the scene's shade
BUSH_LIGHT = 0.8  # the bush, made bright green, recoloured by its light to the scene's olive
OLIVE = (1.0, 0.95, 0.5)
FIGURE_SCALE = 3  # turnaround cells are 96 px; the figures on the map are a third of that
ALPHA_CUT = 110  # a scaled pixel is solid when its alpha is at least this


def scene_palette(scene):
    q = scene.quantize(colors=SCENE_COLOURS, method=Image.Quantize.MEDIANCUT)
    flat = q.getpalette()[: SCENE_COLOURS * 3]
    return [tuple(flat[i : i + 3]) for i in range(0, len(flat), 3)]


def nearest(pal, c, cache):
    if c not in cache:
        cache[c] = min(pal, key=lambda p: sum(w * (p[i] - c[i]) ** 2 for i, w in enumerate((3, 6, 1))))
    return cache[c]


def on_scene(img, pal, light=1.0):
    """img (RGBA) lit by `light` and put on the scene's colours; rows of colours, None see-through."""
    px = img.convert("RGBA").load()
    w, h = img.size
    cache = {}
    rows = []
    for y in range(h):
        row = []
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 128:
                row.append(None)
                continue
            c = tuple(min(255, round(v * light)) for v in (r, g, b))
            row.append(nearest(pal, c, cache))
        rows.append(row)
    return rows


def olive(img, light):
    """img recoloured by its own light to the olive of the scene's leaves."""
    img = img.convert("RGBA")
    px = img.load()
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            r, g, b, a = px[x, y]
            lit = lum((r, g, b)) * light
            px[x, y] = tuple(min(255, round(lit * f)) for f in OLIVE) + (a,)
    return img


def ground_looks(pal):
    """Eight looks of the ground: each kept tile as it is, turned half way, and flipped each way."""
    looks = []
    for name in ("ground-1.png", "ground-2.png"):
        tile = Image.open(MAP / name).convert("RGBA")
        for t in (None, Image.Transpose.ROTATE_180, Image.Transpose.FLIP_LEFT_RIGHT, Image.Transpose.FLIP_TOP_BOTTOM):
            looks.append(on_scene(tile if t is None else tile.transpose(t), pal, GROUND_LIGHT))
    return looks


def smooth_noise(rnd, w, h, step):
    """Values 0..1 on a coarse grid every `step` px, blended between, so they change slowly."""
    gw, gh = w // step + 2, h // step + 2
    grid = [[rnd.random() for _ in range(gw)] for _ in range(gh)]

    def at(x, y):
        fx, fy = x / step, y / step
        i, j = int(fx), int(fy)
        tx, ty = fx - i, fy - j
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        top = grid[j][i] * (1 - tx) + grid[j][i + 1] * tx
        bottom = grid[j + 1][i] * (1 - tx) + grid[j + 1][i + 1] * tx
        return top * (1 - ty) + bottom * ty

    return at


def ground_field(pal):
    """AR-30: one continuous field of ground with no squares in it: round patches of the two ground
    tiles, turned and flipped, laid over each other at random places, then lit unevenly in broad
    patches, some a little mossy, darkened and put on the scene's colours."""
    rnd = random.Random(FIELD_SEED)
    T = Image.Transpose
    sources = []
    for name in ("ground-1.png", "ground-2.png"):
        tile = Image.open(MAP / name).convert("RGB")
        for t in (None, T.ROTATE_90, T.ROTATE_180, T.ROTATE_270, T.FLIP_LEFT_RIGHT, T.FLIP_TOP_BOTTOM):
            turned = tile if t is None else tile.transpose(t)
            big = Image.new("RGB", (48, 48))
            for i in range(3):
                for j in range(3):
                    big.paste(turned, (i * 16, j * 16))
            sources.append(big)
    field = Image.new("RGB", (FIELD_W, FIELD_H))
    for y in range(-7, FIELD_H, 48):
        for x in range(-11, FIELD_W, 48):
            field.paste(sources[0], (x, y))
    for _ in range(FIELD_W * FIELD_H // 50):
        r = rnd.uniform(4.5, 9.5)
        size = int(2 * r) + 2
        mask = Image.new("L", (size, size))
        mp = mask.load()
        for y in range(size):
            for x in range(size):
                d = ((x + 0.5 - size / 2) ** 2 + (y + 0.5 - size / 2) ** 2) ** 0.5 / r
                mp[x, y] = 255 if d + rnd.uniform(-0.2, 0.2) < 1 else 0
        ox, oy = rnd.randrange(16), rnd.randrange(16)
        patch = rnd.choice(sources).crop((ox, oy, ox + size, oy + size))
        field.paste(patch, (rnd.randrange(-size, FIELD_W), rnd.randrange(-size, FIELD_H)), mask)
    light = smooth_noise(rnd, FIELD_W, FIELD_H, 28)
    detail = smooth_noise(rnd, FIELD_W, FIELD_H, 9)
    moss = smooth_noise(rnd, FIELD_W, FIELD_H, 36)
    px = field.load()
    for y in range(FIELD_H):
        for x in range(FIELD_W):
            lit = GROUND_LIGHT * (0.78 + 0.34 * light(x, y) + 0.12 * (detail(x, y) - 0.5))
            m = max(0.0, moss(x, y) - 0.6) * 0.9
            c = px[x, y]
            px[x, y] = tuple(min(255, round((c[i] * (1 - m) + MOSS[i] * m) * lit)) for i in range(3))
    return on_scene(field, pal)


def outlined(rows, colour):
    """rows with a 1 px outline of `colour` round the figure, so it stands out from the ground."""
    h, w = len(rows), len(rows[0])
    solid = lambda x, y: 0 <= x < w and 0 <= y < h and rows[y][x] is not None
    out = [[None] * (w + 2) for _ in range(h + 2)]
    for y in range(-1, h + 1):
        for x in range(-1, w + 1):
            if solid(x, y):
                out[y + 1][x + 1] = rows[y][x]
            elif any(solid(x + dx, y + dy) for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1))):
                out[y + 1][x + 1] = colour
    return out


def twig_shades(pal):
    """AR-30: the colours a twig is drawn in: its shadow, then the twig tile's darkest, middle and
    lightest colour once lit and put on the scene."""
    colours = sorted({c for row in on_scene(Image.open(MAP / "twig.png"), pal, TWIG_LIGHT) for c in row if c}, key=lum)
    shades = [nearest(pal, SHADOW, {}), colours[0], colours[len(colours) // 2], colours[-1]]
    return (
        "// AR-30: a twig's shadow, and its darkest, middle and lightest colour, as 0xrrggbb\n"
        f"export const MAP_TWIG_SHADES: readonly number[] = [{', '.join('0x%02x%02x%02x' % c for c in shades)}]\n"
    )


def edge_tile(pal, ground):
    """The edge of the cut: the rails far below in shadow, then the cut's dark face and the lit lip
    of the ground at the bottom of the square."""
    rows = on_scene(Image.open(MAP / "rails.png"), pal, EDGE_LIGHT)
    dark = nearest(pal, (12, 13, 11), {})
    for y in (11, 12):
        rows[y] = [dark] * 16
    rows[13] = [dark if (x * 7) % 5 else c for x, c in enumerate(ground[0])]
    lip = Image.new("RGBA", (16, 2))
    lip.putdata([tuple(min(255, round(v * 1.3)) for v in c) + (255,) for c in ground[1] + ground[2]])
    rows[14], rows[15] = on_scene(lip, pal)
    return rows


def figure(img, box=None):
    """A figure from a turnaround cell scaled down by FIGURE_SCALE with hard edges, cropped to itself."""
    img = img.convert("RGBA")
    if box:
        img = img.crop(box)
    w, h = img.size
    small = img.resize((round(w / FIGURE_SCALE), round(h / FIGURE_SCALE)), Image.Resampling.BOX)
    px = small.load()
    for y in range(small.size[1]):
        for x in range(small.size[0]):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255 if a >= ALPHA_CUT else 0)
    return small.crop(small.getbbox())


def cell(sheet, col, row):
    return (col * 96, row * 96, col * 96 + 96, row * 96 + 96)


def crouched(img):
    """Frank crouched, from behind: his back view with the legs folded away (head and coat, then feet)."""
    w, h = img.size
    top, feet = 12, 3
    out = Image.new("RGBA", (w, top + feet))
    out.paste(img.crop((0, 0, w, top)), (0, 0))
    out.paste(img.crop((0, h - feet, w, h)), (0, top))
    return out


def map_parts(scene):
    pal = scene_palette(scene)
    ground = ground_looks(pal)
    bob_line, frank_line = nearest(pal, BOB_OUTLINE, {}), nearest(pal, FRANK_OUTLINE, {})
    bob_sheet = Image.open(ART / "ch-01-bob" / "turnaround-sheet.png")
    frank_sheet = Image.open(ART / "ch-03-frank" / "turnaround-sheet.png")
    bob = {
        "DOWN": figure(Image.open(ART / "ch-01-bob" / "full-front.png")),
        "UP": figure(bob_sheet, cell(bob_sheet, 1, 2)),
        "RIGHT": figure(bob_sheet, cell(bob_sheet, 0, 1)),
        "LEFT": figure(bob_sheet, cell(bob_sheet, 2, 1)),
    }
    frank = crouched(figure(frank_sheet, cell(frank_sheet, 1, 2)))
    parts = [
        encode("MAP_FIELD", "AR-30: the ground, one field; its x 40 is the screen's left edge", -FIELD_LEFT, 0, ground_field(pal)),
        twig_shades(pal),
        encode("MAP_EDGE", "AR-30: the edge of the cut, the rails far below", 0, 0, edge_tile(pal, ground[0])),
        encode("MAP_ROCK", "AR-30: a rock", 0, 0, on_scene(Image.open(MAP / "rock.png"), pal)),
        encode("MAP_BUSH", "AR-30: a bush", 0, 0, on_scene(olive(Image.open(MAP / "bush.png"), BUSH_LIGHT), pal)),
        encode("MAP_TREE", "AR-30: a tree, two squares tall, its foot in the bottom square", 0, 0, on_scene(Image.open(MAP / "tree.png"), pal, TREE_LIGHT)),
    ]
    for facing, img in bob.items():
        parts.append(encode(f"MAP_BOB_{facing}", f"AR-30: Bob on the map, facing {facing.lower()}", 0, 0, outlined(on_scene(img, pal), bob_line)))
    parts.append(encode("MAP_FRANK", "AR-30: Frank on the map, crouched, his back to us", 0, 0, outlined(on_scene(frank, pal), frank_line)))
    return parts


def main():
    scene = Image.open(ART / "stakeout" / "scene.png").convert("RGB")
    spx = scene.load()
    frank = frank_mask(spx)
    bob = bob_mask(spx)
    ground = fill_ground(scene, frank | bob)
    parts = [
        "// Generated by app/scripts/build-art.py from the PNGs in app/assets/art/. Do not edit.",
        "// An image: a palette of 0xrrggbb colours and one index a pixel, base64, row by row; 255 is see-through.",
        "// left and top place it in the scene it was cut from.",
        "",
        "export interface ImageData {",
        "  readonly left: number",
        "  readonly top: number",
        "  readonly width: number",
        "  readonly height: number",
        "  readonly palette: readonly number[]",
        "  readonly pixels: string",
        "}",
        "",
        encode("STAKEOUT_GROUND", "AR-28: the stakeout scene with Bob and Frank taken out", *whole(ground)),
        encode("STAKEOUT_BOB", "AR-28: Bob's figure, 2 rows longer at the bottom", *layer(scene, bob, BOB_LIFT)),
        encode("STAKEOUT_FRANK", "AR-28: Frank's figure", *layer(scene, frank)),
        encode("PORTRAIT_BOB", "AR-29: Bob's portrait on AR-19", *to_ar19(Image.open(ART / "ch-01-bob" / "portrait.png"))),
        encode("PORTRAIT_FRANK", "AR-29: Frank's portrait on AR-19", *to_ar19(Image.open(ART / "ch-03-frank" / "portrait.png"))),
    ]
    menu = Image.open(ART / "menu" / "scene.png").convert("RGB")
    wide = Image.open(ART / "menu" / "wide.png").convert("RGB")
    wx, wy = MENU_IN_WIDE
    if wide.crop((wx, wy, wx + menu.size[0], wy + menu.size[1])).tobytes() != menu.tobytes():
        raise SystemExit("menu/wide.png does not hold menu/scene.png at MENU_IN_WIDE")
    _, _, wide_rows = whole(wide)
    parts += [
        encode("MENU_SCENE", "AR-32: the shoot-out behind the main menu, widened; left and top place it round scene.png", -wx, -wy, wide_rows),
        encode("MENU_STEAM", "AR-32: the train's steam in the menu scene, with 2 px of sky round it", *layer(menu, steam_area(menu))),
    ]
    fire, smoke = fire_and_smoke(wide)
    parts += [
        encode("MENU_FIRE", "AR-32: the flames above the depot's roof, with 2 px of sky round them", *in_scene(*layer(wide, fire))),
        encode("MENU_SMOKE", "AR-32: the dark smoke off the depot's roof, with 2 px of sky round it", *in_scene(*layer(wide, smoke))),
    ]
    parts += map_parts(scene)
    OUT.write_text("\n".join(parts))
    print(f"wrote {OUT.relative_to(APP)}")


if __name__ == "__main__":
    main()
