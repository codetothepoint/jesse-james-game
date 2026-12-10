"""Hand-drawn 8-bit portraits of Bob and Jesse (round 5), in palette 2 (AR-19).

The owner rejected round 4's photo portraits ("a simple oval and adding low-res versions of the faces
I provided"); he wants portraits that "actually look like human faces", the way good low-resolution
game portraits read as real people. So the faces are drawn, not shrunk: every shape is placed here by
hand, with a dark outline and two or three flat tones per area, lit from the upper left. His family
photos guided only the shapes (face outline, brow, eyes, nose, mouth, ears); no pixel comes from a
photo, so nothing here needs them.

Bob: a long face, strong jaw, ears that stand out, short dark hair, an open, young look; the 1880 top
hat and a plain stand collar. Jesse: broad cheeks, a heavy low brow over deep-set eyes, a long nose, a
mouth turned down under a moustache, a trimmed dark beard, a faraway stare; creased black felt hat,
wing collar, silk tie, waistcoat and frock coat (AR-24).
"""
import numpy as np

from scene import C, H, W, hexrgb

PW, PH = 96, 120
PANELS = {"jesse": (52, 30), "bob": (172, 30)}
CX = 48  # the face's centre line in a panel
EY = 59  # the eye line


def interp(ys, pts):
    """Half-width at each row, from (y, half-width) points."""
    py, pw = zip(*pts)
    return np.interp(ys, py, pw, left=-1, right=-1)


class Pic:
    def __init__(self):
        self.c = np.full((PH, PW), "G", dtype="<U1")
        self.ys, self.xs = np.mgrid[0:PH, 0:PW]

    def fill(self, mask, col):
        self.c[mask] = col

    def checker(self, mask, a, b):
        self.c[mask & ((self.xs + self.ys) % 2 == 0)] = a
        self.c[mask & ((self.xs + self.ys) % 2 == 1)] = b

    def outline(self, mask, col="K", sides=(1, 1, 1, 1)):
        """Colour the pixels of mask that touch a pixel outside it (left, right, up, down)."""
        m = mask
        edge = np.zeros_like(m)
        if sides[0]:
            edge |= m & ~np.roll(m, 1, 1)
        if sides[1]:
            edge |= m & ~np.roll(m, -1, 1)
        if sides[2]:
            edge |= m & ~np.roll(m, 1, 0)
        if sides[3]:
            edge |= m & ~np.roll(m, -1, 0)
        self.c[edge] = col

    def px(self, col, *pts):
        for x, y in pts:
            if 0 <= x < PW and 0 <= y < PH:
                self.c[y, x] = col

    def hline(self, col, y, x0, x1):
        self.px(col, *[(x, y) for x in range(x0, x1 + 1)])

    def mirror(self, col, *pts):
        """Plot points on the left of the face and their mirror on the right."""
        self.px(col, *pts, *[(2 * CX - x, y) for x, y in pts])

    def rgb(self):
        out = np.zeros((PH, PW, 3), np.uint8)
        for k, h in C.items():
            out[self.c == k] = hexrgb(h)
        return out


def ground(p):
    """A plain studio cloth: flat grey, going dark toward the far side."""
    xs, ys = p.xs, p.ys
    p.fill(np.ones((PH, PW), bool), "G")


def head_mask(p, pts):
    hw = interp(p.ys, pts)
    return (np.abs(p.xs - CX + 0.5) <= hw) & (hw >= 0)


def shade_face(p, face, lit_edge, sparse=False):
    """Flat skin, then the far side in shadow: a checker of skin and brown (or one pixel in four, for a
    young, smooth face), brown at the very edge."""
    xs, ys = p.xs, p.ys
    p.fill(face, "S")
    far = face & (xs - CX > lit_edge + (ys - EY) * 0.12)
    if sparse:
        p.fill(far & (xs % 2 == 0) & (ys % 2 == 0), "B")
        edge = face & ~np.roll(face, -3, 1) & (xs > CX)
        p.fill(edge, "B")
    else:
        p.checker(far, "S", "B")


def coat(p, top, col, shadow, lit):
    xs, ys = p.xs, p.ys
    body = ys > top + 0.018 * (xs - CX) ** 2
    p.fill(body, col)
    p.checker(body & (xs > CX + 8), col, shadow)
    p.fill(body & (xs > CX + 24), shadow)
    p.checker(body & (xs < CX - 26) & (ys < top + 22), col, lit)
    p.outline(body, "K", sides=(0, 0, 1, 0))
    return body


