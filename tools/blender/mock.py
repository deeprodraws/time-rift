# python tools/blender/mock.py OUT FRAME : the finished pixels stacked as the fight shows them, twice the size
import sys, re, json
from PIL import Image
B = json.loads(re.search(r'default (.*);', open('src/bossfight/bosses/ch2boxes.js').read())[1]); D = 'assets/boss/ch2/'; f = int(sys.argv[2]); im = Image.open(D + 'back.png').convert('RGBA')
h = Image.open(D + 'heart.png'); 
def put(n): x, y, w, hh = B[n]; im.alpha_composite(Image.open(D + n + '.png').crop((f * w, 0, f * w + w, hh)), (x, y))
put('storm'); im.alpha_composite(h, (360 - 37, 62 - 37))
for n in ('timur', 'seljuk', 'jurchen', 'dust'): put(n)
im = im.convert('RGB'); o = Image.new('RGB', (1440, 924)); o.paste(im.resize((1440, 504), 0)); [o.paste(im.crop((x, 14, x + 80, 84)).resize((480, 420), 0), (i * 480, 504)) for i, x in enumerate((170, 270, 372))]; o.save(sys.argv[1])
