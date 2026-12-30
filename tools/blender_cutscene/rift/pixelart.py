# Render + object ids -> real pixel art. Nothing is shrunk: each pixel picks ONE object, then one of a few shades of that object's material.
#   python pixelart.py RAW NAME OUT.png [grid height 135|270]          (method: chunk() in tools/blender/pix.py, branch break-the-boss)
import sys, json, numpy as np, scipy.ndimage as nd; from PIL import Image
try:      # Windows slows background programs down, up to 50 times: ask for normal speed (this program only)
    import ctypes as _c; _k = _c.windll.kernel32; _k.GetCurrentProcess.restype = _c.c_void_p; _h = _c.c_void_p(_k.GetCurrentProcess()); _k.SetPriorityClass(_h, 0x20); _k.SetProcessInformation(_h, 4, _c.byref((_c.c_uint * 3)(1, 1, 0)), 12)
except Exception: pass
SOFT = ('gsm', 'tsm', 'tst', 'dust', 'lsm')      # smoke and dust: no inner lines
def patches(c, r=2):      # flat areas with hard borders instead of soft fades
    q = []
    for oy in (-1, 1):
        for ox in (-1, 1): f = lambda z: nd.uniform_filter(z, (r + 1, r + 1), origin=(oy * (r // 2), ox * (r // 2))); q.append((f(c), f(c * c) - f(c) ** 2))
    v = np.stack([b for _, b in q]).argmin(0); return np.take_along_axis(np.stack([m for m, _ in q]), v[None], 0)[0]
def palette(s, n): return np.array(Image.fromarray(np.clip(s, 0, 255).astype('uint8').reshape(1, -1, 3)).quantize(n, method=Image.MEDIANCUT, kmeans=3).getpalette()[:n * 3], float).reshape(-1, 3)
def snap(c, P): return P[((c[..., None, :] - P) ** 2 * (2, 4, 3)).sum(-1).argmin(-1)]
def clean(q, times=2):      # a stray single pixel joins its neighbour
    for _ in range(times): k = q[..., 0] * 65536 + q[..., 1] * 256 + q[..., 2]; lone = (np.stack([np.roll(k, g, x) for x in (0, 1) for g in (1, -1)]) != k).all(0); lone[0] = 0; q = np.where(lone[..., None], np.roll(q, 1, 0), q)
    return q
EYES = []      # ids of the material called `eye`: an eye is often a single pixel, so it gets extra votes and is never cleaned away
def split(raw, name, H, sat, gam, lift):      # one frame: which object owns each pixel, and that object's own colour there
    im = np.asarray(Image.open(f'{raw}/{name}.png').convert('RGB'), float); I0 = np.asarray(Image.open(f'{raw}/{name}_id.png').convert('RGB')).astype(int); i = I0[..., 0] + 256 * I0[..., 1] + 65536 * I0[..., 2]; i[(i % 65536) == 0] = 0; W = H * 16 // 9; k = im.shape[0] // H
    g = im.mean(-1, keepdims=True); c = ((g + (im - g) * sat) / 255 * lift).clip(0, 1) ** gam * 255; cut = lambda z: z.reshape(H, k, W, k, *z.shape[2:]).swapaxes(1, 2).reshape(H, W, k * k, *z.shape[2:]); U, v = np.unique(i, return_inverse=True); size = np.bincount(v.ravel()).astype(float); v = v.reshape(i.shape)
    B, C = cut(v), cut(c); score = np.stack([(B == B[..., [j]]).sum(-1) for j in range(k * k)], -1) * (1 + .9 * (size[B] < 60 * k * k)); I = np.take_along_axis(B, score.argmax(-1)[..., None], 2)[..., 0]
    if EYES: ey = np.isin(U[B] % 65536, EYES); I = np.where(ey.sum(-1) >= 3, np.take_along_axis(B, ey.argmax(-1)[..., None], 2)[..., 0], I)
    same = (B == I[..., None])[..., None]; col = (C * same).sum(2) / same.sum(2); l = col.mean(-1)      # small telling things get extra votes
    return U[I], col, np.where(size[I] > 40 * k * k, patches(l, 3), l)
def strip(raw, names, H=270, steps=4, pop=1.42, big=14, sat=1.18, gam=.92, lift=1.05, sky=10, colours=72, fade=11, hold=7):      # all frames of a shot share one set of colours, so nothing flickers
    who = {int(k): v for k, v in json.load(open(f'{raw}/{names[-1]}_id.json')).items()}; EYES[:] = [k for k, v in who.items() if v[0] == 'eye']; F = [split(raw, n, H, sat, gam, lift) for n in names]; W = H * 16 // 9
    for t in range(1, len(F)): (I0, c0, l0), (I1, c1, l1) = F[t - 1:t + 1]; st = (I0 == I1) & (np.abs(c0 - c1).max(-1) < hold) & (np.abs(l0 - l1) < hold); c1[st] = c0[st]; l1[st] = l0[st]      # what does not really change, does not change at all
    I, col, lum = (np.stack(z) for z in zip(*F)); U, I = np.unique(I, return_inverse=True); I = I.reshape(lum.shape); q = np.zeros(col.shape)
    def key(u):
        w = who.get(int(u) % 65536)
        return 'sky@5' if u == 0 or not w else w[0] + '@%d' % min(5, max(0, int(np.log2(max(10, w[2]) / 10) * 1.2)))
    K = np.array([key(u) for u in U]); nm, kk = np.unique(K, return_inverse=True); M = kk[I]; many = {'sky': (sky, 4), 'veld': (9, 3), 'field': (9, 3), 'riftm': (9, 1), 'crack': (4, 1), 'globe': (6, 1)}
    for j, n in enumerate(nm):
        z = M == j; b_ = n.split('@')[0]
        if not z.any(): continue
        px, lu = col[z], lum[z]
        if b_ in many:      # things of several colours: pick the colours, not only light and dark
            c, rad = many[b_]; md = np.median(px, 0); s = np.stack([np.stack([patches(np.where(z[f], col[f, ..., e], md[e]), rad) for e in range(3)], -1) for f in range(len(F))]) if rad > 1 else col; P = palette(s[z][::max(1, len(px) // 60000)], c); q[z] = P[((s[z][:, None] - P) ** 2 * (2, 4, 3)).sum(-1).argmin(-1)]; continue
        lo, hi = np.percentile(lu, (3, 97)); m = max(1, min(steps + b_.startswith('sea') - b_.startswith(('bal', 'ld')), int(round((hi - lo) / fade)) + 1)); t = lo + (hi - lo) * np.arange(1, m) / m; b = np.digitize(lu, t); R = np.array([px[b == e].mean(0) if (b == e).any() else [np.nan] * 3 for e in range(m)]); ok = ~np.isnan(R[:, 0]); R = np.stack([np.interp(np.arange(m), np.arange(m)[ok], R[ok, e]) for e in range(3)], -1)
        want = 46 if b_.startswith(SOFT) else 30 if b_ in ('grn', 'irn', 'volc', 'tile', 'hm', 'hm2') else 0; have = R[-1].mean() - R[0].mean(); mid = R.mean(0); R2 = mid + (R - mid) * pop; Lm = R2.mean(1, keepdims=True)      # smoke, metal and mountains always get real light and dark
        R = R2 if have * pop >= want else R2 * np.clip((Lm.mean() + np.linspace(-.5, .5, m)[:, None] * want) / np.maximum(Lm, 1), .5, 1.9); u = (np.arange(m) / max(1, m - 1))[:, None]; R = R + (m > 1) * ((1 - u) ** 2 * np.array([-6, -4, 11]) + u ** 2 * np.array([13, 8, -6])); q[z] = np.clip(R, 0, 255)[b]      # dark shades lean blue, light ones warm
    base = [a.split('@')[0] for a in K]; body = {}; J = np.array([body.setdefault(b if b in ('stucco', 'paper') else who[int(u) % 65536][1], 10 ** 6 + len(body)) if b in ('hide', 'riftm', 'crack', 'stucco', 'paper') else a for a, (u, b) in enumerate(zip(U, base))])[I]      # an animal is one body, not a pile of parts
    issky = np.array([b == 'sky' for b in base])[I]; soft = np.array([b.startswith(SOFT + ('sky', 'riftm', 'crack', 'dst')) for b in base])[I]; near = np.array([(.42, .5, .6, .72, .82, .9)[int(a[-1])] for a in K])[I]; out = []
    for f in range(len(F)):
        cnt = np.bincount(I[f].ravel(), minlength=len(U)); bm = (cnt[I[f]] > big) & ~soft[f]; L = q[f].mean(-1); e = np.zeros((H, W), bool); x = q[f]; jf = J[f]
        for ax in (0, 1):
            for sg in (1, -1): s = lambda a: np.roll(a, sg, ax); e |= bm & (jf != s(jf)) & (s(issky[f]) | s(bm) & ((L < s(L)) | ((L == s(L)) & (sg > 0))))
        e[0] = e[-1] = 0; e[:, 0] = e[:, -1] = 0; top = bm & (I[f] != np.roll(I[f], 2, 0)) & (I[f] == np.roll(I[f], 1, 0)) & ~e; top[:2] = 0; x[top] = np.minimum(255, x[top] * 1.12 + 8); x[e] = x[e] * near[f][e][:, None] + np.array([8, 4, 14]); x = clean(np.clip(x, 0, 255)); x[np.isin(U[I[f]] % 65536, EYES)] = (36, 26, 36); out.append(x)      # far things get softer lines
    A = np.stack(out); P = palette(A.reshape(-1, 3)[::max(1, A.size // 3 // 300000)], colours).round(); u, v = np.unique(A.reshape(-1, 3).round().astype('uint8'), axis=0, return_inverse=True); ix = np.concatenate([((c[:, None].astype(float) - P) ** 2 * (2, 4, 3)).sum(-1).argmin(-1) for c in np.array_split(u, len(u) // 4000 + 1)])
    return ix[v.ravel()].reshape(A.shape[:3]).astype('uint8'), P.astype('uint8')
OPT = dict(london=dict(gam=.82, lift=1.12), rails=dict(gam=.95), railsnear=dict(gam=.95), plassey=dict(gam=.85, lift=1.1), zulu=dict(gam=1.15, lift=1.0, sat=1.1), batrift=dict(steps=6, gam=.95), gaterift=dict(steps=6, gam=.95))
def shot(job):
    import glob, os; raw, n, out = job; N = sorted(os.path.basename(p)[:-4] for p in glob.glob(f'{raw}/{n}_*.png') if not p.endswith('_id.png')); a, P = strip(raw, N, **OPT.get(n, {})); C = min(8, len(a)); S = np.zeros((-(-len(a) // C) * 270, C * 480), 'uint8')
    for i, x in enumerate(a): S[i // C * 270:i // C * 270 + 270, i % C * 480:i % C * 480 + 480] = x
    im = Image.fromarray(S, 'P'); im.putpalette(P.tobytes()); im.save(f'{out}/{n}.png', optimize=True); print(n, len(a), 'pictures', im.size, os.path.getsize(f'{out}/{n}.png') // 1024, 'KB,', 'changing from one to the next: %.1f%%' % (100 * np.mean(a[1:] != a[:-1]) if len(a) > 1 else 0), flush=True)
if __name__ == '__main__':      # python pixelart.py RAW OUT_FOLDER shot [shot ...]
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex: list(ex.map(shot, [(sys.argv[1], n, sys.argv[2]) for n in sys.argv[3:]]))
