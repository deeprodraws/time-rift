# The Marble Warship, chapter 20: a stone boat in a palace lake. blender -b -P tools/blender/marble.py -- OUT part frames scale samples
# parts: land | boat | junk | guns | guard
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, khan, overseer as ov
N = 8

def tiled(e, x, z, w, d, h, tile, gold):      # a tiled palace roof with turned-up corners
    def rf(u, v, s): a = (v - .5) * 2; return (x + a * (w / 2) * (1 - .22 * u), s * (d / 2) * (1 - u), z + h * u ** 1.4 + .20 * abs(a) ** 5 * (1 - u) ** 2)
    for s in (-1, 1): cloth('roof', lambda u, v, s=s: rf(u, v, s), 5, 24, tile, e, .05)
    n = int(w * 5); [tube('rib', [V(rf(k / 3, i / n, -1)) + V((0, -.02, .03)) for k in range(4)], .028, tile, e, 4, 1) for i in range(n + 1)]
    tube('ridge', [V((x - w * .40, 0, z + h + .06)), V((x, 0, z + h)), V((x + w * .40, 0, z + h + .06))], .07, gold, e, 6, 3); tube('eave', [V(rf(0, i / 12, -1)) - Z_(.03) for i in range(13)], .035, gold, e, 5, 1)

