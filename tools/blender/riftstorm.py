# The Rift Storm, chapter 30: a giant cracked globe on an iron stand, with the last rift and its storm pouring out of it.
# blender -b -P tools/blender/riftstorm.py -- OUT part frames scale samples    parts: land | globe | ice | star | heli
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import overseer as ov
from architect import slab, taper
N = 8

def lands(lon, lat):      # a rough map of the world: 1 on land, 0 on sea
    B = ((-100, 45, 28, 16), (-85, 62, 40, 12), (-100, 25, 12, 9), (-60, -8, 17, 18), (-66, -32, 9, 18), (-42, 72, 14, 9), (18, 50, 24, 12), (10, 22, 26, 14), (22, -8, 17, 24), (45, 25, 13, 11), (78, 22, 10, 14), (95, 50, 58, 18), (108, 30, 18, 13), (104, 12, 8, 9), (118, -3, 18, 6), (134, -25, 18, 10), (138, 37, 5, 7))
    n = .22 * noise.noise(V((lon * .06, lat * .06, 2))) + .12 * noise.noise(V((lon * .16, lat * .16, 5)))
    return any(((lon - a) / c) ** 2 + ((lat - b) / d) ** 2 < 1 + 2.2 * n for a, b, c, d in B) or lat < -72 + 8 * n

