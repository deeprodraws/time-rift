# The still of The Rubber King's Secret (chapter 18): the Congo at night, 1890s. python tools/pixel/congo_still.py OUT.png [SCALE]
# Flat brushes and letters only. One light: a huge low moon. Everything else is dark, with thin warm edges on the side that faces it.
import math, random, sys
from PIL import Image
W, H = 480, 270; hx = lambda h: h if isinstance(h, tuple) else tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)); INK = hx('07090f')
im = Image.new('RGB', (W, H)); px = im.load(); MX, MY, MR = 318, 92, 50; WL = 152
def dot(x, y, c):
    x, y = round(x), round(y)
    if 0 <= x < W and 0 <= y < H: px[x, y] = hx(c)
def R(c, x, y, w=1, h=1):
    for j in range(round(y), round(y) + round(h)):
        for i in range(round(x), round(x) + round(w)): dot(i, j, c)
def box(c, x, y, w, h): R(INK, x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h)
def ln(c, x0, y0, x1, y1, t=1):
    n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
    for i in range(n + 1): R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t)
# ---------- sky: smoky dark, warm only around the moon
SKY = ['0c1420', '121b28', '1b2430', '2a2c36', '40353a', '5e413a', '7e503a']
for y in range(WL + 2):
    for x in range(W):
        k = 6.7 - math.hypot((x - MX) * .62, (y - MY) * 1.0) / 27; i = int(max(0, min(6, k)))
        if 0 < k < 6 and k - int(k) > .84 and (x + y) % 2: i = min(6, i + 1)
        dot(x, y, SKY[i])
r = random.Random(2)
for _ in range(46): x, y = r.randrange(W), r.randrange(70); math.hypot(x - MX, y - MY) > 120 and dot(x, y, r.choice(('5c6674', '8c929a', '3c4654')))
# the moon, with its seas as flat patches
SEAS = [(-16, -14, 13, 9), (-4, -22, 10, 6), (8, -10, 9, 8), (-22, 4, 8, 10), (14, 6, 7, 5), (-6, 8, 9, 5), (20, -20, 5, 5)]
for y in range(-MR, MR + 1):
    for x in range(-MR, MR + 1):
        d = math.hypot(x, y)
        if d <= MR + .3:
            s = any(((x - a) / p) ** 2 + ((y - b) / q) ** 2 + .22 * math.sin(x * .9 + b) * math.cos(y * .8 + a) < 1 for a, b, p, q in SEAS)
            v = y - x * .35 + x * x * .004; c = ('d8894a' if s else 'f0b468') if v < 12 else ('c4713e' if s else 'e09a54') if v < 32 else ('a85a36' if s else 'c47a44'); dot(MX + x, MY + y, 'f8cc88' if d > MR - 1.4 and y < 0 else c)
for x, y, w, c in ((236, 78, 96, '40353a'), (268, 81, 70, '5e413a'), (300, 112, 110, '5e413a'), (330, 115, 60, '7e503a'), (110, 52, 90, '1b2430'), (400, 60, 70, '2a2c36'), (30, 86, 80, '1b2430')): R(c, x, y, w, 2); R(c, x + 9, y - 1, w * .5); R(c, x - 12, y + 1, 14)
# ---------- jungle. A mass of crowns: thin moonlit edges, clumps of leaves inside, never one flat blot
def crown(B, C, seed, tex=1):
    r = random.Random(seed); M = {}
    for a, b, p, q in B:
        for y in range(int(b - q - 2), int(b + q + 2)):
            for x in range(int(a - p - 2), int(a + p + 2)):
                u = math.atan2((y - b) / q, (x - a) / p); e = 1 + .13 * math.sin(u * 7 + a) + .09 * math.sin(u * 13 + b)
                if ((x - a) / p) ** 2 + ((y - b) / q) ** 2 < e: M[x, y] = 1
    for x, y in M:
        s = 1 if x < MX else -1; lit = (x + s, y - 1) not in M and (x + s * 2, y) not in M or (x, y - 1) not in M and (x * 7 + y * 3) % 5 < 3
        dot(x, y, C[3] if lit else C[2] if ((x + s * 2, y - 2) not in M) else C[1])
    pts = list(M)
    for _ in range(int(len(pts) / 26 * tex)):                     # leaf clumps: a small lit cap over a dark pocket
        x, y = r.choice(pts); w = r.randint(2, 5)
        for i in range(w): (x + i, y) in M and dot(x + i, y, C[2]); (x + i, y + 1) in M and dot(x + i, y + 1, C[0]); i and i < w - 1 and (x + i, y - 1) in M and dot(x + i, y - 1, C[2])
