# The Great Pestilence, chapter 9. blender -b -P tools/blender/pestilence.py -- OUT part frames scale samples
# parts: land | rat | famine | road | ship
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *
N = 8

def rat(f, e, A):
    # a rat as big as a house, hunched on broken grain sacks. A forepaw comes up, then rakes down while it lunges.
    w = tau * f / N; br = .025 * math.sin(w); r = random.Random(2); go, wd, hu = A.go, A.wind, A.hurt
    fur = mat('fur', '#54423f', .8); fur2 = mat('fur2', '#5f4c47', .8); fur3 = mat('fur3', '#33282e', .85); pink = mat('pink', '#a8605c', .6); pinkd = mat('pinkd', '#8c4c50', .7); tooth = mat('tooth', '#ecd890', .4); claw = mat('claw', '#e0d0b0', .5); eye = mat('eye', '#d8f050', .3, emit=2.4); dark = mat('dark', '#140c12', .5); gum = mat('gum', '#6c2430', .7)
    nod = .05 * math.sin(w - .6) * (1 - A.on) + .30 * wd - .34 * go + .18 * hu; lx = -.10 * wd * -1 - .45 * go + .22 * hu
    P = lambda x, y, z, a, b: (x, y, z + br, a, b); B = []
    B.append(loft('b', [P(1.55, 0, .75, .25, .22), P(1.30, 0, .95, .70, .62), P(.80, 0, 1.12, .98, .86), P(.20, 0, 1.42, .95, .82), P(-.35 + lx * .4, 0, 1.62, .78, .66), P(-.80 + lx * .8, 0, 1.70 + nod * .4, .56, .48), P(-1.10 + lx, 0, 1.70 + nod * .7, .42, .40)], fur, seg=22, n=4, parent=e))
    c = V((-1.10 + lx, 0, 1.78 + nod)); d = V((-.93, -.20, -.32 + .30 * wd + .10 * hu - .05 * go)).normalized(); s_ = d.cross(Z).normalized(); s_ = -s_ if s_.y < 0 else s_; up = s_.cross(d); up = -up if up.z < 0 else up; H = lambda a, b, u: c + d * a + s_ * b + up * u; L = lambda n, rows, m, seg=16, sm=True: loft(n, [tuple(H(*q[:3])) + q[3:] for q in rows], m, seg=seg, n=4, side=tuple(s_), parent=e, smooth=sm)
    gape = .20 + .02 * math.sin(w) + .10 * wd + .34 * go + .12 * hu
    L('head', [(-.18, 0, -.02, .40, .40), (.10, 0, .05, .45, .44), (.36, 0, .05, .39, .37), (.62, 0, -.02, .27, .26), (.92, 0, -.05, .20, .20), (1.16, 0, -.07, .155, .16), (1.27, 0, -.09, .06, .07)], fur2, 20)
    j = lambda a, z: (a, 0, z - gape * (a - .25) * 1.05); L('jaw', [j(.25, -.24) + (.12, .20), j(.55, -.24) + (.10, .15), j(.85, -.22) + (.07, .10), j(1.02, -.20) + (.03, .05)], fur, 12); L('gum', [j(.35, -.14) + (.05, .15), j(.65, -.16) + (.05, .11), j(.95, -.17) + (.02, .06)], gum, 10)
    L('nose', [(1.22, 0, -.06, .05, .06), (1.30, 0, -.05, .065, .075), (1.36, 0, -.06, .02, .03)], pink, 10)
    for s in (-1, 1):
        t0 = H(1.12, s * .045, -.17); q = (d * .10 - up).normalized(); loft('tooth', [tuple(t0) + (.045, .042), tuple(t0 + q * .16) + (.040, .040), tuple(t0 + q * .30 - d * .03) + (.016, .022)], tooth, seg=6, n=2, parent=e); t1 = H(*j(.98, -.17)) + s_ * s * .035; loft('tooth', [tuple(t1) + (.03, .03), tuple(t1 + up * .15 + d * .02) + (.010, .014)], tooth, seg=6, n=1, parent=e)
        L('socket', [(.32, s * .31, .16, .06, .05), (.46, s * .295, .14, .125, .09), (.62, s * .215, .08, .05, .04)], dark, 10); L('eye', [(.36, s * .345, .165, .02, .02), (.46, s * .345, .130, .075, .045), (.58, s * .275, .085, .02, .02)], eye, 10); L('brow', [(.22, s * .30, .36, .05, .06), (.42, s * .325, .275, .075, .075), (.66, s * .20, .130, .035, .04)], fur3, 8); L('pupil', [(.44, s * .385, .13, .05, .010), (.47, s * .388, .13, .05, .012)], dark, 6)
        # ears: thin pink cups with ragged edges
        o = H(-.10, s * .26, .28); ax = (up * .75 + s_ * s * .75 - d * .15).normalized(); sd = ax.cross(d).normalized()
        for m, k, ofs in ((fur, 1.0, 0), (pink, .78, -.03)): cloth('ear', lambda u, v: o + ax * (.37 * k * (1 - math.cos(u * 3.0)) * .72 * (1 - .10 * abs(math.sin(v * 21)) * u)) + sd * (.27 * k * math.sin(u * 2.75 + .15) * (v - .5) * 1.6) + d * (ofs * -1 + .10 * (1 - (2 * v - 1) ** 2) * -1 + .05), 10, 12, m, e, .02)
        for i in range(5): a = H(1.14, s * .11, -.10 + i * .012); tube('whisker', [a, a + s_ * s * .32 + up * (.10 - i * .05) + d * .05, a + s_ * s * .62 + up * (.10 - i * .09 + .03 * math.sin(w + i)) - d * .06], .009, claw, e, 4, 3, .003)
    # hind legs folded, long bare feet
    for s in (-1, 1):
        loft('thigh', [(1.05, s * .52, 1.55, .20, .12), (.78, s * .74, 1.12, .56, .28), (.42, s * .80, .72, .38, .22), (.30, s * .80, .48, .18, .14)], fur, seg=18, n=3, parent=e); loft('shin', [(.30, s * .80, .52, .16, .13), (.72, s * .82, .26, .12, .10), (.95, s * .82, .13, .10, .10)], fur3, seg=12, parent=e)
        loft('foot', [(1.02, s * .84, .12, .10, .10), (.60, s * .86, .09, .09, .12), (.10, s * .88, .08, .075, .15), (-.02, s * .88, .07, .05, .13)], pink, seg=12, parent=e)
        for i in range(4): a = V((.02, s * .88 + (i - 1.5) * .075, .07)); tube('toe', [a, a + V((-.18, (i - 1.5) * .05, .05)), a + V((-.32, (i - 1.5) * .07, .0))], .042, pink, e, 6, 2, .03); b = a + V((-.32, (i - 1.5) * .07, .0)); tube('claw', [b, b + V((-.07, 0, .015)), b + V((-.13, 0, -.04))], .024, claw, e, 5, 2, .004)
    # forepaws: the far one holds a sack, the near one strikes
    def paw(s, el, wr, spread):
        a = V((-.42 + lx * .5, s * .52, 1.42)); el, wr = V(el), V(wr); loft('arm', [tuple(a) + (.27, .20), tuple(a.lerp(el, .5)) + (.22, .17), tuple(el) + (.15, .13), tuple(el.lerp(wr, .55)) + (.115, .10), tuple(wr) + (.09, .09)], fur, seg=14, n=2, parent=e); g = (wr - el).normalized(); loft('palm', [tuple(wr - g * .02) + (.085, .09), tuple(wr + g * .10) + (.09, .13), tuple(wr + g * .18) + (.05, .11)], pink, seg=10, parent=e); n = g.cross(Y).normalized(); n = n if n.x < 0 else -n
        for i in range(4): b = wr + g * .16 + Y * (i - 1.5) * .06; q = b + g * .16 + Y * (i - 1.5) * spread + n * .05; tube('toe', [b, q], .036, pink, e, 6, 1, .028); tube('claw', [q, q + g * .09 + n * .03, q + g * .17 - n * .05], .030, claw, e, 5, 2, .004)
    paw(1, (-.85 + lx * .4, .58, .95), (-1.05 + lx * .3, .50, .42), .05); paw(-1, V((-.90, -.70, 1.02)) + V((-.05, -.05, .62)) * wd + V((-.55, -.02, .20)) * go + V((.1, 0, .3)) * hu, V((-1.20, -.66, .62)) + V((.05, -.10, 1.62)) * wd + V((-1.02, .02, .10)) * go + V((.1, 0, .5)) * hu, .05 + .06 * (wd + go))
    # a bald ringed tail that curls round in front
    sw = .10 * math.sin(w) + .35 * (go - wd); T = [(1.45, 0, .62), (1.95, -.35, .28), (2.05, -.95, .12), (1.45, -1.38, .10), (.55, -1.52 - sw * .3, .10), (-.25, -1.48 - sw * .6, .12 + .05 * abs(sw)), (-.80, -1.30 - sw, .20 + .12 * abs(sw))]; tube('tail', [V(p) for p in T], .15, pinkd, e, 10, 6, .02); R = spline([tuple(p) for p in T], 6)
    for i in range(1, 34): p, p2 = V(R[i]), V(R[i + 1]); q = .15 - .13 * i / 36; loft('ring', [tuple(p) + (q * 1.12,) * 2, tuple(p.lerp(p2, .3)) + (q * 1.08,) * 2], pink, seg=10, n=1, parent=e)
    # matted fur: long along the back, short on the flanks
    top = lambda x: float(__import__('numpy').interp(x, (-1.0, -.35, .2, .8, 1.3, 1.55), (2.10, 2.36, 2.34, 2.08, 1.62, 1.0))) + br; half = lambda x: float(__import__('numpy').interp(x, (-1.0, -.35, .2, .8, 1.3, 1.55), (.44, .68, .84, .88, .64, .25))); mid = lambda x: float(__import__('numpy').interp(x, (-1.0, -.35, .2, .8, 1.3, 1.55), (1.70, 1.62, 1.42, 1.12, .95, .75)))
    for i in range(620):
        x = r.uniform(-1.0, 1.5); q = r.uniform(-1.9, .5) if i % 4 else r.uniform(-.35, .35); m = mid(x); p = V((x + lx * max(0, -x) * .8, math.sin(q) * half(x), m + math.cos(q) * (top(x) - m))); n = V((0, math.sin(q), math.cos(q))); v = V((.85, 0, -.35 - .25 * abs(math.sin(q)))); v = (v - n * v.dot(n)).normalized(); ln = r.uniform(.18, .32) * (1.7 if i % 4 == 0 else 1) * (1 + .3 * (wd + hu)); lift = .10 if i % 4 else .20 + .12 * (wd + hu)
        loft('lock', [tuple(p - n * .02) + (.045, .030), tuple(p + v * ln * .55 + n * lift * .6) + (.030, .020), tuple(p + v * ln + n * lift * .5) + (.002, .002)], (fur, fur2, fur3, fur)[i % 4], seg=5, n=1, parent=e)
    for i in range(70): a = H(r.uniform(-.25, .35), r.uniform(-.32, .32), r.uniform(.24, .34)); loft('lock', [tuple(a) + (.035, .025), tuple(a - d * .12 + up * .09) + (.022, .016), tuple(a - d * .22 + up * .07) + (.002, .002)], (fur, fur3)[i % 2], seg=5, n=1, parent=e)
    for i in range(26): a = c + d * -.05 + s_ * r.uniform(-.38, .38) - up * r.uniform(.12, .32); loft('lock', [tuple(a) + (.04, .03), tuple(a + V((.04, 0, -.22))) + (.002, .002)], fur2, seg=5, n=1, parent=e)

