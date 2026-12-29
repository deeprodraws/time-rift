# The Dividing Line, chapter 29: a huge tracked engine that unrolls barbed wire across a country.
# blender -b -P tools/blender/divider.py -- OUT part frames scale samples    parts: land | engine | cars | furnace | fort
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import overseer as ov
from architect import slab, taper
N = 8

def barb(p, q, m, m2, e, n=5, r=.026):
    p, q = V(p), V(q); tube('wr', [p.lerp(q, i / 4) - V((0, 0, .05 * math.sin(math.pi * i / 4))) for i in range(5)], r, m, e, 4, 1)
    for i in range(n): c = p.lerp(q, (i + .5) / n) - V((0, 0, .05 * math.sin(math.pi * (i + .5) / n))); shard(tuple(c + V((-.05, 0, -.08))), tuple(c + V((.05, 0, .08))), .022, m2, e, i); shard(tuple(c + V((.05, 0, -.08))), tuple(c + V((-.05, 0, .08))), .022, m2, e, i)

def engine(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); gr = mat('e1', '#5c7470', .75, .2); gr2 = mat('e2', '#40585c', .8, .2); gr3 = mat('e3', '#84988c', .7, .2); dk = mat('e4', '#262a34', .9); st = mat('e5', '#7c8490', .5, .35); st2 = mat('e6', '#585e70', .55, .35); rs = mat('e7', '#a85c40', .85); rs2 = mat('e8', '#7c4038', .9); wr = mat('e9', '#a09c98', .5, .4); wr2 = mat('e10', '#6c6470', .6, .35); yl = mat('e11', '#d0a048', .7)
    hot = mat('hot', '#ff7038', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe098', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on)
    roll = 1.6 * (f - 8) * .25 if A.on else 0; sh = .012 * math.sin(f * 2.4)
    # two caterpillar tracks, plate by plate
    for s in (-1, 1):
        y = s * .72; P = []
        for i in range(30):
            t = ((i + roll) / 30) % 1; L = 2 * 2.5 + 2 * math.pi * .46; d = t * L
            if d < 2.5: P.append((-1.25 + d, .06, 0))
            elif d < 2.5 + math.pi * .46: a = (d - 2.5) / .46; P.append((1.25 + .46 * math.sin(a), .52 - .46 * math.cos(a), -a))
            elif d < 5 + math.pi * .46: P.append((1.25 - (d - 2.5 - math.pi * .46), .98, math.pi))
            else: a = (d - 5 - math.pi * .46) / .46; P.append((-1.25 - .46 * math.sin(a), .52 + .46 * math.cos(a), math.pi - a))
        for i, (x, z, a) in enumerate(P): box('trk', (x, y, z), (.24, .58, .10), st2 if i % 2 else dk, e, (0, a, 0))
        slab('ti', [(-1.25, .14), (1.25, .14), (1.58, .52), (1.25, .90), (-1.25, .90), (-1.58, .52)], y - .20, y + .20, gr2, e); [ov.disc(e, (x, y - .26, .52 if abs(x) > 1 else .36), .001, .36 if abs(x) > 1 else .24, -.05, .05, st if abs(x) > 1 else gr3, 10) for x in (-1.25, -.62, 0, .62, 1.25)] if s < 0 else 0
    b = group((0, 0, sh), 0, 1, e); b.rotation_euler.y = math.radians(-1.5 * A.wind + 2.5 * A.go + 3 * A.hurt)
    taper('hul', (0, 0, 1.00), (2.70, 1.10), (2.40, .96), .44, gr, b); box('dek', (0, 0, 1.47), (2.60, 1.20, .10), gr3, b, bevel=.02); [box('riv', (-1.12 + .28 * i, -.55, 1.28), (.07, .05, .07), gr3, b) for i in range(9)]; [box('pl', (x, -.56, 1.16), (.06, .04, .30), gr2, b) for x in (-.7, .7)]
    # a dozer blade at the front, striped as a warning
    a = group((-1.62, 0, .52), 0, 1, b); a.rotation_euler.y = math.radians(6 * A.wind); slab('bld', [(-.10, -.44), (.06, -.40), (.16, .10), (.02, .52), (-.12, .50), (.02, .08)], -1.05, 1.05, st, a); [slab('bls', [(-.13, .24), (-.03, .24), (-.12, .48), (-.15, .48)], -1.0 + .5 * i, -.80 + .5 * i, yl, a) for i in range(5)]
    # the great spool: iron flanges, wound wire between, and the furnace for a hub
    c = (-.10, -.10, 2.50); sp = w * .125 + (1.1 * (f - 8) if A.on else 0); [box('cr', (c[0] + s * .62, y, 1.86), (.16, .14, .90), gr2, b, (0, s * -.42, 0)) for s in (-1, 1) for y in (-.62, .50)]
    ov.disc(b, c, .30, 1.10, -.06, .52, wr2, 22); [ov.disc(b, (c[0], c[1], c[2]), q, q + .07, -.18, .54, wr if i % 2 else wr2, 22) for i, q in enumerate((.60, .74, .88, 1.02))]
    for i in range(18): t = i * tau / 18 + sp; q = 1.10; p = V((c[0] + q * math.cos(t), c[1] - .10, c[2] + q * math.sin(t))); o = V((math.cos(t + .5), 0, math.sin(t + .5))) * .15; shard(tuple(p), tuple(p + o), .035, wr, b, i); shard(tuple(p + V((0, .3, 0))), tuple(p + V((0, .3, 0)) + V((math.cos(t - .5), 0, math.sin(t - .5))) * .15), .035, wr2, b, i)
    for i in range(6): t = i * tau / 6 + sp; d = V((math.cos(t), 0, math.sin(t))); tube('spk', [V(c) + d * .46 + V((0, -.24, 0)), V(c) + d * 1.02 + V((0, -.24, 0))], .055, rs, b, 5, 1)
    ov.disc(b, c, .98, 1.10, -.30, -.16, rs2, 22); ov.disc(b, c, .40, .56, -.36, -.10, st, 14); ov.disc(b, c, .001, .42, -.28, -.20, hot, 14); ov.disc(b, c, .001, .22, -.33, -.27, hot2, 12); [box('gr', (c[0], c[1] - .35, c[2] + q), (2 * math.sqrt(.40 ** 2 - q * q), .04, .05), st2, b) for q in (-.15, .15)]
    # cab and stacks behind, and the post hammer on a boom in front with wire running over it
    box('cab', (1.02, .02, 1.92), (.56, .90, .82), gr, b, bevel=.03); box('cr', (1.02, .02, 2.37), (.70, 1.04, .10), gr3, b); box('cw', (1.02, -.44, 2.08), (.38, .05, .26), dk, b); [box('cb', (1.02 + q, -.47, 2.08), (.03, .02, .26), st, b) for q in (-.09, .09)]
    for i, (x, h) in enumerate(((1.42, 2.85), (1.42 + .0, 2.6))): y = .30 - .5 * i; loft('stk', [(x, y, 1.45, .10, .10), (x, y, h - .1, .09, .09), (x, y, h - .08, .13, .13), (x, y, h, .12, .12)], st2, seg=8, n=1, parent=b, smooth=False)
    bt = V((-1.02, -.20, 1.50)); tp = V((-1.98 + .10 * A.wind, -.30, 2.76 + .16 * A.wind)); [tube('bm', [bt + V((0, s, 0)), tp + V((0, s * .5, 0))], .07, yl, b, 5, 1) for s in (-.16, .16)]; [tube('bx', [bt.lerp(tp, t) + V((0, -.14 * s, 0)), bt.lerp(tp, t + .2) + V((0, .14 * s, 0))], .035, yl, b, 4, 1) for t, s in ((.1, 1), (.35, -1), (.6, 1))]; ov.disc(b, tuple(tp + V((0, -.05, 0))), .001, .17, -.12, .12, st, 10)
    hz = 1.62 + .74 * A.wind - .66 * A.go + .04 * math.sin(w) + .2 * A.hurt; [tube('gd', [V((tp.x - .16, -.30 + s * .13, 2.72)), V((tp.x - .16, -.30 + s * .13, .72))], .035, st2, b, 4, 1) for s in (-1, 1)]; box('ham', (tp.x - .16, -.30, hz), (.34, .42, .44), st, b, bevel=.04); box('hst', (tp.x - .16, -.52, hz), (.35, .02, .10), yl, b); tube('cbl', [tp, V((tp.x - .16, -.30, hz + .2))], .02, dk, b, 4, 1)
    tube('lin', [V((c[0] - .4, -.3, c[2] + 1.02)), tp + V((0, -.1, .17)), V((tp.x - .20, -.45, 1.2))], .025, wr, b, 4, 1)

def fence(e, x0, y0, x1, y1, n, m, m2, wd):
    P = [V((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 0)) for i in range(n + 1)]
    for i, p in enumerate(P):
        k = p.y / 14; box('pst', tuple(p + V((0, 0, .62))), (.13 * k ** .5, .13, 1.24), wd, e, (0, .05 * math.sin(i * 7), 0))
        if i < n: [barb(p + V((0, 0, z)), P[i + 1] + V((0, 0, z)), m, m2, e, 4, .024 * k ** .5) for z in (.34, .72, 1.10)]

def car(e, x, y, m, gl, ty, ch, yaw=0, k=1):
    g = group((x, y, 0), yaw, k, e); slab('cbd', [(-.80, .20), (.80, .20), (.82, .46), (.52, .52), (-.48, .52), (-.82, .44)], -.33, .33, m, g); slab('ctp', [(-.42, .50), (.44, .50), (.30, .78), (-.24, .78)], -.28, .28, m, g); slab('cgl', [(-.33, .53), (.35, .53), (.25, .72), (-.18, .72)], -.30, .30, gl, g); box('cpi', (.03, -.305, .62), (.05, .02, .22), m, g); [ov.disc(g, (q, s * .32, .18), .001, .18, -.05, .05, ty, 10) for q in (-.50, .50) for s in (-1, 1)]; [ov.disc(g, (q, -.375, .18), .001, .08, -.02, .02, ch, 6) for q in (-.50, .50)]; box('cbm', (-.83, 0, .26), (.05, .62, .08), ch, g); box('clt', (-.82, -.20, .38), (.05, .12, .09), ch, g)
    return g

def cars(f, e, A):
    # a saw-roofed car works with an open door; finished cars roll down the ramp
    w = tau * f / N; wl = mat('a1', '#d8d0b8', .95); wl2 = mat('a2', '#a8a098', .95); rf = mat('a3', '#58889c', .8); rf2 = mat('a4', '#3c6880', .85); gl = mat('a5', '#c8ecec', .4, emit=.25 + .5 * A.on); dk = mat('a6', '#282c3c', .95); rd = mat('a7', '#c04c44', .6); bl = mat('a8', '#e0b050', .6); cg = mat('a9', '#34445c', .3); ty = mat('a10', '#282830', .95); ch = mat('a11', '#dce0d8', .4, .3); bk = mat('a12', '#a86450', .95); gy = mat('a13', '#7c7c84', .95); lt = mat('a14', '#ffe8a0', .4, emit=1.2 + 1.6 * A.on)
    box('wal', (0, .6, .86), (4.7, 1.6, 1.72), wl, e); box('wb', (0, -.22, .14), (4.76, .08, .28), wl2, e)
    for i in range(4): x = -2.35 + 1.175 * i; slab('saw', [(x, 1.70), (x + 1.175, 1.70), (x + 1.175, 1.80), (x + .10, 2.34), (x, 2.34)], -.26, 1.5, rf if i % 2 else rf2, e); slab('sgl', [(x + .10, 1.80), (x + .22, 1.80), (x + .22, 2.16), (x + .10, 2.22)], -.30, -.25, gl, e)
    box('dor', (-.95, -.22, .74), (1.75, .06, 1.36), dk, e); box('dfr', (-.95, -.25, 1.47), (1.95, .10, .12), rd, e); [box('dl', (-1.6 + .43 * i, -.10, 1.32), (.22, .10, .06), lt, e) for i in range(4)]; [box('win', (.62 + .52 * i, -.23, 1.02), (.36, .05, .52), gl, e) for i in range(4)]; [box('wfr', (.62 + .52 * i, -.27, 1.02), (.04, .03, .52), wl2, e) for i in range(4)]
    loft('chm', [(1.9, .9, 1.5, .24, .24), (1.9, .9, 2.95, .17, .17)], bk, seg=9, n=1, parent=e, smooth=False); loft('chb', [(1.9, .9, 2.62, .20, .20), (1.9, .9, 2.80, .20, .20)], wl, seg=9, n=1, parent=e, smooth=False)
    slab('rmp', [(-2.9, 0), (-.1, 0), (-.1, .14), (-1.6, .14)], -1.25, -.25, gy, e); s = .55 * A.go - .12 * A.wind
    a = car(e, -1.15 - s, -.72, rd, cg, ty, ch, 0, .98); a.location.z = .13; car(e, .95 - s * .4 + .02 * A.hurt, -.80, bl, cg, ty, ch, 0, .98)

def furnace(f, e, A):
    # a backyard clay furnace in a pole frame, with a box bellows and a heap of scrap pots
    w = tau * f / N; on = max(A.go, A.wind * .7); cl = mat('f1', '#b88460', .98); cl2 = mat('f2', '#94644c', .98); cl3 = mat('f3', '#d0a078', .98); dk = mat('f4', '#2c2428', .95); po = mat('f5', '#a08050', .95); po2 = mat('f6', '#745838', .95); ir = mat('f7', '#5c6470', .6, .3); ir2 = mat('f8', '#848c90', .6, .3); fr = mat('f9', '#ff8030', .4, emit=1.4 + .3 * math.sin(w * 2) + 1.6 * on); fr2 = mat('f10', '#ffd870', .4, emit=1.8 + 1.8 * on); r = random.Random(3)
    loft('bas', [(0, 0, 0, .98, .80), (0, 0, .20, .92, .76)], cl2, seg=10, n=1, parent=e, smooth=False); loft('fur', [(0, 0, .16, .80, .66), (0, 0, .62, .74, .62), (0, 0, 1.10, .60, .52), (0, 0, 1.56, .42, .38), (0, 0, 1.76, .38, .34)], cl, seg=10, n=1, parent=e, smooth=False); loft('lip', [(0, 0, 1.72, .46, .42), (0, 0, 1.88, .44, .40)], cl3, seg=10, n=1, parent=e, smooth=False); loft('mth', [(0, 0, 1.86, .34, .30), (0, 0, 1.90, .33, .29)], fr, seg=10, n=1, parent=e, smooth=False)
    [loft('hop', [(0, 0, z, q, q * .84), (0, 0, z + .07, q, q * .84)], po2, seg=10, n=1, parent=e, smooth=False) for z, q in ((.56, .79), (1.06, .65), (1.44, .51))]; [crag((.64 * math.cos(a) , -.60 - .02 * i, .34 + .18 * i), .10, cl2, e, i, (1.4, .5, .8), 9) for i, a in enumerate((2.2, .8, 2.0))]
    slab('mou', [(-.26, .20), (.26, .20), (.26, .48), (.14, .64), (-.14, .64), (-.26, .48)], -.80, -.56, dk, e); slab('mfr', [(-.19, .22), (.19, .22), (.19, .44), (.10, .56), (-.10, .56), (-.19, .44)], -.83, -.79, fr, e); slab('mf2', [(-.10, .22), (.10, .22), (.06, .40), (-.06, .40)], -.85, -.82, fr2, e); box('run', (-.10, -1.05, .10), (.20, .56, .10), fr2 if A.on else fr, e); box('trg', (-.10, -1.05, .05), (.34, .62, .10), ir, e)
    for x in (-1.02, 1.02): [tube('pol', [V((x, y, 0)), V((x * .72, y * .8, 2.08))], .05, po, e, 6, 1) for y in (-.62, .62)]
    [tube('bar', [V((-1.0, y, 1.26)), V((1.0, y, 1.26))], .045, po, e, 6, 1) for y in (-.62, .62)]; [tube('bar', [V((-.90, y, 1.94)), V((.90, y, 1.94))], .045, po2, e, 6, 1) for y in (-.52, .52)]
    k = .26 * math.sin(w) if not A.on else .30 * math.cos(f * 2.1); box('bel', (1.72, -.10, .42), (.98, .60, .62), po, e, bevel=.03); [box('bln', (1.72, -.41, .22 + .2 * i), (1.0, .03, .04), po2, e) for i in range(3)]; tube('pip', [V((1.24, -.10, .30)), V((.70, -.10, .34))], .09, ir, e, 7, 1); tube('hnd', [V((2.18, -.10, .46)), V((2.62 + k, -.10, .46))], .04, po2, e, 5, 1); box('hg', (2.64 + k, -.10, .46), (.08, .34, .10), po2, e)
    for i in range(9):      # scrap: pots, pans and lids piled by the furnace
        x = -1.62 + r.uniform(-.42, .42); y = -.35 + r.uniform(-.25, .25); z = .12 + .13 * (i // 3); q = r.uniform(.14, .22); loft('pot', [(x, y, z, q * .8, q * .8), (x, y, z + q * .9, q, q), (x, y, z + q * .92, q * .82, q * .82), (x, y, z + .06, q * .6, q * .6)], ir if i % 3 else ir2, seg=9, n=1, parent=e, smooth=False)
    if A.on: flames([(-.10, 0, 1.86, .24 + .16 * on), (.12, .02, 1.86, .20 + .14 * on)], f, N, e)
    else: flames([(0, 0, 1.86, .17)], f, N, e)

def fort(f, e, A):
    # a hill fort: a log and earth bunker ringed with sandbags, one field gun pointing out of it
    ol = mat('b1', '#6c7c58', .85); ol2 = mat('b2', '#4c5c48', .9); dk = mat('b3', '#28282c', .95); lg = mat('b4', '#94704c', .95); lg2 = mat('b5', '#6c4c3c', .95); sb = [mat('sb%d' % i, c, 1) for i, c in enumerate(('#c0ac80', '#a89470', '#ccb890'))]; ea = mat('b6', '#84784c', 1); st = mat('b7', '#6c747c', .5, .3); r = random.Random(8)
    box('bk', (.55, .75, .62), (1.9, 1.0, 1.24), lg2, e); [tube('lg', [V((-.45, .20, .12 + .22 * i)), V((1.55, .20, .12 + .22 * i))], .115, lg if i % 2 else lg2, e, 7, 1) for i in range(6)]; box('slt', (.62, .07, .80), (1.10, .06, .22), dk, e); [tube('rl', [V((-.60 + .30 * i, -.02, 1.36)), V((-.60 + .30 * i, 1.4, 1.42))], .12, lg, e, 6, 1) for i in range(8)]; crag((.5, .75, 1.50), .95, ea, e, 4, (1.25, .75, .34), 15); [crag((.5 + q, .45, 1.60), .22, mat('b8', '#6c8450', 1), e, i, (1.3, 1, .7), 9) for i, q in enumerate((-.7, -.1, .5, .9))]
    for j in range(3):
        for i in range(7 - j): x = -1.10 + .36 * i + .18 * j + r.uniform(-.02, .02); box('bag', (x + .18, -.62 + .02 * j, .12 + .20 * j), (.35, .32, .19), sb[r.randrange(3)], e, (r.uniform(-.05, .05), r.uniform(-.06, .06), r.uniform(-.08, .08)), .06)
    g = group((-.72 + .16 * A.kick, -.10, .92), 0, 1, e); g.rotation_euler.y = math.radians(10 + 5 * A.wind - 2 * A.go + 5 * A.kick - 12 * A.hurt); slab('shl', [(-.34, -.42), (-.24, -.42), (-.12, .48), (-.22, .48)], -.52, .52, ol, g); box('shb', (-.28, -.53, .02), (.06, .03, .7), ol2, g); loft('brl', [(.35, 0, 0, .14, .14), (-.50, 0, 0, .12, .12), (-1.34, 0, 0, .085, .085)], ol2, seg=8, n=1, parent=g, smooth=False); loft('mz', [(-1.30, 0, 0, .13, .13), (-1.52, 0, 0, .13, .13), (-1.525, 0, 0, .07, .07)], st, seg=8, n=1, parent=g, smooth=False); tube('rc', [V((.2, 0, .18)), V((-.72, 0, .15))], .07, ol, g, 6, 1)
    ov.disc(e, (-.62, -.42, .42), .001, .42, -.06, .06, dk, 12); ov.disc(e, (-.62, -.50, .42), .001, .22, -.03, .03, ol, 8)
    if A.go > .8: loft('fire', [(-q, 0, 0, k_, k_) for q, k_ in ((1.52, .08), (1.72, .28), (1.96, .20), (2.2, .02))], mat('fire', '#ffe080', .4, emit=3), seg=7, n=1, parent=g, smooth=False)

def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#90b0b0', .9); sun((.76, .28, -.44), 4.0, '#fff0c8', .04); sun((-.5, .6, -.4), 1.1, '#78b0b8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 210, '#d0e4e0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1000, '#ffecb8')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(23); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); hs = lambda x, y: .08 * noise.noise(V((x * .5, y * .7, 0))); gs = [mat('gs%d' % i, c, 1) for i, c in enumerate(('#8ca468', '#789458', '#a0b074'))]; wt = mat('pwt', '#b8d8cc', .35); mud = mat('mud', '#8c7c58', 1); wd = mat('fwd', '#6c5848', .95); w1 = mat('fw1', '#84888c', .5, .3); w2 = mat('fw2', '#5c6068', .6, .3)
            cloth('soil', lambda u, v: ((u - .5) * (30 + 190 * v ** 2), 2 + 26 * v + 100 * v ** 3, hs((u - .5) * 30, 2 + 26 * v) - .02), 80, 60, gs[0], None, .001)
            # flooded rice fields between low banks
            for i in range(40):
                y = 19 + (i // 8) * 4.4; x = (-17 + (i % 8) * 5 + (i // 8) * 1.4) * y / 19; q = 2.1 * y / 19; mesh('pad', [(x - q, y - 1.6, .10), (x + q, y - 1.6, .10), (x + q * 1.05, y + 1.6, .10), (x - q * .95, y + 1.6, .10)], [(0, 1, 2, 3)], wt, False); box('bnk', (x, y - 1.75, .12), (q * 2.1, .22, .24), mud)
                if i % 3: [box('rce', (x + r.uniform(-.8, .8) * q, y - 1.2 + r.uniform(0, 2), .26), (.10, .06, .34), gs[1]) for _ in range(7)]
            fence(None, -9.4, 13.4, 1.4, 14.6, 9, w1, w2, wd); fence(None, 3.6, 16, 11, 38, 6, w1, w2, wd)
            hl = [mat('hl%d' % i, c, 1) for i, c in enumerate(('#7ca48c', '#8cb4a4', '#a4c4b8'))]
            for y, H, m, sd in ((72, 8, hl[0], 3), (110, 17, hl[1], 9), (160, 30, hl[2], 14)): cloth('hill', lambda u, v: ((u - .5) * y * 1.7, y + 12 * v, H * v ** .5 * (.30 + .85 * abs(noise.noise(V((u * 9, sd, 0)))) ** .8 + .12 * noise.noise(V((u * 30, sd, 0))))), 130, 8, m, None, .001)
            # a far city by the water, tall and pale
            for i in range(17): x = 24 + i * 3.0; h = r.choice((8, 11, 14, 19, 9)); box('twr', (x, 104, h / 2), (r.uniform(1.8, 2.8), 2, h), hl[2] if i % 2 else hl[1])
        elif part == 'engine':
            stage(k, sm, .2, 1, 600); lights(); point((1.4, 8.8, 3.0), 140, '#fff0d0', .5); e = group((2.60 - .06 * A.go + .08 * A.hurt, 13.6, 0), 10, .98); engine(f, e, A); tilt(e, 1.0 * A.hurt, 0); point((2.2, 11.2, 2.3), 14 + 130 * on_(A), '#ff9058', .2); catcher('#8ca468')
        elif part == 'cars':
            stage(k, sm, 0, .6); lights(); e = group((-4.6, 17.0, 0), 6, .96); cars(f, e, A); tilt(e, .8 * A.hurt, 0); catcher('#8ca468')
        elif part == 'furnace':
            stage(k, sm, .1, .66); lights(); e = group((-1.62 + .06 * A.hurt, 11.0, 0), 6, .78); furnace(f, e, A); tilt(e, 1.8 * A.hurt, 1.0); point((-1.6, 9.6, .8), 16 + 60 * A.on, '#ff9040', .2); catcher('#8ca468')
        else:
            stage(k, sm, .5, 1); lights(); e = group((4.12 + .06 * A.hurt, 10.1, 0), 8, .66); fort(f, e, A); tilt(e, 1.6 * A.hurt, .9); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#8ca468')
        shoot(f'{out}/{part}_{f}.png')
