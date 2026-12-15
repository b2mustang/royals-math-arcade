"""Builds the wardrobe close-up plate for the opening film from ch1-intro-pan6-v1's last frame:
paints out the blue tie Wan draped on a shirt (filling it with the plaid beside it), and cuts
Leo's own neckerchief and forearm out of his pictures for compose_frames.py.
Usage: python3 wardrobe_plate.py LEO_IDLE.png SPRITE_DIR OUT_DIR"""
import sys, cv2, numpy as np
from PIL import Image
idle, sprites, out = sys.argv[1:4]

# 1. the plate: fill the blue tie row by row with the shirt just to its left
im = np.array(Image.open(f'{out}/ch1-intro-wardrobe-raw.png').convert('RGB'))
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
blue = (hsv[..., 0] >= 95) & (hsv[..., 0] <= 135) & (hsv[..., 1] > 60)
blue[:, :530] = False; blue[:, 700:] = False; blue[:120] = False; blue[420:] = False
mask = cv2.dilate(blue.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
fill = im.copy()
for y in np.where(mask.any(axis=1))[0]:
    xs = np.where(mask[y])[0]; w = xs.max() - xs.min() + 1
    for x in xs:
        fill[y, x] = im[y, max(0, x - w - 6)]
soft = cv2.GaussianBlur(fill, (5, 5), 0)
edge = cv2.dilate(mask.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
fill[edge & ~mask] = soft[edge & ~mask]
Image.fromarray(fill).save(f'{out}/ch1-intro-wardrobe.png')
print('plate: painted', int(mask.sum()), 'pixels')

# 2. Leo's neckerchief, as he wears it (knotted), cut from the idle picture below the chin
s = np.array(Image.open(idle).convert('RGBA')); a = s[..., 3]
h2 = cv2.cvtColor(s[..., :3].copy(), cv2.COLOR_RGB2HSV)
b = (h2[..., 0] >= 95) & (h2[..., 0] <= 130) & (h2[..., 1] > 70) & (h2[..., 2] > 35) & (a > 24)
ys = np.where(a > 24)[0]; b[:ys.min() + int((ys.max() - ys.min()) * .28)] = False
n, lab, st, _ = cv2.connectedComponentsWithStats(b.astype(np.uint8))
keep = np.zeros(b.shape, np.uint8)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 150: keep[lab == i] = 1
grown = cv2.dilate(keep, np.ones((5, 5), np.uint8)) > 0
cloth = (keep > 0) | (grown & (h2[..., 2] < 110) & (a > 24))
k = s.copy(); k[..., 3] = np.where(cloth, a, 0)
kim = Image.fromarray(k); kim = kim.crop(kim.getchannel('A').getbbox())
kim.save(f'{sprites}/neckerchief.png'); print('neckerchief', kim.size)