def boat(f, e, A):
    # everything is carved from pale stone: hull, two storeys of arches, a paddle wheel that never turns
    w = tau * f / N; on = max(A.go, A.wind * .6); st = mat('mst', '#ece4d8', .8); st2 = mat('mst2', '#bcb0b0', .85); st3 = mat('mst3', '#8c8498', .9); tile = mat('mtile', '#3c9478', .6); gold = mat('mgold', '#e8b850', .4, .4); dk = mat('mdk', '#3c3450', .9); red = mat('mred', '#b84840', .8); lit = mat('mlit', '#ffd070', .4, emit=1.2 + .2 * math.sin(w)); hot = mat('hot', '#4cf0b8', .4, emit=.9 + .3 * math.sin(w) + 2.2 * on); hot2 = mat('hot2', '#d8ffe8', .3, emit=1.4 + .4 * math.sin(w) + 2.4 * on); fire = mat('fire', '#ffe080', .4, emit=2.5 * A.go); r = random.Random(3)
    H = [(-3.7, .06, 1.34), (-3.35, .34, 1.20), (-2.7, .62, 1.08), (-1.8, .80, 1.0), (1.8, .80, 1.0), (2.8, .72, 1.06), (3.5, .54, 1.16)]; Z = (-.3, .20, .26, .56, .60, .90, 1.0); P = lambda i, j, s: V((H[i][0] + (.30 if i == 0 else .08) * (1 - Z[j]) , s * H[i][1] * (.78, .88, .92, .96, 1, 1.02, 1.06)[j], Z[j] if j < 5 else H[i][2] - (.10 if j == 5 else 0)))
    for s in (-1, 1): [mesh('hull', [P(i, k, s) for k in (j, j + 1) for i in range(7)], [(i, i + 1, 8 + i, 7 + i) for i in range(6)], (st2, st3, st, st3, st, st2)[j], False, e) for j in range(6)]
    mesh('deck', [P(i, 6, s) for s in (-1, 1) for i in range(7)], [(i, i + 1, 8 + i, 7 + i) for i in range(6)], st2, False, e); mesh('stern', [P(6, j, s) for s in (-1, 1) for j in range(7)], [(j, j + 1, 8 + j, 7 + j) for j in range(6)], st, False, e)
    for i in range(16): x = -2.9 + i * .42; tube('seam', [V((x, -.83, .27)), V((x, -.86, .55))], .012, st3, e, 4, 1); tube('seam', [V((x + .2, -.86, .62)), V((x + .2, -.88, .88))], .012, st3, e, 4, 1)
    # a stone dragon for a prow
    nk = [V((-3.35, 0, 1.15)), V((-3.75, 0, 1.55)), V((-3.60, 0, 2.05)), V((-3.90, 0, 2.38))]; tube('neck', nk, .20, st, e, 8, 4, .15); hd = V((-3.95, 0, 2.42)); loft('dhead', [tuple(hd + V((.22, 0, .02))) + (.14, .13), tuple(hd) + (.19, .17), tuple(hd + V((-.25, 0, -.03))) + (.13, .12), tuple(hd + V((-.52, 0, -.02))) + (.11, .11), tuple(hd + V((-.58, 0, -.02))) + (.04, .05)], st, seg=8, n=2, parent=e, smooth=False); loft('jaw', [tuple(hd + V((.0, 0, -.16))) + (.06, .10), tuple(hd + V((-.42, 0, -.26 - .10 * on))) + (.04, .07)], st2, seg=6, n=1, parent=e, smooth=False)
    for s in (-1, 1): tube('horn', [hd + V((.10, s * .10, .14)), hd + V((.35, s * .15, .32)), hd + V((.62, s * .13, .34))], .04, gold, e, 5, 2, .012); box('deye', tuple(hd + V((-.12, s * .15, .06))), (.09, .05, .06), hot2, e); tube('whisk', [hd + V((-.45, s * .09, -.02)), hd + V((-.60, s * .22, .02)), hd + V((-.40, s * .32, -.15))], .018, gold, e, 4, 3)
    for i in range(5): p = nk[1].lerp(nk[2], i / 4) if i < 3 else nk[2].lerp(nk[3], (i - 2) / 3); loft('mane', [tuple(p + V((.12, 0, .02))) + (.07, .04), tuple(p + V((.34, 0, .12))) + (.01, .01)], tile, seg=5, n=1, parent=e, smooth=False)
    # stone rails, then two storeys of arches
    for i in range(23): x = -3.0 + i * .28; box('rail', (x, -.80 if x > -2 else -.62, 1.13), (.07, .07, .24), st, e)
    box('rail', (.55, -.80, 1.27), (5.0, .10, .06), st, e); box('rail', (-2.5, -.70, 1.27), (1.1, .10, .06), st, e, (0, 0, -.18))
    def storey(x0, x1, z, d, h, n):
        box('room', ((x0 + x1) / 2, .02, z + h / 2), (x1 - x0 - .2, d - .3, h), red, e); q = (x1 - x0) / n
        for i in range(n + 1): box('col', (x0 + i * q, -d / 2, z + h / 2), (.11, .11, h), st, e)
        for i in range(n): c = x0 + (i + .5) * q; loft('arch', [(c, -d / 2 + .13, z + .06, q * .30, .03), (c, -d / 2 + .13, z + h * .55, q * .30, .03), (c, -d / 2 + .13, z + h * .78, q * .16, .03), (c, -d / 2 + .13, z + h * .84, .02, .03)], lit if (i * 3 + n) % 4 else dk, seg=6, n=1, side=(0, 1, 0), parent=e, smooth=False); box('mull', (c, -d / 2 + .08, z + h * .4), (.03, .03, h * .7), dk, e)
        box('beam', ((x0 + x1) / 2, 0, z + h), (x1 - x0 + .24, d + .20, .12), st, e); box('beam2', ((x0 + x1) / 2, -d / 2 - .10, z + h - .10), (x1 - x0 + .2, .04, .06), gold, e)
    storey(-1.75, 2.65, 1.0, 1.30, .92, 8); storey(-.95, 2.0, 2.04, 1.10, .72, 6); tiled(e, .52, 2.80, 3.7, 1.75, .55, tile, gold); [tube('fin', [V((x, 0, 3.36)), V((x, 0, 3.62))], .05, gold, e, 6, 1, .01) for x in (-.95, 1.99)]
    for i in range(12): x = -1.72 + i * .40; (x < -.95 or x > 2.0) and box('rail', (x, -.62, 2.10), (.06, .06, .2), st, e)
    # the paddle wheel in its stone arch, with the glowing heart as its hub
    c = V((-1.00, -.94, .92)); ov.disc(e, tuple(c), .60, .80, -.06, .10, st, 16); ov.disc(e, tuple(c), .80, .86, -.10, .10, gold, 16); ov.disc(e, tuple(c), .001, .62, .06, .10, dk, 16)
    for i in range(8): a = i * tau / 8 + .2; tube('spk', [c + V((.28 * math.cos(a), -.01, .28 * math.sin(a))), c + V((.66 * math.cos(a), -.01, .66 * math.sin(a)))], .055, st2, e, 5, 1)
    ov.disc(e, tuple(c), .27, .37, -.12, .02, gold, 12); ov.disc(e, tuple(c), .001, .28, -.09, -.02, hot, 12); ov.disc(e, tuple(c), .001, .15, -.13, -.02, hot2, 8)
    # stone guns along the side
    for x in (-2.45, .35, 1.15, 1.95):
        d = V((-.5, -1, .08 + .10 * A.wind)).normalized(); b = V((x, -.76, .74)) - d * .10 * A.kick; box('port', (x, -.835, .74), (.34, .04, .28), dk, e); tube('gunb', [b, b + d * .62], .085, st2, e, 8, 1, .07); tube('gunm', [b + d * .58, b + d * .68], .10, gold, e, 8, 1)
        if A.go > .5: k = b + d * .7; loft('fl', [tuple(k) + (.06, .06), tuple(k + d * .22) + (.17, .17), tuple(k + d * .55) + (.01, .01)], fire, seg=7, n=1, parent=e)
    for x in (-2.05, 2.95): tube('lp', [V((x, -.55, 1.0)), V((x, -.55, 1.75))], .03, dk, e, 5, 1); box('lanb', (x, -.55, 1.62), (.17, .17, .24), lit, e)

