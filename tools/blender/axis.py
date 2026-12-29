# The Axis of Aggression, chapter 24: a huge concrete coast fortress with two great guns, on a cold beach.
# blender -b -P tools/blender/axis.py -- OUT part frames scale samples    parts: land | fort | carrier | panzer | empire
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
from architect import slab, taper
from stalemate import round_
N = 8

def fort(f, e, A):
    # built facing -X with its long side toward us: a stepped bunker, an armoured dome, two barrels
    w = tau * f / N; on = max(A.go, A.wind * .6); c1 = mat('fc1', '#9ca098', .95); c2 = mat('fc2', '#80867f', .95); c3 = mat('fc3', '#b8b8a8', .95); dk = mat('fdk', '#343c44', .95); st = mat('fst', '#5c7074', .55, .3); st2 = mat('fst2', '#40525c', .55, .3); st3 = mat('fst3', '#84989c', .5, .3); rst = mat('rust', '#a0644c', .9); net = mat('net', '#6c7c50', 1); net2 = mat('net2', '#8c9464', 1); riv = mat('riv', '#a4b0ac', .6); r = random.Random(3)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); fire = mat('fire', '#ffe080', .4, emit=3 * A.go)
    # walls with sloping faces, courses of poured concrete, shell scars, iron doors
    taper('base', (.2, 0, 0), (5.4, 3.4), (5.0, 3.0), 1.25, c1, e, .06); taper('up', (.45, .1, 1.25), (4.3, 2.6), (3.9, 2.3), .60, c3, e, .06); [box('crs', (.2, -1.66 + z * .15, z), (5.3 - z * .3, .05, .035), c2, e) for z in (.36, .74, 1.10)]
    for x, z in ((-1.7, .55), (1.95, .72)): box('emb', (x, -1.60 + z * .14, z), (.70, .12, .24), dk, e, (-.15, 0, 0)); box('embf', (x, -1.63 + z * .14, z + .17), (.90, .16, .10), c3, e); box('embf', (x, -1.63 + z * .14, z - .17), (.90, .16, .10), c3, e)
    for i in range(7): x = r.uniform(-2.0, 2.5); z = r.uniform(.2, 1.05); crag((x, -1.66 + z * .16, z), r.uniform(.08, .15), dk if i % 2 else c2, e, i, (1.2, .35, 1), 10)
    for i in range(6): x = -2.0 + i * .82; box('rod', (x, -1.48, 1.34), (.03, .03, .22), rst, e, (0, .2 * (-1) ** i, 0))
    # the furnace door in the middle of the wall
    c = (-.45, -1.62, .74); ov.disc(e, c, .44, .60, -.14, .10, st2, 14); ov.disc(e, c, .001, .45, -.04, .06, hot, 14); ov.disc(e, c, .001, .24, -.07, .06, hot2, 12); [box('riv', (c[0] + .52 * math.cos(a), c[1] - .15, c[2] + .52 * math.sin(a)), (.07, .05, .07), riv, e) for a in [i * tau / 8 + .2 for i in range(8)]]; [box('bar', (c[0], c[1] - .10, c[2] + q), (2 * math.sqrt(.43 ** 2 - q * q), .04, .05), st2, e) for q in (-.16, .16)]
    # the turret: a riveted ring and a faceted dome, turning a touch toward us
    t = group((.35 + .10 * A.kick, .05, 1.85), 6 * A.wind - 3 * A.go + 1.2 * math.sin(w), 1, e); loft('ring', [(0, 0, 0, 1.42, 1.25), (0, 0, .20, 1.42, 1.25)], st2, seg=16, n=1, parent=t, smooth=False); loft('dome', [(0, 0, .18, 1.32, 1.16), (0, 0, .62, 1.26, 1.10), (.05, 0, .98, .92, .82), (.10, 0, 1.14, .40, .36)], st, seg=12, n=1, parent=t, smooth=False); [box('riv', (1.36 * math.cos(a), 1.20 * math.sin(a), .40), (.07, .07, .07), riv, t) for a in [math.pi + i * .24 for i in range(14)]]
    loft('hat', [(.45, -.2, 1.02, .26, .24), (.45, -.2, 1.22, .24, .22), (.45, -.2, 1.26, .08, .08)], st3, seg=8, n=1, parent=t, smooth=False); tube('mast', [V((.7, .3, 1.0)), V((.7, .3, 1.55))], .03, dk, t, 5, 1)
    up = .10 + .14 * A.wind - .02 * A.go + .10 * A.kick - .22 * A.hurt
    for s in (-1, 1):
        d = V((-1, -.10, up)).normalized(); o = V((-.95 + .32 * A.kick, s * .46 - .10, .52)); box('mant', (-1.16, s * .46 - .08, .50), (.30, .52, .56), st3, t, bevel=.04); G = lambda a, b, q0, q1, m: loft('gun', [tuple(o + d * a) + (q0, q0), tuple(o + d * b) + (q1, q1)], m, seg=10, n=1, parent=t, smooth=False)
        G(.05, 1.0, .20, .18, st2); G(.95, 2.25, .145, .12, st); G(2.2, 2.45, .17, .17, st2); G(1.0, 1.10, .20, .20, st3); loft('bore', [tuple(o + d * 2.451) + (.11, .11), tuple(o + d * 2.46) + (.01, .01)], dk, seg=8, n=1, parent=t, smooth=False)
        if A.go > .8: loft('fire', [tuple(o + d * q) + (k, k) for q, k in ((2.45, .12), (2.72, .36), (3.0, .26), (3.28, .02))], fire, seg=7, n=1, parent=t, smooth=False)
    # a scrap of camouflage net and sandbags on the roof
    cloth('net', lambda u, v: (1.35 + u * 1.25, -1.0 - .32 * v, 1.90 + .10 * math.sin(u * 9) - .95 * v + .06 * math.sin(v * 7 + u * 5)), 10, 8, net, e, .03); [crag((1.4 + r.random() * 1.1, -1.12 - .28 * v, 1.88 - .90 * v), .10, net2, e, i, (1.3, .5, .8), 8) for i, v in enumerate([r.random() for _ in range(12)])]
    bg = mat('bgf', '#b8a07c', .95); [loft('bag', [(x - .2, -1.05, z, .05, .05), (x - .12, -1.05, z, .13, .11), (x + .12, -1.05, z, .13, .11), (x + .2, -1.05, z, .05, .05)], bg, seg=7, n=1, parent=e, smooth=False) for x, z in ((-1.45, 1.94), (-1.05, 1.94), (-.65, 1.94), (-.25, 1.94))]

