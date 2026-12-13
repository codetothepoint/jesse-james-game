"""Turns the kept art (specs/03-art-direction.md AR-26) into src/generated/art.ts for the game to draw.

Run: npm run art   (Python 3 with Pillow; the output is committed, so only an art change needs it)

- The stakeout scene (AR-28) in its own full colour (OQ-19), cut into three layers so Bob and Frank
  can each move a pixel: the ground with both figures taken out and the hole filled from the pixels
  around it, Bob's figure and Frank's figure. Drawn in that order at their offsets, the three give
  back the scene pixel for pixel.
- Bob's and Frank's portraits (AR-29) reduced to AR-19's colours with an ordered dither, since cards
  are drawn in those colours only (F03-R14).

Each image is stored as a palette (0xrrggbb numbers) and one palette index a pixel, base64, row by
row; index 255 is see-through.
"""
import base64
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
    body = "\n".join(f"    '{c}' +" for c in chunks)[: -len(" +")]
    return (
        f"// {comment}\n"
        f"export const {name}: ImageData = {{\n"
        f"  left: {left},\n  top: {top},\n  width: {len(rows[0])},\n  height: {len(rows)},\n"
        f"  palette: [{pal}],\n"
        f"  pixels:\n{body},\n}}\n"
    )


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
    OUT.write_text("\n".join(parts))
    print(f"wrote {OUT.relative_to(APP)}")


if __name__ == "__main__":
    main()
