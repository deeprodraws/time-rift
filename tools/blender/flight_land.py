# Voting Day Flight: the land, as a small model world lit by one low sun on the right, then painted in few hand-picked colors.
#   python flight_land.py OUT_DIR        flight-far.png (the mountain wall), flight-mid.png (green spurs), flight-near.png (hills with a red road)
# No Blender: hills are height maps seen from a little above; each layer has its own hazy color ramps, darker and richer toward the viewer.
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")   # many threads fight over a busy processor and never finish
import sys, numpy as np
from scipy.ndimage import median_filter, gaussian_filter, uniform_filter
from PIL import Image
OUT = sys.argv[1]; hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float); RP = lambda s: np.array([hx(c) for c in s.split()])
def noise(shape, cell, seed):
    r = np.random.default_rng(seed); h, w = shape; cy, cx = (cell if isinstance(cell, tuple) else (cell, cell)); g = r.random((int(h / cy) + 3, int(w / cx) + 3)); y, x = np.mgrid[0:h, 0:w]; y = y / cy; x = x / cx; i, j = y.astype(int), x.astype(int); f, e = y - i, x - j; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e)
    return (g[i, j] * (1 - e) + g[i, j + 1] * e) * (1 - f) + (g[i + 1, j] * (1 - e) + g[i + 1, j + 1] * e) * f
def fbm(shape, cell, seed, n=4, ridge=False):
    s, a, t = 0, 1, 0
    for k in range(n): v = noise(shape, tuple(c / 2 ** k for c in cell) if isinstance(cell, tuple) else cell / 2 ** k, seed + k); v = 1 - np.abs(v * 2 - 1) if ridge else v; s = s + v * a; t += a; a *= .5
    return s / t
