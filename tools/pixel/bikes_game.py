# The moving pieces of The Bicycle Craze: python tools/pixel/bikes_game.py SHEET.png (run in the repository folder)
# Uses the brushes of the still (bikes_still.py is read in, not copied). Writes assets/minigames/bikes.png, bikes-title.png and party/bikes-atlas.js.
import json, math, os, random, subprocess, sys, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = open(HERE + '/bikes_still.py', encoding='utf8').read()
tmp = tempfile.mkdtemp(); Image.new('RGBA', (64, 64)).save(tmp + '/no.png')
def part(a, b): i = SRC.index(a); return SRC[i:SRC.index(b, i + 1)]
OUT = {}; ANCH = {}
def scene(w, h=270):
    n = {}; exec(part('import math', '# ---------- sky').replace('W, H = 480, 270', f'W, H = {w}, {h}').replace("Image.new('RGB'", "Image.new('RGBA'"), n)
    def dot(x, y, c):
        x, y = round(x), round(y)
        if 0 <= x < w and 0 <= y < h: n['px'][x, y] = (*n['hx'](c), 255)
    n['dot'] = dot; n['sys'] = sys
    for a, b in (('def cloud', 'cloud(150'), ('def ship', 'ship(214'), ('def sail', 'sail(268'), ('def pier', 'pier(238'), ('def hall', 'hall(394'), ('FAC =', 'for i, (x, w, h)'), ('PAL = dict', '# the couple in front'), ("BR = '''", 'ln(INK, ux + 8'), ("BALL = '''", 'x = 392;'), ('NEWS =', 'y1 = y - 34')): exec(part(a, b).replace("    for u in range(-24, 27): q = T(u, 1); R('8c5c5c', q[0], q[1], 1, 2)\n", '').replace(" R('7c5060', x - 24, y0 + 1 + sa * -24, 1, 1)", ' pass'), n)
    return n