def sack(p, q, m, e, seed=0, lean=0):
    r = random.Random(seed); x, y, z = p; loft('sack', [(x, y, z, q * .85, q * .75), (x + lean * .2, y, z + q * .5, q, q * .9), (x + lean * .5, y, z + q * 1.1, q * .85, q * .75), (x + lean * .8, y, z + q * 1.45, q * .30, q * .28), (x + lean, y, z + q * 1.7, q * .42, q * .36)], m, seg=12, n=2, parent=e, smooth=False)

def crow(p, yaw, wing, peck, e, M, ph=0, q=1.0, roll=0):
    # wing 0 folded, 1 spread. peck 0 looking up, 1 head down. faces -X
    g = group(p, yaw, q, e); bk, gl, be, ey = M; t = -.35 - .5 * peck * (1 - wing) + .35 * wing; d = V((-math.cos(t), 0, math.sin(-t) * .6)).normalized(); u = V((d.z, 0, -d.x)); u = -u if u.z < 0 else u; o = V((0, 0, .30)); Q = lambda a, b, c_: o + d * a + Y * b + u * c_
    loft('bod', [tuple(Q(-.30, 0, .02)) + (.05, .05), tuple(Q(-.12, 0, 0)) + (.13, .12), tuple(Q(.10, 0, 0)) + (.15, .13), tuple(Q(.26, 0, .05)) + (.10, .09)], bk, seg=12, n=3, parent=g); hd = Q(.33, 0, .13 - .14 * peck * (1 - wing)); loft('head', [tuple(hd - d * .10) + (.07, .07), tuple(hd) + (.105, .09), tuple(hd + d * .09) + (.06, .055)], bk, seg=12, parent=g); dn = (d - Z * (.15 + .6 * peck * (1 - wing))).normalized()
    loft('beak', [tuple(hd + d * .07) + (.050, .038), tuple(hd + d * .07 + dn * .13) + (.034, .024), tuple(hd + d * .06 + dn * .25) + (.004, .004)], be, seg=6, n=1, parent=g); [loft('eye', [tuple(hd + d * .05 + Y * s * .072 + u * .03) + (.012, .012), tuple(hd + d * .07 + Y * s * .074 + u * .03) + (.02, .016), tuple(hd + d * .09 + Y * s * .066 + u * .03) + (.01, .01)], ey, seg=6, parent=g) for s in (-1, 1)]
    for i in range(5): a = (i - 2) * .16; mesh('tl', [Q(-.24, -.02 + a * .3, .03), Q(-.24, .02 + a * .3, .03), Q(-.62, a * .75 + .035, -.02), Q(-.62, a * .75 - .035, -.02)], [(0, 1, 2, 3)], (bk, gl)[i % 2], False, g)
    for s in (-1, 1):
        sh = Q(.14, s * .10, .08); el = wing
        for i in range(8):
            k = i / 7; fold = Q(-.10 - .50 * k * .8, s * (.13 - .02 * k), .06 - .09 * k); a = 1.45 - 1.75 * k; tip = sh + V((-.25 * math.sin(-a + 1.2) * .6 + .10 + .38 * k, s * (.90 - .30 * k), .62 * math.sin(roll + .25) - .10 * k)); root = sh + V((.05 + .22 * k, s * .34 * (1 - k), .18 * math.sin(roll + .3))); p0, p1 = Q(.12 - .22 * k, s * .13, .10 - .03 * k).lerp(root, el), fold.lerp(tip, el); v = (p1 - p0).normalized(); sd = v.cross(V((0, s * (1 - el), 1)).normalized()).normalized() * .055
            mesh('wg', [p0 - sd, p0 + sd, p1 + sd * .8, p1 + v * .06, p1 - sd * .8], [(0, 1, 2, 3, 4)], (bk, gl)[i % 2], False, g)
    if wing < .5: [tube('leg', [Q(.0, s * .05, -.10), V((-.02, s * .06, .0)), V((-.10, s * .06, .0))], .012, be, g, 4, 1) for s in (-1, 1)]

