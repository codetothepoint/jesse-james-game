"""Detailed stakeout scene for the P03 look samples, in palette 2 (Cold Missouri) with the vignette.

The second try (AR-22): every surface is shaded as a continuous value, then set on a short ramp of
palette colours for its material with a 4 x 4 ordered dither, the way pixel artists shade by ramps.
Small figures are drawn by hand, pixel by pixel. Nothing here is in the game.
"""
import numpy as np

W, H = 320, 180
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32

# AR-19, palette 2
C = {
    "K": "#000000", "D": "#004058", "T": "#008888", "G": "#787878", "L": "#bcbcbc",
    "W": "#f8f8f8", "B": "#503000", "S": "#f0d0b0",
}
RAMPS = {
    "sky": "GLW",
    "fog": "DGL",
    "fogfar": "GL",
    "bark": "KDGL",
    "leaf": "KDG",
    "ground": "KDGL",
    "path": "KBG",
    "twig": "KBGL",
    "felt": "KDG",
    "wool": "KDG",
    "hair": "KBG",
    "skin": "BSW",
    "line": "K",
    # round 3 (scene3.py)
    "skinr": "KBSW",
    "foliage": "KDT",
    "plush": "KDGL",
    "linen": "DGLW",
    "rail": "KGLW",
    "glint": "DGLW",
}
MATS = list(RAMPS)
M = {m: i for i, m in enumerate(MATS)}


def hexrgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


class Canvas:
    def __init__(self):
        self.val = np.zeros((H, W))
        self.mat = np.zeros((H, W), int)
        self.fixed = np.full((H, W), "", dtype="<U1")  # hand-placed colours win over ramps

    def put(self, mask, mat, val):
        self.mat[mask] = M[mat]
        self.val[mask] = (val[mask] if np.ndim(val) else val)
        self.fixed[mask] = ""

    def render(self, vignette=True, solid=()):
        """solid: materials shaded with only a 50 % step between colours, in solid clusters (round 3 skin and hair)."""
        ys, xs = np.mgrid[0:H, 0:W]
        out = np.zeros((H, W, 3), np.uint8)
        thr = BAYER[ys % 4, xs % 4]
        for name, ramp in RAMPS.items():
            sel = self.mat == M[name]
            if not sel.any():
                continue
            cols = np.array([hexrgb(C[c]) for c in ramp], np.uint8)
            v = np.clip(self.val, 0, 0.9999) * (len(ramp) - 1) if len(ramp) > 1 else np.zeros((H, W))
            base = np.floor(v).astype(int)
            f = v - base
            # restrained dither, as pixel artists use it: solid, a 25 / 50 / 75 % pattern, solid
            f = np.select([f < 0.2, f < 0.4, f < 0.6, f < 0.8], [0.0, 0.25, 0.5, 0.75], 1.0)
            if name in solid:
                f = np.select([f < 0.3, f < 0.7], [0.0, 0.5], 1.0)
            pick = np.clip(np.where(f > thr, base + 1, base), 0, len(ramp) - 1)
            out[sel] = cols[pick[sel]]
        for key, h in C.items():
            out[self.fixed == key] = hexrgb(h)
        if vignette:  # AR-20
            r = np.sqrt(((xs - W / 2) / (W / 2)) ** 2 + ((ys - H / 2) / (H / 2)) ** 2)
            t = np.clip((r - 0.9) / 0.45, 0, 1) ** 1.5
            out[t > thr] = 0
        return out


