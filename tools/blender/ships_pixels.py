# Turns the ship renders into sprites: every size is made on its own, one ship pixel = one hero pixel, nothing is ever scaled in the game.
#   python ships_pixels.py INDIR OUT.png OUT.js      an atlas picture, and where each sprite sits in it
import sys, glob, os, numpy as np
from PIL import Image
D, OUT, JS = sys.argv[1:4]; LINE = (18, 10, 24); SPAN = 13.0; FOOT = .5 + 4.6 / SPAN      # the waterline, measured down the picture (ortho, shifted)
SIZES = [30, 36, 43, 51, 61, 73, 87, 104]                     # ship length in pixels, far to near
hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
KEY = {'hull': (2, 0, 0), 'band': (0, 2, 0), 'deck': (0, 0, 2), 'mast': (2, 2, 0), 'sail': (2, 0, 2), 'batten': (0, 2, 2), 'cross': (2, 2, 2), 'flagA': (1, 0, 0), 'flagB': (0, 1, 0), 'flagC': (0, 0, 1), 'window': (2, 1, 0), 'port': (1, 0, 2), 'rope': (0, 1, 2)}; NAMES = list(KEY)
CREAM, RUST = hexs('8a5468 c88474 f4bc88 ffe6b4'), hexs('723848 a04e4c d07450 f4a060')
BASE = dict(hull=hexs('2e1a30 472638 64343e 8a4c44'), deck=hexs('64343e 8a4c44 c47c58 f0b070'), mast=hexs('2e1a30 4a2838 7a4844'), batten=hexs('3a2040 4a2840'), window=hexs('ffd078 ffe8a8'), port=hexs('170e22 170e22'), rope=hexs('3a2240 3a2240'))
F = lambda h: hexs(h)                                         # who flies what: [model, sail, cross, flagA, flagB, flagC, band]
WHO = {'junk': ('junk', hexs('701c30 a82c38 d8443c f47850'), RUST, 'a83440 e04c40', 'a83440 e04c40', 'a83440 e04c40', '8a3a40 c0524a'), 'japan': ('japan', hexs('8c7098 c4a0ac f0dcd0 fff6e8'), CREAM, 'a83440 e04c40', 'd8b8b0 fff0e0', 'd8b8b0 fff0e0', '7c5c50 b08868'),
       'spain': ('galleon', hexs('9c5c30 dc9428 fcc838 ffe870'), None, 'a02c3c d43c40', 'd89840 ffd060', 'a02c3c d43c40', '9c2c40 d04848'), 'portugal': ('galleon', hexs('1c3478 2c58b4 4484e4 84bcff'), None, '345c9c 4c84cc', 'd0c8d8 fff8f0', '345c9c 4c84cc', '34508c 4c78bc'),
       'mission': ('galleon', hexs('8c7c98 c8b8c4 f4e8e4 fffcf4'), hexs('a01c30 d02434 ec3038'), 'd0c8d8 fff8f0', 'a02c3c d43c40', 'd0c8d8 fff8f0', '4a3048 6c4858'), 'dutch': ('fluyt', hexs('14504c 20806c 38b484 80e4a8'), None, 'c85830 f48038', 'd8c0b8 fff0e0', '34508c 4c78bc', '2c6c58 409474'), 'england': ('fluyt', hexs('4c3458 74507c 9c74a0 c8a0c0'), None, 'd0c8d8 fff8f0', 'a02c3c d43c40', 'd0c8d8 fff8f0', '8c7c84 c8b8b0')}
PICK = dict(sail=1, hull=1, band=1.3, deck=1.05, mast=1.5, batten=2.0, cross=1.35, flagA=1.5, flagB=1.5, flagC=1.5, window=1.8, port=1.7, rope=1)
cache = {}
def load(model, h):
    k = (model, h)
    if k not in cache:
        L = np.asarray(Image.open(f'{D}/{model}_{h:+03d}_lit.png').convert('RGBA')).astype(np.float32) / 255; M = np.asarray(Image.open(f'{D}/{model}_{h:+03d}_mark.png').convert('RGBA')).astype(np.float32) / 255
        near = ((M[..., None, :3] - np.array(list(KEY.values())) / 2) ** 2).sum(3).argmin(2); solid = M[..., 3] > .5; lum = (L[..., :3] * [.35, .5, .15]).sum(2); cache[k] = [((near == i) & solid).astype(np.float32) for i in range(len(NAMES))], lum
    return cache[k]
