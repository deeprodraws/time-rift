# The Iron General, chapter 27: the presidential palace itself, plated in iron and wearing an officer's cap.
# blender -b -P tools/blender/general.py -- OUT part frames scale samples    parts: land | palace | mural | train | junta
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
from architect import slab, taper
N = 8

def palace(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); wl = mat('p1', '#ecdcc0', .95); wl2 = mat('p2', '#c8ac8c', .95); wl3 = mat('p3', '#fcf0d8', .95); ir = mat('p4', '#5c6c70', .55, .3); ir2 = mat('p5', '#40505c', .55, .3); ir3 = mat('p6', '#8ca0a0', .5, .3); dk = mat('p7', '#2c2830', .95); ol = mat('p8', '#64744c', .85); ol2 = mat('p9', '#4c5c40', .85); ol3 = mat('p10', '#8c9860', .85); gd = mat('p11', '#e0b048', .45, .3); gd2 = mat('p12', '#a87834', .5, .3); vis = mat('p13', '#242430', .25); red = mat('p14', '#a8443c', .85); blu = mat('p15', '#44688c', .85)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on)
    # steps and an arcade along the ground floor, the middle arch barred
    [box('stp', (0, -1.15 + .14 * i, .06 + .11 * i), (3.7 - .16 * i, 2.0 - .2 * i, .12), wl2 if i % 2 else wl3, e) for i in range(3)]; box('gf', (0, .1, .92), (3.2, 1.7, 1.20), wl, e, bevel=.02)
    for x in (-1.12, -.40, .40, 1.12) if 0 else (-1.18, 0, 1.18): slab('arc', [(x - .27, .32), (x + .27, .32), (x + .27, .92), (x + .19, 1.12), (x, 1.21), (x - .19, 1.12), (x - .27, .92)], -.80, -.74, dk, e); [box('irb', (x + q, -.80, .72), (.05, .05, .78), ir3 if x == 0 else ir, e) for q in (-.15, 0, .15)]
    [loft('col', [(x, -.90, .32, .11, .11), (x, -.90, .40, .085, .085), (x, -.90, 1.22, .075, .075), (x, -.90, 1.34, .12, .12)], wl3, seg=8, n=1, parent=e, smooth=False) for x in (-1.52, -.60, .60, 1.52)]; box('bal', (0, -.92, 1.44), (3.5, .52, .16), wl3, e, bevel=.02); [box('bls', (x * .19, -1.12, 1.62), (.07, .07, .24), wl3, e) for x in range(-8, 9)]; box('blr', (0, -1.12, 1.76), (3.3, .11, .07), wl, e)
    # upper floor plated with riveted iron: this is the chest, with a coat front, gold braid and medals
    b = group((0, .05, 1.50), 0, 1, e); b.rotation_euler.x = .008 * math.sin(w) + .03 * A.kick; box('uf', (0, 0, .58), (2.9, 1.5, 1.18), ol, b, bevel=.03); [box('sea', (x, -.76, .58), (.05, .04, 1.14), ol2, b) for x in (-.98, .98)]; [box('btn', (s * .74, -.78, z), (.10, .05, .10), gd, b) for s in (-1, 1) for z in (.26, .54, .82)]; [tube('brd', [V((-1.30, -.78, .98 - .06 * i)), V((-1.02, -.80, .72 - .10 * i)), V((-.62, -.80, .86 - .04 * i))], .03, gd, b, 5, 3) for i in range(2)]
    for i, m in enumerate((red, blu, gd)): x = .98 + .17 * i - .12; box('rib', (x, -.79, .86), (.13, .04, .16), m, b); ov.disc(b, (x, -.80, .70), .001, .07, -.03, .03, gd, 7)
    # the star furnace between the coat lapels
    c = (0, -.84, .67); star = [(c[0] + q * math.sin(a), c[2] + q * math.cos(a)) for i in range(16) for a in [i * tau / 16] for q in [.66 if i % 2 == 0 else .50]]; slab('str', star, -.90, -.76, gd2, b); ov.disc(b, c, .38, .52, -.12, .06, gd, 14); ov.disc(b, c, .001, .40, -.06, .04, hot, 14); ov.disc(b, c, .001, .21, -.09, .04, hot2, 12); [box('gr', (c[0], c[1] - .10, c[2] + q), (2 * math.sqrt(.38 ** 2 - q * q), .04, .05), ir2, b) for q in (-.14, .14)]
    # shoulders with gold fringe, and a heavy gun for each arm
    for s in (-1, 1):
        a = group((s * 1.56, -.36, .92), 0, 1, b); k = 1 if s < 0 else .5; box('shd', (0, 0, .10), (.66, .80, .16), gd, a, bevel=.03); [box('frg', (-.27 + .135 * i, -.40, -.05), (.07, .06, .18), gd2 if i % 2 else gd, a) for i in range(5)]
        a.rotation_euler.y = math.radians(2 * math.sin(w + s) + 16 * A.wind * k - 6 * A.go * k + 10 * A.kick * k - 14 * A.hurt - 8); box('sho', (0, 0, -.14), (.50, .62, .42), ir, a, bevel=.04); box('brc', (-.36, 0, -.18), (.42, .46, .40), ir3, a, bevel=.03); r_ = .14 * A.kick
        G = lambda x0, x1, q0, q1, m: loft('gun', [(-x0 + r_, 0, -.18, q0, q0), (-x1 + r_, 0, -.18, q1, q1)], m, seg=9, n=1, parent=a, smooth=False)
        if s < 0:
            G(.50, 1.25, .165, .14, ir2); G(.80, .90, .19, .19, gd2); G(1.20, 1.42, .18, .18, ir); G(1.421, 1.43, .11, .11, dk)
            if A.go > .8: loft('fire', [(-q + r_, 0, -.18, k_, k_) for q, k_ in ((1.43, .10), (1.66, .32), (1.94, .22), (2.2, .02))], mat('fire', '#ffe080', .4, emit=3), seg=7, n=1, parent=a, smooth=False)
        else: box('cf', (.10, 0, -.56), (.36, .46, .44), ol2, a); box('cfg', (.10, 0, -.76), (.40, .50, .10), gd, a)
    # a stiff collar and the great peaked cap in place of a roof
    taper('cl', (0, -.02, 1.17), (1.60, 1.20), (1.36, 1.06), .20, red, b); box('fc', (0, 0, 1.50), (1.30, 1.02, .34), ir, b, bevel=.03); [box('sl', (x, -.53, 1.50), (.10, .04, .20), dk, b) for x in (-.42, -.21, 0, .21, .42)]
    h = group((0, 0, 1.62), 0, 1, b); h.rotation_euler = (math.radians(4 * A.wind - 7 * A.go + 8 * A.hurt + math.sin(w)), math.radians(-3 * A.go + 5 * A.hurt), 0)
    loft('bnd', [(0, 0, 0, .78, .64), (0, 0, .20, .80, .66)], ol2, seg=14, n=1, parent=h, smooth=False); loft('brd2', [(0, 0, .15, .82, .68), (0, 0, .21, .82, .68)], gd, seg=14, n=1, parent=h, smooth=False); loft('cap', [(0, 0, .20, .80, .66), (0, .04, .42, 1.12, .92), (0, .08, .54, 1.08, .88), (0, .12, .60, .5, .4)], ol, seg=14, n=1, parent=h, smooth=False); loft('cpr', [(0, .03, .38, 1.13, .94), (0, .04, .44, 1.14, .95)], ol3, seg=14, n=1, parent=h, smooth=False)
    n = 9; P = [(-math.pi + .35 + (math.pi - .70) * i / n) for i in range(n + 1)]; vs = [(q * .80 * math.cos(a), q * .66 * math.sin(a) - d, z) for q, d, z in ((1, 0, .06), (1.18, .24, -.08), (1.18, .24, -.13), (1, 0, .0)) for a in P]; mesh('pk', vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, ((j + 1) % 4) * (n + 1) + i + 1, ((j + 1) % 4) * (n + 1) + i) for j in range(4) for i in range(n)], vis, False, h)
    slab('bdg', [(.17 * math.sin(i * tau / 8) * (1.15 if i % 2 == 0 else .7), .36 + .17 * math.cos(i * tau / 8) * (1.15 if i % 2 == 0 else .7)) for i in range(8)], -1.00, -.90, gd, h)