def carrier(e, f, A):
    # an aircraft carrier, bow toward -X: long flat deck, bridge on one side, planes parked on top
    w = tau * f / N; hl = mat('ch1', '#6c8088', .6, .2); hl2 = mat('ch2', '#506470', .6, .2); dk = mat('chd', '#2c3840', .9); wd = mat('chw', '#b89870', .95); wd2 = mat('chw2', '#947858', .95); wh = mat('chwh', '#e8e4d4', .8); up = mat('chu', '#98a8a8', .6, .2); red = mat('chr', '#8c4844', .9); pl = mat('plg', '#6c8460', .7); pl2 = mat('plg2', '#d8dcd0', .7); fire = mat('fire3', '#ffe080', .4, emit=3 * A.go)
    P = [(-4.4, .30), (-3.6, .62), (-1.5, .85), (2.6, .85), (4.0, .60)]
    vs = [(x + dx, s * y * k, z) for z, k, dx in ((-.4, .80, .35), (.15, .92, .15), (1.05, 1.0, 0)) for x, y in P for s in (-1, 1)]; n = len(P) * 2; ring = [2 * i for i in range(len(P))] + [2 * i + 1 for i in reversed(range(len(P)))]; mesh('hull', vs, [tuple(j * n + a for a in (ring[i], ring[(i + 1) % n], ring[(i + 1) % n] + n, ring[i] + n)) for j in range(2) for i in range(n)], hl, False, e)
    box('wl', (-.1, -.80, .16), (7.4, .05, .10), red, e, (0, 0, .015)); [box('port', (x, -.90, .72), (.13, .05, .13), dk, e) for x in (-2.6, -2.1, -1.6, -1.1, -.6, -.1, .4, .9, 1.4, 1.9, 2.4)]; box('bay', (.4, -.90, .42), (.9, .05, .30), dk, e)
    slab_ = [(-4.6, -.55), (4.4, -.98), (4.4, .98), (-4.6, .55)]; mesh('deck', [(x, y, z) for z in (1.10, 1.28) for x, y in slab_], [(3, 2, 1, 0), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], wd, False, e); [box('dkl', (-3.9 + i * .8, 0, 1.285), (.07, 1.5, .012), wd2, e) for i in range(11)]; box('edge', (0, -.80, 1.19), (8.9, .05, .10), wh, e, (0, 0, -.048)); [tube('brc', [V((x, -.86, .86)), V((x, -.92, 1.10))], .035, hl2, e, 4, 1) for x in (-2.4, -1.4, -.4, .6, 1.6, 2.6)]
    box('isl', (-.55, .50, 1.75), (1.5, .55, .95), up, e, bevel=.03); box('isl', (-.85, .50, 2.38), (.85, .50, .36), hl, e); box('win', (-.85, .24, 2.42), (.74, .03, .11), dk, e); box('win', (-.55, .21, 1.95), (1.2, .03, .10), dk, e); loft('fun', [(-.05, .50, 2.2, .26, .20), (.10, .50, 2.85, .24, .18)], hl2, seg=8, n=1, parent=e, smooth=False); loft('funt', [(.08, .50, 2.78, .27, .21), (.10, .50, 2.90, .27, .21)], dk, seg=8, n=1, parent=e, smooth=False); tube('mast', [V((-.95, .5, 2.5)), V((-.95, .5, 3.5))], .05, hl2, e, 5, 1); [box('yard', (-.95, .5, z), (.06, q, .05), hl2, e) for z, q in ((2.95, 1.0), (3.25, .6))]; box('dish', (-.95, .3, 3.5), (.10, .5, .28), wh, e)
    # deck planes, wings folded out, propellers toward the bow
    for i, x in enumerate((-3.7, -2.7, 1.3, 2.6)):
        q = group((x - .5 * A.go * (i == 0), -.15 + .05 * i, 1.32), 0, .95, e); q.rotation_euler.y = -.10; loft('fus', [(-.42, 0, .26, .10, .10), (-.30, 0, .26, .15, .14), (.10, 0, .28, .13, .13), (.62, 0, .32, .04, .05)], pl, seg=7, n=1, parent=q, smooth=False, side=(0, 1, 0)); box('wing', (-.12, 0, .22), (.28, 1.25, .05), pl, q); box('tail', (.55, 0, .33), (.16, .46, .04), pl, q); box('fin', (.56, 0, .45), (.18, .04, .24), pl2, q); box('can', (0, 0, .43), (.28, .13, .11), dk, q); a = f * 1.1; box('prop', (-.45, 0, .26), (.03, .05, .52), dk, q, (a, 0, 0)); [box('leg', (-.20, s * .28, .09), (.05, .05, .18), dk, q) for s in (-1, 1)]
    # side guns
    for x in (-1.9, 1.9): box('gt', (x, -.98, 1.0), (.34, .22, .20), hl2, e); d = V((-.9, -.42, .16 + .2 * A.wind)).normalized(); o = V((x, -1.05, 1.02)); tube('gb', [o, o + d * .55], .05, dk, e, 6, 1); A.go > .8 and loft('fire', [tuple(o + d * q) + (k, k) for q, k in ((.55, .04), (.72, .17), (.9, .10), (1.05, .01))], fire, seg=6, n=1, parent=e, smooth=False)

