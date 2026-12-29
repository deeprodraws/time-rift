# python pack.py RAW OUT : Blender pictures -> game-size pixel frames in the scene's own violet colours -> two sprite sheets
import sys, glob, json, numpy as np; from PIL import Image, ImageFilter
RAW, OUT = sys.argv[1:3]; hexs = '#160840 #2c1268 #4a1e98 #6a34b0 #9048e0 #b070ff #d890f8 #e8c0ff #fffaff'.split()
P = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexs], float); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; BY = np.tile(B, (68, 120))[:270]
def load(p): a = np.asarray(Image.open(p).convert('RGBA'), float); a[..., :3] *= a[..., 3:] / 255; return a.reshape(270, 2, 480, 2, 4).mean((1, 3))
def snap(a, cut):       # hard-edged pixels, nearest colour of the ramp with a light dither
    al = a[..., 3] / 255; c = a[..., :3] / np.maximum(al, .01)[..., None]; d = ((c[:, :, None] + BY[..., None, None] * 26 - P) ** 2 * [.9, 1.4, .7]).sum(-1); o = np.zeros((270, 480, 4), np.uint8); o[..., :3] = P[d.argmin(-1)]; o[..., 3] = (al > cut) * 255; return o
def halo(a, r, k, col, bands):     # stepped glow around it
    m = Image.fromarray(np.clip(a[..., 3], 0, 255).astype('u1')); g = sum(np.asarray(m.filter(ImageFilter.GaussianBlur(q)), float) / 255 * w for q, w in r) * k; n = np.clip(np.floor(g * len(bands) + BY * .55 + .1), 0, len(bands)).astype(int); o = np.zeros((270, 480, 4), np.uint8); o[..., :3] = col; o[..., 3] = np.array([0] + bands)[n]; return o
def over(lo, hi): m = hi[..., 3:] == 255; return np.where(m, hi, lo)
def rift(a, f):
    o = over(halo(a, ((9, .55), (26, 1.0)), 1.0, (176, 104, 255), [34, 66, 104]), snap(a, .22 if f < 9 else .42)); al = a[..., 3] / 255
    o[166:] = 0
    for y in range(167, 211):       # broken strips of its light on the water
        k = (y - 167) / 44; src = al[int(150 - k * 138)]; w = np.where(src > .4)[0]
        if len(w) < 1: continue
        r = np.random.default_rng(y * 7 + f // 2); half = (w.max() - w.min()) / 2 * (.75 + .5 * r.random()) + 2; cx = (w.max() + w.min()) / 2 + 4 * np.sin(f * .8 + y * 1.3) * (.4 + k)
        if (y + f // 3) % 3 == 2: continue
        for x in range(int(cx - half), int(cx + half)):
            e = abs(x - cx) / half
            if 0 <= x < 480 and r.random() > .15 + .35 * e: o[y, x] = (*P[8 if e < .22 and y % 2 else 7 if e < .45 else 5 if e < .8 else 3], 255)
    return o
def comet(a, f): return over(halo(a, ((5, 1.5),), 1.0, (200, 130, 255), [40, 84]), snap(a, .30))
def sheet(name, fr, box, cols):
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; lost = max(int((f[..., 3] > 0).sum() - (f[y0:y1, x0:x1, 3] > 0).sum()) for f in fr); S = np.zeros((-(-len(fr) // cols) * h, cols * w, 4), np.uint8)
    for i, f in enumerate(fr): S[i // cols * h:i // cols * h + h, i % cols * w:i % cols * w + w] = f[y0:y1, x0:x1]
    S[S[..., 3] == 0] = 0; Image.fromarray(S).save(f'{OUT}/{name}.png', optimize=True); print(name, len(fr), 'frames', S.shape[1], 'x', S.shape[0], 'pixels cut off:', lost); return dict(x=x0, y=y0, w=w, h=h, n=len(fr))
get = lambda n: [load(p) for p in sorted(glob.glob(f'{RAW}/{n}_*.png'))]
R = get('rift'); IN, LOOP, X = 27, 24, 6; assert len(R) == IN + LOOP + X, len(R)
for i in range(X): k = (i + 1) / (X + 1); R[IN + i] = R[IN + LOOP + i] * (1 - k) + R[IN + i] * k       # the last frames melt into the first, so it can run forever
info = dict(rift=sheet('rift', [rift(a, i) for i, a in enumerate(R[:IN + LOOP])], (90, 0, 390, 211), 13), comet=sheet('comet', [comet(a, i) for i, a in enumerate(get('comet'))], (90, 0, 430, 232), 12)); info['rift'].update(intro=IN); info['comet'].update(first=17); json.dump(info, open(f'{OUT}/rift.json', 'w'))