def famine(f, e, A):
    # an empty grain cart with a broken wheel, a few split sacks, and crows. They burst up together when it attacks.
    w = tau * f / N; wood = mat('cw', '#9c7450', .9); woodd = mat('cwd', '#74543a', .95); iron = mat('ci', '#4c4a52', .6); sk = mat('sk', '#a88c60', .95); gr = mat('gr', '#c89c48', .9); M = (mat('crow', '#26242e', .6), mat('crow2', '#464860', .5), mat('beak', '#5c5650', .5), mat('ceye', '#e8d050', .4, emit=1.2)); c = group((0, 0, 0), 0, 1, e); c.rotation_euler = (0, .13, 0)
    [box('plank', (.1, -.46 + i * .23, .62), (1.9, .21, .06), wood if i % 2 else woodd, c) for i in range(5)]; [box('side', (.1, s * .58, .80 + j * .16), (1.95, .05, .14), wood if j else woodd, c) for s in (-1, 1) for j in range(2)]; [box('stk', (-.80 + i * .60, s * .62, .84), (.07, .05, .62), woodd, c) for i in range(4) for s in (-1, 1)]; [box('end', (1.07, 0, .76 + j * .16), (.05, 1.15, .14), wood, c) for j in range(2)]; [box('shaft', (-1.35, s * .36, .50), (1.3, .07, .08), woodd, c, (0, -.22, 0)) for s in (-1, 1)]
    def wheel(x, y, z, tl, miss):
        g = group((x, y, z), 0, 1, e); g.rotation_euler = tl; n = 14; [tube('rim', [V((.44 * math.cos(a), 0, .44 * math.sin(a))) for a in [tau * (i + t / 3) / n for t in range(4)]], .05, wood if i % 2 else woodd, g, 6, 1) for i in range(n) if i not in miss]; [tube('spk', [V((0, 0, 0)), V((.42 * math.cos(a), 0, .42 * math.sin(a)))], .028, wood, g, 5, 1) for i, a in enumerate([tau * i / 8 for i in range(8)]) if i not in miss]; tube('hub', [V((0, -.09, 0)), V((0, .09, 0))], .09, iron, g, 8, 1)
    wheel(.25, -.76, .44, (0, 0, 0), ()); wheel(.25, .76, .44, (0, 0, 0), ()); wheel(-1.30, -.70, .10, (1.25, .1, .3), (2, 3, 4))
    sack((1.45, -.55, 0), .24, sk, e, 1, -.1); sack((-.55, -.95, 0), .20, sk, e, 2, .15); loft('sack', [(.95, -1.02, .10, .10, .05), (1.10, -1.00, .13, .16, .19), (1.38, -.98, .11, .12, .20), (1.55, -.96, .06, .05, .15)], sk, seg=10, n=2, parent=e, smooth=False)
    r = random.Random(5); [loft('gr', [(x, y, .0, .03, .03), (x, y, .03, .02, .02)], gr, seg=5, n=1, parent=e) for x, y in [(r.uniform(.4, 1.2), r.uniform(-1.35, -.95)) for _ in range(46)]]
    fly = (.35, .8, 1, 1, .85, .35, .7, .3)[A.i] if A.on else 0
    for i, (x, y, z, yaw, dx, dz) in enumerate(((-.72, -.60, 1.12, 10, -1.05, .75), (.10, -.62, 1.08, 34, -.62, 1.10), (.92, -.40, 1.02, -16, -.25, 1.35), (-.15, -1.10, .02, 24, -1.20, .30), (1.45, -.52, .42, 30, -.30, .80), (.50, .55, 1.08, 14, -.5, 1.55))):
        flap = math.sin(A.i * 2.1 + i * 1.4); pk = max(0, math.sin(w + i * 1.9)) ** 2 * .9; k = min(1, fly * 1.6); crow((x + dx * fly, y, z + dz * fly + .03 * abs(math.sin(w + i)) * (1 - k)), yaw * (1 - .5 * fly), k, pk, e, M, i, .78, flap * .95)

