"""8-bit portraits of Bob and Jesse with faces taken from the owner's family photos (round 4).

The owner (2026-12-10) gave photos of two of his forebears as face references, one for Bob and one
for Jesse, and asked for "8-bit portraits of these two characters
(Bob and Jesse) based on these photos". The photos are private and stay out of this repository: the
script reads them from JJG_FACE_REFS (default: the project's private folder) and the portraits it
makes go to out/, which is not committed.

Method: each face is cropped from its photo, scaled so the eyes land at a fixed point in a 130 x 164
panel, and its light values are set on the skin ramp with the restrained dither of the stakeout.
Only the face, ears and neck come from the photo. Hair, hat, collar, coat and the studio ground are
drawn here in palette 2 (AR-19), in the period dress of AR-24, and each panel gets an oval tintype
edge (AR-20). Jesse is drawn younger than his reference photo: dark hair, a trimmed dark beard, the
brow and eye sockets deepened for the hard, faraway stare the owner asked for.
"""
import os

import numpy as np
from PIL import Image, ImageFilter, ImageOps

from scene import BAYER, H, W, Canvas, noise

REFS = os.environ.get("JJG_FACE_REFS", "/mnt/project-files/jesse-james-private/face-refs")
PW, PH = 130, 164
EYE = (65, 98)  # where the midpoint between the eyes lands in a panel
PANELS = {"jesse": (24, 8), "bob": (166, 8)}

# source photo, the midpoint between the eyes in its pixels, panel pixels per photo pixel
PHOTOS = {
    "bob": ("bob-ref.jpg", (1159, 761), 0.109),
    "jesse": ("jesse-ref.png", (331, 375), 0.225),
}


def photo_face(who):
    """The photo's light values in the panel, 0..1, or None if the photo isn't here."""
    name, (ex, ey), k = PHOTOS[who]
    path = os.path.join(REFS, name)
    if not os.path.exists(path):
        return None
    im = Image.open(path).convert("L")
    x0, y0 = ex - EYE[0] / k, ey - EYE[1] / k
    c = im.crop((int(x0), int(y0), int(x0 + PW / k), int(y0 + PH / k)))
    c = ImageOps.autocontrast(c, cutoff=1).resize((PW, PH), Image.LANCZOS)
    a = np.asarray(c, float) / 255
    # bring out the features the blur has softened: add back the detail above a 3 px blur
    soft = np.asarray(c.filter(ImageFilter.GaussianBlur(3)), float) / 255
    return np.clip(a + 1.1 * (a - soft), 0, 1)


def ell(lx, ly, cx, cy, rx, ry):
    return ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2


