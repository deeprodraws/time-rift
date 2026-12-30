# Paints the moving break-in (tools/blender/bastille_storm.py, with land and fort from bastille_gate.py) the way the boss fights are painted (pix.py): every pixel belongs to one thing, few shades each, soft sky behind.
#   python tools/pixel/bastille_storm_px.py RAW OUTFOLDER [frames to try, 12,13...]
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender', 'bastille_kit')); import pix; from pix import *
RAW, OUT = sys.argv[1], sys.argv[2]; B = object.__new__(Chunky); B.ch, B.raw, B.n, B.meta, B.L, B.out = 'gate', RAW, 1, {'frames': 1}, {}, RAW + '/px'; os.makedirs(B.out, exist_ok=True)
H, W = 270, 480
st = [(0, '#34284c'), (.30, '#643c5c'), (.60, '#b05c58'), (.84, '#f0945c'), (1, '#ffc880')]; t = np.clip(yy / 178, 0, 1); sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 92, 122
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 80)[..., None] * np.array([60, 38, 4]); dk = (d < 25)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b8') * dk
f = fbm(W, H, 120, 20, 171) * .65 + fbm(W, H, 44, 11, 172) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 3, 0)) * 11 + .4, 0, 1)[..., None]; sky = sky * (1 - den * .8) + (hexc('#4c3450') * (1 - lit) + hexc('#f0a070') * lit) * den * .8
B.more = dict(hat=1.8, hb=1.8, band=1.6, stud=2, ropeb=1.6, fl=1.6, spl=2.5, slot=2, arm=1.2, fist=1.5)
B.land(sky, (200, 124, 104), n=38, mist=.10, far=.34, foot=.70)
LAND = Image.open(f'{B.out}/back.png').convert('RGBA')
E = '#1c1428'; TRY = [int(q) for q in sys.argv[3].split(',')] if len(sys.argv) > 3 else None; MOB = TRY or list(range(54)); pick = {}
B.names = lambda n: [f'{n}_{f}' for f in pick.get(n, [0])]
def cutup(n):      # the pictures of one layer, each back on the whole screen
    x, y, w, h = B.meta[n]; st = Image.open(f'{B.out}/{n}.png').convert('RGBA'); o = []
    for i in range(st.width // w): c = Image.new('RGBA', (480, 270)); c.paste(st.crop((i * w, 0, i * w + w, h)), (x, y)); o.append(c)
    return o
pick.update(doors=list(range(6)), mob=MOB)
B.big('fort', .94, .96, E, colours=40, steps=4); B.big('doors', 1.05, .92, E, colours=32); B.big('mob', 1.12, .86, E, colours=64)
FORT, DOOR, WHO = cutup('fort')[0], cutup('doors'), dict(zip(MOB, cutup('mob')))
def ground(im, f):      # everybody's shadow falls away from the low sun
    q = np.asarray(im).astype(float).copy(); m = np.zeros((135, 240), bool); y, x = np.mgrid[0:135, 0:240] * 2 + 1
    for cx, cy, rx, ry in json.load(open(f'{RAW}/mob_{f}_feet.json')): m |= ((x - cx - rx * 1.0) / (rx * 1.9)) ** 2 + ((y - cy + 1) / max(2.6, ry * 1.5)) ** 2 < 1
    m = m.repeat(2, 0).repeat(2, 1); q[m, :3] = q[m, :3] * .62 + np.array([14, 4, 22]); return Image.fromarray(q.clip(0, 255).astype('uint8'), 'RGBA')
def puff(im, spots, cols, k, seed, at):
    p, a = B.small(smoke, 8, [(x / 2, y / 2, dx / 2, dy / 2, n, q0 / 2, q1 / 2) for x, y, dx, dy, n, q0, q1 in spots], cols, k, seed, 240)[at % 8]; a = a * (a > .16)
    im.alpha_composite(Image.fromarray(np.dstack([p, a * 255]).clip(0, 255).astype('uint8').repeat(2, 0).repeat(2, 1), 'RGBA'))
DUST = ('#7c5458', '#b88870', '#f0c8a0')
def shot(f, door):
    im = LAND.copy(); im.alpha_composite(FORT); im = ground(im, f); im.alpha_composite(DOOR[door]); t = f - 12
    if 0 <= t < 16: puff(im, [(352, 150, -26, -70, 5, 20, 44)], DUST, .8 * (1 - t / 16), 5, t // 2)
    im.alpha_composite(WHO[f])
    if 0 <= t < 14: puff(im, [(330, 222, -130, -14, 7, 14, 40), (380, 224, 60, -14, 3, 12, 30)], DUST, .85 * (1 - t / 14), 8, 2 + t // 2)
    if f in (8, 9, 10): puff(im, [(336, 218, -50, -16, 4, 8, 22)], DUST, .6 - .15 * (f - 8), 8, 2 + f - 8)
    return im.convert('RGB')
def sheet(ims, name):      # 8 to a row, 256 colours for the whole sheet
    o = Image.new('RGB', (3840, 270 * math.ceil(len(ims) / 8))); [o.paste(q, (i % 8 * 480, i // 8 * 270)) for i, q in enumerate(ims)]; o.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'{OUT}/bastille-{name}.png', optimize=True)
import math, json
if TRY:
    o = Image.new('RGB', (1440, 270 * 2)); [o.paste(shot(f, 0 if f < 8 else 1 if f < 12 else min(5, 3 + (f - 12) // 2)), (i % 3 * 480, i // 3 * 270)) for i, f in enumerate(TRY)]; o.save(f'{OUT}/try.png')
else:
    ram = []
    for s in (0, 1, 2): ram += [shot(f, s) for f in range(6)] + [shot(f, s if f < 8 else s + 1) for f in (range(6, 12) if s < 2 else (6, 7))]
    sheet(ram, 'ram'); sheet([shot(f, min(5, 3 + (f - 12) // 2)) for f in range(12, 54)], 'burst')
# ---------- up on the tower
TOP = [0, 5] if TRY else list(range(12)); pick.update(topmob=TOP); B.L.clear()
B.land(sky, (200, 124, 104), n=38, mist=.10, far=.34, foot=.92, name='topland_0'); TL = Image.open(f'{B.out}/back.png').convert('RGBA'); B.big('topwall', .94, .96, E, colours=24); B.big('topmob', 1.12, .86, E, colours=56)
def top(m): im = TL.copy(); im.alpha_composite(cutup('topwall')[0]); im.alpha_composite(m); return im.convert('RGB')
tops = [top(m) for m in cutup('topmob')]
if TRY: o = Image.open(f'{OUT}/try.png'); o.paste(tops[0], (480, 270)); o.paste(tops[1], (960, 270)); o.save(f'{OUT}/try.png')
else: sheet(tops, 'top')
