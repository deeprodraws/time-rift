# Turns the Canton renders into hard pixel sprites, one sprite pixel = one hero pixel. Needs the ship tools beside it.
#   python canton_pixels.py INDIR OUT.png OUT.js
import sys, os, glob, re, numpy as np
from PIL import Image
D, OUT, JS = sys.argv[1:4]; LINE = (9, 9, 22); hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
KEY = {}; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'canton.py')).read()
for n, a, b, c in re.findall(r"'(\w+)': \(\((\d), (\d), (\d)\)", src): KEY[n] = (int(a), int(b), int(c))
NAMES = list(KEY)
RAMP = dict(pan='0a1626 0f2238 18364c', rib='10243a 1a3e54 2a6072 4c9498 a4dccc', ridge='12283e 1e4458 34687a', plaster='2c5468 5c98a0 a8dccc f8ecc4', brickA='121c34 1a2742 2a3049 48394c 6c4a4e 98624e', brickB='0e172c 16223c 232b44 3e3448 5c4048 82544a',
    wood='1a1228 341c2e 602c30 a04c38', glow='ffbc5c ffbc5c', bar='140f20 241828', lantern='e04830 ff8a50 ffd088', crate='4c1824 88282c b83c34 dc6444', strap='644438 b88c5c f4d090', ball='0a0812 1a1426 34284a 8478a8', cloth='123c30 1f6c4c 38a468 90e498',
    roll='701c5c b43484 ee70b0 ffbcdc', china='7c94c0 c0d4ec ffffff', blue='142a78 2450b8 3c78e8 8cc0ff', gold='b07828 f4c454'); RAMP = {k: hexs(v) for k, v in RAMP.items()}
