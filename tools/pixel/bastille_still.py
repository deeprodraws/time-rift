# The still of Storm the Bastille (chapter 17): Paris, July 14, 1789. python tools/pixel/bastille_still.py OUT.png [SCALE]
# Flat brushes and letters only. One light: a low sun behind the smoke at the left. The fortress is dark, with one warm edge on every round tower.
import math, random, sys
from PIL import Image
W, H = 480, 270; hx = lambda h: h if isinstance(h, tuple) else tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)); INK = hx('0d0a12')
im = Image.new('RGB', (W, H)); px = im.load(); SX, SY, SR = 158, 128, 42; GY = 208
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
def mix(x, y, c, a):
    x, y = round(x), round(y)
    if 0 <= x < W and 0 <= y < H: p = px[x, y]; c = hx(c); px[x, y] = tuple(int(p[i] + (c[i] - p[i]) * a) for i in range(3))
# ---------- sky
SKY = ['1c1a2a', '282336', '3a2c3e', '553642', '7a4440', 'a2583e', 'c67440']
for y in range(GY + 2):
    for x in range(W):
        k = 6.8 - math.hypot((x - SX) * .55, (y - SY) * 1.05) / 25; i = int(max(0, min(6, k))); 
        if 0 < k < 6 and k - int(k) > .84 and (x + y) % 2: i = min(6, i + 1)
        dot(x, y, SKY[i])
for y in range(-SR, SR + 1):
    for x in range(-SR, SR + 1):
        if math.hypot(x, y) <= SR + .3: dot(SX + x, SY + y, 'f6cc80' if y < -8 else 'efb060' if y < 14 else 'dc8c48')
def smoke(pts, C, seed):                                          # one mass of smoke: a lit rim on the sun's side, flat body, darker belly
    r = random.Random(seed); M = set()
    for a, b, q in pts:
        for y in range(int(b - q), int(b + q) + 1):
            for x in range(int(a - q * 1.5), int(a + q * 1.5) + 1):
                if ((x - a) / 1.45) ** 2 + (y - b) ** 2 <= q * q: M.add((x, y))
    for x, y in M:
        s = 1 if x < SX else -1; e = (x, y - 1) not in M; f = (x, y - 4) not in M; low = (x, y + 4) not in M
        dot(x, y, C[3] if e and (x * 5 + y) % 7 else C[2] if f else C[0] if low else C[1])
# long flat evening clouds: thin bars laid over each other, ends that fray, and the low sun lights them from underneath
def streak(x, y, w, n, C, seed):
    r = random.Random(seed); rows = []
    for j in range(n): u = (j + .5) / n; k = (1 - abs(u - .55) * 1.5) * w; a = x + (w - k) * r.uniform(.25, .75); rows.append((a, k))
    for j, (a, k) in enumerate(rows):
        yy = y + j * 2; c = C[0] if j < n * .3 else C[1] if j < n * .75 else C[2]
        R(c, a, yy, k, 2); R(c, a - r.randint(4, 12), yy + 1, k * .3); R(c, a + k * .8, yy, k * .2 + r.randint(4, 14))
        for _ in range(3): b = a + r.random() * k * .8; R(C[1] if j < n * .3 else C[2], b, yy + 1, r.randint(6, 20))
    a, k = rows[-1]; near = max(0, 1 - abs(a + k / 2 - SX) / 260); [R(C[3], a + k * f, y + n * 2, k * g * (.4 + .6 * near)) for f, g in ((r.uniform(0, .1), .3), (r.uniform(.4, .5), .16), (r.uniform(.68, .8), .1))]
for q in ((-30, 30, 150, 5, 'A', 3), (70, 46, 190, 6, 'A', 4), (286, 26, 130, 4, 'A', 5), (-24, 74, 118, 5, 'B', 6), (112, 72, 120, 3, 'B', 7), (24, 100, 92, 3, 'B', 8), (400, 44, 110, 3, 'A', 9)):
    streak(*q[:4], {'A': ('322638', '45303f', '633f44', 'a4604a'), 'B': ('5a363f', '744440', '96543e', 'e09a58')}[q[4]], q[5])
