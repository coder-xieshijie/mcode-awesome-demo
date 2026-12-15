#!/usr/bin/env python3
"""Tile rendered stills into a single JPEG contact sheet: tile.py out.jpg cols cell_w img1 img2 ..."""
import sys
from PIL import Image

out, cols, cell_w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
cell_h = round(cell_w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cell_w * cols, cell_h * rows), (12, 10, 8))
for i, im in enumerate(ims):
    sheet.paste(im.resize((cell_w, cell_h), Image.LANCZOS), ((i % cols) * cell_w, (i // cols) * cell_h))
sheet.save(out, quality=86, optimize=True)
print('wrote', out, sheet.size)
