"""Rough collage of the menu's wide scene for one img2img pass (AR-32, round 2 of 2026-12-13's feedback).

From wide.png: the rails and the dust taken out (open prairie instead), the sky's seam blended, the
train and horses moved 14 px left and the depot 14 px right, Jesse untouched. Retro Diffusion
then repaints the whole picture lightly (img2img), so the rough edges here are smoothed there.
"""
import random
from PIL import Image, ImageDraw

random.seed(7)
SRC = 'wide-2026-12-13.png'  # the outpainted wide.png as it was before this repaint (git 56ac623)
W = Image.open(SRC).convert('RGB')
w, h = W.size
src = W.load()

JESSE = [(186, 70), (215, 74), (236, 79), (248, 92), (268, 96), (276, 84), (286, 71), (301, 71), (306, 79),
         (319, 83), (314, 92), (322, 98), (336, 94), (347, 86), (356, 77), (380, 72), (382, 62), (413, 61),
         (412, 79), (386, 81), (372, 84), (358, 92), (354, 100), (340, 102), (326, 110), (322, 118), (336, 126),
         (357, 137), (345, 147), (334, 152), (340, 168), (356, 182), (374, 194), (380, 206), (368, 211),
         (350, 202), (330, 188), (318, 182), (316, 197), (300, 199), (298, 182), (286, 168), (274, 158),
         (270, 140), (274, 118), (266, 108), (248, 104), (236, 103), (230, 96), (216, 93), (186, 96)]
mask = Image.new('L', (w, h), 0)
ImageDraw.Draw(mask).polygon(JESSE, fill=255)
mask.save('jesse-mask.png')
jm = mask.load()

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

out = W.copy()
o = out.load()
HORIZON = 194

# 1. Open prairie below the horizon: the far prairie's colour fading to dark dry grass, with tufts.
far_row = [W.getpixel((x, 188)) for x in range(96, 226)]
far_avg = tuple(sum(p[i] for p in far_row) // len(far_row) for i in range(3))
far = [far_avg]
for y in range(HORIZON, h):
    t = (y - HORIZON) / (h - HORIZON)
    for x in range(w):
        o[x, y] = lerp(far_avg, (70, 38, 26), min(1, t * 1.1))
tufts = [(201, 150, 82), (150, 92, 50), (96, 56, 36), (230, 180, 100)]
for _ in range(900):
    x = random.randrange(w)
    y = random.randrange(HORIZON + 6, h)
    t = (y - HORIZON) / (h - HORIZON)
    ln = 1 + int(t * 6)
    c = lerp(random.choice(tufts), (40, 22, 16), t * 0.5)
    for k in range(ln):
        xx = x + (k // 3) * random.choice((-1, 0, 1))
        if 0 <= xx < w and y - k >= HORIZON:
            o[xx, y - k] = c

# 2. Dust round the depot and under Jesse: sky above the horizon, prairie near it.
def dusty(p):
    r, g, b = p
    return (r + g + b) / 3 > 118 and max(r, g, b) - min(r, g, b) < 95
for y in range(96, HORIZON):
    for x in range(150, w):
        if jm[x, y] or not dusty(src[x, y]):
            continue
        if y < 178:
            o[x, y] = src[min(w - 1, 506 + (y % 5)), y]
        else:
            o[x, y] = far[(x // 7) % len(far)]

# 3. Put back what stands on the ground (dark pixels): boots, horses' legs, wheels, porch.
for (x0, y0, x1, y1) in [(330, 170, 382, 212), (100, 176, 300, 199), (330, 180, 450, 198)]:
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = src[x, y]
            if (r + g + b) / 3 < 70:
                o[x, y] = src[x, y]

# 3b. The train's own distant track: a thin line along the horizon under the train.
for x in range(0, 330):
    if not jm[x, HORIZON]:
        o[x, HORIZON] = (52, 30, 26)
        o[x, HORIZON + 1] = (150, 100, 70)

# 4. The sky's seam (rows 0-50 at x = 256): cross-fade across x 238-274.
for y in range(0, 52):
    a, b = src[236, y], src[276, y]
    for x in range(236, 277):
        o[x, y] = lerp(a, b, (x - 236) / 40)

# 5. Breathing room. Each moved block leaves sky (copied from beside it) behind, and never moves Jesse.
plate = out.copy()
pp = plate.load()
def move(box, dx):
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            tx = x + dx
            if 0 <= tx < w and not jm[tx, y] and not jm[x, y]:
                o[tx, y] = pp[x, y]
    # the strip left behind: a blend between its two new neighbours
    sx0, sx1 = (x1 + dx, x1) if dx < 0 else (x0, x0 + dx)
    for y in range(y0, y1):
        left = o[sx0 - 1, y]
        right = o[sx1, y] if sx1 < w else left
        if jm[sx0 - 1, y]:
            left = right
        if sx1 < w and jm[sx1, y]:
            right = left
        for x in range(sx0, sx1):
            if not jm[x, y]:
                o[x, y] = lerp(left, right, (x - sx0 + 1) / (sx1 - sx0 + 1))
move((344, 88, 470, HORIZON + 4), 14)    # the depot, its fire and smoke
move((96, 106, 272, HORIZON + 10), -14)  # the train, its steam and the horses

out.save('collage.png')
q = out.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
q.save('collage-q.png', optimize=True)
q.resize((w * 3, h * 3), Image.NEAREST).save('collage3x.png')
