"""Build start frames for story clips from background paintings and character cut-outs.

Positions are in game world units (backgrounds are 540 units tall). Each frame is a
16:9 window into the world, rendered at 832 x 480 (Wan 2.2 480p), then given the
light of its moment (storm, sunset, dusk, night) so the clip starts in that mood.

Usage: python3 compose_frames.py ASSET_DIR SPRITE_DIR OUT_DIR [FRAME ...]
  ASSET_DIR   the game's dist/assets/keys (backgrounds and game sprites)
  SPRITE_DIR  extra cut-outs used only for start frames (side and front views)
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

assets, extra, out = sys.argv[1:4]
only = set(sys.argv[4:])
W, H = 832, 480
WORLD_H = 540

# name: (folder, height in world units, facing: 1 right, -1 left, 0 straight on)
SPRITES = {
    'leo-cub-idle': (assets, 150, 1), 'leo-side': (extra, 150, 1), 'leo-front': (extra, 150, 0),
    'lamb-stand': (assets, 62, -1), 'lamb-scared': (assets, 62, -1), 'lamb-other': (extra, 62, 1),
    'barnabas-stand': (assets, 255, -1), 'barnabas-side': (extra, 255, 1), 'barnabas-front': (extra, 255, 0),
    'parents-wave': (assets, 215, 1),
}

# Actors: (sprite, x, feet y, facing[, size]), listed back to front.
FRAMES = {
    'ch1-b01-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (300, 0, 960),
                      'actors': [('lamb-stand', 610, 476, -1), ('lamb-stand', 668, 480, 1),
                                 ('lamb-stand', 735, 474, -1), ('lamb-stand', 800, 478, -1)]},
    'ch1-b02-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (150, 165, 640),
                      'actors': [('leo-cub-idle', 262, 470, 1), ('lamb-stand', 585, 476, -1),
                                 ('lamb-stand', 642, 480, 1), ('lamb-stand', 700, 474, -1),
                                 ('lamb-stand', 752, 478, -1)]},
    # The knights come down the road from the left; Leo turns to watch.
    'ch1-b06-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (100, 165, 640),
                      'actors': [('barnabas-side', 398, 420, 1, .56), ('leo-cub-idle', 560, 482, -1),
                                 ('lamb-stand', 625, 470, -1), ('lamb-other', 675, 476, -1),
                                 ('lamb-stand', 720, 472, -1), ('lamb-stand', 655, 486, -1)]},
    # Wide shot before the storm: the storm rolls in during the clip.
    'ch1-b09-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (300, 0, 960),
                      'actors': [('leo-cub-idle', 560, 480, 1), ('lamb-stand', 640, 474, -1),
                                 ('lamb-stand', 700, 478, 1), ('lamb-stand', 760, 472, -1),
                                 ('lamb-stand', 820, 477, -1)]},
    'ch1-b11-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (560, 165, 640), 'grade': 'storm',
                      'actors': [('lamb-other', 960, 482, 1), ('leo-side', 720, 486, 1)]},
    'ch1-b12-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (700, 200, 560), 'grade': 'storm',
                      'actors': [('lamb-scared', 1150, 452, -1, .9), ('leo-side', 930, 488, 1)]},
    'ch1-b13-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (150, 165, 640), 'grade': 'storm',
                      'actors': [('lamb-stand', 430, 462, -1), ('lamb-stand', 470, 470, -1),
                                 ('lamb-stand', 515, 466, -1), ('leo-cub-idle', 600, 482, -1)]},
    # Leo walks home with the littlest lamb in his arms.
    'ch1-b18-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (150, 165, 640), 'grade': 'storm-light',
                      'actors': [('lamb-stand', 420, 462, 1), ('lamb-other', 465, 470, 1),
                                 ('lamb-stand', 505, 466, 1), ('leo-cub-idle', 640, 484, -1),
                                 ('lamb-other', 630, 425, -1, .8)]},
    'ch1-b19-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (300, 165, 640), 'grade': 'overcast',
                      'actors': [('leo-cub-idle', 470, 482, 1), ('barnabas-stand', 790, 490, -1)]},
    'ch1-b22-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (60, 165, 640), 'grade': 'sunset',
                      'actors': [('parents-wave', 230, 470, 1), ('leo-cub-idle', 450, 480, -1)]},
    'ch1-b23-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (300, 165, 640), 'grade': 'dusk',
                      'actors': [('leo-side', 560, 474, 1)],
                      # Leo holds his little flag (frame pixels: pole x, top, bottom, paw grip).
                      'props': [('flag', (334, 386), (428, 208), (352, 349, 11))]},
    'ch1-b24-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (300, 0, 960), 'grade': 'night',
                      'actors': [('leo-side', 580, 480, 1)]},
    # The ravine: the last frame of the camera move from the farm, with Leo and the lamb
    # placed in frame pixels (x, feet y, facing, height in pixels) and darkened for the storm.
    'ch1-b14-start': {'plate': 'ch1-ravine-pan-last.png', 'tint': (112, 120, 165),
                      'actors': [('lamb-scared', 462, 266, -1, 46), ('leo-cub-idle', 165, 458, 1, 205)]},
    # Right edge of the farm in the storm, for a camera move toward the ravine.
    'ch1-ravine-pan-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (620, 165, 640), 'grade': 'storm'},
}


def sprite(name, face_wanted, scale):
    folder, height, face = SPRITES[name]
    im = Image.open(f'{folder}/{name}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    h = height * scale
    im = im.resize((max(1, round(im.width * h / im.height)), max(1, round(h))), Image.LANCZOS)
    if face and face_wanted and face != face_wanted:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im


def ramp(top, bottom):
    """A vertical gradient of per-channel multipliers, top to bottom."""
    t = np.linspace(0, 1, H)[:, None, None]
    return np.array(top, float) / 255 * (1 - t) + np.array(bottom, float) / 255 * t


def grade(img, kind):
    a = np.asarray(img, float)
    if kind in ('storm', 'storm-light', 'overcast'):
        grey = a.mean(axis=2, keepdims=True)
        sat = {'storm': .55, 'storm-light': .7, 'overcast': .8}[kind]
        a = grey + (a - grey) * sat
        light = {'storm': ramp((88, 96, 132), (128, 134, 160)), 'storm-light': ramp((130, 138, 170), (160, 164, 182)),
                 'overcast': ramp((205, 208, 218), (226, 226, 230))}[kind]
        a = a * light
    elif kind == 'sunset':
        a = a * ramp((255, 168, 128), (250, 206, 168))
        glow = np.zeros_like(a); glow[..., 0] = 40; glow[..., 1] = 16
        a = a + glow * np.linspace(1, .2, H)[:, None, None]
    elif kind == 'dusk':
        a = a * ramp((112, 98, 160), (160, 140, 178))
    elif kind == 'night':
        a = a * ramp((44, 52, 110), (70, 78, 120))
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))


def render_plate(spec):
    """Places actors on a finished 832 x 480 picture, positions and heights in pixels."""
    frame = Image.open(f"{out}/{spec['plate']}").convert('RGBA')
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shadows = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(shadows)
    for name, x, y, face, height in spec['actors']:
        rw = height * (0.55 if 'lamb' in name else 0.3)
        d.ellipse([x - rw, y - rw * 0.18, x + rw, y + rw * 0.18], fill=(10, 10, 20, 90))
        im = sprite(name, face, height / SPRITES[name][1])
        layer.alpha_composite(im, (round(x - im.width / 2), round(y - im.height)))
    tint = np.array(spec.get('tint', (255, 255, 255)), float) / 255
    a = np.asarray(layer, float)
    a[..., :3] *= tint
    frame.alpha_composite(shadows.filter(ImageFilter.GaussianBlur(3)))
    frame.alpha_composite(Image.fromarray(a.astype('uint8'), 'RGBA'))
    return frame.convert('RGB')


def render(spec):
    if 'plate' in spec:
        return render_plate(spec)
    bg = Image.open(f"{assets}/{spec['bg']}").convert('RGB')
    px_per_unit = bg.height / WORLD_H
    x0, y0, view_w = spec['view']
    view_h = view_w * H / W
    box = [round(v * px_per_unit) for v in (x0, y0, x0 + view_w, y0 + view_h)]
    frame = bg.crop(box).resize((W, H), Image.LANCZOS).convert('RGBA')
    scale = W / view_w  # output pixels per world unit
    actors = spec.get('actors', [])
    shadows = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(shadows)
    for name, x, y, face, *size in actors:
        k = scale * (size[0] if size else 1)
        sx, sy = (x - x0) * scale, (y - y0) * scale
        rw = SPRITES[name][1] * k * (0.55 if 'lamb' in name else 0.3)
        d.ellipse([sx - rw, sy - rw * 0.18, sx + rw, sy + rw * 0.18], fill=(40, 30, 20, 70))
    frame.alpha_composite(shadows.filter(ImageFilter.GaussianBlur(3)))
    for name, x, y, face, *size in actors:
        im = sprite(name, face, scale * (size[0] if size else 1))
        sx, sy = (x - x0) * scale, (y - y0) * scale
        frame.alpha_composite(im, (round(sx - im.width / 2), round(sy - im.height)))
    for prop in spec.get('props', []):
        frame = draw_flag(frame, *prop[1:])
    frame = frame.convert('RGB')
    return grade(frame, spec['grade']) if spec.get('grade') else frame


def draw_flag(frame, bottom, top, grip=None):
    """A small blue flag on a wooden pole from bottom (x, y) to top (x, y), in frame
    pixels. With grip (x, y, r), the picture inside that circle is put back on top,
    so a paw there holds the pole."""
    k = 4  # draw large, then shrink, for smooth edges
    layer = Image.new('RGBA', (W * k, H * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink, wood, blue, light = (40, 28, 30, 255), (128, 86, 48, 255), (58, 92, 186, 255), (104, 140, 222, 255)
    (bx, by), (tx, ty) = [(x * k, y * k) for x, y in (bottom, top)]
    d.line([(bx, by), (tx, ty)], fill=ink, width=7 * k)
    d.line([(bx, by), (tx, ty)], fill=wood, width=4 * k)
    fw, fh = 50 * k, 32 * k
    wave = [(tx, ty + 4 * k), (tx + fw * .5, ty - 4 * k), (tx + fw, ty + 6 * k),
            (tx + fw * .9, ty + fh * .5), (tx + fw, ty + fh + 4 * k),
            (tx + fw * .5, ty + fh - 6 * k), (tx - 4 * k, ty + fh)]
    d.polygon(wave, fill=blue, outline=ink, width=2 * k)
    d.line([(tx + 6 * k, ty + 8 * k), (tx + fw * .45, ty + 2 * k)], fill=light, width=3 * k)
    d.ellipse([tx - 5 * k, ty - 9 * k, tx + 5 * k, ty + 1 * k], fill=(222, 180, 60, 255), outline=ink, width=2 * k)
    before = frame.copy()
    frame.alpha_composite(layer.resize((W, H), Image.LANCZOS))
    if grip:
        gx, gy, r = grip
        mask = Image.new('L', (W, H), 0)
        ImageDraw.Draw(mask).ellipse([gx - r, gy - r, gx + r, gy + r], fill=255)
        frame.paste(before, (0, 0), mask.filter(ImageFilter.GaussianBlur(1)))
    return frame


for name, spec in FRAMES.items():
    if only and name not in only:
        continue
    render(spec).save(f'{out}/{name}.png')
    print('wrote', name)
