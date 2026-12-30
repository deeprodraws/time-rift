# python tools/stills/midnightpack.py FOLDER: packs the pictures into assets/minigames/midnight.png and writes where each one is
import glob, json, os, sys
from PIL import Image
P = sorted(((os.path.basename(f)[:-4], Image.open(f).convert('RGBA')) for f in glob.glob(sys.argv[1] + '/mid_*.png')), key=lambda q: (-q[1].height, q[0]))
W, x, y, h, at = 1448, 0, 0, 0, {}
for k, i in P:
    if x + i.width > W: x, y, h = 0, y + h + 1, 0
    at[k] = [x, y, i.width, i.height]; x += i.width + 1; h = max(h, i.height)
o = Image.new('RGBA', (W, y + h))
for k, i in P: o.paste(i, tuple(at[k][:2]))
o.save('assets/minigames/midnight.png', optimize=True)
open('src/minigames/party/midnight-atlas.js', 'w', newline='\n').write('// Where each picture is in assets/minigames/midnight.png. Written by tools/stills/midnightpack.py\nexport const AT = ' + json.dumps(at).replace('"', "'") + ';\n')
print(o.size, os.path.getsize('assets/minigames/midnight.png') // 1024, 'KB', len(at))
