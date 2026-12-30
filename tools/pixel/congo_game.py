# The moving pieces of The Rubber King's Secret: python tools/pixel/congo_game.py SHEET.png (run in the repository folder)
# Uses the brushes of the still (congo_still.py is read in, not copied). Writes assets/minigames/congo.png, congo-title.png and party/congo-atlas.js.
import json, math, os, random, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = open(HERE + '/congo_still.py', encoding='utf8').read(); OUT = {}
def part(a, b): i = SRC.index(a); return SRC[i:SRC.index(b, i + 1)]
def scene(w, h=270, wrap=False):
    n = {}; exec(part('import math', '# ---------- sky').replace('W, H = 480, 270', f'W, H = {w}, {h}').replace("Image.new('RGB'", "Image.new('RGBA'"), n)
    def dot(x, y, c):
        x, y = round(x), round(y)
        if wrap: x %= w
        if 0 <= x < w and 0 <= y < h: n['px'][x, y] = (*n['hx'](c), 255)
    n['dot'] = dot; n['MX'] = 318
    for a, b in (('def crown', "FAR = ('2c"), ("FAR = ('2c", 'for x in range(W): y = 118'), ("TIN = (", 'for x in range(0, 206)'), ('def store', 'store(6,'), ('def tower', 'TX, TY ='), ('def man', 'man(TX - 6'), ('def warm', "BOAT = '''"), ("BOAT = '''", 'BX, BY = 300'), ('sheer = ', 'def steam'), ('def blade', 'r = random.Random(12)')): exec(part(a, b), n)
    return n
# ---------- sky with the moon, and three pictures of the empty river that take turns, so the light moves
n = scene(480, 152); exec(part('# ---------- sky', '# ---------- jungle'), n); OUT['sky'] = (n['im'], 0, 0); sky = n['im']
for f in range(3):
    n = scene(480); n['im'].paste(sky, (0, 0)); [n['px'].__setitem__((x, y), n['px'][x, y][:3] + (255,)) for x in range(480) for y in range(152)]
    c = part('# ---------- the river', '# ---------- the searchlight').replace('px[x, y] = (q[0] + 4, q[1] + 10, q[2] + 14)', 'px[x, y] = (q[0] + 4, q[1] + 10, q[2] + 14, 255)').replace("R('5a4632', 0, WL - 1, 206); ", '')
    c = c.replace("for _ in range(260): y = WL", f"r = random.Random({40 + f})\nfor _ in range(260): y = WL"); exec(c, n); OUT[f'water{f}'] = (n['im'].crop((0, 152, 480, 270)), 0, 0)