def bob():
    p = Pic()
    ground(p)
    xs, ys = p.xs, p.ys
    # coat: a dark grey sack coat, cut too big, over a plain stand collar and a knotted cravat
    body = coat(p, 89, "G", "D", "L")
    neck = (np.abs(xs - CX + 0.5) <= 7.5) & (ys > 74) & (ys < 90)
    p.fill(neck, "S")
    p.checker(neck & (xs > CX + 1), "S", "B")
    p.fill(neck & (ys < 82), "B")  # under the jaw
    p.outline(neck, "K", sides=(1, 1, 0, 0))
    collar = (np.abs(xs - CX + 0.5) <= 8.5) & (ys >= 84) & (ys <= 88)
    p.fill(collar, "W")
    p.fill(collar & (xs > CX + 2), "L")
    p.outline(collar, "K")
    p.fill((np.abs(xs - CX + 0.5) <= 1.5) & (ys >= 86) & (ys <= 92), "K")  # cravat knot
    p.fill((np.abs(xs - CX + 0.5) <= 3.5) & (ys >= 89) & (ys <= 112) & (np.abs(xs - CX + 0.5) > 1.5), "L")
    lapel = body & (np.abs(np.abs(xs - CX + 0.5) - 4.5 - (ys - 89) * 0.25) < 1) & (ys > 89)
    p.fill(lapel, "K")

    # ears that stand out a little
    for s in (-1, 1):
        ear = (((xs - (CX - 0.5 + s * 17.5)) / 2.6) ** 2 + ((ys - 62) / 5.5) ** 2) < 1
        p.fill(ear, "S" if s < 0 else "B")
        p.outline(ear, "K")
        p.px("B", (int(CX - 0.5 + s * 17.5), 62), (int(CX - 0.5 + s * 17.5), 63))
    # the head: a long face, flat cheeks, a strong square jaw
    face = head_mask(p, [(40, 12), (46, 14.5), (52, 15.5), (60, 16), (66, 15.5), (72, 14.5),
                         (76, 13), (79, 10.5), (81, 7.5), (82, 4)])
    shade_face(p, face, 7, sparse=True)
    p.outline(face, "K")
    # cheekbone and jaw planes: a little shadow under the cheekbone and along the jaw on the far side
    p.fill(face & (xs > CX + 10) & (ys > 72), "B")
    # the lit planes: forehead, cheekbone, the bridge of the nose; a soft shadow under the cheekbone
    # short dark hair, cut close at the temples, showing under the brim
    hair = face & (ys < 53) | (face & (np.abs(xs - CX + 0.5) > 13.5) & (ys < 59))
    p.fill(hair, "B")
    p.checker(hair & (xs < CX - 8) & (ys < 52), "B", "G")
    # brows: straight and level, a young man's
    p.mirror("B", *[(x, 55) for x in range(38, 45)], (44, 56))
    p.mirror("K", (39, 55), (40, 55))
    # eyes: open, looking ahead
    for s in (-1, 1):
        ex = CX - 0.5 + s * 6.5
        x0 = int(ex - 2.5)
        p.hline("K", 57, x0, x0 + 5)
        p.px("W" if s < 0 else "L", (x0, 58), (x0 + 1, 58), (x0 + 4, 58))
        p.px("D", (x0 + 2, 58), (x0 + 3, 58))
        p.px("K", (x0 + 2, 59), (x0 + 3, 59))
        p.px("B", (x0 + 5, 58))
        p.hline("B", 60, x0 + 1, x0 + 4)  # the lower lid's crease
    # nose: straight; its shadow on the far side, the nostrils, a lit tip
    p.px("B", *[(CX + 1, y) for y in range(60, 67)])
    p.px("W", (CX - 1, 64), (CX - 1, 65))
    p.px("B", (CX - 3, 67), (CX + 2, 67), (CX + 3, 66))
    p.hline("B", 68, CX - 2, CX + 1)
    # mouth: a hint of a smile
    p.hline("K", 72, CX - 4, CX + 3)
    p.px("K", (CX - 5, 71), (CX + 4, 71))
    p.hline("S", 73, CX - 3, CX + 2)
    p.hline("B", 74, CX - 2, CX + 1)
    p.px("W", (CX - 2, 73))
    # chin: a cleft of shadow, a lit point
    p.px("B", (CX, 78), (CX - 1, 79))
    p.px("W", (CX - 3, 77))

    # the 1880 top hat: crown slightly wider at the top, grosgrain band, brim curled up at the sides
    brim_y = 48 - 0.007 * (xs - CX + 0.5) ** 2
    brim = (np.abs(xs - CX + 0.5) <= 21.5) & (ys >= brim_y - 2) & (ys <= brim_y + 1)
    half = 13.5 + (45 - ys) * 0.07
    crown = (np.abs(xs - CX + 0.5) <= half) & (ys >= 24) & (ys <= 46)
    p.fill(crown, "D")
    p.fill(crown & (xs > CX + 6), "K")
    p.checker(crown & (xs > CX + 2) & (xs <= CX + 6), "D", "K")
    p.fill(crown & (xs >= CX - 10) & (xs <= CX - 9), "G")  # the shine down the lit side
    p.px("D", (CX + 4, 31), (CX + 4, 32), (CX + 5, 33))  # a dent
    band = crown & (ys >= 40) & (ys <= 44)
    p.fill(band, "K")
    p.hline("D", 42, CX - 12, CX - 6)
    p.outline(crown, "K")
    p.hline("G", 25, CX - 11, CX + 2)  # the edge of the top catching the sky
    p.fill(brim, "D")
    p.fill(brim & (xs > CX + 8), "K")
    p.outline(brim, "K")
    p.hline("G", int(48 - 0.007 * 16 ** 2) - 2, CX - 18, CX - 14)
    # the brim's shadow across the forehead
    p.fill(face & (ys >= 49) & (ys <= 50) & ~hair, "B")
    return p


