# Voting Day Flight: helicopter, ballot box, huts, school and signs as small solid shapes, lit by the same low sun on the right.
#   python flight_sprites.py OUT_DIR heli|props [one]     flight-heli.png (7 tilts in a row), flight-props.png + flight-props.json
# Every shape is a distance formula; a ray per sample finds the nearest one. Each pixel then belongs to ONE part (a vote) and gets one of
# that part's few hand-picked shades. Dark lines where parts meet. No Blender, no filters.
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")   # many threads fight over a busy processor and never finish
import sys, json, numpy as np
from PIL import Image
OUT, WHAT = sys.argv[1:3]; hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float); K = 3; INK = hx('1c1834'); SUN = np.array([.62, -.5, .6]); SUN /= np.linalg.norm(SUN)
RAMP = {k: np.array([hx(c) for c in v.split()]) for k, v in dict(red='1c2434 2e3a3c 4c5444 8c7c54 e4b474', white='34384c 5c5c68 9c9080 e8d0a0', glass='1c2c40 304c5c 64848c f0d8a4', dark='141626 24283a 4c4c54', steel='242a38 40464c 746c60', thatch='2c2834 483c3c 74583f a88450 dcb470',
    mud='342c38 5c4440 906450 cc9860', cream='3c3c50 68606c a89484 ecd0a0', door='141626 1e2030', tin='2c3448 48505c 746e6c b8a07c', green='1c3038 344c40 64744c', blue='242c48 34486c 6c7c8c', gold='74502c b8843c ecc060', wood='2c2434 4c3838 7c5c44').items()}
CUT = {2: [.45], 3: [.38, .66], 4: [.3, .52, .76], 5: [.24, .42, .62, .82]}
def ell(p, c, r): q = (p - c) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
def cap(p, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb; v = b - a; t = np.clip(((p - a) @ v) / (v @ v), 0, 1); return np.linalg.norm(p - a - t[..., None] * v, axis=-1) - (ra + (rb - ra) * t)
def box(p, c, h, r=.6): q = np.abs(p - c) - (np.array(h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def cyl(p, c, r, h): q = np.stack([np.hypot(p[..., 0] - c[0], p[..., 1] - c[1]) - r, np.abs(p[..., 2] - c[2]) - h], -1); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0)
def cone(p, c, r, h): d = np.hypot(p[..., 0] - c[0], p[..., 1] - c[1]); z = p[..., 2] - c[2]; n = np.hypot(r, h); return np.maximum((d * h + (z - h) * r) / n, -z)
def shot(scene, skin, W, H, ox, oy, look=.16, turn=0.):
    """scene(p) -> distances stacked last; skin(id, p) -> part names. (ox, oy) is the origin in the picture; 1 unit = 1 pixel"""
    u, v = (np.arange(W * K) + .5) / K - ox, oy - (np.arange(H * K) + .5) / K; U, V = np.meshgrid(u, v); cl, sl = np.cos(look), np.sin(look); f = np.array([0, cl, -sl]); up = np.array([0, sl, cl]); o = U[..., None] * np.array([1., 0, 0]) + V[..., None] * up - f * 140; ct, st = np.cos(turn), np.sin(turn)
    R = np.array([[ct, 0, -st], [0, 1, 0], [st, 0, ct]]); F = np.float32; o = ((o @ R).reshape(-1, 3) + (f @ R) * 60).astype(F); d = (f @ R).astype(F); sun = (SUN @ R).astype(F); n_ = len(o); t = np.zeros(n_, F); live = np.arange(n_); hit = np.zeros(n_, bool)
    for _ in range(60):   # only rays that are still flying are worked on; one that has passed the object is dropped
        q = scene(o[live] + t[live, None] * d).min(-1); t[live] += q * .9; done = q < .04; hit[live[done]] = True; live = live[~done & (t[live] < 175)]
        if not len(live): break
    hi = np.flatnonzero(hit); p = o[hi] + t[hi, None] * d; idh = scene(p).argmin(-1); e = .15; g = np.stack([scene(p + (e * a).astype(F)).min(-1) - scene(p - (e * a).astype(F)).min(-1) for a in np.eye(3)], -1); n = g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)
    s = np.full(len(hi), 1.5, F); lt = np.ones(len(hi)); go = np.arange(len(hi))
    for _ in range(22):
        q = scene(p[go] + s[go, None] * sun).min(-1); dark = q < .08; lt[go[dark]] = 0; s[go] += np.clip(q, .6, 8); go = go[~dark & (s[go] < 60)]
        if not len(go): break
    names = list(RAMP); part = np.full(n_, -1); part[hi] = skin(idh, p, names); val = np.zeros(n_); val[hi] = np.clip(n @ sun, 0, 1) * lt * .78 + .22 * (.5 + .5 * (n @ (np.array([0, 0, 1.]) @ R))); idx = np.zeros(n_, int); idx[hi] = idh; part, val, idx, t, hit = (a.reshape(U.shape) for a in (part, val, idx, t, hit))
    vote = np.stack([(part == i).reshape(H, K, W, K).sum((1, 3)) for i in range(-1, len(names))], -1); vote[..., 0] = vote[..., 0] * .9; m = vote.argmax(-1) - 1; mm = np.repeat(np.repeat(m, K, 0), K, 1); same = part == mm; c = same.reshape(H, K, W, K).sum((1, 3)); L = (val * same).reshape(H, K, W, K).sum((1, 3)) / np.maximum(c, 1); idv = (np.where(same, idx, 0)).reshape(H, K, W, K).max((1, 3)); Z = (np.where(hit, t, 0)).reshape(H, K, W, K).max((1, 3))
    out = np.zeros((H, W, 4))
    for i, k in enumerate(names): q = m == i; out[q, :3] = RAMP[k][np.digitize(L, CUT[len(RAMP[k])])][q]
    on = m >= 0; out[on, 3] = 255
    for ax in (0, 1): a = np.roll(Z, 1, ax); b = np.roll(on, 1, ax); j = on & b & (Z - a > 2.2); out[j, :3] = out[j, :3] * .35 + INK * .65
    pad = np.zeros((H, W), bool)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): pad |= np.roll(on, (dy, dx), (0, 1))
    pad &= ~on; pad[0] = pad[-1] = False; pad[:, 0] = pad[:, -1] = False; out[pad] = [*INK, 255]; return out