# ---------- the old city, two hazy rows of steep roofs
def houses(x0, x1, base, hi, C, seed, win):
    r = random.Random(seed); x = x0
    while x < x1:
        w = r.randint(17, 28); h = r.randint(*hi); p = r.randint(12, 19); y = base - h; R(C[1], x, y, w, h + 4)
        for j in range(p): q = j / p; a = x - 1 + (1 - q) * w * .42; b = x + w + 1 - (1 - q) * w * .42; R(C[0], a, y - p + j, b - a); s = b - 1 if x < SX - 20 else a; dot(s, y - p + j, C[2]); (x < SX - 20 and dot(b - 2, y - p + j, C[2] if j % 3 else C[0]))
        cx = x + r.randint(4, w - 8); R(C[0], cx, y - p - 2, 4, 12); R(C[2], cx + (3 if x < SX - 20 else 0), y - p - 2, 1, 8); R(C[2], x + (w - 1 if x < SX - 20 else 0), y, 1, h)
        for wy in range(int(y + 5), int(base - 8), 12):
            for wx in range(x + 3, x + w - 5, 7): lit = win and r.random() < .3; R(C[0], wx, wy, 4, 6); lit and (R('d8924a', wx, wy, 4, 6), R(C[0], wx + 2, wy, 1, 6), R(C[0], wx, wy + 3, 4))
        x += w