def globe(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); sea = mat('q1', '#4c78a0', .7); sea2 = mat('q2', '#3c6088', .75); ld = mat('q3', '#94a468', .95); ld2 = mat('q4', '#b8a068', .95); icm = mat('q5', '#dce8ec', .8); ir = mat('q6', '#6c6474', .55, .3); ir2 = mat('q7', '#4c4458', .6, .3); br = mat('q8', '#c8a050', .45, .3); br2 = mat('q9', '#946c3c', .5, .3); cr = mat('q10', '#342440', .95); cr2 = mat('q11', '#5c3c68', .95)
    hot = mat('hot', '#b060ff', .4, emit=1.1 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#f0e0ff', .3, emit=1.8 + .5 * math.sin(w) + 2.6 * on); rf = mat('rfl', '#8c50e0', .4, emit=.9 + .3 * math.sin(w + 1) + 1.6 * on)
    # iron stand: a heavy foot, a stem and a brass half ring that holds the globe top and bottom
    loft('ft', [(0, 0, 0, 1.22, .92), (0, 0, .14, 1.22, .92), (0, 0, .22, 1.00, .76), (0, 0, .40, .52, .42), (0, 0, .66, .26, .24), (0, 0, .92, .30, .28)], ir, seg=12, n=1, parent=e, smooth=False); [ov.disc(e, (q * .98, -.60 + .12 * abs(q), .10), .001, .10, -.05, .05, br, 7) for q in (-.7, 0, .7)]
    C = V((0, 0, 2.30)); R = 1.34; g = group(tuple(C), 0, 1, e); g.rotation_euler = (.03 * A.kick, math.radians(14 - 5 * A.wind + 6 * A.go + 6 * A.hurt + 1.2 * math.sin(w)), 0)
    [tube('mer', [V((1.52 * math.cos(a), .10, 1.52 * math.sin(a))) for a in [math.radians(-94 + 188 * i / 14) for i in range(15)]], .085, br, g, 6, 1)]; [box('ax', (0, .06, s * 1.46), (.22, .26, .26), br2, g, bevel=.03) for s in (-1, 1)]
    # the shell: tiles of sea and land, with a jagged gap torn in the front where the rift shines out
    nu, nv = 40, 22; gp = V((.10, -.95, .20)).normalized(); vs = {}; F = {0: [], 1: [], 2: [], 3: [], 4: []}; P = []
    def pt(i, j, q=R): a = tau * i / nu; b = math.pi * j / nv - math.pi / 2; return V((q * math.cos(b) * math.cos(a), q * math.cos(b) * math.sin(a), q * math.sin(b)))
    edge = []
    for j in range(nv):
        for i in range(nu):
            c = pt(i + .5, j + .5, 1); an = math.atan2(c.z - gp.z, c.x - gp.x); d = (c - gp).length; lim = .48 + .12 * math.sin(an * 5 + 1)
            if d < lim: continue
            lon = (math.degrees(math.atan2(c.x, -c.y)) - 58 + 180) % 360 - 180; lat = math.degrees(math.asin(max(-1, min(1, c.z)))); L = lands(lon, lat); m = 4 if abs(lat) > 78 else ((3 if abs(lat - 22) < 9 and lon > -30 else 2) if L else 0); up = .035 if L else 0; q = R + up
            k = len(P); P += [pt(i, j, q), pt(i + 1, j, q), pt(i + 1, j + 1, q), pt(i, j + 1, q), pt(i, j, R - .14), pt(i + 1, j, R - .14), pt(i + 1, j + 1, R - .14), pt(i, j + 1, R - .14)]; F[m].append((k, k + 1, k + 2, k + 3)); F[m] += [(k, k + 4, k + 5, k + 1), (k + 1, k + 5, k + 6, k + 2), (k + 2, k + 6, k + 7, k + 3), (k + 3, k + 7, k + 4, k)]
    for m, M in enumerate((sea, sea2, ld, ld2, icm)): mesh('shell', [tuple(p) for p in P], F[m], M, False, g)
    # long black cracks running away from the gap, and the rift itself inside
    r = random.Random(12)
    for k in range(4):
        a = k * tau / 4 + .8; p = gp + (V((math.cos(a), 0, math.sin(a))) * .46); pts = []
        for i in range(5): pts.append(p.normalized() * (R + .065)); a += r.uniform(-.7, .7); p = p + V((math.cos(a), .12, math.sin(a))) * .17
        tube('crk', pts, .035, cr if k % 2 else rf, g, 4, 1)
    c = gp * 1.06; [ov.disc(g, (c.x, c.y + .10 * i, c.z), .001, q, -.03, .03, m, 16) for i, (q, m) in enumerate(((.24, hot2), (.40, hot), (.60, rf), (.80, cr2), (1.0, cr)))]
    for i in range(5):    # a slow swirl of storm arms inside the gap
        a0 = i * tau / 5 - w / 5 * 1 - .9 * A.on * (f - 8) * .4; tube('arm', [V((c.x, c.y - .02, c.z)) + V((math.cos(a0 + t * 1.5), 0, math.sin(a0 + t * 1.5))) * (.30 + .30 * t) for t in (0, .25, .5, .75, 1)], .035, hot2 if i % 2 else hot, g, 5, 2)
    # broken plates of the shell lying on the ground at the foot
    [slab('plt', [(x - q, .0), (x + q * .8, .0), (x + q, q * .7), (x + q * .1, q * 1.1), (x - q * .8, q * .6)], y, y + .10, m, e) for x, y, q, m in ((-1.35, -.95, .34, sea), (-.72, -1.15, .22, ld), (1.35, -.85, .30, ld2), (1.75, -.55, .20, sea2))]
    # storm cloud wound round the stand and reaching up behind, joined to the ground
    st = [mat('st%d' % i, c_, 1) for i, c_ in enumerate(('#5c5478', '#74688c', '#443c60'))]
    for k in range(34):
        t = k / 33; a = -1.9 + t * 9.5 + w / 8 * 0 + .10 * math.sin(w + k); q = 1.75 - .25 * math.sin(t * math.pi); z = .22 + 3.1 * t; y = q * math.sin(a) * .8
        if t > .26: continue
        crag((q * math.cos(a), max(y, -.75), z + .03 * math.sin(w + k)), (.40 if k % 3 else .52) * (1 - .35 * t), st[k % 3], e, k, (1.5, .9, .62), 13)

def ice(f, e, A):
    # an ice cliff at the edge of the sea; on its attack a slab splits off and drops into the water
    w = tau * f / N; ic = mat('i1', '#d4e8f0', .6); ic2 = mat('i2', '#a4c8e0', .6); ic3 = mat('i3', '#78a8cc', .6); ic4 = mat('i4', '#f4fafa', .7); wt = mat('i5', '#48688c', .3); fm = mat('i6', '#e8f4f8', .8); r = random.Random(9)
    X = -2.5
    for i in range(9):
        q = r.uniform(.46, .66); h = 1.75 + .55 * math.sin(i * 1.1 + .6) + r.uniform(-.1, .1); fall = i == 5; x = X + q / 2; X += q * .92; d = r.uniform(-.14, .14); g = group((x, d, 0), 0, 1, e)
        if fall: g.rotation_euler = (math.radians(4 * A.wind + 30 * A.go), 0, math.radians(3 * A.wind)); g.location = (x, d - .12 * A.wind - .5 * A.go, -.28 * A.go)
        s = r.uniform(-.08, .08); slab('icl', [(-q / 2, 0), (q / 2, 0), (q / 2 - .03, h * .55), (q / 2 - .06 + s, h), (-q * .1 + s, h + .10), (-q / 2 + .04 + s, h - .08)], -.45, 1.0, (ic, ic2)[i % 2], g); slab('ich', [(-q / 2 + .06, .1), (-q / 2 + .16, .1), (-q / 2 + .20 + s * .7, h * .78), (-q / 2 + .12 + s * .7, h * .82)], -.48, -.44, ic3, g); slab('ict', [(-q / 2 + .02 + s, h - .16), (q / 2 - .04 + s, h - .08), (q / 2 - .06 + s, h + .03), (-q * .1 + s, h + .15), (-q / 2 + .04 + s, h - .04)], -.50, 1.0, ic4, g)
        if i % 2: slab('ick', [(q * .1, h * .3), (q * .2, h * .32), (q * .14, h * .62), (q * .26, h * .86), (q * .04, h * .6)], -.47, -.44, ic3, g)
    [crag((x, -.75 - .12 * (i % 2), .10), q, ic2 if i % 2 else ic, e, i, (1.4, .9, .7), 11) for i, (x, q) in enumerate(((-2.3, .22), (-1.5, .16), (-.6, .24), (.4, .15), (1.2, .20), (2.0, .26)))]
    if A.on: [crag((.55 + q * (.6 + .9 * A.go), -.85, .16 + .42 * A.go * (1 - abs(q) * .6)), .16 + .10 * A.go, fm, e, i + 20, (1, .8, 1.3), 11) for i, q in enumerate((-1, -.55, 0, .5, 1))]

def star(f, e, A):
    # a tall stone pillar with a big red iron star, cracked through and leaning, ropes still hanging from it
    w = tau * f / N; sn = mat('s1', '#a89ca4', .95); sn2 = mat('s2', '#80747f', .95); sn3 = mat('s3', '#c8bcc0', .95); rd = mat('s4', '#b8403c', .65, .1); rd2 = mat('s5', '#84303c', .7, .1); gd = mat('s6', '#d0a04c', .45, .3); rp = mat('s7', '#c8a878', .95); dk = mat('s8', '#342c3c', .95); r = random.Random(2)
    [box('stp', (0, 0, .09 + .16 * i), (2.0 - .34 * i, 1.4 - .24 * i, .17), sn2 if i % 2 else sn, e, bevel=.02) for i in range(3)]; taper('pl1', (0, 0, .48), (.86, .74), (.70, .60), .72, sn, e); box('plq', (0, -.38, .80), (.44, .05, .28), gd, e); [box('pll', (0, -.41, .74 + .07 * i), (.30, .02, .025), dk, e) for i in range(3)]
    b = group((0, 0, 1.18), 0, 1, e); b.rotation_euler.y = math.radians(-6 + 5 * A.wind - 9 * A.go + 5 * A.hurt + (2.5 * math.sin(f * 2.4) if A.on else .5 * math.sin(w))); slab('pl2', [(-.35, .02), (.10, -.06), (.36, .05), (.28, .62), (-.28, .62)], -.30, .30, sn, b); box('cap', (0, 0, .68), (.78, .72, .14), sn3, b, bevel=.02); box('nek', (0, 0, .80), (.30, .28, .14), gd, b)
    P = [(math.sin(i * tau / 10) * (.62 if i % 2 == 0 else .26), 1.40 + math.cos(i * tau / 10) * (.62 if i % 2 == 0 else .26)) for i in range(10)]
    vs = [(x, -.05, z) for x, z in P] + [(0, -.24, 1.40), (0, .15, 1.40)]; mesh('str', vs, [(i, (i + 1) % 10, 10) for i in range(0, 10, 2)], rd, False, b); mesh('st2', vs, [(i, (i + 1) % 10, 10) for i in range(1, 10, 2)], rd2, False, b); mesh('st3', vs, [((i + 1) % 10, i, 11) for i in range(10)], rd2, False, b); [tube('srm', [V((P[i][0], -.05, P[i][1])), V((P[(i + 1) % 10][0], -.05, P[(i + 1) % 10][1]))], .028, gd, b, 4, 1) for i in range(10)]
    tube('crk', [V((-.30, -.40, .92)), V((-.10, -.40, 1.02)), V((.02, -.40, .94)), V((.22, -.38, 1.10)), V((.30, -.37, 1.06))], .028, dk, e, 4, 1); [tube('rop', [b.matrix_basis @ V((s * .30, -.1, 1.30)), V((s * .62 - .1, -.5, 1.30 - .1 * A.on)), V((s * 1.12, -.75, .06))], .026, rp, e, 5, 3) for s in (-1, 1)]
    [crag((x, y, .10), q, sn2 if i % 2 else sn, e, i, (1.2, .9, .8), 9) for i, (x, y, q) in enumerate(((-1.15, -.5, .20), (-.82, -.8, .13), (1.25, -.35, .17), (.95, -.75, .11)))]
    if A.go > 0: [crag((-.75 - .5 * i * A.go, -.45, 1.35 - .35 * i * A.go), .12, sn, e, 30 + i, (1, 1, 1), 9) for i in range(3)]

def heli(f, e, A):
    # a gunship standing on its wheels with the rotor turning, nose to the left. nobody is shown inside
    w = tau * f / N; bd = mat('h1', '#6c7c74', .8); bd2 = mat('h2', '#50605c', .85); bd3 = mat('h3', '#8c9c8c', .75); gl = mat('h4', '#7cb4c8', .25, emit=.15); gl2 = mat('h5', '#4c8098', .3); dk = mat('h6', '#282834', .9); st = mat('h7', '#787c88', .5, .3); rd = mat('h8', '#c05848', .8); bl = mat('h9', '#3c3c4c', .8); r_ = .05 * A.kick
    b = group((r_, 0, .10 * A.wind + .16 * A.go + .012 * math.sin(f * 2.4)), 0, 1, e); b.rotation_euler.y = math.radians(-2 * A.wind - 6 * A.go + 6 * A.hurt)
    loft('fus', [(-1.42, 0, .62, .16, .14), (-1.22, 0, .66, .30, .27), (-.80, 0, .78, .36, .38), (-.20, 0, .84, .38, .44), (.45, 0, .84, .34, .40), (.80, 0, .92, .22, .26)], bd, seg=10, n=1, parent=b, smooth=False); loft('tl', [(.70, 0, .94, .22, .24), (1.50, 0, 1.06, .12, .12), (2.10, 0, 1.12, .08, .09)], bd2, seg=8, n=1, parent=b, smooth=False); slab('fin', [(1.90, 1.10), (2.18, 1.12), (2.36, 1.66), (2.16, 1.66)], -.05, .05, bd, b); slab('hfn', [(1.72, 1.06), (2.06, 1.08), (2.06, 1.13), (1.72, 1.11)], -.40, .40, bd3, b)
    loft('cp1', [(-1.16, 0, .86, .16, .16), (-.94, 0, .98, .24, .22), (-.66, 0, 1.02, .22, .20)], gl, seg=8, n=1, parent=b, smooth=False); loft('cp2', [(-.66, 0, 1.08, .22, .20), (-.42, 0, 1.18, .26, .22), (-.10, 0, 1.18, .20, .18)], gl2, seg=8, n=1, parent=b, smooth=False); [box('cpf', (x, -.22, z), (.04, .06, .26), bd2, b) for x, z in ((-.92, 1.0), (-.40, 1.18))]
    box('eng', (.18, 0, 1.28), (.78, .56, .30), bd2, b, bevel=.05); [ov.disc(b, (-.24, s * .19, 1.28), .001, .11, -.03, .03, dk, 8) for s in (-1, 1)]; box('exh', (.52, -.30, 1.30), (.24, .10, .14), dk, b); loft('mst', [(.08, 0, 1.40, .09, .09), (.08, 0, 1.68, .06, .06), (.08, 0, 1.70, .14, .14), (.08, 0, 1.78, .12, .12)], st, seg=8, n=1, parent=b, smooth=False)
    sp = (w / 4 * 1 if not A.on else 1.25 * f); h = group((.08, 0, 1.75), 0, 1, b); h.rotation_euler = (.03, .02, sp); [box('bld', (.92 * math.cos(q), .92 * math.sin(q), .012 * i), (1.66, .16, .035), bl if i % 2 else dk, h, (0, 0, q)) for i, q in enumerate([k * tau / 4 for k in range(4)])]
    t = group((2.24, -.10, 1.50), 0, 1, b); t.rotation_euler.y = sp * 1.5; [box('tb', (0, 0, 0), (.62, .03, .07), dk, t, (0, q, 0)) for q in (0, math.pi / 2)]
    slab('wng', [(-.18, .86), (.34, .86), (.28, .93), (-.12, .93)], -.86, .86, bd3, b); [(loft('pod', [(-.42, y, .72, .11, .11), (.34, y, .72, .11, .11)], st, seg=8, n=1, parent=b, smooth=False), loft('pdf', [(-.43, y, .72, .085, .085), (-.42, y, .72, .085, .085)], dk, seg=8, n=1, parent=b, smooth=False), loft('msl', [(-.56, y - .02, .54, .01, .01), (-.44, y - .02, .54, .05, .05), (.26, y - .02, .54, .05, .05)], rd, seg=7, n=1, parent=b, smooth=False)) for y in (-.74, .74)]
    box('trt', (-1.18, 0, .38), (.18, .20, .14), dk, b); tube('gn', [V((-1.20, 0, .36)), V((-1.70, 0, .33))], .035, dk, b, 5, 1); box('str', (.20, -.40, .82), (.30, .02, .12), rd, b)
    for x, s in ((-.62, -1), (-.62, 1), (1.62, 0)): z = .56 if s else .98; tube('leg', [V((x, s * .24, z)), V((x + .06, s * .46, .18))], .05, st, e if s else b, 5, 1); ov.disc(e if s else b, (x + .06, s * .50, .16), .001, .16, -.06, .06, dk, 10)
    if A.go > .8: loft('fire', [(-q, -.76, .72, k_, k_) for q, k_ in ((.44, .06), (.60, .20), (.82, .14), (1.02, .02))], mat('fire', '#ffe080', .4, emit=3), seg=7, n=1, parent=b, smooth=False)

def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#8c88b8', .85); sun((.74, .30, -.44), 3.9, '#ffe0d8', .04); sun((-.5, .6, -.4), 1.2, '#8078d0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 210, '#ccc8e8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1000, '#ffc8b0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(31); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); hs = lambda x, y: .06 * noise.noise(V((x * .5, y * .7, 0))); so = mat('so', '#847c94', 1); rk = [mat('rk%d' % i, c, 1) for i, c in enumerate(('#746c88', '#94889c', '#605878'))]; wt = mat('wt', '#5c7ca8', .25); fm = mat('fm', '#b8cce0', .8); hl = [mat('hl%d' % i, c, 1) for i, c in enumerate(('#6c6898', '#7c78a8', '#8c8cb8'))]; rl = mat('rl', '#a868f0', .5, emit=.9)
            cloth('soil', lambda u, v: ((u - .5) * (30 + 60 * v), 2 + 20 * v, hs((u - .5) * 30, 2 + 20 * v)), 80, 40, so, None, .001)
            mesh('sea', [(-200, 20.5, .04), (200, 20.5, .04), (260, 300, .04), (-260, 300, .04)], [(0, 1, 2, 3)], wt, False); [box('wv', (r.uniform(-.6, .6) * y, y, .09), (r.uniform(1, 3) * y / 24, .10 * y / 20, .06), fm) for y in [21 + 60 * r.random() ** 1.6 for _ in range(60)]]
            [crag((r.uniform(-.62, .62) * y, y, .03), r.uniform(.10, .30), rk[i % 3], None, i, (1.4, .9, .6), 9) for i, y in enumerate([r.uniform(8, 20) for _ in range(46)])]
            # thin glowing cracks in the ground, all leading to the globe
            for x0, y0, x1, y1, sd in ((-6.5, 9.5, 1.4, 13, 1), (-3.4, 16.5, 1.6, 14, 2), (6.4, 15.8, 4, 14.2, 3), (1.4, 8.8, 2.3, 12.6, 4)): q = random.Random(sd); P = [V((x0 + (x1 - x0) * i / 9 + q.uniform(-.25, .25), y0 + (y1 - y0) * i / 9 + q.uniform(-.3, .3), .09)) for i in range(10)]; [mesh('gcr', [tuple(a + V((0, -.10, 0))), tuple(b + V((0, -.10, 0))), tuple(b + V((0, .10, 0))), tuple(a + V((0, .10, 0)))], [(0, 1, 2, 3)], rl, False) for a, b in zip(P, P[1:])]
            for y, H, m, sd in ((150, 18, hl[0], 3), (210, 34, hl[1], 9)): cloth('hill', lambda u, v: ((u - .5) * y * 1.7, y + 12 * v, -2 + H * v ** .5 * (.12 + 1.0 * abs(noise.noise(V((u * 7, sd, 0)))) + .12 * noise.noise(V((u * 28, sd, 0))))), 120, 8, m, None, .001)
        elif part == 'globe':
            stage(k, sm, .2, 1, 600); lights(); point((1.2, 8.6, 3.0), 150, '#fff0e8', .5); e = group((2.80 + .08 * A.hurt, 14.0, 0), 6, .96); globe(f, e, A); tilt(e, 1.0 * A.hurt, 0); point((2.2, 11.6, 2.4), 16 + 130 * on_(A), '#b070ff', .2); catcher('#847c94')
        elif part == 'ice':
            stage(k, sm, 0, .62); lights(); e = group((-4.45, 17.2, 0), 6, 1.0); ice(f, e, A); tilt(e, .8 * A.hurt, 0); catcher('#847c94')
        elif part == 'star':
            stage(k, sm, .1, .62); lights(); e = group((-1.15 + .06 * A.hurt, 11.4, 0), 8, .86); star(f, e, A); tilt(e, 1.4 * A.hurt, 1.0); catcher('#847c94')
        else:
            stage(k, sm, .45, 1); lights(); e = group((3.92 + .06 * A.hurt, 10.1, 0), 14, .62); heli(f, e, A); tilt(e, 1.4 * A.hurt, .9); point((2.0, 8.6, 1.2), 100 * A.go, '#ffc060', .2); catcher('#847c94')
        shoot(f'{out}/{part}_{f}.png')
