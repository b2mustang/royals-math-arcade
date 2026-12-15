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
# leo-side-noscarf is leo-side.png run through unscarf.py; leo-legs is leo-front.png cropped to its
# bottom 26% and x 70-310 (knees down, both paws whole), with the tail and hands erased, for the
# film's feet close-up.
SPRITES = {
    'leo-cub-idle': (assets, 150, 1), 'leo-side': (extra, 150, 1), 'leo-front': (extra, 150, 0),
    'lamb-stand': (assets, 62, -1), 'lamb-scared': (assets, 62, -1), 'lamb-other': (extra, 62, 1),
    'barnabas-stand': (assets, 255, -1), 'barnabas-side': (extra, 255, 1), 'barnabas-front': (extra, 255, 0),
    'parents-wave': (assets, 215, 1),
    'leo-side-noscarf': (extra, 150, 1), 'leo-legs': (extra, 150, 0),
    'neckerchief': (extra, 100, 0), 'leo-arm-reach': (extra, 100, 0),
}

# Actors: (sprite, x, feet y, facing[, size]), listed back to front.
FRAMES = {
    # Wide shot at the end of the night, right after the opening film: Leo and the lambs stand on
    # the road where beat 2 (the same left edge, closer in) picks them up, so beat 1 barely moves
    # them. The game darkens it to night and brightens it to dawn as the player types.
    'ch1-b01-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (160, 0, 935),
                      'actors': [('lamb-stand', 388, 454, -1), ('lamb-stand', 507, 461, -1),
                                 ('lamb-stand', 438, 464, -1), ('leo-cub-idle', 262, 470, 1),
                                 ('lamb-stand', 560, 472, -1)]},
    # The same moment as the end of beat 1, closer in.
    'ch1-b02-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (150, 165, 640),
                      'actors': [('lamb-stand', 388, 454, -1), ('lamb-stand', 507, 461, -1),
                                 ('lamb-stand', 438, 464, -1), ('leo-cub-idle', 262, 470, 1),
                                 ('lamb-stand', 560, 472, -1)]},
    # The knights come down the road from the left; Leo turns to watch.
    # The last frame of beat 5, with the bear knight arriving on the road by the barn, so the
    # cut into the knights' beat changes nothing else.
    'ch1-b06-start': {'plate': 'ch1-b05-last.png', 'actors': [('barnabas-side', 232, 302, 1, 176)]},
    # Wide shot before the storm: the storm rolls in during the clip.
    # Wide shot before the storm, with Leo and the lambs where beat 8 leaves them (measured from
    # its last frame) and Leo still holding his flag. Same window as beat 1, so the farm reads the same.
    'ch1-b09-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (160, 0, 935),
                      'actors': [('lamb-stand', 550, 502, -1, 1.3), ('lamb-stand', 504, 506, -1, 1.3),
                                 ('lamb-stand', 462, 509, -1, 1.3), ('lamb-stand', 419, 510, -1, 1.3),
                                 ('leo-cub-idle', 677, 520, -1, 1.1)],
                      'props': [('flag', (477, 462), (472, 327), (475, 409, 5), .75)]},
    'ch1-b11-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (560, 165, 640), 'grade': 'storm',
                      'actors': [('lamb-other', 960, 482, 1), ('leo-side', 720, 486, 1)]},
    # The last frame of beat 11 (Leo holding the lamb he caught), with the last lamb by the bush.
    'ch1-b12-start': {'plate': 'ch1-b11-last.png', 'tint': (110, 112, 135),
                      'actors': [('lamb-scared', 660, 352, -1, 66)]},
    'ch1-b12-start-v1': {'bg': 'ch1-farm-dawn.jpg', 'view': (700, 200, 560), 'grade': 'storm',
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
    # Leo and his flag where beat 23 leaves them (measured from its last frame), seen wider.
    'ch1-b24-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (310, 0, 935), 'grade': 'night',
                      'actors': [('leo-side', 523, 477, 1)],
                      'props': [('flag', (304, 421), (303, 287), None, .684)]},
    # The ravine: the last frame of the camera move from the farm, with Leo and the lamb
    # placed in frame pixels (x, feet y, facing, height in pixels) and darkened for the storm.
    'ch1-b14-start': {'plate': 'ch1-ravine-pan-last.png', 'tint': (112, 120, 165),
                      'actors': [('lamb-scared', 462, 266, -1, 46), ('leo-cub-idle', 165, 458, 1, 205)]},
    # Right edge of the farm in the storm, for a camera move toward the ravine.
    # Opening film. The farm with nobody in it, centred on the cottage: Wan opens the door and
    # pushes in, then carries on inside, and those clips' last frames become the indoor plates.
    'ch1-intro-pan1-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (40, 150, 600)},
    # Closer in on the cottage front, for a clip that opens the door and goes through it.
    'ch1-intro-pan2-start': {'bg': 'ch1-farm-dawn.jpg', 'view': (66, 215, 360)},
    # Film shot 1: the floor by Leo's bed (the last frame of ch1-intro-pan5-v1). His legs, knees
    # down, hang over the quilt with the knees above the frame; his paws drop to the rug.
    'ch1-intro-1-start-v1': {'plate': 'ch1-intro-floor.png', 'tint': (205, 190, 175), 'shadow': False,
                             'actors': [('leo-legs', 470, 222, 0, 245)]},
    # Second try. The first never quite put his paws on the floor, so this picture has them planted
    # on the rug: Wan lifts them up out of the frame and the clip is played backwards, ending here.
    'ch1-intro-1-land': {'plate': 'ch1-intro-floor.png', 'tint': (205, 190, 175),
                         'actors': [('leo-legs', 493, 340, 0, 362)]},
    # And a forward try with the paws just above the rug.
    'ch1-intro-1-low': {'plate': 'ch1-intro-floor.png', 'tint': (205, 190, 175), 'shadow': False,
                        'actors': [('leo-legs', 470, 312, 0, 334)]},
    # Film shot 2: Leo's attic room (the last frame of ch1-intro-pan4-v2). He stands by the
    # wardrobe without his neckerchief, which he takes out and puts on; the stair post stays in front.
    'ch1-intro-2-start': {'plate': 'ch1-intro-bedroom.png', 'front': [(507, 350, 533, 480)], 'tint': (160, 146, 138),
                          'actors': [('leo-side-noscarf', 476, 402, 1, 175)]},
    # Film shot 2, second version: a close look inside the wardrobe (ch1-intro-pan6-v1's last frame,
    # with the tie Wan draped on a shirt painted out by wardrobe_plate.py). Leo's own neckerchief
    # hangs over a hanger and his paw reaches up from below to grab it.
    'ch1-intro-2c-start': {'plate': 'ch1-intro-wardrobe.png', 'tint': (158, 146, 140), 'shadow': False,
                           'actors': [('neckerchief', 612, 272, 0, 142)]},
    'ch1-intro-2b-start': {'plate': 'ch1-intro-wardrobe.png', 'tint': (158, 146, 140), 'shadow': False,
                           'actors': [('neckerchief', 612, 272, 0, 142), ('leo-arm-reach', 470, 560, 0, 320)]},
    # Film shot 3: the kitchen (frame 30 of ch1-intro-pan3-v2). Leo is partway down the stairs;
    # Mom and Dad stand behind the table, whose top is put back in front of them.
    'ch1-intro-3-start': {'plate': 'pan3v2-f30.png', 'front': [(216, 238, 440, 300), (204, 236, 218, 300)],
                          'tint': (190, 172, 158),
                          'actors': [('parents-wave', 262, 330, 1, 215), ('leo-cub-idle', 537, 156, 1, 140)]},
    # Film shot 4: a frame from the door camera move (ch1-intro-pan2-v1, frame 36) with the door
    # open. Leo steps out onto the doorstep and the lambs come up the path to meet him.
    'ch1-intro-4-start': {'plate': 'pan2v1-f36.png',
                          'actors': [('leo-cub-idle', 425, 352, 1, 135), ('lamb-stand', 745, 400, -1, 63),
                                     ('lamb-stand', 610, 404, -1, 64), ('lamb-other', 682, 420, -1, 68),
                                     ('lamb-stand', 795, 428, -1, 70)]},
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
        if spec.get('shadow', True):  # dangling legs cast no shadow at their feet
            d.ellipse([x - rw, y - rw * 0.18, x + rw, y + rw * 0.18], fill=(10, 10, 20, 90))
        im = sprite(name, face, height / SPRITES[name][1])
        layer.alpha_composite(im, (round(x - im.width / 2), round(y - im.height)))
    tint = np.array(spec.get('tint', (255, 255, 255)), float) / 255
    a = np.asarray(layer, float)
    a[..., :3] *= tint
    frame.alpha_composite(shadows.filter(ImageFilter.GaussianBlur(3)))
    frame.alpha_composite(Image.fromarray(a.astype('uint8')))
    # Pieces of the plate that stand in front of the actors (a table top, a stair post), put back on top.
    plate = Image.open(f"{out}/{spec['plate']}").convert('RGBA')
    for box in spec.get('front', []):
        frame.paste(plate.crop(box), box[:2])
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


