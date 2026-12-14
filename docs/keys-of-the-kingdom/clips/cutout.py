"""Cut single figures out of the white design sheets as transparent PNGs.

Usage: python3 cutout.py SHEET_DIR OUT_DIR PREVIEW_PNG
"""
import sys
import numpy as np
from PIL import Image, ImageDraw

sheet_dir, out_dir, preview_path = sys.argv[1:4]

# (sheet, figure index left to right, output name, mirror?)
JOBS = [
    ('sheet-lamb.png', 0, 'lamb-stand.png', False),       # standing, facing left
    ('sheet-lamb.png', 2, 'lamb-scared.png', True),       # huddled; flipped to face left
    ('sheet-leo-cub.png', 1, 'leo-cub-idle.png', False),  # three-quarter view facing right
    ('sheet-barnabas.png', 1, 'barnabas-stand.png', True),  # three-quarter view; flipped to face left
    ('sheet-parents.png', 1, 'parents-wave.png', True),   # three-quarter pair; flipped to face right
]


def spread(seed, allowed):
    """Grows seed through allowed pixels (4-connected) until it stops changing."""
    cur = seed & allowed
    while True:
        g = cur.copy()
        g[1:] |= cur[:-1]; g[:-1] |= cur[1:]; g[:, 1:] |= cur[:, :-1]; g[:, :-1] |= cur[:, 1:]
        g &= allowed
        if (g == cur).all():
            return cur
        for _ in range(15):  # several cheap steps between checks
            n = g.copy()
            n[1:] |= g[:-1]; n[:-1] |= g[1:]; n[:, 1:] |= g[:, :-1]; n[:, :-1] |= g[:, 1:]
            g = n & allowed
        cur = g


def cut(path):
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    h, w, _ = rgb.shape
    lo, hi = rgb.min(2), rgb.max(2)
    cand = (lo >= 238) & (hi - lo <= 10)
    edge = np.zeros_like(cand)
    edge[0] = edge[-1] = True; edge[:, 0] = edge[:, -1] = True
    bg = spread(edge, cand)
    # Enclosed patches of pure background (between an arm and the body, say).
    # Only patches holding a solid 15 x 15 block count, so eye highlights are skipped.
    strict = (lo >= 248) & (hi - lo <= 4) & ~bg
    core = strict.copy()
    for _ in range(7):
        c = core.copy()
        c[1:] &= core[:-1]; c[:-1] &= core[1:]; c[:, 1:] &= core[:, :-1]; c[:, :-1] &= core[:, 1:]
        core = c
    patches = spread(core, strict)
    bg |= patches
    holes = int(core.sum())
    # Soft edge: a thin ring next to the background gets partial alpha from how light it is.
    def grow(b):
        g = b.copy()
        g[1:] |= b[:-1]; g[:-1] |= b[1:]; g[:, 1:] |= b[:, :-1]; g[:, :-1] |= b[:, 1:]
        return g
    ring1 = grow(bg) & ~bg
    ring2 = grow(bg | ring1) & ~(bg | ring1) & (lo >= 215) & (hi - lo <= 30)
    alpha = np.where(bg, 0.0, 1.0)
    ring = ring1 | ring2
    est = np.clip((255 - rgb.mean(2)) / 175, 0, 1)
    alpha[ring] = est[ring]
    alpha[alpha < .04] = 0
    a3 = np.maximum(alpha, 1e-3)[..., None]
    color = np.clip((rgb - (1 - a3) * 255) / a3, 0, 255)
    color[~ring] = rgb[~ring]
    out = np.dstack([color, alpha * 255]).round().astype(np.uint8)
    return out, holes


def figures(rgba, min_gap=10):
    solid = (rgba[..., 3] > 30).any(0)
    runs, start, gap = [], None, 0
    for x, s in enumerate(solid):
        if s:
            if start is None:
                start = x
            gap = 0
            end = x
        elif start is not None:
            gap += 1
            if gap >= min_gap:
                runs.append((start, end)); start = None
    if start is not None:
        runs.append((start, end))
    return [r for r in runs if r[1] - r[0] > 40]


cache, made = {}, []
for sheet, index, name, mirror in JOBS:
    if sheet not in cache:
        cache[sheet] = cut(f'{sheet_dir}/{sheet}')
        print(sheet, 'figures at', figures(cache[sheet][0]), 'holes', cache[sheet][1])
    rgba = cache[sheet][0]
    x0, x1 = figures(rgba)[index]
    part = rgba[:, x0:x1 + 1]
    rows = np.nonzero((part[..., 3] > 30).any(1))[0]
    part = part[max(0, rows[0] - 4):rows[-1] + 5]
    part = np.pad(part, ((0, 0), (4, 4), (0, 0)))
    im = Image.fromarray(part, 'RGBA')
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(f'{out_dir}/{name}', optimize=True)
    made.append((name, im))
    print(name, im.size)

# Preview on dark blue and on magenta to spot white halos or holes.
H = 360
tiles = []
for name, im in made:
    s = H / im.height
    tiles.append(im.resize((max(1, round(im.width * s)), H), Image.LANCZOS))
W = sum(t.width for t in tiles) + 20 * (len(tiles) + 1)
sheet = Image.new('RGBA', (W, H * 2 + 60), (30, 38, 80, 255))
ImageDraw.Draw(sheet).rectangle([0, H + 30, W, H * 2 + 60], fill=(200, 40, 160, 255))
x = 20
for t in tiles:
    sheet.alpha_composite(t, (x, 15)); sheet.alpha_composite(t, (x, H + 45)); x += t.width + 20
sheet.convert('RGB').save(preview_path)
