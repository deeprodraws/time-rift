# Turns the food renders into sprites, one food pixel = one hero pixel.   python food_pixels.py INDIR OUT.png    32x32 cells, in the order of ALL
import sys, numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; N = 32; LINE = (24, 12, 28); ALL = ['burger', 'fries', 'shake', 'soup', 'bread', 'tea']
hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
KEY = {'bun': (2, 0, 0), 'seed': (0, 2, 0), 'leaf': (0, 0, 2), 'meat': (2, 2, 0), 'cheese': (2, 0, 2), 'box': (0, 2, 2), 'fry': (2, 2, 2), 'white': (1, 0, 0), 'pink': (0, 1, 0), 'soup': (0, 0, 1), 'cream': (2, 1, 0), 'crust': (1, 0, 2), 'crumb': (0, 1, 2), 'tea': (1, 2, 0), 'metal': (2, 1, 2)}; NAMES = list(KEY)
RAMP = dict(bun=hexs('8a4428 b8683a e09848 ffc874'), seed=hexs('ffe8b0 fff6d8'), leaf=hexs('2f6a34 58a040 98d858'), meat=hexs('3a1c24 5c2e2c 7c4434'), cheese=hexs('d88420 ffb830 ffdc60'), box=hexs('8a1c30 c02c38 e8483c'), fry=hexs('d08a30 f4b840 ffe078'), white=hexs('8c88b0 c0bcd8 f4f0f8'), pink=hexs('b04c70 e87c98 ffb8c4'), soup=hexs('7c1434 b0203c d83c4c'), cream=hexs('e8d8dc fff8f0'), crust=hexs('2c1824 4c2a2c 74443a'), crumb=hexs('8c5c44 b88460 d8a878'), tea=hexs('20347c 3060b8 5c98e8 b0dcff'), metal=hexs('54587c 8c90b0 d0d4e4'))
PICK = dict(seed=1.7, leaf=1.35, cheese=1.4, cream=1.3)
fit = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((N, N), Image.BOX)); sheet = Image.new('RGBA', (N * len(ALL), N))
for q, f in enumerate(ALL):
    L, M = (np.asarray(Image.open(f'{D}/{f}_{t}.png').convert('RGBA')).astype(np.float32) / 255 for t in ('lit', 'mark')); lum = (L[..., :3] * [.35, .5, .15]).sum(2)
    near = ((M[..., None, :3] - np.array(list(KEY.values())) / 2) ** 2).sum(3).argmin(2); solid = M[..., 3] > .5; masks = [(near == i) & solid for i in range(len(NAMES))]
    cov = np.array([fit(m) for m in masks]); val = np.array([fit(m * lum) for m in masks]) / np.maximum(cov, 1e-4); part = (cov * np.array([PICK.get(k, 1) for k in NAMES])[:, None, None]).argmax(0); on = cov.sum(0) >= .5; px = np.zeros((N, N, 4), np.uint8)
    for i, k in enumerate(NAMES):
        s = on & (part == i)
        if s.any(): lo, hi = np.percentile(lum[masks[i]], [5, 94]); px[s, :3] = np.array(RAMP[k])[(np.clip((val[i][s] - lo) / max(.02, hi - lo), 0, .999) * len(RAMP[k])).astype(int)]; px[s, 3] = 255
    P = np.pad(on, 1); edge = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~on; px[edge] = (*LINE, 255); sheet.paste(Image.fromarray(px), (q * N, 0))
sheet.save(OUT, optimize=True); print(sheet.size)