def camel(f, e, A, M, ph=0):
    # two humps, a shaggy neck, bales roped on. The neck snakes out and it spits and stamps.
    hide, hair, dark, bl, bl2, bale, rope, eye, tooth = M; w = tau * f / N + ph; br = .012 * math.sin(w); go, wd, hu = A.go, A.wind, A.hurt; r = random.Random(3); st = .20 * go - .10 * wd
    loft('trunk', [(1.00, 0, 1.36, .20, .18), (.80, 0, 1.38, .36, .28), (.35, 0, 1.38, .40, .36), (-.15, 0, 1.38, .41, .36), (-.60, 0, 1.40, .38, .28), (-.82, 0, 1.38, .22, .18)], hide, seg=18, n=3, parent=e)
    for x, q, ln in ((.42, .95, .10), (-.36, 1.0, -.04)): loft('hump', [(x, 0, 1.58, .26 * q, .24), (x + ln * .3, 0, 1.86, .23 * q, .18), (x + ln, 0, 2.08, .13 * q, .10), (x + ln * 1.4, 0, 2.17, .03, .03)], hide, seg=14, n=2, parent=e); [loft('lock', [(x + ln + r.uniform(-.12, .12), r.uniform(-.08, .08), 2.02, .035, .03), (x + ln * 1.6 + r.uniform(-.16, .16), r.uniform(-.13, .13), 1.98 + r.uniform(.02, .22), .004, .004)], hair, seg=5, n=1, parent=e) for _ in range(14)]
    n0 = V((-.72, 0, 1.40)); n1 = V((-1.08 - .10 * go, 0, 1.22 + .10 * wd)); n2 = V((-1.36 - .28 * go + .16 * wd + .16 * hu, 0, 1.52 + .16 * wd - .04 * go)); n3 = V((-1.42 - .55 * go + .24 * wd + .26 * hu, 0, 1.98 + .10 * wd - .22 * go + .06 * hu + br)); loft('neck', [tuple(n0) + (.26, .19), tuple(n1) + (.20, .14), tuple(n2) + (.145, .11), tuple(n3) + (.115, .095)], hide, seg=16, n=5, parent=e); R = spline([tuple(q) for q in (n0, n1, n2, n3)], 9)
    for i in range(90): k = r.randrange(2, 24); p = V(R[k]); y = r.uniform(-.10, .10); loft('lock', [tuple(p + V((-.05, y, -.10))) + (.035, .03), tuple(p + V((-.04 + r.uniform(-.05, .05), y * 1.3, -.32 - r.uniform(0, .10)))) + (.004, .004)], hair, seg=5, n=1, parent=e)
    d = V((-1, -.16, -.12 + .28 * wd + .10 * go + .3 * hu)).normalized(); s_ = Z.cross(d).normalized(); up = d.cross(s_); up = -up if up.z < 0 else up; H = lambda a, b, c: n3 + d * a + s_ * b + up * c; L = lambda n, rows, m, seg=14: loft(n, [tuple(H(*q[:3])) + q[3:] for q in rows], m, seg=seg, side=tuple(s_), parent=e); gp = .02 + .14 * go + .06 * hu
    L('head', [(-.08, 0, .02, .10, .09), (.04, 0, .07, .145, .115), (.20, 0, .05, .120, .095), (.36, 0, .00, .088, .072), (.49, 0, -.02, .086, .078), (.56, 0, -.03, .04, .05)], hide, 16); L('jaw', [(.10, 0, -.07, .05, .06), (.30, 0, -.095 - gp * .5, .045, .055), (.47, 0, -.115 - gp, .035, .05)], hide, 10); L('nostril', [(.52, -.05, .02, .008, .008), (.535, -.05, .025, .018, .012)], dark, 6)
    for s in (-1, 1): L('eye', [(.12, s * .098, .10, .01, .01), (.155, s * .098, .10, .030, .022), (.19, s * .088, .095, .01, .01)], dark, 8); L('brow', [(.08, s * .092, .15, .02, .02), (.16, s * .098, .145, .026, .022), (.23, s * .08, .12, .01, .01)], hair, 8); L('ear', [(-.02, s * .09, .15, .02, .02), (-.05, s * .13, .22, .032, .018), (-.07, s * .14, .29, .004, .004)], hide, 8)
    for i in range(10): L('lock', [(r.uniform(-.08, .08), r.uniform(-.06, .06), .18, .03, .025), (r.uniform(-.02, .14), r.uniform(-.09, .09), .27, .004, .004)], hair, 5)
    for x, s, k in ((-.58, -1, 1), (-.60, 1, -1), (.74, -1, -1), (.76, 1, 1)):
        q = st * k; lift = max(0, k) * .16 * go; b = 1 if x > 0 else -1
        loft('leg', [(x, s * .20, 1.22, .20 if x > 0 else .15, .11), (x + (.05 if x > 0 else .0) - q * .5, s * .22, .80, .105, .075), (x - q * .8, s * .22, .60 + lift, .088, .072), (x - q * .9, s * .22, .50 + lift, .060, .052), (x + (.05 if x > 0 else 0) - q * .9, s * .22, .20 + lift, .048, .045), (x - q, s * .22, .10 + lift, .058, .055)], hide, seg=12, n=2, parent=e); loft('hoof', [(x + .02 - q, s * .22, .11 + lift, .06, .06), (x - .03 - q, s * .22, .05 + lift, .10, .085), (x - .08 - q, s * .22, .01 + lift, .11, .09)], dark, seg=8, n=1, parent=e)
        if x < 0: [loft('lock', [(x + r.uniform(-.09, .09), s * .24, 1.05, .035, .03), (x + r.uniform(-.09, .09), s * .27, .74, .004, .004)], hair, seg=5, n=1, parent=e) for _ in range(9)]
    tube('tail', [V((.98, 0, 1.45)), V((1.12, 0, 1.20)), V((1.10 + .1 * go, .10 * math.sin(w), .92))], .032, hide, e, 6, 3, .02); loft('lock', [(1.10 + .1 * go, .1 * math.sin(w), .95, .05, .05), (1.12 + .1 * go, .1 * math.sin(w), .74, .01, .01)], hair, seg=6, n=1, parent=e)
    sag = .05 * hu + .02 * abs(math.sin(w))
    cloth('blk', lambda u, v: (lambda q: (-.62 + 1.30 * u, .43 * math.sin(max(-1.57, min(1.57, q * 1.9))), 1.80 + .10 * math.cos(u * 9.5) * (1 - abs(q)) - (1 - math.cos(min(1.57, abs(q) * 1.9))) * .34 - max(0, abs(q) - .8) * 1.5 - .04 * math.sin(u * 33) * (abs(q) > .97)))((v - .5) * 2), 22, 30, bl, e, .025); tube('hem', [V((-.62 + 1.30 * i / 16, -.445, 1.18 - .02 * (i % 2))) for i in range(17)], .022, bl2, e, 5, 1)
    for s in (-1, 1):      # bales on both flanks
        for x, q in ((-.26, 1), (.36, .92)): box('bale', (x, s * .60, 1.40 - sag), (.52 * q, .30, .56 * q), bale, e, (0, .05 * (1 if x > 0 else -1), 0), .05); [box('cord', (x + k * .14, s * .60, 1.40 - sag), (.030, .325, .58 * q), rope, e, (0, .05 * (1 if x > 0 else -1), 0)) for k in (-1, 1)]; box('cord', (x, s * .60, 1.44 - sag), (.535 * q, .325, .03), rope, e)
    loft('roll', [(-.70, -.02, 1.98, .02, .02), (-.05, -.52, 1.86, .10, .10), (.62, -.46, 1.88, .10, .10), (.66, -.46, 1.88, .02, .02)], bl2, seg=10, n=2, parent=e) if ph else None