def jesse():
    p = Pic()
    ground(p)
    xs, ys = p.xs, p.ys
    # black frock coat with peaked lapels over a black waistcoat
    body = coat(p, 90, "D", "K", "G")
    neck = (np.abs(xs - CX + 0.5) <= 7.5) & (ys > 76) & (ys < 92)
    p.fill(neck, "B")
    p.outline(neck, "K", sides=(1, 1, 0, 0))
    vest = body & (np.abs(xs - CX + 0.5) <= 9.5 - (ys - 90) * -0.15) & (ys >= 90)
    p.fill(vest, "K")
    for s in (-1, 1):  # peaked lapels
        lap = body & (np.abs(xs - CX + 0.5 - s * (10 + (ys - 92) * 0.25)) <= 2.5) & (ys > 91)
        p.fill(lap, "K" if s > 0 else "G")
        p.outline(lap, "K")
    # wing collar, its points turned down, and a black silk tie with a highlight
    collar = (np.abs(xs - CX + 0.5) <= 8.5) & (ys >= 86) & (ys <= 89)
    p.fill(collar, "W")
    p.fill(collar & (xs > CX + 3), "L")
    p.outline(collar, "K")
    p.mirror("W", (44, 90), (43, 90), (44, 91))
    p.px("L", (52, 90), (53, 90), (52, 91))
    tie = (np.abs(xs - CX + 0.5) <= 2.5 - (ys - 89) * 0.12) & (ys >= 89) & (ys <= 100)
    p.fill(tie, "K")
    p.px("G", (CX - 1, 91), (CX - 1, 92))
    p.fill((np.abs(xs - CX + 0.5) <= 1.5) & (ys >= 89) & (ys <= 90), "D")

    # ears, mostly behind the hair
    for s in (-1, 1):
        ear = (((xs - (CX - 0.5 + s * 17.5)) / 2.2) ** 2 + ((ys - 62) / 5) ** 2) < 1
        p.fill(ear, "S" if s < 0 else "B")
        p.outline(ear, "K")
    # a broad, hard face: wide cheekbones, a long nose
    face = head_mask(p, [(40, 13), (46, 15.5), (52, 16.5), (58, 17.5), (64, 17.5), (70, 16),
                         (76, 13.5), (80, 10), (82, 6)])
    shade_face(p, face, 5)
    p.outline(face, "K")
    # hair: dark, swept back at the temples under the hat
    hair = (face & (ys < 52)) | (face & (np.abs(xs - CX + 0.5) > 14.5) & (ys < 62))
    p.fill(hair, "K")
    p.checker(hair & (xs < CX - 10) & (ys < 58), "K", "B")
    # deep-set eyes under a heavy brow: shadowed sockets
    for s in (-1, 1):
        sock = (((xs - (CX - 0.5 + s * 7)) / 5.5) ** 2 + ((ys - 58.5) / 3.0) ** 2) < 1
        p.checker(sock & face, "B", "S")
        if s > 0:
            p.fill(sock & face, "B")
    # brows: heavy, low, drawn down toward the nose: the hard look
    for x in range(37, 46):
        y = 55 + (1 if x >= 43 else 0)
        p.mirror("K", (x, y))
        p.mirror("B", (x, y - 1))
    p.mirror("K", (45, 57), (46, 57))
    # eyes: narrow, the lids heavy, the gaze fixed and far off, slightly past the viewer
    for s in (-1, 1):
        ex = CX - 0.5 + s * 7
        x0 = int(ex - 2.5)
        p.hline("K", 58, x0, x0 + 5)
        p.px("L" if s < 0 else "G", (x0 + 1, 59), (x0 + 4, 59))
        p.px("K", (x0 + 2, 59), (x0 + 3, 59))
        p.px("B", (x0, 59), (x0 + 5, 59))
        p.hline("B", 60, x0 + 1, x0 + 4)
        p.px("W" if s < 0 else "L", (x0 + 3, 59))  # a cold glint
    # a long nose: the lit ridge, the far side in shadow, the nostrils
    p.px("W", (CX - 1, 62), (CX - 1, 63), (CX - 1, 64), (CX - 1, 66))
    p.px("B", *[(CX + 1, y) for y in range(59, 68)])
    p.px("B", (CX - 3, 68), (CX + 2, 68), (CX + 3, 67))
    p.hline("B", 69, CX - 2, CX + 1)
    # lines from the nose to the mouth
    p.px("B", (CX - 6, 67), (CX - 6, 68), (CX - 7, 69), (CX + 5, 67), (CX + 5, 68), (CX + 6, 69))
    # beard: trimmed close, dark, along the jaw and over the chin; a moustache over the lip
    beard = face & ((ys >= 71) | ((np.abs(xs - CX + 0.5) > 12.5) & (ys >= 63)))
    beard |= head_mask(p, [(70, 16.5), (76, 14.5), (82, 11), (85, 7), (86, 4)]) & (ys >= 76)
    p.fill(beard, "B")
    p.checker(beard & (xs > CX + 4), "B", "K")
    p.fill(beard & (xs > CX + 11), "K")
    p.outline(beard, "K", sides=(1, 1, 0, 1))
    p.px("G", (CX - 8, 78), (CX - 6, 81), (CX - 10, 74), (CX - 3, 83))  # a little grey in it
    must = (np.abs(xs - CX + 0.5) <= 6.5) & (ys >= 70) & (ys <= 71)
    p.fill(must, "K")
    p.px("K", (CX - 7, 72), (CX + 6, 72), (CX - 7, 73), (CX + 6, 73))  # drooping at the ends
    # the mouth: a hard line turned down at the corners, the lower lip just showing
    p.hline("K", 73, CX - 4, CX + 3)
    p.px("K", (CX - 5, 74), (CX + 4, 74))
    p.hline("S", 74, CX - 3, CX + 2)
    p.hline("B", 75, CX - 2, CX + 1)

    # creased black felt: a wide brim worn low and level, the crown pinched to a ridge
    brim = (np.abs(xs - CX + 0.5) <= 26.5) & (ys >= 46 + 0.004 * (xs - CX) ** 2) & (ys <= 49 + 0.006 * (xs - CX) ** 2)
    top = 30 + 0.006 * (xs - CX + 0.5) ** 2 + 4 * np.exp(-((xs - CX + 0.5) / 2.5) ** 2)
    crown = (np.abs(xs - CX + 0.5) <= 14.5 - (46 - ys) * 0.09) & (ys >= top) & (ys <= 46)
    p.fill(crown, "K")
    p.fill(crown & (xs < CX - 4), "D")
    p.checker(crown & (xs >= CX - 4) & (xs < CX), "D", "K")
    p.fill(crown & (np.abs(xs - CX + 0.5) <= 0.5) & (ys < 36), "K")  # the crease down the top
    p.fill(crown & (xs >= CX - 11) & (xs <= CX - 10) & (ys > 32) & (ys < 40), "G")
    band = crown & (ys >= 41) & (ys <= 45)
    p.fill(band, "K")
    p.outline(crown, "K")
    p.fill(brim, "D")
    p.fill(brim & (xs > CX + 4), "K")
    p.hline("G", 46, CX - 24, CX - 14)
    p.outline(brim, "K")
    # the brim's shadow over the brow
    p.fill(face & (ys >= 50) & (ys <= 52), "B")
    p.checker(face & (ys == 53) & ~hair, "B", "S")
    return p