def wall(x0, x1, top, C, seed, step=17, q=13):
    r = random.Random(seed); B = []; x = x0
    while x < x1: t = top(x) + r.uniform(-7, 7); B += [(x, t, r.uniform(11, 20), r.uniform(7, q)), (x + 5, t + 13, 18, 12), (x - 4, t + 27, 18, 14), (x, t + 42, 18, 15)]; x += r.uniform(.6, 1.2) * step
    crown(B, C, seed)
def tall(x, y, h, C, seed, w=26):                                # a giant that stands above the rest: pale trunk, flat spreading crown
    r = random.Random(seed)
    for j in range(h): t = 2 + (j > h - 9) * (j - h + 9) * .4; R(C[0], x - t, y - h + j, t * 2 + 1); dot(x + (t if x < MX else -t), y - h + j, C[3] if j < 14 or (j * 5 + x) % 13 < 3 else C[2] if j % 6 else C[0])
    for a, b in ((-w * .6, -8), (w * .55, -10), (w * .1, -14)): ln(C[0], x, y - h + 10, x + a, y - h + b + 4, 2)
    crown([(x + (i / 6 - .5) * 2 * w, y - h - 4 - 7 * math.cos((i / 6 - .5) * 2.6) + r.uniform(-2, 2), r.uniform(8, 12), r.uniform(4, 6)) for i in range(7)], C, seed)
def palm(x, y, h, C, lean=6):
    for j in range(h): X = x + lean * (j / h) ** 2; R(C[0], X, y - j, 2); dot(X + (1 if x < MX else 0), y - j, C[2] if j % 4 else C[0])
    X, Y = x + lean, y - h
    for a in range(9):
        u = math.pi * (a / 8 * 1.3 - .15); L = 15 + a % 3 * 2
        for i in range(L): px_, py_ = X + math.cos(u) * i, Y - math.sin(u) * i * .7 + i * i * .035; dot(px_, py_, C[3] if math.cos(u) * (MX - x) > 0 else C[2]); [dot(px_ - .4 * q, py_ + q, C[1]) for q in range(1, 4 if i % 2 else 2)]
FAR = ('2c2a30', '332f33', '3f3637', '6e4a3a'); MID = ('0f1a1e', '15242699'[:6], '213230', '7a5638'); NEAR = ('070c10', '0b1416', '13201f', '3e4434')
for x in range(W): y = 118 + 8 * math.sin(x / 41) + 5 * math.sin(x / 17); R(FAR[0], x, y, 1, WL - y)
wall(0, W + 20, lambda x: 116 + 7 * math.sin(x / 37), FAR, 5, 15, 10); tall(236, 140, 52, FAR, 8, 20); tall(404, 142, 48, FAR, 9, 18)
wall(-10, 196, lambda x: 78 + x * .24 + 6 * math.sin(x / 21), MID, 11); wall(404, 500, lambda x: 122 - (x - 404) * .62, MID, 14); tall(170, 150, 74, MID, 15, 24); palm(196, 150, 34, MID, 7); palm(400, 150, 30, MID, -8); tall(452, 150, 96, MID, 21, 30)
for x in range(0, 222): y = 140 + 4 * math.sin(x / 9) + max(0, x - 190) ** 1.4 * .12; y < 153 and R(MID[0], x, y, 1, 154 - y)
for x in range(370, W): y = 141 + 3 * math.sin(x / 7) + max(0, 404 - x) ** 1.4 * .12; y < 153 and R(MID[0], x, y, 1, 154 - y)
r = random.Random(6)
for x0 in (18, 32, 128, 150, 438, 462, 474):                      # vines hanging in front of the dark
    L = r.randint(18, 44); y0 = r.randint(72, 92); [dot(x0 + 1.5 * math.sin(i / 6), y0 + i, '2c3a34' if i % 5 else '5a5038') for i in range(L)]