def noise(rng, shape, cell, octaves=3, stretch=(1, 1)):
    """Smooth value noise in 0..1."""
    h, w = shape
    total = np.zeros(shape)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        cy = max(1, int(cell * stretch[0] / 2 ** o))
        cx = max(1, int(cell * stretch[1] / 2 ** o))
        g = rng.random((h // cy + 2, w // cx + 2))
        ys = np.arange(h) / cy
        xs = np.arange(w) / cx
        y0, x0 = ys.astype(int), xs.astype(int)
        fy, fx = (ys - y0)[:, None], (xs - x0)[None, :]
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        a = g[y0][:, x0]
        b = g[y0][:, x0 + 1]
        c = g[y0 + 1][:, x0]
        d = g[y0 + 1][:, x0 + 1]
        total += amp * (a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy)
        norm += amp
        amp *= 0.5
    return total / norm


def line_mask(x0, y0, x1, y1, width):
    ys, xs = np.mgrid[0:H, 0:W]
    dx, dy = x1 - x0, y1 - y0
    ln = dx * dx + dy * dy or 1
    t = np.clip(((xs - x0) * dx + (ys - y0) * dy) / ln, 0, 1)
    d = np.hypot(xs - (x0 + t * dx), ys - (y0 + t * dy))
    return d <= width / 2, t


def sprite(cv, rows, x, y):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != "." and 0 <= x + i < W and 0 <= y + j < H:
                cv.fixed[y + j, x + i] = ch


# Frank James far off: long dark coat, wide-brimmed hat, seen side-on, looking right. 9 x 26.
FRANK = [
    "...KKK...",
    "..KDDDK..",
    "..KDGDK..",
    "KKKKKKKKK",
    "..KBSSK..",
    "...BSSK..",
    "...KBK...",
    "..KDDDK..",
    ".KDDGDDK.",
    ".KDDGDDK.",
    ".KDDGDKK.",
    ".KDDGDKS.",
    ".KDDGDKK.",
    ".KDDDDDK.",
    ".KDDGDDK.",
    ".KDDGDDK.",
    ".KDDGDDK.",
    ".KDDGDDK.",
    "..KDDDK..",
    "..KDKDK..",
    "..KDKDK..",
    "..KDKDK..",
    "..KDKDK..",
    "..KDKDK..",
    ".KKK.KKK.",
    "..........",
]


def stakeout(seed=1881):
    rng = np.random.default_rng(seed)
    cv = Canvas()
    ys, xs = np.mgrid[0:H, 0:W].astype(float)
    horizon = 104

    # overcast sky: lighter toward the horizon, soft cloud banks
    clouds = noise(rng, (H, W), 40, 4, stretch=(0.5, 2.2))
    sky = 0.32 + 0.55 * (ys / horizon) + 0.25 * (clouds - 0.5)
    cv.put(ys < horizon + 4, "sky", sky)

    # far hills and two fogged tree lines, each fainter with distance
    for i, (base, amp, cell, mat, lift) in enumerate([(92, 7, 26, "fogfar", 0.55), (99, 10, 14, "fog", 0.62),
                                                      (103, 12, 7, "fog", 0.38)]):
        edge = base - amp * noise(rng, (1, W), cell, 3)[0] - (2 * rng.random(W) if i else 0)
        tex = noise(rng, (H, W), 3, 2)
        mask = ys >= edge[None, :]
        cv.put(mask & (ys < horizon + 6), mat, lift + 0.18 * (tex - 0.5) - 0.1 * (ys - edge[None, :]) / 12)

    # ground: dead grass and bare earth, darker toward the viewer
    g = noise(rng, (H, W), 22, 3, stretch=(0.6, 1.6))
    fine = noise(rng, (H, W), 2, 1)
    depth = (ys - horizon) / (H - horizon)
    ground = 0.7 - 0.38 * depth + 0.22 * (g - 0.5) + 0.05 * (fine - 0.5)
    cv.put(ys >= horizon, "ground", ground)

    # a trodden path from the viewer toward Frank
    fx_feet, fy_feet = 122, 116
    pcx = fx_feet + (200 - fx_feet) * np.clip((ys - fy_feet) / (H - fy_feet), 0, 1) ** 1.3
    pw = 2 + 26 * np.clip((ys - fy_feet) / (H - fy_feet), 0, 1)
    edge_noise = noise(rng, (H, W), 4, 2) * 6
    path = (ys > fy_feet - 2) & (np.abs(xs - pcx) < pw + edge_noise - 3)
    cv.put(path, "path", 0.6 - 0.25 * depth + 0.3 * (noise(rng, (H, W), 3, 2) - 0.5) + 0.15 * (g - 0.5))

    # grass blades, many, longer and darker near the viewer
    tufts = [(rng.uniform(0, W), rng.uniform(horizon + 1, H + 6)) for _ in range(170)]
    for _ in range(1300):
        tx, ty = tufts[rng.integers(len(tufts))]
        sp = 2 + (ty - horizon) / 8
        x0 = tx + rng.normal(0, sp)
        y0 = ty + rng.normal(0, sp * 0.25)
        d = (y0 - horizon) / (H - horizon)
        hgt = 1 + d * rng.uniform(2, 9)
        lean = rng.uniform(-1, 1) * hgt * 0.5
        brown = rng.random() < 0.3
        on_path = abs(x0 - (fx_feet + (200 - fx_feet) * max(0, (y0 - fy_feet) / (H - fy_feet)) ** 1.3)) < 2 + 26 * max(0, (y0 - fy_feet) / (H - fy_feet)) - 4
        if on_path and rng.random() < 0.85:
            continue
        for k in range(int(hgt) + 1):
            t = k / max(1, hgt)
            px, py = int(x0 + lean * t * t), int(y0 - k)
            if 0 <= px < W and horizon <= py < H:
                cv.mat[py, px] = M["ground"]
                cv.val[py, px] = 0.4 + 0.5 * t - 0.25 * d + rng.uniform(-0.08, 0.08)
                cv.fixed[py, px] = "B" if (brown and k < hgt * 0.7) else ""

    def tree(x0, base, height, width, fog, lean, rng):
        top = base - height
        trunk_y = np.arange(int(top), int(base) + 1)
        noise_bark = noise(rng, (H, W), 2, 2, stretch=(6, 0.6))
        for y in trunk_y:
            t = (y - top) / height
            cx = x0 + lean * (1 - t) * height * 0.08 + 0.8 * np.sin(y / 9)
            hw = width / 2 * (0.55 + 0.45 * t) + (2.5 * max(0, t - 0.9) / 0.1 if width > 4 else 0)
            for x in range(int(cx - hw - 1), int(cx + hw + 2)):
                if not 0 <= x < W or not 0 <= y < H:
                    continue
                u = (x + 0.5 - cx) / max(hw, 0.6)
                if abs(u) > 1:
                    continue
                v = 0.5 - 0.42 * u - 0.15 * abs(u) ** 3 + 0.35 * (noise_bark[y, x] - 0.5) - 0.15 * t
                cv.mat[y, x] = M["bark"]
                cv.val[y, x] = fog + (1 - fog) * v * 0.9 if fog else v
        # branches
        def branch(x, y, ang, length, thick, depth):
            if depth == 0 or length < 3:
                return
            x1, y1 = x + np.cos(ang) * length, y - np.sin(ang) * length
            mk, tt = line_mask(x, y, x1, y1, thick)
            v = 0.35 + 0.25 * np.cos(ang) * -1 + 0.2 * (1 - tt)
            mk &= cv.mat != M["sky"] - 99  # keep all
            cv.put(mk, "bark", (fog + (1 - fog) * v * 0.9) if fog else v)
            for _ in range(2):
                branch(x1, y1, ang + rng.uniform(-0.6, 0.6), length * rng.uniform(0.55, 0.75), max(1, thick - 1), depth - 1)
        for _ in range(int(height / 14) + 2):
            by = top + rng.uniform(0.02, 0.5) * height
            side = rng.choice([-1, 1])
            ang = np.pi / 2 + side * rng.uniform(0.45, 1.0)
            branch(x0, by, ang, rng.uniform(0.18, 0.32) * height, 2 if width > 3 else 1, 4)
        # sparse leaves, late in the season
        cn = noise(rng, (H, W), 3, 2)
        reach = height * 0.45
        crown = (np.hypot((xs - x0) / reach, (ys - (top + height * 0.15)) / (height * 0.3)) < 1) & (cn > 0.6)
        crown &= cv.mat == M["bark"] | (rng.random((H, W)) < 0.55)
        lv = 0.25 + 0.8 * (cn - 0.6) + 0.25 * (1 - (ys - top) / height * 2).clip(0, 1)
        cv.put(crown & (ys < base - height * 0.4), "leaf", (fog + (1 - fog) * lv) if fog else lv)

    # back row (fogged), then the thicket, then near trunks framing the shot
    for x, base, hgt, w in [(30, 106, 64, 3), (74, 105, 58, 2), (150, 106, 60, 3), (176, 105, 52, 2), (248, 106, 62, 3)]:
        tree(x, base, hgt, w, 0.35, rng.uniform(-1, 1), rng)

    sprite(cv, FRANK, fx_feet - 4, fy_feet - 25)

    for x, base, hgt, w in [(92, 121, 96, 5), (160, 118, 90, 4), (22, 134, 128, 8)]:
        tree(x, base, hgt, w, 0.0, rng.uniform(-1, 1), rng)
    tree(-3, 190, 200, 13, 0.0, 0.3, rng)

    # twigs across the path, each a forked stick with a light top edge
    for x, y, dx, dy in [(150, 132, 11, -2), (168, 150, 14, 3), (138, 160, 16, -3), (182, 170, 15, 2),
                         (130, 124, 7, 1), (112, 172, 13, -2), (158, 141, 9, 2)]:
        mk, tt = line_mask(x, y, x + dx, y + dy, 1.6 if y > 145 else 1.0)
        cv.put(mk, "twig", 0.35 + 0.2 * (1 - tt))
        for xx in range(x, x + dx):
            yy = int(round(y + dy * (xx - x) / dx)) - 1
            if 0 <= yy < H and cv.mat[yy, xx] != M["twig"]:
                cv.fixed[yy, xx] = "L" if (xx + yy) % 3 else "G"
        fx0, fy0 = x + dx * 0.6, y + dy * 0.6
        mk, _ = line_mask(fx0, fy0, fx0 + 3, fy0 - 3, 1)
        cv.put(mk, "twig", 0.4)

    draw_bob(cv, rng, 252, xs, ys)
    return cv


def draw_bob(cv, rng, cx, xs, ys):
    """Bob Ford from behind, lower right: coat, collar, neck, hair, ears, the beat-up top hat.

    Young and slight (AR-23): narrow shoulders in a coat a size too big, a boy's neck.
    """
    wool = noise(rng, (H, W), 2, 2)
    felt = noise(rng, (H, W), 2, 2, stretch=(3, 1))
    hairn = noise(rng, (H, W), 1, 1, stretch=(4, 0.5))
    sil = np.zeros((H, W), bool)
    lit = np.zeros((H, W), bool)  # edges lit by the sky

    # coat: narrow shoulders, black wool, lit from the sky above left
    u = (xs - cx) / 60
    shoulder_top = 147 + 16 * np.abs(u) ** 1.8
    coat = (np.abs(u) < 1.2) & (ys > shoulder_top)
    shade = 0.3 - 0.28 * u - 0.3 * ((ys - shoulder_top) / 26).clip(0, 1) + 0.1 * (wool - 0.5)
    cv.put(coat, "wool", shade)
    for k, (x0, x1) in enumerate([(cx - 30, cx - 34), (cx + 28, cx + 33)]):  # sleeve seams
        mk, _ = line_mask(x0, 160 + 4 * k, x1, 182, 1)
        cv.put(mk & coat, "wool", 0.02)
    seam, _ = line_mask(cx + 1, 166, cx + 2, 182, 1)
    cv.put(seam & coat, "wool", 0.02)
    sil |= coat

    # slim neck, in shadow on the right
    neck = (np.abs(xs - cx) < 7.5 - (ys - 132) * 0.08) & (ys >= 128) & (ys < 152)
    cv.put(neck, "skin", 0.3 - 0.25 * ((xs - cx) > -2) - 0.2 * ((ys - 136) / 12).clip(0, 1))
    sil |= neck

    # collar turned up, a dark band with a lit top edge
    ax = np.abs(xs - cx)
    collar = (ax < 16) & (ys > 141 + 0.035 * ax ** 2) & (ys < 158) & ~((ax < 7) & (ys < 146))
    cv.put(collar, "wool", 0.32 - 0.3 * ((xs - cx) / 16) - 0.25 * ((ys - 145) / 15))
    sil |= collar

    # ears, small, sticking out under the brim
    for side in (-1, 1):
        ear = np.hypot((xs - (cx + side * 14.5)) / 2.6, (ys - 120) / 4.5) < 1
        cv.put(ear, "skin", 0.42 - 0.22 * side + 0.08 * (ys < 118))
        cv.put(ear & (np.abs(xs - (cx + side * 14.5)) < 0.8) & (np.abs(ys - 120) < 2.5), "skin", 0.12)
        sil |= ear

    # hair: thick, uneven, falling to the collar in clumps
    head = np.hypot((xs - cx) / 14, (ys - 116) / 16) < 1
    ends = 138 + 3 * np.sin(xs * 1.9) + 2 * np.sin(xs * 0.7 + 2) + 3 * (np.abs(xs - cx) > 8)
    nape = (np.abs(xs - cx) < 13) & (ys >= 114) & (ys < ends)
    hair = head | nape
    hv = 0.34 - 0.3 * ((xs - cx) / 14) + 0.5 * (hairn - 0.5) - 0.12 * ((ys - 110) / 26).clip(0, 1)
    cv.put(hair, "hair", hv)
    sil |= hair

    # brim: thin, seen nearly edge on, curling up at both sides
    brim_c, brim_rx = 105, 31
    for x in range(int(cx - brim_rx - 2), int(cx + brim_rx + 3)):
        uu = (x + 0.5 - cx) / brim_rx
        if abs(uu) > 1.04:
            continue
        lift = 4.5 * max(0, abs(uu) - 0.62) ** 1.6 / 0.38 ** 1.6
        wob = 0.6 * np.sin(x / 3.1)
        top = brim_c - 2.5 * np.sqrt(max(0, 1 - uu * uu)) - lift + wob
        bot = brim_c + 2.2 * np.sqrt(max(0, 1 - uu * uu)) - lift * 0.9 + wob
        for y in range(int(np.floor(top)), int(np.ceil(bot)) + 1):
            if 0 <= y < H:
                cv.mat[y, x], cv.fixed[y, x] = M["felt"], ""
                edge = y <= top + 0.6
                cv.val[y, x] = (0.6 - 0.25 * uu) if edge else (0.22 - 0.2 * uu + 0.15 * (felt[y, x] - 0.5))
                sil[y, x] = True
                lit[y, x] |= edge and uu < 0.5

    # crown: a stovepipe a little wider at the top, leaning right, crushed in on top, creased
    top0, bot0 = 54, 103
    for y in range(top0 - 2, bot0 + 1):
        t = (y - top0) / (bot0 - top0)
        ccx = cx + 4 - 5 * t
        hw = 14.5 - 1.2 * t
        for x in range(int(ccx - hw - 1), int(ccx + hw + 2)):
            uu = (x + 0.5 - ccx) / hw
            if abs(uu) > 1:
                continue
            topy = top0 - 1.5 * uu + 5 * np.exp(-((uu + 0.15) / 0.25) ** 2) + 3 * np.exp(-((uu - 0.55) / 0.15) ** 2)
            if y < topy:
                continue
            v = 0.3 - 0.36 * uu - 0.15 * uu ** 4 + 0.2 * (felt[y, x] - 0.5)
            if -0.75 < uu < -0.35:
                v += 0.12  # the sheen down the left of the crown
            crease = abs(uu + 0.1 - 0.15 * np.sin(y / 6)) < 0.04 and y > topy + 6
            if crease:
                v = 0.0
            cv.mat[y, x], cv.fixed[y, x] = M["felt"], ""
            cv.val[y, x] = v
            sil[y, x] = True
            if y < topy + 1.2:
                lit[y, x] = uu < 0.6
    band = sil & (ys >= 96) & (ys <= 101) & (cv.mat == M["felt"]) & (np.abs(xs - cx) < 16)
    cv.put(band, "felt", 0.06 + 0.12 * ((xs - cx) < -6))
    torn = band & (ys == 96) & (np.abs(xs - (cx + 6)) < 3)
    cv.put(torn, "felt", 0.3)

    # sky light along the top left edges; a dark outline elsewhere, to lift Bob off the ground
    up = np.zeros_like(sil)
    up[1:, :] = sil[:-1, :]
    left = np.zeros_like(sil)
    left[:, 1:] = sil[:, :-1]
    rimlit = sil & (~np.roll(sil, 1, 0) | ~np.roll(sil, 1, 1)) & (xs < cx + 2) & (ys < 170)
    for y, x in zip(*np.where(rimlit | lit)):
        if cv.mat[y, x] in (M["felt"], M["wool"]):
            cv.fixed[y, x] = "G"
        elif cv.mat[y, x] == M["hair"]:
            cv.fixed[y, x] = "G" if (x + y) % 2 else ""
    grow = np.roll(sil, 1, 0) | np.roll(sil, -1, 0) | np.roll(sil, 1, 1) | np.roll(sil, -1, 1)
    cv.put(grow & ~sil, "line", 0)


def shade_ellipsoid(xs, ys, cx, cy, rx, ry, light=(-0.55, -0.6, 0.6)):
    dx, dy = (xs - cx) / rx, (ys - cy) / ry
    r2 = dx * dx + dy * dy
    nz = np.sqrt(np.clip(1 - r2, 0, 1))
    lx, ly, lz = light
    n = np.sqrt(lx * lx + ly * ly + lz * lz)
    return r2 < 1, np.clip((dx * lx + dy * ly + nz * lz) / n, 0, 1)


def portrait(cv, rng, ox, oy, who, k=1.875):
    """A head-and-shoulders portrait, 120 x 150 px on screen, facing three-quarters left (AR-23).

    Shapes are laid out in local units (a 64 x 80 box) and scaled by k onto the screen pixels.
    """
    ys, xs = np.mgrid[0:H, 0:W].astype(float)
    lx, ly = (xs - ox) / k, (ys - oy) / k
    box = (lx >= 0) & (lx < 64) & (ly >= 0) & (ly < 80)
    jesse = who == "jesse"
    tex = noise(rng, (H, W), 2, 2)
    hairn = noise(rng, (H, W), 1, 1, stretch=(4, 0.6))

    def put(mask, mat, val):
        cv.put(mask & box, mat, val)

    # backdrop: overcast sky over a fogged tree line
    put(box, "sky", 0.4 + 0.4 * (ly / 80) + 0.15 * (noise(rng, (H, W), 24, 3) - 0.5))
    tl = 52 - 6 * noise(rng, (1, W), 6, 2)[0][None, :]
    put(ly > tl, "fog", 0.55 + 0.15 * (tex - 0.5))

    hx, hy = 33, 38
    rx, ry = (12.5, 17.5) if jesse else (13.5, 16)
    fx = hx - 3.5  # the face's centre line, turned to the left
    ey = hy - 1.5

    # coat, shirt collar, neck
    shoulders = ly > 58 + 0.012 * (lx - 33) ** 2
    put(shoulders, "wool", 0.32 - 0.3 * (lx - 30) / 34 + 0.1 * (tex - 0.5) - 0.15 * ((ly - 62) / 18).clip(0, 1))
    nw = 6.5 if jesse else 5.5
    neck = (np.abs(lx - (hx - 1)) < nw) & (ly > hy + 8) & (ly < 62)
    put(neck, "skin", 0.32 - 0.3 * (lx > hx - 1) - 0.2 * ((ly - hy - 12) / 8).clip(0, 1))
    collar = (ly > 56.5) & (ly < 61 + 0.25 * np.abs(lx - hx + 1)) & (np.abs(lx - hx + 1) < nw + 2.5) & ~((np.abs(lx - hx + 1) < 1.2) & (ly > 61))
    put(collar, "sky", 0.97 - 0.3 * (lx > hx + 1))
    if jesse:
        put((np.abs(lx - hx + 1) < 2.2 - 0.3 * (ly - 60)) & (ly > 59) & (ly < 66), "wool", 0.05)  # cravat
    for sgn in (-1, 1):
        lap = (ly > 60) & (np.abs(sgn * (lx - hx + 1) - nw - 1.5 - (ly - 60) * 0.55) < 0.7)
        put(lap, "wool", 0.6 if sgn < 0 else 0.25)

    # head, lit from the upper left
    head, lam = shade_ellipsoid(lx, ly, hx, hy, rx, ry)
    v = 0.2 + 0.8 * lam
    v += 0.12 * np.exp(-(((lx - (fx - 7)) / 3) ** 2 + ((ly - (hy + 2)) / 2.5) ** 2))  # cheekbone
    if jesse:
        v -= 0.32 * np.exp(-(((lx - (fx + 6)) / 3.5) ** 2 + ((ly - (hy + 6)) / 4) ** 2))  # hollow cheek
    else:
        v += 0.1 * np.exp(-(((lx - (fx - 6)) / 3.5) ** 2 + ((ly - (hy + 6)) / 3) ** 2))  # soft round cheek
    v -= 0.3 * np.exp(-(((lx - fx) / 6) ** 2 + ((ly - (ey - 1.5)) / 1.6) ** 2)) * (1.4 if jesse else 0.7)  # brow shadow
    put(head, "skin", v + 0.06 * (tex - 0.5))
    ear = np.hypot((lx - (hx + rx - 1.8)) / 2.0, (ly - (hy + 1)) / 3.6) < 1
    put(ear, "skin", 0.2)
    put(ear & (np.hypot((lx - (hx + rx - 1.5)) / 1, (ly - (hy + 1)) / 2.5) < 1), "skin", 0.08)

    # eyes and brows
    for ex, far in ((fx - 5.5, True), (fx + 5, False)):
        w = 2.6 if far else 3.2
        if jesse:
            b0 = ey - 3.2
            put((np.abs(ly - (b0 + 0.25 * (lx - ex) * (1 if far else -1) * -1)) < 0.75) & (np.abs(lx - ex) < w + 1.2), "hair", 0.05)
            eye = (np.abs(ly - ey) < 0.6 + 0.25 * (1 - ((lx - ex) / w) ** 2)) & (np.abs(lx - ex) < w)
            put(eye, "line", 0)
            put((np.abs(lx - (ex - 0.7)) < 0.55) & (np.abs(ly - (ey - 0.2)) < 0.45), "skin", 0.98)
            put((np.abs(ly - (ey + 1.4)) < 0.4) & (np.abs(lx - ex) < w - 0.5), "skin", 0.22)  # tired lower lid
        else:
            arch = ey - 4 - 1.2 * np.cos((lx - ex) / 2.2)
            put((np.abs(ly - arch) < 0.5) & (np.abs(lx - ex) < w + 0.6), "hair", 0.15)
            white = np.hypot((lx - ex) / w, (ly - ey) / 1.5) < 1
            put(white, "skin", 0.99)
            put(np.hypot((lx - ex + 0.8) / 1.15, (ly - ey) / 1.4) < 1, "line", 0)
            put((np.abs(ly - (ey - 1.5)) < 0.45) & (np.abs(lx - ex) < w + 0.2), "line", 0)
            put((np.abs(lx - (ex - 1.2)) < 0.45) & (np.abs(ly - (ey - 0.4)) < 0.4), "skin", 0.99)

    # nose: a shadowed far side, lit tip, a nostril
    nose_side = (np.abs(lx - (fx + 1.6 - 0.15 * (ly - ey))) < 0.55) & (ly > ey + 0.5) & (ly < hy + 5)
    put(nose_side, "skin", 0.2)
    tip = np.hypot((lx - (fx - 1.2)) / 2.4, (ly - (hy + 5)) / 1.3) < 1
    put(tip, "skin", 0.7)
    put((np.abs(lx - (fx - 0.3)) < 0.6) & (np.abs(ly - (hy + 6.2)) < 0.5), "skin", 0.06)
    put((np.abs(lx - (fx + 2)) < 0.6) & (np.abs(ly - (hy + 6)) < 0.5), "skin", 0.15)

    mouth_y = hy + 9.5
    if jesse:
        beard = head & (ly > hy + 5 - 1.5 * ((lx - fx) / 9) ** 2) & ~(tip | (np.abs(lx - fx + 1) < 3.6) & (ly < hy + 7))
        beard |= np.hypot((lx - (fx + 0.5)) / 8.5, (ly - (hy + 13.5)) / 4.6) < 1
        beard &= ~ear
        put(beard, "hair", 0.34 - 0.3 * (lx - fx) / 12 + 0.3 * (hairn - 0.5) - 0.1 * ((ly - hy) / 18))
        moust = (np.abs(ly - (mouth_y - 1.4)) < 1.1) & (np.abs(lx - (fx - 0.5)) < 5 - 0.6 * np.abs(ly - mouth_y + 1.4))
        put(moust, "hair", 0.1)
        put((np.abs(ly - mouth_y) < 0.45) & (np.abs(lx - (fx - 0.5)) < 3), "line", 0)
        put((np.abs(ly - (mouth_y + 0.9)) < 0.4) & (np.abs(lx - (fx - 0.8)) < 2), "skin", 0.25)
    else:
        put((np.abs(ly - mouth_y) < 0.4) & (np.abs(lx - (fx - 0.8)) < 2.4), "line", 0)
        put((np.abs(ly - (mouth_y + 0.8)) < 0.4) & (np.abs(lx - (fx - 0.8)) < 1.2), "skin", 0.15)  # lips parted
        put((np.abs(ly - (mouth_y + 1.9)) < 0.4) & (np.abs(lx - (fx - 0.8)) < 1.8), "skin", 0.75)
        put((np.abs(ly - (hy + 14.3)) < 0.5) & (np.abs(lx - (fx - 0.5)) < 3), "skin", 0.25)  # soft chin

    # hair and hat
    if jesse:
        side = head & (lx > hx + 3) & (ly < hy + 4) & ~ear
        put(side, "hair", 0.22 + 0.4 * (hairn - 0.5))
        brim = np.hypot((lx - (hx - 1.5)) / 25, (ly - (hy - 8.5)) / 3.2) < 1
        put(brim, "felt", np.where(ly < hy - 8.5, 0.35 - 0.2 * (lx - hx) / 25, 0.06))
        put(brim & (np.hypot((lx - (hx - 1.5)) / 25, (ly - (hy - 8.5)) / 3.2) > 0.82) & (ly < hy - 8), "felt", 0.5)
        crown_top = hy - 23 + 2.2 * np.exp(-((lx - hx + 1) / 3.5) ** 2)
        crown = (ly < hy - 9) & (ly > crown_top) & (np.abs(lx - hx + 1) < 12.5 - 0.12 * (hy - 9 - ly))
        put(crown, "felt", 0.28 - 0.32 * (lx - hx) / 12 + 0.15 * (tex - 0.5))
        put(crown & (ly > hy - 13.5), "felt", 0.04)  # band
        put(crown & (np.abs(lx - hx + 1 - 0.1 * (ly - hy)) < 0.5) & (ly < hy - 16), "felt", 0.0)  # pinch
    else:
        mop = np.hypot((lx - (hx + 0.5)) / (rx + 2.5), (ly - (hy - 3)) / 11) < 1
        mop &= (ly < hy + 3 + 2 * np.sin(lx * 1.7)) & ~(head & (lx < hx + 5) & (ly > hy - 7.5))
        put(mop & ((hairn > 0.35) | (ly < hy - 4)), "hair", 0.3 - 0.25 * (lx - hx) / 15 + 0.4 * (hairn - 0.5))
        fringe = (ly > hy - 9) & (ly < hy - 6 + 1.5 * np.sin(lx * 2.1)) & (np.abs(lx - fx) < 8) & head
        put(fringe, "hair", 0.3 + 0.3 * (hairn - 0.5))
        brim = np.hypot((lx - hx) / 18.5, (ly - (hy - 10)) / 2.6) < 1
        put(brim, "felt", np.where(ly < hy - 10, 0.4 - 0.2 * (lx - hx) / 18, 0.06))
        t = ((hy - 10) - ly) / 26
        ccx = hx + 1 + 3 * t
        hw = 10.5 + 0.8 * t
        uu = (lx - ccx) / hw
        crown_top = hy - 36 + 2.5 * np.exp(-((uu + 0.1) / 0.25) ** 2) - 0.8 * uu
        crown = (np.abs(uu) < 1) & (ly < hy - 10) & (ly > crown_top)
        cv_val = 0.28 - 0.34 * uu + 0.13 * ((uu > -0.7) & (uu < -0.35)) + 0.15 * (tex - 0.5) + 0.3 * (ly < crown_top + 0.8)
        put(crown, "felt", cv_val)
        put(crown & (ly > hy - 14.5), "felt", 0.05)
        put(crown & (np.abs(uu - 0.1 - 0.08 * np.sin(ly / 2)) < 0.05) & (ly > crown_top + 3) & (ly < hy - 15), "felt", 0.0)


def cast():
    rng = np.random.default_rng(7)
    cv = Canvas()
    cv.put(np.ones((H, W), bool), "wool", 0.0)
    portrait(cv, rng, 24, 6, "jesse")
    portrait(cv, rng, 176, 6, "bob")
    return cv