# ---------- far jungle: one round of 720
n = scene(720, 152, True); n['MX'] = 9999; C = n['FAR']; w2 = lambda x, a, b: a * math.sin(x / 720 * 6.283 * 3) + b * math.sin(x / 720 * 6.283 * 7)
for x in range(720): y = 124 + w2(x, 5, 3); n['R'](C[0], x, y, 1, 152 - y)
n['wall'](0, 700, lambda x: 123 + w2(x, 6, 3), C, 5, 15, 10); [n['tall'](x, 142, h, C, s, w) for x, h, s, w in ((90, 52, 8, 20), (300, 44, 9, 17), (420, 58, 10, 22), (610, 48, 12, 18))]; OUT['far'] = (n['im'].crop((0, 60, 720, 152)), 0, 92)
# ---------- the bank on the other side, one round of 960, with its broken mirror picture underneath
def mirror(im, w):
    r = random.Random(7); s = im.copy().load(); t = im.load()
    for d in range(46):
        sh = round(1.5 * math.sin(d * 1.3) + d * .05 * math.sin(d * .7))
        for x in range(w):
            c = s[(x + sh) % w, 151 - int(d * 1.4)]
            if c[3] and (d < 24 or (x + d * 37 + (d * d * 13) % 71) % 48 < 50 - (d - 24) * 2.3): t[x, 152 + d] = (c[0] * 5 // 10 + 3, c[1] * 5 // 10 + 7, c[2] * 5 // 10 + 10, 255)
    for _ in range(w // 7): y = 153 + int(r.random() ** 1.4 * 40); x = r.randrange(w); [t.__setitem__(((x + i) % w, y), (30, 46, 54, 255)) for i in range(r.randint(5, 14)) if t[(x + i) % w, y][3]]
def ground(n, w, end=None):
    for x in range(w):
        y = 139 + 2 * math.sin(x / w * 6.283 * 11) + (0 if end is None else max(0, x - end) ** 1.3 * .1)
        if y > 152: continue
        n['R']('17140f', x, y, 1, 152 - y); n['R']('4a3522' if x % 9 else '6e4c2c', x, y); x % 3 and n['dot'](x, y + 1, '2a2019'); n['dot'](x, 151, '3a2e24')
n = scene(960, 198, True); n['MX'] = 9999; C = n['MID']; t = lambda x: 124 + 9 * math.sin(x / 960 * 6.283 * 2 + 1) + 4 * math.sin(x / 960 * 6.283 * 9); r = random.Random(6)
for x in range(960): n['R'](C[1], x, 136, 1, 16)
n['wall'](0, 940, t, C, 11); [n['tall'](x, 148, h, C, s, w) for x, h, s, w in ((70, 84, 15, 26), (560, 72, 22, 24), (806, 94, 23, 28))]; [n['palm'](x, 146, h, C, l) for x, h, l in ((190, 38, 8), (440, 32, -7), (470, 40, 7), (690, 36, 6), (880, 34, -8))]
for x0 in (40, 118, 300, 352, 545, 640, 780, 820): L = r.randint(10, 20); y0 = r.randint(116, 124); [n['dot'](x0 + 1.5 * math.sin(i / 6), y0 + i, '2c3a34' if i % 5 else '5a5038') for i in range(L)]
ground(n, 960); mirror(n['im'], 960); OUT['mid'] = (n['im'].crop((0, 26, 960, 198)), 0, 126)
n = scene(300, 198); n['MX'] = 9999                                # where the bank ends and the sea begins
for x in range(230): y = 134 + max(0, x - 130) ** 1.3 * .05; y < 152 and n['R'](C[0], x, y, 1, 152 - y)
n['wall'](0, 176, lambda x: 118 + (x / 176) ** 2 * 26, C, 14); n['palm'](196, 146, 40, C, 10); n['palm'](150, 146, 46, C, 7); ground(n, 300, 170); im = n['im']; im.paste((0, 0, 0, 0), (0, 152, 300, 198)); mirror(im, 300); OUT['cape'] = (im.crop((0, 26, 300, 198)), 0, 126)
# ---------- the company's posts
n = scene(60, 116); n['tower'](24, 112, 58); n['man'](18, 52, 1); box, R, dot = n['box'], n['R'], n['dot']; x, y = 44, 46; box('4c4c4c', x - 9, y - 5, 8, 10); R('8c8478', x - 9, y - 5, 8, 2); box('fff0c0', x - 1, y - 6, 3, 12); R('ffffff', x, y - 4, 2, 8); OUT['tower'] = (n['im'], 24, 112)
n = scene(92, 56); n['store'](10, 42, 62, 24); n['man'](28, 42, -1, False); OUT['store'] = (n['im'], 40, 55)
n = scene(20, 26); n['man'](8, 24, 1); OUT['guard'] = (n['im'], 8, 24); n = scene(20, 26); n['man'](11, 24, -1); OUT['guardL'] = (n['im'], 11, 24)
n = scene(40, 22); exec(part('for x, y in ((146, 141)', '# ---------- the river').replace('((146, 141), (157, 142), (151, 134), (168, 143))', '((3, 20), (14, 21), (8, 13), (26, 21))'), n); OUT['baskets'] = (n['im'], 18, 21)
# ---------- the pool of light on the water: three pictures
for f in range(3):
    n = scene(92, 26); r = random.Random(4 + f); p = n['px']
    for y in range(26):
        for x in range(92):
            d = ((x - 46) / 44) ** 2 + ((y - 13) / 11.5) ** 2 + .1 * math.sin(y * 2.2 + f)
            if d < 1: p[x, y] = (255, 226, 160, 150 if d < .45 else 96)
    for _ in range(34): x, y = r.gauss(0, 18), r.gauss(0, 4.4); w = r.randint(5, 13); (x / 40) ** 2 + (y / 10) ** 2 < .8 and n['R'](r.choice(('fff4cc', 'e8cc90', 'fff4cc')), 46 + x - w / 2, 13 + y, w)
    OUT[f'pool{f}'] = (n['im'], 46, 13)
# ---------- the boat: what stands behind the hero, and the hull in front of him
n = scene(160, 72); n['BX'], n['BY'] = 14, 52; c = part('R(INK, BX + 47, BY - 43', 'for i in range(132):\n    t = i').replace('; warm(hero, BX + 74, BY - 41)', ''); exec(c, n); OUT['boatback'] = (n['im'], 80, 52)
n = scene(160, 72); n['BX'], n['BY'] = 14, 52; exec(part('for i in range(132):\n    t = i', 'r = random.Random(9)'), n); OUT['hull'] = (n['im'], 80, 52)
for f in range(3):
    n = scene(200, 26); r = random.Random(f); p = n['px']
    for j in range(15):
        for i in range(-6, 134):
            x = 60 + i + round(2 * math.sin(j * 1.7 + f * 2))
            if (j < 8 or (i + j * 3 + f * 4) % 11 < 11 - j) and 6 + j < i + 8 and i < 132 - j: p[x, 3 + j] = (6, 10, 14, 170)
    for i in range(9): n['R'](('c08850', '7a5a42')[i % 2], 52 - i * 6 - f * 2, 3 + (i + f) % 4 * 2, 9 - i // 2)
    for i in range(5): n['R']('d8a060', 180 + i * 2 - f, 3 + i, 3)
    OUT[f'wake{f}'] = (n['im'], 126, 1)
# ---------- people in canoes who hold out a paper
P3 = [dict(w='c0b498', c='7c705c', r='5c4430', t='5c4430', T='7c6048'), dict(w='8c5c48', c='5c382c', r='c0a070', t='8c5c48', T='a87058'), dict(w='58707c', c='384c58', r='7c6048', t='384c58', T='58707c')]
for v in range(6):
    full, v = v < 3, v % 3; n = scene(74, 46); n['BY'] = 0; rows = [q[:19] for q in n['BOAT'][:20]]
    if v == 1: rows[0:5] = ['....KKKKK..........', '..KKrrrrwKK........', '.KrrrrrrrwK........', '.KrrwwwwwrK........', '.KrrbbbbbbK........']; rows[5] = '.KrrbbbKKbK........'
    fig = n['letters'](rows, {**n['P2'], **P3[v]}).transpose(Image.FLIP_LEFT_RIGHT); n['warm'](fig, 26, 16, (.7, .66, .7)); R, ln, dot = n['R'], n['ln'], n['dot']; INK = n['INK']
    if full: R(INK, 20, 24, 9, 11); R('e8dcc0', 21, 25, 7, 9); R('fff4dc', 21, 25, 2, 9); [R('8c7c64', 22, 27 + k * 2, 5) for k in range(3)]
    for i in range(70):
        t = i / 69; y0 = 35 - 4 * (abs(t - .5) * 2) ** 3; y1 = 43 - 5 * (abs(t - .5) * 2) ** 4; R(INK, 2 + i, y0 - 1, 1, y1 - y0 + 3); R('2f221a', 2 + i, y0, 1, y1 - y0 + 1); R('8a5c34', 2 + i, y0); (i * 5) % 17 < 8 and dot(2 + i, y0 + 3, '4a3524')
    R(INK, 9, 24, 6, 9); R('6c5030', 10, 25, 4, 7); R('ffd078', 11, 26, 2, 5); R(INK, 11, 22, 2, 2); [dot(12 + a, 28 + b, 'b87838') for a, b in ((-5, 0), (5, 0), (0, -9), (-4, -4), (4, -4))]; OUT[f"canoe{v}{'' if full else 'e'}"] = (n['im'], 36, 42)
n = scene(52, 16); R, dot, INK = n['R'], n['dot'], n['INK']
for i in range(48): y0 = 4 + round(1.4 * math.sin(i / 5)) + (i < 3) * 2 + (i > 44) * 2; R(INK, 2 + i, y0 - 1, 1, 12 - y0); R('3a2a1e', 2 + i, y0, 1, 10 - y0); R('a07040' if i % 11 > 1 else '5c4028', 2 + i, y0); (i * 3) % 7 < 3 and dot(2 + i, y0 + 3, '5c4028')
R(INK, 30, 0, 4, 6); R('5c4028', 31, 1, 2, 5); [R('6a4a34', x, 12 + x % 3, 8) for x in (2, 14, 27, 40)]; OUT['log'] = (n['im'], 26, 10)
for v in range(2):                                                # tall reeds on your side of the river
    n = scene(150, 62); r = random.Random(12 + v)
    for k in range(34): x = 10 + k * 3.9; n['blade'](x + r.uniform(-4, 4), 64, -1.57 + (x - 75) * .006 + r.uniform(-.2, .2), r.randint(30, 56) - abs(k - 17), r.randint(4, 7), r.uniform(-.8, .8))
    OUT[f'reeds{v}'] = (n['im'], 75, 62)
# ---------- a big tree that leans out over the far side of the river: shade to hide under
n = scene(230, 114); n['MX'] = -999; C = n['NEAR']; ln, dot = n['ln'], n['dot']
for i in range(46): t = i / 45; n['R'](n['INK'], 30 + 62 * t ** 1.5 - 5, 78 - 34 * t, 11 - 4 * t, 2); n['R'](C[1], 30 + 62 * t ** 1.5 - 3, 78 - 34 * t, 7 - 4 * t, 2); i % 3 and dot(30 + 62 * t ** 1.5 + 3 - 3 * t, 78 - 34 * t, '8a5c34')
for a, b, c, d in ((84, 46, 40, 52), (90, 44, 150, 50), (96, 46, 196, 60)): ln(C[0], a, b, c, d, 3)
n['crown']([(24 + k * 14, 46 + 10 * ((k - 6) / 6) ** 2 + (k % 3) * 4, 17, 12) for k in range(14)] + [(36 + k * 23, 68 + (k % 2) * 6, 17, 11) for k in range(8)], C, 41); r = random.Random(8)
for k in range(17): x = 22 + k * 11.5 + r.uniform(-3, 3); L = r.randint(16, 38); [dot(x + 1.4 * math.sin(i / 5), 72 + i, '3c4a3c' if i % 4 else '7a5a38') or (i % 5 == 0 and [dot(x + 1.4 * math.sin(i / 5) + q, 72 + i + 1, '1c2c28') for q in (-2, -1, 1, 2)]) for i in range(L)]
OUT['shade'] = (n['im'], 115, 78)
# ---------- the ship at the river's mouth, and the newspapers
n = scene(300, 150); R, box, ln, dot, INK = n['R'], n['box'], n['ln'], n['dot'], n['INK']; B = 128
for i in range(284):
    t = i / 283; y0 = B - 34 - 9 * max(0, .16 - t) / .16 - 5 * max(0, t - .8) / .2; y1 = B + 3; x = 8 + i
    if t < .06: y1 = y0 + (B + 3 - y0) * (t / .06) ** .45
    if t > .95: y1 = B + 3 - (t - .95) / .05 * 15
    R(INK, x, y0 - 1, 1, y1 - y0 + 2); R('1c2028', x, y0, 1, y1 - y0); R('8c8478', x, y0, 1, 2); R('5c241c', x, B - 4, 1, max(0, y1 - B + 4)); y1 > B - 24 and dot(x, B - 24, '2c323c')
for x in range(34, 276, 13): R(INK, x - 1, B - 21, 5, 5); R('f0b050', x, B - 20, 3, 3); dot(x + 1, B - 20, 'ffe8a8')
box('5c5a58', 66, B - 50, 176, 14); R('8c8478', 66, B - 50, 176, 2); [(R(INK, x, B - 46, 7, 6), R('f0b050', x + 1, B - 45, 5, 4), R('ffe8a8', x + 1, B - 45, 2, 4)) for x in range(72, 236, 12)]
box('4a4a4c', 82, B - 62, 120, 11); R('8c8478', 82, B - 62, 120, 2); [R('f0b050', x, B - 58, 4, 4) for x in range(88, 198, 14)]; box('5c5a58', 74, B - 74, 26, 23); R('f0b050', 77, B - 70, 20, 5); R('8c8478', 72, B - 76, 30, 2)
for x in (124, 164): R(INK, x - 1, B - 98, 18, 37); R('6c2c20', x, B - 97, 16, 36); R('8c3c28', x + 3, B - 97, 6, 36); R('b06038', x, B - 97, 3, 36); R('14161c', x, B - 97, 16, 9); R('c08048', x, B - 98, 16)
for x, h in ((48, 96), (228, 90)): ln(INK, x, B - 36, x, B - h, 3); ln('5c4a38', x + 1, B - 36, x + 1, B - h); ln('2c323c', x, B - h, x - 34, B - 40); ln('2c323c', x, B - h, x + 34, B - 50); R('ffe8a8', x, B - h, 2, 2)
[R(('c08850', '6a4a34')[x % 2], x * 9 + 4, B + 5 + x % 3 * 3, 14) for x in range(30)]; OUT['ship'] = (n['im'], 150, B)
NEWS = ('W.W.WWW.W.W.WW', 'WWW.W...W.W.W.', 'WWW.WW..WWW.WW', 'W.W.W...WWW..W', 'W.W.WWW.W.W.WW')
for v in range(2):
    n = scene(30, 24); n['box']('e8dcc4', 2, 2, 25, 19); n['R']('fff4dc', 22, 2, 5, 19); [n['dot'](7 + i, 4 + j, '1c1418') for j, q in enumerate(NEWS) for i, k in enumerate(q) if k == 'W']; n['R']('8c3428', 4, 10, 21); n['R']('6c5c54', 4, 12, 9, 7); [n['R']('a0907c', 15, 12 + i * 2, 9 - i % 2 * 3) for i in range(4)]; OUT[f'news{v}'] = (n['im'] if not v else n['im'].resize((30, 14), 0), 15, 12)
# ---------- pack
W = 1300; x = y = sh = 0; at = {}; sheet = Image.new('RGBA', (W, 2048))
for k in sorted(OUT, key=lambda k: -OUT[k][0].height):
    q, ax, ay = OUT[k]
    if x + q.width > W: x, y, sh = 0, y + sh + 1, 0
    sheet.paste(q, (x, y)); at[k] = [x, y, q.width, q.height, ax, ay]; x += q.width + 1; sh = max(sh, q.height)
sheet = sheet.crop((0, 0, W, y + sh)); sheet.save('assets/minigames/congo.png', optimize=True); Image.open('tools/stills/congo.png').resize((480, 270), 0).save('assets/minigames/congo-title.png', optimize=True)
open('src/minigames/party/congo-atlas.js', 'w', encoding='utf8').write('// Made by tools/pixel/congo_game.py. name: [x, y, w, h, middle, ground row]\nexport const AT = ' + json.dumps(at, separators=(',', ':')) + ';\n'); print(sheet.size, os.path.getsize('assets/minigames/congo.png') // 1024, 'KB')
c = Image.new('RGB', (480, 420), (70, 84, 92)); q = OUT['mid'][0].crop((0, 0, 480, 172)); c.paste(q, (0, 0), q); X = 0
for k in ('canoe0', 'canoe1', 'canoe2', 'log', 'news0', 'baskets', 'guard', 'guardL', 'store'): q = OUT[k][0]; c.paste(q, (X, 176), q); X += q.width
for k, x, y in (('boatback', 0, 226), ('hull', 0, 226), ('reeds0', 150, 240), ('tower', 300, 200), ('ship', 0, 285), ('cape', 300, 250)): c.paste(OUT[k][0], (x, y), OUT[k][0])
c.resize((1440, 1260), 0).save(sys.argv[1])
