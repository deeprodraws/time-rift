# python tools/blender/look.py FOLDER OUT w h part... : stacks the raw layers to judge them before they become pixels
import sys
from PIL import Image
S, o, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); im = Image.new('RGBA', (w, h), '#6a6480')
for p in sys.argv[5:]: im.alpha_composite(Image.open(f'{S}/{p}.png').convert('RGBA').resize((w, h)))
im.convert('RGB').save(o)
