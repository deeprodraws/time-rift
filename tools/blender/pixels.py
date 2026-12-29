# python tools/blender/pixels.py RAW_FOLDER : turns the Blender layers of the Steppe Storm into game pixels.
# Shrinks each layer to the game's size, sharpens it, holds it to one small set of
# colours and gives the riders a dark edge. Writes assets/boss/ch2/.
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pix
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
raw = sys.argv[1]; out = 'assets/boss/ch2'; os.makedirs(out, exist_ok=True); W, H, N = 480, 168, 6
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32; bay = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def load(name):
    a = np.asarray(Image.open(f'{raw}/{name}.png').convert('RGBA'), float) / 255; k = a.shape[0] // H
    a = a.copy(); a[..., :3] *= a[..., 3:]; a = a.reshape(H, k, W, k, 4).mean((1, 3)); al = a[..., 3]; rgb = a[..., :3] / np.maximum(al, 1e-4)[..., None]
    return np.clip(rgb, 0, 1) * 255, al
def grade(rgb, lift=1.0, sat=1.0, gam=1.0, sharp=0):
    x = np.clip(rgb / 255, 0, 1) ** gam * lift; g = x.mean(-1, keepdims=True); x = g + (x - g) * sat; x = x * 255
    if sharp: x = x + sharp * (x - nd.gaussian_filter(x, (.9, .9, 0)))
    return np.clip(x, 0, 255)
def curve(x, lo, hi): # deeper darks, held highlights
    t = np.clip((x / 255 - lo) / (hi - lo), 0, 1); g = t.mean(-1, keepdims=True); k = g * g * (3 - 2 * g); return np.clip(t * (.35 + .65 * k / np.maximum(g, .02)), 0, 1) * 255
def palette(samples, n):
    im = Image.fromarray(np.clip(samples, 0, 255).astype('uint8').reshape(1, -1, 3)); p = im.quantize(n, method=Image.MEDIANCUT, kmeans=3); return np.array(p.getpalette()[:n * 3], float).reshape(-1, 3)
def snap(rgb, pal, dith=0):
    x = rgb + (bay[..., None] - .5) * dith; d = ((x[..., None, :] - pal) ** 2 * [.9, 1.2, .8]).sum(-1); return pal[d.argmin(-1)]
def save(rgb, al, name): Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/{name}.png', optimize=True)

def fbm(w, h, sx, sy, seed, oct=5):
    r = np.random.default_rng(seed); s = np.zeros((h, w)); a = 1
    for o in range(oct):
        gw, gh = int(w / sx * 2 ** o) + 3, int(h / sy * 2 ** o) + 3; g = r.random((gh, gw)); yy, xx = np.mgrid[0:h, 0:w]; s += a * nd.map_coordinates(g, [yy / sy * 2 ** o, xx / sx * 2 ** o], order=3, mode='wrap'); a *= .5
    return (s - s.min()) / (s.max() - s.min())

# ---- the sky: a low sun at the left, long torn clouds lit from underneath
def sky():
    y, x = np.mgrid[0:H, 0:W].astype(float); hz = 112; t = np.clip(y / hz, 0, 1); stops = [(0, '#141a3a'), (.28, '#2b2c58'), (.52, '#5c3f6e'), (.72, '#a8565e'), (.88, '#e8864e'), (1, '#ffc46a')]
    c = np.stack([np.interp(t, [s[0] for s in stops], [hexc(s[1])[i] for s in stops]) for i in range(3)], -1); sx, sy = 62, 98; d = np.hypot(x - sx, (y - sy) * 1.25)
    c += np.exp(-d / 42)[..., None] * np.array([130, 80, 20]); c += np.exp(-d / 150)[..., None] * np.array([40, 14, -6])
    f = fbm(W, H, 120, 15, 5) * .72 + fbm(W, H, 40, 7, 6) * .28; under = np.roll(f, -3, 0); den = np.clip((f - .52 + .10 * np.sin(y / 15)) * 5, 0, 1); lit = np.clip((f - under) * 9 + .35, 0, 1) * np.exp(-d / 260)
    dark = np.stack([np.interp(t, [0, .5, 1], [v[i] for v in map(hexc, ('#1b1d3e', '#3d2c54', '#7a4258'))]) for i in range(3)], -1); hot = np.array([255, 158, 88.]); cl = dark * (1 - lit[..., None]) + hot * lit[..., None]; c = c * (1 - den[..., None] * .85) + cl * den[..., None] * .85
    c[d < 13] = hexc('#fff3c4'); c[(d >= 13) & (d < 14.5)] = hexc('#ffdf8c'); r = np.random.default_rng(3)
    for _ in range(38): i, j = r.integers(20, 60), r.integers(0, 330); c[i, j] = c[i, j] * .5 + 110 if den[i, j] < .3 else c[i, j]
    return c