def panel(cv, rng, who):
    ox, oy = PANELS[who]
    ys, xs = np.mgrid[0:H, 0:W]
    lx, ly = xs - ox, ys - oy
    box = (lx >= 0) & (lx < PW) & (ly >= 0) & (ly < PH)
    jesse = who == "jesse"
    tex = noise(rng, (H, W), 3)
    grain = noise(rng, (H, W), 6, stretch=(4, 0.7))

    def put(mask, mat, val):
        cv.put(mask & box, mat, val)

    # studio ground: a painted cloth, lighter behind the head on the lit (left) side
    put(box, "fog", 0.30 + 0.30 * np.exp(-ell(lx, ly, 52, 70, 60, 70)) + 0.06 * (tex - 0.5))

    p = photo_face(who)
    pf = np.zeros((H, W))
    if p is not None:
        pf[oy:oy + PH, ox:ox + PW] = p

    # ---- head: face, ears and neck from the photo
    fcx, fcy = 65, 105
    face = ell(lx, ly, fcx, fcy, 22.5, 30) < 1
    ears = (ell(lx, ly, 40.5, 100, 4, 8) < 1) | (ell(lx, ly, 89.5, 100, 4, 8) < 1)
    neck = (np.abs(lx - 65) < 13) & (ly > 118) & (ly < 146)
    skin = face | ears | neck
    # normalise the face's own range so the features read, whatever the print's exposure
    sel = skin & box
    lo, hi = np.percentile(pf[face & box], [3, 97]) if p is not None else (0, 1)
    v = np.clip((pf - lo) / max(hi - lo, 1e-3), 0, 1)
    v = 0.18 + 0.78 * v ** (1.25 if jesse else 1.1)
    # one key light from the upper left: the far cheek and the neck fall into shadow
    v *= 1.0 - 0.22 * np.clip((lx - 70) / 22, 0, 1)
    v = np.where(neck & ~face, v * 0.72 - 0.06 * np.clip((ly - 128) / 10, 0, 1), v)
    if jesse:
        # a hard stare: deepen the sockets and the brow's shadow
        sockets = np.exp(-ell(lx, ly, 57.5, 98, 6.5, 3.5)) + np.exp(-ell(lx, ly, 75, 98, 6.5, 3.5))
        v -= 0.10 * sockets
        v -= 0.12 * np.exp(-ell(lx, ly, 66, 91, 20, 3.0))
    put(sel, "skinr", np.clip(v, 0.02, 0.9))

    # ---- hair under the hat
    head = ell(lx, ly, 65, 98, 26.5, 34) < 1
    hair = head & ~face & (ly < 112) & (ly > 78)
    if jesse:
        hair |= head & ~face & (ly < 98)
    put(hair & ~ears, "hair", 0.12 + 0.35 * grain + 0.15 * np.clip((60 - lx) / 25, 0, 1))
    if jesse:  # a trimmed dark beard along the jaw and over the lip, the mouth left clear
        jaw = face & (ly > 117.5)
        cheek_edge = face & (ell(lx, ly, 65, 104, 19.5, 27) > 1) & (ly > 100)
        lip = (np.abs(lx - 65) < 8.5 - (ly - 112) * 0.6) & (ly > 112) & (ly < 115.5)
        mouth = (np.abs(lx - 65) < 6.5) & (ly >= 115.5) & (ly < 117.5)
        beard = (jaw | cheek_edge | lip) & ~mouth
        bv = 0.08 + 0.34 * grain + 0.20 * pf * (lx < 72) + 0.06 * (tex - 0.5)
        put(beard, "hair", np.clip(bv, 0, 0.7))
        put(mouth, "skinr", 0.12)

    # ---- collar, tie, coat
    sh = 142 + 0.010 * (lx - 65) ** 2
    coat = ly > sh - 6 * np.exp(-((lx - 65) / 18) ** 2) * 0
    coat = coat & (np.abs(lx - 65) > 9 - (ly - 140) * 0.0)
    folds = 0.08 * np.sin((lx - 65) / 3.5 + ly / 6) * np.clip((ly - 146) / 10, 0, 1)
    light = np.clip(0.45 - (lx - 30) / 140, 0.05, 0.5)
    collar = (ly > 133) & (ly < 146) & (np.abs(lx - 65) < 15) & ~(ly < 137 - np.abs(lx - 65) * 0.2)
    if jesse:
        # wing collar points, a black silk tie, a black waistcoat under the frock coat
        put(collar, "linen", 0.85 - 0.25 * np.clip((lx - 65) / 15, 0, 1))
        wings = (ly > 140) & (ly < 145) & (np.abs(np.abs(lx - 65) - 6) < 2.5)
        put(wings, "linen", 0.72)
        tie = (ly > 140) & (ly < 150) & (np.abs(lx - 65) < 3.5 - (ly - 140) * 0.1)
        put(tie, "wool", 0.10 + 0.10 * (lx < 64))
        put((ly >= 146) & (np.abs(lx - 65) < 10), "wool", 0.06 + 0.06 * grain)
        put(coat & (ly >= 140) & (np.abs(lx - 65) >= 10), "wool", light + folds + 0.06 * (tex - 0.5))
        lapel = (ly >= 142) & (np.abs(np.abs(lx - 65) - 13) < 1.0 + (ly - 142) * 0.08)
        put(lapel, "wool", 0.30 * (lx < 65) + 0.08)
    else:
        # a plain stand collar, a knotted dark cravat, a coat cut too big, sloping off the shoulders
        put(collar, "linen", 0.82 - 0.25 * np.clip((lx - 65) / 15, 0, 1))
        tie = (ly > 141) & (ly < 147) & (np.abs(lx - 65) < 4)
        put(tie, "wool", 0.16)
        sh2 = 140 + 0.014 * (lx - 65) ** 2
        coatb = (ly > sh2) & ~(collar | tie) & ~((ly < 147) & (np.abs(lx - 65) < 15))
        shirt = (ly >= 147) & (np.abs(lx - 65) < 4)
        put(coatb, "plush", 0.18 + light * 0.7 + folds + 0.05 * (tex - 0.5))
        put(shirt, "linen", 0.6)
        put((ly >= 147) & (ly < 152) & (np.abs(lx - 65) < 2), "wool", 0.16)

    # ---- hats (AR-24)
    hcx = 65
    if jesse:
        # creased black felt: a wide brim worn low, dipping at the front, a crown pinched to a ridge
        brim_y = 84 + 0.0035 * (lx - hcx) ** 2 * -1 + 2
        brim = (np.abs(lx - hcx) < 40) & (ly > brim_y - 3.0) & (ly < brim_y + 2.5 - 0.0015 * (lx - hcx) ** 2)
        crown_top = 49 + 0.006 * (lx - hcx) ** 2 + 4 * np.exp(-((lx - hcx) / 2.5) ** 2)
        crown = (np.abs(lx - hcx) < 21 - (84 - ly) * 0.06) & (ly > crown_top) & (ly < brim_y)
        pinch = np.exp(-((lx - hcx - 7) / 3.5) ** 2) + np.exp(-((lx - hcx + 7) / 3.5) ** 2)
        ridge = np.exp(-((lx - hcx + 5) / 2.5) ** 2) * (ly < 70)
        cv_ = 0.12 + 0.24 * np.clip((hcx - lx) / 22, 0, 1) - 0.10 * pinch * (ly < 72) + 0.28 * ridge + 0.05 * (tex - 0.5)
        put(crown, "felt", np.clip(cv_, 0, 1))
        crease = crown & (np.abs(lx - hcx) < 1.0) & (ly < 64)
        put(crease, "felt", 0.0)
        band = crown & (ly > brim_y - 8) & (ly < brim_y - 4)
        put(band, "felt", 0.02)
        put(brim, "felt", np.clip(0.06 + 0.20 * np.clip((hcx - lx) / 40, 0, 1) + 0.12 * (ly < brim_y - 1.5), 0, 1))
        # the brim's shadow across the brow
        shadow = face & (ly > brim_y + 2) & (ly < brim_y + 5)
        put(shadow, "skinr", 0.22)
    else:
        # the 1880 top hat: a crown a little wider at the top, grosgrain band, brim curled up at the sides
        brim_y = 82 - 0.010 * (lx - hcx) ** 2
        brim = (np.abs(lx - hcx) < 34) & (ly > brim_y - 2.5) & (ly < brim_y + 2.5) & (ly < 86)
        half = 20 + (80 - ly) * 0.05
        dent = 1.5 * np.exp(-ell(lx, ly, 74, 56, 5, 6))
        crown = (np.abs(lx - hcx) < half) & (ly > 40 + 0.004 * (lx - hcx) ** 2) & (ly < 81)
        put(crown, "plush", np.clip(0.12 + 0.38 * np.clip((hcx - lx + 10) / 34, 0, 1) - 0.10 * dent
                                    + 0.08 * (grain - 0.5), 0, 1))
        top_edge = crown & (ly < 42.5 + 0.004 * (lx - hcx) ** 2)
        put(top_edge, "plush", 0.55)
        band = crown & (ly > 72) & (ly < 79)
        put(band, "felt", 0.04 + 0.08 * (lx < hcx - 8))
        put(brim, "plush", np.clip(0.10 + 0.30 * np.clip((hcx - lx) / 34, 0, 1) + 0.15 * (ly < brim_y - 0.5), 0, 1))
        shadow = (face | hair) & (ly > 84) & (ly < 87.5)
        put(shadow & face, "skinr", 0.25)


def portraits(seed=1882):
    rng = np.random.default_rng(seed)
    cv = Canvas()
    cv.put(np.ones((H, W), bool), "line", np.zeros((H, W)))
    for who in PANELS:
        panel(cv, rng, who)
    out = cv.render(vignette=False, solid=("hair", "plush", "felt", "wool"))
    # a tintype's oval edge on each panel (AR-20's dither, drawn round the panel)
    ys, xs = np.mgrid[0:H, 0:W]
    thr = BAYER[ys % 4, xs % 4]
    dark = np.ones((H, W))
    for ox, oy in PANELS.values():
        r = np.sqrt(((xs - ox - PW / 2) / (PW / 2)) ** 2 + ((ys - oy - PH / 2) / (PH / 2)) ** 2)
        dark = np.minimum(dark, np.clip((r - 0.78) / 0.25, 0, 1) ** 1.3)
    out[dark > thr] = 0
    return out


def have_photos():
    return all(os.path.exists(os.path.join(REFS, n)) for n, _, _ in PHOTOS.values())


if __name__ == "__main__":
    Image.fromarray(portraits()).resize((W * 3, H * 3), Image.NEAREST).save("/tmp/pt/r4.png")
