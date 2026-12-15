"""Paints Leo's blue neckerchief out of a cut-out (for the opening film, before he puts it on).
Usage: python3 unscarf.py SRC.png DST.png"""
import sys, cv2, numpy as np
from PIL import Image
src, dst = sys.argv[1:3]
im = np.array(Image.open(src).convert('RGBA'))
rgb = im[..., :3].copy(); a = im[..., 3]
h = im.shape[0]
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
blue = ((hsv[..., 0] >= 95) & (hsv[..., 0] <= 130) & (hsv[..., 1] > 70) & (hsv[..., 2] > 35) & (a > 24))
ys = np.where(a > 24)[0]; top, bottom = ys.min(), ys.max()
blue[:top + int((bottom - top) * .28)] = False          # below the chin only: his eyes are blue too
blue = blue.astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(blue)
keep = np.zeros_like(blue)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 150: keep[lab == i] = 1
grown = cv2.dilate(keep, np.ones((7, 7), np.uint8))
dark = (hsv[..., 2] < 110) & (a > 24)
mask = cv2.dilate((keep | (grown & dark)).astype(np.uint8), np.ones((3, 3), np.uint8))
base = rgb.copy(); base[a <= 24] = (236, 226, 204)
filled = cv2.inpaint(base, mask * 255, 9, cv2.INPAINT_TELEA)
out = im.copy(); out[..., :3][mask > 0] = filled[mask > 0]
# cloth that stuck out past the body (the knot's ends) becomes see-through
body = (a > 24) & (mask == 0)
for y in np.where(mask.any(axis=1))[0]:
    win = body[max(0, y - 14):y + 15]
    cols = np.where(win.any(axis=0))[0]
    if len(cols):
        row = mask[y] > 0
        xs = np.arange(row.size)
        out[y, :, 3][row & ((xs < cols.min()) | (xs > cols.max()))] = 0
Image.fromarray(out).save(dst)
print(dst, int(mask.sum()), 'pixels painted')
# close small notches the cloth left at the neck's edges, colouring them from their surroundings
fin = np.array(Image.open(dst))
solid = (fin[..., 3] > 24).astype(np.uint8)
closed = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
gap = ((closed > 0) & (solid == 0) & (mask > 0 if False else np.ones_like(solid, bool)))
band = np.zeros_like(solid); rows = np.where(mask.any(axis=1))[0]; band[rows.min():rows.max() + 1] = 1
gap = (gap & (band > 0)).astype(np.uint8)
rgb2 = fin[..., :3].copy(); rgb2[solid == 0] = (236, 226, 204)
fill2 = cv2.inpaint(rgb2, gap * 255, 7, cv2.INPAINT_TELEA)
fin[..., :3][gap > 0] = fill2[gap > 0]; fin[..., 3][gap > 0] = 255
Image.fromarray(fin).save(dst)
print(' closed', int(gap.sum()), 'notch pixels')