def mural(e, f, A):
    # a long plastered wall painted with a sunrise, hills, a field and marching banners
    w = tau * f / N; on = max(A.go, A.wind * .6); pl = mat('m1', '#dcb890', .95); pl2 = mat('m2', '#b48460', .95); cp = mat('m3', '#c87854', .95); M = lambda n, c, g=.0: mat('mu' + n, c, .95, emit=g * on)
    sun_ = M('s', '#f0b440', 2.2); ray = M('r', '#e07c40', 1.2); hil = M('h', '#4c8078', .25); hil2 = M('g', '#6c9c64', .25); fld = M('f', '#a8a84c', .3); red = M('b', '#b8443c', .7); ink = M('k', '#4c3440'); sky = M('y', '#e8d0a0', .4); r = random.Random(4)
    lean = 5 * A.hurt; e2 = group((0, 0, 0), 0, 1, e); e2.rotation_euler.x = math.radians(lean); L = 2.75; H = 2.35
    box('wal', (0, .16, H / 2), (2 * L + .2, .34, H), pl, e2); box('bas', (0, .10, .16), (2 * L + .4, .50, .32), pl2, e2); [box('til', (-L + .10 + i * (2 * L - .2) / 10, .12, H + .06), (.46, .56, .13), cp, e2, (0, 0, 0), .03) for i in range(11)]; Y = lambda i: -.02 - .012 * i
    box('sk', (0, Y(0), 1.34), (2 * L - .3, .03, 1.86), sky, e2)
    q = lambda x, z: (max(-L + .16, min(L - .16, x)), max(.44, min(2.24, z)))
    for i in range(9):
        a = math.pi * (i + .5) / 9; g = 1 + .06 * math.sin(w + i) + .12 * on; d = .13; slab('ry', [q(-.6 + .62 * math.cos(a - d * .6), .98 + .62 * math.sin(a - d * .6)), q(-.6 + 2.5 * g * math.cos(a - d), .98 + 2.5 * g * math.sin(a - d)), q(-.6 + 2.5 * g * math.cos(a + d), .98 + 2.5 * g * math.sin(a + d)), q(-.6 + .62 * math.cos(a + d * .6), .98 + .62 * math.sin(a + d * .6))], Y(2), Y(1), ray, e2)
    slab('sn', [(-.6 + .56 * math.cos(i * tau / 14), .98 + .56 * math.sin(i * tau / 14)) for i in range(14)], Y(3), Y(2), sun_, e2)
    slab('h1', [(-L + .16, .44), (-L + .16, 1.10), (-2.05, 1.52), (-1.5, 1.00), (-1.1, .86), (-.5, .44)], Y(4), Y(3), hil, e2); slab('h2', [(-.2, .44), (.45, .92), (1.0, 1.34), (1.45, 1.02), (1.95, 1.50), (L - .16, 1.05), (L - .16, .44)], Y(4), Y(3), hil, e2); slab('h3', [(-1.5, .44), (-.9, .78), (0, .88), (.9, .74), (1.5, .44)], Y(5), Y(4), hil2, e2); slab('fd', [(-L + .16, .44), (-L + .16, .66), (-1, .56), (0, .62), (1.2, .55), (L - .16, .68), (L - .16, .44)], Y(6), Y(5), fld, e2)
    for i, x in enumerate((1.05, 1.60, 2.15)): box('pol', (x, Y(6), 1.12), (.05, .03, 1.25), ink, e2); slab('bn', [(x, 1.36), (x, 1.76), (x - .46, 1.68 + .05 * math.sin(w + i)), (x - .38, 1.53), (x - .46, 1.40)], Y(7), Y(6), red, e2)
    for x in (-2.35, -2.0, -1.65): box('st', (x, Y(6), .86), (.05, .03, .74), hil2, e2); [slab('lf', [(x, z), (x + s * .20, z + .20), (x + s * .05, z + .10)], Y(7), Y(6), hil2, e2) for z in (.72, .94) for s in (-1, 1)]; slab('ear', [(x - .06, 1.16), (x + .06, 1.16), (x + .05, 1.40), (x, 1.47), (x - .05, 1.40)], Y(7), Y(6), sun_, e2)
    [crag((r.uniform(-2.6, 2.6), -.05, r.choice((.36, .42, 2.28, 2.2))), r.uniform(.08, .15), pl2, e2, i, (1.4, .3, .8), 9) for i in range(9)]