I = lambda names, k: names.index(k)
# --- the helicopter, nose to the right: a long low army transport, engine on the roof, thin tail
def heli(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; body = np.minimum(box(p, [-2, 0, 0], [24, 9, 9], 5), ell(p, [20, 0, -1.5], np.array([17, 8.6, 8.2]))); door = box(p, [-3, -9, 0], [10, 3.4, 7], 1); body = np.maximum(body, -door)
    boom = cap(p, [-22, 0, 3], [-70, 0, 7], 5.4, 1.7); eng = np.minimum(box(p, [-4, 0, 10.5], [16, 6, 3.6], 3), cap(p, [8, 0, 11], [14, 0, 9], 3, 1.4)); mast = np.minimum(cyl(p, [0, 0, 17], 1.3, 4), box(p, [0, 0, 20], [4, 1.5, .9], .5)); fin = np.minimum(cap(p, [-69, 0, 7], [-77, 0, 21], 2.6, 1.6), box(p, [-60, 0, 6.6], [3.5, 9, .7], .5))
    sk = [cap(p, [-16, s * 9, -16.5], [22, s * 9, -16.5], .9) for s in (-1, 1)] + [cap(p, [22, s * 9, -16.5], [27, s * 9, -14], .9) for s in (-1, 1)] + [cap(p, [a, s * 6, -8], [a, s * 9, -16.5], .8) for s in (-1, 1) for a in (-9, 13)]; ex = cap(p, [-18, -2, 11], [-24, -4, 12], 2.4)
    inner = box(p, [-3, 3, 0], [11, 1, 8], .5); return np.stack([body, boom, eng, mast, fin, np.min(sk, 0), ex, inner], -1)
def heli_skin(i, p, N):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; r = np.full(i.shape, I(N, 'red')); pane = (x > 14) & (z > -2.4) & (z < 5.4) & (x < 34.5); r = np.where((i == 0) & pane & (np.abs(x - 23.5 - z * .3) > .8), I(N, 'glass'), r); r = np.where((i == 1) & (np.abs(x + 52) < 2), I(N, 'white'), r)
    r = np.where(i == 2, I(N, 'red'), r); r = np.where((i == 3) | (i == 5) | (i == 6), I(N, 'dark'), r); r = np.where(i == 7, I(N, 'door'), r); r = np.where((i == 0) & (y > -8.2) & (np.abs(x + 3) < 10) & (np.abs(z) < 7), I(N, 'door'), r); return r
if WHAT == 'heli':
  A = [.1] if len(sys.argv) > 3 else [-.3, -.2, -.1, 0, .1, .2, .3]; Image.fromarray(np.concatenate([shot(heli, heli_skin, 132, 92, 86, 48, .2, -a) for a in A], 1).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT + ('/flight-heli1.png' if len(A) == 1 else '/flight-heli.png'), optimize=True); sys.exit()
# --- things on the ground
def hut(r, h, t, col): 
    def f(p): return np.stack([cyl(p, [0, 0, h / 2], r, h / 2), cone(p, [0, 0, h - 2.5], r + 5, t), box(p, [2, -r, h * .36], [3.4, 2, h * .4], .5), cap(p, [0, 0, h + t - 5], [0, 0, h + t - 1], 1.6, 1)], -1)
    def g(i, p, N): z = p[..., 2]; a = np.arctan2(p[..., 1], p[..., 0]); w = np.where((z < 4), I(N, col[1]), I(N, col[0])); zig = np.abs(((a * r / 6) % 1) - .5) * 5; w = np.where((z > h * .55) & (z < h * .55 + 1.6 + zig), I(N, col[1]), w); return np.choose(i, [w, I(N, 'thatch'), I(N, 'door'), I(N, 'wood')])
    return f, g
def school(p): return np.stack([box(p, [0, 8, 13], [46, 14, 13], .5), np.maximum(np.abs(p[..., 0]) - 51, np.abs((p[..., 1] - 8) * .42 + (p[..., 2] - 29)) - 1.2) + np.maximum(np.abs(p[..., 1] - 6) - 20, 0) * .5, box(p, [0, -6.5, 10], [6, 1, 10], .4), box(p, [-26, -6.5, 14], [7, 1, 5], .4), box(p, [26, -6.5, 14], [7, 1, 5], .4), np.minimum(cap(p, [-46, -12, 0], [-46, -12, 23], 1.1), np.minimum(cap(p, [46, -12, 0], [46, -12, 23], 1.1), np.minimum(cap(p, [-14, -12, 0], [-14, -12, 23], 1.1), cap(p, [14, -12, 0], [14, -12, 23], 1.1)))), box(p, [0, 0, 1], [50, 14, 1.5], .4)], -1)
def school_skin(i, p, N): z = p[..., 2]; return np.choose(i, [np.where(z < 5, I(N, 'mud'), I(N, 'cream')), I(N, 'tin'), I(N, 'door'), I(N, 'glass'), I(N, 'glass'), I(N, 'wood'), I(N, 'steel')])
def ballot(p): return np.stack([box(p, [0, 0, 7], [8, 6, 7], .8), box(p, [0, 0, 14.4], [8.6, 6.6, 1.2], .5), box(p, [0, 0, 15.6], [4, 1, .5], .2)], -1)
def ballot_skin(i, p, N): return np.choose(i, [np.full(i.shape, I(N, 'steel')), I(N, 'white'), I(N, 'door')])
def big(f, g, k): return (lambda p: f(p / k) * k), (lambda i, p, N: g(i, p / k, N))
P = {}
for n, a, k, W, H, ox, oy in (('hut0', (15, 15, 15, ('cream', 'mud')), .8, 40, 34, 20, 29), ('hut1', (14, 14, 14, ('mud', 'cream')), .74, 38, 32, 19, 27), ('hut2', (17, 15, 17, ('mud', 'mud')), .82, 44, 38, 22, 32)): P[n] = shot(*big(*hut(*a), k), W, H, ox, oy, .5)
P['school'] = shot(*big(school, school_skin, .95), 112, 60, 56, 49, .5); P['ballot'] = shot(*big(ballot, ballot_skin, .8), 20, 20, 10, 16, .3)
w = sum(a.shape[1] for a in P.values()); sheet = np.zeros((90, w, 4)); x = 0; J = {}
for k, a in P.items(): sheet[:a.shape[0], x:x + a.shape[1]] = a; J[k] = [x, 0, a.shape[1], a.shape[0]]; x += a.shape[1]
Image.fromarray(sheet.clip(0, 255).astype(np.uint8), 'RGBA').save(OUT + '/flight-props.png', optimize=True); json.dump(J, open(OUT + '/flight-props.json', 'w')); print(J)
