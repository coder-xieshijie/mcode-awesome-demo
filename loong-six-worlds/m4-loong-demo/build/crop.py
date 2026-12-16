import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'shots')
out, f, x, y, w, h = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
im = Image.open(os.path.join(OUT, f)).convert('RGB').crop((x, y, x + w, y + h))
im.save(os.path.join(OUT, out))
print('saved', out, im.size)