def train(e, f, A):
    # a little plantation engine facing -X, pulling one flat car heaped with green bananas
    w = tau * f / N; bk = mat('t1', '#3c4450', .55, .3); bk2 = mat('t2', '#5c6874', .5, .3); rd = mat('t3', '#b04c3c', .7); br = mat('t4', '#d8a848', .4, .4); wd = mat('t5', '#946844', .95); wd2 = mat('t6', '#6c4830', .95); ba = mat('t7', '#a8b848', .8); ba2 = mat('t8', '#d8c44c', .8); ba3 = mat('t9', '#74903c', .85); dk = mat('t10', '#28242c', .9); lamp = mat('lmp', '#ffe8a8', .4, emit=1.6 + 2 * A.on); r = random.Random(6); ph = w + (1.2 * A.go if A.on else 0); sh = .06 * A.on * math.sin(f * 2.6)
    b = group((sh, 0, 0), 0, 1, e)
    for x, q in ((-1.55, .20), (-1.0, .30), (-.30, .30)):
        for s in (-1, 1): ov.spoked(b, (x, s * .40, q), q, ph, rd, bk2, 6, .07) if q > .25 else ov.disc(b, (x, s * .40, q), .05, q, -.05, .05, rd, 10)
    a = V((-1.0 + .15 * math.cos(ph), -.50, .30 + .15 * math.sin(ph))); c = V((-.30 + .15 * math.cos(ph), -.50, .30 + .15 * math.sin(ph))); tube('rod', [a, c], .035, br, b, 5, 1); box('cyl', (-1.55, -.42, .44), (.42, .24, .26), bk2, b, bevel=.02); tube('pis', [V((-1.38, -.50, .44)), a], .025, br, b, 5, 1)
    box('frm', (-.75, 0, .52), (2.0, .62, .12), bk, b); loft('blr', [(-1.70, 0, .92, .32, .32), (-.45, 0, .92, .32, .32)], bk, seg=10, n=1, parent=b, smooth=False); [loft('bn', [(x, 0, .92, .335, .335), (x + .07, 0, .92, .335, .335)], br, seg=10, n=1, parent=b, smooth=False) for x in (-1.45, -.95)]; loft('fr', [(-1.78, 0, .92, .26, .26), (-1.70, 0, .92, .33, .33)], bk2, seg=10, n=1, parent=b, smooth=False)
    loft('chm', [(-1.42, 0, 1.20, .10, .10), (-1.42, 0, 1.52, .10, .10), (-1.42, 0, 1.70, .22, .22), (-1.42, 0, 1.80, .17, .17)], bk, seg=9, n=1, parent=b, smooth=False); loft('dom', [(-.92, 0, 1.20, .15, .15), (-.92, 0, 1.38, .14, .14), (-.92, 0, 1.46, .05, .05)], br, seg=9, n=1, parent=b, smooth=False); box('lmp', (-1.76, 0, 1.32), (.18, .20, .20), lamp, b)
    slab('cow', [(-2.10, .06), (-1.72, .06), (-1.72, .42)], -.36, .36, rd, b); box('cab', (-.10, 0, .84), (.62, .82, .60), rd, b, bevel=.02); [box('pst', (x, s * .37, 1.30), (.07, .07, .40), rd, b) for x in (-.37, .17) for s in (-1, 1)]; box('rof', (-.08, 0, 1.54), (.86, .98, .09), bk, b); box('in', (-.10, .05, 1.28), (.40, .5, .32), dk, b)
    g = group((1.12 - sh * .5, 0, 0), 0, 1, e); [ov.disc(g, (x, s * .38, .18), .04, .18, -.05, .05, bk2, 10) for x in (-.55, .55) for s in (-1, 1)]; box('flt', (0, 0, .42), (1.75, .92, .14), wd, g); box('cpl', (-.98, 0, .40), (.40, .10, .08), dk, g); [box('stk', (x, s * .43, .74), (.07, .06, .56), wd2, g) for x in (-.80, -.27, .27, .80) for s in (-1, 1)]; [box('sld', (0, -.46, z), (1.72, .04, .07), wd2, g) for z in (.64, .88)]
    for i in range(20):      # bunches: a short stem with fingers of fruit curling up
        x = -.68 + (i % 5) * .34 + r.uniform(-.05, .05); lay = i // 10; y = (-.24 if (i // 5) % 2 == 0 else .16) + .04 * lay; z = .62 + .26 * lay
        for j in range(4): u = -.12 + .08 * j; m = (ba, ba2, ba3)[(i + j) % 3]; loft('bna', [(x + u, y - .10, z - .04, .02, .02), (x + u * 1.1, y - .17, z + .08, .055, .055), (x + u * 1.15, y - .13, z + .22, .045, .045), (x + u * 1.1, y - .04, z + .28, .012, .012)], m, seg=6, n=2, parent=g, smooth=False)