houses(-6, 262, GY, (32, 48), ('6e4246', '7c4a48', 'c8784a'), 4, False)
houses(-10, 128, GY, (52, 74), ('2c2230', '3a2a36', '8a4e40'), 9, True)
# ---------- the fortress: eight round towers in a row, as high as the walls between them
ST = ('17141f', '211c2a', '2d2634', '3b3040', '553c42', 'a8653f')
def stones(x, y, w, h, shade, seed):
    r = random.Random(seed)
    for j in range(int(h)):
        for i in range(int(w)): dot(x + i, y + j, ST[shade(i / w)])
    for row in range(int(h // 6) + 1):                            # courses: broken lines, some single stones
        yy = y + row * 6
        for i in range(int(w)): (i * 7 + row * 5) % 11 < 7 and yy < y + h and dot(x + i, yy, ST[max(0, shade(i / w) - 1)])
        for _ in range(int(w // 9)): i = r.randrange(int(w) - 4); s = shade(i / w); yy + 5 < y + h and R(ST[min(4, s + 1)] if r.random() < .5 else ST[max(0, s - 1)], x + i, yy + 1, r.randint(3, 5), r.randint(3, 4))
def top(x, y, w, shade):                                          # a ledge on small brackets, then the notched wall the guards stand behind
    for i in range(0, int(w), 5): R(INK, x + i, y + 7, 3, 5); R(ST[max(1, shade(i / w))], x + i, y + 6, 3, 4)
    R(INK, x - 3, y - 1, w + 6, 8)
    for i in range(int(w) + 4): R(ST[min(5, shade(i / (w + 4)) + (1 if shade(i / (w + 4)) < 4 else 0))], x - 2 + i, y, 1, 6); dot(x - 2 + i, y + 5, ST[max(0, shade(i / (w + 4)) - 1)])
    for i in range(-2, int(w), 9): R(INK, x + i - 1, y - 7, 7, 8); R(ST[min(4, shade(max(0, i) / w) + 1)], x + i, y - 6, 5, 7); R(ST[5] if i < w * .3 else ST[4], x + i, y - 6, 1, 6); R(ST[4], x + i, y - 6, 5)
def tower(x, y, w, seed):
    sh = lambda u: 5 if u < .045 else 4 if u < .16 else 3 if u < .34 else 2 if u < .62 else 1 if u < .86 else 0
    R(INK, x - 1, y, w + 2, GY + 6 - y); stones(x, y + 6, w, GY - y, sh, seed); top(x, y, w, sh)
    for j, yy in enumerate(range(y + 34, GY - 26, 38)): a = x + w * (.42 if j % 2 else .56); R(INK, a, yy, 3, 11); R(ST[4], a - 1, yy, 1, 11)
    for j in range(8): R(ST[max(1, sh(.3) - 1)], x - j // 2, GY - 8 + j + 4, w + j // 2 * 2); dot(x - j // 2, GY - 4 + j, ST[5])
def wall(x, y, w, seed): stones(x, y + 6, w, GY - y, lambda u: 1 if u > .12 else 0, seed); top(x, y, w, lambda u: 1)
FX = 244; TOP = 62
wall(FX + 30, TOP + 4, 220, 3); tower(FX, TOP, 42, 5); tower(FX + 66, TOP, 42, 6); tower(FX + 154, TOP, 44, 7); tower(FX + 214, TOP, 46, 8)
# the gate between the middle towers, its bridge pulled up on two chains
GX, GW = FX + 113, 36
for j in range(74):
    k = min(1, math.sqrt(max(0, 1 - ((18 - j) / 18) ** 2))) if j < 18 else 1; R(ST[4], GX + GW / 2 - GW / 2 * k - 3, GY - 74 + j, GW * k + 6); R(INK, GX + GW / 2 - GW / 2 * k, GY - 74 + j, GW * k)
for i in range(5): R('3c2a26', GX + 2 + i * 6.6, GY - 52, 5.6, 52); R('5a3c2e', GX + 2 + i * 6.6, GY - 52, 1, 52); [dot(GX + 4 + i * 6.6, GY - y, '1e1618') for y in range(4, 50, 7)]
for y in (46, 26, 8): R('241c22', GX + 1, GY - y, GW - 3, 4); R('6a5450', GX + 1, GY - y, GW - 3); [dot(GX + 4 + i * 6.6, GY - y + 2, '8a7468') for i in range(5)]
for a, b in ((GX + 4, GX - 1), (GX + GW - 5, GX + GW)): [R('8a7468' if k % 3 else '4a4048', a + (b - a) * k / 24, GY - 50 - k, 1 + (k % 3 == 1), 1) for k in range(25)]
# ---------- the guards on top, and the first shots
def guard(x, y):
    B = ['.KKKK..', 'KkkkkK.', '.KssK..', '.KsSK..', 'KBwwBK.', 'KBwBBK.', 'KBBBBK.', '.KKKK..']; C = dict(K=INK, k='241c2c', s='b8805c', S='8c5c48', B='34405c', w='b8a894')
    for j, q in enumerate(B): [dot(x - 3 + i, y - 8 + j, C[k]) for i, k in enumerate(q) if k != '.']
    ln(INK, x - 2, y - 4, x - 13, y, 2); ln('8a7060', x - 2, y - 4, x - 13, y)
def shot(x, y): R('ffe8a8', x - 4, y - 1, 4, 3); R('fffbe0', x - 2, y, 2); [dot(x + a, y + b, 'f0a850') for a, b in ((-7, 1), (-5, -3), (-5, 4), (-9, 2))]; smoke([(x - 9, y - 4, 3), (x - 15, y - 7, 5), (x - 24, y - 10, 4), (x - 31, y - 14, 3)], ('5c4a50', '6e565a', '84685f', 'c89870'), 3)
for x, f in ((FX + 13, 1), (FX + 78, 0), (FX + 96, 1), (FX + 172, 1), (FX + 232, 0)): guard(x, TOP - 5); f and shot(x - 14, TOP - 5)
# ---------- the square: worn cobbles in rows that get bigger towards you
for y in range(GY, H):
    d = y - GY; [dot(x, y, ('4a3438', '40303a', '362936', '2c2430', '241e2a')[min(4, d // 13)]) for x in range(W)]
y, row, r = GY + 1, 0, random.Random(5)
while y < H:
    h = 2 + (y - GY) // 13; w = 7 + (y - GY) // 4; x = -(row % 2) * w / 2 - r.randint(0, 3)
    while x < W:
        lit = abs(x - SX) < 90 + (y - GY) * .9; q = r.random(); R(('6a4840', '543c40')[q < .5] if lit else ('453640', '382e3a')[q < .5], x + 1, y, w - 2 - (q < .3)); lit and q > .62 and R('b06c48', x + 2, y, w * .45); R('1e1822', x, y + h - 1, w - 1); x += w
    y += h + 1; row += 1
R('1a141e', FX - 6, GY + 1, 260, 5); [dot(x, GY + 6, '1a141e') for x in range(FX - 6, W, 2)]
# ---------- people. The hero's build: a big head, real eyes, short legs
HERO = Image.open('assets/people/hero_knight_8.png').convert('RGBA').crop((0, 0, 32, 32))
def put(src, x0, y0, tint=(.72, .62, .66), rim='f0a860'):          # daylight figure, back to the light: the sun is behind them at the left
    s = src.load(); w, h = src.size; g = lambda x, y: 0 <= x < w and 0 <= y < h and s[x, y][3] > 99
    for y in range(h):
        for x in range(w):
            if not g(x, y): continue
            c = s[x, y][:3]; dark = sum(c) < 100; edge = not dark and (not g(x - 1, y) or sum(s[x - 1, y][:3]) < 100 and not g(x - 2, y))
            dot(x0 + x, y0 + y, INK if dark else tuple(int(c[i] * tint[i] * .4 + hx(rim)[i] * .6) for i in range(3)) if edge else tuple(int(c[i] * tint[i]) for i in range(3)))
HEAD = {'cap': ['....KKKKK...........', '..KKrrrrrK..........', '.KrrrrrrrrK.........', '.KrRrrrrrrK.........', '.KRRRRRRRRK.........', '.KhhbbbKKbK.........'],
 'hat': ['...KKKKKK...........', '..KkkkkkkK..........', 'KKKkkkkkkKKKK.......', 'KkkkkkkkkkkkK.......', '.KKKKKKKKKKK........', '.KhhbbbKKbK.........'],
 'bonnet': ['...KKKKK............', '.KKwwwwwKK..........', 'KwwwwwwwwwK.........', 'KwwwwwwccwK.........', 'KwcwbbbbbbK.........', 'KwchbbbKKbK.........'],
 'hair': ['....KKKKK...........', '..KKhhhhhK..........', '.KhhhhHHhhK.........', '.KhhhhhhhhK.........', '.KhhbbbbbbK.........', '.KhhbbbKKbK.........']}
FACE = ['.KBbbbbwebK.........', '.KKbbbbwebbK........', '..KbbbbbbbbK........', '..KBbbbbmmK.........', '...KBBbbbK..........', '....KBBBKK..........']
PUSH = ['...KccKKwcK.........', '..KccccwwwwKKKKK....', '..KcwwwwwwwwwwwbbK..', '..KcwwwcccccccwbbK..', '..KccwwwwwKKKKKKK...', '...KccwwwwK.........', '...KrrrrrrK.........']
RAISE = ['...KccKKwcK..KKK....', '..KccccwwwwKKbbK....', '..KcwwwwwwwwwwKK....', '..KcwwwcccccKK......', '..KccwwwwwKK........', '...KccwwwwK.........', '...KrrrrrrK.........']
LEGS = ['...KtttttTTK........', '...KttttTTTK........', '..KttKK.KTTK........', '..KttK...KTTK.......', '.KBbK....KBbbK......', '.KKKK....KKKKK......']; SKIRT = ['..KttttttTTK........', '..KttttttTTTK.......', '.KtttttttTTTK.......', '.KtttttttTTTK.......', '.KKtttttttTKK.......', '...KBBKKBBK.........']
def person(x, foot, head, arm=PUSH, legs=LEGS, **c):
    P = dict(K='0d0a12', h='4a3024', H='6a4834', b='d8a078', B='a06c54', w='d8ccb8', c='9c9088', e='1a1018', m='8c4038', r='a83430', R='74242c', k='342a38', t='50607c', T='6c7c98'); P.update(c); rows = HEAD[head] + FACE + arm + legs
    i_ = Image.new('RGBA', (20, len(rows))); [i_.putpixel((a, b), (*hx(P[k]), 255)) for b, q in enumerate(rows) for a, k in enumerate(q[:20]) if k != '.']; put(i_, x, foot - len(rows)); return foot - len(rows)
def pike(x, y, l=44): ln(INK, x - 1, y + 8, x + 5, y - l, 3); ln('8a5c3c', x, y + 8, x + 6, y - l); R(INK, x + 4, y - l - 9, 5, 11); R('c8c0bc', x + 5, y - l - 8, 2, 8); R('f0c890', x + 5, y - l - 8, 1, 8)
def torch(x, y): ln(INK, x - 1, y + 9, x + 2, y - 10, 3); ln('6a4630', x, y + 9, x + 3, y - 10); [R(c, x + 3 - q, y - 13 - t, q * 2 + 1, h) for c, q, t, h in (('d86c2c', 3, 3, 6), ('f0a040', 2, 5, 7), ('fff0b0', 1, 3, 4))]; dot(x + 4, y - 20, 'f0a040'); dot(x + 1, y - 23, 'd86c2c')
def shadow(x, y, w): [mix(x + i, y + j, '0d0a12', .55) for j in range(4) for i in range(int(w)) if j < 3 or i % 2]
# the back row, further off and hazier
for x, f, hd, arm, legs, c in ((6, 226, 'hat', RAISE, LEGS, dict(w='7c6c5c', c='54483c')), (40, 224, 'bonnet', RAISE, SKIRT, dict(t='6c4c50', T='84605c')), (74, 226, 'cap', RAISE, LEGS, dict(w='6c7480', c='4c5460')), (108, 224, 'hair', RAISE, LEGS, dict(w='8c6c4c', c='644c38'))):
    shadow(x, f - 1, 16); y = person(x, f, hd, arm, legs, **c); (torch if x in (40, 108) else pike)(x + 14, y + 13)
# the cart of straw they push in front of them, against the shots
CX, CY = 158, 246
shadow(CX - 6, CY, 92)
def heap(i): return 40 - 10 * abs((i - 42) / 42) ** 3 * 1.8 + 2 * math.sin(i / 6)
for i in range(84): h = heap(i); R('6a4c30', CX + i, CY - 18 - h, 1, h)
r = random.Random(3)
for n in range(520):                                              # straw: long bent stalks laid from the dark bottom to the lit top
    i = r.uniform(-1, 84); h = heap(i); v = (n / 520) ** .8; y = CY - 20 - v * h; L = r.randint(7, 15); a = r.uniform(-.35, .35) + (i - 42) / 42 * .5; lit = v + (42 - i) / 160 + r.uniform(-.2, .2)
    c = '4c3626' if lit < .22 else '7c5a36' if lit < .5 else 'a47c44' if lit < .8 else 'd0a058' if lit < 1.02 else 'f0c878'; [dot(CX + i + math.cos(a) * (q - L / 2), y + math.sin(a) * (q - L / 2) + (q - L / 2) ** 2 * .02, c) for q in range(L)]
for n in range(46): i = r.uniform(2, 82); a = -1.57 + r.uniform(-1, 1); ln('d0a058' if i < 50 else 'a47c44', CX + i, CY - 17 - heap(i), CX + i + math.cos(a) * r.randint(3, 7), CY - 17 - heap(i) + math.sin(a) * r.randint(2, 6))
for n in range(16): x = CX + r.uniform(-20, 90); ln('a47c44', x, CY + r.uniform(1, 6), x + r.randint(3, 7), CY + r.uniform(1, 6))
for x in (CX + 10, CX + 40, CX + 70): R(INK, x - 1, CY - 40, 5, 28); R('4c3428', x, CY - 40, 3, 28); R('c07c48', x, CY - 40, 1, 28)
box('4c3428', CX - 6, CY - 20, 96, 7); R('c07c48', CX - 6, CY - 20, 96); R('342420', CX - 6, CY - 15, 96, 2); box('5c3e2e', CX - 2, CY - 32, 88, 4); R('c07c48', CX - 2, CY - 32, 88)
for wx in (CX + 16, CX + 68):
    for a in range(0, 628, 2): u = a / 100; [dot(wx + math.cos(u) * q, CY - 12 + math.sin(u) * q, INK if q in (11, 15) else '5c3e2e' if math.cos(u) + math.sin(u) > -.6 else 'c07c48') for q in (11, 12, 13, 14, 15)]
    for k in range(8): u = k * .785 + .3; ln('5c3e2e', wx, CY - 12, wx + math.cos(u) * 10, CY - 12 + math.sin(u) * 10)
    R(INK, wx - 3, CY - 15, 7, 7); R('8a5c3c', wx - 2, CY - 14, 5, 5); R('c07c48', wx - 2, CY - 14, 5)
for x, y in ((CX + 78, CY - 42), (CX + 62, CY - 54), (CX + 82, CY - 26)): ln('241a20', x, y, x + 7, y - 3); R('a89c98', x - 1, y, 2, 2)       # musket balls stuck in the straw
ln(INK, CX - 92, 242, CX - 4, 235, 5); ln('5c3e2e', CX - 91, 243, CX - 4, 236, 3); ln('c07c48', CX - 91, 243, CX - 4, 236)
# the front row: the hero pushes with the others
for x, f, hd, legs, c in ((CX - 90, 254, 'cap', LEGS, dict(w='b89c74', c='846c50', t='4c4456', T='665c70')), (CX - 64, 254, 'bonnet', SKIRT, dict(w='58708c', c='3c4c64', t='8c4c44', T='a8645a', r='d8ccb8')), (CX - 17, 254, 'hat', LEGS, dict(w='6c4c3c', c='48342c', r='c8b8a4'))): shadow(x, f - 1, 18); person(x, f, hd, PUSH, legs, **c)
shadow(CX - 40, 253, 24); put(HERO, CX - 45, 224)
# splinters and dust where the shots land
for x, y in ((258, 236), (276, 249), (232, 230)): [R('c89870' if k % 2 else '8a6858', x + math.cos(k * .7 + 3.3) * (3 + k), y - abs(math.sin(k * .7 + .4)) * (4 + k), 2, 1) for k in range(6)]; R('1a141e', x - 3, y + 1, 7, 2)
k = int(sys.argv[2]) if len(sys.argv) > 2 else 3; im.resize((W * k, H * k), 0).save(sys.argv[1])
