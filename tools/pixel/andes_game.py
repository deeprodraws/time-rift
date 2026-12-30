# The moving pieces of Over the Andes: python tools/pixel/andes_game.py SHEET.png (run in the repository folder)
# Same brushes as the still (andes_still.py is read in, not copied), so the game looks like the picture D said yes to.
# Writes assets/minigames/andes.png (everything), andes-title.png, and src/minigames/party/andes-atlas.js.
import json, math, os, random, subprocess, sys, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from andes_people import figures, pic, hx, PAL
SRC = open(os.path.join(os.path.dirname(__file__), 'andes_still.py'), encoding='utf8').read()
def part(a, b): i = SRC.index(a); return SRC[i:SRC.index(b, i + 1)]
tmp = tempfile.mkdtemp(); Image.new('RGBA', (64, 64)).save(tmp + '/no.png'); title = subprocess.Popen([sys.executable, 'tools/pixel/andes_still.py', tmp + '/no.png', tmp + '/t.png'])   # the title picture: the still without a hero
INK = hx('04040c'); OUT = {}                                   # name: (picture, anchor x, anchor y)
def scene(w, h=270):                                           # a clear canvas with every brush of the still
    n = {}; exec(part('import math', '# ---------- sky').replace('W, H = 480, 270', f'W, H = {w}, {h}').replace("Image.new('RGB'", "Image.new('RGBA'"), n)
    def dot(x, y, c):
        if 0 <= x < w and 0 <= y < h: n['px'][x, y] = (*(c if isinstance(c, tuple) else hx(c)), 255)
    n['dot'] = dot
    for a, b in (('def runs', "FAR = "), ('FAR = ', "R('504c8c'"), ('def heap', 'heap(168'), ('def cliff', 'step ='), ('step =', 'wl ='), ('def snow', 'snow(0')): exec(part(a, b), n)
    return n
HZ = ('c890b4', 112, 22)
# ---------- the sky
n = scene(480); exec(part('# ---------- sky', '# ---------- mountains'), n); OUT['sky'] = (n['im'], 0, 0)
# ---------- the great mountains, a little wider than the screen
n = scene(620); m = n['mountain']; n['R']('504c8c', 0, 186, 620, 40)
m(64, 82, 206, .9, 1.0, 21, 'f0c0b8 6468b4 8488cc b07080 484c90 ffd8c0 6460a4', 34, haze=HZ); m(250, 104, 206, .9, 1.25, 8, 'ffd4b0 747cc0 98a0dc d8846c 504c8c fff0d0 7068a8', 24, haze=HZ)
m(560, 96, 206, .9, 1.0, 33, n['FAR'], 40, haze=HZ); m(166, 26, 206, .74, 1.02, 12, n['FAR'], 70, haze=HZ); m(476, 92, 206, .9, .8, 31, n['FAR'], 40, haze=HZ); m(434, 62, 206, .95, .78, 5, n['FAR'], 50, haze=HZ); m(612, 58, 206, .8, .8, 35, n['FAR'], 60, haze=HZ)
for x, y, w in ((60, 184, 130), (200, 176, 120), (292, 171, 100), (170, 183, 150), (330, 180, 74), (470, 178, 120)): n['R']('f8a88c', x, y, w); n['R']('ffcc98', x + 12, y + 1, w - 26)
OUT['far'] = (n['im'].crop((0, 0, 620, 226)), 0, 0)
# ---------- the deep: rows of lower peaks standing out of mist
n = scene(960)
def mist(y, c, hi, seed):
    r = random.Random(seed); x = 0
    while x < 960: w = r.randint(16, 46); e = r.choice([0, 1, 2, 3]); n['R'](c, x, y + e, w, 270 - y); n['R'](hi, x + 2, y + e, w - 5); x += w
r = random.Random(11)
def row(y, a, b, C, sn, sp, seed, h):
    x = r.randint(10, 60)
    while x < 960: n['mountain'](x, y + r.randint(-5, 7), h, r.uniform(1, 1.6), r.uniform(1, 1.6), seed + x, C, sn, sp); x += r.randint(a, b)