def panzer(e, f, A):
    # a boxy fast tank facing -X
    w = tau * f / N; gr = mat('pz', '#8c9080', .7); gr2 = mat('pz2', '#6c7468', .7); gr3 = mat('pz3', '#a8a890', .7); dk = mat('pzd', '#343838', .9); trk = mat('pzt', '#5c5854', .8); trk2 = mat('pzt2', '#a09888', .8); riv = mat('riv2', '#c0c0a8', .6); lamp = mat('lmp', '#ffe0a0', .4, emit=1); fire = mat('fire2', '#ffe080', .4, emit=3 * A.go); roll = .9 * A.go - .3 * A.wind if A.on else 0
    O = [(-1.75, .72), (-1.55, .88), (1.55, .86), (1.75, .62), (1.35, .12), (-1.25, .12)]
    for s in (-1, 1):
        for p, d in round_(O, .20, roll): a = -math.atan2(d.z, d.x); box('lnk', (p.x, s * .82, p.z), (.17, .42, .07), trk, e, (0, a, 0)); n_ = V((-d.z, 0, d.x)); n_ = n_ if n_.dot(p - V((0, 0, .5))) > 0 else -n_; box('lug', (p.x + n_.x * .05, s * .82, p.z + n_.z * .05), (.05, .44, .05), trk2, e, (0, a, 0))
        for x in (-.95, -.32, .32, .95): ov.disc(e, (x, s * 1.0, .32), .001, .24, -.06, .06, gr2, 12); ov.disc(e, (x, s * 1.03, .32), .001, .09, -.07, .07, gr3, 7)
        for x in (-1.45, 1.42): ov.disc(e, (x, s * .98, .62), .001, .20, -.06, .06, gr2, 10); ov.disc(e, (x, s * 1.02, .62), .001, .07, -.06, .06, gr3, 6)
        [ov.disc(e, (x, s * 1.0, .76), .001, .08, -.05, .05, gr3, 7) for x in (-.6, .1, .75)]; box('gua', (0, s * .84, .97), (3.3, .48, .06), gr3, e)
    b = group((0, 0, .010 * math.sin(w * 2)), 0, 1, e); slab('hull', [(-1.65, .40), (-1.72, .78), (-1.05, 1.10), (1.55, 1.12), (1.65, .50)], -.62, .62, gr, b); box('sup', (.10, 0, 1.18), (2.2, 1.36, .24), gr, b, bevel=.02); box('vis', (-1.02, -.25, 1.18), (.06, .32, .09), dk, b); box('lmp', (-1.50, -.45, 1.02), (.12, .13, .12), lamp, b); [box('riv', (x, -.70, 1.22), (.05, .04, .05), riv, b) for x in (-.8, -.4, 0, .4, .8)]; box('exh', (1.62, 0, .95), (.20, .8, .18), dk, b); box('kit', (1.15, -.45, 1.38), (.5, .32, .18), mat('kt', '#a08058', .95), b)
    t = group((.05 + .06 * A.kick, 0, 1.30), 10 * A.wind + 4 * A.go + 1.5 * math.sin(w), 1, b); loft('tur', [(.05, 0, 0, .72, .56), (.05, 0, .42, .60, .48), (.05, 0, .46, .5, .4)], gr, seg=7, n=1, parent=t, smooth=False); loft('cup', [(.30, 0, .42, .22, .20), (.30, 0, .64, .20, .18), (.30, 0, .67, .06, .06)], gr3, seg=8, n=1, parent=t, smooth=False); box('mnt', (-.62, 0, .22), (.24, .46, .30), gr2, t); d = V((-1, -.05, .03 + .06 * A.kick)).normalized(); o = V((-.70 + .16 * A.kick, 0, .24)); tube('gun', [o, o + d * 1.15], .06, dk, t, 7, 1); tube('gun', [o + d * 1.08, o + d * 1.25], .085, dk, t, 7, 1); None
    if A.go > .8: loft('fire', [tuple(o + d * q) + (k, k) for q, k in ((1.25, .06), (1.45, .24), (1.68, .15), (1.9, .01))], fire, seg=7, n=1, parent=t, smooth=False)

