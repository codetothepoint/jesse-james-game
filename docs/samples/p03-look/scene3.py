"""Round 3 of the P03 look samples: the stakeout and the two portraits, drawn for a realistic look.

What changed from round 2 (scene.py), from the owner's notes of 2026-12-06:
- Forms are modelled, not outlined: each figure, garment and face is a small height field, lit by one
  key light and the sky, then set on palette 2's ramps with the restrained dither (AR-19, AR-22).
- Everything is drawn three times finer than the screen and averaged down, so edges and shading
  read like a photograph reduced to pixels rather than like a cartoon.
- The stakeout is a dense wood: trunks at every depth, a closed canopy, thick brush. Frank kneels at
  the lip of the cut, mostly hidden, backlit by the gap; Bob is in the foreground, from behind.
- Hats and clothes follow the period references in specs/03-art-direction.md (AR-23).

Nothing here is in the game.
"""
import numpy as np

import scene
from scene import H, W, M, Canvas

S = 3  # drawn S times finer than the screen
HS, WS = H * S, W * S
YS, XS = np.mgrid[0:HS, 0:WS].astype(float)
YS, XS = (YS + 0.5) / S, (XS + 0.5) / S  # screen-pixel coordinates of every fine sample


def noise(rng, cell, octaves=3, stretch=(1, 1)):
    """Smooth value noise in 0..1 at the fine resolution; cell is in screen pixels."""
    return scene.noise(rng, (HS, WS), max(1, int(cell * S)), octaves, stretch)


def blur(a, r):
    """Box-blur r fine samples each way, twice (close enough to a gaussian)."""
    for _ in range(2):
        for ax in (0, 1):
            out = np.zeros_like(a)
            for k in range(-r, r + 1):
                out += np.roll(a, k, ax)
            a = out / (2 * r + 1)
    return a