# ---------- sky and sea in one, without the pier
n = scene(480); exec(part('# ---------- sky', '# ---------- the pier'), n); n['R']('48909c', 0, 191, 480, 79); OUT['sky'] = (n['im'], 0, 0)
n = scene(300); n['pier'](0, 300, 163); n['hall'](176, 160); OUT['farpier'] = (n['im'].crop((0, 90, 300, 190)), 0, 73)
# ---------- the town, the hill with its gardens, then the beach: one long picture that slides by slowly
TW = 1320; n = scene(TW); R, dot, ln, box, INK = n['R'], n['dot'], n['ln'], n['box'], n['INK']; r = random.Random(21)
ground = lambda x: 164 - 70 * max(0, 1 - x / 1010) ** .9 - 5 * math.sin(x / 90) * max(0, 1 - x / 1010) + max(0, x - 850) ** 1.6 * .022; n['ground'] = ground
beach = lambda x: 184 + 5 * math.sin(x / 60) if x > 800 else 999
for x in range(0, 1090): y = round(ground(x)); R('4c7c5c', x, y, 1, 120); R('88a068' if x % 7 else 'a8b870', x, y, 1, 2)
x, i = -8, 0
while x < 870:
    if r.random() < .16 + x / 5200:                              # a garden between the houses
        for _ in range(2): q = r.randint(4, 7); X = x + r.randint(4, 24); y = ground(X) + 3; R('5c3848', X, y - 3, 2, 5); [(lambda h: (R(INK, X - h, y - q - 2 + j, h * 2 + 3), R('2c4c4c', X - h + 1, y - q - 2 + j, h * 2 + 1), j < q - 1 and R('4c7c4c', X - h * .3 + 1, y - q - 2 + j, h * 1.3), j < 1 and R('a8c464', X + h * .45 + 1, y - q - 2 + j, h * .55)))(round(math.sqrt(q * q - j * j) * 1.05)) for j in range(-q, q + 1)]
        x += 30; continue
    w = r.randint(20, 30); n['house'](x, w, r.randint(28, 46) - x // 90, 11 + i * 5 + (i % 9 == 4)); x += w + 1 + (r.random() < .2) * 5; i += 1
def slope(k, x): return ground(x) + 5 + k * (13 + 5 * min(1, x / 700)) + 2 * math.sin(x / 19 + k * 2) + max(0, x - 860 + k * 26) ** 1.35 * .09
for k, (c, hi) in enumerate((('5c8c5c', 'b8cc70'), ('4c7c5c', '98b864'), ('446c5c', '80a45c'), ('3c5c58', '6c9058'), ('345054', '5c8054'))):
    for x in range(0, 1090): y = round(slope(k, x)); y < 270 and (R(c, x, y, 1, 270 - y), R(hi, x, y, 1, 2 if x % 5 else 3))
    for _ in range(26 - k * 3):
        x = r.randrange(4, 850 - k * 40); y = slope(k, x) + 1; q = r.randint(3, 6) + (k > 1); R('5c3848', x, y - 3, 2, 4)
        for j in range(-q, q + 1): h = round(math.sqrt(q * q - j * j) * 1.05); R(INK, x - h, y - q - 2 + j, h * 2 + 3); R('2c4c4c', x - h + 1, y - q - 2 + j, h * 2 + 1); j < q - 1 and R('4c7c4c', x - h * .3 + 1, y - q - 2 + j, h * 1.3); j < 1 and R('a8c464', x + h * .45 + 1, y - q - 2 + j, h * .55)
sand = Image.new('RGBA', (TW, 270)); sp = sand.load(); hx = n['hx']
for x in range(780, TW):
    y0 = round(184 + 5 * math.sin(x / 60) - (x - 780) * .012)
    for y in range(y0 - 3, 270): sp[x, y] = (*hx('b8e0c8' if y < y0 - 1 else '88c0c0' if y < y0 else 'fff0c0' if y < y0 + 2 else 'f8d090' if y < y0 + 34 else 'e8b87c' if (y + x // 9 % 3) < y0 + 60 else 'd8a470'), 255)
sand.paste(n['im'], (0, 0), n['im']); n['im'].paste(sand, (0, 0)); n['px'] = n['im'].load()
for i in range(13):                                              # huts, parasols, people
    x = 905 + i * 30 + (i % 3) * 4; c = ('e05c64', '3c84a8', 'f0a848')[i % 3]; y = 200 + i % 2 * 3
    if slope(0, x) < 212: continue
    if i % 5 < 3:
        box('fff0d8', x, y - 13, 11, 13); [R(c, x + k, y - 13, 2, 13) for k in (0, 4, 8)]; R('ffe8b0', x + 10, y - 13, 1, 13); R('6c3c5c', x + 4, y - 9, 3, 9)
        for j in range(5): R(INK, x + 5 - j * 1.4 - 1, y - 18 + j, j * 2.8 + 3); R(c, x + 5 - j * 1.4, y - 17 + j, j * 2.8 + 1)
    else:
        R('6c3c5c', x + 6, y - 4, 1, 14)
        for j in range(6): w = 3 + j * 1.1; R(INK, x + 6 - w, y - 10 + j, w * 2 + 1); [dot(x + 7 - w + q, y - 10 + j, c if int(q // 3) % 2 else 'fff0d8') for q in range(int(w * 2 - 1))]
        R('4c2434', x + 12, y, 3, 3); R('e884a0', x + 12, y + 3, 3, 5); R(INK, x + 11, y + 8, 7)
OUT['town'] = (n['im'].crop((0, 40, TW, 270)), 0, 0)
# ---------- the road, one round of 528; the game cuts it into slices 4 wide and bends it over the hills. y 40 here = the middle of the road
RW = 528; n = scene(RW, 190); R, dot = n['R'], n['dot']; r = random.Random(12); Y = 29
for x in range(RW):
    y = Y - 11 - round(3 * math.sin(x / RW * 6.283 * 4) + 2 * math.sin(x / RW * 6.283 * 9)); t = r.randint(0, 3); R('3c5c50', x, y - t, 1, 24); R('88b050', x, y - t, 1, 2 + (x % 3 == 0)); R('5c8450', x, y - t + 3, 1, 4)
for _ in range(70): x = r.randrange(RW); y = Y - 5 - r.random() * 6; R(r.choice(('ffffff', 'ff6858', 'ffd860', 'ffffff')), x, y, 2, 2); dot(x + 1, y + 2, '305048')
for x in range(RW):
    for off in (14, 7): y = Y - 3 - off; dot(x, y - 1, INK); dot(x, y, 'fff4e0'); dot(x, y + 1, 'c8a8bc'); dot(x, y + 2, INK)
for x in range(4, RW, 22): R(INK, x - 1, Y - 21, 6, 19); R('d8c0c8', x, Y - 20, 4, 17); R('fff4e0', x + 2, Y - 20, 2, 17)
for x in range(RW):
    R(INK, x, Y - 1); R('f0c088', x, Y, 1, 2); R('d09870', x, Y + 2, 1, 9); R('b07c68', x, Y + 11, 1, 12); R('7c5060', x, Y + 23, 1, 3); R(INK, x, Y + 26); t = r.randint(0, 3); R('2c4448', x, Y + 27, 1, 150); R('5c8450', x, Y + 26 - t, 1, 2 + t); dot(x, Y + 25 - t, '88b050'); R('3c5c50', x, Y + 28, 1, 5)
for _ in range(100): x = r.randrange(RW - 8); R(r.choice(('9c6c60', 'e0b080', '9c6c60')), x, Y + 3 + r.random() * 18, r.randint(2, 7))
for off in (8, 17): [dot(x, Y + off, '8c5c5c') for x in range(RW) if (x // 13) % 5]
for _ in range(150): x = r.randrange(RW - 3); y = Y + 34 + r.random() * 90; c = r.choice(('3c5c50', '4c7450', '4c7450')); R(c, x, y, 1, 4); R(c, x + 2, y + 1, 1, 3); r.random() < .3 and R(r.choice(('ff6858', 'fff4e0', 'ffd860')), x, y - 2, 2, 2)
OUT['road'] = (n['im'], 0, 40)
# ---------- tall grass and flowers that rush by in front
n = scene(512, 34); R, dot = n['R'], n['dot']; r = random.Random(30)
for _ in range(230):
    x = r.randrange(6, 506); m = r.randint(6, 25); lean = r.uniform(-.25, .35); c = r.choice(('1c3440', '243c44', '345848', '4c7c4c'))
    for i in range(m): R(c, x + lean * i * i / m, 34 - i, 2 if i < m * .6 else 1)
    if r.random() < .2: f = r.choice((('ff6858', 'ffb090'), ('fff4e0', 'ffd860'), ('b878c8', 'e8b0e0'))); X, y = x + lean * m, 34 - m; R(f[0], X - 1, y - 2, 3, 5); R(f[0], X - 2, y - 1, 5, 3); R(f[1], X + 1, y - 1, 2, 1); dot(X, y, '6c2c44')
OUT['grass'] = (n['im'], 0, 34)
# ---------- bicycles: every tilt from 18 degrees up to 30 down, four turns of the wheels
ANG = list(range(-18, 31, 6))
for name, C in (('red', ('a82c48', 'e84858', 'ff8c78')), ('green', ('241c3c', '3c5c5c', '6c9484'))):
    for a in ANG:
        for f in range(4):
            n = scene(84, 70); t = math.tan(math.radians(a)); n['road'] = lambda x: 45 + (x - 42) * t; T, P = n['bike'](42, C, f * math.pi / 12)
            if name == 'red':                                    # the rack she sits on, held up by two thin bars
                q = T(-25, -23)
                for u in (-31, -22): z = T(u, -22); n['ln'](n['INK'], z[0] - 1, z[1], P['B'][0] - 1, P['B'][1], 3); n['ln']('c08890', z[0], z[1], P['B'][0], P['B'][1])
                u0, u1 = T(-35, -23), T(-13, -23); n['ln'](n['INK'], u0[0], u0[1] - 1, u1[0], u1[1] - 1, 4); n['ln']('b87048', u0[0] + 1, u0[1], u1[0] - 1, u1[1], 2)
            OUT[f'{name}{a}_{f}'] = (n['im'], 42, 54)
        ANCH[a] = [[round(q[0] - 42), round(q[1] - 54)] for q in (P['seat'], T(-25, -23), P['bar'], P['bb'])]
n = scene(1, 1); pal = n['PAL']
def pic(rows, extra={}): n = scene(max(map(len, rows)), len(rows)); n['pic'](rows, 0, 0, {**pal, **extra}); return n['im']
G = n['GIRL']; OUT['girl0'] = (pic(G), 9, 21); G2 = [q[:18][::-1] + q[18:] if i < 15 else q for i, q in enumerate(G)]; OUT['girl1'] = (pic(G2), 9, 21)      # girl1 looks back over her shoulder
for f in range(6):                                               # the aunt, pedaling: the body is the still's, the leg follows the pedal
    n = scene(40, 46); ln, box, R = n['ln'], n['box'], n['R']; a = f * math.pi / 3; ped = (14 + 3 * math.cos(a), 35 + 3 * math.sin(a)); far = (14 - 3 * math.cos(a), 35 - 3 * math.sin(a))
    ln(INK, 11, 26, far[0] - 1, far[1] - 3, 4); box('241420', far[0] - 1, far[1] - 2, 6, 2); n['pic'](n['AUNT'][:26], 0, 0); knee = (16 + math.cos(a), 27 + 1.5 * math.sin(a))
    for t, c in ((6, INK), (4, '44345c')): o = (t - 4) / 2; ln(c, 9 - o, 23 - o, knee[0] - o, knee[1] - 2 - o, t); ln(c, knee[0] - o, knee[1] - 2 - o, ped[0] - o, ped[1] - 5 - o, t)
    ln('6c5480', 11, 22, knee[0] + 3, knee[1] - 2); box('682c34', ped[0] - 1, ped[1] - 2, 7, 2); OUT[f'aunt{f}'] = (n['im'], 8, 26)
n = scene(26, 42); n['ln'](INK, 10, 38, 10, 10, 3); n['ln']('b87048', 11, 38, 11, 10); n['pic'](n['BR'], 0, 2, {**pal, 'v': '4c2c5c', 'V': '84488c', 'o': 'b868a0', 'P': 'f0a0a8'}); n['pic'](['.KKKK', 'KsssK', 'KSssK', '.KKKK'], 9, 34); OUT['brolly'] = (n['im'], 11, 36)
# ---------- things beside the road, all standing on y = bottom
def thing(name, w, h, f): n = scene(w, h); f(n, n['R'], n['box'], n['ln'], n['dot']); OUT[name] = (n['im'], w // 2, h)
def news(n, R, box, ln, dot):
    y = 38
    for i in range(3): y1 = y - 5 - i * 4; j = (0, 1, -1)[i]; box('d8c8cc', 2 + j, y1, 27, 3); R('fff8ec', 11 + j, y1, 18, 3); R('b8a0b0', 2 + j, y1 + 2, 27, 1)
    y1 = y - 32; box('fff8ec', 3, y1, 24, 18); R('ffffff', 22, y1, 5, 18); [dot(8 + i, y1 + 2 + j, '2c1c34') for j, row in enumerate(n['NEWS']) for i, k in enumerate(row) if k == 'W']; R('c02c4c', 5, y1 + 8, 20, 1); R('8c7088', 5, y1 + 10, 9, 6); R('c8a8bc', 7, y1 + 11, 5, 3); [R('a08c98', 16, y1 + 10 + i * 2, 8 - i % 2 * 2, 1) for i in range(3)]
thing('news', 32, 38, news)
def crate(R, box, x, y, w=22, h=13): box('a86848', x, y - h, w, h - 1); [R('6c3c3c', x, y - h + k, w, 1) for k in (4, 8)]; R('f0b070', x, y - h, w, 1); R('d89058', x + w - 3, y - h, 3, h - 1)
def ball(n, R, box, ln, dot): crate(R, box, 3, 37); n['pic'](n['BALL'], 7, 10, {**pal, 'l': 'f8c890', 't': '8c4c40', 'T': 'c88050'})
thing('ball', 28, 38, ball)
def bill(n, R, box, ln, dot):                                    # a music-hall poster on a stand: a dancer in a spotlight
    ln(INK, 5, 12, 2, 39, 3); ln(INK, 23, 12, 26, 39, 3); ln('a86848', 6, 12, 3, 39); ln('d89058', 24, 12, 27, 39); box('5c2c5c', 3, 1, 24, 31); R('ffd878', 5, 3, 20, 5); [R('a02c4c', 7 + i * 3, 4, 2, 3) for i in range(6)]
    for j in range(17): R('f8b060', 15 - j * .5, 10 + j, 1 + j); R('ffe8a0', 15 - j * .28, 10 + j, 1 + j * .56)
    R('4c2434', 13, 12, 4, 3); R('f8b888', 14, 14, 3, 3); R('e83c58', 13, 17, 4, 4); R('ff7c80', 11, 21, 8, 2); R('e83c58', 10, 23, 10, 2); ln('f8b888', 17, 18, 21, 14); ln('f8b888', 12, 18, 9, 14); ln('f8b888', 13, 25, 12, 28); ln('f8b888', 16, 25, 20, 27); R('ffd878', 6, 29, 18, 1)
thing('bill', 30, 42, bill)
def pail(n, R, box, ln, dot):                                    # bucket and spade on a heap of sand
    for j in range(8): R(INK, 14 - 6 - j * 1.1, 29 + j, 13 + j * 2.2); R('f8d090', 14 - 5 - j * 1.1, 29 + j, 11 + j * 2.2); R('fff0c0', 14 + 2, 29 + j, 3 + j * 1.1)
    for j in range(14): w = 9 - j * .22; R(INK, 12 - w, 16 + j, w * 2 + 1); R('2c74a8', 13 - w, 16 + j, w * 2 - 1); R('78c8e0', 12 + w * .3, 16 + j, w * .55); R('1c4c80', 13 - w, 16 + j, 3)
    R('fff0d0', 5, 20, 15, 3); R('f05c60', 6, 21, 13, 1); R(INK, 2, 14, 21, 2); R('b8ecf0', 3, 15, 19, 1); [dot(12 + 9 * math.cos(a / 10), 15 - 8 * math.sin(a / 10), INK) for a in range(32)]
    ln(INK, 25, 33, 31, 9, 3); ln('d89058', 26, 33, 32, 9); box('f05c60', 23, 24, 6, 9); R('ff9c90', 27, 24, 2, 9); box('d89058', 29, 7, 7, 2)
thing('pail', 38, 38, pail)
def dress(n, R, box, ln, dot, hoop=False):
    R(INK, 14, 32, 5, 8); R('a86848', 15, 32, 3, 7); box('a86848', 9, 38, 15, 2); R('d89058', 9, 38, 15, 1); R(INK, 14, 1, 5, 6); R('d89058', 15, 2, 3, 5)
    if not hoop:                                                 # a light jacket with loose cycling trousers
        for j in range(12): w = 6 - (j > 5) * 1.4 + (j > 9); R(INK, 16 - w - 1, 7 + j, w * 2 + 3); R('3c84a8', 16 - w, 7 + j, w * 2 + 1); R('88d0d8', 17 + w * .3, 7 + j, w * .7); R('24587c', 16 - w, 7 + j, 2)
        R('fff4e0', 14, 7, 5, 3); R('e84858', 15, 9, 3, 4); R('ffd860', 11, 18, 11, 1)
        for sx in (11, 21):
            for j in range(15): w = 2.4 + math.sin(j / 14 * 3) * 2.6; R(INK, sx - w - 1, 19 + j, w * 2 + 3); R('5c5080', sx - w, 19 + j, w * 2 + 1); R('9884b8', sx + w * .3, 19 + j, w * .8)
            R('fff4e0', sx - 2, 33, 5, 2)
    else:                                                        # the old wide hoop skirt
        for j in range(10): w = 5 - (j > 4) * 1.5; R(INK, 16 - w - 1, 7 + j, w * 2 + 3); R('9c6c50', 16 - w, 7 + j, w * 2 + 1); R('d0a078', 17 + w * .3, 7 + j, w * .7)
        for j in range(22):
            w = 4 + 12 * math.sqrt(j / 21); R(INK, 16 - w - 1, 17 + j, w * 2 + 3); R('8c5c4c', 16 - w, 17 + j, w * 2 + 1); R('b88464', 16 - w * .1, 17 + j, w * 1.1); R('e0b890', 16 + w * .66, 17 + j, w * .34)
            if j % 6 == 5: [R('f8e0b8' if (q // 3) % 2 else '6c3c3c', 16 - w + q, 17 + j) for q in range(int(w * 2 + 1))]
        R('6c3c3c', 12, 16, 9, 2)
thing('suit', 33, 41, dress); thing('hoop', 34, 41, lambda *a: dress(*a, hoop=True))
def spin(n, R, box, ln, dot):                                    # spinning wheel
    for x0, x1 in ((8, 5), (28, 32)): ln(INK, x0, 26, x1, 38, 3); ln('8c5040', x0 + 1, 26, x1 + 1, 38)
    box('a86848', 4, 25, 30, 3); R('e0a068', 4, 25, 30, 1); ln(INK, 12, 25, 12, 14, 3); ln('a86848', 13, 25, 13, 14)
    for y in range(-12, 13):
        for x in range(-12, 13):
            d = math.hypot(x, y)
            if 8.4 < d < 12.4: dot(13 + x, 14 + y, INK if d > 11.4 or d < 9.4 else 'e0a068' if x > 2 else 'a86848')
    for a in range(8): q = a * math.pi / 4; ln('c08058', 13 + 2 * math.cos(q), 14 + 2 * math.sin(q), 13 + 8 * math.cos(q), 14 + 8 * math.sin(q))
    box('6c3c3c', 12, 13, 3, 3); ln(INK, 30, 25, 30, 6, 3); ln('a86848', 31, 25, 31, 6); [R(INK, 31 - w - 1, 3 + j, w * 2 + 3) for j, w in enumerate((1, 3, 4, 4, 4, 3, 2))]; [R('f0e8e0' if j % 2 else 'd0c0c8', 31 - w, 3 + j, w * 2 + 1) for j, w in enumerate((1, 3, 4, 4, 4, 3, 2))]; ln('f0e8e0', 20, 6, 27, 6)
thing('spin', 38, 40, spin)
def film(n, R, box, ln, dot):                                    # film camera on three legs
    for x1 in (5, 16, 27): ln(INK, 15, 20, x1 - 1, 39, 3); ln('a86848', 16, 20, x1, 39)
    box('5c3c4c', 7, 9, 17, 12); R('8c6068', 18, 9, 6, 12); R('c89080', 23, 9, 1, 12); R('d8a048', 7, 14, 17, 1); box('3c3450', 25, 12, 5, 6); R('a8e0f0', 29, 13, 1, 4)
    for cx in (9, 20): [R(INK, cx - round(math.sqrt(max(0, 25 - j * j))) - 0, 4 + j, round(math.sqrt(max(0, 25 - j * j))) * 2 + 1) for j in range(-4, 5)]; [R('b0a8c0' if j < 0 else '7c7494', cx - round(math.sqrt(12 - j * j)) + 0, 4 + j, round(math.sqrt(12 - j * j)) * 2 + 1) for j in range(-3, 4)]; [dot(cx + a, 4 + b, INK) for a, b in ((0, 0), (2, 0), (-2, 0), (0, 2), (0, -2))]
    ln('d8d0d8', 5, 15, 3, 18, 2)
thing('film', 32, 41, film)
def book(n, R, box, ln, dot):                                    # a heavy old book on a crate, open pages of tiny print
    crate(R, box, 5, 35); box('6c2c3c', 1, 9, 30, 13); R('a84c50', 1, 9, 30, 2)
    for s in (0, 1): X = 3 + s * 14; box('f8e8c8', X, 5, 12, 14); R('fff8e4', X + 7, 5, 5, 14); [R('8c7078', X + 1, 7 + i * 2, 10 - (i * 5 % 4), 1) for i in range(6)]
    R('6c2c3c', 15, 5, 2, 16); R('d8a048', 2, 20, 28, 1)
thing('book', 34, 36, book)
def balloon(n, R, box, ln, dot): ln('fff0d0', 9, 22, 9, 40); [(R(INK, 9 - h - 1, 1 + j, h * 2 + 3), R('e84858', 9 - h, 1 + j, h * 2 + 1), R('ff9080', 10 + h * .2, 1 + j, h * .6), R('a82c48', 9 - h, 1 + j, max(1, h * .5))) for j in range(20) for h in (round(8 * math.sin((j + 1.2) / 21.5 * 3.14) ** .6),)]; R('ffe0c8', 12, 5, 2, 3); R('a82c48', 8, 21, 3, 2)
thing('balloon', 19, 41, balloon)
thing('stone', 26, 13, lambda n, R, box, ln, dot: [(R(INK, 12 - w, j, w * 2 + 2), j and R('8c7c94', 13 - w, j, w * 2), j and R('c8b0b4', 13 + w * .2, j, w * .8 - 1), 0 < j < 4 and R('ffe0b8', 13 + w * .3, j, w * .5), j and R('5c5478', 13 - w, j, 3)) for j, w in enumerate((4, 7, 9, 10, 11, 11, 12, 12, 12, 12, 12, 11, 10))])
GOOSE = ['''.KKKK.................
KwwwwK................
KwKwwK................
oowwwK................
ooKwwK................
..KwwK................
..KwwK................
..KwwK.KKKKKKKK.......
..KwwKKwwwwwwwwKK.....
..KwwwwwwwwwwwwwWKKKK.
..KwwwwwWWWWWwwwwwwWK.
..KWwwwwwwwwWWWwwwWK..
...KWwwwWWWWWWwwwWK...
....KKWWwwwwwwWWKK....
......KKKKKKKKKK......
........oo..oo........
........oo..oo........
.......ooo.ooo........'''.split('\n'), '''...........KK.........
.KKKK.....KwwK........
KwwwwK...KwwwK........
KwKwwK..KwwwwwK.......
oowwwK.KwwwwwwK.......
.KKwwKKwwwWwwwwK......
oooowKKwwwwWwwwK......
..KwwK.KwwwwWwwK......
..KwwKKKwwwwwwWWK.....
..KwwwwwwwwwwwwwWKKKK.
..KwwwwwWWWWWwwwwwwWK.
..KWwwwwwwwwWWWwwwWK..
...KWwwwWWWWWWwwwWK...
....KKWWwwwwwwWWKK....
......KKKKKKKKKK......
........oo..oo........
........oo...oo.......
.......ooo...ooo......'''.split('\n')]
for i in (0, 1): OUT[f'goose{i}'] = (pic(GOOSE[i], {'o': 'f08838'}), 11, 18)
def ramp(n, R, box, ln, dot): [(R(INK, x, 21 - x * .42, 1, 22), R('e0a068', x, 22 - x * .42, 1, 2), R('a86848', x, 24 - x * .42, 1, 30), x % 9 == 0 and R('6c3c3c', x, 24 - x * .42, 1, 30)) for x in range(44)]; R(INK, 43, 3, 1, 23)
thing('ramp', 44, 25, ramp); OUT['ramp'] = (OUT['ramp'][0], 0, 23)
def sign(n, R, box, ln, dot): box('a86848', 19, 10, 4, 34); R('e0a068', 21, 10, 2, 34); box('fff0d0', 1, 1, 40, 14); R('ffffff', 30, 1, 11, 14); R('c02c4c', 1, 13, 40, 2)
thing('sign', 43, 45, sign)
def chair(n, R, box, ln, dot):                                   # a stiff chair with knitting on it, for whoever watches a young couple
    for x in (6, 24): box('6c3c3c', x, 26, 3, 14)
    box('8c5040', 6, 2, 21, 20); R('c08058', 7, 3, 19, 2); box('7c3c78', 9, 6, 15, 13); R('b868a0', 18, 6, 6, 13); [dot(10 + i % 5 * 3, 8 + i // 5 * 4, 'f0c0d0') for i in range(15)]
    box('8c5040', 4, 23, 25, 4); R('c08058', 4, 23, 25, 1); box('7c3c78', 6, 20, 21, 3); R('b868a0', 17, 20, 10, 3)
    for j in range(-4, 5): h = round(math.sqrt(18 - j * j)); R(INK, 13 - h - 1, 16 + j, h * 2 + 3); R('3c84a8', 13 - h, 16 + j, h * 2 + 1); R('88d0d8', 14, 16 + j, h)
    ln('fff4e0', 13, 16, 24, 7); ln('fff4e0', 10, 17, 21, 10)
thing('chair', 33, 41, chair)
def clock(n, R, box, ln, dot):                                   # the factory clock on its post
    box('3c3450', 15, 24, 4, 17); R('8078a0', 17, 24, 2, 17); box('3c3450', 11, 39, 12, 2)
    for y in range(-13, 14):
        for x in range(-13, 14):
            d = math.hypot(x, y)
            if d < 13.4: dot(17 + x, 14 + y, INK if d > 12.3 else '8078a0' if d > 9.9 and x > 0 else '54486c' if d > 9.9 else INK if d > 9 else 'fff8e4' if x > -3 else 'e0d0d0')
    for a in range(12): dot(17 + 7.6 * math.sin(a * math.pi / 6), 14 - 7.6 * math.cos(a * math.pi / 6), 'a82c48' if a % 3 == 0 else '5c4058')
    ln(INK, 17, 14, 17, 8, 2); ln(INK, 17, 14, 21, 17, 2); dot(17, 14, 'e84858')
thing('clock', 34, 42, clock)
# the sea below the cliff, with the sun's road on it
n = scene(480, 90); R = n['R']; r = random.Random(8)
for y in range(90): R(('3c7ca8', '3c749c', '346890', '2c5880', '284c74')[min(4, y // 14)], 0, y, 480)
for _ in range(330): y = int(r.random() ** .8 * 88); w = r.randint(5, 14) + y // 6; R(r.choice(('5c9cc0', '78b8c8', '4c88b0')), r.randrange(480), y, w, 1 + (y > 50))
for _ in range(210): y = int(r.random() * 88); w = r.randint(6, 16) + y // 6; R(r.choice(('fff0b0', 'ffd880', 'ffb870')), 330 + r.gauss(0, 40 + y * .5) - w / 2, y, w, 1 + (y > 50))
R('a8dcd8', 0, 0, 480); OUT['sea'] = (n['im'], 0, 0)
# ---------- the end: a white cliff, the pier close up, lamps, and the great music hall, dark and lit
def edge(n, R, box, ln, dot):
    r = random.Random(3); w = 20
    for j in range(150): w += r.choice((-1, 0, 0, 0, 1)) - (j % 9 == 0); w = max(8, min(24, w)); R('e8d0c8', 0, j, w); R('fff4e0', w * .5, j, w * .5); R('b898a8', 0, j, w * .25); (j * 7 % 23) < 2 and R('b898a8', 2, j, w - 4); R(INK, w, j)
    for x in range(22): t = r.randint(2, 7); R('5c8450', x, 0, 1, t); R('88b050', x, 0, 1, 2)
thing('edge', 30, 150, edge); OUT['edge'] = (OUT['edge'][0], 0, 0)
n = scene(480, 100); R, ln, dot = n['R'], n['ln'], n['dot']; INK = n['INK']
for x in range(0, 480, 40): R(INK, x + 14, 10, 8, 90); R('5c3c64', x + 15, 10, 6, 90); R('a86878', x + 19, 10, 2, 90); ln('3c2850', x + 20, 16, x + 54, 66, 3); ln('3c2850', x + 16, 16, x - 18, 66, 3); ln('8c5474', x + 21, 16, x + 55, 66); ln('6c4468', x + 17, 16, x - 17, 66)
R(INK, 0, 0, 480, 12); R('f0b888', 0, 1, 480, 2); R('b87468', 0, 3, 480, 5); R('7c4c60', 0, 8, 480, 3); [R('7c4c60', x, 1, 1, 7) for x in range(0, 480, 9)]; OUT['deck'] = (n['im'], 0, 1)
n = scene(480, 24); R, dot = n['R'], n['dot']; [(R('3c2850', x, 6, 2, 18), R('c88078', x + 1, 6, 1, 18)) for x in range(0, 480, 8)]; R(INK, 0, 3, 480, 5); R('ffd8a8', 0, 4, 480, 1); R('c88078', 0, 5, 480, 2); OUT['rail'] = (n['im'], 0, 24)
for on in (0, 1): thing(f'lamp{on}', 25, 62, lambda n, R, box, ln, dot: (on and [R(('b06080', 'f09870')[d < 9], 12 + a, 10 + b) for a in range(-12, 13) for b in range(-10, 13) for d in (math.hypot(a, b),) if d < 12 and (a + b) % 2 == 0 and d > 5], box('3c2850', 11, 16, 3, 45), R('a86878', 13, 16, 1, 45), box('3c2850', 9, 58, 7, 3), box('fff4b0' if on else '5c6088', 8, 5, 9, 10), R('ffffff' if on else '8c90b0', 13, 6, 3, 8), box('3c2850', 9, 1, 7, 2)))
def hallbig(n, R, box, ln, dot, on=1):
    A, B, C, D = ('6c3c6c', 'b86078', 'f0a078', 'ffd8a0') if on else ('3c2c5c', '6c4470', '8c5c7c', 'b07c88'); y = 150; win = ('ffe890', 'fffce0') if on else ('3c4478', '5c6498')
    box(B, 6, 70, 178, 80); R(C, 128, 70, 56, 80); R(A, 6, 70, 14, 80); R(D, 180, 70, 4, 80); box('fff0c8' if on else 'a890a8', 2, 66, 186, 4)
    for i in range(9):
        x = 14 + i * 19
        if i in (4,): continue
        box(A, x, 88, 13, 34); R(win[0], x + 1, 92, 11, 30); R(win[1], x + 7, 92, 3, 30); [R(win[0], x + 6 - w, 88 + j, w * 2 + 1) for j, w in enumerate((2, 3, 4, 5))]; R(A, x + 6, 90, 1, 32); R(A, x + 1, 106, 11, 1); R(D, x - 1, 123, 15, 2)
    for x in range(8, 184, 11): R(D, x, 73, 5, 3); R(A, x, 76, 5, 1)
    box(D, 78, 80, 34, 70); box('2c1c3c', 83, 98, 24, 52); R('ffe890' if on else '3c3460', 85, 100, 20, 50); on and R('fffce0', 97, 100, 5, 50); R(A, 94, 100, 2, 50)
    box('a82c4c' if on else '5c2c50', 72, 78, 46, 14); [dot(74 + k * 4, 80 + q, 'ffe890' if on else '8c5c7c') for k in range(11) for q in (0, 10)]
    L = {'M': ('W...W', 'WW.WW', 'W.W.W', 'W...W', 'W...W'), 'U': ('W..W', 'W..W', 'W..W', 'W..W', '.WW.'), 'S': ('.WWW', 'W...', '.WW.', '...W', 'WWW.'), 'I': ('W', 'W', 'W', 'W', 'W'), 'C': ('.WW', 'W..', 'W..', 'W..', '.WW')}; X = 84
    for ch in 'MUSIC': [dot(X + a, 83 + b, 'fffce0' if on else 'a88098') for b, row in enumerate(L[ch]) for a, k in enumerate(row) if k == 'W']; X += len(L[ch][0]) + 2
    for cx, rr in ((95, 40), (20, 16), (170, 16)):
        for j in range(-rr, 1):
            h = round(math.sqrt(rr * rr - j * j)); R(INK, cx - h - 1, 65 + j, h * 2 + 3)
            if j > -rr: T = ('34547c', '4c7c98', '88c0b8', 'f8f0c0') if on else ('243058', '34486c', '4c6c88', '8c98a8'); R(T[1], cx - h, 65 + j, h * 2 + 1); R(T[0], cx - h, 65 + j, h * .45); R(T[2], cx + h * .2, 65 + j, h * .8); R(T[3], cx + h * .8, 65 + j, max(1, h * .2)); [dot(cx + a * h, 65 + j, '2c446c') for a in (-.75, -.4, 0, .4, .75)]
        for k in range(-rr + 6, 0, 9): h = round(math.sqrt(rr * rr - k * k)); [dot(cx - h + 1 + q, 65 + k, '2c446c') for q in range(0, h * 2, 1)]
        on and [R('fffce0', cx - round(math.sqrt(rr * rr - 9)) + q, 62, 2, 2) for q in range(2, rr * 2 - 2, 6)]
        R(INK, cx, 65 - rr - 13, 1, 13); [R('f05858' if q < 3 else 'c83c50', cx + 1, 52 - rr + q, 9 - abs(q - 2)) for q in range(6)]
thing('hall0', 190, 152, lambda *a: hallbig(*a, on=0)); thing('hall1', 190, 152, lambda *a: hallbig(*a, on=1))
n = scene(12, 10); [R0 for R0 in (n['R'](INK, 3, 1, 6, 6), n['R']('ffd860', 4, 2, 4, 5), n['R'](INK, 2, 7, 8, 2), n['R']('fff4c0', 6, 2, 1, 4))]; OUT['bell'] = (n['im'], 6, 5)
# ---------- pack: tallest first, in shelves
W = 1400; x = y = sh = 0; at = {}; sheet = Image.new('RGBA', (W, 2048))
for k in sorted(OUT, key=lambda k: -OUT[k][0].height):
    q, ax, ay = OUT[k]
    if x + q.width > W: x, y, sh = 0, y + sh + 1, 0
    sheet.paste(q, (x, y)); at[k] = [x, y, q.width, q.height, ax, ay]; x += q.width + 1; sh = max(sh, q.height)
sheet = sheet.crop((0, 0, W, y + sh)); sheet.save('assets/minigames/bikes.png', optimize=True); open('src/minigames/party/bikes-atlas.js', 'w', encoding='utf8').write('// Made by tools/pixel/bikes_game.py. AT name: [x, y, w, h, middle, ground row]. SEAT tilt: [saddle, rack, handlebar, pedals], measured from the road under the bike\nexport const AT = ' + json.dumps(at, separators=(',', ':')) + ';\nexport const SEAT = ' + json.dumps(ANCH, separators=(',', ':')) + ';\n')
# the title picture: the still without the hero and his bicycle's rider would look odd, so the couple's bike is left out too
t = SRC[:SRC.index('# the couple in front')] + SRC[SRC.index('# the aunt behind them'):]; t = t.replace('x = 312 + a - 12; R(', 'x = 312 + a - 12; 0 and R('); open(tmp + '/t.py', 'w', encoding='utf8').write(t); subprocess.run([sys.executable, tmp + '/t.py', tmp + '/no.png', tmp + '/t.png'], check=True); Image.open(tmp + '/t.png').resize((480, 270), 0).save('assets/minigames/bikes-title.png', optimize=True)
print(sheet.size, os.path.getsize('assets/minigames/bikes.png') // 1024, 'KB')
c = Image.new('RGB', (490, 400), (190, 140, 130)); X = 2; ims = lambda k: OUT[k][0]
for k in ('news', 'ball', 'bill', 'pail', 'suit', 'spin', 'hoop', 'film', 'book', 'chair', 'clock', 'stone', 'goose0', 'goose1', 'balloon', 'ramp', 'sign'): q = ims(k); c.paste(q, (X, 48 - q.height), q); X += q.width + 2
X = 2
for k in ('red-18_0', 'red6_1', 'red30_2', 'green0_0', 'girl0', 'girl1', 'aunt0', 'aunt2', 'aunt4', 'brolly', 'lamp0', 'lamp1', 'edge'): q = ims(k); c.paste(q, (X, 52), q); X += q.width - 8
q = ims('town').resize((490, 85), 0); c.paste(q, (0, 122), q); q = ims('town').crop((780, 60, 1270, 190)); c.paste(q, (0, 205), q)
for k, X in (('hall0', 0), ('hall1', 195)): c.paste(ims(k), (X, 248), ims(k))
c.resize((1470, 1200), 0).save(sys.argv[1])