PROPS = 'crate strap ball cloth roll china blue gold'.split()      # never on a house
PICK = dict(plaster=1.5, bar=1.5, lantern=1.6, strap=1.4, blue=1.3, ball=1.2, rib=1.1)
def one(kind, scale):
    L = np.asarray(Image.open(f'{D}/{kind}_lit.png').convert('RGBA')).astype(np.float32) / 255; M = np.asarray(Image.open(f'{D}/{kind}_mark.png').convert('RGBA')).astype(np.float32) / 255; n = L.shape[0] // scale; fit = lambda a: a.reshape(n, scale, n, scale).mean((1, 3))
    near = ((M[..., None, :3] - np.array(list(KEY.values())) / 2) ** 2).sum(3) + (np.array([k in PROPS for k in NAMES]) * 9 if kind[:4] == 'roof' else 0); near = near.argmin(2); solid = M[..., 3] > .5; lum = (L[..., :3] * [.4, .45, .15]).sum(2); cov, val = [], []
    for i in range(len(NAMES)): m = ((near == i) & solid).astype(np.float32); c = fit(m); cov.append(c); val.append(fit(m * lum) / np.maximum(c, 1e-4))
    cov, val = np.array(cov), np.array(val)
    i = NAMES.index('rib'); w, v = cov[i], cov[i] * val[i]; blur = lambda a: sum(np.roll(a, d, 0) for d in range(-3, 4)); val[i] = blur(v) / np.maximum(blur(w), 1e-4)      # tiles in one row share their light, or the roof sparkles
    on = cov.sum(0) >= .5; part = (cov * np.array([PICK.get(k, 1) for k in NAMES])[:, None, None]).argmax(0); step = np.zeros((n, n), int)
    for i, k in enumerate(NAMES):
        sel = on & (part == i)
        if sel.any(): full = (near == i) & solid; lo, hi = np.percentile(lum[full], [3, 97]); step[sel] = (np.clip((val[i][sel] - lo) / max(.02, hi - lo), 0, .999) * len(RAMP[k])).astype(int)
    for _ in range(2):
        s2 = step.copy()
        for y, x in zip(*np.where(on[1:-1, 1:-1])):
            y += 1; x += 1; m = [step[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if on[y + b, x + a] and part[y + b, x + a] == part[y, x]]
            if len(m) >= 3 and step[y, x] not in m: s2[y, x] = sorted(m)[len(m) // 2]
        step = s2
    px = np.zeros((n, n, 4), np.uint8)
    for i, k in enumerate(NAMES):
        sel = on & (part == i)
        if sel.any(): px[sel, :3] = np.array(RAMP[k])[step[sel]]; px[sel, 3] = 255
    P = np.pad(on, 1); edge = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~on; px[edge] = (*LINE, 255); return px
cells = []
def add(k, px): ys, xs = np.where(px[..., 3] > 0); a, b, c, d = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; m = px.shape[1] // 2; cells.append((k, px[b:d, a:c], px.shape[1] / 2 - a, int(np.where(px[:, m, 3] > 0)[0].min() - b)))
for k in ('opium', 'tea', 'silk', 'vase'): add(k, one(k, 8))
# silver is set by hand: at this size only three big bars with dark seams still read as metal (the Blender pile looked like a cloud)
def silver():
    px = np.zeros((24, 36, 4), np.uint8)
    def bar(x, y):
        for j in range(11):
            top = j < 4; a, b = (3 - j * .5, 13 + j * .5) if top else (1 - (j - 4) * .25, 15 + (j - 4) * .25); a, b = round(x + a), round(x + b)
            px[y + j, a - 1:b + 2] = (*LINE, 255); px[y + j, a:b + 1, :3] = hexs('f4fcff')[0] if top else hexs('b8cce0 a4b8d0 90a4c0 7c90b0 687c9c 58688c 485878')[j - 4]
            if top: px[y + j, b - 2:b + 1, :3] = hexs('c8dcec')[0]
            else: px[y + j, b - 1:b + 1, :3] = hexs('506084')[0]; px[y + j, a, :3] = hexs('dcecf8')[0]
        px[y + 4, round(x + 2):round(x + 14), :3] = hexs('dcecf8')[0]; px[y + 6:y + 9, x + 5:x + 12, :3] = hexs('687c9c')[0]; px[y + 7, x + 6:x + 11, :3] = hexs('dcecf8')[0]
        px[y - 1, round(x + 2):round(x + 15)] = (*LINE, 255); px[y + 11, x - 1:x + 18] = (*LINE, 255)
    bar(1, 12); bar(18, 12); bar(9, 2); return px
add('silver', silver())
for k in ('roofA', 'roofB', 'roofC'): add(k, one(k, 4))
sys.argv = ['x', D, 'x', 'x']; import ships_pixels as sp                # ships use the ship tools, with night colors
RED = '7c2034 c83c44'; sp.LINE = LINE; sp.BASE.update(hull=hexs('0c1428 16243c 24384e 40606c'), deck=hexs('24384e 40606c 78a09c c8dcbc'), mast=hexs('0e1628 1c2a40 34485a'), batten=hexs('10182c 1c2a40'), rope=hexs('182438 182438'), port=hexs('f09040 ffc468'), window=hexs('ffb050 ffd890'))
sp.WHO = {'warship': ('warship', hexs('48687c 84a8a8 c8dcc4 fff4d0'), None, RED, RED, RED, '9cb0a8 e8e8cc'), 'junk': ('junk', hexs('301828 54242c 88383a c06048'), None, RED, RED, RED, '2c2030 4c2c38')}
for who, h, size in (('warship', 0, 118), ('warship', -30, 118), ('junk', 0, 118), ('junk', 0, 58), ('junk', 30, 44)):
    if os.path.exists(f'{D}/{who}_{h:+03d}_mark.png'): px, foot = sp.one(who, h, size); px[foot + 1:] = 0; add(f'{who}{abs(h)}' + ('big' if who == 'junk' and size > 100 else ''), px)
cells.sort(key=lambda q: -q[1].shape[0]); W, x, y, row, at, put = 512, 0, 0, 0, {}, []
for k, px, mid, top in cells:
    h, w = px.shape[:2]
    if x + w > W: x = 0; y += row + 1; row = 0
    put.append((px, x, y)); at[k] = [x, y, w, h, round(float(mid)), top]; row = max(row, h); x += w + 1
sheet = np.zeros((y + row, W, 4), np.uint8)
for px, a, b in put: sheet[b:b + px.shape[0], a:a + px.shape[1]] = px
Image.fromarray(sheet).save(OUT, optimize=True); open(JS, 'w').write('// Made by tools/blender/canton_pixels.py. name: [x, y, w, h, middle, first solid row at the middle]\nexport const AT = ' + str(at).replace("'", '"').replace(' ', '') + ';\n'); print(at)
