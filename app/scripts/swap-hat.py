"""Puts one generated portrait's hat on another (AR-26), for Jesse James's locked portrait (CH-02).

Run: python3 app/scripts/swap-hat.py   (Python 3 with Pillow and NumPy; the output is committed)

The owner (2026-12-13) chose the face of test portrait A with the hat of test portrait B. Both were
made in one Retro Diffusion request, so the hat sits in the same place in both. For each column the
hat is the run of dark pixels below the background, from the top down to row 62; inside the union of
both hats every pixel is taken from B, everywhere else from A. No pixel is drawn by hand.
"""

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SAMPLES = ROOT / "docs/samples/cast-tests"
FACE = SAMPLES / "jesse-2026-12-13-a.png"
HAT = SAMPLES / "jesse-2026-12-13-b.png"
OUT = ROOT / "app/assets/art/ch-02-jesse/portrait.png"

DARK = 200  # a pixel whose R+G+B is below this is part of the hat
BG_TOLERANCE = 25  # summed channel difference from the top-left background pixel
MAX_ROW = 62  # the hat never reaches below this row


def hat_mask(a: np.ndarray) -> np.ndarray:
    bg = a[2, 2, :3]
    mask = np.zeros(a.shape[:2], bool)
    for x in range(a.shape[1]):
        y = 0
        while y < MAX_ROW and np.abs(a[y, x, :3] - bg).sum() < BG_TOLERANCE:
            y += 1
        while y < MAX_ROW and a[y, x, :3].sum() < DARK:
            mask[y, x] = True
            y += 1
    return mask


def main() -> None:
    face = np.array(Image.open(FACE).convert("RGBA")).astype(int)
    hat = np.array(Image.open(HAT).convert("RGBA")).astype(int)
    both = hat_mask(face) | hat_mask(hat)
    out = face.copy()
    out[both] = hat[both]
    Image.fromarray(out.astype("uint8")).save(OUT)
    print(f"{OUT.relative_to(ROOT)}: {int(both.sum())} pixels from the hat image")


if __name__ == "__main__":
    main()
