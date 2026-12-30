# Paints the layers of tools/blender/bastille_gate.py the way the boss fights are painted (pix.py): every pixel belongs to one thing, few shades each, soft sky behind.
#   python tools/pixel/bastille_gate_px.py RAW OUT.png [3]
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender', 'bastille_kit')); import pix; from pix import *
RAW, OUT = sys.argv[1], sys.argv[2]; B = object.__new__(Chunky); B.ch, B.raw, B.n, B.meta, B.L, B.out = 'gate', RAW, 1, {'frames': 1}, {}, RAW + '/px'; os.makedirs(B.out, exist_ok=True)
H, W = 270, 480
st = [(0, '#34284c'), (.30, '#643c5c'), (.60, '#b05c58'), (.84, '#f0945c'), (1, '#ffc880')]; t = np.clip(yy / 178, 0, 1); sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 92, 122
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 80)[..., None] * np.array([60, 38, 4]); dk = (d < 25)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b8') * dk
f = fbm(W, H, 120, 20, 171) * .65 + fbm(W, H, 44, 11, 172) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 3, 0)) * 11 + .4, 0, 1)[..., None]; sky = sky * (1 - den * .8) + (hexc('#4c3450') * (1 - lit) + hexc('#f0a070') * lit) * den * .8
B.more = dict(hat=1.8, hb=1.8, band=1.6, stud=2, ropeb=1.6, fl=1.6, spl=2.5, slot=2, arm=1.2, fist=1.5)
B.land(sky, (200, 124, 104), n=38, mist=.10, far=.34, foot=.70)
im = Image.open(f'{B.out}/back.png').convert('RGBA')
E = '#1c1428'; B.big('fort', .94, .96, E, colours=40, steps=4); B.big('doors', 1.05, .92, E, colours=32); B.big('bits', 1.05, .92, E, colours=24); B.big('back', 1.12, .86, E, colours=52); B.big('ram', 1.12, .86, E, colours=32); B.big('crew', 1.12, .86, E, colours=48)
def lay(n):
    x, y, w, h = B.meta[n]; im.alpha_composite(Image.open(f'{B.out}/{n}.png').convert('RGBA').crop((0, 0, w, h)), (max(0, x), max(0, y)))
def puff(spots, cols, k, seed):
    p, a = B.small(smoke, 1, [(x / 2, y / 2, dx / 2, dy / 2, n, q0 / 2, q1 / 2) for x, y, dx, dy, n, q0, q1 in spots], cols, k, seed, 240)[0]
    im.alpha_composite(Image.fromarray(np.dstack([p, a * 255]).clip(0, 255).astype('uint8').repeat(2, 0).repeat(2, 1), 'RGBA'))
lay('fort')
lay('doors'); lay('back'); puff([(300, 214, -90, -26, 7, 16, 40), (300, 210, -60, -10, 3, 12, 26)], ('#7c5458', '#b88870', '#f0c8a0'), .8, 8); lay('ram'); lay('bits'); lay('crew')
o = im.convert('RGB'); o.save(OUT); o.resize((960, 540), Image.NEAREST).save(OUT.replace('.png', '_2x.png')); print(len(o.getcolors(99999)), B.meta)
