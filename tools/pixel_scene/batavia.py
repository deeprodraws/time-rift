# Batavia, painted pixel by pixel at the game's own size (480 x 270). No 3D, no filter, no blur: every colour is picked, every edge is hard.
#   python batavia.py OUT.png
import sys, math, random; from PIL import Image, ImageDraw
W, H = 480, 270; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); R = random.Random(7); WL = 197      # WL: where the water meets the quay
def px(x, y, c):
    if 0 <= x < W and 0 <= y < H: d.point((int(x), int(y)), c)
def rc(x, y, w, h, c): d.rectangle((x, y, x + w - 1, y + h - 1), c) if w > 0 and h > 0 else None
def ln(pts, c, w=1): d.line([tuple(map(int, p)) for p in pts], c, w)
INK = '#231a34'; SKY = ['#2f86b4', '#4fa3c4', '#7cc0d0', '#aed9d8', '#dcecd6', '#f8f0cc']; CLD = ['#8fb0cc', '#c0d4de', '#eaf0ea', '#fffdf0']
CRM = ['#8a7a86', '#c8b8a8', '#efe2c4', '#fffbe8']; GRN = ['#143c40', '#1f5c50', '#348468', '#62b080']; WOOD = ['#2c1c2c', '#4c2c30', '#7a4a38', '#a87048', '#d09c64']; GLS = ['#1c2a48', '#2c4870', '#4c7ca0', '#b8e4e8']
BR = dict(red=['#5a2438', '#8a3840', '#b4504a', '#d0705a', '#ec9a78'], ochre=['#7a4440', '#b06c44', '#d8984c', '#ecb864', '#fcdc90'], cream=['#8c7484', '#c0a89c', '#e4d0ac', '#f4e6c4', '#fffae0'], rose=['#5c3048', '#944c54', '#c06c60', '#dc9074', '#f4b898'], blue=['#3c4c70', '#5c7894', '#86a4b0', '#acc8c8', '#d8ece0'])

# ---- sky: flat bands with stepped edges, then clouds built from hard discs in four tones
for i, (y0, c) in enumerate(zip((0, 26, 54, 84, 112, 134), SKY)):
    rc(0, y0, W, H, c)
    if i:
        x = -5
        while x < W: L = R.randrange(14, 46); g = R.randrange(1, 4); rc(x, y0 - g, L, g, c); x += L + R.randrange(8, 40)
def cloud(cx, base, s, seed):
    r = random.Random(seed); n = int(6 * s) + 4; P = []
    for i in range(n): u = (i + .5) / n * 2 - 1; q = (1 - abs(u) ** 1.6); P.append((cx + u * 34 * s + r.uniform(-3, 3), base - q * 17 * s * r.uniform(.5, 1), (4 + 9 * q) * s * r.uniform(.8, 1.1)))
    for k, (c, dx, dy, m) in enumerate(((CLD[0], 0, 0, 1), (CLD[1], -1, -2, .95), (CLD[2], -2, -3.5, .82), (CLD[3], -3, -5, .56))):
        for x, y, q in P:
            q *= m
            for yy in range(int(y - q), int(y + q) + 1):
                if yy > base - (0, 2, 4, 7)[k]: break
                h = math.sqrt(max(0, q * q - (yy - y) ** 2)); a, b = round(x + dx * s - h), round(x + dx * s + h); rc(a, yy + int(dy * s), b - a, 1, c)
    for i in range(int(7 * s)): L = r.randrange(5, 15); rc(int(cx + r.uniform(-1, 1) * 38 * s), base - 1 + r.randrange(0, 5), L, 1, CLD[r.randrange(1, 3)])
cloud(214, 58, 1.15, 3); cloud(318, 40, .8, 8); cloud(76, 30, .9, 5); cloud(428, 28, 1.1, 12); cloud(262, 104, .42, 14); cloud(158, 96, .5, 21)

