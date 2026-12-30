# Turns the truck renders into sprites, one truck pixel = one hero pixel (see ships_pixels.py).
#   python truck_pixels.py INDIR OUT.png        122x122 cells, 8 in a row, headings in number order. Under them the same again with only the
#   near side of the bed and the cab: the game draws it over the riders.
import sys, glob, numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; N = 122; LINE = (16, 11, 30)
hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
KEY = {'body': (2, 0, 0), 'wood': (0, 2, 0), 'tire': (0, 0, 2), 'hub': (2, 2, 0), 'glass': (2, 0, 2), 'dark': (0, 2, 2), 'lamp': (2, 2, 2), 'snow': (1, 0, 0), 'floor': (0, 1, 0), 'red': (0, 0, 1), 'iron': (2, 1, 0)}; NAMES = list(KEY)
RAMP = dict(body=hexs('1d2436 2c3a44 415448 64704e a8885a ffc27a'), wood=hexs('34253a 54384a 7a5048 a8704c f0aa68'), tire=hexs('120e22 1c1830 2a2540 5a4050'), hub=hexs('2a2c44 4c5060 807a70 e0a878'), glass=hexs('1c2850 2c4478 4c6ca8 f0a878'), dark=hexs('140f24 1e1832'), lamp=hexs('ffe9a8 fffbe6'), snow=hexs('5a6cb0 8ca4e0 c4d4fa ffe0c0'), floor=hexs('2c2036 46303e 664440 9a6448'), red=hexs('c02c38 ff5c48'), iron=hexs('1c1f34 30364a 505660 c89468'))
PICK = dict(body=1, wood=1.1, tire=1, hub=1.3, glass=1, dark=.8, lamp=1.7, snow=1.1, floor=1, red=1.8, iron=1.1)
fit = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((N, N), Image.BOX))
# brightness steps are shared by all headings, so the truck keeps its colors while it turns
F = sorted(glob.glob(D + '/truck_*_lit.png'), key=lambda f: int(f.split('_')[-2])); data = []
for f in F:
    L, M = (np.asarray(Image.open(g).convert('RGBA')).astype(np.float32) / 255 for g in (f, f.replace('_lit', '_mark')))
    near = ((M[..., None, :3] - np.array(list(KEY.values())) / 2) ** 2).sum(3).argmin(2); solid = M[..., 3] > .5; data.append(([(near == i) & solid for i in range(len(NAMES))], (L[..., :3] * [.4, .45, .15]).sum(2)))
CUT = {}
for i, k in enumerate(NAMES): v = np.concatenate([l[m[i]] for m, l in data]); CUT[k] = np.percentile(v, [3, 96]) if len(v) else (0, 1)
ROWS = -(-len(F) // 8); sheet = Image.new('RGBA', (N * 8, N * ROWS * 2))
for q, (masks, lum) in enumerate(data):
    cov = np.array([fit(m) for m in masks]); val = np.array([fit(m * lum) for m in masks]) / np.maximum(cov, 1e-4); part = (cov * np.array([PICK[k] for k in NAMES])[:, None, None]).argmax(0); on = cov.sum(0) >= .5; step = np.zeros((N, N), int); px = np.zeros((N, N, 4), np.uint8)
    for i, k in enumerate(NAMES): lo, hi = CUT[k]; s = on & (part == i); step[s] = (np.clip((val[i][s] - lo) / max(.02, hi - lo), 0, .999) * len(RAMP[k])).astype(int)
    for _ in range(2):                                        # no lone specks
        s2 = step.copy()
        for y in range(1, N - 1):
            for x in range(1, N - 1):
                if on[y, x]:
                    m = [step[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if on[y + b, x + a] and part[y + b, x + a] == part[y, x]]
                    if len(m) >= 3 and step[y, x] not in m: s2[y, x] = sorted(m)[len(m) // 2]
        step = s2
    for i, k in enumerate(NAMES):
        s = on & (part == i)
        if s.any(): px[s, :3] = np.array(RAMP[k])[step[s]]; px[s, 3] = 255
    P = np.pad(on, 1); edge = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~on; px[edge] = (*LINE, 255); at = (q % 8 * N, q // 8 * N); sheet.paste(Image.fromarray(px), at)
    near = fit(np.asarray(Image.open(F[q].replace('_lit', '_near')).convert('RGBA'))[..., 3] / 255.) >= .5; over = px.copy(); keep = near | (edge & (np.pad(near, 1)[:-2, 1:-1] | np.pad(near, 1)[1:-1, :-2] | np.pad(near, 1)[1:-1, 2:])); over[~keep] = 0; sheet.paste(Image.fromarray(over), (at[0], at[1] + ROWS * N))
sheet.save(OUT, optimize=True); print(sheet.size, [f.split('_')[-2] for f in F])