def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#8cb0b4', .9); sun((.78, .26, -.46), 4.2, '#ffe4b8', .04); sun((-.5, .6, -.4), 1.1, '#80b0c8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#d8e4e0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1000, '#ffe0b0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(11); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); pv = [mat('pv%d' % i, c, .95) for i, c in enumerate(('#c8a884', '#b89474', '#d4b894'))]; gr = mat('grs', '#7c9c54', 1); gr2 = mat('gr2', '#5c8450', 1); jg = [mat('jg%d' % i, c, 1) for i, c in enumerate(('#48745c', '#3c6858', '#5c8864'))]; vol = mat('vol', '#7c98a4', 1); vol2 = mat('vol2', '#5c8488', 1); rl = mat('rl', '#707884', .4, .4); tie = mat('tie', '#6c4c38', .95); wh = [mat('hw%d' % i, c, .95) for i, c in enumerate(('#e8d4b0', '#d89c74', '#b8c4b0'))]; rf = mat('hrf', '#b8644c', .95); dk = mat('hdk', '#5c4c50', .95)
            for j in range(15):
                y = 3 + j * 1.0; o = r.random() * 1.4
                for i in range(-10, 11): box('slab', (i * 1.4 + o, y + .5, -.05 + r.uniform(-.006, .006)), (1.36, .96, .1), pv[0] if r.random() < .6 else pv[r.randrange(1, 3)])
            t = group((-.9, 11.0, 0), 8); [box('rl', (0, s * .40, .03), (24, .07, .07), rl, t) for s in (-1, 1)]; [box('tie', (-11 + i * .62, 0, .005), (.24, 1.15, .05), tie, t) for i in range(36)]
            cloth('grass', lambda u, v: ((u - .5) * (50 + 160 * v), 18 + 110 * v, .02 + 1.5 * v), 60, 20, gr, None, .001)
            # a row of low town houses with tiled roofs, then forest hills and one tall volcano
            x = -26
            while x < 26:
                q = r.uniform(2.6, 4.2); h = r.uniform(1.7, 2.5); m = wh[r.randrange(3)]; box('hs', (x + q / 2, 31, h / 2), (q, 3, h), m); slab('hr', [(x - .2, h), (x + q + .2, h), (x + q - .3, h + .7), (x + .3, h + .7)], 29.2, 32.6, rf, None); [box('hw', (x + q * u, 29.48, h * .52), (.42, .06, .72), dk) for u in (.22, .5, .78)]; x += q + r.uniform(.2, 2.6)
            for y, H, m, sd in ((70, 7.5, jg[2], 1), (105, 12, jg[0], 5)): cloth('hill', lambda u, v: ((u - .5) * y * 1.7, y + 12 * v, H * v ** .5 * (.62 + .45 * noise.noise(V((u * 7, sd, 0))))), 90, 8, m, None, .001)
            vx = -34; loft('vol', [(vx, 210, -2, 70, 40), (vx, 210, 16, 40, 26), (vx, 210, 32, 17, 12), (vx, 210, 38, 9, 7), (vx, 210, 37.6, 6, 4)], vol, seg=22, n=2, smooth=False)
            pt = mat('ptr', '#8c7054', .95); pl_ = mat('plf', '#5c8c4c', .9); [palm(x, y, h, pt, pl_, i) for i, (x, y, h) in enumerate(((-8.4, 20.5, 3.6), (.2, 22, 3.2), (8.4, 21, 3.7), (-3.9, 23.5, 3.0)))]
        elif part == 'palace':
            stage(k, sm, .2, 1, 600); lights(); point((1.2, 8.8, 3.0), 150, '#fff0d0', .5); e = group((2.75 + .08 * A.hurt, 14.0, 0), 10, .92); palace(f, e, A); tilt(e, 1.0 * A.hurt, 0); point((2.2, 11.4, 2.0), 14 + 130 * on_(A), '#ff9850', .2); catcher('#c8a884')
        elif part == 'mural':
            stage(k, sm, 0, .6); lights(); e = group((-4.5, 17.4, 0), 6, .98); mural(e, f, A); catcher('#c8a884')
        elif part == 'train':
            stage(k, sm, .1, .65); lights(); e = group((-.85 - .12 * A.go + .06 * A.wind + .08 * A.hurt, 11.0, .06), 8, .92); train(e, f, A); tilt(e, 1.8 * A.hurt, 1.1); catcher('#c8a884')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='kettle', arm='musket', hem=.50, trim='#3c3430', boot='#28242c', hair='#4c3428', steel='#7c8c68', skin='#b88058'); L = [dict(base, id='a', coat='#7c8c5c', coat2='#5c6c48', legs='#5c6c48'), dict(base, id='b', coat='#94986c', coat2='#6c7450', legs='#6c7450', seed=5), dict(base, id='c', coat='#84906c', coat2='#5c6c4c', legs='#5c6c4c', seed=7)]
            pp.ranks(L, [(0, 3.40, 9.8), (1, 4.06, 9.5), (2, 4.66, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#c8a884')
        shoot(f'{out}/{part}_{f}.png')
