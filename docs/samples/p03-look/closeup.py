"""Round 3b of the P03 look samples: Jesse and Bob as close-ups, like stills from an old western.

The owner found the round 3 portraits still cartoonish (2026-12-06). These are built the other way
round: each head is a solid in 3D (skull, jaw, cheekbones, brow ridge, eye sockets, nose, lips, ears,
beard), made of smoothly joined simple shapes and ray-marched three times finer than the screen.
One hard key light from the side, with real cast shadows (nose, brow, hat brim), a weak fill, a rim
light from behind and some occlusion in the hollows. The result is set on palette 2's ramps and
framed by the tintype vignette (AR-19, AR-20, AR-22, AR-23).

The faces are original. They follow the qualities in AR-23, not any actor's likeness (G-02).
Nothing here is in the game.
"""
import numpy as np

from scene import H, W, Canvas, M
import scene3
from scene3 import S, HS, WS, XS, YS, blur

F32 = np.float32


# ------------------------------------------------------------------------------------ shapes (iq-style SDFs)

def length(x, y, z):
    return np.sqrt(x * x + y * y + z * z)


def sph(p, c, r):
    return length(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r


def ell(p, c, r):
    x, y, z = (p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]
    k0 = length(x, y, z)
    k1 = length(x / r[0], y / r[1], z / r[2])
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def cap(p, a, b, ra, rb=None):
    """A capsule (rounded cone if rb is given) from a to b."""
    rb = ra if rb is None else rb
    pa = [p[i] - a[i] for i in range(3)]
    ba = [b[i] - a[i] for i in range(3)]
    bb = sum(v * v for v in ba)
    h = np.clip(sum(pa[i] * ba[i] for i in range(3)) / bb, 0, 1)
    return length(*[pa[i] - ba[i] * h for i in range(3)]) - (ra + (rb - ra) * h)


def cyl(p, c, r, y0, y1):
    """A vertical cylinder with flat ends."""
    dr = length(p[0] - c[0], 0, p[2] - c[2]) - r
    dy = np.maximum(y0 - p[1], p[1] - y1)
    return np.minimum(np.maximum(dr, dy), 0) + length(np.maximum(dr, 0), np.maximum(dy, 0), 0)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def hash3(ix, iy, iz, seed):
    n = np.sin(ix * 127.1 + iy * 311.7 + iz * 74.7 + seed * 19.19) * 43758.5453
    return n - np.floor(n)


def vnoise(p, scale, seed, stretch=(1, 1, 1)):
    """Smooth 3D value noise in 0..1."""
    x, y, z = p[0] / (scale * stretch[0]), p[1] / (scale * stretch[1]), p[2] / (scale * stretch[2])
    ix, iy, iz = np.floor(x), np.floor(y), np.floor(z)
    fx, fy, fz = x - ix, y - iy, z - iz
    fx, fy, fz = [t * t * (3 - 2 * t) for t in (fx, fy, fz)]
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (fx if dx else 1 - fx) * (fy if dy else 1 - fy) * (fz if dz else 1 - fz)
                out = out + w * hash3(ix + dx, iy + dy, iz + dz, seed)
    return out


def fbm(p, scale, seed, oct=3, stretch=(1, 1, 1)):
    tot, amp, norm = 0, 1.0, 0.0
    for o in range(oct):
        tot = tot + amp * vnoise(p, scale / 2 ** o, seed + o, stretch)
        norm += amp
        amp *= 0.5
    return tot / norm


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------------------------ the two men
# Units are about a centimetre. Head space: x to the man's left (screen right when he faces us),
# y up, z out of his face. The origin is the middle of the head at eye height.

class Man:
    def __init__(self, who):
        self.who = who
        j = who == "jesse"
        self.j = j
        # Jesse: long lean face, deep-set heavy-lidded eyes, hollow cheeks, short full beard.
        # Bob: younger, rounder and softer, raised brows, a day's stubble.
        self.face_len = 1.06 if j else 0.97
        self.jaw_w = 5.5 if j else 5.9
        self.cheek = 1.25 if j else 1.0

    # -------- parts: each returns a distance; the head is their smooth union
    def head_parts(self, p):
        j, L = self.j, self.face_len
        x, y, z = p
        d = {}
        cran = ell(p, (0, 2.6, -0.6), (7.5, 9.6, 9.8))
        face = ell(p, (0, -3.0 * L, 3.8), (6.0, 6.4 * L, 5.4))
        cheekb = np.minimum(ell(p, (-5.0, -0.9, 5.2), (2.3, 1.35 * self.cheek, 2.2)),
                            ell(p, (5.0, -0.9, 5.2), (2.3, 1.35 * self.cheek, 2.2)))
        chin_y = -11.0 * L
        jw = self.jaw_w
        jaw = np.minimum(cap(p, (-jw, -6.5 * L, -0.5), (-1.6, chin_y + 0.6, 6.2), 2.1, 1.9),
                         cap(p, (jw, -6.5 * L, -0.5), (1.6, chin_y + 0.6, 6.2), 2.1, 1.9))
        chin = ell(p, (0, chin_y + 1.0, 6.4), (2.6, 2.0, 2.0) if j else (2.4, 2.2, 2.1))
        brow = cap(p, (-4.6, 2.2, 7.0), (4.6, 2.2, 7.0), 1.25 if j else 1.0)
        muzzle = ell(p, (0, -5.9 * L, 6.6), (3.3, 2.6 * L, 2.4))
        lips = np.minimum(ell(p, (0, -6.05 * L, 8.75), (2.3, 0.62, 0.9)),
                          ell(p, (0, -7.05 * L, 8.5), (1.95, 0.66 if j else 0.75, 0.95)))
        # nose: bridge to tip, tip, nostril wings
        nose = cap(p, (0, 1.7, 8.0), (0, -3.0 * L, 10.4), 0.62, 0.75)
        nose = smin(nose, sph(p, (0, -3.35 * L, 10.2), 1.0), 0.5)
        nose = smin(nose, sph(p, (-1.2, -3.9 * L, 9.15), 0.78), 0.4)
        nose = smin(nose, sph(p, (1.2, -3.9 * L, 9.15), 0.78), 0.4)
        ears = np.minimum(ell(p, (-7.4, -0.3, -0.6), (0.9, 3.1, 1.9)), ell(p, (7.4, -0.3, -0.6), (0.9, 3.1, 1.9)))
        neck = cap(p, (0, -6.0, -1.8), (0, -26.0, -2.2), 5.6 if j else 5.3)

        h = smin(cran, face, 2.0)
        h = smin(h, jaw, 1.6)
        h = smin(h, chin, 1.0)
        h = smin(h, cheekb, 1.4)
        h = smin(h, brow, 1.2)
        h = smin(h, muzzle, 1.3)
        h = smin(h, lips, 0.35)
        h = smin(h, nose, 0.6)
        h = smin(h, ears, 0.6)
        h = smin(h, neck, 2.5)
        # hollows: temples, eye sockets, under the cheekbones, the folds from nose to mouth
        h = smax(h, -np.minimum(sph(p, (-6.9, 2.3, 4.2), 1.5), sph(p, (6.9, 2.3, 4.2), 1.5)), 1.0)
        sock = np.minimum(ell(p, (-3.2, 0.5, 9.0), (2.0, 1.55, 1.7)), ell(p, (3.2, 0.5, 9.0), (2.0, 1.55, 1.7)))
        h = smax(h, -sock, 0.9 if j else 0.8)
        hol = 0.8 if j else 0.4
        h = smax(h, -np.minimum(ell(p, (-4.4, -4.9 * L, 7.6), (1.6, 2.2, 1.3 * hol)),
                                ell(p, (4.4, -4.9 * L, 7.6), (1.6, 2.2, 1.3 * hol))), 1.0)
        fold = np.minimum(cap(p, (-1.85, -3.7 * L, 9.4), (-3.0, -7.6 * L, 8.4), 0.2 if j else 0.1),
                          cap(p, (1.85, -3.7 * L, 9.4), (3.0, -7.6 * L, 8.4), 0.2 if j else 0.1))
        h = smax(h, -fold, 0.5 if j else 0.25)
        mouth = cap(p, (-2.25, -6.55 * L, 9.6), (2.25, -6.55 * L, 9.6), 0.16)
        h = smax(h, -mouth, 0.15)
        nost = np.minimum(sph(p, (-0.65, -4.15 * L, 9.95), 0.33), sph(p, (0.65, -4.15 * L, 9.95), 0.33))
        h = smax(h, -nost, 0.15)
        # weathering: fine pores and lines over the whole skin
        h = h - 0.03 * (fbm(p, 0.6, 3, 2) - 0.5) - 0.012 * (vnoise(p, 0.18, 9) - 0.5)
        if j:  # crow's feet and forehead lines, cut shallow
            for s in (-1, 1):
                for k in range(3):
                    h = smax(h, -cap(p, (s * 5.2, 0.4 - 0.55 * k, 7.0), (s * 6.4, 0.1 - 0.9 * k, 5.6), 0.07), 0.08)
            for k in range(3):
                h = smax(h, -cap(p, (-3.2, 4.1 + 0.8 * k, 7.6 - 0.25 * k), (3.2, 4.1 + 0.8 * k, 7.6 - 0.25 * k), 0.06), 0.08)
        d["skin"] = h

        # eyes, each half covered by its upper lid: a shell a little larger than the eyeball, cut by
        # the lid line, so the lids are part of the face rather than stuck on it
        eyes = []
        for s in (-1, 1):
            c = (s * 3.15, 0.35, 7.25)
            eyes.append(sph(p, c, 1.22))
            lid_line = c[1] + (0.24 if j else 0.42) - 0.12 * ((p[0] - c[0]) / 1.2) ** 2
            up = np.maximum(sph(p, c, 1.36), lid_line - p[1])
            lo = np.maximum(sph(p, c, 1.32), p[1] - (c[1] - 0.62 + 0.1 * ((p[0] - c[0]) / 1.2) ** 2))
            d["skin"] = smin(d["skin"], np.minimum(up, lo), 0.3)
        d["eye"] = np.minimum(*eyes)

        # beard and hair, as shells over the skin
        bm = self.beard_mask(p)
        if j:
            strands = fbm(p, 0.7, 21, 2, stretch=(0.5, 1.6, 0.5))
            d["beard"] = d["skin"] - bm * (0.35 + 0.18 * strands)
        else:
            d["beard"] = d["skin"] + 1.0  # stubble is a colour, not a shell
        hm = self.hair_mask(p)
        hs = fbm(p, 0.5, 31, 2, stretch=(0.5, 2.2, 0.5))
        d["hair"] = d["skin"] - hm * (0.7 + 0.6 * hs) - 0.3 * hm
        return d

    def beard_mask(self, p):
        x, y, z = p
        L = self.face_len
        line = -3.5 * L - 0.8 * (np.abs(x) / 6.0) ** 2 + 2.6 * smoothstep(4.2, 6.8, np.abs(x))  # low on the cheeks, up to the sideburns
        m = smoothstep(0.0, 0.6, line - y) * smoothstep(-3.0, -1.0, z)
        m = m * (1 - smoothstep(-16.0, -14.5, -y) * 0) * smoothstep(-15.5, -12.5, y)  # stops on the throat
        mouthhole = smoothstep(0.6, 0.1, np.abs(x) / 2.3 - 0.0) * (np.abs(y + 6.95 * L) < 0.75)
        m = m * (1 - mouthhole * (z > 7.5))
        # the moustache over the upper lip
        mo = (np.abs(x) < 2.9) & (y > -6.1 * L) & (y < -4.45 * L) & (z > 7.0)
        m = np.where(mo & (np.abs(x) > 0.25), 1.0, m)
        m = m * (1 - ((np.abs(x) < 1.0) & (y > -4.6 * L) & (z > 8.6)))  # not on the nose
        return m

    def hair_mask(self, p):
        x, y, z = p
        if self.j:  # short, at the sides and back, under the hat
            m = smoothstep(-1.5, 0.5, y) * smoothstep(-1.0, 1.5, -z + 3.5) * smoothstep(5.0, 6.2, np.abs(x) + 0.0 * z)
            m = np.maximum(m, smoothstep(-1.5, 0.5, y) * smoothstep(1.0, -2.0, z))
            return m * smoothstep(6.0, 4.0, y) * (1 - smoothstep(-0.3, 0.3, -y + 0.0) * 0)
        # Bob: a thick mop out from under the hat, over the ears and down the back of the neck
        ragged = 0.9 * np.sin(x * 2.1 + z * 1.3) + 0.6 * np.sin(x * 4.7 - z)
        m = smoothstep(-2.0 + ragged * 0.4, 0.0 + ragged * 0.4, y) * smoothstep(5.2, 3.5, z)
        lock = 0.5 * np.sin(x * 1.7 + 0.6) + 0.35 * np.sin(x * 3.9 + 2.0)
        fringe = smoothstep(4.4 + lock, 5.6 + lock, y + 0.25 * (z - 6))
        return np.maximum(m, fringe) * smoothstep(9.0, 7.0, y)

    # -------- the hats (head space)
    def hat_parts(self, p):
        x, y, z = p
        if self.j:
            # a black felt hat, crown creased down the middle, a wide bound brim curled at the sides,
            # tipped down a little at the front (AR-23)
            by = 5.3 + 0.10 * z
            bx = x / 16.5
            bz = (z - 0.8) / 17.0
            curl = 2.4 * np.clip(np.abs(bx) - 0.4, 0, 1) ** 1.6
            r = np.sqrt(bx * bx + bz * bz)
            brim = np.maximum(np.abs(y - by - curl) - 0.22, (r - 1) * 16.0)
            ctop = by + 10.5
            t = np.clip((y - by) / 10.5, 0, 1)
            taper = 1 - 0.1 * t ** 1.5
            crown = cyl((x / taper, y, (z + 0.6) * 0.8 / taper), (0, 0, 0), 8.3, by, ctop)
            crown = smax(crown, -cap(p, (0, ctop + 1.4, -8), (0, ctop - 1.4, 7), 1.1, 1.6), 0.9)  # the crease
            return {"felt": smin(brim, crown, 0.4)}, by
        # Bob: a worn silk top hat of about 1880 (AR-23), pushed back, crown a little wider at the top
        by = 6.4 + 0.18 * z
        bx = x / 13.2
        bz = (z - 0.3) / 14.0
        curl = 3.4 * np.clip(np.abs(bx) - 0.42, 0, 1) ** 1.7
        r = np.sqrt(bx * bx + bz * bz)
        brim = np.maximum(np.abs(y - by - curl) - 0.24, (r - 1) * 13.0)
        t = np.clip((y - by) / 17.0, 0, 1)
        crown = cyl((x / (1 + 0.07 * t), y, (z + 0.6) / (1 + 0.07 * t) * 0.8), (0, 0, 0), 8.4, by, by + 17.0)
        crown = smax(crown, -sph(p, (5.5, by + 9.0, 7.8), 1.8), 0.9)  # a dent
        return {"plush": smin(brim, crown, 0.3)}, by


# ------------------------------------------------------------------------------------ the camera and the march

class Shot:
    def __init__(self, who, yaw, pitch, scale, cx, cy, key, rim, fill=0.08, seed=1):
        self.man = Man(who)
        a, b = np.radians(yaw), np.radians(pitch)
        ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
        self.R = ry @ rx  # head -> world
        self.scale, self.cx, self.cy = scale, cx, cy
        self.key = np.array(key, float) / np.linalg.norm(key)
        self.rim = np.array(rim, float) / np.linalg.norm(rim)
        self.fill = fill
        self.seed = seed

    def to_head(self, w):
        R = self.R.T
        return [R[i, 0] * w[0] + R[i, 1] * w[1] + R[i, 2] * w[2] for i in range(3)]

    def parts(self, w):
        p = self.to_head(w)
        d = self.man.head_parts(p)
        hat, by = self.man.hat_parts(p)
        d.update(hat)
        d["coat"] = self.coat(w)
        d["collar"] = self.collar(p)
        return d

    def sdf(self, w):
        return np.minimum.reduce(list(self.parts(w).values()))

    def coat(self, w):
        x, y, z = w
        j = self.man.j
        sw = 20.0 if j else 21.0  # the shoulders slope from the neck; Bob's coat is a size too big
        sh = np.minimum(cap(w, (-4.0, -16.5, -2.5), (-sw, -21.5, -3.0), 4.6, 5.2),
                        cap(w, (4.0, -16.5, -2.5), (sw, -21.5, -3.0), 4.6, 5.2))
        return smin(sh, cap(w, (0, -24, -1.5), (0, -40, -1.5), 9.0), 3.0)

    def collar(self, p):
        x, y, z = p
        j = self.man.j
        r = 6.0 if j else 5.7
        band = cyl(p, (0, 0, -1.6), r, -15.6, -13.8 if j else -12.9)
        band = smax(band, -cyl(p, (0, 0, -1.6), r - 0.35, -20, 0), 0.05)
        if j:  # the wings turned down at the front, and a black tie knotted under them
            knot = ell(p, (0.3, -15.0, 4.8), (1.2, 0.9, 0.8))
            band = np.minimum(band, knot)
        else:
            band = np.minimum(band, ell(p, (0, -14.9, 4.6), (0.75, 0.75, 0.6)))
        return band

    def march(self, steps=90):
        # orthographic rays, one per fine sample, toward -z in world space
        wx = ((XS - self.cx) / self.scale).ravel().astype(F32)
        wy = (-(YS - self.cy) / self.scale).ravel().astype(F32)
        n = wx.size
        t = np.zeros(n, F32)
        z0 = 40.0
        alive = np.ones(n, bool)
        hit = np.zeros(n, bool)
        idx = np.arange(n)
        for _ in range(steps):
            a = idx[alive]
            if a.size == 0:
                break
            d = self.sdf((wx[a], wy[a], z0 - t[a]))
            t[a] += d * 0.8
            h = d < 0.01
            hit[a[h]] = True
            alive[a[h | (t[a] > 80)]] = False
        return wx, wy, z0 - t, hit

    def shadow(self, P, L, steps=40, k=10.0):
        res = np.ones(P[0].size, F32)
        t = np.full(P[0].size, 0.08, F32)
        alive = np.ones(P[0].size, bool)
        idx = np.arange(P[0].size)
        for _ in range(steps):
            a = idx[alive]
            if a.size == 0:
                break
            q = [P[i][a] + L[i] * t[a] for i in range(3)]
            d = self.sdf(q)
            res[a] = np.minimum(res[a], k * d / t[a])
            t[a] += np.clip(d, 0.05, 1.5)
            alive[a[(d < 0.002) | (t[a] > 40)]] = False
        return np.clip(res, 0, 1)

    def render(self, f, rng, backdrop):
        wx, wy, wz, hit = self.march()
        hit2 = hit.reshape(HS, WS)
        backdrop(f, rng, ~hit2)
        P = [wx[hit], wy[hit], wz[hit]]
        d = self.parts(P)
        names = list(d)
        lab = np.argmin(np.stack([d[k] for k in names]), axis=0)
        e = 0.03
        N = []
        for i in range(3):
            pp = [c.copy() for c in P]
            pm = [c.copy() for c in P]
            pp[i] += e
            pm[i] -= e
            N.append(self.sdf(pp) - self.sdf(pm))
        N = np.stack(N)
        N /= np.linalg.norm(N, axis=0) + 1e-9
        ndl = np.clip(N.T @ self.key, 0, 1)
        sh = self.shadow([P[i] + N[i] * 0.03 for i in range(3)], self.key)
        key = ndl * sh
        rim = np.clip(N.T @ self.rim, 0, 1) ** 2
        fill = np.clip(N[2] * 0.6 + 0.4, 0, 1)
        ao = np.ones_like(key)
        for k in range(1, 5):
            dist = 0.25 * k
            q = [P[i] + N[i] * dist for i in range(3)]
            ao -= (dist - self.sdf(q)) * 0.5 / 2 ** k
        ao = np.clip(ao, 0, 1)
        hv = np.array([self.key[0], self.key[1], self.key[2] + 1.0])
        hv /= np.linalg.norm(hv)
        spec = np.clip(N.T @ hv, 0, 1) ** 24 * sh

        head = self.to_head(P)
        man = self.man
        val = np.zeros(lab.size)
        mat = np.empty(lab.size, object)
        for li, name in enumerate(names):
            s = lab == li
            if not s.any():
                continue
            k_, r_, f_, a_, sp = key[s], rim[s], fill[s], ao[s], spec[s]
            hp = [c[s] for c in head]
            if name == "skin":
                weather = fbm(hp, 1.2, 5, 3) - 0.5
                alb = 0.92 + 0.12 * weather
                lipish = (np.abs(hp[0]) < 2.3) & (hp[1] < -5.4 * man.face_len) & (hp[1] > -7.8 * man.face_len) & (hp[2] > 7.6)
                alb = alb - 0.3 * lipish
                v = 0.22 + alb * (0.5 * k_ + 0.08 * f_) * a_ + 0.08 * sp
                v = np.minimum(v, 0.72)
                m = np.full(s.sum(), "skinr", object)
                if not man.j:  # a day's stubble on Bob: a darker speckle on the jaw and lip
                    stub = man.beard_mask(hp) * (vnoise(hp, 0.12, 77) > 0.62)
                    v = v - 0.045 * stub
                v = np.where(r_ > 0.25, np.maximum(v, 0.5 + 0.3 * r_), v)
            elif name == "eye":
                c = (np.sign(hp[0]) * 3.15, 0.35, 7.25)
                dirv = np.stack([hp[0] - c[0], hp[1] - c[1], hp[2] - c[2]]) / 1.22
                gaze = np.array([-0.35, -0.02, 0.94]) if man.j else np.array([-0.25, 0.08, 0.96])
                gaze /= np.linalg.norm(gaze)
                cos = gaze @ dirv
                v = np.where(cos > 0.8, 0.1, 0.4) * (0.35 + 0.65 * k_) * a_ + 0.06
                v = np.where(cos > 0.975, 0.02, v)
                m = np.full(s.sum(), "skinr", object)
                v = np.where(cos <= 0.8, 0.12 + 0.42 * (0.2 + 0.8 * k_) * a_, v)
                glint = np.clip(N.T[s] @ hv, 0, 1) ** 200 > 0.5
                m[glint] = "glint"
                v = np.where(glint, 0.95, v)
            elif name in ("beard", "hair"):
                strands = fbm(hp, 0.3, 41, 2, stretch=(0.5, 2.5, 0.5))
                v = np.minimum(0.0 + (0.36 * k_ + 0.05 * f_) * a_ * (0.3 + 1.2 * strands) + 0.05 * sp, 0.4)
                v = np.where(r_ > 0.35, np.maximum(v, 0.32 + 0.22 * r_), v)
                m = np.full(s.sum(), "hair", object)
            elif name == "felt" or name == "plush":
                worn = fbm(hp, 1.8, 51, 2)
                v = 0.04 + (0.55 * k_ + 0.06 * f_) * a_ + (0.35 if name == "plush" else 0.15) * sp
                if name == "plush":
                    v = v + 0.12 * (worn > 0.6) * k_ - 0.06 * (worn < 0.35)
                v = np.where(r_ > 0.3, np.maximum(v, 0.35 + 0.35 * r_), v)
                m = np.full(s.sum(), name, object)
            elif name == "collar":
                knot = (hp[2] > 4.0) & (hp[1] < -14.0)
                v = np.where(knot, 0.05 + 0.25 * k_, 0.1 + 0.6 * k_ * a_)
                m = np.where(knot, "wool", "linen").astype(object)
            else:  # coat
                v = 0.03 + 0.45 * k_ * a_ + 0.04 * f_
                v = np.where(r_ > 0.3, np.maximum(v, 0.3 + 0.3 * r_), v)
                m = np.full(s.sum(), "wool", object)
            val[s] = v
            mat[s] = m
        flat = np.flatnonzero(hit)
        for name in set(mat):
            sel = mat == name
            mask = np.zeros(HS * WS, bool)
            mask[flat[sel]] = True
            vv = np.zeros(HS * WS)
            vv[flat[sel]] = val[sel]
            f.put(mask.reshape(HS, WS), name, vv.reshape(HS, WS))


# ------------------------------------------------------------------------------------ backdrops

def woods_behind(lightside):
    """Out-of-focus woods: soft vertical bands of trunk and fog, brighter on one side."""
    def draw(f, rng, mask):
        bands = scene3.noise(rng, 9, 3, stretch=(3.0, 0.15))
        bands = blur(bands, 8)
        glow = np.exp(-(((XS - lightside) / 150) ** 2 + ((YS - 40) / 120) ** 2))
        v = 0.1 + 0.22 * glow + 0.12 * (bands - 0.5) * glow + 0.03 * (bands - 0.5)
        f.put(mask, "fog", v)
    return draw


def still(who, seed=1880):
    rng = np.random.default_rng(seed)
    f = scene3.Fine()
    if who == "jesse":
        # three-quarters to the left, chin down a touch, lit hard from the left and behind his eyeline
        shot = Shot("jesse", yaw=-38, pitch=1, scale=5.6, cx=172, cy=76,
                    key=(-0.7, 0.32, 0.65), rim=(0.85, 0.3, -0.45), seed=seed)
        back = woods_behind(40)
    else:
        # Bob faces the other way, three-quarters to the right, the light from the right
        shot = Shot("bob", yaw=36, pitch=2, scale=5.6, cx=148, cy=78,
                    key=(0.7, 0.32, 0.65), rim=(-0.85, 0.3, -0.45), seed=seed)
        back = woods_behind(280)
    shot.render(f, rng, back)
    return f.canvas()


# How the close-ups are set on the palette (see scene.Canvas.render)
SOLID = ("hair", "plush", "felt", "wool")