def fitp(a, n): return np.asarray(Image.fromarray(a).resize((n, n), Image.BOX))
def one(who, h, size):
    model, sail, cross, fa, fb, fc, band = WHO[who]; masks, lum = load(model, h); n = round(SPAN * size / 10); ramps = dict(BASE, sail=sail, cross=cross or sail, flagA=F(fa), flagB=F(fb), flagC=F(fc), band=F(band))
    cov, val = [], []
    for i, m in enumerate(masks): c = fitp(m, n); cov.append(c * (0 if NAMES[i] == 'rope' and size < 60 else 1)); val.append(fitp(m * lum, n) / np.maximum(c, 1e-4))
    cov, val = np.array(cov), np.array(val); w = cov * np.array([PICK[k] * (1.25 if size < 50 and k[:4] in ('flag', 'cros', 'mast') else 1) for k in NAMES])[:, None, None]; part = w.argmax(0); r = NAMES.index('rope'); body = w.copy(); body[r] = 0
    on = body.sum(0) >= .5; part = np.where(on, body.argmax(0), part); rope = ~on & (cov[r] >= .16); px = np.zeros((n, n, 4), np.uint8); px[rope] = (*BASE['rope'][0], 255); step = np.zeros((n, n), int)
    for i, k in enumerate(NAMES):
        sel = on & (part == i)
        if k == 'rope' or not sel.any(): continue
        full = masks[i] > 0; lo, hi = np.percentile(lum[full], [4, 94]); q = np.clip((val[i] - lo) / max(.02, hi - lo), 0, .999); R = ramps[k]; step[sel] = (q[sel] * len(R)).astype(int)
    for _ in range(2):                                        # no lone specks: a pixel unlike all its neighbors joins them
        s2 = step.copy()
        for y in range(1, n - 1):
            for x in range(1, n - 1):
                if on[y, x]:
                    m = [step[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if on[y + b, x + a] and part[y + b, x + a] == part[y, x]]
                    if len(m) >= 3 and sum(v == step[y, x] for v in m) < 1: s2[y, x] = sorted(m)[len(m) // 2]
        step = s2
    for i, k in enumerate(NAMES): sel = on & (part == i); R = ramps.get(k); px[sel, :3] = np.array(R)[np.minimum(step[sel], len(R) - 1)] if sel.any() else 0; px[sel, 3] = 255
    P = np.pad(on, 1); edge = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~on; foot = round(n * FOOT); edge[foot + 1:] = False; px[edge] = (*LINE, 255); return px, foot
def ship(job):
    who, heads = job; out = []
    for h in heads:
        for si, size in enumerate(SIZES):
            px, foot = one(who, h, size); ys, xs = np.where(px[..., 3] > 0); a, b, c, d = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; out.append((f'{who}_{h}_{si}', px[b:d, a:c], foot - b, px.shape[1] / 2 - a))
    return out
if __name__ == '__main__':
    from multiprocessing import Pool
    heads = sorted({int(os.path.basename(f).split('_')[1]) for f in glob.glob(D + '/junk_*_lit.png')}); cells, at, x, y, row = [], {}, 0, 0, 0
    with Pool(7) as pool: [cells.extend(c) for c in pool.map(ship, [(w, heads) for w in WHO])]
    cells.sort(key=lambda q: -q[1].shape[0]); W = 1024; put = []
    for k, px, foot, mid in cells:
        h, w = px.shape[:2]
        if x + w > W: x = 0; y += row + 1; row = 0
        put.append((px, x, y)); at[k] = [int(v) for v in (x, y, w, h, round(mid), foot)]; row = max(row, h); x += w + 1
    sheet = np.zeros((y + row, W, 4), np.uint8)
    for px, a, b in put: sheet[b:b + px.shape[0], a:a + px.shape[1]] = px
    Image.fromarray(sheet).save(OUT, optimize=True)
    open(JS, 'w').write('// Made by tools/blender/ships_pixels.py. name_heading_size: [x, y, w, h, middle, waterline]\nexport const SIZES = ' + str(SIZES) + ', HEADS = ' + str(heads) + ';\nexport const SHIPS = ' + str(at).replace("'", '"').replace(' ', '') + ';\n'); print(sheet.shape, os.path.getsize(OUT) // 1024, 'KB', len(cells))
