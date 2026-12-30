# The still of The Bicycle Craze (chapter 17). python tools/pixel/bikes_still.py HERO.png OUT.png
# All pixels set by hand or by flat brushes: no 3D, no blending. A hot evening by the sea; the sun sits low on the right, so right sides are lit.
import math, random, sys
from PIL import Image
W, H = 480, 270; hx = lambda h: h if isinstance(h, tuple) else tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)); INK = hx('140c1c')
im = Image.new('RGB', (W, H)); px = im.load(); SUN = (330, 128, 44); HOR = 146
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
# ---------- sky in flat bands, sun, long clouds
SKY = ['3c3478', '5c4090', '8c4c98', 'bc5c90', 'e87880', 'fc9c68', 'ffc068', 'ffdc88']
for y in range(HOR):
    for x in range(W):
        k = 7.6 - math.hypot((x - SUN[0]) * .52, (y - SUN[1]) * 1.1) / 22; i = int(max(0, min(7, k)))
        if 0 < k < 7 and k - int(k) > .86 and (x + y) % 2: i = min(7, i + 1)
        dot(x, y, SKY[i])
for y in range(-SUN[2], HOR - SUN[1]): h = round(math.sqrt(SUN[2] ** 2 - y * y)); R('fffce4' if y < -16 else 'fff4b8' if y < 6 else 'ffe890', SUN[0] - h, SUN[1] + y, h * 2)
def cloud(x, y, w, seed, C):                                   # heaped evening cloud: flat belly, lit edge on the sun side
    r = random.Random(seed); B = [(x + w * t, y - w * .16 * math.sin(t * 3.14) * r.uniform(.6, 1.3), w * r.uniform(.09, .16)) for t in [i / 8 for i in range(9)]]
    M = {(i, j) for i in range(int(x - w * .2), int(x + w * 1.2)) for j in range(int(y - w * .5), y + 3) if any((i - a) ** 2 + (j - b) ** 2 < c * c for a, b, c in B)}
    for i, j in M: e = next((q for q in range(1, 6) if (i + (1 if x < SUN[0] else -1) * q, j - q // 2) not in M), 6); dot(i, j, C[0] if e < 2 else C[1] if e < 5 else C[3] if j > y - 2 else C[2])
cloud(150, 40, 96, 3, ('ffc890', 'e88890', 'a85c98', '8c4c90')); cloud(24, 66, 74, 5, ('f09c98', 'b86898', '7c4c94', '64408c')); cloud(400, 58, 70, 8, ('ffe0a0', 'f8a07c', 'c86c88', 'a85888')); cloud(250, 24, 50, 9, ('ffb890', 'd07890', '94549c', '7c4894'))
for x, y, w in ((196, 78, 60), (410, 88, 58), (380, 30, 44), (232, 100, 44), (438, 108, 40)): R('ffd890', x, y, w); R('fcb070', x + 6, y + 1, w - 16); R('ffd890', x - 8, y + 1, 5)
for x, y in ((214, 58), (226, 64), (262, 72), (448, 40)): [dot(x + a, y + b, '4c2c5c') for a, b in ((-3, -1), (-2, -2), (-1, -1), (0, 0), (1, -1), (2, -2), (3, -1))]
# ---------- sea: flat bands, a road of light under the sun
for y in range(HOR, 200): R(['4c5c9c', '40549c', '3c6ca4', '3c7ca8', '48909c'][min(4, (y - HOR) // 9)], 0, y, W)
r = random.Random(4)
for _ in range(240):
    y = HOR + 1 + int(r.random() * 48); x = r.randrange(W); R('7c9cc0' if y < 170 else '7cc0b8', x, y, r.randint(4, 14))
for y in range(HOR, 196):
    sp = 30 + (y - HOR) * .5
    for _ in range(3): x = SUN[0] + r.gauss(0, sp * .55); w = r.randint(5, 18); R(r.choice(['fff0b0', 'ffd880', 'ffb870']), x - w / 2, y, w)
def ship(x, y): R('5c3c64', x, y - 4, 30, 4); R('7c4c70', x + 26, y - 5, 5, 3); R('f8d0a0', x + 6, y - 7, 16, 3); R('5c3c64', x + 12, y - 13, 3, 6); R('e87068', x + 12, y - 12, 3, 2); [R('a8688c', x + 8 - i * 7, y - 15 - i, 8, 3 - i // 2) for i in range(5)]
ship(214, HOR + 2)
def sail(x, y, h): [R('fff0d0' if i > h * .3 else 'ffd8a8', x - i * .45, y - h + i, i * .45 + 1) for i in range(h)]; [R('e8a088', x + 2, y - h + 4 + i, i * .35 + 1) for i in range(h - 4)]; R('4c2c4c', x - h * .4, y, h * .9, 2)
sail(268, HOR + 12, 17); sail(452, HOR + 5, 11)
# ---------- the pier on iron legs, with its glass hall; the lamps are just coming on
def pier(x0, x1, y):
    for x in range(x0, x1, 11): ln('3c2850', x, y + 3, x, y + 22); ln('3c2850', x, y + 5, x + 10, y + 15); ln('5c3c60', x + 10, y + 5, x, y + 15); R('6c4468', x + 1, y + 3, 1, 18)
    R('3c2850', x0, y, x1 - x0, 4); R('c88068', x0, y, x1 - x0, 1); R('8c5468', x0, y + 1, x1 - x0, 1)
    for x in range(x0, x1, 5): R('5c3860', x, y - 4, 1, 4)
    R('ffc890', x0, y - 5, x1 - x0)
    for x in range(x0 + 6, x1, 17): R('3c2850', x, y - 15, 1, 15); R('ffe898', x - 1, y - 18, 3, 3); [dot(x + a, y - 17 + b, 'ffd070') for a, b in ((-2, 0), (2, 0), (0, -2), (0, 2))]
pier(238, 480, 163)
def hall(x, y):                                                 # music hall: domes, arches of lit windows, flags
    C = ('6c3c6c', 'b86078', 'f0a078', 'ffd8a0'); box(C[1], x, y - 22, 76, 22); R(C[2], x + 54, y - 22, 22, 22); R(C[3], x + 73, y - 22, 3, 22); R(C[0], x, y - 22, 9, 22); R('fff0c8', x - 2, y - 24, 80, 2); R(INK, x - 2, y - 25, 80)
    for i in range(8): R(C[0], x + 4 + i * 9, y - 16, 6, 16); R('ffe890', x + 5 + i * 9, y - 15, 4, 15); R('fffce0', x + 6 + i * 9, y - 15, 1, 15); R('b86078', x + 5 + i * 9, y - 8, 4)
    for cx, rr, up in ((x + 38, 17, 0), (x + 5, 8, 0), (x + 71, 8, 0)):
        for j in range(-rr, 1):
            h = round(math.sqrt(rr * rr - j * j)); R(INK, cx - h - 1, y - 25 + j, h * 2 + 3)
            if j > -rr: R('4c7c98', cx - h, y - 25 + j, h * 2 + 1); R('88c0b8', cx + h * .2, y - 25 + j, h * .8); R('f8f0c0', cx + h * .75, y - 25 + j, max(1, h * .2)); R('34547c', cx - h, y - 25 + j, max(1, h * .4))
        for a in (-.5, 0, .5): [dot(cx + a * math.sqrt(max(0, rr * rr - j * j)), y - 25 + j, '2c446c') for j in range(-rr + 1, 1)]
        R(INK, cx, y - 25 - rr - 10, 1, 10); [R('f05858' if i < 3 else 'c83c50', cx + 1, y - 35 - rr + i, 7 - abs(i - 2)) for i in range(5)]
hall(394, 160)
# ---------- the town coming down the hill to the beach
def ground(x): return 150 - 62 * max(0, 1 - x / 250) ** 1.15 + 14
for x in range(0, 262): y = round(ground(x)); R('4c4c70', x, y, 1, 200 - y); R('88a068' if x % 7 else 'a8b870', x, y, 1, 2)
FAC = (('f8d8b0', 'd8a090', '9c6480'), ('f0a888', 'c87878', '8c4c70'), ('b8d0c0', '84a0a8', '545c88'), ('f8e8d0', 'd8b8b0', '9c7898'), ('f8c878', 'd89470', '985870'), ('c0b8e0', '9080b8', '5c4c84'))
def house(x, w, h, seed):
    r = random.Random(seed); L, M, D = FAC[seed % 6]; b = round(ground(x + w / 2)) + 4; y = b - h; box(M, x, y, w, h + 8); R(L, x + w * .62, y, w * .38 + 1, h + 8); R(D, x, y, 3, h + 8); R('fff0c8', x + w - 1, y, 1, h + 8)
    rh = r.choice((7, 9, 11)); gable = r.random() < .5; RC = r.choice((('6c3c5c', 'a84c60', 'e07868'), ('3c3c68', '5c6090', '94a0c0')))
    for j in range(rh):
        k = (j + 1) / rh; a, z = (x + w / 2 - w / 2 * k - 1, w * k + 2) if gable else (x + 3 - k * 4, w - 6 + k * 8); R(INK, a - 1, y - rh + j, z + 2); R(RC[1], a, y - rh + j, z); R(RC[2], a + z * .6, y - rh + j, z * .4); R(RC[0], a, y - rh + j, max(1, z * .15))
        if j % 3 == 2: R(RC[0], a + 1, y - rh + j, z * .55)
    if not gable: R(INK, x + 2, y - rh - 1, w - 4)
    cx = x + (4 if r.random() < .5 else w - 8); box('8c5060', cx, y - rh - 4, 4, 8); R('d08078', cx + 3, y - rh - 4, 1, 8); R('f0c0a0', cx - 1, y - rh - 5, 6)
    for yy in range(round(y) + 4, b - 5, 11):
        for xx in range(round(x) + 4, round(x + w) - 5, 8): on = r.random() < .62; R(D, xx - 1, yy - 1, 6, 8); R('ffe890' if on else '4c5488', xx, yy, 4, 6); R('fffcd8' if on else '8898c0', xx + 3, yy, 1, 6); R(D, xx, yy + 3, 4); R('fff0d0', xx - 1, yy + 7, 6)
    if r.random() < .6:
        for i in range(0, w): R(('f8f0e0', 'e05860')[i // 3 % 2], x + i, b - 4, 1, 4); dot(x + i, b, ('d0b8b8', 'a03c54')[i // 3 % 2])
for i, (x, w, h) in enumerate(((-6, 27, 40), (22, 22, 34), (45, 30, 46), (76, 22, 32), (99, 26, 40), (126, 21, 30), (148, 29, 38), (178, 21, 28), (200, 24, 32))): house(x, w, h, 11 + i * 5 + (i == 4))
# beach: sand, striped bathing huts, people as small shapes
for x in range(150, 480): y = 182 + 6 * math.sin(x / 60) - (x - 150) * .02; R('f8d090', x, y, 1, 60); R('fff0c0', x, y, 1, 2); R('b8e0c8', x, y - 2, 1, 1)
r = random.Random(21)
def slope(k, x): return ground(x) + 5 + k * (13 + 5 * min(1, x / 250)) + 2 * math.sin(x / 19 + k * 2) + max(0, x - 200 + k * 9) ** 1.45 * .16
for k, (c, hi) in enumerate((('5c8c5c', 'b8cc70'), ('4c7c5c', '98b864'), ('446c5c', '80a45c'), ('3c5c58', '6c9058'), ('345054', '5c8054'))):
    for x in range(0, 262): y = round(slope(k, x)); y < 214 and R(c, x, y, 1, max(1, 214 - y)); R(hi, x, y, 1, 2 if x % 5 else 3)
    for _ in range(8 - k):                                       # hedges and round trees, sunny on the right
        x = r.randrange(4, 236 - k * 8); y = slope(k, x) + 1; q = r.randint(3, 6) + (k > 1)
        if x < 196 - k * 12:
            R('5c3848', x, y - 3, 2, 4)
            for j in range(-q, q + 1):
                h = round(math.sqrt(q * q - j * j) * 1.05); R(INK, x - h, y - q - 2 + j, h * 2 + 3); R('2c4c4c', x - h + 1, y - q - 2 + j, h * 2 + 1); j < q - 1 and R('4c7c4c', x - h * .3 + 1, y - q - 2 + j, h * 1.3); j < 1 and R('a8c464', x + h * .45 + 1, y - q - 2 + j, h * .55)
for t in range(84): x = 206 - t * .9 + 14 * math.sin(t / 13); y = slope(0, x) + 2 + t * .42; R('f0c898', x, y, 5 + t // 40, 1); R('c09878', x, y + 1, 4 + t // 40, 1)
for i, x in enumerate((236, 252, 268, 300, 316, 332)):
    c = ('e05c64', '3c84a8', 'f0a848')[i % 3]; y = 196
    box('fff0d8', x, y - 13, 11, 13); [R(c, x + k, y - 13, 2, 13) for k in (0, 4, 8)]; R('ffe8b0', x + 10, y - 13, 1, 13); R('6c3c5c', x + 4, y - 9, 3, 9)
    for j in range(5): R(INK, x + 5 - j * 1.4 - 1, y - 18 + j, j * 2.8 + 3); R(c, x + 5 - j * 1.4, y - 18 + j + 1, j * 2.8 + 1)
for i, x in enumerate((352, 374, 402, 428, 462)):
    c, d = (('f05c60', 'fff0d8'), ('3c84a8', 'fff0d8'), ('f0a848', 'e05c64'))[i % 3]; y = 192 + i % 2 * 6; R('6c3c5c', x + 6, y - 9, 1, 12)
    for j in range(6): w = 3 + j * 1.1; R(INK, x + 6 - w, y - 15 + j, w * 2 + 1); [dot(x + 7 - w + q, y - 15 + j, c if int(q // 3) % 2 else d) for q in range(int(w * 2 - 1))]
    R('4c2434', x + 11, y - 5, 3, 3); R(('fff4e8', 'e884a0', '5c6090')[i % 3], x + 11, y - 2, 3, 5); R(INK, x + 10, y + 3, 7)
# ---------- the road down the hill, in front of everything
road = lambda x: 188 + x * .115 + 5 * math.sin(x / 95 + .4); r = random.Random(12)
for x in range(W):                                               # the grass bank behind the road, tufts, daisies and poppies
    y = round(road(x)) - 12 - round(3 * math.sin(x / 23) + 2 * math.sin(x / 9)); t = r.randint(0, 3); R('3c5c50', x, y - t, 1, 40); R('88b050', x, y - t, 1, 2 + (x % 3 == 0)); R('5c8450', x, y - t + 3, 1, 4)
for _ in range(60): x = r.randrange(W); y = road(x) - 5 - r.random() * 7; c = r.choice(('ffffff', 'ff6858', 'ffd860', 'ffffff')); R(c, x, y, 2, 2); dot(x + 1, y + 2, '305048')
for x in range(-4, W, 22):                                       # white posts and a rail along the edge
    y = road(x) - 3; box('d8c0c8', x, y - 17, 4, 17); R('fff4e0', x + 2, y - 17, 2, 17); R(INK, x, y - 18, 4)
for x in range(W):
    for off in (14, 7): y = road(x) - 3 - off; dot(x, y - 1, INK); R('fff4e0', x, y, 1, 1); R('c8a8bc', x, y + 1, 1, 1); dot(x, y + 2, INK)
for x in range(-4, W, 22): y = road(x) - 3; R('d8c0c8', x, y - 17, 4, 17); R('fff4e0', x + 2, y - 17, 2, 17)
for x in range(W):
    y = round(road(x)); R(INK, x, y - 1); R('f0c088', x, y, 1, 2); R('d09870', x, y + 2, 1, 9); R('b07c68', x, y + 11, 1, 12); R('7c5060', x, y + 23, 1, 3); R(INK, x, y + 26)
    t = r.randint(0, 3); R('2c4448', x, y + 27, 1, 80); R('5c8450', x, y + 26 - t, 1, 2 + t); R('88b050', x, y + 25 - t, 1, 1); R('3c5c50', x, y + 28, 1, 5)
for _ in range(90): x = r.randrange(W); y = road(x) + 3 + r.random() * 18; R(r.choice(('9c6c60', 'e0b080', '9c6c60')), x, y, r.randint(2, 7))
for off, c in ((8, '8c5c5c'), (17, '8c5c5c')):                      # wheel tracks
    for x in range(W): (x // 13) % 5 and dot(x, road(x) + off, c)
for _ in range(80): x = r.randrange(W); y = road(x) + 32 + r.random() * 60; c = r.choice(('3c5c50', '4c7450', '4c7450')); R(c, x, y, 1, 4); R(c, x + 2, y + 1, 1, 3); r.random() < .3 and R(r.choice(('ff6858', 'fff4e0', 'ffd860')), x, y - 2, 2, 2)
# ---------- riders
PAL = dict(H='b8683c', b='2c6cc8', K='140c1c', s='f8b888', S='c47058', n='4c2434', N='84404c', y='b88848', Y='f8d888', Q='fff4c0', r='c02c4c', R='f05c60', p='a84c80', P='e884a0', q='ffc0c4', w='fff4e8', W='c8a8bc', d='241c3c', D='44345c', e='6c5480', g='8c8098', G='c8c0cc', v='5c2c5c', V='905088', m='682c34', o='f8a848', t='7c4838', T='b87048', f='3c7c74')
GIRL = '''......KKKKKK.........
....KKYYYYQQKK.......
...KyYYYYYQQQQK......
...KrrrrRRRRRRK......
.KKKrrrrRRRRRRKKK....
KyyYYYYYYYYYYYQQQK...
.KKyyyyyyyyyYYYKK....
..KnNNNNnnnnnnK......
..KnNHNNNssnnsK......
.KnNNHNNnsssssK......
.KnNNHNNnssKKsK......
.KnNNNNNnsswbssK.....
.KnNNNNNnsswbssK.....
.KnnNNNNSsssmsK......
..KnnNNNKSSssK.......
..KKnnNKKKKKK........
...KnnKPPwwPKKKKK....
...KKnPPPPPqqqqssK...
....KKpPPPPKPPqssK...
.....KrrrRRRRK.......
....KpPPPPPPqqKK.....
...KpPPpPPPPPPqqKK...
..KpPPpPPPPpPPPPPqK..
..KwWwWwwwWwwwWwwwK..
...KKKKKKKKKKKKKKK...
......KssK.KssK......
......KmmKKKmmKK.....
......KmmmKKmmmmK....
......KKKKK.KKKKK....'''.split('\n')
AUNT = '''.........KKK............
........KRoRK...........
......KKKRRKKKK.........
.....KvVVKKVVVeKK.......
....KvvVVVVVVVVeeK......
....KvvVVVVVVVVVeK......
....KddddddddddddK......
.KKKKdddddddddddKKKKK...
KvvvVVVVVVVVVVVVVVeeeK..
.KKKKKKKKKKKKKKKKKKKK...
..KgGGGGgKssssssK.......
.KgGGGGGgKKKsssKK.......
.KgGwGGGgssKKssK........
.KgGGGGGgsswbsssK.......
..KgGGGgssssssssK.......
..KKgggKSssKmmsK........
...KKKKKSSsssKK.........
.....KKwwwwwKK..........
....KdDDwoDDDKKKKKKK....
...KdDDDDDDDDDDDeessK...
...KdDDDDDDDeKKKKssK....
...KdDDDDDDeK...KKK.....
...KooooooooK...........
..KdDDDDDDDDeK..........
..KdDDdDDDDDDeK.........
..KdDDdDDDDDDDK.........
...KKKKdDDDDDDeK........
.......KKdDDDDDK........
.........KKdDDDK........
...........KdDDK........
...........KmmmmK.......
...........KKKKKK.......'''.split('\n')
def pic(rows, x, y, pal=PAL):
    for j, row in enumerate(rows):
        for i, k in enumerate(row):
            if k != '.': dot(x + i, y + j, pal[k])
def wheel(cx, cy, rr, spin):
    for y in range(-rr - 1, rr + 2):
        for x in range(-rr - 1, rr + 2):
            d = math.hypot(x, y)
            if rr - 1.6 < d <= rr + .5: dot(cx + x, cy + y, INK)
            elif rr - 2.7 < d <= rr - 1.6: dot(cx + x, cy + y, 'f8e0b8' if x + abs(y) * .2 > 1 else 'a88c98')
    for i in range(6): a = spin + i * math.pi / 3; ln('d8c0b8' if i % 2 else '94809c', cx + 2 * math.cos(a), cy + 2 * math.sin(a), cx + (rr - 3) * math.cos(a), cy + (rr - 3) * math.sin(a))
    R(INK, cx - 1, cy - 1, 3, 3); dot(cx, cy, 'fff0c8')
def bike(x, C, spin, rr=11, base=33):                           # x: the bottom bracket. gives a function from bike space to the screen, tilted with the road
    y0 = road(x); a = math.atan2(road(x + 16) - road(x - 16), 32); y0 += 9; ca, sa = math.cos(a), math.sin(a); T = lambda u, v: (x + u * ca - v * sa, y0 + u * sa + v * ca)
    B, F = T(-base / 2 - 5, -rr - 1), T(base / 2, -rr - 1); R('7c5060', x - 24, y0 + 1 + sa * -24, 1, 1)
    for u in range(-24, 27): q = T(u, 1); R('8c5c5c', q[0], q[1], 1, 2)
    wheel(round(B[0]), round(B[1]), rr, spin); wheel(round(F[0]), round(F[1]), rr, spin + .4)
    P = dict(bb=T(-1, -rr), seat=T(-6, -rr - 10), head=T(11, -rr - 12), bar=T(9, -rr - 18), B=B, F=F)
    for t, cols in ((3, (INK, INK, INK)), (1, C)):
        for a_, b_, k in (('bb', 'seat', 1), ('seat', 'head', 2), ('bb', 'head', 1), ('B', 'bb', 0), ('B', 'seat', 0), ('head', 'F', 2), ('head', 'bar', 1)): o = 1 if t == 3 else 0; ln(cols[k], P[a_][0] - o, P[a_][1] - o, P[b_][0] - o, P[b_][1] - o, t)
    s = P['seat']; box('6c3c3c', s[0] - 5, s[1] - 4, 9, 3); R('b87048', s[0] - 1, s[1] - 4, 5, 1); h = P['bar']; box('d8d0d8', h[0] - 1, h[1] - 1, 6, 2); dot(h[0] + 4, h[1] - 1, 'ffffff')
    b = P['bb']; R(INK, b[0] - 3, b[1] - 3, 7, 7); R('d8a048', b[0] - 2, b[1] - 2, 5, 5); R(INK, b[0], b[1], 1, 1)
    return T, P
# the couple in front
T, P = bike(312, ('a82c48', 'e84858', 'ff8c78'), .3); sx, sy = P['seat']; q = T(-25, -23); box('6c3c3c', q[0] - 6, q[1] + 1, 17, 2); pic(GIRL, round(q[0]) - 9, round(q[1]) - 21)
hero = Image.open(sys.argv[1]).convert('RGBA').resize((64, 64), 0); bb = hero.getbbox(); body = hero.crop((bb[0], bb[1], bb[2], bb[3] - 7)); hxp, hyp = round(sx - body.width / 2 + 1), round(sy - 3 - body.height + 1)
im.paste(body, (hxp, hyp), body); knee, ped = (sx + 8, sy + 1), T(3, -8)
for t, c in ((6, INK), (4, 'a0b0c4')): o = (t - 4) / 2; ln(c, sx - 1 - o, sy - 3 - o, knee[0] - o, knee[1] - o, t); ln(c, knee[0] - o, knee[1] - o, ped[0] - o, ped[1] - 5 - o, t)
ln('e8f4fc', sx + 1, sy - 3, knee[0] + 2, knee[1]); R('e8f4fc', knee[0] + 2, knee[1], 2, 3); box('5c6888', ped[0] - 2, ped[1] - 3, 8, 3); R('c8d8e8', ped[0] + 3, ped[1] - 3, 3, 1)
# the aunt behind them
T, P = bike(108, ('241c3c', '3c5c5c', '6c9484'), .9); sx, sy = P['seat']; pic(AUNT, round(sx) - 8, round(sy) - 26)
ux, uy = round(sx + 4), round(sy - 11)
# her umbrella, shaken in the air
BR = '''...........K...........
..........KKK..........
.......KKKvVoKKK.......
.....KKvvVVvVooPKK.....
....KvvVVVvVVVoPPPK....
...KvvVVVVvVVVVoPPPK...
..KvvVVVVVvVVVVVoPPPK..
.KvvVVVVVvvVVVVVooPPPK.
.KvVVVVVVvVVVVVVVoPPPK.
KvvKKVVVKvKVVVKKooKPPPK
KKK..KKK.KKK.KK..KK.KKK'''.split('\n')
ln(INK, ux + 8, uy + 2, ux + 8, uy - 24, 3); ln('b87048', ux + 9, uy + 2, ux + 9, uy - 24); pic(BR, ux - 3, uy - 34, {**PAL, 'v': '4c2c5c', 'V': '84488c', 'o': 'b868a0', 'P': 'f0a0a8'})
pic(['.KKKK', 'KsssK', 'KSssK', '.KKKK'], ux + 7, uy - 2)
for i, (a, b) in enumerate(((-34, 2), (-40, 5), (-31, 7), (-46, 8), (-37, 10))): x = 312 + a - 12; R('f8dca8' if i % 2 else 'e0b080', x, road(x) + b, 5 - i % 3, 3 - i % 2)
for i, (a, b) in enumerate(((-34, 3), (-40, 6), (-29, 8))): x = 108 + a; R('f8dca8', x, road(x) + b, 4, 2)
# ---------- things on the road: a football, a bundle of newspapers, and an old spinning wheel nobody wants any more
BALL = '''....KKKKK....
..KKtTTTTKK..
.KttKTTKlllK.
.KtTTKKKTllK.
KttTTKTKTTllK
KtKKKTTTKKKlK
KttTKTTTKTTlK
KttTKTTTKTTlK
KtttTKKKTTTTK
.KttTKTKTTTK.
.KtttKTTKTTK.
..KKttttTKK..
....KKKKK....'''.split('\n')
x = 392; y = road(x) - 4; pic(BALL, x, y, {**PAL, 'l': 'f8c890', 't': '8c4c40', 'T': 'c88050'})
for i, (u, v) in enumerate(((-9, 4), (-15, 8), (-22, 13))): R('f8dca8', x + u, y + v, 5 - i, 1)
x = 432; y = road(x) + 14
for i in range(4): y1 = y - 4 - i * 4; j = (0, 1, -1, 0)[i]; box('d8c8cc', x + j, y1, 27, 3); R('fff8ec', x + j + 9, y1, 18, 3); R('b8a0b0', x + j, y1 + 2, 27, 1)
NEWS = ('W.W.WWW.W.W.WW', 'WWW.W...W.W.W.', 'WWW.WW..WWW.WW', 'W.W.W...WWW..W', 'W.W.WWW.W.W.WW')
y1 = y - 34; box('fff8ec', x + 1, y1, 24, 18); R('ffffff', x + 20, y1, 5, 18); [dot(x + 6 + i, y1 + 2 + j, '2c1c34') for j, row in enumerate(NEWS) for i, k in enumerate(row) if k == 'W']; R('c02c4c', x + 3, y1 + 8, 20, 1)
R('8c7088', x + 3, y1 + 10, 9, 6); R('c8a8bc', x + 5, y1 + 11, 5, 3); [R('a08c98', x + 14, y1 + 10 + i * 2, 8 - i % 2 * 2, 1) for i in range(3)]; R('c02c4c', x + 13, y - 16, 2, 15)
# tall grass and flowers close to you
r = random.Random(30)
for _ in range(210):
    x = r.randrange(-4, W + 4); b = 272; n = r.randint(8, 26); lean = r.uniform(-.25, .35); y0 = b - n
    if y0 < road(x) + 34: continue
    c = r.choice(('243c44', '345848', '345848', '4c7c4c'))
    for i in range(n): R(c, x + lean * i * i / n, b - i, 2 if i < n * .6 else 1)
    if r.random() < .24: f = r.choice((('ff6858', 'ffb090'), ('fff4e0', 'ffd860'), ('b878c8', 'e8b0e0'), ('ff6858', 'ffb090'))); X, Y = x + lean * n, y0; R(f[0], X - 1, Y - 2, 3, 5); R(f[0], X - 2, Y - 1, 5, 3); R(f[1], X + 1, Y - 1, 2, 1); dot(X, Y - 2, f[1]); R('6c2c44' if f[0] != 'fff4e0' else 'f0a848', X, Y, 1, 1); dot(X - 1, Y + 2, '3c2440')
im.resize((1440, 810), 0).save(sys.argv[2])