row(182, 74, 120, 'd890a0 4c4c94 6460a8 90587c 383c78 f0b0a0 504c88', 9, 18, 400, 236); mist(203, '7c64ac', 'b890c0', 1); row(200, 90, 150, 'c088a8 40408c 545098 8c5c88 383880 e8a8b0 40408c', 7, 13, 500, 270)
mist(228, '5450a0', '8470b0', 2); row(217, 110, 190, '7c6094 2c3074 3c3c84 584880 262a68 a47ca4 2c3074', 6, 12, 600, 270); mist(251, '343884', '5c58a0', 3); row(240, 120, 200, '50468c 1e2258 2a2c6c 3c386c 1a1e50 7460a0 1e2258', 5, 12, 700, 270)
OUT['deep'] = (n['im'].crop((0, 172, 960, 270)), 0, 0)
# ---------- the storm
n = scene(400); h = n['heap']; A, B, C = ('d88ca4', '6858a4', '444494', '343880'), ('b87ca4', '504c98', '34387f', '282c6c'), ('8c68a4', '484494', '30347c', '242868')
for q in ((330, 0, 34, ('f0a0a0', '7c60a8', '50489c', '3c3c88'), 1), (262, 6, 44, A, 2), (280, 38, 20, A, 7), (180, 8, 58, B, 3), (210, 56, 28, B, 4), (90, 10, 62, B, 8), (130, 62, 30, C, 9), (20, 30, 60, C, 5)): h(*q)
OUT['storm'] = (n['im'].crop((0, 0, 372, 116)), 0, 0)
# ---------- three pieces of mountain path; the snow they walk on is at y 176
def ledge(name, w, seed, hump):
    n = scene(w); r = random.Random(seed); jag = lambda k: [r.randint(-3, 3) for _ in range(60)]; a, b, t = jag(0), jag(1), [r.randint(-3, 3) for _ in range(w // 9 + 2)]
    top = lambda x: 178 - max([0] + [hh * max(0, 1 - abs(x - c) / hw) ** .8 for c, hw, hh in hump]) + t[int(x) // 9] - 2
    n['cliff'](lambda x, y: top(x) < y < 179, seed + 1, 0, w, 60)
    px = n['im'].load()
    for y in range(180):
        for x in range(w):
            if px[x, y][3]: px[x, y] = (*[round(u + (v - u) * .42) for u, v in zip(px[x, y][:3], hx('6c5490'))], 255)        # the wall behind the path stays in the haze
    for x in range(w):                                           # snow lies along its top
        y = next((y for y in range(60, 174) if px[x, y][3]), None)
        if y and x % 23 > 4: n['dot'](x, y, 'e0c8dc'); n['dot'](x, y + 1, 'a89cc8')
    sh = lambda y, e: 9 + min(16, (y - 177) // 9 * 2) + e[y // 5]
    n['cliff'](lambda x, y: sh(y, a) < x < w - 1 - sh(y, b), seed + 2, 0, w, 177); n['snow'](0, w, 176, seed + 3); OUT[name] = (n['im'].crop((0, 60, w, 270)), 0, 116)
ledge('ledgeA', 480, 20, ((90, 120, 92), (250, 70, 52), (430, 90, 74))); ledge('ledgeB', 480, 40, ((40, 80, 70), (210, 130, 96), (400, 60, 44))); ledge('ledgeC', 480, 60, ((140, 90, 60), (330, 130, 90))); ledge('cape', 292, 80, ())       # the cape: the last cliff, over Chile
# ---------- the rope bridges, cut into slices 6 wide by the game so they can sway and break. y 40 in these pictures = the path
def bridge(name, L, SAG):
    for kind in ('back', 'front', 'gone'):
        n = scene(L, 90); dot, R = n['dot'], n['R']; deck = lambda x: 40 + round(SAG * 4 * (min(max(x, 0), L) / L) * (1 - min(max(x, 0), L) / L))
        def rope(off, a, b):
            for x in range(L): y = deck(x) - off + round(3 * 4 * x / L * (1 - x / L)); dot(x, y - 1, INK); dot(x, y, a if x % 4 < 2 else b); dot(x, y + 1, INK)
        if kind == 'back':
            rope(19, 'a06848', '6c4040'); [R('5c3c44', x, deck(x) - 15, 1, 15) for x in range(9, L, 12)]
        else:
            r = random.Random(2)
            for x in range(0, L, 6):
                y = deck(x + 3)
                if kind == 'front': R(INK, x, y - 1, 6, 6); R('f8c080', x + 1, y, 5); R('b87448', x + 1, y + 1, 5, 2); R('704038', x + 1, y + 3, 5); dot(x + r.randrange(2, 5), y + 1, '8c5040'); r.random() < .3 and R('f0f0ff', x + 1, y - 1, 4)
                else: R('a86c48', x, y + 2, 6)
            rope(14, 'f0b070', 'a86c48'); [R('d89058', x, deck(x) - 11, 1, 11) for x in range(2, L, 12)]
        OUT[name + kind] = (n['im'], 0, 40)
bridge('short', 282, 24); bridge('long', 462, 34)
n = scene(14, 40); R = n['R']; x, y = 3, 32; R(INK, x - 1, y - 28, 8, 34); R('7c4840', x, y - 27, 4, 32); R('b87448', x + 3, y - 27, 2, 32); R('ffc888', x + 5, y - 27, 1, 32); R('f8f4ff', x - 1, y - 29, 8, 2); R('a8b0e0', x - 1, y - 27, 4); R(INK, x, y - 20, 6, 4); R('f0b070', x, y - 19, 6); R('a86c48', x, y - 18, 6); OUT['post'] = (n['im'], 6, 32)
# ---------- Chile: a green valley in the last sun
n = scene(480, 130); R, dot, m = n['R'], n['dot'], n['mountain']; r = random.Random(8)
for x, y, a, b, s in ((40, 14, 1.8, 2.0, 1), (150, 26, 2.2, 2.4, 2), (400, 8, 1.9, 1.8, 3), (300, 28, 2.4, 2.2, 4)): m(x, y, 130, a, b, s, 'b8c878 4c7884 649088 a8b060 407078 ffe8a0 4c7c80', 0, 26)
for i, (y, c, hi) in enumerate(((52, '5c9c60', 'c8d868'), (70, '4c8c58', 'a8cc60'), (90, '3c7850', '88b858'), (112, '2c6048', '68a050'))):
    for x in range(480): yy = y + round(6 * math.sin(x / (46 - i * 5) + i * 2) + 2 * math.sin(x / 13 + i)); R(c, x, yy, 1, 130 - yy); R(hi, x, yy, 1, 2)
    for _ in range(26):                                          # rows of trees and fields
        x = r.randrange(480); yy = y + round(6 * math.sin(x / (46 - i * 5) + i * 2) + 2 * math.sin(x / 13 + i)) + 1; k = 2 + i
        if r.random() < .6: R('24503c', x, yy - k * 2, k, k * 2); R('78a850', x + k - 1, yy - k * 2, 1, k)
        elif i in (1, 2): [R(('d8c060', 'b8a050')[j % 2], x + j, yy + 4 + j, 20 - j * 2) for j in range(5)]
for y in range(60, 130): t = (y - 60) / 70; x = 250 + 60 * math.sin(t * 4) * t; w = 1 + t * 9; R('6cb0c8', x - w, y, w * 2); R('ffe8b0', x - w * .2, y, max(1, w * .8))
for x, y in ((120, 78), (134, 81), (350, 76), (364, 80), (190, 100), (330, 102)): R(INK, x - 1, y - 9, 13, 10); R('f8e8d0', x, y - 5, 11, 5); R('c0a0a0', x, y - 5, 5, 5); R('d8684c', x, y - 8, 11, 3); R('ff9868', x + 5, y - 8, 6, 1); R('483048', x + 7, y - 3, 2, 3)
OUT['valley'] = (n['im'], 0, 0)
# ---------- everybody who walks. Bodies are the still's; legs are set per step of a real walk (each foot down for 5 of 8 steps, one after another)
F = figures()
CIV = '''........KKKKK.......
.......KyYYYQK......
.......KyYYYQK......
...KKKKKrRRRRKKKK...
..KyyyYYYYYYYYYQQK..
...KKKKKKKKKKKKKK...
......KnnSssssK.....
......KnnSsKssK.....
......KnnSsKsssK....
......KnSSssssK.....
.....KKKSSssKK......
....KuUUVVVUUvK.....
....KuUUUUUUUvK.....
...KuUUUUUUUUUvK....
...KVVVVVVVVVVVK....
...KuUUUUUUUUUvK....
...KuUUUUUUUUUvKK...
...KVVVVVVVVVVVssK..
...KuUUUUUUUUUvKK...
...KKuUUUUUUUvKK....
.....KKKKKKKKK......
......KWwwwwwK......'''.split('\n')
for k in 'uUvV': PAL[k] = (0, 0, 0)
def limb(im, pts, w0, w1, cols, skip):                           # a bent leg, two colors and an outline; skip = rows at the top that join the body
    M = {}; (x0, y0), (x1, y1), (x2, y2) = pts
    for (a, b), (c, d), wa, wb in (((x0, y0), (x1, y1), w0, (w0 + w1) / 2), ((x1, y1), (x2, y2), (w0 + w1) / 2, w1)):
        for i in range(25):
            t = i / 24; X, Y, w = a + (c - a) * t, b + (d - b) * t, wa + (wb - wa) * t
            for x in range(round(X - w), round(X + w) + 1): M[(x, round(Y))] = x >= round(X + w)
    p = im.load(); put = lambda x, y, c: 0 <= x < im.width and 0 <= y < im.height and p.__setitem__((x, y), (*c, 255))
    for x, y in M:
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1)):
            if (a, b) not in M and b > y0 + skip: put(a, b, INK)
    for (x, y), e in M.items(): put(x, y, hx(cols[2 if e else 1]))
    return M
def foot(im, x, y, w, c, hi): p = im.load(); [p.__setitem__((a, b), (*(INK if b == y or a in (x, x + w) else hx(hi if a == x + w - 1 else c)), 255)) for b in range(y - 3, y + 1) for a in range(x, x + w + 1) if 0 <= a < im.width and 0 <= b < im.height]
def gait(ph, reach, lift): ph %= 1; return (reach * (1 - 2 * ph / .62), 0) if ph < .62 else ((lambda u: (reach * (2 * u - 1), lift * math.sin(u * math.pi)))((ph - .62) / .38))
def four(name, key, coat, far, hoof):                            # mule and horse: near hind, near front, far hind, far front
    src, mid = F[key]; body = src.crop((0, 0, src.width, src.height - 11)); h = src.height
    for f in range(9):
        im = Image.new('RGBA', (src.width, h)); g = h - 1; hip = h - 12; stand = f == 8
        def leg(x, off, hind, cols, skip):
            dx, up = (0, 0) if stand else gait(f / 8 + off, 5.4, 3.4); kx = x + dx * .45 + (-1.6 - up * .35 if hind else .4 + up * .75); foot_x = round(x + dx - 2)
            limb(im, ((x, hip), (kx, hip + 5 - up * .3), (x + dx, g - 2 - up)), 2.1 if hind else 1.7, .8, cols, skip); foot(im, foot_x, round(g - up), 5, *hoof)
        leg(13, .5, True, far, 0); leg(23, .75, False, far, 0); im.paste(body, (0, 0), body)
        for x, off, hind in ((8, 0, True), (27.5, .25, False)): leg(x, off, hind, coat, 1)
        OUT[f'{name}{f}'] = (im, mid, h)
four('mule', 'mule0', ('5c3038', '9c5c40', 'e0a060'), ('3c2034', '5c3038', '74443c'), ('241c34', '6c5464')); four('chief', 'chief', ('6470a4', 'b4bcdc', 'fff4e4'), ('3c4478', '6470a4', '8088bc'), ('3c4478', '8088b0'))
def two(name, body, trouser=('8c98c4', 'f4ece8', 'ffffff'), boot=('241c34', '6c5464')):
    h = body.height + 7
    for f in range(10):                                          # 0 to 7 walk, 8 stand, 9 down on one knee, holding on
        im = Image.new('RGBA', (22, h)); g = h - 1; down = 3 if f == 9 else 0; bob = 1 if f in (1, 5) else 0; hip = body.height - 1 + down
        def leg(x, off, cols):
            dx, up = gait(f / 8 + off, 3.4, 2.2) if f < 8 else ((-1 if off else 1), 0) if f == 8 else ((-4 if off else 4), 0)
            limb(im, ((x, hip), (x + dx * .5 + up * .7 + (1.5 if f == 9 and not off else 0), (hip + g - 2) / 2), (x + dx, g - 2 - up)), 1.3, .9, cols, 0); foot(im, round(x + dx - 2), round(g - up), 5, *boot)
        leg(9, .5, ('5c6890', trouser[0], trouser[0])); leg(10, 0, trouser); im.paste(body, (0, down - bob if down or f < 8 else 0), body); OUT[f'{name}{f}'] = (im, 10, h)
s = F['man0'][0]; two('man', s.crop((0, 0, 20, s.height - 7)))
for i, sw in enumerate((dict(u='1c5058', U='2c8478', v='6cc8a0', V='f8d878'), dict(u='5c2c50', U='98486c', v='e08c88', V='f0c890'), dict(u='6c4428', U='b07838', v='f0b858', V='a83c40'), dict(u='343c70', U='5468a8', v='94b0e8', V='f4ece8'))): two('civ%d' % i, pic(CIV, sw), ('6c4838', 'a87850', 'd0a070'), ('2c2028', '5c4048'))
# ---------- small things
OUT['rock'] = (pic('''......KKKKKK......
....KKoooWWWKK....
...KhoooWWWWWMK...
..KhhooooWWWMMMK..
.KhhhoooooWWWMMK..
.KhhhhoooooWWKMMK.
KhhhhhooooooKWWMMK
KhhkhhhoooooWKWWWK
KhkkkhhhoooooWWWWK
.KhkkkhhhhooooWWK.
.KhhkkkhhhhooooWK.
..KhhhhkkhhhhooK..
...KKhhhhhhhhKK...
.....KKKKKKKK.....'''.split('\n'), dict(o='6c5c80', W='a88ca0', M='ffc898', h='483c64', k='2c2648')), 9, 14)
OUT['plank'] = (pic('KKKKKKKK\nKzzzzzzK\nKqmqqmqK\nKttttttK\nKKKKKKKK'.split('\n'), dict(z='f8c080', q='b87448', m='8c5040', t='704038')), 4, 2)
n = scene(30, 9)
for x in range(30):
    for y in range(9):
        e = ((x - 14.5) / 14.5) ** 2 + ((y - 4) / 4.4) ** 2
        if e <= 1 and (e > .62 or (x + y) % 2): n['dot'](x, y, 'ff5040' if e > .62 else '7c2038')
OUT['mark'] = (n['im'], 15, 5)
n = scene(128, 128); r = random.Random(5)
for _ in range(46): n['R'](r.choice(['ffffff', 'c0c8f8', 'e8ecff']), r.randrange(127), r.randrange(127), *r.choice(((1, 1), (1, 1), (2, 2))))
OUT['snow'] = (n['im'], 0, 0)
n = scene(46, 5); n['R']('dce0ff', 8, 2, 38); n['R']('9ca4e0', 0, 2, 12); n['R']('ffffff', 30, 1, 14); OUT['gust'] = (n['im'], 23, 2)
# ---------- pack it: tallest first, in shelves
W = 1024; x = y = sh = 0; at = {}; order = sorted(OUT, key=lambda k: -OUT[k][0].height); sheet = Image.new('RGBA', (W, 2048))
for k in order:
    q, ax, ay = OUT[k]
    if x + q.width > W: x, y, sh = 0, y + sh + 1, 0
    sheet.paste(q, (x, y)); at[k] = [x, y, q.width, q.height, ax, ay]; x += q.width + 1; sh = max(sh, q.height)
sheet = sheet.crop((0, 0, W, y + sh)); os.makedirs('assets/minigames', exist_ok=True); sheet.save('assets/minigames/andes.png', optimize=True)
open('src/minigames/party/andes-atlas.js', 'w', encoding='utf8').write('// Made by tools/pixel/andes_game.py. name: [x, y, w, h, middle, ground row]\nexport const AT = ' + json.dumps(at, separators=(',', ':')) + ';\n')
title.wait(); Image.open(tmp + '/t.png').resize((480, 270), 0).save('assets/minigames/andes-title.png', optimize=True)
print(sheet.size, os.path.getsize('assets/minigames/andes.png') // 1024, 'KB', os.path.getsize('assets/minigames/andes-title.png') // 1024, 'KB')
c = Image.new('RGB', (490, 330), (150, 120, 150)); X = 2
for k in ('mule0', 'mule2', 'mule4', 'mule6', 'mule8', 'chief2', 'chief5', 'rock', 'plank', 'mark', 'post'): q = OUT[k][0]; c.paste(q, (X, 60 - q.height), q); X += q.width + 2
X = 2
for k in ('man0', 'man2', 'man3', 'man5', 'man8', 'man9', 'civ00', 'civ12', 'civ25', 'civ38', 'civ09'): q = OUT[k][0]; c.paste(q, (X, 96 - q.height), q); X += 24
v = OUT['valley'][0]; c.paste(v.crop((0, 0, 210, 130)), (278, 64)); q = OUT['ledgeA'][0]; c.paste(q.crop((0, 0, 270, 130)), (2, 100), q.crop((0, 0, 270, 130))); q = OUT['shortfront'][0]; c.paste(q, (4, 238), q); q = OUT['deep'][0]; c.paste(q.crop((0, 0, 190, 98)), (292, 200), q.crop((0, 0, 190, 98)))
c.resize((1470, 990), 0).save(sys.argv[1])
