# The still of Over the Andes (chapter 19), drawn in flat colors. python andes_still.py HERO.png OUT.png
# Light: a huge sun in the gap on the right. Few colors, hard edges, no blending: a mountain is one light side and one dark side split by a jagged ridge, again and again.
import math, random, sys
from PIL import Image, ImageDraw
from andes_people import figures, hx
W, H = 480, 270; im = Image.new('RGB', (W, H)); px = im.load(); INK = hx('04040c'); SUN = (322, 124, 46)
def dot(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = c if isinstance(c, tuple) else hx(c)
def R(c, x, y, w=1, h=1):
    c = c if isinstance(c, tuple) else hx(c)
    for j in range(round(y), round(y) + round(h)):
        for i in range(round(x), round(x) + round(w)): dot(i, j, c)
# ---------- sky: nine flat bands, each edge one row of checkers
SKY = [hx(c) for c in '242868 343480 503c90 7c4c98 ac5c90 d8747c f4986c ffbc70 ffdc90'.split()]
for y in range(H):
    for x in range(W):
        k = 8.4 - math.hypot((x - SUN[0]) * .62, (y - SUN[1]) * 1.12) / 25; i = int(max(0, min(8, k))); f = k - int(k)
        if 0 < k < 8 and f > .86 and (x + y) % 2: i = min(8, i + 1)
        px[x, y] = SKY[i]
r = random.Random(3)
for _ in range(46): x, y = r.randrange(200, 480), int(r.random() ** 1.6 * 46); dot(x, y, r.choice(['7c80c8', 'e8e8ff', '7c80c8']))
for x, y in ((236, 20), (292, 12), (452, 18), (404, 9)): dot(x, y, 'ffffff'); [dot(x + a, y + b, '8c90d8') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
for y in range(-SUN[2], SUN[2] + 1): h = round(math.sqrt(SUN[2] ** 2 - y * y)); R('fffce0' if y < -14 else 'fff0b0' if y < 14 else 'ffe090', SUN[0] - h, SUN[1] + y, h * 2)
def streak(x, y, w, a, b, c):                                   # a flat evening cloud, thick in the middle, ragged ends
    R(a, x, y, w); R(b, x + 5, y + 1, w - 14); R(a, x + w * .3, y - 1, w * .4); R(c, x + 12, y + 2, w - 34); R(a, x - 7, y + 1, 5); R(a, x + w + 2, y, 4)
for x, y, w in ((392, 52, 66), (416, 66, 58), (348, 92, 58), (286, 100, 40), (246, 62, 44), (436, 34, 40), (376, 80, 30)): streak(x, y, w, 'e8707c', 'ffd890', 'ffb878')
# ---------- mountains
def runs(seed, lo, hi, amp):                                    # one height per column, in long uneven steps: the edge of a layer of air or shade
    r = random.Random(seed); o = []
    while len(o) < W: o += [r.randint(-amp, amp)] * r.randint(lo, hi)
    return o
AIR = [runs(70 + i, 9, 34, 3) for i in range(3)]
def mountain(ax, ay, base, sl, sr, seed, C, snow, split=15, haze=None):
    # C: snow light, snow shade, snow mid, rock light, rock shade, edge. Rows from the top down; the list holds where light and dark meet, and grows new side ridges as the mountain widens
    r = random.Random(seed); L, Q = ax - .5, ax + .5; E = []; C = [hx(c) for c in C.split()]; spine = ax; vL, vR = sl, sr; tongues = {}; chip = {}
    for y in range(ay, base):
        d = y - ay
        if r.random() < .3: vL = sl * r.choice([.1, .5, .8, 1.2, 1.7, 2.1])
        if r.random() < .3: vR = sr * r.choice([.1, .5, .8, 1.2, 1.7, 2.1])
        L -= vL; Q += vR; spine += r.choice([-1, 0, 0, 1, 1]) * (1 if r.random() < .55 else 0) + (.12 if sr > sl else -.05)
        # side ridges: [ridge x, valley x, lean, pace]
        spots = [L] + sorted([spine] + [v for e in E for v in e[:2]]) + [Q]
        if d > 6:
            for a, b in zip(spots, spots[1:]):
                if b - a > split and r.random() < .13: m = a + (b - a) * r.uniform(.3, .7); left = m < spine; E.append([m, m + 1, (-1 if left else 1) * r.uniform(.25, .8), r.uniform(.22, .5)])
        for e in E: e[0] += e[2] * r.choice([0, .5, 1, 2]); e[1] = max(e[1] + e[2] * r.choice([0, .5, 1, 2]) + e[3] * r.choice([0, 1, 2]) * .8, e[0] + 1)
        E = [e for i, e in enumerate(E) if L < e[0] < Q]
        for x in range(round(L), round(Q) + 1):
            lit = x > spine; edge = x == round(spine) + 1
            for e in E:
                if lit:                                        # on the sunny side a side ridge throws a dark strip in front of the next one
                    if e[0] <= x < e[1]: lit = False; mid = True; break
                elif e[0] < x <= e[1]: lit = None; break       # on the dark side it catches a little light
            # snow above, rock below: the border runs in long tongues down the hollows
            t = tongues.setdefault(x // 3, r.uniform(-1, 1)); rock = d > snow + t * snow * .34 + (10 if lit is False else 0)
            if not rock and d > 5: key = (x + y) // 2 if lit else (x - y) // 2; q = chip.setdefault((key, y // 7), r.random()); rock = q < (.16 if lit else .10) and (y % 7) < 2 + q * 24
            c = (C[3] if rock else C[0]) if lit else (C[2] if not rock else C[6]) if lit is None else (C[4] if rock else C[1])
            if edge and lit and d > 1: c = C[5]
            if haze: k = [0, .22, .42, .6][sum(0 <= x < W and y + AIR[i][x] >= haze[1] + haze[2] * (i + 1) for i in range(3))]; c = tuple(round(u + (v - u) * k) for u, v in zip(c, hx(haze[0])))      # the air thickens downwards in hard steps
            dot(x, y, c)
        dot(round(Q), y, C[5])
FAR = 'ffe8c8 7078c0 98a0dc d8806c 444484 fff8e0 6860a0'; MID = 'ffc8a0 5058a0 7880c0 a85c6c 30346c ffe0b0 504c84'
R('504c8c', 90, 186, 310, 30); mountain(64, 82, 196, .9, 1.0, 21, 'f0c0b8 6468b4 8488cc b07080 484c90 ffd8c0 6460a4', 34, haze=('c890b4', 112, 22))
mountain(250, 104, 196, .9, 1.25, 8, 'ffd4b0 747cc0 98a0dc d8846c 504c8c fff0d0 7068a8', 24, haze=('c890b4', 112, 22))
mountain(166, 26, 200, .74, 1.02, 12, FAR, 70, haze=('c890b4', 112, 22))
mountain(476, 92, 200, .9, .8, 31, FAR, 40, haze=('c890b4', 112, 22))
mountain(434, 62, 200, .95, .78, 5, FAR, 50, haze=('c890b4', 112, 22))
# low light lying in the valley, as flat bars
for x, y, w in ((200, 176, 120), (292, 171, 100), (170, 183, 150), (330, 180, 74)): R('f8a88c', x, y, w); R('ffcc98', x + 12, y + 1, w - 26)
for x, y, sl, sr, s in ((128, 176, 1.5, 1.4, 41), (214, 188, 1.6, 1.8, 42), (366, 178, 1.5, 1.5, 43), (296, 196, 2.2, 2.2, 44), (420, 184, 1.8, 1.4, 45)): mountain(x, y, 236, sl, sr, s, 'd890a0 4c4c94 6460a8 90587c 383c78 f0b0a0 504c88', 9, 18)
# far below: a sea of mist with lower peaks standing out of it, each row darker, and a thin river at the bottom
def mist(y, c, hi, seed):
    r = random.Random(seed); x = 90
    while x < 410:                                             # long flat steps, like every other cloud here
        w = r.randint(16, 46); e = r.choice([0, 1, 2, 3]); R(c, x, y + e, w, H - y); R(hi, x + 2, y + e, w - 5); x += w
mist(203, '7c64ac', 'b890c0', 1)
for x, y, sl, sr, q in ((150, 199, 1.1, 1.3, 61), (374, 197, 1.3, 1.1, 62), (268, 210, 1.5, 1.5, 63)): mountain(x, y, H, sl, sr, q, 'c088a8 40408c 545098 8c5c88 383880 e8a8b0 40408c', 7, 13)
mist(228, '5450a0', '8470b0', 2)
for x, y, sl, sr, q in ((120, 214, .8, 1.2, 64), (398, 212, 1.2, .8, 65)): mountain(x, y, H, sl, sr, q, '7c6094 2c3074 3c3c84 584880 262a68 a47ca4 2c3074', 6, 12)
mist(251, '343884', '5c58a0', 3)
for x, y, sl, sr, q in ((150, 238, 1.2, 1.4, 66), (362, 236, 1.4, 1.2, 67)): mountain(x, y, H, sl, sr, q, '50468c 1e2258 2a2c6c 3c386c 1a1e50 7460a0 1e2258', 5, 12)
# ---------- the storm: heaps of cloud, each a flat shape with a lit edge towards the sun
def heap(cx, cy, rad, C, seed):
    r = random.Random(seed); B = [(cx + math.cos(a) * rad * 1.25 * q, cy + math.sin(a) * rad * .62 * q, rad * r.uniform(.30, .46)) for a in [i / 13 * 6.283 for i in range(13)] for q in (r.uniform(.82, 1.0),)] + [(cx, cy, rad * .8), (cx - rad * .5, cy, rad * .6), (cx + rad * .5, cy, rad * .6)]
    ins = lambda x, y: any((x - a) ** 2 + (y - b) ** 2 < c * c for a, b, c in B); M = {(x, y) for x in range(int(cx - rad * 2), int(cx + rad * 2)) for y in range(-12, int(cy + rad * 1.5)) if ins(x, y)}
    for x, y in M:
        e = next((i for i in range(1, 9) if (x + i, y - i // 2) not in M), 9); low = (x - 2, y + 7) not in M; dot(x, y, hx(C[0] if e <= 2 else C[1] if e <= 6 + (y // 3 % 2) else C[3] if low else C[2]))
    for a, b, c in B[:13]:                                    # a few short curls inside, so it is not one flat blot
        if r.random() < .75:
            for i in range(9): t = -.9 + i * .16; x, y = round(a - c * .2 + math.cos(t) * c * .8), round(b + c * .3 + math.sin(t) * c * .7); (x, y) in M and (x + 6, y - 3) in M and dot(x, y, C[1])
heap(168, -8, 30, ('f0a0a0', '7c60a8', '50489c', '3c3c88'), 1); heap(112, 2, 40, ('d88ca4', '6858a4', '444494', '343880'), 2); heap(124, 30, 17, ('d88ca4', '5c50a0', '3c4090', '30347c'), 7); heap(40, 6, 54, ('b87ca4', '58509c', '3c3c88', '2c3074'), 3); heap(66, 46, 25, ('b87ca4', '504c98', '34387f', '282c6c'), 4); heap(6, 54, 38, ('8c68a4', '484494', '30347c', '242868'), 5)
r = random.Random(9)
for _ in range(120): x, y = r.random() ** 1.4 * 190, 56 + r.random() * 116; n = r.randint(3, 7); [dot(round(x + i), round(y + i), '9ca4e0' if _ % 3 else 'dce0ff') for i in range(n)]
# ---------- cliffs: broken blocks, each with a light top, a warm side to the sun and a dark foot
def cliff(ins, seed, x0, x1, y0):                               # steep ribs of rock: each has a sunny right face and a dark left one, broken by slanting ledges
    r = random.Random(seed); M = {(x, y) for x in range(max(0, x0), min(W, x1)) for y in range(y0, H) if ins(x, y)}; ribs = []; x = x0 - 30
    while x < x1 + 50: ribs.append(dict(x=float(x), w=r.randint(12, 23), cut=r.uniform(.38, .66), top=y0 - r.randint(0, 30), h=r.randint(26, 50), sl=r.uniform(.3, .9), t=r.random())); x += ribs[-1]['w']
    TT = (('f0a070', 'a85c68', '6c4068', '40305c', '262650', '101230'), ('a86c80', '704c74', '483a70', '302c60', '1e2250', '0e1030'), ('645898', '443e78', '302e68', '222454', '181c48', '0c0e2c'))
    drift = 0; put_ = {}
    low = [r.randint(-9, 9) for _ in ribs]                      # every rib goes dark at its own depth
    for y in range(y0, H):
        if y % 3 == 0: drift += r.choice([-1, 0, 0, 0, 1]) - .28 * (r.random() < .6)
        for b in ribs:
            if r.random() < .22: b['x'] += r.choice([-1, 1]); 
            if y > b['top'] + b['h']: b['top'] = y; b['h'] = r.randint(24, 54); b['cut'] = r.uniform(.34, .7); b['t'] = r.random(); b['sl'] = r.uniform(.3, .9)
        for q, (b, n) in enumerate(zip(ribs, ribs[1:])):
            T = TT[0 if y + low[q] < 206 else 1 if y + low[q] < 236 else 2]
            a, e = round(b['x'] + drift), round(n['x'] + drift); m = a + (e - a) * b['cut'] + (y // 4 % 3); age = y - b['top']
            for x in range(a, e):
                lead = age - (x - a) * b['sl']                 # the ledge slants: its right end breaks off later
                lit = x >= m; c = (T[1] if b['t'] > .62 else T[2]) if lit else (T[3] if b['t'] > .3 else T[4])
                if x == a: c = T[5]
                elif x == e - 1 and lit: c = T[0] if b['t'] > .3 else T[1]
                elif lit and x == round(m): c = T[1] if b['t'] <= .62 else T[0]
                if -1 < lead <= 0: c = T[5]
                elif 0 < lead <= 1: c = T[0] if lit else T[2]
                elif 1 < lead <= 3 and lit: c = T[1]
                if b['t'] > .8 and 0 < lead <= 3: c = 'fff0e8' if lead <= 1 else 'a4ace0'       # snow on a few ledges
                put_[(x, y)] = c
    k = random.Random(seed + 7)
    for x, y in M: dot(x, y, put_.get((x, y), '262650'))
    some = sorted(M)[::17]
    for _ in range(len(M) // 260):                              # short cracks, always leaning the same way
        x, y = k.choice(some); 
        for i in range(k.randint(3, 7)): (x - i // 2, y + i) in M and dot(x - i // 2, y + i, '161838')
    for x, y in M:
        if (x + 1, y) not in M and x < W - 1: dot(x, y, 'ffc088' if y < 206 else 'c07c84' if y < 236 else '6c60a0'); dot(x + 1, y, INK)
        if (x - 1, y) not in M and x > 0: dot(x, y, INK)
step = lambda ys, xs, seed: (lambda T: (lambda y: T[min(H - 1, max(0, y))]))((lambda r: [xs[max(i for i in range(len(ys)) if ys[i] <= max(ys[0], y - y % 5))] + r[y // 5] for y in range(H)])([random.Random(seed * 99 + k).randint(-3, 3) for k in range(60)]))
wl = step([36, 50, 64, 80, 94, 108, 122, 136, 150, 164], [7, 13, 18, 24, 28, 35, 40, 47, 52, 58], 1); fl = step([176, 190, 200, 212, 226, 240, 256], [116, 113, 109, 106, 108, 103, 105], 2); fr = step([168, 182, 194, 208, 222, 240, 256], [388, 392, 397, 401, 399, 404, 402], 3)
cliff(lambda x, y: y < 178 and x < wl(y), 4, 0, 70, 36); cliff(lambda x, y: x < fl(y), 5, 0, 126, 177); cliff(lambda x, y: x > fr(y), 6, 380, 480, 169)
def snow(x0, x1, y, seed):                                      # trodden snow on the path, hanging over the edge in lumps and icicles
    r = random.Random(seed); x = x0
    while x < x1:
        w = r.randint(3, 9); n = r.randint(3, 6)
        for i in range(x, min(x + w, x1)): e = 1 if i in (x, x + w - 1) else 0; R('fff4e0', i, y); R('e0dcf4', i, y + 1, 1, n - 2 - e); R('8c94d0', i, y + n - 1 - e, 1, 2); dot(i, y + n + 1 - e, INK)
        if r.random() < .3: k = x + w // 2; R('c8d0f4', k, y + n, 1, r.randint(3, 6))
        x += w
    for _ in range((x1 - x0) // 9): k = r.randrange(x0 + 2, x1 - 4); R('a8a8dc', k, y + 1, 3); 
snow(0, 119, 176, 5); snow(386, 480, 168, 9)
# ---------- the bridge
A0, B0, SAG = (112, 178), (392, 170), 27
def deck(x): t = (min(max(x, A0[0]), B0[0]) - A0[0]) / (B0[0] - A0[0]); return round(A0[1] + (B0[1] - A0[1]) * t + SAG * 4 * t * (1 - t))
def rope(off, a, b, extra):
    for x in range(A0[0] - 4, B0[0] + 5): t = max(0, min(1, (x - A0[0]) / (B0[0] - A0[0]))); y = deck(x) - off + round(extra * 4 * t * (1 - t)); dot(x, y - 1, INK); dot(x, y, a if x % 4 < 2 else b); dot(x, y + 1, INK)
rope(19, 'a06848', '6c4040', 3)
for x in range(A0[0] + 9, B0[0], 14): R('5c3c44', x, deck(x) - 15, 1, 15)
r = random.Random(2); x = A0[0] - 2
while x < B0[0] + 2:
    w = r.choice([5, 6, 6, 7]); y = deck(x + 3); gone = 216 < x < 224 or 234 < x < 241
    if not gone: R(INK, x - 1, y - 1, w + 1, 6); R('f8c080', x, y, w - 1); R('b87448', x, y + 1, w - 1, 2); R('704038', x, y + 3, w - 1); dot(x + r.randrange(1, w - 1), y + 1, '8c5040'); r.random() < .3 and R('f0f0ff', x, y - 1, w - 2)
    x += w
def plank(x, y, d):
    for i in range(8): j = round(i * d); R(INK, x + i - 1, y + j - 1, 3, 5)
    for i in range(8): j = round(i * d); dot(x + i, y + j, 'f8c080'); dot(x + i, y + j + 1, 'b87448'); dot(x + i, y + j + 2, '704038')
plank(222, 230, .5); plank(236, 248, -.7)
F = figures()
def who(k, x, y): q, m = F[k]; im.paste(q, (round(x - m), round(y - q.height + 1)), q)
who('man1', 9, 177); who('man0', 33, 177); who('chief', 76, 177)
for k, x in (('man0', 122), ('mule0', 166), ('man1', 208), ('mule1', 264), ('man0', 303)): who(k, x, deck(x) - 1)
h = Image.open(sys.argv[1]).convert('RGBA').resize((64, 64), 0); im.paste(h, (344 - 32, deck(344) - 61), h)
rope(14, 'f0b070', 'a86c48', 3)
for x in range(A0[0] + 2, B0[0], 14): R('d89058', x, deck(x) - 11, 1, 11)
for x, y in ((A0[0] - 6, 179), (B0[0] + 2, 171)): R(INK, x - 1, y - 28, 8, 30); R('7c4840', x, y - 27, 4, 28); R('b87448', x + 3, y - 27, 2, 28); R('ffc888', x + 5, y - 27, 1, 28); R('f8f4ff', x - 1, y - 29, 8, 2); R('a8b0e0', x - 1, y - 27, 4); R(INK, x, y - 20, 6, 4); R('f0b070', x, y - 19, 6); R('a86c48', x, y - 18, 6)
for i, s in enumerate(('K.........K', 'KKK.....KKK', '.KKKK.KKKK.', '...KKKKK...', '.....K.....')): [dot(328 + j, 222 + i, '0c1034') for j, k in enumerate(s) if k == 'K']
r = random.Random(4)
for i in range(150):
    x, y = int(r.random() ** 1.6 * 420), r.randrange(262); R('ffffff' if i % 3 else 'c0c8f8', x, y, *((2, 2) if i % 9 == 0 else (1, 1)))
im.resize((1440, 810), 0).save(sys.argv[2])
