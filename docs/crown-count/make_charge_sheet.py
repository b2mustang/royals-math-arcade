"""Build Crown Count's charge-up sheet: 60 frames (10 x 6) of 320 x 320, played at 30 fps for the 2-second wind-up
before the Crown Breaker picture (see syncFinale in dist/crown-game.mjs).

Leo's six cut-out sword poses come from dist/assets/leo-charge-loop.webp. Each frame is composed at the poses' own
520 px size (feet on the line at y = 474, 91% down, where the game expects them) and scaled down to the cell.

    python3 docs/crown-count/make_charge_sheet.py dist/assets/leo-charge-loop.webp dist/assets/leo-charge-30fps.webp [preview-prefix] [quality]
"""
import math
import random
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
PREVIEW = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else None
S, CELL, COLS, ROWS, FPS = 520, 320, 10, 6, 30
FEET_Y = 474
GOLD, PALE, WHITE = (255, 206, 72), (255, 243, 176), (255, 255, 255)

src = Image.open(SRC)
poses = []
for i in range(src.n_frames):
    src.seek(i)
    poses.append(src.convert('RGBA').copy())

# Key poses in order: ready, crouch, pull back low, pull back high, sword raised (charging), slash.
TIMELINE = [(0, 0, 9), (1, 9, 16), (3, 16, 23), (2, 23, 29), (4, 29, 54), (5, 54, 60)]
CHARGE_START, RELEASE = 29, 54
# Sword blade (hilt end to tip) in the charging and slash poses, in pose pixels.
BLADE = {4: ((170, 78), (241, 33)), 5: ((367, 217), (483, 113))}


def pose_at(f):
    for pose, start, end in TIMELINE:
        if start <= f < end:
            return pose, f - start, end - start
    raise ValueError(f)


def place(img, scale=1.0, dx=0.0, dy=0.0):
    """Scale a pose about the point between its feet, then shift it."""
    if scale == 1 and dx == 0 and dy == 0:
        return img
    cx, cy = 262, FEET_Y
    a, b = 1 / scale, 0
    inv = (a, b, cx - a * (cx + dx), b, a, cy - a * (cy + dy))
    return img.transform((S, S), Image.AFFINE, inv, resample=Image.BICUBIC)


def tint(alpha, color, strength):
    """A flat colour layer whose opacity follows a mask."""
    layer = Image.new('RGBA', (S, S), color + (0,))
    layer.putalpha(alpha.point(lambda v: int(v * strength)))
    return layer


def star(draw, x, y, r, color, thin=0.22):
    draw.polygon([(x, y - r), (x + r * thin, y - r * thin), (x + r, y), (x + r * thin, y + r * thin),
                  (x, y + r), (x - r * thin, y + r * thin), (x - r, y), (x - r * thin, y - r * thin)], fill=color)


rng = random.Random(7)
# Sparks drawn in toward the raised sword while Leo charges.
SPARKS = []
for k in range(34):
    born = CHARGE_START - 6 + rng.random() * (RELEASE - CHARGE_START)
    # Mostly from the sides and below, so they stay inside the frame.
    ang = math.pi * (0.1 + 0.8 * rng.random()) if rng.random() < .7 else math.pi * (-0.15 + 0.3 * rng.random()) + math.pi * rng.choice([0, 1])
    SPARKS.append(dict(born=born, life=7 + rng.random() * 5, ang=ang, dist=110 + rng.random() * 110,
                       size=9 + rng.random() * 9, white=rng.random() < .4))
# Pebbles that lift off the ground around his feet as the power builds.
PEBBLES = []
for k in range(9):
    PEBBLES.append(dict(x=70 + rng.random() * 380, born=CHARGE_START - 4 + rng.random() * 14, speed=3 + rng.random() * 3.5,
                        size=5 + rng.random() * 7, spin=rng.random() * 6, tone=rng.choice([(122, 98, 84), (150, 128, 112), (98, 80, 70)])))