def guns(f, e, A):
    # a big brass field gun on a wooden carriage, and two gunners of the khedive's army in red fezzes
    w = tau * f / N; wood = mat('wh', '#94603c', .9); wood2 = mat('wh2', '#5c3c30', .95); br = mat('gbr', '#e8b048', .4, .3); iron = mat('gst', '#444c68', .5, .4); fire = mat('fire', '#ffe080', .4, emit=3 * A.go); j = .16 * A.kick
    for y in (-.34, .34):
        c = V((.10 + j, y, .50)); tube('rim', [c + V((.47 * math.cos(a), 0, .47 * math.sin(a))) for a in [i * tau / 14 for i in range(15)]], .05, wood2, e, 5, 1); [tube('spoke', [c, c + V((.45 * math.cos(a), 0, .45 * math.sin(a)))], .03, wood, e, 5, 1) for a in [i * tau / 8 for i in range(8)]]; ov.disc(e, tuple(c), .001, .10, -.07, .07, br, 8)
    tube('trail', [V((.0 + j, 0, .60)), V((1.25 + j, 0, .10))], .10, wood, e, 6, 1); b = V((.10 + j, 0, .74)); d = V((-1, 0, .12 + .10 * A.wind)).normalized(); tube('bar', [b - d * .50, b + d * .15, b + d * 1.02], .135, br, e, 10, 2, .095); [tube('ring', [b + d * a, b + d * (a + .06)], q, br, e, 10, 1) for a, q in ((-.45, .165), (.10, .155), (.96, .135))]; tube('mouth', [b + d * 1.02, b + d * 1.03], .07, iron, e, 8, 1); tube('knob', [b - d * .50, b - d * .62], .06, br, e, 6, 1)
    if A.go > .3: k = b + d * 1.04; loft('fl', [tuple(k) + (.10, .10), tuple(k + d * .28) + (.26, .26), tuple(k + d * .75) + (.01, .01)], fire, seg=8, n=1, parent=e)
    for x, y, z in ((-.62, -.55, .10), (-.42, -.60, .10), (-.52, -.57, .27)): loft('ball', [(x, y, z - .095, .03, .03), (x, y, z - .06, .08, .08), (x, y, z, .10, .10), (x, y, z + .06, .08, .08), (x, y, z + .095, .02, .02)], iron, seg=8, n=1, parent=e, smooth=False)
    base = dict(coat2='#ece0c8', trim='#f0c050', head='fez', hem=.62, legs='#ece0c8', boot='#3c2c30', hair='#28181c', skin='#a86c48', beard=1); o = dict(A.__dict__)
    for (x, y), q, yaw in (((1.00, -.60), dict(base, id='a', coat='#3c6ca8', arm='sword'), 20), ((1.72, -.20), dict(base, id='b', coat='#4c7cb4', arm='none', seed=5), 28)): m = pp.man(q, w + x, A); m.location = (x, y, 0); m.rotation_euler = (0, 0, math.radians(yaw)); m.parent = e; tilt(m, 8 * A.hurt, 0, .05 * A.wind)