def draw_flag(frame, bottom, top, grip=None, size=1):
    """A small blue flag on a wooden pole from bottom (x, y) to top (x, y), in frame
    pixels. With grip (x, y, r), the picture inside that circle is put back on top,
    so a paw there holds the pole. size scales the pole and cloth (1 suits a close view)."""
    k = 4  # draw large, then shrink, for smooth edges
    layer = Image.new('RGBA', (W * k, H * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ink, wood, blue, light = (40, 28, 30, 255), (128, 86, 48, 255), (58, 92, 186, 255), (104, 140, 222, 255)
    (bx, by), (tx, ty) = [(x * k, y * k) for x, y in (bottom, top)]
    k2 = k * size
    d.line([(bx, by), (tx, ty)], fill=ink, width=max(2, round(7 * k2)))
    d.line([(bx, by), (tx, ty)], fill=wood, width=max(1, round(4 * k2)))
    fw, fh = 50 * k2, 32 * k2
    wave = [(tx, ty + 4 * k2), (tx + fw * .5, ty - 4 * k2), (tx + fw, ty + 6 * k2),
            (tx + fw * .9, ty + fh * .5), (tx + fw, ty + fh + 4 * k2),
            (tx + fw * .5, ty + fh - 6 * k2), (tx - 4 * k2, ty + fh)]
    d.polygon(wave, fill=blue, outline=ink, width=max(1, round(2 * k2)))
    d.line([(tx + 6 * k2, ty + 8 * k2), (tx + fw * .45, ty + 2 * k2)], fill=light, width=max(1, round(3 * k2)))
    d.ellipse([tx - 5 * k2, ty - 9 * k2, tx + 5 * k2, ty + 1 * k2], fill=(222, 180, 60, 255), outline=ink, width=max(1, round(2 * k2)))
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