s = sky(); yy = np.mgrid[0:H, 0:W][0]; B = pix.Chunky('ch2', raw, N)
def over(c):
    al = load('land_0')[1]; hzfade = np.exp(-((yy - 118) / 14.) ** 2)[..., None] * .34
    land = grade(c, 1.22, 1.1, .92); land = land * (1 - hzfade) + np.array([236, 140, 98]) * hzfade; return s * (1 - al[..., None]) + land * al[..., None]
B.land(s, mist=0, far=0, n=40, after=B.full(over))

# ---- the storm: one set of dust colours for every frame
S = [load(f'storm_{f}') for f in range(N)]; 
def wind(c, a):
    # dust, not rock: smear it along the wind, cool the shadows, let the sky's haze into it
    m = a[..., None]; c = grade(c, 1.1, .86, 1.0) * m; k = np.zeros((9, 15)); [k.__setitem__((4 + int(round((i - 7) * .30)), i), 1) for i in range(15)]; k /= k.sum(); w = nd.convolve(m[..., 0], k) + 1e-3; b = np.stack([nd.convolve(c[..., i], k) for i in range(3)], -1) / w[..., None]
    c = c / np.maximum(m, 1e-3) * .62 + b * .38; c = c + .5 * (c - nd.gaussian_filter(c, (5, 5, 0))); g = np.clip(c.mean(-1, keepdims=True) / 178, 0, 1) ** 1.35; lo, md, hi = hexc('#37264a'), hexc('#a35a4c'), hexc('#ffc07c'); t = np.where(g < .5, lo + (md - lo) * g * 2, md + (hi - md) * (g * 2 - 1)); c = c * .35 + t * .65
    y = np.mgrid[0:H, 0:W][0][..., None]; f = np.clip((y - 96) / 46, 0, 1) * .5; return c * (1 - f) + np.array([206, 138, 96.]) * f