def lit(h, light, amb=0.15):
    """Lambert shading of a height field h (in screen pixels) by a light direction (x right, y down, z to viewer)."""
    gy, gx = np.gradient(h, 1 / S)
    n = np.stack([-gx, -gy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=0)
    lx, ly, lz = np.array(light) / np.linalg.norm(light)
    return amb + (1 - amb) * np.clip(n[0] * lx + n[1] * ly + n[2] * lz, 0, 1)


class Fine:
    """A fine canvas: a value and a material per sample, averaged down to a scene.Canvas."""

    def __init__(self):
        self.val = np.zeros((HS, WS))
        self.mat = np.zeros((HS, WS), int)
        self.fix = {}

    def put(self, mask, mat, val):
        self.mat[mask] = M[mat]
        self.val[mask] = val[mask] if np.ndim(val) else val

    def canvas(self):
        cv = Canvas()
        mat = self.mat.reshape(H, S, W, S)
        val = self.val.reshape(H, S, W, S)
        centre = mat[:, S // 2, :, S // 2]
        same = mat == centre[:, None, :, None]
        cv.mat = centre
        cv.val = (val * same).sum((1, 3)) / same.sum((1, 3))
        for (y, x), c in self.fix.items():
            if 0 <= x < W and 0 <= y < H:
                cv.fixed[y, x] = c
        return cv


def ellipse(cx, cy, rx, ry):
    return ((XS - cx) / rx) ** 2 + ((YS - cy) / ry) ** 2


def dome(cx, cy, rx, ry, height):
    """Height of an ellipsoid cap, 0 outside."""
    return height * np.sqrt(np.clip(1 - ellipse(cx, cy, rx, ry), 0, 1))


def bump(cx, cy, rx, ry, amp):
    return amp * np.exp(-ellipse(cx, cy, rx, ry))


# ------------------------------------------------------------------------------------------ the wood


def stakeout(seed=1881):
    """Bob, from behind, watches Frank kneel at the lip of the Blue Cut in a dense wood (F06)."""
    rng = np.random.default_rng(seed)
    f = Fine()
    gap_x, gap_w = 128, 92  # the opening in the trees that looks out over the cut
    lip = 116  # the near edge of the cut, where Frank kneels

    # 1. overcast sky, seen through the canopy and in the gap: brightest low in the gap
    cl = noise(rng, 30, 4, stretch=(0.5, 2.0))
    glow = np.exp(-(((XS - gap_x) / 110) ** 2 + ((YS - 70) / 70) ** 2))
    f.put(np.ones((HS, WS), bool), "sky", 0.44 + 0.1 * glow + 0.08 * (cl - 0.5) - 0.12 * ((40 - YS) / 40).clip(0, 1))

    # 2. the far side of the cut: a fogged tree line, then the bank falling to the track
    ridge = 58 + 6 * noise(rng, 20, 3)[0] - 4 * noise(rng, 3, 2)[0]
    ftex = noise(rng, 1.5, 2)
    f.put(YS > ridge[None, :], "fogfar", 0.62 + 0.25 * (ftex - 0.5) - 0.12 * ((YS - ridge) / 8).clip(0, 1))
    bank_top = 70 + 4 * noise(rng, 16, 3)[0]
    streak = noise(rng, 2, 3, stretch=(4, 0.4))
    bank = YS > bank_top[None, :]
    gully = noise(rng, 5, 2, stretch=(3, 0.5))
    f.put(bank, "fog", 0.8 - 0.42 * ((YS - bank_top) / 34) + 0.28 * (streak - 0.5) - 0.18 * (gully < 0.4))
    f.put(bank & (YS < bank_top + 1.2), "fogfar", 0.75)  # the far lip of the cut against the trees
    # the floor of the cut: ballast and two rails catching the sky
    floor = YS > 104 + 0.02 * (XS - gap_x)
    f.put(floor, "fog", 0.3 + 0.15 * (noise(rng, 0.7, 1) - 0.5))
    ties = floor & (np.abs(YS - 107.8 - 0.045 * (XS - gap_x)) < 1.4) & ((np.floor(XS) % 3) == 0)
    f.put(ties, "fog", 0.1)
    for k, off in enumerate((0, 3.2)):
        rail = np.abs(YS - (106.2 + off + 0.035 * (XS - gap_x) * (1 + 0.4 * k))) < 0.45
        f.put(rail & floor, "rail", 0.75 - 0.2 * k)

    # 3. trunks, far to near: fogged and thin far off, dark, broad and barked near by
    bark = noise(rng, 0.8, 2, stretch=(7, 0.5))
    def trunk(x, top, base, width, fog, lean=0.0):
        t = ((YS - top) / (base - top)).clip(0, 1)
        cx = x + lean * (1 - t) * (base - top) * 0.1 + 0.7 * np.sin(YS / 11 + x)
        hw = width / 2 * (0.75 + 0.25 * t) + width * 0.5 * np.clip((t - 0.92) / 0.08, 0, 1) ** 2
        u = (XS - cx) / hw
        m = (np.abs(u) < 1) & (YS >= top) & (YS <= base)
        h = np.sqrt(np.clip(1 - u * u, 0, 1)) * hw + 0.35 * width * (bark - 0.5)
        v = lit(h, (-0.8, -0.2, 0.5) if x > gap_x else (0.8, -0.2, 0.5), 0.1) * 0.75
        v += 0.12 * (bark > 0.62)  # lichen and ridges catching light
        f.put(m, "bark", fog + (1 - fog) * v)
        return m

    rows = [  # (count, top, base, width range, fog)
        (26, -10, 100, (1.2, 2.5), 0.5),
        (16, -10, 108, (2.5, 4.5), 0.3),
        (10, -10, 122, (4.5, 7.0), 0.12),
    ]
    for count, top, base, (w0, w1), fog in rows:
        for x in rng.uniform(-10, W + 10, count):
            if abs(x - gap_x) < gap_w / 2 * (1.25 - fog):
                continue  # keep the gap open, wider for the near rows
            trunk(x, top, base + rng.uniform(-3, 3), rng.uniform(w0, w1), fog, rng.uniform(-1, 1))
            # thin branches reaching for the light, on the far rows only
            for _ in range(0):
                y0 = rng.uniform(5, 60)
                ang = rng.uniform(0.3, 1.1) * (1 if x < gap_x else -1)
                ln = rng.uniform(8, 26)
                for s in np.linspace(0, 1, 30):
                    bx, by = x + np.sin(ang) * ln * s, y0 - np.cos(ang) * ln * s * 0.6
                    m = ((XS - bx) ** 2 + (YS - by) ** 2) < (0.5 + (1 - s) * 0.4) ** 2
                    f.put(m, "bark", fog + (1 - fog) * 0.3)

    # 4. the canopy: heavy masses of late-season leaves, thinning toward the gap
    leaf = noise(rng, 1.2, 3)
    big = noise(rng, 14, 3)
    reach = np.exp(-((XS - gap_x) / 75) ** 2) * 34
    holes = noise(rng, 3, 2)
    canopy = (YS < 46 - reach + 22 * (big - 0.5)) & ((holes > 0.4) | (YS < 30 - reach))
    hl = (big - 0.5) * 30 + 4 * leaf
    f.put(canopy, "foliage", 0.1 + 0.55 * (lit(hl, (0, -1, 0.4), 0.1) - 0.4) + 0.22 * (leaf - 0.5))

    # 5. the brush: dense undergrowth from the lip toward the viewer, near clumps darker and larger
    def brush(cx, cy, rx, ry, fog, rng):
        """A bush: a mound of leaf clusters, lit from the gap and the sky, dark where it meets the ground."""
        lf = noise(rng, 1.1 + rx / 30, 2)
        cl = noise(rng, 0.5 + rx / 25, 1)
        edge = ellipse(cx, cy, rx, ry) + 0.5 * (lf - 0.5)
        m = (edge < 1) & (YS < cy + ry * 0.45)
        h = dome(cx, cy, rx, ry, ry * 1.2) + 2.5 * cl + 1.5 * lf
        v = lit(h, (gap_x - cx, -70, 30), 0.0)
        ao = ((cy + ry * 0.45 - YS) / (ry * 0.9)).clip(0, 1) ** 0.7  # dark where it meets the ground
        v = 0.06 + 0.9 * v * ao * (0.55 + 0.45 * (cl > 0.45)) + 0.06 * (lf - 0.5)
        f.put(m, "foliage", fog + (1 - fog) * v)

    # the forest floor under it all: dark litter, never seen bare between the bushes
    f.put(YS > lip - 4 + 3 * noise(rng, 6, 2), "foliage", 0.06 + 0.12 * noise(rng, 1, 2))
    for _ in range(40):  # the lip of the cut, either side of Frank
        x = rng.uniform(-10, W + 10)
        brush(x, lip + rng.uniform(-2, 3), rng.uniform(7, 15), rng.uniform(4, 8), 0.2, rng)

    frank(f, rng, 100, lip + 3)
    for x, rx in [(88, 11), (101, 9), (113, 10)]:  # the brush he kneels in, hiding him to the waist
        brush(x, lip + 6, rx, 9, 0.12, rng)

    for y in np.linspace(lip + 4, 165, 9):  # the thicket between Bob and the lip, row by row
        d = (y - lip) / 50
        for x in np.arange(-10, W + 20, 22 * (0.7 + d)) + rng.uniform(-8, 8):
            brush(x + rng.uniform(-6, 6), y + rng.uniform(-3, 3), rng.uniform(11, 20) * (0.7 + d),
                  rng.uniform(6, 11) * (0.7 + d), 0.0, rng)
    for x, y, rx, ry in [(10, 175, 46, 30), (120, 186, 60, 28), (200, 190, 40, 22)]:  # the nearest leaves
        brush(x, y, rx, ry, 0.0, rng)

    # near trunks framing the view, dark against the brush
    trunk(-6, -10, 190, 26, 0.0, 0.2)
    trunk(36, -10, 170, 9, 0.0, -0.4)
    trunk(196, -10, 150, 8, 0.0, 0.3)
    trunk(312, -10, 190, 20, 0.0, -0.2)

    bob(f, rng, 250)
    return f.canvas()


def rot_ellipse(cx, cy, rx, ry, ang):
    c, sn = np.cos(ang), np.sin(ang)
    dx, dy = XS - cx, YS - cy
    return ((dx * c + dy * sn) / rx) ** 2 + ((-dx * sn + dy * c) / ry) ** 2


def edge_toward(sil, dx, dy):
    """Samples of sil whose neighbour one screen pixel toward (dx, dy) lies outside: where rim light falls."""
    return sil & ~np.roll(np.roll(sil, -dy * S, 0), -dx * S, 1)


# Frank James, kneeling, seen from behind: drawn by hand, pixel by pixel, because at this distance a
# clean silhouette against the light out of the cut matters more than modelling. 23 x 28.
# K black, D slate (the sky on his top surfaces), B and S the light catching his cheek and ear.
FRANK = [
    ".........KKKK..........",
    "........KKDKKK.........",
    ".......KKKDKKKK........",
    ".......KKKKKKKKK.......",
    "...DDKKKKKKKKKKKKKDD...",
    ".....KKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKBK.....",
    "........KKKKKKKKSB.....",
    "........KKKKKKKKBK.....",
    ".......DKKKKKKKKKKD....",
    ".....DDKKKKKKKKKKKKDD..",
    "...DDKKKKKKKKKKKKKKKKD.",
    "..DKKKKKKKKKKKKKKKKKKKD",
    "..KKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKDKKKKKKKKKKK",
    ".KKKKKKKKKKDKKKKKKKKKKK",
    ".KKKKKKKKKKDKKKKKKKDKKK",
    ".KKKKKKKKKKDKKKKKKKKDKK",
    "KKKKKKKKKKKKDKKKKKKKKKK",
    "KKKKKKKKKKKKDKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
]
SPRITE_MATS = {"K": ("wool", 0.0), "D": ("wool", 0.5), "G": ("glint", 0.4), "B": ("skinr", 0.3),
               "S": ("skinr", 0.55)}


def frank(f, rng, cx, g):
    """Frank James kneeling at the lip, seen from behind, looking out over the cut (AR-23).

    Soft felt hat with a pinched crown and a wide brim, a long dark coat with the collar up. The
    brush drawn after him hides him from the waist down.
    """
    x0, y0 = int(cx) - 11, int(g) - len(FRANK)
    for j, row in enumerate(FRANK):
        for i, ch in enumerate(row):
            if ch in SPRITE_MATS:
                mat, v = SPRITE_MATS[ch]
                ys, xs = (y0 + j) * S, (x0 + i) * S
                f.mat[ys:ys + S, xs:xs + S] = M[mat]
                f.val[ys:ys + S, xs:xs + S] = v


def bob(f, rng, cx):
    """Bob Ford from behind, the back of his head toward Frank (F06, AR-23).

    A ragged silk plush top hat of about 1880: a crown about 1.1 times the width of his head, a little
    wider at the top, flat-topped, with a grosgrain band, and a brim rolled up at the sides. A black
    wool coat a size too big, the shirt's stand collar above it, thick hair to the collar.
    Backlit by the gap, beyond him on the left: dark, rim-lit on the left and top edges, a little
    fill from the overcast sky above.
    """
    sky = (0.0, -1.0, 0.35)
    wool = noise(rng, 1.0, 2)
    plush = noise(rng, 0.6, 2, stretch=(5, 0.4))
    worn = noise(rng, 3, 2)
    hairn = noise(rng, 0.45, 2, stretch=(6, 0.5))
    sil = np.zeros((HS, WS), bool)

    # coat: broad, sloping shoulders in a coat cut too big, folds dragging across the back
    dx = XS - cx
    sh = 148 + 13 * np.clip(np.abs(dx) / 36, 0, 1) ** 1.7
    coat = (YS > sh) & (np.abs(dx) < 37 + 0.3 * (YS - 160).clip(0, None))
    arm_crease = np.exp(-((np.abs(dx) - 27 - 0.15 * (YS - 160)) / 1.2) ** 2) * ((YS - 160) / 6).clip(0, 1)
    h = 1.6 * np.sin(dx / 6 + (YS - 160) / 9) * ((YS - 156) / 20).clip(0, 1) + 1.0 * (wool - 0.5)
    v = 0.2 + 0.3 * (lit(h, (-0.6, -0.8, 0.3), 0.0) - 0.6) - 0.15 * ((YS - 152) / 28).clip(0, 1)
    v += 0.12 * ((-dx - 10) / 25).clip(0, 1) - 0.12 * (dx / 30).clip(0, 1) - 0.25 * arm_crease
    f.put(coat, "wool", v)
    f.put(coat & (np.abs(dx - 1 - 0.03 * (YS - 160)) < 0.35) & (YS > 157), "wool", 0.02)  # centre back seam
    sil |= coat

    # neck
    neck = (np.abs(dx) < 9.2 - 0.04 * (YS - 124)) & (YS > 124) & (YS < 150)
    f.put(neck, "skinr", 0.3 - 0.16 * (dx > -1) - 0.14 * ((YS - 128) / 12).clip(0, 1))
    sil |= neck
    # the shirt's stand collar, then the coat collar rolled over it
    sc = (np.abs(dx) < 9.6) & (YS > 139.6 + 0.02 * dx ** 2) & (YS < 143.4 + 0.02 * dx ** 2)
    f.put(sc, "linen", 0.3 + 0.45 * ((-dx) / 18).clip(0, 1))
    cc = (np.abs(dx) < 22) & (YS > 142.6 + 0.026 * dx ** 2) & (YS < 150.5 + 0.014 * dx ** 2)
    f.put(cc, "wool", 0.3 - 0.18 * ((YS - 143 - 0.026 * dx ** 2) / 6).clip(0, 1) + 0.12 * (dx < -4))
    sil |= sc | cc

    # head and hair: the back of the head under the hat, thick hair over the ears' tops and down
    # toward the collar, uneven at the ends; the head narrows to the neck at the nape
    ends = 131 + 2.0 * np.sin(XS * 1.7) + 1.3 * np.sin(XS * 0.63 + 1)
    hw_head = 13.0 * np.sqrt(np.clip(1 - ((YS - 112) / 24).clip(0, None) ** 2, 0, 1))
    hair = (np.abs(dx) < hw_head) & (YS > 104) & (YS < ends)
    ears = [(ellipse(cx + sd * 12.4, 116.5, 1.9, 4.0) < 1) for sd in (-1, 1)]
    hh = dome(cx, 114, 13.5, 20, 10) + 1.6 * hairn
    hv = 0.04 + 0.2 * lit(hh, (-0.7, -0.6, 0.3), 0.0) ** 3 + 0.3 * (hairn - 0.5) - 0.08 * ((YS - 122) / 10).clip(0, 1)
    ragged = (np.abs(dx) > 7) & (hairn < 0.3) & (np.abs(dx) > hw_head - 2.5)
    f.put(hair & ~ears[0] & ~ears[1] & ~ragged, "hair", hv)
    hair &= ~ragged
    sil |= hair
    for sd, ear in zip((-1, 1), ears):  # light comes through the rims of the ears
        ex = cx + sd * 12.6
        f.put(ear, "skinr", 0.1 + (0.32 if sd < 0 else 0.08) * (np.abs(XS - ex) > 1.3))
        sil |= ear

    # the top hat, seen from just above and behind. Proportions from the ca. 1880 hat in the
    # references: about 7 in tall overall and 10.5 in across the brim, on a head about 6 in wide.
    brim_y, top_y = 106.0, 77.5
    rx, ry = 24.0, 3.3  # the brim, foreshortened
    hw_band, hw_top = 13.8, 15.0  # the crown's half-widths at the band and at the top: a slight bell
    persp = ry / rx

    # brim: rolled up hard at the sides, flatter front and back, bound at the edge
    ub = dx / rx
    curl = 6.0 * np.clip(np.abs(ub) - 0.5, 0, 1) ** 1.8 / 0.5 ** 1.8
    yb = YS + curl - brim_y
    brim = (ub ** 2 + (yb / ry) ** 2) < 1
    far_edge = brim & ((ub ** 2 + ((yb - 1.0) / ry) ** 2) > 1) & (yb < 0)
    bv = 0.24 - 0.08 * ub + 0.08 * (worn - 0.5) - 0.12 * (yb / ry)
    f.put(brim, "plush", bv)
    f.put(brim & (yb > ry * 0.3), "plush", 0.06)  # the near edge, rolled under, in shadow
    f.put(far_edge, "glint", np.where(ub < 0.2, 0.55, 0.3) - 0.2 * (worn < 0.33))  # the binding catches the sky
    sil |= brim

    # crown wall
    t = ((brim_y - YS) / (brim_y - top_y)).clip(0, 1)
    ccx = cx + 0.8 * t  # tipped back a little, the way he wears it
    hw = hw_band + (hw_top - hw_band) * t ** 1.8 - 0.45 * np.sin(np.pi * t)  # bell, with a slight waist
    u = (XS - ccx) / hw
    arc = np.sqrt(np.clip(1 - u * u, 0, 1))
    ryt = hw_top * persp
    crown = (np.abs(u) < 1) & (YS < brim_y + hw_band * persp * arc) & (YS > top_y + ryt * arc)
    dent = bump(cx - 8, 92, 2.6, 5.5, 1.0)  # a dent in the left side
    v = 0.3 - 0.17 * u - 0.08 * u ** 3 + 0.08 * (plush - 0.5) - 0.28 * dent
    sheen = np.exp(-((u + 0.5) / 0.13) ** 2) + 0.5 * np.exp(-((u - 0.12) / 0.07) ** 2)
    v += 0.3 * sheen * (worn > 0.38) * (0.7 + 0.3 * plush)  # where the nap still lies flat, a sheen
    v -= 0.12 * (worn > 0.62)  # rubbed patches go dull
    f.put(crown, "plush", v)
    # grosgrain band, about 1.5 in deep, frayed at one edge
    band = crown & (YS > brim_y - 6.2 + hw_band * persp * arc) & (YS < brim_y + hw_band * persp * arc - 0.3)
    rib = np.floor(YS * S) % 2 == 0
    f.put(band, "plush", 0.1 - 0.08 * u + 0.06 * rib)
    f.put(band & (np.abs(dx - 5) < 1.4) & (YS < brim_y - 4.6 + hw_band * persp * arc), "plush", 0.48)
    # the flat top, lit by the overcast sky, pushed in toward the back on the right
    top = (((XS - (cx + 0.8)) / hw_top) ** 2 + ((YS - top_y) / ryt) ** 2) < 1
    push = bump(cx + 6, top_y + 1, 4, 2, 1.0)
    f.put(top, "plush", 0.6 - 0.12 * ((XS - cx) / hw_top) - 0.3 * push + 0.06 * (plush - 0.5))
    f.put(top & (YS < top_y - ryt * 0.3), "glint", 0.5 - 0.2 * ((XS - cx) > 4))  # the top edge against the sky
    sil |= crown | top

    # the gap's light on his left and top edges
    rim = (edge_toward(sil, -1, 0) | edge_toward(sil, 0, -1)) & (dx < 4)
    rim |= edge_toward(sil, 0, -1) & (YS > 140) & (dx < 30)  # the shoulders' top edge
    f.put(rim & (f.mat == M["wool"]), "glint", 0.42)
    f.put(rim & (f.mat == M["hair"]), "glint", 0.45)
    f.put(rim & (f.mat == M["plush"]) & (YS > top_y + 3) & (YS < brim_y - 1), "glint", 0.5)


# ------------------------------------------------------------------------------------------ portraits


def portrait(f, rng, ox, oy, who, k=1.875):
    """A head-and-shoulders portrait, 120 x 150 px, facing three-quarters left, lit from the upper left,
    on a plain studio ground like a cabinet card (AR-23). Laid out in local units (a 64 x 80 box)
    scaled by k onto the screen.
    """
    lx, ly = (XS - ox) / k, (YS - oy) / k
    box = (lx >= 0) & (lx < 64) & (ly >= 0) & (ly < 80)
    jesse = who == "jesse"
    key = (-0.62, -0.5, 0.6)  # from the upper left, a little to the side, to show the planes of the face
    tex = noise(rng, 1.0, 2)
    hairn = noise(rng, 0.5, 2, stretch=(5, 0.6))
    beardn = noise(rng, 0.35, 2, stretch=(2.5, 0.8))

    def put(mask, mat, val):
        f.put(mask & box, mat, val)

    def B(cx, cy, rx, ry, amp):  # a bump in local units
        return amp * np.exp(-(((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2))

    def shade(h, light=key, amb=0.0):
        return lit(h * k, light, amb)

    # studio ground: dark, lighter behind the sitter's lit side
    put(box, "fog", 0.38 + 0.18 * np.exp(-(((lx - 22) / 34) ** 2 + ((ly - 32) / 38) ** 2)))

    hx, hy = 32.0, 38.0
    rx, ry = (11.6, 15.6) if jesse else (12.2, 13.8)
    fx = hx - 4.0  # the face's centre line, turned to the left
    ey = hy - 0.5

    # ---- coat, waistcoat, shirt and tie
    sh = 59 + 0.012 * (lx - 31) ** 2 + (1.5 if not jesse else 0)
    coat = ly > sh
    ch = -0.01 * (lx - 31) ** 2 + 1.2 * np.sin((lx - 31) / 4 + ly / 7) * ((ly - 64) / 12).clip(0, 1)
    put(coat, "wool", 0.04 + 0.42 * shade(ch, amb=0.0) ** 1.6 + 0.05 * (tex - 0.5))
    vx = fx + 1.5  # where the coat opens, under the chin
    opening = coat & (np.abs(lx - vx) < (ly - 60) * (0.55 if jesse else 0.45))
    if jesse:  # black shawl-collar waistcoat under a frock coat with peak lapels
        put(opening, "wool", 0.18 + 0.15 * shade(-0.05 * (lx - vx) ** 2))
        for sg in (-1, 1):
            edge = np.abs(sg * (lx - vx) - (ly - 60) * 0.55 - 0.3)
            lapel = coat & (edge < 2.6) & (ly > 61)
            put(lapel, "wool", 0.32 + 0.22 * (sg < 0) - 0.1 * ((ly - 62) / 16).clip(0, 1))
            put(coat & (edge < 0.4) & (ly > 61), "wool", 0.02)
            put(coat & (np.abs(ly - 69 - 0.3 * sg * (lx - vx)) < 0.4) & (np.abs(sg * (lx - vx) - 6.5) < 2.2), "wool", 0.0)  # the notch
    else:  # a coat a size too big over a waistcoat of checked wool
        check = ((np.floor(lx * 1.2) + np.floor(ly * 1.2)) % 2 == 0)
        put(opening, "wool", 0.4 + 0.12 * check + 0.18 * shade(-0.05 * (lx - vx) ** 2) - 0.15)
        for sg in (-1, 1):
            edge = np.abs(sg * (lx - vx) - (ly - 60) * 0.45 - 0.3)
            put(coat & (edge < 2.0) & (ly > 61), "wool", 0.3 + 0.2 * (sg < 0))
            put(coat & (edge < 0.4) & (ly > 61), "wool", 0.02)
        put(coat & (np.abs(lx - vx) < 0.5) & (ly > 66) & ((np.floor(ly) % 4) == 0), "glint", 0.25)  # buttons
        put(coat & (np.abs(lx - (vx + 14)) < 0.4) & (ly > 68), "wool", 0.05)  # a sag in the loose cloth

    # neck
    nw = 6.2 if jesse else 5.6
    neck = (np.abs(lx - (hx - 1.5)) < nw) & (ly > hy + 6) & (ly < 62)
    put(neck, "skinr", 0.44 + 0.24 * shade(np.sqrt(np.clip(1 - ((lx - hx + 1.5) / nw) ** 2, 0, 1)) * nw) - 0.15 * ((ly - hy - 12) / 6).clip(0, 1))

    # collar: Jesse a stiff wing collar, Bob a plain stand collar, both white linen
    cy0 = 56.0
    col = (ly > cy0 + 0.02 * (lx - vx) ** 2) & (ly < cy0 + 4.2 + 0.02 * (lx - vx) ** 2) & (np.abs(lx - vx) < nw + 2.2)
    put(col, "linen", 0.45 + 0.4 * ((vx + 6 - lx) / 12).clip(0, 1))
    if jesse:
        for sg in (-1, 1):  # the wings, turned down at the front
            wing = (np.abs(lx - (vx + sg * 1.8)) < 1.4) & (ly > cy0 + 3.5) & (ly < cy0 + 5.2)
            put(wing, "linen", 0.8 if sg < 0 else 0.55)
        # black silk tie, knotted to one side, its ends under the waistcoat
        put((np.hypot((lx - vx - 0.8) / 1.6, (ly - (cy0 + 5.2)) / 1.2) < 1), "wool", 0.05)
        put((np.abs(lx - vx - 0.5 + 0.15 * (ly - cy0 - 6)) < 1.0 + 0.1 * (ly - cy0 - 6)) & (ly > cy0 + 6) & (ly < cy0 + 11), "wool", 0.12)
    else:
        put((np.hypot((lx - vx) / 1.2, (ly - (cy0 + 4.9)) / 1.0) < 1), "wool", 0.08)  # a narrow necktie, knotted
        put((np.abs(lx - vx - 0.2 * (ly - cy0 - 6)) < 0.8) & (ly > cy0 + 5.5) & (ly < cy0 + 10), "wool", 0.1)

    # ---- head: an ellipsoid with the face modelled on it
    under = 2.5 if jesse else 2.3  # a squarer jaw for Jesse
    d = np.abs((lx - hx) / rx) ** 2 + np.abs((ly - hy) / ry) ** np.where(ly > hy, under, 2.0)
    head = d < 1
    h = rx * np.sqrt(np.clip(1 - d, 0, 1))
    h += B(fx, ey - 3, 8.5, 1.5, 1.6 if jesse else 0.9)  # brow ridge
    h += B(fx - 0.6, ey - 1, 1.4, 2.0, 0.6)
    h += B(fx - 4.7, ey, 2.5, 1.7, -1.7 if jesse else -1.2) + B(fx + 4.3, ey, 2.9, 1.8, -1.7 if jesse else -1.2)
    for t in np.linspace(0, 1, 8):  # the nose, from the bridge to the tip
        h += B(fx - 0.8 - 1.3 * t, ey + 1 + 5.6 * t, 0.9 + 0.7 * t, 1.3, (1.0 + 2.6 * t ** 2) * 0.6)
    h += B(fx - 0.3, hy + 6.1, 1.7, 1.0, 0.9) + B(fx - 3.5, hy + 6.0, 0.9, 0.9, 0.5)  # nostril wings
    h += B(fx - 1.2, hy + 8.3, 3.2, 1.0, 0.8) + B(fx - 1.2, hy + 10.1, 2.5, 0.9, 0.9 if not jesse else 0.6)
    h += B(fx - 1.2, hy + 9.2, 3.4, 0.35, -0.9)  # where the lips meet
    h += B(fx - 1.0, hy + 13.2, 3.4, 2.0, 1.2)  # chin
    h += B(fx + 6.6, ey + 3.4, 3.4, 2.1, 1.2) + B(fx - 6.4, ey + 3.4, 1.8, 2.0, 0.6)  # cheekbones
    if jesse:
        h += B(fx + 5.6, hy + 7.0, 2.8, 3.6, -2.0)  # hollow cheek
    else:
        h += B(fx + 5.0, hy + 6.0, 4.2, 3.6, 1.3) + B(fx - 5.2, hy + 6, 2.2, 3, 0.6)  # soft round cheeks
    cast = B(fx + 1.2, hy + 2.5, 1.3, 3.5, 1.0) + B(fx + 1.0, hy + 10.4, 2.4, 0.8, 0.6)  # nose and lip shadows
    sv = 0.47 + 0.28 * shade(h, amb=0.12) - 0.12 * cast
    put(head, "skinr", sv + 0.04 * (tex - 0.5))
    # the ear, on the near side
    ex_, ey_ = hx + rx - 2.0, hy + 1.0
    ear = np.hypot((lx - ex_) / 2.2, (ly - ey_) / 4.0) < 1
    eh = 2 * np.sqrt(np.clip(1 - ((lx - ex_) / 2.2) ** 2 - ((ly - ey_) / 4.0) ** 2, 0, 1)) - B(ex_ - 0.2, ey_, 0.9, 2.2, 1.4)
    put(ear, "skinr", 0.44 + 0.28 * shade(eh, amb=0.1))

    # ---- eyes and brows
    for ex, w, near in ((fx - 4.7, 2.3, False), (fx + 4.3, 2.8, True)):
        hgt = 0.7 if jesse else 0.85
        almond = np.abs(ly - ey) < hgt * (1 - ((lx - ex) / w) ** 2)
        put(almond, "linen", 0.55 if near else 0.4)
        put(almond & (np.hypot((lx - ex + 0.5) / 1.1, (ly - ey) / 1.2) < 1), "line", 0)  # iris, looking left
        lid = (np.abs(ly - (ey - hgt * (1 - ((lx - ex) / w) ** 2))) < 0.42) & (np.abs(lx - ex) < w + 0.3)
        put(lid, "line" if jesse else "skinr", 0.0 if jesse else 0.18)
        if jesse:  # heavy upper lids and a tired fold beneath
            put((np.abs(ly - (ey - 1.3 - 0.4 * (1 - ((lx - ex) / w) ** 2))) < 0.35) & (np.abs(lx - ex) < w), "skinr", 0.22)
            put((np.abs(ly - (ey + 1.35)) < 0.3) & (np.abs(lx - ex) < w - 0.4), "skinr", 0.3)
            by = ey - 2.6 + 0.12 * (lx - ex) * (1 if near else -1)  # low, level brows
            put((np.abs(ly - by) < 0.75) & (np.abs(lx - ex) < w + 1.4), "hair", 0.06)
        else:
            by = ey - 3.4 - 0.9 * np.cos((lx - ex) / 2.0)  # raised, arched brows
            put((np.abs(ly - by) < 0.5) & (np.abs(lx - ex) < w + 0.9), "hair", 0.25)
        cl = (np.abs(lx - (ex - 1.0)) < 0.35) & (np.abs(ly - (ey - 0.35)) < 0.35)
        put(cl, "glint", 0.95)  # the catch light

    # mouth
    my = hy + 9.2
    mouth = (np.abs(ly - my) < 0.42) & (np.abs(lx - (fx - 1.2)) < (2.6 if jesse else 2.3))
    put(mouth, "skinr", 0.12)
    put(mouth & (np.abs(lx - (fx - 1.0)) < 1.2), "line", 0)

    # ---- hair, beard
    if jesse:
        beard = head & (ly > ey + 3.2 + 1.6 * ((lx - fx) / 7) ** 2) & ~(np.hypot((lx - fx + 1.4) / 3.0, (ly - hy - 6) / 2.2) < 1)
        beard &= ~((np.abs(lx - fx + 1.2) < 2.0) & (np.abs(ly - my - 0.6) < 1.1))  # the lower lip shows
        bv = 0.2 + 0.42 * shade(h, amb=0.1) + 0.22 * (beardn - 0.5)
        put(beard, "hair", bv)
        moust = (np.abs(ly - (my - 1.1)) < 0.9) & (np.abs(lx - (fx - 1.2)) < 3.6 - 0.8 * np.abs(ly - my + 1.1))
        put(moust, "hair", 0.2 + 0.25 * (lx < fx - 1) + 0.1 * (beardn - 0.5))
        side = head & (lx > ex_ - 5) & (ly > hy - 9) & (ly < hy + 3) & ~ear & (lx > fx + 8.5)
        put(side, "hair", 0.12 + 0.3 * (hairn - 0.5))
    else:
        mop = head & (ly < hy - 5 + 1.6 * np.sin(lx * 1.6)) & (ly > hy - 12)
        put(mop, "hair", 0.22 + 0.25 * shade(h) + 0.4 * (hairn - 0.5))
        over = (np.hypot((lx - (hx + 3)) / (rx - 1), (ly - (hy - 2)) / 10) < 1) & (lx > hx + 6.5) & ~(ear & (ly > ey_ - 1))
        over &= ly < hy + 1 + 1.5 * np.sin(ly * 2.3)
        put(over, "hair", 0.15 + 0.4 * (hairn - 0.5))

    # ---- hats
    if jesse:
        # a black felt hat with a creased crown, a grosgrain band and a curled, bound brim (BAMF Style)
        by_ = hy - 10.5
        brx, bry = 19.5, 2.2
        ub = (lx - (hx - 2)) / brx
        curl = 2.6 * np.clip(np.abs(ub) - 0.45, 0, 1) ** 1.6 / 0.55 ** 1.6
        yb = ly + curl - by_ + 0.06 * (lx - hx)  # tipped down a touch toward the left, where he looks
        brim = ub ** 2 + (yb / bry) ** 2 < 1
        put(brim, "felt", np.where(yb < 0, 0.45 - 0.25 * ub, 0.06))
        put(brim & (yb < -bry * 0.45), "glint", np.where(ub < 0.3, 0.42, 0.22))  # the binding
        ccx = hx - 1.5
        u = (lx - ccx) / (11.6 - 0.12 * (by_ - ly))
        ctop = by_ - 11.5 + 4.0 * np.abs(u) ** 4 + 1.8 * np.exp(-((u + 0.1) / 0.2) ** 2)
        crown = (np.abs(u) < 1) & (ly > ctop) & (ly < by_ - 0.5 + 0.05 * (lx - hx))
        chh = np.sqrt(np.clip(1 - u * u, 0, 1)) * 12 - 2.2 * np.exp(-((u + 0.1) / 0.12) ** 2) * ((by_ - ly) / 8).clip(0, 1)
        put(crown, "felt", 0.06 + 0.55 * shade(chh) ** 1.5 + 0.05 * (tex - 0.5))
        put(crown & (ly > by_ - 4.2 + 0.05 * (lx - hx)), "felt", 0.04 + 0.12 * (u < -0.3))  # band
    else:
        # a ragged silk plush top hat of about 1880 (Concord Museum): crown about 1.15 times the head's
        # width, a little wider at the top, a grosgrain band, the brim rolled up at the sides
        by_ = hy - 10.0
        brx, bry = 21.0, 2.0
        ub = (lx - (hx - 1)) / brx
        curl = 4.0 * np.clip(np.abs(ub) - 0.45, 0, 1) ** 1.7 / 0.55 ** 1.7
        yb = ly + curl - by_
        brim = ub ** 2 + (yb / bry) ** 2 < 1
        put(brim, "plush", np.where(yb < 0, 0.4 - 0.2 * ub, 0.05))
        put(brim & (yb < -bry * 0.45), "glint", np.where(ub < 0.3, 0.45, 0.22) - 0.18 * (tex < 0.35))
        top_ = by_ - 25.0
        t = ((by_ - ly) / (by_ - top_)).clip(0, 1)
        ccx = hx - 0.5 + 1.2 * t  # pushed back on his head
        hw = 12.4 + 1.2 * t ** 1.8 - 0.4 * np.sin(np.pi * t)
        u = (lx - ccx) / hw
        crush = 1.6 * np.exp(-((u - 0.4) / 0.25) ** 2)
        crown = (np.abs(u) < 1) & (ly < by_ - 0.3) & (ly > top_ + crush)
        dent = B(hx + 6, by_ - 13, 2.5, 4, 1.0)
        chh = np.sqrt(np.clip(1 - u * u, 0, 1)) * hw - 3 * dent
        worn = noise(rng, 3.5, 2)
        v = 0.04 + 0.5 * shade(chh) ** 1.8 + 0.3 * np.exp(-((u + 0.55) / 0.1) ** 2) * (worn > 0.4)
        v -= 0.12 * (worn > 0.62)
        put(crown, "plush", v)
        put(crown & (ly < top_ + crush + 0.9), "glint", 0.45 - 0.2 * (u > 0))
        put(crown & (ly > by_ - 4.4), "plush", 0.08 + 0.1 * (u < -0.4) + 0.05 * (np.floor(ly * k) % 2))
        put(crown & (ly > by_ - 4.4) & (np.abs(u - 0.3) < 0.08) & (ly < by_ - 3.6), "plush", 0.5)  # frayed


def cast():
    rng = np.random.default_rng(7)
    f = Fine()
    f.put(np.ones((HS, WS), bool), "wool", 0.0)
    portrait(f, rng, 24, 6, "jesse")
    portrait(f, rng, 176, 6, "bob")
    return f.canvas()


# How each picture is set on the palette: these materials take only a 50 % step between colours,
# so faces, hair and hats are shaded in clean clusters rather than in a fine pattern.
SOLID_STAKEOUT = ("skinr", "hair", "plush")
SOLID_CAST = ("skinr", "hair", "plush", "felt", "wool")
