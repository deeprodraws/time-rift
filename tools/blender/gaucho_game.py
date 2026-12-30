# Everything that moves in Last Gaucho Ride, with the models of gaucho_ride.py. Then tools/pixel/gaucho_game_px.py paints it.
#   CHUNK=1 blender -b --factory-startup -P gaucho_game.py -- OUT part,part scale samples [frames 0,1,2]
# parts: swing throw rein trip hat | red dun dark | mid | loco car | rail props1 props2 city | ob0 ob1 ob2 ob3 | leap leapland
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); PARTS = sys.argv[sys.argv.index('--') + 2].split(','); ONLY = [int(x) for x in sys.argv[-1].split(',')] if len(sys.argv) - sys.argv.index('--') > 5 else None
src = open(HERE + '/gaucho_ride.py', encoding='utf8').read(); src = src[:src.index('gR = group(')]; __file__ = HERE + '/gaucho_ride.py'; exec(compile(src, 'gaucho_ride.py', 'exec'))
import kit, props
_mat = kit.mat
def mat(name, *a, **k): return bpy.data.materials.get(name) or _mat(name, *a, **k)
tr.mat = props.mat = kit.mat = mat; PIX = 480 / 36 * 35
RAILY = 34
def gable(*a, **k): pass      # the leap has the city behind it instead of the two old houses
def fresh():
    for o in [o for o in bpy.data.objects if o.type in ('MESH', 'EMPTY')]: bpy.data.objects.remove(o)
    return group()
def loco(e, f, sc=1.7): t = group((0, 0, .5), 0, 1, e); t.scale = (-sc, sc, sc); tr.train(f, t, act(0))
def car(e, x=0, Y=0):
    CR, DK, TM, LT = mat('car', '#a04c40', .8), mat('card', '#3c2c3c', 1), mat('cart', '#d8b080', .8), mat('lit', '#ffd078', 1, emit=1.1); box('crb', (x, Y, 2.5), (4.5, 1.9, 2.1), CR, e, bevel=.05); box('crr', (x, Y, 3.66), (4.8, 2.2, .24), TM, e); box('crf', (x, Y, 1.34), (4.6, 1.9, .22), DK, e); [box('win', (x - 1.6 + k * 1.07, Y - .97, 2.75), (.62, .08, .8), LT, e) for k in range(4)]; box('cpl', (x + 2.5, Y, 1.4), (.6, .2, .16), DK, e)
    for q in (-1.4, 1.4): loft('whl', [(x + q, Y - 1.05, .98, .44, .44), (x + q, Y - .85, .98, .44, .44)], DK, seg=12, n=1, side=(1, 0, 0), parent=e, smooth=False)
WD, WD2, HAY, HAY2 = [mat(n, c, .95) for n, c in (('wd', '#8c5c40'), ('wd2', '#6c4438'), ('hay', '#d8b058'), ('hay2', '#b88c44'))]
def rails(e, x0, x1, y, n, h=1.15): [box('post', (x0 + (x1 - x0) * i / n, y, h / 2), (.16, .16, h), WD2, e) for i in range(n + 1)]; [box('rl', ((x0 + x1) / 2, y - .08, z), (x1 - x0 + .3, .08, .15), WD, e) for z in (h * .45, h * .85)]
def person(e, x, y, coat, hat, sc=1): 
    g = group((x, y, 0), 0, sc, e); C, H_, SK, L_ = mat('pc' + coat, coat, .9), mat('ph' + hat, hat, .9), mat('pskin', '#d89c70', .8), mat('pleg', '#4c4058', .9)
    [box('leg', (s * .11, 0, .4), (.17, .2, .8), L_, g) for s in (-1, 1)]; loft('bod', [(0, 0, .75, .25, .2), (0, 0, 1.15, .24, .19), (0, 0, 1.45, .2, .16)], C, seg=8, n=1, side=(1, 0, 0), parent=g, smooth=False); loft('hd', [(0, 0, 1.5, .1, .1), (0, 0, 1.62, .13, .13), (0, 0, 1.78, .1, .1)], SK, seg=8, n=1, side=(1, 0, 0), parent=g, smooth=False); loft('ht', [(0, 0, 1.75, .22, .22), (0, 0, 1.79, .2, .2), (0, 0, 1.8, .12, .12), (0, 0, 1.93, .1, .1)], H_, seg=8, n=1, side=(1, 0, 0), parent=g, smooth=False)
