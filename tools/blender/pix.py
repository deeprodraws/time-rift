# Shared steps that turn Blender layers into game pixels. Used by the *_px.py files.
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
W, H = 480, 168
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32; bay = np.tile(BAY, (H // 4 + 1, 160))[:H]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def load(raw, name):
    a = np.asarray(Image.open(f'{raw}/{name}.png').convert('RGBA'), float) / 255; k = a.shape[0] // H
    a = a.copy(); a[..., :3] *= a[..., 3:]; a = a.reshape(H, k, a.shape[1] // k, k, 4).mean((1, 3)); al = a[..., 3]; return np.clip(a[..., :3] / np.maximum(al, 1e-4)[..., None], 0, 1) * 255, al
def grade(rgb, lift=1.0, sat=1.0, gam=1.0, sharp=0):
    x = np.clip(rgb / 255, 0, 1) ** gam * lift; g = x.mean(-1, keepdims=True); x = (g + (x - g) * sat) * 255
    return np.clip(x + sharp * (x - nd.gaussian_filter(x, (.9, .9, 0))) if sharp else x, 0, 255)
def curve(x, lo, hi):
    t = np.clip((x / 255 - lo) / (hi - lo), 0, 1); g = t.mean(-1, keepdims=True); k = g * g * (3 - 2 * g); return np.clip(t * (.35 + .65 * k / np.maximum(g, .02)), 0, 1) * 255
def palette(s, n): return np.array(Image.fromarray(np.clip(s, 0, 255).astype('uint8').reshape(1, -1, 3)).quantize(n, method=Image.MEDIANCUT, kmeans=3).getpalette()[:n * 3], float).reshape(-1, 3)
def snap(rgb, pal, dith=0):
    # match each different colour once, a few thousand at a time, so it stays quick and small
    x = rgb + (bay[:rgb.shape[0], :rgb.shape[1], None] - .5) * dith; u, back = np.unique(x.reshape(-1, 3), axis=0, return_inverse=True)
    near = np.concatenate([((q[:, None] - pal) ** 2 * [.9, 1.2, .8]).sum(-1).argmin(-1) for q in np.array_split(u, len(u) // 4000 + 1)]); return pal[near[back.ravel()]].reshape(x.shape)
def fbm(w, h, sx, sy, seed, oct=5):
    r = np.random.default_rng(seed); s = np.zeros((h, w)); a = 1; y, x = np.mgrid[0:h, 0:w]
    for o in range(oct): g = r.random((int(h / sy * 2 ** o) + 3, int(w / sx * 2 ** o) + 3)); s += a * nd.map_coordinates(g, [y / sy * 2 ** o, x / sx * 2 ** o], order=3, mode='wrap'); a *= .5
    return (s - s.min()) / (s.max() - s.min())
front_dark = lambda c, k=.45: c * (1 - k * np.clip((yy - 146) / 22, 0, 1))[..., None]

class Boss:
    def __init__(s, ch, raw, n): s.ch, s.raw, s.n = ch, raw, n; s.out = f'assets/boss/{ch}'; os.makedirs(s.out, exist_ok=True); s.meta = {'frames': n}; s.L = {}
    def load(s, name): return load(s.raw, name)
    def back(s, c, n=72, dith=6): c = snap(c, palette(c, n), dith); Image.fromarray(c.clip(0, 255).astype('uint8')).save(f'{s.out}/back.png', optimize=True); s.L['back'] = c
    def strip(s, name, frames, edge='#1a1020', colours=48, dith=0, hard=.5, speck=12, alpha=False):
        M = [a > (hard if not alpha else .02) for _, a in frames]; ys, xs = np.where(np.any(M, 0)); x0, x1, y0, y1 = max(0, xs.min() - 2), min(M[0].shape[1], xs.max() + 3), max(0, ys.min() - 2), min(H, ys.max() + 3); w, h = x1 - x0, y1 - y0; sh = np.zeros((h, w * len(frames), 4)); pal = palette(np.concatenate([c[m] for (c, _), m in zip(frames, M)]), colours)
        for i, (c, a) in enumerate(frames):
            m = M[i]
            if not alpha and speck: l, n = nd.label(m, np.ones((3, 3))); sz = nd.sum(m, l, range(1, n + 1)) if n else []; m = np.isin(l, [k + 1 for k in range(n) if sz[k] > speck])
            q = snap(c, pal, dith); A = m.astype(float) if not alpha else np.floor(np.clip(a, 0, 1) * 5 + bay[:, :a.shape[1]] * .9) / 5
            if edge: o = nd.binary_dilation(m) & ~m; q[o] = hexc(edge); A[o] = 1
            sh[:, i * w:(i + 1) * w] = np.dstack([q, np.clip(A, 0, 1) * 255])[y0:y1, x0:x1]
        Image.fromarray(sh.clip(0, 255).astype('uint8'), 'RGBA').save(f'{s.out}/{name}.png', optimize=True); s.meta[name] = [int(x0), int(y0), int(w), int(h)]; s.meta.setdefault('all', {})[name] = len(frames)
    def names(s, part):     # idle frames, then the 6 attack and 2 flinch frames if they were rendered
        has = lambda f: os.path.exists(f'{s.raw}/{part}_{f}.png'); more = list(range(s.n, s.n + 8)); return [f'{part}_{f if has(f) else 0}' for f in range(s.n)] + ([f'{part}_{f}' for f in more] if all(map(has, more)) else [])
    def heart(s, hot, mid, low, deep, size=60, seed=9, spin=0):
        h = size; y, x = np.mgrid[0:h, 0:h] - h / 2; d = np.hypot(x, y * 1.1) / (h / 2); g = np.clip(1.05 - d + (fbm(h, h, 18, 16, seed) - .5) * .8, 0, 1) * np.clip((1 - d) * 3, 0, 1); a = np.floor(g * 5 + bay[:h, :h] * .8) / 5; c = np.where((g > .72)[..., None], hexc(hot), np.where((g > .5)[..., None], hexc(mid), np.where((g > .28)[..., None], hexc(low), hexc(deep)))); Image.fromarray(np.dstack([c, np.clip(a, 0, 1) * 255]).astype('uint8'), 'RGBA').save(f'{s.out}/heart.png')
    def done(s, order, zooms, core=None, f=0):
        open(f'src/bossfight/bosses/{s.ch}boxes.js', 'w', newline='\n').write(f'// Written by tools/blender/{s.ch}_px.py: where each strip of frames goes, [x, y, w, h].\nexport default ' + json.dumps(s.meta) + ';\n')
        im = Image.open(f'{s.out}/back.png').convert('RGBA')
        for n in order:
            if n == 'heart': h = Image.open(f'{s.out}/heart.png').convert('RGBA'); im.alpha_composite(h, (core[0] - h.width // 2, core[1] - h.height // 2)); continue
            x, y, w, h = s.meta[n]; im.alpha_composite(Image.open(f'{s.out}/{n}.png').crop((f * w, 0, f * w + w, h)), (x, y))
        im = im.convert('RGB'); o = Image.new('RGB', (1440, 924)); o.paste(im.resize((1440, 504), 0)); [o.paste(im.crop((x, y, x + 80, y + 70)).resize((480, 420), 0), (i * 480, 504)) for i, (x, y) in enumerate(zooms)]; o.save(f'{s.raw}/mock.png'); print(s.meta)

def ids(raw, name):
    im = np.asarray(Image.open(f'{raw}/{name}_id.png').convert('RGBA'), float); i = np.rint(im[..., 0] / 255 * 63) + 64 * np.rint(im[..., 1] / 255 * 63); i[im[..., 3] < 128] = 0
    return i.astype(int), {int(k): v for k, v in json.load(open(f'{raw}/{name}_id.json')).items()}
def patches(c, r=2):
    # Kuwahara filter: flat patches with hard edges instead of soft fades
    q = []
    for oy in (-1, 1):
        for ox in (-1, 1):
            f = lambda z: nd.uniform_filter(z, (r + 1, r + 1), origin=(oy * (r // 2), ox * (r // 2))); q.append((f(c), f(c * c) - f(c) ** 2))
    v = np.stack([b for _, b in q]).argmin(0); return np.take_along_axis(np.stack([m for m, _ in q]), v[None], 0)[0]
FINE = set('fl coal coal2 ring band crown tooth cheek nose nostril lid white iris lip socket spark brow hem stud leaf fold frog'.split())     # never ringed with a dark line
def chunk(raw, names, lift=1.0, gam=1.0, steps=5, line=.42, big=22, pop=1.3, hi=.95, tint=(1, 1, 1), fade=24):
    # Real pixel shading: every material gets its own few shades, small things
    # (eyes, straps) win their pixel, dark lines part one big shape from the next.
    D = []
    for n in names:
        im = np.asarray(Image.open(f'{raw}/{n}.png').convert('RGBA'), float); i, who = ids(raw, n); k = im.shape[0] // H; a = im[..., 3] / 255
        c = np.clip(curve(grade(im[..., :3], lift, 1.18, gam), .03, hi) * tint, 0, 255); w = im.shape[1] // k; cut = lambda z: z.reshape(H, k, w, k, *z.shape[2:]).swapaxes(1, 2).reshape(H, w, k * k, *z.shape[2:])
        A = cut(a * (i > 0)).mean(2) > .4; size = np.bincount(i.ravel(), minlength=5000).astype(float); size[0] = 1e9; B = cut(i); votes = (B[..., None] == B[..., None, :]).sum(-1); score = votes * 1e3 - np.minimum(size[B], 900); score[B == 0] = -1e9; pick = score.argmax(-1)
        I = np.take_along_axis(B, pick[..., None], 2)[..., 0]; C = cut(c); same = (B == I[..., None])[..., None]; col = (C * same).sum(2) / np.maximum(same.sum(2), 1); lum = patches(col.mean(-1) * 1.0); near = nd.distance_transform_edt(I == 0, return_distances=False, return_indices=True); I = I[near[0], near[1]]; col = col[near[0], near[1]]; lum = np.where(size[I] > 160, lum, col.mean(-1)); D.append((A, I, col, lum, who))
    mats = sorted({v[0] for d in D for v in d[4].values()}); key = {m: j for j, m in enumerate(mats)}; out = []
    M = [np.vectorize(lambda x, w=d[4]: key[w[x][0]] if x in w else 0)(d[1]) for d in D]; ramp = {}
    for j in range(len(mats)):
        px = np.concatenate([d[2][(m == j) & d[0]] for d, m in zip(D, M)]); lu = np.concatenate([d[3][(m == j) & d[0]] for d, m in zip(D, M)])
        if len(px) < 3: ramp[j] = (np.array([]), np.array([[40, 30, 40.]]) if not len(px) else px.mean(0)[None]); continue
        lo, hi = np.percentile(lu, (3, 97)); q = max(1, min(steps, int(round((hi - lo) / fade)) + 1)); t = lo + (hi - lo) * np.arange(1, q) / q; b = np.digitize(lu, t)
        R = np.array([px[b == z].mean(0) if (b == z).any() else [np.nan] * 3 for z in range(q)]); ok = ~np.isnan(R[:, 0]); R = np.stack([np.interp(np.arange(q), np.arange(q)[ok], R[ok, z]) for z in range(3)], -1)
        mid = R.mean(0); R = mid + (R - mid) * pop; u = (np.arange(q) / max(1, q - 1))[:, None]; R = R + (1 - u) ** 2 * np.array([-5, -4, 9]) * (q > 1) + u ** 2 * np.array([12, 8, -5]) * (q > 1); ramp[j] = (t, np.clip(R, 0, 255))
    for (A, I, col, lum, who), m in zip(D, M):
        q = np.zeros((*A.shape, 3))
        for j, (t, R) in ramp.items(): z = m == j; q[z] = R[np.digitize(lum[z], t)]
        cnt = np.bincount(I[A], minlength=5000); fine = np.isin(I, [x for x, v in who.items() if v[1] in FINE]); bigm = (cnt[I] > big) & ~fine; e = np.zeros_like(A); L = q.mean(-1)
        for ax in (0, 1):
            for sgn in (1, -1): s = lambda z: np.roll(z, sgn, ax); e |= A & s(A) & bigm & s(bigm) & (I != s(I)) & ((L < s(L)) | ((L == s(L)) & (sgn > 0)))
        q[e] *= line; q[e] += np.array([10, 5, 14]); out.append((np.clip(q, 0, 255), A.astype(float)))
    return out