def frame(rgb):
    """A cabinet card: the picture inset in a dark mount with a thin grey rule, like the title cards (AR-21)."""
    out = np.zeros((PH + 8, PW + 8, 3), np.uint8)
    out[:] = hexrgb(C["D"])
    out[1:-1, 1:-1] = hexrgb(C["G"])
    out[2:-2, 2:-2] = hexrgb(C["D"])
    out[4:-4, 4:-4] = rgb
    return out


def closeups():
    """Each portrait's head and shoulders, for a closer look on the page."""
    return [draw().rgb()[16:104, 8:88] for draw in (jesse, bob)]


def portraits():
    out = np.zeros((H, W, 3), np.uint8)
    for who, draw in (("jesse", jesse), ("bob", bob)):
        ox, oy = PANELS[who]
        f = frame(draw().rgb())
        out[oy - 4:oy - 4 + f.shape[0], ox - 4:ox - 4 + f.shape[1]] = f
    return out


if __name__ == "__main__":
    from PIL import Image
    Image.fromarray(portraits()).resize((W * 3, H * 3), Image.NEAREST).save("/tmp/pt/r5.png")
    for n, d in (("jesse", jesse), ("bob", bob)):
        Image.fromarray(d().rgb()[16:104, 8:88]).resize((80 * 6, 88 * 6), Image.NEAREST).save(f"/tmp/pt/r5-{n}.png")