# ---- the volcano: a slope of hard ridges, lit from the left
V = ['#5c86a4', '#6f9ab0', '#8cb4be', '#aed0cc']; top = 84; L_ = lambda y: 268 - ((y - top) / 66) ** 1.35 * 76 - 7; R_ = lambda y: 268 + ((y - top) / 66) ** 1.3 * 84 + 7
for y in range(top, 152):
    a, b = int(L_(y)), int(R_(y)); rc(a, y, b - a, 1, V[1]); m = 268 + int(4 * math.sin(y * .35)) + (y - top) // 7; rc(m, y, b - m, 1, V[0]); rc(a, y, max(2, (m - a) // 3), 1, V[2])
for i in range(15):      # gullies run down from the crater, and split
    u = -1 + 2 * (i + .5) / 15; x, y = 268 + u * 6, top + 3 + R.randrange(8); c = V[2] if u < 0 else V[1]
    while y < 150:
        sp = (L_(y) + 7 - 268 if u < 0 else R_(y) - 7 - 268) * abs(u); tx = 268 + sp
        x = tx + math.sin(y * .5 + i * 2); rc(int(x), y, 1 + (y > 112) + (y > 134), 1, V[3] if u < -.55 and y < 118 else c if (y // 5 + i) % 4 else V[1]); y += 1
rc(262, top - 1, 13, 2, V[0]); rc(262, top - 2, 3, 1, V[2]); rc(272, top - 2, 2, 1, V[1])
for i, (x, y) in enumerate(((270, 78), (275, 73), (282, 70), (291, 68))): rc(x, y, 6 + i * 3, 3, CLD[1]); rc(x + 1, y - 1, 4 + i * 3, 1, CLD[2]); rc(x + 2, y + 3, 4 + i * 2, 1, CLD[0])
HB = ['#3c7474', '#4c8c80', '#6aa890']
for x in range(150, 350): h = int(5 + 3 * math.sin(x * .09) + 2 * math.sin(x * .31) + (x * 7919 % 3)); rc(x, 151 - h, 1, h, HB[0]); rc(x, 151 - h, 1, 2, HB[2] if x % 5 < 2 else HB[1])

# ---- the harbor: bands of water, with dashes that get longer toward us
SEA = ['#1d5a78', '#2a7890', '#3f9aa4', '#6cbcb4', '#b4e0cc', '#f8f8dc']
for y in range(151, H): rc(0, y, W, 1, SEA[3] if y < 155 else SEA[2] if y < 168 else SEA[1])
for _ in range(210): y = 152 + int(46 * R.random() ** 1.3); L = 2 + (y - 150) // 4 + R.randrange(3); rc(R.randrange(140, 350), y, L, 1, SEA[R.choice((1, 3, 3, 4) if y < 172 else (0, 2, 2, 3))])
for y in range(152, 176): w = max(1, int(11 - abs(y - 160) * .5)); [rc(243 + R.randrange(-w, w), y, R.randrange(2, 6), 1, SEA[R.choice((4, 5))]) for _ in range(2)]

# ---- a Dutch ship at anchor, sails furled
def ship(x, y, s, f=1):
    X = lambda a: int(x + f * a * s); Y = lambda b: int(y - b * s); P = lambda *q: [(X(a), Y(b)) for a, b in q]
    d.polygon(P((-30, 13), (-33, 22), (-20, 21), (-18, 13), (14, 11), (17, 16), (30, 18), (27, 9), (22, 0), (-24, 0), (-29, 6)), WOOD[1]); d.polygon(P((-30, 11), (27, 9), (26, 6), (-29, 7)), '#d8a048'); ln(P((-29, 9), (27, 7)), WOOD[3]); d.polygon(P((-26, 3), (24, 3), (22, 0), (-24, 0)), WOOD[0]); ln(P((-32, 22), (-20, 21), (-18, 14), (14, 12), (17, 17), (30, 18)), WOOD[4])
    for a in range(-22, 24, 7): rc(X(a), Y(8.5), max(2, int(2 * s)), max(2, int(2 * s)), INK)
    for a in (-29, -26, -23): rc(X(a), Y(18), 2, 2, '#ffd878')
    ln(P((28, 17), (44, 27)), WOOD[2])
    for a, h in ((-19, 46), (0, 62), (17, 54)):
        ln(P((a, 12), (a, h)), WOOD[1], 2 if s > .9 else 1); [ln(P((a, h * .82), (a + q, 14)), '#5a4a5c') for q in (-7, -4, 4, 7)]
        for j, (q, w) in enumerate(((.52, 13), (.76, 9))): yy = Y(h * q); a0, a1 = sorted((X(a - w), X(a + w))); rc(a0, yy, a1 - a0, 1, WOOD[1]); [rc(k, yy + 1, 3, 2 + (k // 3) % 2, CRM[2]) for k in range(a0 + 1, a1 - 3, 4)]; [rc(k, yy + 3, 2, 1, CRM[1]) for k in range(a0 + 1, a1 - 3, 4)]
    for i, c in enumerate(('#c83840', '#fff8e4', '#30509c')): rc(min(X(0), X(-11)), Y(64) + i * 2 + 1, abs(X(11) - X(0)), 2, c)
    rx = [(R.randrange(-30, 28), k) for k in range(1, 12)]; [rc(X(a) - 4, int(y) + k, R.randrange(6, 16), 1, WOOD[1] if k < 5 else SEA[0]) for a, k in rx for _ in range(2)]
ship(213, 163, .72, -1); ship(292, 171, 1.02, 1)

# ---- a gabled house, front on: sun from the upper left
def window(x, y, w=9, h=15, br=None, shut=True, seed=0):
    rc(x - 1, y - 3, w + 2, 2, br[3]); [px(k, y - 3, br[1]) or px(k, y - 2, br[1]) for k in range(x + 1, x + w, 3)]      # a row of bricks on end over the window
    rc(x - 1, y - 1, w + 2, h + 2, CRM[2]); rc(x + w, y, 1, h + 1, CRM[1]); rc(x, y, w, h, GLS[1]); rc(x, y, w, 2, GLS[0]); rc(x, y, 1, h, GLS[0])
    k = 3 + seed % 3; [px(x + w - 2 - i, y + k + i, GLS[3]) or px(x + w - 1 - i, y + k + 1 + i, GLS[2]) for i in range(3)]; rc(x + 2, y + h - 4, 2, 2, GLS[2])
    rc(x + w // 2, y, 1, h, CRM[3]); rc(x, y + h // 3, w, 1, CRM[3]); rc(x, y + 2 * h // 3, w, 1, CRM[2]); rc(x - 2, y + h + 1, w + 4, 2, CRM[3]); rc(x - 2, y + h + 2, w + 4, 1, CRM[1]); rc(x - 1, y + h + 3, w + 3, 1, br[0])
    if shut:
        for sx in (x - 6, x + w + 2): rc(sx, y - 1, 4, h + 2, GRN[1]); rc(sx, y - 1, 1, h + 2, GRN[3]); [rc(sx + 1, j, 3, 1, GRN[2]) for j in range(y, y + h, 3)]; rc(sx + 3, y - 1, 1, h + 2, GRN[0]); px(sx + 1, y + h // 2, WOOD[4])
def house(x, w, h, col, kind, floors, seed, base=WL - 7):
    r = random.Random(seed); b = BR[col]; top = base - h; c = x + w // 2
    if kind == 0: G = [(0, 0), (0, 8), (.17, 8), (.17, 17), (.34, 17), (.34, 26), (.5, 26)]                                         # steps
    elif kind == 1: G = [(0, 0), (.05, 3), (.10, 9), (.17, 13), (.24, 14), (.27, 19), (.31, 25), (.38, 29), (.5, 31)]                # a bell
    else: G = [(0, 0), (.02, 5), (.22, 6), (.24, 21), (.27, 24), (.42, 25), (.5, 30)]                                                  # a neck
    hw = w / 2; T = [(x + int(a * w), top - z) for a, z in G] + [(x + w - 1 - int(a * w), top - z) for a, z in G[::-1]]
    d.polygon([(x + 2, top + 2), (c + 3, top - 23), (x + w + 5, top + 2)], '#7a3444'); d.polygon(T + [(x + w - 1, base), (x, base)], b[2])
    inside = lambda X, Y: 0 <= X < W and 0 <= Y < H and im.getpixel((X, Y)) == tuple(int(b[2][i:i + 2], 16) for i in (1, 3, 5))
    q_ = {}
    for y in range(top - 28, base):      # bricks: only some are picked out, in little runs, thicker toward the shaded side
        if y % 3 == 0: continue
        for X in range(x + (y // 3 % 2) * 3, x + w, 6):
            u = (X - x) / w; q = r.random() if y % 3 == 1 else q_.get(X, .5)
            if y % 3 == 1: q_[X] = q
            cc = b[1] if q < .10 + .34 * max(0, u - .55) else b[3] if q > .90 - .16 * max(0, .4 - u) else None
            if cc: [px(X + k, y, cc) for k in range(5) if inside(X + k, y)]
    for y in range(top, base): rc(x + w - 4 - (y // 3 % 2) * 2, y, 4 + (y // 3 % 2) * 2, 1, b[1]); rc(x + w - 1, y, 1, 1, b[0]); px(x, y, b[4])
    if kind == 0:      # white caps on every step, with a line of shadow under them
        for (x0, y0), (x1, y1) in zip(T, T[1:]):
            if y0 == y1 and x1 > x0: rc(x0 - 1, y0 - 2, x1 - x0 + 3, 2, CRM[3]); rc(x0 - 1, y0, x1 - x0 + 3, 1, CRM[1]); rc(x0, y0 + 1, x1 - x0 + 1, 1, b[0])
            if x0 == x1: ln([(x0, y0), (x1, y1)], CRM[2] if x0 < c else b[0])
    else:
        ln(T, b[0], 1); ln([(a, y + 3) for a, y in T], b[0]); ln([(a, y + 1) for a, y in T], CRM[2], 2); ln([(a, y - 1) for a, y in T], CRM[3], 2)
        [d.ellipse((q - 3, top - 4, q + 3, top + 2), CRM[2], CRM[1]) or px(q, top - 1, b[0]) for q in (x + 4, x + w - 5)] if kind == 2 else None
        rc(c - 6, T[len(T) // 2][1] - 3, 13, 3, CRM[3]); rc(c - 6, T[len(T) // 2][1], 13, 1, CRM[1])
    rc(x - 1, top + 1, w + 2, 2, CRM[3]); rc(x - 1, top + 3, w + 2, 1, CRM[1]); rc(x, top + 4, w, 1, b[0])
    rc(c - 3, top - 15, 7, 10, CRM[2]); rc(c - 2, top - 14, 5, 9, WOOD[1]); rc(c - 2, top - 14, 1, 9, WOOD[3]); rc(c, top - 14, 1, 9, WOOD[0]); rc(c - 1, top - 20, 3, 3, WOOD[1]); rc(c, top - 19, 1, 13, WOOD[0])      # the loft door and its hoist
    fh = h // floors
    for j in range(floors):
        y = top + 9 + j * fh; two = w >= 42
        if j: rc(x, y - 6, w, 1, b[3]); rc(x, y - 5, w, 1, b[1])
        XS = (x + w // 4 - 4, x + 3 * w // 4 - 5) if two else (c - 4,)
        if j == floors - 1:
            dx = XS[-1] - 1; rc(dx - 2, y - 2, 15, base - y + 2, CRM[2]); rc(dx + 12, y - 2, 1, base - y + 2, CRM[1]); rc(dx, y + 5, 11, base - y - 5, GRN[1] if seed % 2 else WOOD[2]); rc(dx, y + 5, 1, base - y - 5, GRN[3] if seed % 2 else WOOD[4]); rc(dx + 5, y + 5, 1, base - y - 5, GRN[0] if seed % 2 else WOOD[0]); rc(dx, y, 11, 4, GLS[1]); [rc(dx + k, y, 1, 4, CRM[3]) for k in (3, 7)]; px(dx + 7, y + 13, '#ffd878'); rc(dx - 4, base - 3, 19, 3, CRM[1]); rc(dx - 4, base - 3, 19, 1, CRM[3]); XS = XS[:-1]
        for i, X in enumerate(XS): window(X, y, 9, min(15, fh - 10), b, True, seed + i + j)

# ---- palms behind the roofs
def palm(x, y, h, lean, s, seed):
    r = random.Random(seed)
    for k in range(h): u = k / h; X = x + lean * u * u; rc(int(X), y - k, 3, 1, WOOD[3] if k % 4 else WOOD[1]); px(int(X) + 2, y - k, WOOD[1]); px(int(X), y - k, WOOD[4]) if k % 4 == 2 else None
    tx, ty = x + lean + 1, y - h
    for i, (a, l) in enumerate(((-2.95, 1), (-.2, 1), (-2.5, 1.1), (-.62, 1.1), (-2.0, .9), (-1.1, .95), (2.85, .8), (.3, .8), (-1.55, .7))):
        n = int(26 * s * l)
        for k in range(n): u = k / n; X, Y = tx + math.cos(a) * k, ty + math.sin(a) * k + 15 * s * u * u; q = int((3 + 6 * math.sin(math.pi * min(1, u * 1.1 + .08))) * s); [px(X - (1 if math.cos(a) > 0 else -1) * j // 3, Y + j, GRN[(1, 2, 0)[k % 3]] if j else GRN[3]) for j in range(q) if k % 3 != 2 or j < q // 2]
    rc(int(tx) - 2, int(ty) + 1, 5, 3, WOOD[2]); px(tx - 1, ty + 1, WOOD[4])
for x0, x1, s in ((150, 206, 1), (322, 362, -1)):      # a low green bank on each side for the palms to stand on
    for x in range(x0, x1): u = (x1 - x if s > 0 else x - x0); h = min(9, u // 2 + 1) + (x * 31 % 3 == 0); rc(x, 178 - h, 1, h, GRN[2]); rc(x, 178 - h, 1, 1 + x % 2, GRN[3]); rc(x, 175, 1, 3, GRN[1]); rc(x, 178, 1, 2, '#c8a878' if x % 5 else '#8a6c70')
palm(178, 176, 74, 12, 1.0, 1); palm(338, 178, 88, -9, 1.05, 2); palm(352, 176, 62, 8, .8, 3)

for a in ((-14, 48, 104, 'ochre', 1, 4, 3), (34, 42, 116, 'red', 0, 4, 4), (76, 44, 98, 'cream', 2, 3, 5), (120, 42, 108, 'rose', 1, 4, 6)): house(*a)
for a in ((354, 44, 102, 'cream', 0, 4, 9), (398, 42, 114, 'blue', 2, 4, 10), (440, 46, 100, 'red', 1, 3, 11)): house(*a)
ln([(141, 58), (141, 34)], WOOD[1]); [[rc(142 + k, 34 + i * 4 + (0, 0, 1, 1, 0, 0, -1, -1)[k // 3 % 8], 1, 4, c) for k in range(22)] for i, c in enumerate(('#c83840', '#fff8e4', '#30509c'))]; [px(142 + k, 45 + (0, 0, 1, 1, 0, 0, -1, -1)[k // 3 % 8], '#1c3470') for k in range(22)]

# ---- the drawbridge across the harbor mouth
def beam(p, q, w=3):
    ln([p, q], WOOD[2], w); ln([(p[0], p[1] - w // 2), (q[0], q[1] - w // 2)], WOOD[4]); ln([(p[0], p[1] + w // 2 + 1), (q[0], q[1] + w // 2 + 1)], WOOD[0])
rc(160, 181, 196, 4, WOOD[2]); rc(160, 181, 196, 1, WOOD[4]); rc(160, 185, 196, 1, WOOD[0]); [rc(x, 182, 1, 3, WOOD[1]) for x in range(163, 356, 7)]
for x in range(166, 354, 9): rc(x, 172, 1, 9, WOOD[1])
rc(162, 172, 192, 1, WOOD[3]); rc(162, 173, 192, 1, WOOD[1])
for s, xx in ((1, 196), (-1, 319)):
    for o in (0, 9): rc(xx + s * o, 128, 4, 70, WOOD[2]); rc(xx + s * o, 128, 1, 70, WOOD[4]); rc(xx + s * o + 3, 128, 1, 70, WOOD[0])
    rc(min(xx, xx + s * 9), 133, 13, 3, WOOD[3]); rc(min(xx, xx + s * 9), 136, 13, 1, WOOD[0]); beam((xx - s * 24, 134), (xx + s * 50, 114)); rc(xx - s * 24 - 5, 132, 11, 8, WOOD[1]); rc(xx - s * 24 - 5, 132, 11, 2, WOOD[3]); [px(xx + s * 48, y, INK if y % 3 else CRM[1]) for y in range(117, 181)]

# ---- the quay wall under the houses, block by block
STN = ['#5c4858', '#8a6c70', '#b4948a', '#d4b8a0', '#f0dcc0']
for x0, x1 in ((0, 163), (353, W)):
    rc(x0, WL - 7, x1 - x0, 3, STN[4]); rc(x0, WL - 5, x1 - x0, 1, STN[2]); rc(x0, WL - 4, x1 - x0, 13, STN[2])
    for row in range(3):
        x = x0 - (row * 7) % 13; y = WL - 4 + row * 4
        while x < x1: w = R.randrange(11, 19); a, b = max(x, x0), min(x + w, x1); q = R.random(); rc(a, y, b - a, 4, STN[1] if q < .22 else STN[3] if q > .8 else STN[2]); rc(a, y + 3, b - a, 1, STN[0]); rc(b - 1, y, 1, 4, STN[0]); rc(a, y, b - a - 1, 1, STN[3]); x += w
    [rc(x, WL + 7, R.randrange(3, 9), 2, GRN[R.randrange(0, 2)]) for x in range(x0, x1 - 8, 9)]
W0 = WL + 9
# ---- the canal: what stands above it, upside down, in darker colours, broken into strips
src = im.copy(); big = src.resize((W // 4, H // 3), 0).resize((W, H), 0); hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)); DK = [hx(c) for c in ('#14304c', '#1d4a64', '#2a6478', '#40808a', '#6ca098', '#3a3450', '#5c4058', '#7c5458', '#8c7468', '#a8a48c')]; memo = {}
def dark(c):
    if c not in memo: t = (c[0] * .50 + 8, c[1] * .60 + 14, c[2] * .60 + 30); memo[c] = min(DK, key=lambda q: sum((a - b) ** 2 * w for a, b, w in zip(q, t, (2, 4, 3))))
    return memo[c]
for y in range(W0, H):
    k = y - W0; j = k // 2; off = round((1 + k * .09) * math.sin(j * 2.1)); sy = WL - 8 - int(j * 3.6)
    for x in range(W):
        if 163 <= x < 353 and k < 14 and (k * 5 + (x // 9) * 3) % 14 >= k: px(x, y, hx(SEA[1])); continue
        px(x, y, dark(big.getpixel((min(W - 1, max(0, x + off)), max(0, sy)))))
for _ in range(120): y = W0 + int((H - W0) * R.random()); L = 4 + (y - W0) // 4 + R.randrange(8); x = R.randrange(-5, W); rc(x, y, L, 1, SEA[2] if R.random() < .6 else SEA[3])
rc(0, W0, 163, 1, '#14304c'); rc(353, W0, W, 1, '#14304c')
# ---- a small rowing boat, tied up
def boat(x, y): d.polygon([(x, y), (x + 40, y - 1), (x + 34, y + 8), (x + 7, y + 8)], WOOD[2]); ln([(x, y), (x + 40, y - 1)], WOOD[4]); ln([(x + 3, y + 3), (x + 37, y + 2)], WOOD[3]); ln([(x + 7, y + 8), (x + 34, y + 8)], WOOD[0]); [rc(x + k, y - 1, 4, 2, WOOD[0]) for k in (9, 19, 29)]; ln([(x + 10, y - 3), (x + 32, y + 4)], CRM[1]); rc(x + 3, y + 9, 34, 1, '#14304c'); rc(x + 8, y + 11, 22, 1, '#14304c')
boat(222, 207)
im.save(sys.argv[1]); print(len(im.getcolors(1 << 16)), 'colours')
