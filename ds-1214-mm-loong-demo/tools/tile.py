#!/usr/bin/env python3
import sys, os
from PIL import Image, ImageDraw, ImageFont
d = os.path.join(os.path.dirname(__file__), '..', 'out', 'sheet')
times = [l.strip() for l in open(os.path.join(d, 'times.txt')) if l.strip()]
cols = int(sys.argv[1]) if len(sys.argv) > 1 else 3
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(d, '..', 'sheet.jpg')
files = sorted(f for f in os.listdir(d) if f.startswith('s') and f.endswith('.png'))
ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in files]
w, h = ims[0].size
tw = 480; th = int(tw * h / w)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * th), (12, 11, 10))
dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 18)
except Exception: font = ImageFont.load_default()
for i, im in enumerate(ims):
    x = (i % cols) * tw; y = (i // cols) * th
    sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
    label = 't=' + (times[i] if i < len(times) else '?')
    dr.rectangle([x+6, y+6, x+6+len(label)*11+12, y+31], fill=(8, 8, 8))
    dr.text((x+12, y+8), label, fill=(255, 225, 150), font=font)
sheet.save(out, quality=88)
print('sheet', out, sheet.size)
