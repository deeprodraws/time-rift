# The Border Drawer, chapter 28: a tall map chest that walks on compass legs and draws borders with a great pen.
# blender -b -P tools/blender/drawer.py -- OUT part frames scale samples    parts: land | chest | gate | pump | truck
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import overseer as ov
from architect import slab, taper
N = 8

def leg(n, a, b, q0, q1, m, e): return loft(n, [tuple(a) + (q0, q0), tuple(V(a).lerp(V(b), .55)) + ((q0 + q1) / 2, (q0 + q1) / 2), tuple(b) + (q1, q1)], m, seg=6, n=1, parent=e, smooth=False)

def chest(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); wd = mat('c1', '#8c5c48', .9); wd2 = mat('c2', '#64403c', .92); wd3 = mat('c3', '#b0846c', .9); br = mat('c4', '#c8a058', .45, .3); br2 = mat('c5', '#a07434', .5, .3); st = mat('c6', '#6c7484', .5, .3); st2 = mat('c7', '#48506c', .55, .3); pa = mat('c8', '#f0e0b8', .95); pa2 = mat('c9', '#d0b888', .95); dk = mat('c10', '#30242c', .95); ink = mat('c11', '#b83038', .4, emit=.25 + .5 * on)
    hot = mat('hot', '#ff5030', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffc890', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on)
    bob = .015 * math.sin(w); b = group((0, 0, bob), 0, 1, e); b.rotation_euler = (.05 * A.kick, math.radians(3 * A.wind - 5 * A.go + 5 * A.hurt), 0)
    # four compass legs: brass knee joints, steel points stuck in the ground
    for s, y, fr in ((-1, .55, 0), (1, .55, 0), (-1, -.45, 1), (1, -.45, 1)):
        a = V((s * .62, y * .7, 1.72 + bob)); k = V((s * 1.18, y * 1.2, 1.18)); t = V((s * 1.42, y * 1.6, .02)); leg('lg', a, k, .17, .14, wd if fr else wd2, e); leg('lg', k, t + V((0, 0, .34)), .14, .10, br if fr else br2, e); leg('pt', t + V((0, 0, .36)), t, .09, .015, st, e); ov.disc(e, tuple(k + V((0, -.02, 0))), .001, .22, -.18, .12, br if fr else br2, 10); ov.disc(e, tuple(k + V((0, -.2, 0))), .001, .09, -.03, .03, st2, 8)
    # the chest: stacked map drawers either side of the ink tank
    box('ch', (0, 0, 2.42), (2.10, 1.10, 1.46), wd, b, bevel=.03); box('ct', (0, 0, 3.19), (2.34, 1.26, .12), wd3, b, bevel=.02); box('cb', (0, 0, 1.68), (2.30, 1.24, .14), wd3, b, bevel=.02); [box('crn', (s * 1.03, -.52, 2.42), (.12, .12, 1.42), br2, b) for s in (-1, 1)]
    for s in (-1, 1):
        for i in range(4):
            z = 1.94 + .32 * i; p = (.20 if (i + (s > 0)) % 3 == 0 else .03) + .12 * A.kick * ((i + s) % 2); box('dr', (s * .78, -.56 - p / 2, z), (.40, .10 + p, .26), wd3 if (i + s) % 2 else wd, b, bevel=.015); box('dh', (s * .78, -.64 - p, z), (.16, .05, .06), br, b)
            if p > .12: box('sheet', (s * .78 + .03, -.50 - p / 2, z + .15), (.30, .16 + p, .05), pa, b)
    c = (0, -.60, 2.44); ov.disc(b, c, .40, .56, -.14, .08, br, 14); [ov.disc(b, (c[0] + .48 * math.cos(q), c[1] - .15, c[2] + .48 * math.sin(q)), .001, .05, -.03, .03, br2, 6) for q in [i * tau / 8 + .4 for i in range(8)]]; ov.disc(b, c, .001, .42, -.05, .04, hot, 14); ov.disc(b, c, .001, .22, -.09, .04, hot2, 12); [box('gr', (c[0] + q, c[1] - .10, c[2]), (.05, .04, 2 * math.sqrt(.40 ** 2 - q * q)), br2, b) for q in (-.15, .15)]
    # rolled maps stand in the top like a crown, with a brass globe-less spindle
    r = random.Random(5)
    for i in range(7):
        x = -.90 + i * .30; h = (.42, .62, .50, .74, .56, .66, .40)[i]; y = .12 * (i % 2); a = V((x, y, 3.22)); t = V((x + (x * .22) + .03 * math.sin(w + i), y, 3.22 + h * .82)); m = pa if i % 2 else pa2; loft('rol', [tuple(a) + (.115, .115), tuple(t) + (.115, .115)], m, seg=8, n=1, parent=b, smooth=False); loft('rin', [tuple(t - V((0, 0, .01))) + (.06, .06), tuple(t + V((0, 0, .012))) + (.06, .06)], dk, seg=7, n=1, parent=b, smooth=False); q = a.lerp(t, .45); loft('rib', [tuple(q) + (.126, .126), tuple(q + V((0, 0, .07))) + (.126, .126)], ink, seg=8, n=1, parent=b, smooth=False)
    # left arm: jointed, ending in a giant steel nib that inks the red line. right arm: a long wooden ruler
    sh = V((-1.10, -.30, 2.86)); el = V((-1.86 + .10 * A.go, -.42, 3.02 + .34 * A.wind - .20 * A.go + .02 * math.sin(w))); hd = V((-2.10 - .42 * A.go + .20 * A.wind, -.62, 1.62 + .86 * A.wind - .42 * A.go - .2 * A.hurt)); d = (hd - el).normalized(); tp = hd + d * .92
    ov.disc(b, tuple(sh), .001, .25, -.18, .18, br, 10); leg('ar', sh, el, .13, .11, wd3, b); ov.disc(b, tuple(el), .001, .18, -.15, .15, br, 10); leg('fa', el, hd, .11, .10, wd3, b); loft('fer', [tuple(hd - d * .12) + (.17, .17), tuple(hd + d * .10) + (.19, .19), tuple(hd + d * .22) + (.13, .13)], br, seg=8, n=1, parent=b, smooth=False); loft('nib', [tuple(hd + d * .20) + (.10, .06), tuple(hd + d * .42) + (.19, .07), tuple(hd + d * .66) + (.12, .05), tuple(tp) + (.012, .012)], st, seg=6, n=1, parent=b, smooth=False); loft('nin', [tuple(hd + d * .60) + (.145, .075), tuple(tp + d * .02) + (.022, .022)], ink, seg=6, n=1, parent=b, smooth=False)
    s2 = V((1.10, -.30, 2.80)); g = group(tuple(s2), 0, 1, b); g.rotation_euler.y = math.radians(24 + 2 * math.sin(w) - 16 * A.wind + 14 * A.go + 12 * A.hurt); ov.disc(g, (0, 0, 0), .001, .22, -.18, .18, br, 10); box('rul', (.66, -.02, -.02), (1.36, .09, .30), pa2, g, bevel=.01); [box('tk', (.18 + .13 * i, -.075, .07 if i % 3 else .03), (.03, .02, .10 if i % 3 else .20), dk, g) for i in range(9)]; box('rcp', (1.36, -.02, -.02), (.08, .12, .33), br, g)

def gate(f, e, A):
    # a border post: two striped pillars, a sentry hut, a wire fence and a striped pole that lifts and slams
    w = tau * f / N; wh = mat('g1', '#f0e4d0', .9); rd = mat('g2', '#b84840', .85); gy = mat('g3', '#8c8078', .95); gy2 = mat('g4', '#6c6068', .95); wd = mat('g5', '#947050', .95); wd2 = mat('g6', '#6c4c3c', .95); rf = mat('g7', '#548078', .9); dk = mat('g8', '#302830', .95); wire = mat('g9', '#5c5460', .6, .3)
    box('ped', (0, .1, .06), (4.9, .9, .12), gy, e)
    for x in (-1.5, 1.55): box('pf', (x, 0, .26), (.56, .56, .40), gy2, e, bevel=.03); [box('pl', (x, 0, .60 + .30 * i), (.42, .42, .30), rd if i % 2 == 0 else wh, e) for i in range(5)]; box('pt', (x, 0, 2.02), (.54, .54, .12), gy, e, bevel=.02)
    box('piv', (-1.5, -.30, 1.02), (.40, .20, .40), gy2, e, bevel=.02); g = group((-1.5, -.42, 1.02), 0, 1, e); g.rotation_euler.y = math.radians(-(6 + 1.2 * math.sin(w) + 52 * A.wind - 6 * A.go + 12 * A.kick * .5 - 5 * A.hurt)); [box('pol', (.10 + .36 * i + .18, 0, 0), (.36, .13, .17), rd if i % 2 else wh, g) for i in range(8)]; box('cw', (-.36, 0, 0), (.46, .30, .40), gy2, g, bevel=.03); ov.disc(g, (0, -.06, 0), .001, .13, -.05, .05, dk, 8)
    h = group((-2.35, .45, .1), 0, 1, e); box('hu', (0, 0, .86), (1.0, .9, 1.70), wd, h, bevel=.02); [box('hp', (-.40 + .2 * i, -.46, .86), (.03, .03, 1.66), wd2, h) for i in range(5)]; box('hd', (.05, -.47, .74), (.44, .05, 1.36), dk, h); slab('hr', [(-.66, 1.68), (.66, 1.68), (.44, 2.02), (-.44, 2.02)], -.62, .62, rf, h)
    for x in (2.1, 2.75, 3.4): box('fp', (x, .2, .72), (.10, .10, 1.44), wd2, e, (0, .04 * math.sin(x * 9), 0))
    for z in (.42, .82, 1.22): tube('wr', [V((1.75 + .33 * i, .12, z + .03 * math.sin(i * 2.1 + z))) for i in range(6)], .022, wire, e, 4, 1); [shard((1.98 + .33 * i, .12, z - .07), (2.04 + .33 * i, .10, z + .09), .02, wire, e, i) for i in range(5)]

def pump(f, e, A):
    # an oil pump: the beam rocks, the crank turns, the pipe spits oil when it attacks
    ph = tau * f / N if not A.on else tau * (f - 8) / 3 ; sw = math.sin(ph) * (1 if not A.on else 1.25); st = mat('u1', '#4c7480', .6, .25); st2 = mat('u2', '#365664', .65, .25); yl = mat('u3', '#d8a040', .7); yl2 = mat('u4', '#a87434', .75); gy = mat('u5', '#8c8488', .9); gy2 = mat('u6', '#645c68', .9); dk = mat('u7', '#28242c', .7); oil = mat('u8', '#241c28', .22); rd = mat('u9', '#b05040', .85); rd2 = mat('u10', '#84383c', .9)
    box('skd', (.35, 0, .09), (3.3, .72, .18), gy2, e); [box('sks', (x, 0, .03), (.20, .96, .08), gy, e) for x in (-1.1, -.2, .7, 1.6)]
    top = V((.10, 0, 1.92)); [leg('A', (x, s * .30, .16), tuple(top + V((0, s * .10, 0))), .10, .07, st if s < 0 else st2, e) for x in (-.42, .62) for s in (-1, 1)]; box('brc', (.10, -.24, .92), (.68, .08, .10), st2, e); box('br2', (.10, 0, 1.94), (.30, .40, .16), gy2, e)
    b = group(tuple(top + V((0, 0, .10))), 0, 1, e); b.rotation_euler.y = math.radians(11 * sw + 4 * A.hurt); box('bm', (.04, 0, .06), (2.70, .24, .28), yl, b, bevel=.02); [box('bmr', (x, -.13, .06), (.06, .04, .26), yl2, b) for x in (-.9, -.45, 0, .45, .9)]
    slab('hh', [(-1.24, .34), (-1.50, .30), (-1.72, .02), (-1.76, -.30), (-1.66, -.62), (-1.46, -.60), (-1.40, -.24), (-1.24, -.12)], -.16, .16, yl, b); slab('hh2', [(-1.52, .16), (-1.62, -.04), (-1.64, -.30), (-1.58, -.44), (-1.52, -.22), (-1.42, .02)], -.18, -.15, yl2, b)
    hz = 1.42 + .30 * sw; tube('rod', [V((-1.62, 0, hz + .25)), V((-1.62, 0, .74))], .035, gy, e, 5, 1); loft('wh', [(-1.62, 0, .04, .22, .22), (-1.62, 0, .22, .22, .22), (-1.62, 0, .26, .13, .13), (-1.62, 0, .72, .13, .13), (-1.62, 0, .74, .18, .18), (-1.62, 0, .86, .18, .18)], rd, seg=9, n=1, parent=e, smooth=False); tube('sp', [V((-1.62, -.05, .52)), V((-2.02, -.12, .52)), V((-2.14, -.14, .60))], .085, rd2, e, 7, 2); ov.disc(e, (-1.62, -.26, .52), .06, .16, -.03, .03, yl, 9)
    # crank with a heavy weight, pitman arm, engine box and two barrels
    c = V((1.24, -.10, .72)); q = V((math.cos(ph + math.pi / 2), 0, math.sin(ph + math.pi / 2))); box('gb', (1.24, .12, .52), (.56, .40, .72), st2, e, bevel=.03); k = group(tuple(c + V((0, -.16, 0))), 0, 1, e); k.rotation_euler.y = -ph; box('ck', (0, 0, .10), (.20, .12, .80), gy2, k); box('cw', (0, -.02, -.34), (.56, .16, .36), rd, k, bevel=.04); p = c + V((0, -.24, 0)) + q * .02 + V((0, 0, .34 * math.cos(ph))) + V((.34 * math.sin(ph), 0, 0)); be = top + V((1.30 * math.cos(math.radians(11 * sw)), -.20, .16 - 1.30 * math.sin(math.radians(11 * sw)))); leg('pit', tuple(p), tuple(be), .05, .05, st, e)
    box('en', (1.86, .05, .48), (.60, .56, .60), yl2, e, bevel=.03); [box('ev', (1.74 + .12 * i, -.24, .52), (.05, .03, .36), dk, e) for i in range(3)]; loft('ex', [(1.98, .1, .76, .06, .06), (1.98, .1, 1.12, .06, .06)], dk, seg=6, n=1, parent=e, smooth=False)
    [barrel((x, y, 0), .24, .62, rd if i else st, dk, e) for i, (x, y) in enumerate(((2.44, -.10), (2.40, .50)))]
    if A.go > .5: loft('jet', [(-2.10 - .62 * t, -.14, .60 + .62 * t - .74 * t * t, .07 + .07 * t, .07 + .07 * t) for t in (0, .3, .6, .9, 1.2)], oil, seg=6, n=2, parent=e, smooth=False)

def truck(f, e, A):
    # an armoured police truck facing -X, slab-sided, with wire over the windows. nobody is shown inside
    w = tau * f / N; bd = mat('k1', '#a8a080', .85); bd2 = mat('k2', '#807860', .9); bd3 = mat('k3', '#c4bc98', .85); dk = mat('k4', '#2c2830', .9); gl = mat('k5', '#4c5c74', .3); ty = mat('k6', '#383440', .95); hb = mat('k7', '#8c8478', .8); lt = mat('k8', '#fff0b0', .4, emit=.8 + 3 * max(A.wind * .7, A.go)); rd = mat('k9', '#b04840', .8); sh = .025 * math.sin(f * 2.4) * (1 + 2 * A.on); b = group((0, 0, sh + .03 * A.wind), 0, 1, e); b.rotation_euler.y = math.radians(4 * A.go - 2.5 * A.wind + 3 * A.hurt)
    ph = w * .0 + (1.9 * A.go if A.on else 0)
    for x in (-.86, .80):
        for s in (-1, 1): ov.disc(e, (x, s * .54, .34), .001, .34, -.13, .13, ty, 12); ov.disc(e, (x, s * .54 - .14 * (s < 0), .34), .001, .18, -.03, .03, hb, 8); [box('nut', (x + .10 * math.cos(ph + i * tau / 5), -.72, .34 + .10 * math.sin(ph + i * tau / 5)), (.045, .03, .045), dk, e) for i in range(5)] if s < 0 else 0
    slab('bod', [(-1.42, .46), (1.40, .46), (1.40, .74), (1.24, 1.68), (-.50, 1.68), (-.76, 1.24), (-1.36, 1.10), (-1.46, .78)], -.60, .60, bd, b); slab('bnd', [(-1.47, .74), (1.42, .74), (1.42, .84), (-1.47, .84)], -.63, .63, bd2, b); box('rf', (.38, 0, 1.71), (1.66, 1.08, .08), bd3, b); [slab('ach', [(x - .44, .40), (x + .44, .40), (x + .40, .66), (x + .22, .78), (x - .22, .78), (x - .40, .66)], -.64, -.59, dk, b) for x in (-.86, .80)]
    for x in (-.20, .30, .80): box('wn', (x, -.61, 1.36), (.34, .05, .26), gl, b); [box('wb', (x - .09 + .09 * i, -.65, 1.36), (.025, .02, .28), dk, b) for i in range(3)]
    slab('ws', [(-.735, 1.26), (-.53, 1.60), (-.51, 1.60), (-.715, 1.26)], -.48, .48, gl, b); box('dor', (-.30, -.615, .98), (.03, .03, .44), bd2, b); [box('riv', (-1.2 + .24 * i, -.64, .79), (.05, .03, .05), bd3, b) for i in range(11)]
    [box('lt', (-1.45, y, .94), (.08, .20, .18), lt, b) for y in (-.40, .40)]; box('bmp', (-1.54, 0, .54), (.14, 1.30, .22), dk, b, bevel=.02); [box('grl', (-1.44, y, .92), (.06, .04, .26), dk, b) for y in (-.18, -.06, .06, .18)]; loft('bcn', [(.1, 0, 1.74, .12, .12), (.1, 0, 1.92, .09, .09)], rd, seg=8, n=1, parent=b, smooth=False); tube('ant', [V((1.1, .3, 1.7)), V((1.16 + .05 * math.sin(w), .3, 2.35))], .018, dk, b, 4, 1)

def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#a09cb0', .85); sun((.76, .30, -.42), 4.1, '#ffd4a0', .04); sun((-.5, .6, -.4), 1.1, '#9494cc', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 210, '#e0d0d8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1000, '#ffd8a0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(17); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); hs = lambda x, y: .07 * noise.noise(V((x * .5, y * .7, 0))); so = [mat('so%d' % i, c, 1) for i, c in enumerate(('#c4946c', '#b08058', '#d4a878', '#a89860', '#c0a468'))]; red = mat('rln', '#c02430', .9, emit=.25); dkm = mat('rlk', '#8c2c34', .95)
            cloth('soil', lambda u, v: ((u - .5) * (30 + 190 * v ** 2), 2 + 26 * v + 100 * v ** 3, hs((u - .5) * 30, 2 + 26 * v) - .02), 80, 60, so[0], None, .001)
            # fields of different colours, like patches on a map
            for i in range(34):
                y = r.uniform(12.5, 42); x = r.uniform(-.62, .62) * y; q = r.uniform(1.2, 2.8) * y / 16; d = r.uniform(.5, 1.1) * y / 16; m = so[r.randrange(1, 5)]; mesh('fld', [(x - q, y - d, .035 + i * .0012), (x + q * .9, y - d * .8, .035 + i * .0012), (x + q, y + d, .035 + i * .0012), (x - q * .8, y + d * .9, .035 + i * .0012)], [(0, 1, 2, 3)], m, False)
            # the border itself: a thick red dashed line from the front of the picture, under the pen, to the hills
            def dash(p, q, n, w0):
                for i in range(n): a, b = p.lerp(q, i / n), p.lerp(q, (i + .62) / n); d = (q - p).normalized(); o = V((-d.y, d.x, 0)) * w0; mesh('dsh', [tuple(a - o), tuple(b - o), tuple(b + o), tuple(a + o)], [(0, 1, 2, 3)], red if i % 4 else dkm, False)
            dash(V((-7.0, 8.9, .12)), V((.75, 13.3, .12)), 10, .62); dash(V((.9, 13.6, .085)), V((7.5, 44, .10)), 12, .55)
            [crag((x, y, .02), q, so[1], None, i, (1.3, .8, .6), 9) for i, (x, y, q) in enumerate([(r.uniform(-.55, .55) * yy_, yy_, r.uniform(.06, .15)) for yy_ in [r.uniform(7.5, 14) for _ in range(24)]])]
            mw = [mat('mw%d' % i, c, .95) for i, c in enumerate(('#dcb084', '#c89468', '#e8c89c'))]; dk = mat('mdk', '#64404c', .95)
            for i, (x, y, q, h) in enumerate(((-17, 33, 2.2, 1.6), (-14.3, 34, 1.6, 2.2), (-12.4, 33, 2.0, 1.4), (13.5, 34, 2.0, 1.7), (16, 33, 1.7, 2.3), (18.4, 34, 2.2, 1.5), (-2.2, 38, 2.0, 1.6), (.2, 39, 1.6, 2.1))): box('hu', (x, y, h / 2), (q, 2, h), mw[i % 3], None, bevel=.03); box('hp', (x, y, h), (q + .12, 2.1, .16), mw[(i + 1) % 3]); [box('hw', (x + q * u, y - 1.02, h * .56), (.26, .05, .40), dk) for u in (-.25, .2)]
            hl = [mat('hl%d' % i, c, 1) for i, c in enumerate(('#a88498', '#9478a0', '#b89498'))]
            for y, H, m, sd in ((80, 7.5, hl[0], 3), (125, 15, hl[1], 8)): cloth('hill', lambda u, v: ((u - .5) * y * 1.7, y + 12 * v, H * v ** .5 * (.52 + .62 * abs(noise.noise(V((u * 6, sd, 0)))) + .15 * noise.noise(V((u * 24, sd, 0))))), 110, 8, m, None, .001)
            tk = mat('atk', '#6c4840', .95); lf = [mat('af%d' % i, c, 1) for i, c in enumerate(('#7c8450', '#64744c'))]
            for i, (x, y, h) in enumerate(((-9.6, 24, 3.0), (-2.6, 27, 2.6), (9.6, 26, 3.1))):   # flat-topped acacias
                tube('at', [V((x, y, 0)), V((x + .12, y, h * .45)), V((x - .2, y, h * .85))], .13, tk, None, 6, 2); [tube('ab', [V((x + .1, y, h * .45)), V((x + s, y, h * .88))], .07, tk, None, 5, 1) for s in (-.9, .8)]; [crag((x + q, y, h * .95 + dz), rr, lf[j % 2], None, i * 5 + j, (1.6, 1.2, .38), 13) for j, (q, dz, rr) in enumerate(((-1.0, 0, .85), (.9, .05, .90), (0, .22, .95)))]
        elif part == 'chest':
            stage(k, sm, .2, 1, 600); lights(); point((1.4, 8.8, 3.0), 140, '#ffe8c8', .5); e = group((2.70 + .08 * A.hurt, 14.0, 0), 8, .96); chest(f, e, A); tilt(e, 1.2 * A.hurt, 0); point((2.3, 11.6, 2.2), 14 + 130 * on_(A), '#ff7848', .2); catcher('#c4946c')
        elif part == 'gate':
            stage(k, sm, 0, .62); lights(); e = group((-4.35, 17.0, 0), 6, .98); gate(f, e, A); tilt(e, 1.6 * A.hurt, 0); catcher('#c4946c')
        elif part == 'pump':
            stage(k, sm, .1, .66); lights(); e = group((-1.42 + .06 * A.hurt, 11.2, 0), 8, .76); pump(f, e, A); tilt(e, 1.6 * A.hurt, 1.1); catcher('#c4946c')
        else:
            stage(k, sm, .5, 1); lights(); e = group((4.02 - .16 * A.go + .10 * A.wind + .08 * A.hurt, 10.1, 0), 12, .68); truck(f, e, A); tilt(e, 1.8 * A.hurt, .9); catcher('#c4946c')
        shoot(f'{out}/{part}_{f}.png')