G = [wind(c, a) for c, a in S]
# a torn, thinning edge instead of a cut one
S = [(c, np.where(nd.gaussian_filter(a, .9) > .38 + bay * .28, 1., 0.)) for c, a in S]; pal = palette(np.concatenate([g[a > .5] for g, (_, a) in zip(G, S)]), 7); meta = {'frames': N}
def NAMES(p): has = lambda f: os.path.exists(f'{sys.argv[1]}/{p}_{f}.png'); more = range(N, N + 8); return [f'{p}_{f if has(f) else 0}' for f in range(N)] + ([f'{p}_{f}' for f in more] if all(map(has, more)) else [])
def strip(name, frames, pal, edge, dith=0, hard=.5):
    M = [a > hard for _, a in frames]; any_ = np.any(M, 0); ys, xs = np.where(any_); x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(H, ys.max() + 3); w, h = x1 - x0, y1 - y0; sh = np.zeros((h, w * len(frames), 4)); meta.setdefault('all', {})[name] = len(frames)
    for i, (c, a) in enumerate(frames):
        m = a > hard; l, n = nd.label(m, np.ones((3, 3)))
        if n > 1: sz = nd.sum(m, l, range(1, n + 1)); m = np.isin(l, [k + 1 for k in range(n) if sz[k] > (400 if name == 'storm' else 12)])
        q = snap(c, pal, dith); A = m.astype(float)
        if edge is not None: o = nd.binary_dilation(m) & ~m; q[o] = edge; A[o] = 1
        sh[:, i * w:(i + 1) * w] = np.dstack([q, A * 255])[y0:y1, x0:x1]
    Image.fromarray(sh.clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/{name}.png', optimize=True); meta[name] = [int(x0), int(y0), int(w), int(h)]
strip('storm', [(g, a) for g, (_, a) in zip(G, S)], pal, None, 0)
for p, lift in (('jurchen', .80), ('seljuk', 1.0), ('timur', .78)): B.big(p, 1, .80, '#1a1020', hi=lift, tint=(1.05, .98, .95), eyes=('eye', ['KK', 'KW'], dict(K='#140e14', W='#f4e8d0'), 2))
# ---- dust at the riders' feet: see-through, thinned out in a dot pattern
D = [load(f'dust_{f}') for f in range(N)]; pal = palette(np.concatenate([grade(c, 1.1, .95)[a > .15] for c, a in D]), 9); y0 = 112; sh = np.zeros((H - y0, W * N, 4))
for i, (c, a) in enumerate(D):
    lv = np.floor(np.clip(a * 1.05, 0, .86) * 5 + bay * .9) / 5; q = snap(grade(c, 1.1, .95), pal, 7) * (1 - .45 * np.clip((yy - 146) / 22, 0, 1))[..., None]; sh[:, i * W:(i + 1) * W] = np.dstack([q, lv * 255])[y0:]
Image.fromarray(sh.clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/dust.png', optimize=True); meta['dust'] = [0, y0, W, H - y0]
# ---- the storm's heart: lightning deep in the dark hollow
h = 74; y, x = np.mgrid[0:h, 0:h] - h / 2; d = np.hypot(x, y * 1.15) / (h / 2); g = np.clip(1.05 - d + (fbm(h, h, 20, 16, 9) - .5) * .9, 0, 1) * np.clip((1 - d) * 3, 0, 1); a = np.floor(g * 5 + bay[:h, :h] * .8) / 5; c = np.where((g > .72)[..., None], hexc('#fff6ff'), np.where((g > .5)[..., None], hexc('#c9b6ff'), np.where((g > .28)[..., None], hexc('#7f6fe0'), hexc('#3a2f86'))))
r = np.random.default_rng(12)
for b in range(5):
    q = b * 1.256 + .4; px, py = 0., 0.
    for k in range(30): q += r.normal(0, .32) if k % 3 else r.normal(0, .8); px += np.cos(q); py += np.sin(q); i, j = int(py + h / 2), int(px + h / 2); (0 < i < h - 1 and 0 < j < h - 1) and (c.__setitem__((slice(i, i + 1), slice(j, j + (2 if k < 14 else 1))), hexc('#ffffff')), a.__setitem__((slice(i, i + 1), slice(j, j + (2 if k < 14 else 1))), 1))
save(c, np.clip(a, 0, 1), 'heart'); im = Image.open(f'{out}/heart.png'); im.resize((h // 2, h // 2), 0).resize((h, h), 0).save(f'{out}/heart.png', optimize=True)
for q in ('jurchen', 'seljuk', 'timur'): meta[q] = B.meta[q]; meta['all'][q] = B.meta['all'][q]
B.meta = meta; B.blocky('storm', 'dust'); open('src/bossfight/bosses/ch2boxes.js', 'w', newline='\n').write('// Written by tools/blender/pixels.py: where each strip of frames goes, [x, y, w, h].\nexport default ' + json.dumps(meta) + ';\n'); print(meta)