def low(e, x, y, w, d, h, wall, roof, lit=1):      # a long low ranch house with a porch
    W_, R_, D_, L_ = mat('ra', '#c08c70', 1) if wall else mat('sw', '#c89c70', 1), mat(*(('rr', '#6c5068') if roof else ('sr', '#7c4048')), 1), mat('rd', '#58405c', 1), mat('rl', '#ffd078', 1, emit=1)
    box('wal', (x, y, h / 2), (w, d, h), W_, e); a_, b_ = w / 2 + .3, d / 2 + .9; mesh('rof', [(x - a_, y - b_, h - .1), (x + a_, y - b_, h - .1), (x + a_, y + b_, h - .1), (x - a_, y + b_, h - .1), (x - a_ + 1, y, h + 1.25), (x + a_ - 1, y, h + 1.25)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], R_, False, e)
    [box('post', (x - w / 2 + w * i / 4, y - d / 2 - .75, h / 2), (.12, .12, h), WD2, e) for i in range(5)]; [box('win', (x + q * w, y - d / 2 - .04, h * .55), (.8, .1, .8), L_ if i % 2 == 0 else D_, e) for i, q in enumerate((-.36, -.14, .36))]; box('dor', (x + .12 * w, y - d / 2 - .04, h * .4), (.8, .1, h * .8), D_, e)
