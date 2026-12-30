# Paints the moving parts of Last Gaucho Ride (tools/blender/gaucho_game.py) the way the boss fights are painted (pix.py), and packs them:
#   assets/minigames/gaucho.png + src/minigames/party/gaucho-atlas.js, gaucho-leap.png (the ending), gaucho-title.png (the approved picture)
#   python tools/pixel/gaucho_game_px.py RAW
import sys, os, json, math; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, ROOT + '/tools/blender/bastille_kit'); import pix; from pix import *
RAW = sys.argv[1]; B = object.__new__(Chunky); B.ch, B.raw, B.n, B.meta, B.L, B.out = 'gaucho', RAW, 1, {'frames': 1}, {}, RAW + '/px'; os.makedirs(B.out, exist_ok=True)
pix.FINE.add('patch'); H, W = 270, 480; HZ = 169
src = open(ROOT + '/tools/pixel/gaucho_ride_px.py', encoding='utf8').read(); exec(src[src.index("st = [(0,"):src.index("B.more =")])      # the same sky as the approved picture
B.more = dict(lasso=4, arm=1.3, strap=1.6, rein=2, stri=1.4, strp=1.5, strb=1.5, eye=5, moust=1.8, nose=1.2, horn=1.8, hatb=1.6, fist=1.5, blaze=1.4, win=1.6, spoke=1.5, rod=2, tuft=1.2, gli=1.5)
P = {'swing': 8, 'throw': 8, 'rein': 8, 'trip': 4, 'hat': 8}; pick = {'rider': [f'{k}_{i}' for k, n in P.items() for i in range(n)]}; pick.update({k: [f'{k}_{i}' for i in range(n)] for k, n in dict(red=8, dun=8, dark=8, mid=8, loco=8, leap=20, car=1, rail=1, props1=1, props2=1, city=1, ob0=1, ob1=1, ob2=1, ob3=1).items()})
B.names = lambda n: pick[n]
def cutup(n):      # the pictures of one layer, each back on the whole screen
    x, y, w, h = B.meta[n]; s = Image.open(f'{B.out}/{n}.png').convert('RGBA'); o = []
    for i in range(s.width // w): c = Image.new('RGBA', (480, 270)); c.paste(s.crop((i * w, 0, i * w + w, h)), (x, y)); o.append(c)
    return o
def haze(ims, col, k): return [Image.fromarray(np.dstack([np.asarray(i, float)[..., :3] * (1 - k) + hexc(col) * k, np.asarray(i)[..., 3:]]).astype('uint8'), 'RGBA') for i in ims]
E = '#1c1428'; SPR = {}      # key: (picture, anchor x, anchor y)
def put(k, im, ax, ay, box=None):
    if box: q = Image.new('RGBA', (480, 270)); q.paste(im.crop(box), box[:2]); im = q
    x0, y0, x1, y1 = im.getbbox(); x0, y0 = x0 // 2 * 2, y0 // 2 * 2; SPR[k] = (im.crop((x0, y0, x1, y1)), ax - x0, ay - y0)
B.big('rider', 1.04, .92, E, colours=60); HAND = {}
INK = dict(k='#1c1428', w='#fff0d0', b='#5c3028')
for (k, i), im in zip([(k, i) for k, n in P.items() for i in range(n)], cutup('rider')):
    put(f'{k}{i}', im, 114, 250); n = json.load(open(f'{RAW}/{k}_{i}_n.json'))
    if 'hand' in n: HAND[f'{k}{i}'] = [round(n['hand'][0] - 114), round(n['hand'][1] - 250)]
HORN = {}
for k in ('red', 'dun', 'dark'):
    B.big(k, 1.04, .92, E, colours=30)
    for i, im in enumerate(cutup(k)): put(f'{k}{i}', im, 370, 228); n = json.load(open(f'{RAW}/{k}_{i}_n.json')); HORN[f'{k}{i}'] = [round(n['horn'][0] - 370), round(n['horn'][1] - 228)]
B.big('mid', 1.0, .95, '#2c1c30', colours=34)
for i, im in enumerate(haze(cutup('mid'), '#c87c64', .12)): [put(f'm{k}{i}', im, 240 + (k - 1) * 160, 210, (max(0, 160 * k), 0, 160 * k + 160, 270)) for k in range(3)]
B.big('loco', 1.0, .95, '#54384c', colours=28, steps=3); [put(f'loco{i}', im, 240, 168) for i, im in enumerate(haze(cutup('loco'), '#d8886c', .10))]
for n, cuts in (('car', {'car': (0, 480)}), ('props1', {'tree': (-14, -8.6), 'house': (-8.8, -.2), 'corral': (.4, 6.7), 'hides': (6.8, 13.8)}), ('props2', {'wheat': (-13.8, -7), 'cart': (-5.8, 2), 'station': (3, 12.6)})):
    B.big(n, 1.0, .95, '#54384c', colours=30, steps=3); im = haze(cutup(n), '#d8886c', .12)[0]
    for k, (a, b) in cuts.items(): bx = (0, 0, 480, 270) if n == 'car' else (int(240 + a * 17.29), 0, int(240 + b * 17.29), 270); put(k, im, 240 if n == 'car' else (bx[0] + bx[2]) // 4 * 2, 168 if n == 'car' else 190, bx)
B.big('city', 1.0, .95, '#8c5868', colours=20, steps=3); CITY = haze(cutup('city'), '#d8886c', .38)[0]; put('city', CITY, 240, 178)
for n, y in (('ob0', 250), ('ob1', 250), ('ob2', 250), ('ob3', 250)): B.big(n, 1.02, .93, '#4c3040' if n == 'ob0' else E, colours=20); put(n, cutup(n)[0], 240, y)
# ---------- the ground, cut in strips that slide past at their own speeds. The ends are joined along the path where they match best
def loop(a, o=36):
    c = a[::2, ::2].astype(float); h, w = c.shape[:2]; t = w - o; d = np.abs(c[:, t:] - c[:, :o]).sum(-1); cost = d.copy()
    for y in range(1, h): p = np.pad(cost[y - 1], 1, constant_values=1e9); cost[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = int(cost[-1].argmin()); r = c[:, :t].copy()
    for y in range(h - 1, -1, -1):
        r[y, :x] = c[y, t:t + x]
        if y: lo = max(0, x - 1); x = lo + int(cost[y - 1][lo:x + 2].argmin())
    return Image.fromarray(r.astype('uint8').repeat(2, 0).repeat(2, 1)).convert('RGBA')
B.land(sky, (208, 132, 104), n=36, mist=.06, far=.42, foot=.72, name='land_0'); LAND = np.asarray(Image.open(f'{B.out}/back.png').convert('RGB')).copy(); SK = LAND.copy()
fade = 1 - .35 * np.clip((np.arange(270) // 2 * 2 - 240) / 22, 0, 1); LAND = np.clip(LAND / fade[:, None, None], 0, 255).astype('uint8')
for k, a, b in (('g0', 170, 188), ('g1', 188, 216), ('g2', 216, 234), ('g3', 234, 270)): SPR[k] = (loop(LAND[a:b]), 0, 0)
sk = np.asarray(Image.fromarray(snap(sky.reshape(135, 2, 240, 2, 3).mean((1, 3)), palette(sky.reshape(135, 2, 240, 2, 3).mean((1, 3)), 40), 0).clip(0, 255).astype('uint8'))).repeat(2, 0).repeat(2, 1); SPR['sky'] = (Image.fromarray(sk[:176]).convert('RGBA'), 0, 0)
B.big('rail', 1.0, .95, '#54384c', colours=18, steps=3); r = haze(cutup('rail'), '#d8886c', .12)[0]; bb = r.getbbox(); rr = r.crop((2, bb[1], 478, 190)); SPR['rail'] = (rr, 0, 0); RAIL = bb[1]
q = np.zeros((76, 144, 4), 'uint8'); pc, pd, wc = [(*[int(v) for v in hexc(c)], 255) for c in ('#6c4448', '#54384c', '#7c4c58')]      # a telegraph pole and its wires, one tile long
q[8:76, 70:74] = pc; q[8:76, 74:76] = pd; q[12:14, 60:86] = pc; q[20:22, 62:84] = pc
for x in range(0, 144, 2):
    for y0 in (10, 18): t = ((x - 72) % 144) / 144; y = int(y0 + 26 * t * (1 - t)) // 2 * 2; q[y:y + 2, x:x + 2] = np.where(q[y:y + 2, x:x + 2, 3:] > 0, q[y:y + 2, x:x + 2], wc)
SPR['pole'] = (Image.fromarray(q, 'RGBA'), 0, 0)
def cloud(spots, cols, k, seed): return [Image.fromarray(np.dstack([p, (a * (a > .2)) * 255]).clip(0, 255).astype('uint8').repeat(2, 0).repeat(2, 1), 'RGBA') for p, a in B.small(smoke, 8, [(x / 2, y / 2, dx / 2, dy / 2, n, q0 / 2, q1 / 2) for x, y, dx, dy, n, q0, q1 in spots], cols, k, seed, 240)]
SMK, DU = ('#6c4860', '#b07470', '#f0bc94'), ('#94644c', '#c89468', '#f0c890')
[put(f'plume{i}', im, 300, 100) for i, im in enumerate(cloud([(300, 100, -230, -40, 16, 5, 24), (300, 100, -100, -22, 8, 4, 14)], SMK, .9, 5))]; [put(f'dust{i}', im, 200, 200) for i, im in enumerate(cloud([(200, 196, -84, -16, 12, 5, 18)], DU, .9, 13))]
# ---------- the ending: 20 pictures, over the rails in front of the engine
B.land(sky, (208, 132, 104), n=40, mist=.06, far=.42, foot=.72, name='leapland_0'); back = Image.open(f'{B.out}/back.png').convert('RGBA'); g = np.asarray(back).copy(); base = Image.new('RGBA', (480, 270)); base.paste(SPR['sky'][0], (0, 0)); base.alpha_composite(CITY, (0, 0)); top = g.copy(); top[:172, :, 3] = 0; base.alpha_composite(Image.fromarray(top, 'RGBA'))
B.big('leap', 1.04, .92, E, colours=84); film = []
for f, im in enumerate(cutup('leap')):
    n = json.load(open(f'{RAW}/leap_{f}_n.json')); o = base.copy(); x, y, m = n['hoof']; a = np.asarray(o).copy().astype(float); Y, X = np.mgrid[0:270, 0:480]; Y, X = Y // 2 * 2 + 1, X // 2 * 2 + 1; s = 1 - .3 * n['z']; mk = ((X - x) / (64 * s)) ** 2 + ((Y - y) / (8 * s)) ** 2 < 1; a[mk, :3] = a[mk, :3] * .6 + np.array([14, 4, 22]); o = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
    x, y, m = n['funnel']; c = cloud([(x, y, -2.6 * m, -1.7 * m, 12, .28 * m, 1.3 * m)], SMK, .92, 5)[f % 8] if m < 200 else None; o.alpha_composite(c) if c else None; o.alpha_composite(im)
    x, y, m = n['steam']; o.alpha_composite(cloud([(x, y, -1.8 * m, -.3 * m, 7, .12 * m, .5 * m), (x, y, 1.0 * m, -.2 * m, 4, .1 * m, .4 * m)], ('#a08c98', '#d8bcb0', '#fff0dc'), .8, 9)[f % 8])
    if n['z'] < .02: x, y, m = n['hoof']; o.alpha_composite(cloud([(x - 40, y, -70, -14, 8, 5, 18)], DU, .9, 13)[f % 8])
    film.append(o.convert('RGB'))
o = Image.new('RGB', (1920, 1350)); [o.paste(q, (i % 4 * 480, i // 4 * 270)) for i, q in enumerate(film)]; o.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(ROOT + '/assets/minigames/gaucho-leap.png', optimize=True)
Image.open(ROOT + '/tools/stills/gaucho-ride.png').save(ROOT + '/assets/minigames/gaucho-title.png', optimize=True)
# ---------- pack
x = y = row = 0; WID = 2048; AT = {}
for k in sorted(SPR, key=lambda k: -SPR[k][0].height):
    w, h = SPR[k][0].size
    if x + w > WID: x, y, row = 0, y + row + 2, 0
    AT[k] = [x, y, w, h, int(SPR[k][1]), int(SPR[k][2])]; x += w + 2; row = max(row, h)
sh = Image.new('RGBA', (WID, y + row)); [sh.paste(SPR[k][0], tuple(AT[k][:2])) for k in AT]; al = np.asarray(sh)[..., 3]; Image.fromarray(np.asarray(sh)).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(ROOT + '/assets/minigames/gaucho.png', optimize=True) if False else sh.save(ROOT + '/assets/minigames/gaucho.png', optimize=True)
open(ROOT + '/src/minigames/party/gaucho-atlas.js', 'w', encoding='utf8', newline='\n').write('// Made by tools/pixel/gaucho_game_px.py: where each picture sits in assets/minigames/gaucho.png [x, y, width, height, anchor x, anchor y]\nexport const AT = ' + json.dumps(AT, separators=(',', ':')) + ';\n// where the hand with the rope is, and the root of the horns, from each anchor\nexport const HAND = ' + json.dumps(HAND, separators=(',', ':')) + ', HORN = ' + json.dumps(HORN, separators=(',', ':')) + f', RAIL = {RAIL};\n')
print(sh.size, [os.path.getsize(ROOT + '/assets/minigames/gaucho' + n + '.png') // 1024 for n in ('', '-leap', '-title')], 'KB', {k: AT[k][2:] for k in ('swing0', 'red0', 'mred' if 'mred' in AT else 'm00', 'loco0', 'car', 'city', 'ob0', 'plume0', 'dust0', 'rail')})
