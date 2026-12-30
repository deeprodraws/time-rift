# Turns the jeep renders into sprites, one jeep pixel = one hero pixel (see truck_pixels.py).
#   python jeep_pixels.py INDIR OUT.png        122x122 cells, 8 in a row, headings in number order
import sys, glob, numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; N = 122; LINE = (8, 18, 28)
hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
KEY = {'body': (2, 0, 0), 'seat': (0, 2, 0), 'tire': (0, 0, 2), 'hub': (2, 2, 0), 'glass': (2, 0, 2), 'dark': (0, 2, 2), 'lamp': (2, 2, 2), 'star': (1, 0, 0), 'red': (0, 0, 1), 'iron': (2, 1, 0)}; NAMES = list(KEY)
RAMP = dict(body=hexs('142c30 24443c 3c6448 6c8c54 b4b870 f4e4a4'), seat=hexs('2c2430 4c3838 7c5844 b88c5c'), tire=hexs('0a1420 12202c 203440 486058'), hub=hexs('243c40 48645c 84947c d8d0a0'), glass=hexs('1c4450 387480 78b8b4 e4f0cc'), dark=hexs('0a1420 142430'), lamp=hexs('fff0b0 fffce8'), star=hexs('6c9088 b0c8b0 f4f0d0'), red=hexs('8c2030 e04838'), iron=hexs('182c34 2c444c 4c6c6c 8ca48c ece0ac'))
PICK = dict(body=1, seat=1, tire=1, hub=1.3, glass=1, dark=.8, lamp=1.6, star=1.4, red=1.8, iron=1.1)
fit = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((N, N), Image.BOX))
# brightness steps are shared by all headings, so the truck keeps its colors while it turns
F = sorted(glob.glob(D + '/jeep_*_lit.png'), key=lambda f: int(f.split('_')[-2])); data = []
for f in F:
    L, M = (np.asarray(Image.open(g).convert('RGBA')).astype(np.float32) / 255 for g in (f, f.replace('_lit', '_mark')))
    near = ((M[..., None, :3] - np.array(list(KEY.values())) / 2) ** 2).sum(3).argmin(2); solid = M[..., 3] > .5; data.append(([(near == i) & solid for i in range(len(NAMES))], (L[..., :3] * [.4, .45, .15]).sum(2)))
CUT = {}
for i, k in enumerate(NAMES): v = np.concatenate([l[m[i]] for m, l in data]); CUT[k] = np.percentile(v, [3, 96]) if len(v) else (0, 1)
ROWS = -(-len(F) // 8); sheet = Image.new('RGBA', (N * 8, N * ROWS))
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
sheet.save(OUT, optimize=True); print(sheet.size, [f.split('_')[-2] for f in F])