K = 2   # samples per pixel
def render(h, mat, W, H, base, tilt, sun=(.78, -.3, .42), el=.42):
    """h, mat: [depth, x] in samples, depth 0 is nearest. Gives light 0..1, material and depth per screen sample."""
    D, w = h.shape; hy, hx_ = np.gradient(gaussian_filter(h, .8)); n = np.dstack([-hx_, -hy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); s = np.array(sun) / np.linalg.norm(sun); lit = np.clip((n * s).sum(2), 0, 1)
    x = np.arange(w); q = h - x * -1 * 0; far = np.maximum.accumulate((h - x[None] * el)[:, ::-1], axis=1)[:, ::-1]; shade = np.clip((far - (h - x[None] * el)) / 5, 0, 1); lit = lit * (1 - shade * .85); sky = .5 + .5 * n[..., 2]
    val = lit * .8 + sky * .2; L = np.zeros((H * K, w)); M = np.full((H * K, w), -1); Z = np.zeros((H * K, w)); top = np.full(w, H * K); cols = np.arange(w)
    d = np.arange(D)[:, None]; y = np.minimum.accumulate(np.clip((base * K - h * np.cos(tilt) - d * np.sin(tilt)).astype(np.int16), 0, H * K), axis=0)
    for q in range(H * K): k = (y > q).sum(0); on = k < D; c = cols[on]; k = k[on]; L[q, c] = val[k, c]; M[q, c] = mat[k, c]; Z[q, c] = k   # the first (nearest) depth that reaches this row
    return L, M, Z
def paint(L, M, Z, ramps, cuts, line=None, smooth=5):
    h, w = L.shape; H, W = h // K, w // K; n = len(ramps); votes = np.stack([uniform_filter((M == i).astype(float), K)[K // 2::K, K // 2::K][:H, :W] for i in range(n)]); m = votes.argmax(0); on = (M >= 0)[K // 2::K, K // 2::K][:H, :W]
    v = uniform_filter(L, K)[K // 2::K, K // 2::K][:H, :W]; v = median_filter(v, smooth); out = np.zeros((H, W, 4)); z = Z[K // 2::K, K // 2::K][:H, :W]
    for i, r in enumerate(ramps): q = np.digitize(v, cuts[i] if isinstance(cuts[0], (list, tuple)) else cuts); q = np.clip(q, 0, len(r) - 1); k = on & (m == i); out[k, :3] = r[q][k]
    if line is not None: jump = np.zeros((H, W), bool); jump[1:] = (np.abs(z[1:] - z[:-1]) > line[1]) & on[1:] & on[:-1]; out[jump, :3] = out[jump, :3] * .55 + hx(line[0]) * .45
    out[on, 3] = 255; return out, m, z
save = lambda a, n: Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/{n}.png', optimize=True)
H = 270
def width(n): global W, w, X; W = n; w = n * K; X = np.arange(w)
STATIONS = [420 + 262 * i for i in range(12)]   # the same places as in flight-rules.js: no trees there
width(960)

def folds(n, seed, lo, hi, deep):
    """a zigzag line with uneven steps: big flat planes that turn toward the light and away from it"""
    r = np.random.default_rng(seed); xs, vs, x, up = [0], [0.], 0, True
    while x < n: x += r.uniform(lo, hi) * (1.25 if up else .8); xs.append(x); vs.append(r.uniform(.65, 1) * deep if up else r.uniform(0, .3) * deep); up = not up
    return np.interp(np.arange(n), xs, vs)
def mounds(D, w, L):
    y = np.arange(D)[:, None]; h = np.zeros((D, w))
    for cx, cy, rx, ry, z in L: q = np.sqrt(((X[None] - cx * K) / (rx * K)) ** 2 + ((y - cy) / ry) ** 2); h = np.maximum(h, z * np.clip(1 - q, 0, 1) ** .9 + 0 * h) if z < 0 else np.logaddexp(h / 5, z * (np.cos(np.clip(q, 0, 1) * np.pi) * .5 + .5) / 5) * 5 - np.log(2) * 5 * 0
    return h

# the mountain wall: dark folded cliffs, only the sides that face the low sun catch it. Fine cracks, no blobs
D = 260; y = np.arange(D)[:, None]; front = 118 + folds(w, 3, 60, 150, 78) + folds(w, 9, 9, 26, 11) + folds(w, 19, 3, 8, 3); top = 138 + folds(w, 15, 110, 260, 58) + folds(w, 27, 14, 44, 10); lean = 34
for cx, cw, z in ((214, 24, 30), (560, 40, 34)): d = np.abs(X / K - cx); top = top + z * np.clip((cw - d) / 9, 0, 1)
for cx, cw in ((250, 8), (420, 14), (640, 10)): d = np.abs(X / K - cx); front = front + 60 * np.clip((cw - d) / 6, 0, 1); top = top - 30 * np.clip((cw - d) / 6, 0, 1)
d = np.minimum(np.abs(X / K - 524), np.abs(X / K - 880)); gap = np.clip((62 - d) / 34, 0, 1); front = front + gap * 110; top = top - gap * 118   # the pass where the sun comes up
t = np.clip((y - front) / lean, 0, 1); foot = 54; rid = gaussian_filter(fbm((D, w), (120, 46), 41, 3, True), 2); u = np.clip(y / front, 0, 1); skirt = u ** 1.5 * foot + rid * 34 * np.sin(np.clip(u, 0, 1) * np.pi) ** .6
h = np.where(y < front, skirt, foot + (top - foot) * t); mat = np.where(y < front - 1, 0, np.where(t < 1, 1, 0)); L, M, Z = render(h, mat, W, H, 168, .2, el=.22)
o, m, z = paint(L, M, Z, [RP('262f48 2a344c 303a50 3a4354 4c4e58'), RP('242a44 2e3450 40405c 78585c b8805c eab878')], [[.2, .34, .5, .68], [.12, .22, .34, .5, .66]], None, 3); save(o, 'flight-far')
width(1780)
# foothills: worn ridges in every direction, mostly in shadow
D = 170; y = np.arange(D)[:, None]; h = mounds(D, w, [(60 + i * 126 + (i * 37) % 31, 100 + (i * 53) % 42, 90 + (i * 29) % 24, 84, 34 + (i * 41) % 24) for i in range(15)]); h = h + gaussian_filter(fbm((D, w), (90, 70), 51, 4, True), 1.5) * 34 * np.clip(h / 22, .2, 1); L, M, Z = render(h, np.zeros((D, w), int), W, H, 206, .3, el=.3)
o, m, z = paint(L, M, Z, [RP('1c2a3a 22333f 2c3e44 404a46 645c48 947c50')], [.2, .33, .47, .62, .77], None, 3); save(o, 'flight-mid')
width(3640)
# the high plain: dry grass, foot paths, long shadows. Seen well from above
D = 330; y = np.arange(D)[:, None]; h = mounds(D, w, [(60 + i * 240 + (i * 71) % 60, 210 + (i * 67) % 95, 150 + (i * 43) % 50, 115, 28 + (i * 23) % 13) for i in range(16)] + [(200 + i * 270, 55, 150, 75, 15) for i in range(14)]) + gaussian_filter(fbm((D, w), (26, 130), 77, 3), 2) * 11
at = np.array([700 + 1300 * i for i in range(6)]); near = np.abs(X[None, :, None] - at[None, None]).argmin(2)[0]; p1 = at[near][None] + np.sin(y / 60) * 170 + y * .5; p2 = at[near][None] + 340 - np.sin(y / 70 + 1) * 150; wob = noise((D, w), 24, 88) * 8; dist = np.minimum(np.abs(X[None] - p1 + wob), np.abs(X[None] - p2 + wob)); mat = np.where(dist < 6 - y * .012, 1, 0); dry = fbm((D, w), (14, 120), 93, 3); mat[(mat == 0) & (dry > .62)] = 2
L, M, Z = render(h, mat, W, H, 300, .62, el=.26); o, m, z = paint(L, M, Z, [RP('1c2834 28363a 3e4a3c 6a6440 a48848 dcb45c'), RP('342c38 5c4440 94664c d09c64'), RP('20282e 303636 4e4a38 80683e b88c48 e8bc64')], [[.2, .34, .5, .66, .8], [.3, .5, .7], [.2, .34, .5, .66, .8]], None, 5)
r = np.random.default_rng(5); on = o[..., 3] > 0
def tree(x, y, k):   # a low thorn tree with a flat crown and a long shadow to the left
    for q in range(int(16 * k)): 
        yy = min(H - 1, y + q // 9); xx = x - q - 1
        if 0 <= xx < W: o[yy, xx, :3] = o[yy, xx, :3] * .5 + hx('141c30') * .5
    for dy in range(int(3 * k)): o[max(0, y - dy), x, :3] = hx('1c1c28')
    for row, (a, b) in enumerate(((-3, 3), (-5, 5), (-5, 5), (-3, 4))):
        for xx in range(int(x + a * k), int(x + b * k) + 1):
            yy = int(y - 3 * k - 3 + row)
            if 0 <= xx < W and 0 <= yy < H: o[yy, xx] = [*(hx('8c7c40') if row == 0 and xx > x else hx('485038') if xx > x + 1 else hx('1e2c30')), 255]
for _ in range(230):
    x, y_ = int(r.integers(8, W - 8)), int(192 + 70 * r.random() ** 1.2)
    if on[y_, x] and m[y_, x] != 1 and min(abs(x - q) for q in STATIONS) > 118: tree(x, y_, .5 + (y_ - 185) / 85)
for _ in range(7500):
    x, y_ = int(r.integers(1, W - 1)), int(205 + 64 * r.random() ** .8)
    if on[y_, x] and m[y_, x] != 1: o[y_, x, :3] = np.clip(o[y_, x, :3] * (1.22 if r.random() < .5 else .8), 0, 235)
save(o, 'flight-near')

# the ledge of the last village: a broken-off tower of the same rock with a flat top
width(300); D = 170; y = np.arange(D)[:, None]; c = np.abs(X / K - 150); edge = 104 + folds(w, 5, 30, 70, 22) - 11 + folds(w, 8, 6, 14, 6); side = np.clip((edge - c) / 5, 0, 1); front = 34 + folds(w, 3, 40, 90, 30) + folds(w, 9, 7, 20, 8); t = np.clip((y - front) / 12, 0, 1) * np.clip((edge - c) / 7, 0, 1) * np.clip((150 - y) / 8, 0, 1)
h = 226 * t + noise((D, w), 14, 4) * 2; h[(t <= 0)] = -400; mat = np.where(t < 1, 1, 0); L, M, Z = render(h, mat, W, H, 300, .5, el=.26); o, m, z = paint(L, M, Z, [RP('28363a 3e4a3c 6a6440 a48848 dcb45c'), RP('1c2038 282c48 383854 70545c b07c5c eab878')], [[.2, .34, .5, .7], [.12, .22, .34, .5, .66]], None, 3); save(o, 'flight-ledge')
