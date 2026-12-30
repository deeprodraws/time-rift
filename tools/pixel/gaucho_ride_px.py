# Paints the layers of tools/blender/gaucho_ride.py the way the boss fights are painted (pix.py): every pixel belongs to one thing, few shades each, soft sky behind.
#   python tools/pixel/gaucho_ride_px.py RAW OUT.png
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender', 'bastille_kit')); import pix; from pix import *
RAW, OUT = sys.argv[1], sys.argv[2]; B = object.__new__(Chunky); B.ch, B.raw, B.n, B.meta, B.L, B.out = 'gaucho', RAW, 1, {'frames': 1}, {}, RAW + '/px'; os.makedirs(B.out, exist_ok=True)
pix.FINE.add('patch'); H, W = 270, 480; HZ = 169
st = [(0, '#3c3458'), (.30, '#6c4464'), (.58, '#b4645c'), (.82, '#ec985c'), (1, '#ffd088')]; t = np.clip(yy / HZ, 0, 1); sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 262, 104
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 90)[..., None] * np.array([56, 40, 6]); dk = (d < 34)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b8') * dk
f = fbm(W, H, 190, 17, 71, 2) * .8 + fbm(W, H, 80, 9, 72, 2) * .2; den = np.clip((f - .52) * 7, 0, 1)[..., None] * (np.clip((140 - yy) / 40, 0, 1) * np.clip((d - 34) / 40, 0, 1))[..., None]; lit = np.clip((np.roll(f, -3, 0) - f) * -11 + .4, 0, 1)[..., None]; sky = sky * (1 - den * .8) + (hexc('#5c3c58') * (1 - lit) + hexc('#f4ac78') * lit) * den * .8
B.more = dict(lasso=4, wire=2.5, pole=3, arm=1.3, strap=1.6, rein=2, stri=1.4, strp=1.5, strb=1.5, eye=5, moust=1.8, nose=1.2, horn=1.8, hatb=1.6, fist=1.5, blaze=1.4, win=1.6, spoke=1.5, rod=2, tuft=1.2)
B.land(sky, (208, 132, 104), n=36, mist=.06, far=.42, foot=.72)
im = Image.open(f'{B.out}/back.png').convert('RGBA'); im.paste(im.crop((0, 8, 480, 16)).transpose(Image.FLIP_TOP_BOTTOM), (0, 0))
def lay(n):
    x, y, w, h = B.meta[n]; im.alpha_composite(Image.open(f'{B.out}/{n}.png').convert('RGBA').crop((0, 0, w, h)), (max(0, x), max(0, y)))
def puff(spots, cols, k, seed):
    p, a = B.small(smoke, 1, [(x / 2, y / 2, dx / 2, dy / 2, n, q0 / 2, q1 / 2) for x, y, dx, dy, n, q0, q1 in spots], cols, k, seed, 240)[0]
    im.alpha_composite(Image.fromarray(np.dstack([p, a * 255]).clip(0, 255).astype('uint8').repeat(2, 0).repeat(2, 1), 'RGBA'))
E = '#2c1c30'
def haze(n, col, k):      # far things sink into the evening air
    f = f'{B.out}/{n}.png'; q = np.asarray(Image.open(f).convert('RGBA'), float).copy(); q[..., :3] = q[..., :3] * (1 - k) + hexc(col) * k; Image.fromarray(q.astype('uint8'), 'RGBA').save(f)
B.big('rail', 1.0, .95, '#54384c', colours=30, steps=3); haze('rail', '#d8886c', .16); B.big('herd', 1.0, .95, E, colours=34, steps=4); haze('herd', '#c87c64', .12)
B.big('steer', 1.04, .92, '#1c1428', colours=32); B.big('rider', 1.04, .92, '#1c1428', colours=52); B.big('rope', 1.15, .85, '#3c2430', colours=3, steps=1)
def wires():      # two thin lines sagging from pole to pole, drawn by hand
    q = np.asarray(im).copy(); k = 480 / 36 * 35 / 31.
    for z in (6.4, 5.8):
        for i in range(6):
            u, v = [240 + (-22.5 + (i + j) * 10.2) * k for j in (0, 1)]; y0 = 169 - (z + .1 - 1.2) * k
            for x in range(int(u) // 2 * 2, int(v), 2):
                y = int(y0 + 24 * (t := (x - u) / (v - u)) * (1 - t)) // 2 * 2
                if 0 <= x < 480 and abs(x - u) > 2 and abs(x - v) > 2: q[y:y + 2, x:x + 2, :3] = hexc('#7c4c58')
    im.paste(Image.fromarray(q, 'RGBA'))
SM = [(int(v) if v.lstrip('-').isdigit() else v) for v in (sys.argv[3].split(',') if len(sys.argv) > 3 else ('298', '94'))]
puff([(SM[0], SM[1], -250, -40, 18, 6, 26), (SM[0], SM[1], -110, -22, 9, 5, 16)], ('#6c4860', '#b07470', '#f0bc94'), .9, 5); lay('rail'); wires()
DU = ('#94644c', '#c89468', '#f0c890'); puff([(x, y, -46, -8, 7, 5, 15) for x, y in ((130, 198), (225, 196), (330, 198), (420, 198), (30, 198))], DU, .9, 8); lay('herd')
puff([(x, 210, -60, -8, 9, 5, 15) for x in (290, 380, 470)], DU, .9, 11); puff([(318, 226, -60, -12, 10, 5, 17)], DU, .95, 12); lay('steer'); puff([(70, 238, -80, -20, 14, 5, 22), (150, 236, -60, -8, 8, 4, 12)], DU, .95, 13); lay('rider'); lay('rope')
def dot(x, y, rows, ink):      # eyes and nostrils by hand, one square a letter
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != '.': im.paste((*[int(v) for v in hexc(ink[ch])], 255), (x + i * 2, y + j * 2, x + i * 2 + 2, y + j * 2 + 2))
INK = dict(k='#1c1428', w='#fff0d0', b='#5c3028'); dot(438, 148, ('bbb.', '.kw.', '.kk.'), INK); dot(456, 166, ('k',), INK); dot(184, 128, ('bb.', 'kw.', 'kk.'), INK); dot(200, 144, ('k',), INK)
o = im.convert('RGB'); o.save(OUT); o.resize((960, 540), Image.NEAREST).save(OUT.replace('.png', '_2x.png')); print(len(o.getcolors(99999)), B.meta)
