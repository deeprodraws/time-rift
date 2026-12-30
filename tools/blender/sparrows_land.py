# The Last Sparrows: hills cut into rice steps, drawn as pixel art. Flat colors, one crisp bright line on every edge, no soft shading and no noise.
#   python sparrows_land.py OUT_DIR [far|mid|near]
# A smooth height map only says WHERE each step is. The coloring is by rule, like drawing by hand: field, edge line, wall, dark foot, rice plants in rows.
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT = sys.argv[1]; WHICH = sys.argv[2:] or ['far', 'mid', 'near']; H = 270; hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
def save(o, n): Image.fromarray(o, 'RGBA').save(f'{OUT}/sparrows-{n}.png', optimize=True)
def dot(o, x, y, c):
    if 0 <= x < o.shape[1] and 0 <= y < H: o[y, x] = (*hx(c), 255)

def far():   # steep limestone hills in three flat layers: dark body, lit side with a jagged border, bright rim, a few cracks, bushes on top
    W = 960; o = np.zeros((H, W, 4), np.uint8)
    for base, amp, seed, (dark, mid, lit, rim, crack) in ((176, 112, 4, ('8c4874', 'a45878', 'd07870', 'ffb878', '7c3c6c')), (190, 88, 21, ('5c3468', '704070', 'a05070', 'e88868', '4c2c5c')), (204, 62, 9, ('34245c', '402c64', '643868', 'b05c68', '281c4c'))):
        r = np.random.default_rng(seed); x = -20; P = []
        while x < W + 40: w = int(r.integers(17, 40)); P.append((x, w, int(amp * r.uniform(.3, 1) * (.75 + w / 100)))); x += int(w * r.uniform(.7, 1.5))
        for x0, w, h in sorted(P, key=lambda p: -p[2]):
            # the outline: a steep wall on each side with one or two shoulders, and a crooked top
            def side(): a = r.uniform(.5, .8); b = r.uniform(.25, .6); return np.interp(np.linspace(0, 1, w + 1), [0, .16, .34, a, a + .08, 1], [0, .03, r.uniform(.06, .14), r.uniform(.2, .36), b + .2, 1.0])
            left, right = side(), side(); jag = np.cumsum(r.choice([-1, 0, 0, 1], H)) // 2; bush = r.integers(0, 3, 2 * w + 4)
            tops = {}
            for x in range(x0 - w, x0 + w + 1):
                d = x - x0; q = (left if d < 0 else right)[abs(d)]; t = base - int(h * (1 - q)); k = d + w
                if q < .4: t -= [0, 1, 2, 2, 1, 0, 0][k % 7] if bush[k // 7] else [0, 1, 1, 0, 0, 0, 0][k % 7]   # round little tree crowns
                tops[x] = t
            for x, t in tops.items():
                if not 0 <= x < W: continue
                for y in range(max(0, t), base + 30):
                    edge = x0 - int(w * .1) + jag[y] + (y - base + h) // 9; edge2 = edge + int(w * .34) + jag[(y * 3) % H]; o[y, x] = (*hx(dark if x < edge else mid if x < edge2 else lit), 255)
                if x > x0 - w * .2: dot(o, x, t, rim if x > x0 + w * .05 else lit)
                if tops.get(x + 1, H) > t + 1 and x > x0:
                    for y in range(t, min(tops.get(x + 1, H), base)): dot(o, x, y, rim)
            for _ in range(int(w * .42)):   # ledges and cracks: short strokes that follow the rock
                cx = x0 + int(r.uniform(-.75, .75) * w); cy = base - int(h * r.uniform(.12, .8)); c = crack if cx < x0 + w * .2 else mid; n = int(r.integers(4, 13))
                for k in range(n):
                    X, Y = (cx + k // 4, cy + k) if _ % 3 else (cx + k, cy + (k > n // 2))
                    if X in tops and tops[X] + 4 < Y < base and 0 <= X < W: dot(o, X, Y, c)
        for i in range(int(W / 30)):   # mist: flat straight streaks between the layers
            cx, cy, n = int(r.integers(0, W)), base - 14 + int(r.integers(0, 24)), int(r.integers(26, 80))
            for j in range(3):
                for X in range(cx - n + j * 9, cx + n - j * 13): dot(o, X, cy + j - 1, {176: 'd8848c', 190: 'a8607c', 204: '74487c'}[base])
    save(o, 'far')

def terraces(W, D, hills, slope, step, rise, base, squash, seed, C, near):
    """step: height between fields; rise: pixels of a wall; squash: how flat the ground looks"""
    # contour lines of a very smooth random surface wind like real rice hills. hills = (wide, deep, height, height of the last ridge)
    a, b, k, back = hills; rr = np.random.default_rng(seed + 100); m = lambda sx, sz: (lambda f: f / f.std())(gaussian_filter(rr.standard_normal((D, W)), (sz, sx))); z = np.arange(D)[:, None]; h = z * slope + k * (m(a, b) + .42 * m(a * .42, b * .5)); h = h + back * np.clip((z - D * .62) / (D * .38), 0, 1) * (1 + .5 * m(a * .8, b)); h = h - h.min()
    n = np.floor(h / step).astype(int); sun = np.gradient(h, axis=1); o = np.zeros((H, W, 4), np.uint8); kind = np.full((H, W), -1); lev = np.zeros((H, W), int); lit = np.zeros((H, W)); dep = np.zeros((H, W)); r = np.random.default_rng(seed); tone = r.random(4000)
    for X in range(W):
        top = H; last = None
        for Z in range(D):
            L = n[Z, X]; y = int(round(base - Z * squash - L * rise)); 
            if y >= top: last = L; continue
            wall = last is not None and L > last; g = sun[max(0, Z - 1), X]
            for Y in range(max(0, y), top):
                w = wall and Y < y + (L - last) * rise + 1 and Y >= y; kind[Y, X] = 1 if w else 0; lev[Y, X] = L; lit[Y, X] = g; dep[Y, X] = Z
            top = max(0, y); last = L
    field, wallc, lip, foot, plant = C['field'], C['wall'], C['lip'], C['foot'], C.get('plant')
    for Y in range(H):
        for X in range(W):
            k = kind[Y, X]
            if k < 0: continue
            g = -lit[Y, X]; s = 0 if g < -C['cut'] else 1 if g < C['cut'] else 2   # shadow side, middle, sun side
            t = int(tone[(lev[Y, X] * 13 + (X + lev[Y, X] * 157) // 1500 * 7) % 4000] * 10); f = 0 if t < 6 else 1 if t < 8 else 2
            if k == 1:
                c = wallc[s]; up = kind[Y - 1, X] if Y else -1
                if up != 1 or lev[Y - 1, X] != lev[Y, X]: c = lip[s]
                elif Y + 1 >= H or kind[Y + 1, X] != 1 or lev[Y + 1, X] != lev[Y, X]: c = foot
                elif near and (X * 5 + lev[Y, X] * 3) % 13 in (0, 6) and (Y + X) % 3: c = C['stone'][s]
            else: c = field[f][s]
            o[Y, X] = (*hx(c), 255)
    if near:   # rice in rows: small plants, dark stem and a light ear that bends to the sun side
        for Y in range(4, H):
            for X in range(2, W - 3):
                row = Y // 5; j = (X // 6 * 31 + row * 17 + lev[Y, X] * 7) % 11   # each plant stands a little off its place, some are missing
                if kind[Y, X] or Y % 5 != j % 2 or (X + (row % 2) * 3) % 6 != j % 3 or j == 10: continue
                if any(kind[Y - q, X + e] or lev[Y - q, X + e] != lev[Y, X] for q in (0, 1, 2, 3) for e in (-1, 0, 2)): continue
                g = -lit[Y, X]; s = 0 if g < -C['cut'] else 1 if g < C['cut'] else 2; t = int(tone[(lev[Y, X] * 13 + (X + lev[Y, X] * 157) // 1500 * 7) % 4000] * 10); f = 0 if t < 6 else 1 if t < 8 else 2
                if f == 2: continue
                a, b = plant[f][s]; dot(o, X, Y, a); dot(o, X, Y - 1, a); dot(o, X - 1, Y - 2, a); dot(o, X, Y - 2, b); dot(o, X + 1, Y - 3, b); dot(o, X + 2, Y - 2, b)
    else:
        for Y in range(H):
            for X in range(W):
                if kind[Y, X] == 0 and (X * 3 + Y * 7) % 8 == 0 and Y and kind[Y - 1, X] == 0: s = 2 if -lit[Y, X] > C['cut'] else 0; dot(o, X, Y, C['fleck'][s // 2])
    return o
if 'far' in WHICH: far()
if 'mid' in WHICH:
    W = 1780; L = (46, 30, 14, 14)
    save(terraces(W, 260, L, .1, 7, 5, 244, .16, 3, {'cut': .22, 'cell': 90, 'field': [('6c3c68', 'a85c5c', 'e89858'), ('4c4468', '6c6c60', 'a89858'), ('744c80', 'c87880', 'ffc088')], 'wall': ('3c2458', '5c3060', '8c4460'), 'lip': ('a05c74', 'e89068', 'ffd488'), 'foot': '2c1c4c', 'fleck': ('5c3460', 'ffc070')}, False), 'mid')
if 'near' in WHICH:
    W = 3560; L = (74, 40, 15, 30)
    save(terraces(W, 260, L, .12, 11, 8, 322, .3, 8, {'cut': .14, 'cell': 210, 'field': [('6c3858', 'b06848', 'e0a048'), ('3c4458', '5c6c50', '90904c'), ('5c3450', '8c5450', 'b87850')], 'wall': ('2c1c44', '4c2850', '74384c'), 'lip': ('a8646c', 'f0a860', 'ffe08c'), 'foot': '20143c', 'stone': ('3c2850', '64385c', '98505c'), 'plant': [[('4c2850', 'a86058'), ('74404c', 'f0b058'), ('a06038', 'ffe08c')], [('2c3048', '64785c'), ('3c5048', 'a0b060'), ('58683c', 'e0d870')]]}, True), 'near')