def lights():
    world('#6c8890', .9); sun((.80, .22, -.34), 4.4, '#ffdcb0', .03); sun((-.5, .6, -.4), 1.2, '#7ca8c0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#c8dcdc'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffd0a0')
def waterline(y): g_ = mesh('gq', [(-60, 5, -.12), (60, 5, -.12), (60, y, -.12), (-60, y, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); sand = [mat('sd%d' % i, c, 1) for i, c in enumerate(('#c4b48c', '#a89874', '#d4c49c'))]; wet = mat('wet', '#9c9078', .5); grass = mat('grs', '#7c8c5c', 1); clf = mat('clf', '#c8c0a4', 1); clf2 = mat('clf2', '#a4a08c', 1); irn = mat('irn', '#4c4444', .8); foam = mat('foam', '#f0f4ec', .8); rock = mat('rk', '#6c7474', .95)
            hs = lambda x, y: .07 * noise.noise(V((x * .5, y * .7, 0)))
            cloth('ground', lambda u, v: (lambda y: ((u - .5) * (14 + y * 1.5), y, hs((u - .5) * 40, y) - .12 * v ** 6))(3 + 15 * v), 170, 90, sand[0], None, .001)
            def sea(u, v): y = 17.6 + 170 * v ** 2; x = (u - .5) * (30 + y * 1.8); return (x, y, -.15 + .07 * noise.noise(V((x * .5, y * .9, 0))))
            cloth('sea', sea, 210, 120, mat('sea', '#2c6c74', .14), None, .001)
            for y0, a in ((17.7, .5), (18.8, .35), (20.6, .3)): cloth('foam', lambda u, v: (lambda x: (x, y0 + .35 * math.sin(x * .7 + y0) + a * (v - .5), -.06))(-16 + 32 * u), 90, 2, foam, None, .001)
            # white cliffs on the right, a low headland far left
            def cliff(x0, x1, y, h, m, sd): n = 70; X_ = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; H_ = [h * min(1, abs(x - x0) / 9 + .12) * (.85 + .22 * noise.noise(V((x * .25, sd, 0)))) for x in X_]; mesh('cl', [(x, y, -1) for x in X_] + [(x, y + 1, q) for x, q in zip(X_, H_)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False); mesh('clt', [(x, y + .9, q - .05) for x, q in zip(X_, H_)] + [(x, y + 2, q + .5) for x, q in zip(X_, H_)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], grass, False)
            cliff(2, 60, 58, 7.5, clf, 2); cliff(-70, -30, 95, 4, clf2, 7)
            # beach obstacles: crossed iron beams, wire, stones
            for i, (x, y) in enumerate(((-6.8, 14.2), (-5.2, 16.0), (-3.0, 15.2), (-1.2, 16.6), (6.6, 14.5), (8.4, 16.2), (-8.8, 16.4))):
                c = V((x, y, .42)); [tube('hog', [c - V(d) * .62, c + V(d) * .62], .055, irn, None, 4, 1) for d in ((.7, .2, .7), (-.7, .3, .65), (.1, -.8, .62))]
            for i in range(60): x = r.uniform(-9, 9); y = r.uniform(4.4, 16); q = r.uniform(.03, .10); crag((x, y, q * .2), q, rock if i % 3 == 0 else sand[1 + i % 2], None, i, (1.3, 1, .6), 8)
            for i in range(16): x = r.uniform(5, 9); y = r.uniform(9, 15); [tube('gr', [V((x + q * .06, y, 0)), V((x + q * .12, y, .3 + .1 * (q % 2)))], .02, grass, None, 4, 1, .004) for q in range(-2, 3)]
        elif part == 'fort':
            stage(k, sm, .2, 1, 600); lights(); point((1.2, 8.8, 3.0), 150, '#ffe8c8', .5); e = group((2.75 + .10 * A.hurt, 14.3, 0), 16, .98); fort(f, e, A); tilt(e, -1.2 * A.hurt, 0); point((2.2, 11.2, .9), 14 + 130 * max(A.wind * .6, A.go), '#ff9850', .2); catcher('#c4b48c')
        elif part == 'carrier':
            stage(k, sm, 0, .6); lights(); e = group((-6.7, 23.6, -.2), 14, 1.05); carrier(e, f, A); e.rotation_euler.x = .012 * math.sin(T) + .05 * A.hurt + .02 * A.kick; waterline(22.6)
        elif part == 'panzer':
            stage(k, sm, .1, .65); lights(); e = group((-1.05 - .12 * A.wind + .14 * A.kick + .08 * A.hurt, 11.0, 0), 22, .80); panzer(e, f, A); tilt(e, 2.5 * A.kick + 2 * A.hurt, 1.1); point((-2.4, 9.6, 1.4), 90 * A.go, '#ffc060', .2); catcher('#c4b48c')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='sun', arm='musket', hem=.56, trim='#8c5c3c', boot='#4c342c', legs='#b8a47c', hair='#7c5c40'); L = [dict(base, id='a', coat='#b89460', coat2='#a88c5c'), dict(base, id='b', coat='#a08050', coat2='#8c7448', beard=1, seed=5), dict(base, id='c', coat='#c4a06c', coat2='#a88c5c', seed=7)]
            pp.ranks(L, [(0, 3.35, 9.8), (1, 4.02, 9.5), (2, 4.65, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#c4b48c')
        shoot(f'{out}/{part}_{f}.png')
