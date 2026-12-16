"""Adult Leo game sprite from the Vision cutout of leo-royal.jpg.
Removes the rock under his feet, fades the back leg where the painting cuts it off, crops, and writes a
right-facing sprite plus a left-facing one whose shield still reads "KH ROYALS"."""
import sys
from PIL import Image, ImageDraw, ImageFilter
src, out_dir = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
W, H = im.size
alpha = im.getchannel('A')
# The rock: everything below a line that runs along the sole of his front foot.
rock = Image.new('L', im.size, 0)
ImageDraw.Draw(rock).polygon([(400, H), (560, 1212), (720, 1148), (836, 1126), (1000, 1124), (1100, 1112), (1116, 1084), (W, 1072), (W, H)], fill=255)
rock = rock.filter(ImageFilter.GaussianBlur(2))
alpha = Image.composite(Image.new('L', im.size, 0), alpha, rock)
# The back leg runs off the bottom of the painting: fade it out just below the front foot's sole.
fade = Image.new('L', im.size, 255)
d = ImageDraw.Draw(fade)
for y in range(1040, H):
    k = max(0, 1 - (y - 1040) / 85)
    d.line([(0, y), (640, y)], fill=int(255 * k))
alpha = Image.composite(alpha, Image.new('L', im.size, 0), fade) if False else Image.fromarray(__import__('numpy').minimum(__import__('numpy').array(alpha), __import__('numpy').array(fade)))
im.putalpha(alpha)
box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
x0, y0, x1, y1 = box
y1 = min(y1, 1130)
im = im.crop((x0, y0, x1, y1))
print('crop', (x0, y0, x1, y1), 'size', im.size, 'front foot x in crop', 970 - x0)
target_h = 440
small = im.resize((round(im.width * target_h / im.height), target_h), Image.LANCZOS)
small.save(out_dir + '/leo-knight-right.webp', 'WEBP', quality=90, method=6)
# Facing left: mirror him, then mirror the shield's emblem back so the letters read the right way.
left = im.transpose(Image.FLIP_LEFT_RIGHT)
ex0, ey0, ex1, ey1 = 930 - x0, 436 - y0, 1200 - x0, 792 - y0
mx0, mx1 = im.width - ex1, im.width - ex0
patch = left.crop((mx0, ey0, mx1, ey1)).transpose(Image.FLIP_LEFT_RIGHT)
soft = Image.new('L', patch.size, 0)
ImageDraw.Draw(soft).rounded_rectangle((10, 6, patch.width - 10, patch.height - 6), radius=40, fill=255)
soft = soft.filter(ImageFilter.GaussianBlur(7))
left.paste(patch, (mx0, ey0), soft)
small = left.resize((round(left.width * target_h / left.height), target_h), Image.LANCZOS)
small.save(out_dir + '/leo-knight-left.webp', 'WEBP', quality=90, method=6)
for name in ['right', 'left']:
    s = Image.open(out_dir + '/leo-knight-' + name + '.webp')
    bg = Image.new('RGBA', s.size, (30, 40, 70, 255)); bg.alpha_composite(s.convert('RGBA'))
    bg.convert('RGB').save('preview-' + name + '.jpg', quality=88)
print('ok')
