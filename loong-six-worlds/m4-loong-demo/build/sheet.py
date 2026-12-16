import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'shots')
files = sys.argv[2:]
cols = 2
rows = (len(files) + 1) // 2
sheet = Image.new('RGB', (960 * cols, 540 * rows), (20, 20, 20))
for i, f in enumerate(files):
    im = Image.open(os.path.join(OUT, f)).convert('RGB').resize((960, 540), Image.LANCZOS)
    sheet.paste(im, ((i % cols) * 960, (i // cols) * 540))
sheet.save(os.path.join(OUT, sys.argv[1]))
print('saved', sys.argv[1], sheet.size)