def energy_at(f):
    """0 at the start, a little while Leo gets ready, then rising fast through the charge."""
    if f < CHARGE_START:
        return 0.12 * f / CHARGE_START
    if f < RELEASE:
        t = (f - CHARGE_START) / (RELEASE - CHARGE_START)
        return 0.12 + 0.88 * (1 - (1 - t) ** 2)
    return 1.0


def frame(f):
    pose, i, n = pose_at(f)
    e = energy_at(f)
    # Each new pose lands with a little pop; the ready pose breathes; the charging pose trembles harder and harder.
    pop = 1 + 0.035 * max(0, 1 - i / 3) if f > 0 else 1
    scale, dx, dy = 0.86 * pop, 0.0, 0.0
    if pose == 0:
        scale *= 1 + 0.006 * math.sin(f / 9 * math.pi)
    if pose == 4:
        t = i / (n - 1)
        shake = 0.6 + 3.4 * t * t
        dx = shake * (1 if (f // 2) % 2 else -1)
        dy = -shake * 0.35 * (1 if (f // 2 + 1) % 2 else -1)
    if pose == 5:
        dx = 10 * min(1, i / 2)
    leo = place(poses[pose], scale, dx, dy)

    def pt(x, y):
        # Where a point of the pose drawing lands after the pop, tremble or lunge.
        return 262 + dx + scale * (x - 262), FEET_Y + dy + scale * (y - FEET_Y)
    mask = leo.getchannel('A')
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))

    # Aura: a soft gold halo the shape of Leo, growing with the energy.
    if e > 0.02:
        halo = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(10 + 14 * e))
        canvas.alpha_composite(tint(halo, GOLD, min(1, 0.25 + 0.95 * e) * min(1, e * 4)))
        if e > 0.35:
            flicker = 0.85 + 0.15 * math.sin(f * 2.3)
            outer = mask.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(26))
            canvas.alpha_composite(tint(outer, PALE, (e - 0.35) * 0.7 * flicker))

    # Rising pebbles behind Leo.
    d = ImageDraw.Draw(canvas)
    for p in PEBBLES:
        age = f - p['born']
        if age < 0 or f >= RELEASE + 2:
            continue
        y = FEET_Y - 2 - age * p['speed'] - math.sin(age * 0.4 + p['spin']) * 3
        if y < 300:
            continue
        r = p['size'] * (1 - max(0, (FEET_Y - y - 120) / 60) * 0.5)
        x = p['x'] + math.sin(age * 0.3 + p['spin']) * 4
        d.polygon([(x - r, y), (x - r * .3, y - r * .8), (x + r * .7, y - r * .55), (x + r, y + r * .2), (x + r * .1, y + r * .7)],
                  fill=p['tone'] + (255,), outline=(255, 214, 110, 255))

    canvas.alpha_composite(leo)

    # A light rim round Leo's outline once the charge is strong.
    if e > 0.45:
        rim = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(5)), mask).filter(ImageFilter.GaussianBlur(1.2))
        canvas.alpha_composite(tint(rim, PALE, min(1, (e - 0.45) * 2.2)))

    # The blade glows gold, then white-hot; a glint runs up it.
    if pose in BLADE and (pose == 5 or e > 0.2):
        (x0, y0), (x1, y1) = pt(*BLADE[pose][0]), pt(*BLADE[pose][1])

        def at(u):
            return x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
        glow = Image.new('L', (S, S), 0)
        gd = ImageDraw.Draw(glow)
        gd.line([at(0.05), at(1.0)], fill=255, width=12)
        strength = (e - 0.2) / 0.8 if pose == 4 else max(0, 1 - i / 4)
        canvas.alpha_composite(tint(glow.filter(ImageFilter.GaussianBlur(9)), GOLD, min(1, strength * 1.1)))
        canvas.alpha_composite(tint(glow.filter(ImageFilter.GaussianBlur(2.5)), PALE, strength * 0.55))
        d = ImageDraw.Draw(canvas)
        if pose == 4:
            u = ((f - CHARGE_START) % 8) / 8
            gx, gy = at(0.15 + 0.85 * u)
            star(d, gx, gy, 7 + 6 * e, WHITE + (int(235 * strength),))
            tx, ty = at(1.0)
            pulse = 0.75 + 0.25 * math.sin(f * 1.7)
            star(d, tx + 2, ty - 2, (10 + 22 * e) * pulse, PALE + (int(255 * strength),), 0.16)
            star(d, tx + 2, ty - 2, (5 + 10 * e) * pulse, WHITE + (255,), 0.2)

    # Sparks fly in toward the sword tip (or the chest before the sword is raised).
    d = ImageDraw.Draw(canvas)
    target = pt(*BLADE[4][1]) if pose == 4 else pt(262, 220)
    for s in SPARKS:
        age = (f - s['born']) / s['life']
        if not 0 <= age < 1 or f >= RELEASE:
            continue
        k = 1 - (1 - age) ** 2
        r = s['dist'] * (1 - k)
        x, y = target[0] + math.cos(s['ang']) * r, target[1] + math.sin(s['ang']) * r * 0.8
        tail = 30 * (1 - age)
        tx, ty = x + math.cos(s['ang']) * tail, y + math.sin(s['ang']) * tail * 0.8
        color = WHITE if s['white'] else PALE
        d.line([(x, y), (tx, ty)], fill=GOLD + (int(200 * (1 - age * .5)),), width=4)
        d.line([(x, y), (tx, ty)], fill=color + (int(230 * (1 - age * .5)),), width=2)
        star(d, x, y, s['size'] * (0.6 + 0.4 * (1 - age)), color + (255,))

    # The release: a white flash on Leo and a burst at the sword tip.
    if pose == 5:
        flash = max(0, 1 - i / 2)
        if flash:
            canvas.alpha_composite(tint(mask, WHITE, 0.3 * flash))
        tip = pt(*BLADE[5][1])
        if i < 3:
            rr = 16 + i * 10
            ring = Image.new('L', (S, S), 0)
            ImageDraw.Draw(ring).ellipse([tip[0] - rr, tip[1] - rr, tip[0] + rr, tip[1] + rr], outline=255, width=7 - 2 * i)
            canvas.alpha_composite(tint(ring.filter(ImageFilter.GaussianBlur(1.5)), PALE, 1 - i / 3))
        d = ImageDraw.Draw(canvas)
        star(d, tip[0] + 4, tip[1] - 4, 46 * max(0.25, 1 - i / 5), WHITE + (int(255 * max(0, 1 - i / 6)),), 0.13)
    return canvas


sheet = Image.new('RGBA', (CELL * COLS, CELL * ROWS), (0, 0, 0, 0))
for f in range(COLS * ROWS):
    cell = frame(f).resize((CELL, CELL), Image.LANCZOS)
    sheet.paste(cell, ((f % COLS) * CELL, (f // COLS) * CELL))
sheet.save(OUT, 'WEBP', quality=int(sys.argv[4]) if len(sys.argv) > 4 else 66, alpha_quality=70, method=6)
print('saved', OUT, sheet.size)

if PREVIEW:
    # The sheet over the game's blue, to look at, and an animated preview at real speed.
    bg = Image.new('RGBA', sheet.size, (23, 62, 134, 255))
    bg.alpha_composite(sheet)
    bg.convert('RGB').save(PREVIEW + '-sheet.jpg', quality=85)
    frames = []
    for f in range(COLS * ROWS):
        c = bg.crop(((f % COLS) * CELL, (f // COLS) * CELL, (f % COLS + 1) * CELL, (f // COLS + 1) * CELL))
        frames.append(c.convert('RGB'))
    frames[0].save(PREVIEW + '-anim.webp', save_all=True, append_images=frames[1:], duration=int(1000 / FPS), loop=0, quality=85)
    print('preview written')