def lights():
    world('#54748c', .9); sun((.80, .22, -.34), 4.6, '#ffcc90', .03); sun((-.5, .6, -.4), 1.2, '#70a8c0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#c8dcd0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc890')
def waterline(y): g_ = mesh('gq', [(-60, 5, -.12), (60, 5, -.12), (60, y, -.12), (-60, y, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); pav = [mat('pv%d' % i, c, .95) for i, c in enumerate(('#b0a48c', '#9c9080', '#c4b898'))]; grass = mat('grs', '#54845c', 1); edge = mat('edge', '#d8ccb8', .9); hill = mat('hill', '#3c6c6c', 1); hill2 = mat('hill2', '#6c98a0', 1); tr = mat('trk', '#5c4438', .95); lf = [mat('lf%d' % i, c, .95) for i, c in enumerate(('#2c6450', '#488458', '#78a05c'))]; st = mat('bst', '#d4ccc0', .9); red = mat('bred', '#a84440', .9); tile = mat('btile', '#4c7c74', .8); lit = mat('litw', '#ffd070', .5, emit=1.4); dk = mat('dkw', '#3c3450', 1)
            y = 4.0; row = 0
            while y < 11.2: row += 1; [box('til', (-9 + i * .9 + (row % 2) * .45, y, -.02), (.87, .56, .06), pav[r.randrange(3)]) for i in range(21)]; y += .58
            box('edge', (0, 11.55, .02), (40, .36, .20), edge)
            def sea(u, v): y = 11.6 + 50 * v ** 1.6; x = (u - .5) * (30 + y * 1.8); p = V((x * .5, y * .8, 0)); return (x, y, -.16 + .02 * noise.noise(p))
            cloth('sea', sea, 160, 90, mat('sea', '#2c706c', .10), None, .001)
            for i in range(11): x, y = r.uniform(-7.5, 7), r.uniform(12.6, 22); loft('pad', [(x, y, -.12, .32, .26), (x, y, -.09, .32, .26)], lf[1 + i % 2], seg=9, n=1, smooth=False); i % 3 == 0 and loft('lotus', [(x, y, -.05, .10, .10), (x, y, .08, .16, .16), (x, y, .14, .04, .04)], mat('lotus', '#f0a8b8', .8), seg=6, n=1, smooth=False)
            cloth('bank', lambda u, v: ((u - .5) * 150, 58 + 70 * v, .2 + 2.0 * math.sin(v * 3) + .8 * noise.noise(V((u * 14, v * 3, 1)))), 90, 16, grass, None, .001)
            def range_(y, z, m, sd, x0, x1): n = 120; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 4, (1 - i / n) * 4) ** .8 * (.55 + .7 * abs(noise.fractal(V((i * .035, sd, 0)), .9, 2.1, 4))))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            range_(150, 26, hill2, 2.7, -95, 95); range_(105, 15, hill, 4.4, -80, 6)
            def tree_(x, y, h, j):
                tube('tk', [V((x, y, 0)), V((x + .1 * h, y, h * .3)), V((x + .02 * h, y, h * .6))], .06 * h, tr, None, 6, 2, .03 * h)
                for i in range(7): a = i * 2.4; boulder((x + h * .20 * math.cos(a), y - .1 * h * math.sin(a), h * (.55 + .07 * i * (.8 if i < 5 else .9))), h * (.21 - .012 * i), lf[(i + j) % 3], None, i + j, (1.25, 1, .75))
            for i, (x, y, h) in enumerate(((-31, 62, 9), (-26, 64, 7), (-20.5, 61, 8), (-2, 63, 8), (3, 61, 6.5), (8, 64, 8), (27, 60, 9), (32, 63, 8), (-36, 60, 8), (19, 66, 8))): tree_(x, y, h, i)
            # a tall pagoda on the hill, and a stone bridge of three arches
            x, y = -11.5, 72
            for t_ in range(5): q = 3.1 - .42 * t_; z = 2.0 + t_ * 2.5; box('pg', (x, y, z + .9), (q * 1.35, q * 1.35, 1.8), red); box('pgw', (x, y - q * .69, z + .9), (q * .4, .1, 1.1), lit); loft('pgr', [(x, y, z + 1.7, q * 1.30, q * 1.30), (x, y, z + 1.95, q * 1.0, q * 1.0), (x, y, z + 2.5, q * .6, q * .6)], tile, seg=8, n=1, smooth=False)
            loft('pgt', [(x, y, 14.4, .3, .3), (x, y, 16.6, .05, .05)], lit, seg=6, n=1)
            bx = lambda u: -24 + 22 * u; bz = lambda u: .7 + 2.0 * math.sin(math.pi * u); by = 44
            for i in range(24): u = (i + .5) / 24; h = bz(u); a = min(abs(u - c) / .115 for c in (.22, .5, .78)); lo = 1.5 * math.sqrt(max(0, 1 - a * a)) * (1.15 if abs(u - .5) < .15 else .85); box('br', (bx(u), by, (h + lo - .3) / 2), (.95, 2, h - lo + .3), st); box('brr', (bx(u), by - 1, h + .3), (.95, .15, .12), edge); box('brp', (bx(u), by - 1, h + .12), (.2, .15, .4), edge)
            for x in (-7.2, -4.6): tube('lp', [V((x, 11.2, 0)), V((x, 11.2, 1.2))], .05, dk, None, 6, 1); box('lpl', (x, 11.2, 1.3), (.24, .24, .30), lit); box('lpt', (x, 11.2, 1.50), (.36, .36, .07), red)
        elif part == 'boat':
            stage(k, sm, .3, 1, 600); lights(); point((1.6, 9.5, 3.0), 160, '#fff0d0', .5); e = group((4.15, 15.4, -.25), 13, 1.16); boat(f, e, A); e.rotation_euler.x = .05 * A.hurt + .02 * A.kick; point((2.0, 12.6, .8), 10 + 110 * max(A.wind * .6, A.go), '#60ffc0', .2); waterline(14.0)
        elif part == 'junk':
            stage(k, sm, 0, .6); lights(); e = group((-5.7, 21.0, -.10), 12, 1.12); khan.junk(f, 0, e, r); waterline(20.2)
        elif part == 'guns':
            stage(k, sm, .1, .8); lights(); e = group((-1.65, 10.3, 0), 14, .86); guns(f, e, A); point((-2.9, 9.4, 1.0), 110 * A.go, '#ffc060', .2); catcher('#b0a48c')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='bork', arm='musket', hem=.30, hemtrim=1, trim='#f0c050', boot='#c89040', legs='#4c5c8c', hair='#2c1c1c', skin='#c08860', beard=1); L = [dict(base, id='a', coat='#b83c44', coat2='#2c4c7c'), dict(base, id='b', coat='#3c5c9c', coat2='#7c2c3c', seed=5, beard='long')]
            pp.ranks(L, [(0, 3.35, 9.8), (1, 3.95, 9.5), (0, 4.6, 9.9)], f, N, A, 28, .92); point((2.4, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#b0a48c')
        shoot(f'{out}/{part}_{f}.png')