def lights():
    world('#54645c', .85); sun((.80, .22, -.38), 4.3, '#f0e8c4', .03); sun((-.5, .6, -.4), 1.2, '#6c9c98', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 190, '#b8d0c0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 900, '#d0e0a0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); st = mat('qst', '#8c8c80', .92); std = mat('qstd', '#686c68', .95); sts = mat('qsts', '#a4a08c', .92); wood = mat('wd', '#5c4838', .95); dk = mat('dk', '#22262a', 1); wl = [mat('w%d' % i, c, .95) for i, c in enumerate(('#a8a080', '#8c8474', '#94785c', '#7c8478'))]; rf = [mat('r%d' % i, c, .95) for i, c in enumerate(('#74483c', '#5c4440', '#6c5c48'))]; lit = mat('lit', '#ffd060', .6, emit=1.6); hill = mat('hill', '#50645c', 1); hill2 = mat('hill2', '#3c5450', 1)
            def sea(u, v): y = 12.5 + 110 * v ** 2; x = (u - .5) * (26 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.75 + .05 * noise.noise(p) + .025 * noise.noise(p * 3))
            cloth('sea', sea, 240, 120, mat('sea', '#3c5c58', .14), None, .001)
            for i in range(12): x = -110 + i * 20; loft('hill', [(x, 128, -2, 20, 9), (x, 128, 4 + 5 * abs(math.sin(i * 2.1)), 12, 6), (x, 128, 9 + 8 * abs(math.sin(i * 2.1)), 2, 1)], (hill, hill2)[i % 2], seg=10, n=1, smooth=False)
            # the town across the harbour, stacked up its slope, a church and a wall
            for i in range(74): row = i % 4; x = -58 + (i // 4) * 6.0 + r.uniform(-1.4, 1.4) + row * 1.4; y = 52 + row * 6; g = gable(x, y, r.uniform(-14, 14), r.uniform(3.2, 4.4), 3.6, r.uniform(2.6, 5) + row * 1.6, wl[r.randrange(4)], rf[r.randrange(3)], dk, lit, None, i)
            for x, h in ((-24, 13), (21, 10)): box('ct', (x, 66, h / 2), (4, 4, h), wl[1]); loft('sp', [(x, 66, h, 2.9, 2.9), (x, 66, h + 8, .05, .05)], rf[1], seg=4, n=1, smooth=False); box('cb', (x, 63.9, h - 1.8), (1.4, .1, 2), dk); box('cn', (x + 6, 67, 3.5), (9, 5, 7), wl[1])
            for i in range(30): x = -46 + i * 3.1; box('qw', (x, 48, -.2), (3.0, 1.2, 1.6), (st, std)[i % 2])
            for x, y, q in ((-9.5, 30, 1), (-16, 36, 1.1), (13, 34, 1)): loft('boat', [(x - 1.8 * q, y, .1, .06, .1), (x - 1.2 * q, y, -.45, .30, .45), (x + 1.2 * q, y, -.45, .30, .45), (x + 1.8 * q, y, .1, .06, .1)], wood, seg=10, n=3); tube('bm', [V((x, y, -.4)), V((x, y, 3.2 * q))], .06, wood, None, 6, 1); tube('bs', [V((x - .9 * q, y - .1, .9)), V((x + 1.1 * q, y - .1, 2.4 * q))], .10, wl[0], None, 6, 1)
            # the quay: big wet slabs, an edge with bollards, coiled rope, a stair
            for i in range(-15, 15):
                for j in range(9): x = i * 1.05 + (.52 if j % 2 else 0); y = 3.6 + j * .98; c = r.random(); box('flag', (x, y, -.09 + r.uniform(-.014, .014)), (1.01, .945, .18), st if c < .6 else std if c < .88 else sts, bevel=.025)
            [box('edge', (-14 + i * 1.3, 12.5, -.10 + r.uniform(-.012, .012)), (1.26, .62, .40), (sts, st)[i % 2], bevel=.03) for i in range(24)]
            for x in (-5.2, -2.6, 0.2, 5.6): loft('bol', [(x, 12.3, .05, .15, .15), (x, 12.3, .42, .13, .13), (x, 12.3, .44, .20, .20), (x, 12.3, .58, .17, .17)], dk, seg=10, n=1, smooth=False); [tube('cr', [V((x + .20 * math.cos(a), 12.3 + .20 * math.sin(a), .16 + z)) for a in [i * tau / 12 for i in range(13)]], .035, wl[0], None, 6, 1) for z in (0, .07)]
            for i in range(16): x = r.uniform(-6, 6); y = r.uniform(4.5, 9); box('straw', (x, y, .015), (r.uniform(.2, .5), .03, .02), wl[2], None, (0, 0, r.uniform(0, 3)))
            for x, y in ((-6.6, 11.2), (-6.1, 11.7), (-7.3, 11.5)): loft('brl', [(x, y, 0, .24, .24), (x, y, .35, .31, .31), (x, y, .70, .24, .24)], wood, seg=12, n=3); [tube('hp', [V((x + q * math.cos(a), y + q * math.sin(a), z)) for a in [i * tau / 14 for i in range(15)]], .02, dk, None, 5, 1) for z, q in ((.12, .28), (.58, .28))]
        elif part == 'rat':
            stage(k, sm, .5, 1, 576); lights(); point((1.6, 7.2, 3.2), 150, '#e8f0b0', .4); e = group((3.55, 10.7, 0), 30, 1.02); rat(f, e, A); sk = mat('sk', '#a88c60', .95); wood = mat('bw', '#6c5038', .95); [sack(p, q, sk, e, i, .1) for i, (p, q) in enumerate((((1.7, -.75, 0), .30), ((1.15, -1.0, 0), .26), ((-.55, .7, 0), .30)))]; catcher('#74786c')
        elif part == 'famine':
            stage(k, sm, .3, 1); lights(); e = group((1.42, 8.5, 0), 20, .62); famine(f, e, A); catcher('#74786c')
        elif part == 'ship':
            stage(k, sm, .2, .85); lights(); e = group((.42, 15.2, -.45), 6, 1.14); g_ = mesh('gq', [(-30, 0, .02), (30, 0, .02), (30, 12.8, .02), (-30, 12.8, .02)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True; ship(e, f, N, A); e.rotation_euler.x = .03 * math.sin(tau * f / N) + .10 * A.wind - .14 * A.go + .10 * A.hurt; e.location.z += .04 * math.sin(tau * f / N); point((.6, 13.0, 1.4), 25 + 50 * A.go, '#a8e04c', .3)
        else:
            stage(k, sm, .05, .75); lights(); point((-3, 7, 2.6), 70, '#e8f0c0', .3); M = (mat('cam', '#94704e', .85), mat('camh', '#6c4a34', .9), mat('camd', '#241a18', .6), mat('blk', '#8c3c34', .9), mat('blk2', '#d8a848', .8), mat('bale', '#a89878', .95), mat('cord', '#54402c', .9), mat('ey', '#181014', .4), mat('tooth', '#e8dcb0', .5)); e = group()
            for i, (x, y, yaw) in enumerate(((-1.02, 10.1, 30),)): q = group((x, y, 0), yaw, .92, e); camel(f, q, A, M, i * 2.2); tilt(q, 5 * A.wind - 3 * A.go + 5 * A.hurt, .6, .10 * A.hurt)
            catcher('#74786c')
        shoot(f'{out}/{part}_{f}.png')