# ---------- the company's post on the left bank: a bare yard, a store on stilts, a watchtower
TIN = ('1e2429', '333b3f', '56585a', 'a07850'); WD = ('17130f', '2a2019', '44311f', '8a5c34')
for x in range(0, 206): y = 139 + 2 * math.sin(x / 13) + max(0, x - 176) * .42; R('17140f', x, y, 1, 16); R('4a3522' if x % 9 else '6e4c2c', x, y, 1, 1); x % 3 and dot(x, y + 1, '2a2019')
def store(x, y, w, h):
    for i in range(0, w + 1, 11): R(INK, x + i - 1, y, 4, 13); R(WD[2], x + i + 1, y, 1, 13)
    box(WD[1], x, y - h, w, h); [R(WD[0], x, y - h + j, w) for j in range(3, h, 4)]; R(WD[3], x + w - 1, y - h, 1, h); R(WD[2], x, y, w + 9, 2); R(WD[3], x + w * .4, y, w * .6 + 9)
    for wx in (x + 7, x + w - 19): box('d88c3c', wx, y - h + 6, 10, 9); R('f4c468', wx + 5, y - h + 7, 5, 7); R(WD[0], wx + 4, y - h + 6, 1, 9); R(WD[0], wx, y - h + 10, 10)
    box('0f0c0b', x + w / 2 - 4, y - h + 6, 9, h - 6); R('b06c30', x + w / 2 + 2, y - h + 7, 3, h - 7)
    for j in range(11): k = 5 + (10 - j) * -.9; X = x - 6 + (10 - j) * 1.3; ww = w + 12 - (10 - j) * 2.6; R(INK, X - 1, y - h - 11 + j, ww + 2); [dot(X + i, y - h - 11 + j, TIN[2] if int((X + i) // 3) % 2 else TIN[1]) for i in range(int(ww))]; R(TIN[3], X + ww - 2, y - h - 11 + j, 2)
    R(TIN[3], x + 8, y - h - 12, w - 14)
store(6, 128, 62, 24)
def tower(x, y, h):                                              # four legs with braces, a roofed platform, the lamp
    for a, b in ((-13, -9), (13, 9)): ln(INK, x + a - 1, y, x + b - 1, y - h, 4); ln(WD[2], x + a, y, x + b, y - h, 2); ln(WD[3], x + a + 1, y, x + b + 1, y - h)
    for j in range(0, h - 12, 16): ln(WD[1], x - 11, y - j, x + 10, y - j - 15, 2); ln(WD[2], x + 11, y - j, x - 10, y - j - 15); R(WD[2], x - 10, y - j - 16, 21, 2)
    box(WD[2], x - 17, y - h - 2, 35, 3); R(WD[3], x - 17, y - h - 2, 35); [R(WD[2], x + i, y - h - 13, 1, 11) for i in range(-16, 18, 5)]; R(WD[3], x - 17, y - h - 13, 35)
    for i in (-16, 15): R(INK, x + i - 1, y - h - 32, 4, 20); R(WD[2], x + i, y - h - 32, 2, 20)
    for j in range(12): k = 5 + j * 1.6; R(INK, x - k - 1, y - h - 44 + j, k * 2 + 3); R('3a3020', x - k, y - h - 44 + j, k * 2 + 1); R('57442a', x + k * .1, y - h - 44 + j, k * .9); R('9a6c3c', x + k - 1, y - h - 44 + j, 2); [dot(x - k + q, y - h - 44 + j, '241d15') for q in range(j % 3, int(k * 2), 4)]
TX, TY = 118, 140; tower(TX, TY, 58)
def man(x, y, face=1, gun=True):                                  # a guard, seen against the light: dark cloth, one warm edge
    B = ['..KKKK..', '.KrrrrK.', '.KRRRRK.', '.KskkSK.', '..KssK..', '.KKddKK.', 'KdddDDaK', 'KdKdDDaK', 'KdKdDDaK', '.KKbbbK.', '..KdDaK.', '..KdKaK.', '..KdKaK.', '..KKKKK.']; C = dict(K='07090f', r='5c2420', R='8c3428', s='3c2418', S='7c4c2c', k='1a1010', d='1c2a34', D='2c3f48', a='9c7448', b='6c4c2c')
    for j, row in enumerate(B):
        for i, k in enumerate(row if face > 0 else row[::-1]): k != '.' and dot(x - 4 + i, y - 14 + j, C[k])
    if gun: ln(INK, x + face * 5 - 1, y - 4, x + face * 6 - 1, y - 21, 3); ln('8a7c68', x + face * 5, y - 4, x + face * 6, y - 21)
man(TX - 6, TY - 60, 1); man(82, 128 + 12, 1); man(24, 128, -1, False)
# baskets of rubber waiting to be weighed, and the scale
for x, y in ((146, 141), (157, 142), (151, 134), (168, 143)): box('5a4024', x, y - 8, 9, 8); [(dot(x + a, y - 1, INK), dot(x + b, y - 1, '17140f')) for a, b in ((0, -1), (8, 9))]; [dot(x + i, y - 8 + j, '3a2a18') for j in range(8) for i in range(9) if (i + j) % 3 == 0]; R('a07040', x + 8, y - 8, 1, 8); R('cfc4a8', x + 1, y - 10, 3, 2); R('e8dcc0', x + 4, y - 11, 4, 3); R('8c8068', x, y - 9, 2)
# ---------- the river: the scene upside down in broken strips, then the moon's road
top = im.copy().load(); r = random.Random(17)
for y in range(WL, H):
    d = y - WL; sy = WL - 1 - d * 1.05; sh = round(1.5 * math.sin(d * 1.3) + d * .05 * math.sin(d * .7)); k = .62 - d * .0012
    for x in range(W):
        c = top[max(0, min(W - 1, x + sh)), int(max(0, sy))]; m = [int(v * k) for v in c]; q = [(v // 12) * 12 for v in m]; px[x, y] = (q[0] + 4, q[1] + 10, q[2] + 14)
R('5a4632', 0, WL - 1, 206); [R(('8a6038', '6a4a34', '5a4632')[i % 3], 232 + i * 13 + (i * 7) % 5, WL, 5 + (i * 5) % 8) for i in range(13)]; R('2c2c30', 0, WL, 480) if 0 else None
for _ in range(260): y = WL + 2 + int(r.random() ** 1.3 * 116); w = r.randint(5, 13) + (y - WL) // 7; x = r.randrange(-10, W); R(r.choice(('16242c', '1e2e36', '0c161c')), x, y, w)
for y in range(WL, H):                                            # the road of light
    d = y - WL
    for _ in range(3 if d < 70 else 2):
        w = r.randint(3, 9) + d // 9; x = MX + r.gauss(0, 11 + d * .22); R(r.choice(('f0b468', 'd8894a', 'b0683c', '8a5234')) if abs(x - MX) < 14 + d * .2 else '6a4432', x - w / 2, y, w)
# ---------- the searchlight. It lifts every color it crosses by the same step; hard edge, one dithered row
LX, LY = TX + 20, TY - 66; PX, PY, PW, PH = 214, 206, 44, 11
def lift(x, y, a, c=(255, 226, 160)): p = px[x, y]; px[x, y] = tuple(int(p[i] + (c[i] - p[i]) * a) for i in range(3))
a0, a1 = math.atan2(PY - 2 - LY, PX - PW - LX), math.atan2(PY + 1 - LY, PX + PW - LX)
for y in range(LY, PY + 1):
    for x in range(LX - 40, W):
        a = math.atan2(y - LY, x - LX); u = (a - a1) / (a0 - a1)
        if 0 <= u <= 1: L = math.hypot(x - LX, y - LY); core = .3 < u < .7; edge = (u < .06 or u > .94) and (x + y) % 2; edge or lift(x, y, (.30 if core else .17) * (1.25 - L / 260))
for y in range(-PH, PH + 1):
    for x in range(-PW, PW + 1):
        d = (x / PW) ** 2 + (y / PH) ** 2 + .1 * math.sin(y * 2.2)
        if d < 1 and 0 <= PX + x < W: lift(PX + x, PY + y, .62 if d < .45 else .42)
r = random.Random(4)
for _ in range(34): x, y = r.gauss(0, 18), r.gauss(0, 4.4); R(r.choice(('fff4cc', 'e8cc90', '6c6a58')), PX + x - 4, PY + y, r.randint(5, 13))
box('4c4c4c', LX - 9, LY - 5, 8, 10); R('8c8478', LX - 9, LY - 5, 8, 2); box('fff0c0', LX - 1, LY - 6, 3, 12); R('ffffff', LX, LY - 4, 2, 8); [dot(LX + 3 + a, LY + b, 'ffe098') for a, b in ((0, -8), (2, -5), (3, 0), (2, 6), (0, 9))]
# ---------- the boat
def warm(src, x0, y0, tint=(.62, .62, .74), rim='e09a54'):         # a daylight figure put into the night: darker, cooler, with the moon on its edge
    s = src.load(); w, h = src.size
    for y in range(h):
        for x in range(w):
            if s[x, y][3] < 99: continue
            c = s[x, y][:3]; e = (y == 0 or s[x, y - 1][3] < 99) ; dark = sum(c) < 90
            inner = not dark and (y < 2 or sum(s[x, y - 1][:3]) < 90 or s[x, y - 1][3] < 99)
            dot(x0 + x, y0 + y, INK if dark else tuple(int((c[i] * tint[i]) * .55 + hx(rim)[i] * .45) for i in range(3)) if inner else tuple(int(c[i] * tint[i]) for i in range(3)))
BOAT = '''....KKKKK...........
..KKhhhhhK..........
.KhhhhHHhhK.........
.KhhhhhhhhK.........
.KhhbbbbbbK.........
.KhhbbbKKbK.........
.KBbbbbwebK.........
.KKbbbbwebbK........
..KbbbbbbbbK........
..KBbbbbmmK.........
...KBBbbbK..........
....KBBBKK..........
...KccKKwcK.........
..KccccwwwwK........
..KcwwwwwwwwKKKKK...
..KcwwwcwwwwwwwbbK..
..KccwwwccccccwbbK..
...KccwwwwwKKKKKK...
...KccwwwwwK........
...KrrrrrrrK........
...KtttttTTK........
...KttttTTTK........
...KttKKtTTK........
...KttK.KtTK........
...KBbbKKBbbK.......
...KKKKKKKKKK.......'''.split('\n')
P2 = dict(K='07090f', h='1a1418', H='3a2c2c', b='8c5838', B='5c3424', w='e8dcc4', c='a89c94', e='140c10', m='5c2424', r='a03830', t='4c5c6c', T='6c8090')
def letters(rows, P): i_ = Image.new('RGBA', (max(map(len, rows)), len(rows))); [i_.putpixel((x, y), (*hx(P[k]), 255)) for y, row in enumerate(rows) for x, k in enumerate(row) if k != '.']; return i_
BX, BY = 300, 226                                                 # left end and waterline of the hull
sheer = lambda t: 15 - 5 * math.sin(t * 3.14) + 5 * max(0, t - .72) / .28
def steam(x, y):                                                   # a thin trail that leans back as the boat moves
    r = random.Random(3); M = set()
    for n in range(26):
        X = x - n * 2.2 - n * n * .05; Y = y - n * 1.0 + 2 * math.sin(n / 3); q = 1.5 + n * .13
        for j in range(-6, 7):
            for i in range(-9, 10):
                if (i / 1.7) ** 2 + j * j <= q * q: M.add((round(X + i), round(Y + j)))
    for a, b in M: p = px[a, b]; top_ = (a, b - 1) not in M or (a + 1, b - 1) not in M; k = .30 if top_ else .16; px[a, b] = tuple(int(p[i] + ((150, 128, 116)[i] - p[i]) * k) for i in range(3))
steam(BX + 50, BY - 47)
R(INK, BX + 47, BY - 43, 8, 30); R('2c3036', BX + 48, BY - 42, 6, 29); R('56504c', BX + 52, BY - 42, 1, 29); R('b87848', BX + 53, BY - 42, 1, 29); box('3c3c40', BX + 46, BY - 44, 10, 3); R('c08048', BX + 50, BY - 44, 6)
box('2c2c30', BX + 40, BY - 24, 26, 14); R('56504c', BX + 40, BY - 24, 26, 2); R('a87048', BX + 48, BY - 24, 18); [R('1a1c20', BX + 40 + i, BY - 22, 1, 12) for i in (6, 18)]; box('e07828', BX + 57, BY - 17, 6, 4); R('ffd070', BX + 59, BY - 16, 3, 2)
for j in range(-6, 7): w = round(2.2 * math.sqrt(1 - (j / 6.6) ** 2)); R(INK, BX + 33 - w - 1, BY - 20 + j, w * 2 + 3)
R(INK, BX + 32, BY - 15, 4, 8); R('6c4c30', BX + 33, BY - 15, 2, 8)
for j in range(-5, 6): w = round(2.2 * math.sqrt(1 - (j / 5.6) ** 2)); dot(BX + 33 - w, BY - 20 + j, '6c4c30'); dot(BX + 33 + w, BY - 20 + j, 'b07840')
hero = Image.open('assets/people/hero_knight_8.png').convert('RGBA').crop((0, 0, 32, 32)); warm(letters(BOAT, P2), BX + 13, BY - 35); warm(hero, BX + 74, BY - 41)
box('4c3824', BX + 106, BY - 20, 15, 9); R('8c6438', BX + 106, BY - 20, 15); R('2a2019', BX + 106, BY - 16, 15); R('d8ccb0', BX + 108, BY - 23, 10, 3); R('f4e8cc', BX + 111, BY - 24, 8, 3); R('8c8474', BX + 112, BY - 23, 5); R('b03830', BX + 113, BY - 20, 2, 9)      # the papers
for i in range(132):
    t = i / 131; y0 = BY - sheer(t); y1 = BY + 3 - max(0, 1 - t / .06) * 5 - max(0, (t - .86) / .14) ** 1.6 * 13
    if y1 <= y0: continue
    R(INK, BX + i, y0 - 1, 1, y1 - y0 + 3); R('3c2c22', BX + i, y0, 1, y1 - y0 + 1); R('b07840' if t > .2 else '6c4c30', BX + i, y0, 1, 1); R('5c4028', BX + i, y0 + 1, 1, 2)
    for k in (6, 10): y0 + k < y1 and dot(BX + i, y0 + k, '1c1512')
    y0 + 7 < y1 and i % 23 < 13 and dot(BX + i, y0 + 7, '54402c')
R(INK, BX - 3, BY - 14, 4, 18); R('4c3824', BX - 2, BY - 13, 2, 16)
r = random.Random(9)
for j in range(16):                                               # its shadow on the water and a small wake
    for i in range(-6, 134):
        x, y = BX + i + round(2 * math.sin(j * 1.7)), BY + 4 + j
        if (j < 9 or (i + j * 3) % 11 < 11 - j) and 6 + j < i + 8 and i < 132 - j: p = px[x, y]; px[x, y] = (int(p[0] * .32) + 3, int(p[1] * .36) + 5, int(p[2] * .4) + 7)
for i in range(9): R(('c08850', '7a5a42')[i % 2], BX - 12 - i * 7, BY + 3 + i % 3 * 2, 9 - i // 2); R('d8a060', BX + 118 + i * 2, BY + 3 + i // 3, 3) if i < 5 else None
# ---------- close to you: black leaves that hide the boat
def blade(x, y, a, L, w, bend):                                    # one long leaf: black, with a thin edge of moonlight
    for i in range(L):
        u = a + bend * i / L; x += math.cos(u); y += math.sin(u); t = w * math.sin(3.14 * min(1, (i + L * .25) / (L * 1.25))) ; n = max(1, round(t))
        for q in range(n): dot(x - math.sin(u) * (q - n / 2), y + math.cos(u) * (q - n / 2), '080c10' if q else ('4a4030' if L * .3 < i < L * .85 else '1c2422'))
        i % 1 == 0 and n > 4 and dot(x, y, '141c1c')
r = random.Random(12)
for bx, by, side in ((476, 274, -1), (6, 274, 1)):
    for k in range(11): a = -1.57 + side * (.15 + k * .125) + r.uniform(-.06, .06); blade(bx + r.uniform(-14, 14), by + r.uniform(-2, 4), a, r.randint(34, 62) - k, r.randint(5, 8), side * r.uniform(.5, 1.1))
for bx in (70, 100, 404, 430): [blade(bx + k * 6, 276, -1.57 + (k - 2) * .16, r.randint(12, 24), 4, (k - 2) * .2) for k in range(5)]
crown([(x, 2 + 5 * math.sin(x / 9), 16, 11) for x in range(424, 490, 11)] + [(486, 24, 18, 20)], NEAR, 31); [ln('0b1416', x, 8, x + 3 * math.sin(x), 8 + L) for x, L in ((432, 26), (447, 38), (459, 22), (470, 46))]
k = int(sys.argv[2]) if len(sys.argv) > 2 else 3; im.resize((W * k, H * k), 0).save(sys.argv[1])