NOTE = {}
def seen(p): p = V(p); return [round(240 + p.x / p.y * PIX, 1), round(169 - (p.z - 1.2) / p.y * PIX, 1), round(PIX / p.y, 1)]      # where a point lands on the screen, and the size of a meter there
def build(part, f):
    global crag; crag = (lambda *k, **o: None) if 'land' in part else props.crag; NOTE.clear(); e = fresh(); t = f / 8; G_ = group((RX, RY, 0), RW, 1.0, e)
    if part in ('swing', 'throw', 'rein'): h_ = man(G_, t, part); bpy.context.view_layer.update(); NOTE['hand'] = seen(G_.matrix_world @ h_)
    elif part == 'hat': man(G_, .10, 'hat', True, f / 8)
    elif part == 'trip': q = group((0, 0, 0), 0, 1, G_); man(q, (.30, .42, .50, .62)[f], 'rein'); q.rotation_euler = (0, math.radians((-7, -15, -13, -5)[f]), 0); q.location = (0, 0, (-.02, -.16, -.14, -.04)[f])
    elif part in HM: b_ = beast(e, SX, SY, SW, t, part, 1.08, horn=1.15, head=.05, seed={'red': 5, 'dun': 3, 'dark': 9}[part]); bpy.context.view_layer.update(); NOTE['horn'] = seen(b_.matrix_world @ V((-1.08, 0, 1.72 + .06 * math.sin(tau * t))))
    elif part == 'mid': [beast(e, x, 14.0, 166, t + o, k, 1.0, seed=s) for x, k, o, s in ((-4.8, 'red', 0, 1), (0, 'dun', .35, 3), (4.8, 'dark', .7, 2))]
    elif part == 'loco': loco(group((0, RAILY, 1.3), 0, 1, e), f)
    elif part == 'car': car(group((0, RAILY, 1.3), 0, 1, e))
    elif part == 'rail':
        BK, RL, TI, q = mat('bk', '#847848', 1), mat('rl2', '#b0b0c0', .4, .3), mat('ti2', '#5c4438', 1), random.Random(9); BG = [mat('bg%d' % i, c, 1) for i, c in enumerate(('#a89850', '#646c40'))]; U = 14 / (PIX / (RAILY - 1.6)); D = U * 34
        box('bank', (0, RAILY, .85), (120, 3.4, 1.7), BK, e); [box('tie', (i * U, RAILY - 1.1, 1.73), (U * .42, .9, .12), TI, e) for i in range(-30, 31)]; box('rail', (0, RAILY - .8, 1.84), (120, .12, .14), RL, e)
        for i in range(110):
            x, z, a_, b_ = q.uniform(-D / 2, D / 2), q.uniform(0, 1.35), q.uniform(-.3, .1), q.uniform(.3, .6); [mesh('tuft', [(X - .35, RAILY - 1.75, z), (X + .35, RAILY - 1.75, z), (X + a_, RAILY - 1.78, z + b_)], [(0, 1, 2)], BG[i % 2], False, e) for X in (x - D, x, x + D)]
    elif part == 'props1':      # the age of the ranches: a tree, a ranch house, a corral, hides drying for export
        Y = 27; WA, RO, D2, LI = mat('ra', '#c08c70', 1), mat('rr', '#6c5068', 1), mat('rd', '#58405c', 1), mat('rl', '#ffd078', 1, emit=1); TR_ = [mat('tr%d' % i, c, 1) for i, c in enumerate(('#54604c', '#687450'))]
        loft('trk', [(-11, Y, 0, .4, .4), (-11, Y, 1.6, .28, .28)], WD2, seg=8, n=1, side=(1, 0, 0), parent=e, smooth=False); [crag((-11 + x, Y, z), q, TR_[i % 2], e, i, (1.25, 1, .8), 14, 'tree') for i, (x, z, q) in enumerate(((0, 3, 1.5), (-1.3, 2.4, 1.0), (1.3, 2.5, 1.1)))]
        low(e, -4.5, Y, 6.4, 3, 2.2, 1, 1); rails(e, 1.0, 5.4, Y, 4); rails(e, 1.6, 6.0, Y + 2.6, 4)
        for x in (8.4, 11.2): [T('pol', [(x + s * 1.1, Y, 0), (x + s * 1.1, Y, 2.0)], .08, WD2, e) for s in (-1, 1)]; box('rl', (x, Y, 2.0), (2.5, .1, .12), WD, e); mesh('hide', [(x + a_, Y - .1, z) for a_, z in ((-.8, 1.95), (-.6, 1.5), (-.95, .7), (-.5, .85), (0, .45), (.5, .85), (.95, .7), (.6, 1.5), (.8, 1.95))], [tuple(range(9))], mat('hd%d' % (x > 9), '#c89468' if x < 9 else '#8c5444', .9), False, e)
    elif part == 'props2':      # the age of the newcomers: wheat, a covered cart and a family, a small station
        Y = 27
        for i, x in enumerate((-12.4, -10.3, -8.4)): loft('stk', [(x, Y + i % 2, 0, .75, .75), (x, Y + i % 2, .9, .85, .85), (x, Y + i % 2, 1.7, .3, .3), (x, Y + i % 2, 2.0, .05, .05)], (HAY, HAY2)[i % 2], seg=9, n=1, side=(1, 0, 0), parent=e, smooth=False)
        g = group((-3.6, Y, 0), 0, 1, e); box('bed', (0, 0, 1.0), (3.2, 1.4, .5), WD, g); loft('cov', [(-1.6, 0, 1.75, .85, .75), (0, 0, 1.75, .95, .75), (1.6, 0, 1.75, .85, .75)], mat('cnv', '#ecdcc0', .9), seg=10, n=1, parent=g, smooth=False); [tr.spoked(g, (x, -.8, .6), .6, .3, WD2, WD, 8, .07) for x in (-1.0, 1.0)]
        for x, c, h, q in ((-.9, '#4c64a0', '#5c4438', 1), (.1, '#b04c4c', '#e0c890', .95), (.9, '#6c8c58', '#5c4438', .62)): person(e, x, Y - .6, c, h, q)
        g = group((7.6, Y, 0), 0, 1, e); box('plt', (0, 0, .35), (7.4, 2.6, .7), mat('stn', '#a08c88', 1), g); low(e, 7.8, Y + .8, 4.8, 2, 3.0, 0, 0); [box('post', (x, -1, 1.7), (.12, .12, 2.0), WD2, g) for x in (-3.3, -1.1, 1.1, 3.3)]; box('awn', (0, -1.0, 2.75), (7.4, 1.4, .16), mat('awn', '#b05c4c', .9), g)
    elif part == 'city':      # Buenos Aires, a great sprawling city by 1890
        q = random.Random(12); Y = 60; W_ = [mat('cw%d' % i, c, 1) for i, c in enumerate(('#b08078', '#a07078', '#c09484'))]; RF_ = mat('crf', '#6c4c64', 1); LT = mat('cl', '#ffd890', 1, emit=1); x = -27
        while x < 27:
            w, h = q.uniform(2.6, 5), q.uniform(4, 9) * (1.25 - abs(x) / 34); y = Y + q.uniform(-2, 2); box('bld', (x + w / 2, y, h / 2), (w * .98, 4, h), W_[q.randrange(3)], e); box('crn', (x + w / 2, y - 2, h), (w, .5, .4), RF_, e); [box('win', (x + .7 + i * 1.1, y - 2.05, z), (.45, .1, .75), LT if q.random() < .5 else RF_, e) for i in range(int((w - .6) / 1.1)) for z in [1.4 + k * 1.8 for k in range(int((h - 1) / 1.8))]]; x += w
        for x, h in ((-9, 11.5), (12, 10)): box('twr', (x, Y - 2.4, h / 2), (2.2, 2.2, h), W_[2], e); box('crn', (x, Y - 2.4, h), (2.7, 2.7, .4), RF_, e); box('twr', (x, Y - 2.4, h + .7), (1.5, 1.5, 1.2), W_[0], e); box('crn', (x, Y - 2.4, h + 1.4), (1.8, 1.8, .25), RF_, e); box('win', (x, Y - 3.55, h - 1.2), (.9, .1, .9), LT, e)
        [loft('chm', [(x, Y - 1, 0, .6, .6), (x, Y - 1, h, .4, .4)], W_[1], seg=8, n=1, side=(1, 0, 0), parent=e, smooth=False) for x, h in ((-20, 11), (-17.6, 10), (21, 12))]
    elif part == 'ob0':      # a stream across the way
        WT, WL, BN = mat('wt', '#5c7ca4', .6), mat('wl', '#a8c4d8', .5), mat('bn', '#6c4c3c', 1); wv = lambda y, k: .16 * math.sin(y * 1.7 + k); n = 12; ys = [5.4 + 6.5 * i / n for i in range(n + 1)]
        def strip(a_, b_, z, m, nm, k=0): mesh(nm, [(a_ + wv(y, k) + .10 * (y - 7), y, z) for y in ys] + [(b_ + wv(y, k) + .10 * (y - 7), y, z) for y in ys], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False, e)
        strip(-.85, .85, .01, BN, 'bnk'); strip(-.66, .66, .02, WT, 'wtr'); [mesh('gli', [(x - .3, y, .03), (x, y - .06, .03), (x + .3, y, .03), (x, y + .06, .03)], [(0, 1, 2, 3)], WL, False, e) for x, y in ((-.2, 6.2), (.25, 7.0), (-.1, 7.9), (.45, 9.0), (.2, 10.2))]
    elif part == 'ob1': g = group((0, 7.2, 0), 62, 1, e); rails(g, -1.5, 1.5, 0, 3, .95)      # a ranch rail
    elif part == 'ob2':      # wheat for the ships
        SK_ = [mat('sk%d' % i, c, .95) for i, c in enumerate(('#e0c898', '#c8a878'))]; [loft('sck', [(x - .30, y, z, .16, .22), (x - .22, y, z, .22, .27), (x + .22, y, z, .22, .27), (x + .30, y, z, .16, .22)], SK_[(i % 2)], seg=8, n=1, parent=e, smooth=False) for i, (x, y, z) in enumerate(((-.34, 6.8, .2), (.34, 6.8, .2), (-.3, 7.5, .2), (.36, 7.5, .2), (0, 7.0, .58)))]
    elif part == 'ob3':      # the newcomers' trunks
        for x, y, z, w, h, c, yw in ((-.32, 7.0, 0, .8, .5, '#7c4c3c', 8), (.5, 7.2, 0, .6, .62, '#4c6480', -10), (-.22, 7.0, .5, .56, .34, '#b0884c', -6)): g = group((x, y, z), yw, 1, e); box('trnk', (0, 0, h / 2), (w, .5, h), mat('t' + c, c, .9), g, bevel=.03); [box('strp', (s * w * .28, -.26, h / 2), (.07, .03, h), mat('tst', '#e0c088', .8), g) for s in (-1, 1)]; box('lck', (0, -.27, h * .7), (.1, .04, .1), mat('lk', '#f0d070', .5), g)
    elif part == 'land': land(e)
    elif part in ('leap', 'leapland'):      # the end: over the rails, in front of the engine. The track comes at us from the far right
        tk = group((-.6, 11, 0), 128, 1, e)
        if part == 'leapland': land(e); [box('tie', (-9 + i * .9, 0, .05), (.36, 3.4, .14), mat('ti2', '#5c4438', 1), tk) for i in range(60)]; [box('rail', (0, s * 1.0, .2), (90, .14, .2), mat('rl2', '#b0b0c0', .4, .3), tk) for s in (-1, 1)]; mesh('grv', [(-40, -2.2, .015), (40, -2.2, .015), (40, 2.2, .015), (-40, 2.2, .015)], [(0, 1, 2, 3)], mat('grv', '#7c6864', 1), False, e).parent = tk
        else:
            d = 22 - 1.45 * f; t2 = group((d, 0, 0), 0, 1.75, tk); tr.train(f % 8, t2, act(0)); [tr.spoked(t2, (X_, .53, q_), q_, f * 1.45 / 1.75 / q_, mat('tr', '#d04840'), mat('tb', '#f0b850'), 8, .06) for X_, q_ in ((-1.35, .30), (-.55, .46), (.42, .46))]; [car(group((d + 7.4 + i * 5.3, 0, -.4), 0, 1, tk)) for i in range(3)]
            x = 1.5 + .62 * (f - 13.5); j = clamp_((x + 1.0) / 5.0); z = 4 * 1.05 * j * (1 - j); q = group((x, 8.5, z), RW + 8, 1.0, e); p2 = group((0, 0, 0), 0, 1, q); man(p2, (.62 + .1 * j if 0 < j < 1 else f / 7) % 1, 'rein'); p2.rotation_euler = (0, math.radians(14 * (1 - 2 * j) if 0 < j < 1 else 0), 0)
            bpy.context.view_layer.update(); NOTE['funnel'] = seen(t2.matrix_world @ V((-1.38, 0, 2.8))); NOTE['steam'] = seen(t2.matrix_world @ V((-1.5, 0, .3))); NOTE['hoof'] = seen((x, 8.5, 0)); NOTE['z'] = z
def clamp_(x): return max(0, min(1, x))
N_ = dict(swing=8, throw=8, rein=8, trip=4, hat=8, red=8, dun=8, dark=8, mid=8, loco=8, leap=20)
def flat(e):      # no ground here: only the thing itself
    return e
import time, json
for part in PARTS:
    for f in (ONLY or range(N_.get(part, 1))): t0 = time.time(); build(part, f); bpy.context.view_layer.update(); shoot(f'{OUT}/{part}_{f}.png'); json.dump(NOTE, open(f'{OUT}/{part}_{f}_n.json', 'w')); print('did', part, f, round(time.time() - t0, 1), flush=True)
