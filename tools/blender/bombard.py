# The Great Bombard, chapter 15. blender -b -P tools/blender/bombard.py -- OUT set frames scale samples
# sets: land | gun (gun + barrel) | crew | elephant
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd
N = 8; tau = 2 * math.pi

def ring(R, x, r, m, p, wd=.05, out=.03, seg=40):
    loft('band', [(x - wd, 0, 0, r, r), (x - wd * .7, 0, 0, r + out, r + out), (x + wd * .7, 0, 0, r + out, r + out), (x + wd, 0, 0, r, r)], m, seg=seg, n=1, parent=p)
def gun(f, e, bar, bod):
    w = tau * f / N; r = random.Random(2); br = mat('bronze', '#d0924a', .40, .62, '#9a6630', 4, .35, 14); brd = mat('bronzed', '#8a6a34', .5, .5, '#4c7a68', 6, .5, 20); iron = mat('iron', '#3e3a42', .5, .85, '#241f28', 6, .6, 16); hot = mat('hot', '#ff8a30', .5, emit=2.0 + .5 * math.sin(w)); wood = mat('wood', '#7a5030', .8, 0, '#4a2e1e', 5, .7, 12, (1, 6, 6)); woodd = mat('woodd', '#54361f', .85, 0, '#321f16', 6, .7, 14); void = mat('void', '#0c0808', 1); rope = mat('rope', '#a88858', .95, 0, '#705634', 20, .6, 60)
    tilt = group((0, 0, 1.30), 0, 1, bod); tilt.rotation_euler = (0, math.radians(9), 0); tb = group((0, 0, 1.30), 0, 1, bar); tb.rotation_euler = tilt.rotation_euler
    # the iron heart of the gun, red hot along its seams
    loft('core', [(-2.45, 0, 0, .46, .46), (-1.2, 0, 0, .46, .46), (.6, 0, 0, .46, .46), (.7, 0, 0, .37, .37), (2.0, 0, 0, .37, .37), (2.2, 0, 0, .28, .28)], iron, seg=30, n=2, parent=tilt)
    for i in range(12): a = tau * i / 12; g = [V((-2.44 + k * .30, math.cos(a + .05 * math.sin(k * 2.1 + i)) * .462, math.sin(a + .05 * math.sin(k * 2.1 + i)) * .462)) for k in range(11)]; tube('seam', g, .014, hot if i % 2 else iron, tilt, 5, 1)
    for x in (-1.8, -.9, 0): ring(0, x, .46, iron, tilt, .06, .03)
    # the bronze casing: a wide chase in front, a narrow powder chamber behind
    rows = [(-2.62, .60), (-2.58, .72), (-2.42, .74), (-2.36, .66), (-1.0, .65), (.42, .66), (.50, .74), (.66, .74), (.72, .56), (1.0, .53), (2.05, .53), (2.12, .62), (2.30, .62), (2.36, .50), (2.44, .20), (2.46, .02)]
    for a, b in zip(rows, rows[1:]): loft('shell', [(a[0], 0, 0, a[1], a[1]), (b[0], 0, 0, b[1], b[1])], br, seg=56, n=1, parent=tb)
    loft('bore', [(-2.625, 0, 0, .605, .605), (-2.62, 0, 0, .45, .45)], br, seg=56, n=1, parent=tb); loft('hole', [(-2.64, 0, 0, .44, .44), (-2.63, 0, 0, .44, .44)], void, seg=40, n=1, parent=tb); [loft('ember', [(-2.65 - i * .004, .025 * i, -.02 * i, .40 - i * .062, .40 - i * .062), (-2.648 - i * .004, .025 * i, -.02 * i, .40 - i * .062, .40 - i * .062)], mat('emb', c, .9, emit=1), seg=30, n=1, parent=tb) for i, c in enumerate(('#2a0e0c', '#4c140e', '#7e2410', '#b84416', '#e87a24'))]
    for x in (-2.0, -1.3, -.6, .1): ring(0, x, .655, br, tb, .07, .045); ring(0, x - .10, .655, brd, tb, .02, .02); ring(0, x + .10, .655, brd, tb, .02, .02)
    for x in (1.2, 1.7): ring(0, x, .53, br, tb, .06, .04)
    for x0, n in ((-1.65, 24), (-.95, 24), (-.25, 24)):     # raised pattern running round the casing between the bands
        for i in range(n):
            a = tau * i / n; c = V((x0, math.cos(a) * .665, math.sin(a) * .665)); t = V((0, -math.sin(a), math.cos(a))); X = V((1, 0, 0)); q = .075; tube('leaf', [c - X * .19, c - X * .08 + t * q, c + X * .08 + t * q * .4, c + X * .19, c + X * .08 - t * q * .4, c - X * .08 - t * q, c - X * .19], .013, brd, tb, 5, 1)
    for i in range(20): a = tau * i / 20; box('stud', (.58, math.cos(a) * .745, math.sin(a) * .745), (.09, .05, .05), brd, tb, (a, 0, 0), .01); box('stud', (-2.50, math.cos(a) * .745, math.sin(a) * .745), (.07, .05, .05), brd, tb, (a, 0, 0), .01)
    for s in (-1, 1): tube('lug', [V((.0, s * .64, .14)), V((.0, s * .80, .34)), V((.26, s * .80, .34)), V((.26, s * .64, .14))], .045, br, tb, 8, 4)
    tube('vent', [V((1.9, 0, .52)), V((1.9, 0, .64))], .06, iron, tb, 8, 1)
    # the bed: great baulks of timber, iron-strapped, on spoked wheels
    for s in (-1, 1):
        box('beam', (.15, s * .66, .74), (4.5, .24, .42), wood, bod, (0, .02, 0), .02); box('beam2', (.35, s * .66, 1.08), (3.0, .20, .26), wood, bod, (0, .06, 0), .02); [box('strap', (x, s * .66, .86), (.10, .29, .74), iron, bod, (0, .03, 0), .01) for x in (-1.6, -.6, .5, 1.5)]; [box('bolt', (x, s * .82, z), (.05, .03, .05), br, bod) for x in (-1.6, -.6, .5, 1.5) for z in (.62, .82, 1.04)]
        for x, q in ((-1.15, .66), (1.55, .58)):
            c = V((x, s * .98, q)); P = lambda a, rr, y=0: c + V((math.cos(a) * rr, y, math.sin(a) * rr)); n = 36
            for y0, y1, r0, r1, m in ((-.085, .085, q - .15, q - .025, wood), (-.095, .095, q - .025, q, iron)):
                vs = [P(tau * i / n, rr, y) for y in (y0, y1) for rr in (r0, r1) for i in range(n)]; fs = []
                for i in range(n): j = (i + 1) % n; fs += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (n + i, n + j, 3 * n + j, 3 * n + i), (i, 2 * n + i, 2 * n + j, j)]
                mesh('rim', vs, fs, m, False, bod)
            for i in range(10): a = tau * i / 10 + .2; tube('spoke', [P(a, .10), P(a, q - .13)], .045, wood, bod, 8, 1, .036)
            loft('hub', [tuple(c + V((0, -.16, 0))) + (.09, .09), tuple(c + V((0, -.10, 0))) + (.14, .14), tuple(c + V((0, .10, 0))) + (.14, .14), tuple(c + V((0, .16, 0))) + (.09, .09)], wood, seg=16, n=1, side=(1, 0, 0), parent=bod); loft('cap', [tuple(c + V((0, s * .15, 0))) + (.10, .10), tuple(c + V((0, s * .20, 0))) + (.06, .06)], iron, seg=12, n=1, side=(1, 0, 0), parent=bod)
    for x in (-1.9, -1.15, .2, 1.55, 2.2): box('cross', (x, 0, .62), (.24, 2.0 if x in (-1.15, 1.55) else 1.4, .20), woodd, bod, bevel=.02)
    for x in (-.25, 1.0):       # ropes lashed over the casing go with it
        rr = .72 if x < .5 else .60; tube('lash', [V((x + .03 * math.sin(a * 3), math.cos(a) * rr, math.sin(a) * rr)) for a in [-.35 + i * (math.pi + .7) / 18 for i in range(19)]], .034, rope, tb, 7, 1); tube('lash', [V((x + .09, math.cos(a) * rr, math.sin(a) * rr)) for a in [-.35 + i * (math.pi + .7) / 18 for i in range(19)]], .034, rope, tb, 7, 1)
    for i in range(3): box('wedge', (2.0 - i * .1, 0, .84 + i * .09), (.6 - i * .1, .5, .10), woodd, bod)

def jan(k, f, r):
    e = group(); w = tau * f / N; coats = (('#a8322c', '#701f24'), ('#2f5a7a', '#1f3c56'), ('#3f6a44', '#28482f')); cl = mat('coat', *[coats[k % 3][0], .85, 0, coats[k % 3][1], 6, .5, 20]); wh = mat('cap', '#efe6d2', .85, 0, '#cbbda4', 6, .4, 26); skin = mat('skin', '#bd8458', .6, 0, '#9c6646', 8, .1); hair = mat('hair', '#1c1412', .6); lea = mat('lea', '#6a3f26', .6); gold = mat('gold', '#d8a03c', .3, .85); trou = mat('tr', '#d2c3a4', .9, 0, '#a8977c', 6, .4, 20); wood = mat('wd', '#6a4228', .6); steel = mat('st', '#a9adb8', .3, .9); X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)); st = (.13, -.05, .06)[k % 3]; A = act(f, N); aim = (.45, 1, 1, 1, .85, .35)[A.i] if 0 <= A.i < 6 else 0; back = .11 * A.kick + .17 * A.hurt - .05 * aim * (A.kick < .3)
    for s in (-1, 1): q = st * s; loft('leg', [(0, s * .09, .86, .11, .10), (q * .5, s * .12, .62, .115, .11), (q, s * .12, .42, .09, .085), (q, s * .12, .34, .05, .05)], trou, seg=14, pw=2.4, parent=e); loft('boot', [(q, s * .12, .40, .062, .058), (q + .01, s * .12, .14, .05, .048), (q - .02, s * .125, .05, .055, .05), (q - .15, s * .13, .035, .035, .045), (q - .20, s * .135, .055, .012, .02)], lea, seg=12, parent=e)
    ln = (.10, .02, .16)[k % 3]; hip = V((0, 0, .90)); ch = V((-ln * .7 + back * .6, 0, 1.24)); nk = V((-ln + back, 0, 1.44 - .03 * A.hurt)); loft('coat', [(0, 0, .46, .19, .21), (0, 0, .70, .165, .185), tuple(hip) + (.135, .16), tuple(ch) + (.145, .195), tuple(ch.lerp(nk, .6)) + (.11, .17), tuple(nk) + (.055, .06), tuple(nk + Z * .06) + (.05, .05)], cl, seg=22, pw=2.3, parent=e)
    for s in (-1, 1): cloth('flap', lambda u, v, s=s: (-.17 - .05 * u + .02 * math.sin(v * 9), s * (.02 + .19 * v), .88 - .45 * u - .03 * v), 6, 8, cl, e); tube('edge', [V((-.18 - .05 * u, s * .02, .88 - .45 * u)) for u in (0, .5, 1)], .012, gold, e, 5, 2)
    tube('sash', [hip + V((.150 * math.cos(a), .175 * math.sin(a), .0)) for a in [i * tau / 16 for i in range(17)]], .036, mat('sash', '#d8a848', .8, 0, '#a87a2c', 9), e, 8, 1)
    for i in range(6): p = hip.lerp(ch, .15 + i * .15); [tube('frog', [p + V((-.150, 0, 0)), p + V((-.135, s * .07, .005))], .010, gold, e, 5, 1) for s in (-1, 1)]
    hc = nk + V((-.02, 0, .16)); look = V((-1, -.12, .02)).normalized(); hs = Z.cross(look).normalized(); hu = look.cross(hs); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + look * a + hs * b + hu * c; L = lambda n, rows, m, seg=12: loft(n, [tuple(at(*q[:3])) + q[3:] for q in rows], m, seg=seg, side=tuple(hs), parent=e)
    L('head', [(0, 0, .11, .06, .055), (0, 0, .04, .098, .080), (.01, 0, -.03, .096, .076), (.02, 0, -.09, .065, .055), (.025, 0, -.12, .03, .03)], skin, 18); L('nose', [(.09, 0, .02, .010, .012), (.113, 0, -.018, .018, .017), (.09, 0, -.035, .010, .014)], skin, 8)
    for s in (-1, 1): L('eye', [(.090, s * .020, .012, .006, .006), (.088, s * .038, .012, .009, .009), (.074, s * .052, .010, .004, .005)], hair, 8); tube('brow', [at(.098, s * .012, .034), at(.092, s * .040, .042), at(.070, s * .062, .034)], .009, hair, e, 5, 2); [tube('mou', [at(.108, s * .006, -.045 - i * .004), at(.098, s * .038, -.056 - i * .004), at(.082, s * .066, -.040 + i * .006)], .010, hair, e, 5, 3, .004) for i in range(2)]
    # the tall felt cap, folded down the back, with a gold band
    tube('band', [at(.108 * math.cos(a), .090 * math.sin(a), .062) for a in [i * tau / 16 for i in range(17)]], .026, gold, e, 8, 1); L('cap', [(0, 0, .06, .108, .090), (.005, 0, .15, .100, .086), (.0, 0, .26, .092, .082), (-.03, 0, .345, .080, .080)], wh, 20); loft('fold', [tuple(at(.02, 0, .33)) + (.05, .08), tuple(at(-.06, 0, .385)) + (.040, .088), tuple(at(-.145, 0, .30)) + (.028, .092), tuple(at(-.175, 0, .12)) + (.022, .096), tuple(at(-.185, 0, -.06)) + (.016, .092)], wh, seg=16, n=5, side=tuple(hs), parent=e); loft('spoon', [tuple(at(.108, 0, .06)) + (.012, .014), tuple(at(.112, 0, .17)) + (.014, .016), tuple(at(.10, 0, .22)) + (.004, .004)], gold, seg=8, side=tuple(hs), parent=e)
    def arm(s, b, c):
        a = ch + V((0, s * .20, .10)); b, c = V(b), V(c); rd.sleeve('arm', a, b, c, .075, cl, e, k + 2); d = (c - b).normalized(); loft('cuff', [tuple(c - d * .05) + (.056, .054), tuple(c - d * .01) + (.060, .058)], gold, seg=12, n=1, parent=e); loft('fist', [tuple(c) + (.034, .034), tuple(c + d * .04) + (.046, .042), tuple(c + d * .085) + (.02, .025)], skin, seg=10, parent=e); return c + d * .04
    if k % 3 < 2:      # a musketeer: gun across the chest or on the shoulder, up to the cheek to fire
        g0, d0, h0 = ((V((-.30, -.18, .98)), V((-.16, .42, .88)), V((-.34, .10, 1.32))), (V((-.30, -.20, 1.02)), V((.42, -.02, .90)), V((-.30, .14, .96))))[k % 3]
        g1 = ch + V((-.27, -.13, .13)); d1 = V((-1, .02, .02 + .20 * A.kick)); h1 = ch + V((-.60, -.05, .15 + .07 * A.kick)); g = g0.lerp(g1, aim) + V((.5 * back * (1 - aim), 0, .10 * A.hurt)); d = d0.lerp(d1, aim).normalized(); h = h0.lerp(h1, aim) + V((0, .10 * A.hurt, .16 * A.hurt))
        g = arm(-1, g.lerp(ch + V((0, -.36, -.12)), .5) + V((.04, -.10, -.03)), g); arm(1, h.lerp(ch + V((0, .32, -.10)), .5) + V((0, .05, -.05)), h)
        n = V((-d.z, 0, d.x)); n = -n if n.z < 0 else n; tube('butt', [g - d * .30 - n * .05, g - d * .16 - n * .02, g + d * .02], .040, wood, e, 8, 2, .030); tube('stock', [g, g + d * .72], .028, wood, e, 8, 1, .020); tube('barrel', [g + d * .10 + n * .024, g + d * 1.12 + n * .024], .017, steel, e, 8, 1); [tube('bd', [g + d * (q - .012) + n * .01, g + d * (q + .012) + n * .01], .036, gold, e, 8, 1) for q in (.30, .52, .72)]
    else:              # leans on a great stone ball
        # he claps his hands over his ears when the others fire
        ear = max(aim, A.hurt); [arm(s, V((-.30, s * .29, 1.07)).lerp(nk + V((-.12, s * .36, .02)), ear), V((-.48, s * .15, .85)).lerp(nk + V((.02, s * .15, .15)), ear)) for s in (-1, 1)]; q = V((-.62, 0, .37)); rocky(lambda u, v: q + V((math.cos(u * tau) * math.sin(v * math.pi), math.sin(u * tau) * math.sin(v * math.pi), math.cos(v * math.pi))) * .37, 24, 14, mat('ball', '#8b8688', .9, 0, '#625e66', 5, .7, 14), .02, 5, k, e)
    return e

def elephant(f, e):
    w = tau * f / N; b = .03 * abs(math.sin(w)); r = random.Random(9); skin = mat('skin', '#6a5e64', .9, 0, '#473e46', 3.2, .9, 22); ivory = mat('ivory', '#efe2c0', .35, 0, '#c8b280', 4); dark = mat('dk', '#15100f', .3); nail = mat('nail', '#b8a690', .6); red = mat('red', '#a02c30', .85, 0, '#701c28', 4, .4, 16); gold = mat('gold', '#dca23c', .32, .8, '#93651f', 9); wood = mat('wd', '#6a3c28', .7); blue = mat('blue', '#2c5674', .8); A = act(f, N); up_ = A.wind; nod = .04 * math.sin(w) * (1 - A.on) + .14 * up_ - .20 * A.go + .20 * A.hurt
    P = lambda x, y, z, h, s: (x, y, z + b, h, s); B = [loft('body', [P(-1.25, 0, 2.0, .30, .28), P(-1.05, 0, 2.0, .72, .54), P(-.6, 0, 1.92, .88, .72), P(0, 0, 1.86, .92, .80), P(.6, 0, 1.92, .88, .76), P(1.05, 0, 1.92, .72, .60), P(1.32, 0, 1.86, .36, .34)], seg=30, pw=2.2), loft('neck', [P(-.95, 0, 2.14, .60, .44), (-1.35, 0, 2.28 + b, .50, .38), (-1.6, 0, 2.34 + b + nod, .44, .36)], seg=22), loft('head', [(-1.45, 0, 2.52 + b + nod, .42, .38), (-1.72, 0, 2.50 + b + nod, .56, .44), (-2.0, 0, 2.38 + b + nod, .46, .36), (-2.2, 0, 2.16 + b + nod, .30, .25), (-2.28, 0, 1.96 + b + nod, .22, .21)], seg=24)]
    for s in (-1, 1): B.append(loft('dome', [(-1.52, s * .14, 2.86 + b + nod, .10, .12), (-1.70, s * .16, 2.92 + b + nod, .14, .16), (-1.90, s * .14, 2.80 + b + nod, .09, .11)], seg=12)); B.append(loft('jaw', [(-1.72, s * .12, 2.06 + b + nod, .16, .14), (-2.0, s * .08, 1.92 + b + nod, .12, .10), (-2.16, s * .03, 1.84 + b + nod, .05, .05)], seg=12))
    sw = .20 * math.sin(w - .6); T = [(-2.20, 0, 2.10, .23), (-2.42, 0, 1.86, .195), (-2.70, .1 * sw, 1.74, .165), (-3.00, .2 * sw, 1.84, .140), (-3.20, .4 * sw, 2.12, .115), (-3.24, .6 * sw, 2.44, .095), (-3.12, .8 * sw, 2.70, .078), (-2.94, sw, 2.80, .060)]; T = [(x - .10 * max(0, i - 3) * A.go, y, z - .17 * max(0, i - 2) * A.go + .10 * max(0, i - 2) * (up_ + A.hurt), q) for i, (x, y, z, q) in enumerate(T)]; rows = spline([(x, y, z + b + nod * 1.0, q, q) for x, y, z, q in T], 6); rows = [(x, y, z, q * (1 + (.05 if i % 2 else -.03)), p * (1 + (.05 if i % 2 else -.03))) for i, (x, y, z, q, p) in enumerate(rows)]; B.append(loft('trunk', rows, seg=16, n=1))
    for s in (-1, 1):
        for x, ph in ((-.80, 0 if s < 0 else .5), (.86, .25 if s < 0 else .75)):
            a = tau * (f / N + ph); dx = .20 * math.cos(a) * (1 - .7 * A.on); up = .16 * max(0, math.sin(a)) * (1 - A.on) + ((.34 if s < 0 else .20) * up_ if x < 0 else 0); y = s * .40; B.append(loft('leg', [P(x, y, 1.90, .44, .28), P(x + dx * .2, y, 1.42, .32, .26), (x + dx * .6 - up * .4, y, .92 + up * .6, .235, .22), (x + dx, y, .46 + up, .215, .205), (x + dx, y, .14 + up, .235, .225), (x + dx, y, .03 + up, .245, .235)], seg=18)); [loft('nail', [(x + dx - .235 * math.cos(q), y + .225 * math.sin(q), .05 + up, .03, .04), (x + dx - .245 * math.cos(q), y + .235 * math.sin(q), .10 + up, .045, .045), (x + dx - .225 * math.cos(q), y + .215 * math.sin(q), .15 + up, .015, .02)], nail, seg=8, parent=e) for q in (-.8, -.27, .27, .8)]
    weld(B, 'skin', skin, .032, 2, e)
    for s in (-1, 1):
        fl = .16 * math.sin(w + .5) + .85 + .35 * (up_ + A.hurt)
        def ear(u, v, s=s): a = -1.05 + v * 2.5; rr = u * (.66 + .13 * math.sin(v * 3.1) - .10 * v + .02 * math.sin(v * 21)); x, z = rr * math.cos(a) * .92, -rr * math.sin(a) * 1.12 + .10; return (-1.52 + x * math.cos(fl), s * (.40 + .03 + x * math.sin(fl) + .06 * math.sin(u * 3) + .025 * math.sin(v * 14) * u), 2.42 + b + nod + z)
        cloth('ear', ear, 14, 30, skin, e, .03); y = s * .385; loft('eye', [(-1.98, y, 2.40 + b + nod, .01, .01), (-1.955, y + s * .015, 2.41 + b + nod, .062, .045), (-1.92, y, 2.41 + b + nod, .01, .01)], dark, seg=8, parent=e)
        loft('tusk', [(-2.18, s * .20, 1.98 + b + nod, .075, .075), (-2.42, s * .27, 1.72 + b + nod, .070, .070), (-2.78, s * .31, 1.62 + b + nod, .056, .056), (-3.12, s * .27, 1.78 + b + nod, .032, .032), (-3.26, s * .23, 1.94 + b + nod, .004, .004)], ivory, seg=12, parent=e); [loft('tband', [(-2.38 - q, s * (.262 + q * .1), 1.75 - q * .28 + b + nod, .082, .082), (-2.42 - q, s * (.27 + q * .1), 1.725 - q * .28 + b + nod, .082, .082)], gold, seg=12, n=1, parent=e) for q in (0, .16)]
    # war gear: a hung cloth with a gold border, a forehead plate, a fighting tower with a banner
    def hang(u, v): q = (v - .5) * 2; a = q * 1.75; hem = .05 * abs(math.sin(u * 22)) * max(0, abs(q) - .85) * 6; rr = 1.0 if abs(a) < 1.57 else 1; yy_ = .86 * math.sin(max(-1.57, min(1.57, a))); z = 1.88 + .97 * math.cos(max(-1.57, min(1.57, a))) - max(0, abs(a) - 1.57) * 2.6 - hem; return (-.62 + 1.42 * u, yy_ + .03 * math.sin(u * 16 + w) * abs(q) ** 3, z + b)
    cloth('hang', hang, 34, 60, red, e, .02)
    for v in (.012, .06, .94, .988): tube('hem', [V(hang(i / 24, v)) + V((0, (.012 if v > .5 else -.012), 0)) for i in range(25)], .024, gold, e, 5, 1)
    for u in (.02, .98): tube('hem', [V(hang(u, i / 30)) * 1.0 + V((-.01 if u < .5 else .01, 0, .012)) for i in range(31)], .024, gold, e, 5, 1)
    for i in range(6): p = V(hang(.12 + i * .15, .17)); loft('dot', [tuple(p + V((0, -.005, 0))) + (.07, .07), tuple(p + V((0, -.035, 0))) + (.04, .04)], gold, seg=10, n=1, side=(1, 0, 0), parent=e)
    cloth('front', lambda u, v: (-1.60 - .50 * u - .06 * math.cos((v - .5) * 3), (v - .5) * (.62 - .30 * u), 3.03 - .62 * u ** 1.4 + b + nod - .16 * (abs(v - .5) * 2) ** 2), 12, 12, red, e, .03); [tube('fg', [V((-1.60 - .50 * u - .09, s * (.31 - .15 * u) * .92, 3.03 - .62 * u ** 1.4 + b + nod - .13)) for u in (0, .25, .5, .75, 1)], .022, gold, e, 5, 2) for s in (-1, 1)]; loft('jewel', [(-2.02, 0, 2.86 + b + nod, .01, .01), (-1.97, 0, 2.82 + b + nod, .08, .08), (-1.90, 0, 2.78 + b + nod, .01, .01)], gold, seg=10, parent=e)
    z0 = 2.86 + b; box('fl', (.05, 0, z0), (1.05, 1.05, .10), wood, e)
    for x in (-.46, .56):
        for y in (-.50, .50): tube('pst', [V((x, y, z0)), V((x, y, z0 + 1.02))], .036, gold, e, 7, 1)
    for i in range(9): [box('pn', (-.44 + i * .125, s * .52, z0 + .24), (.115, .04, .42), blue if i % 2 else red, e) for s in (-1, 1)]; [box('pn', (x, -.48 + i * .12, z0 + .24), (.04, .11, .42), blue if i % 2 else red, e) for x in (-.48, .58)]
    for z in (.03, .46): [tube('rl', [V((-.48, s * .54, z0 + z)), V((.58, s * .54, z0 + z))], .026, gold, e, 6, 1) for s in (-1, 1)]; [tube('rl', [V((x, -.54, z0 + z)), V((x, .54, z0 + z))], .026, gold, e, 6, 1) for x in (-.50, .60)]
    for i in range(6): t = i / 6; loft('can', [(.05, 0, z0 + .98 + .34 * math.sin(t * 1.57), .68 * math.cos(t * 1.5), .66 * math.cos(t * 1.5)), (.05, 0, z0 + .98 + .34 * math.sin((t + .1667) * 1.57), .68 * math.cos((t + .1667) * 1.5), .66 * math.cos((t + .1667) * 1.5))], red if i % 2 else gold, seg=8, n=1, parent=e, smooth=False)
    for x, y in ((-.18, -.16), (.24, .14)): loft('man', [(x, y, z0, .15, .16), (x, y, z0 + .42, .14, .17), (x, y, z0 + .52, .05, .05)], blue, seg=12, parent=e); loft('hd', [(x, y, z0 + .52, .05, .05), (x - .01, y, z0 + .62, .085, .075), (x, y, z0 + .70, .06, .06)], mat('sk', '#a86c48', .6), seg=12, parent=e); loft('tur', [(x, y, z0 + .66, .10, .10), (x, y, z0 + .71, .125, .12), (x, y, z0 + .78, .085, .08), (x, y, z0 + .81, .02, .02)], mat('tu', '#e8dcc4', .9), seg=12, parent=e)
    tube('pole', [V((.60, .50, z0 + .2)), V((.72, .50, z0 + 1.75))], .02, wood, e, 6, 1)

def lights():
    world('#4a5c86', .62); sun((.84, .22, -.36), 10, '#ffb45c', .03); sun((-.5, .7, -.4), 1.0, '#7c9ce0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 230, '#a8b0d0'); area('rim', (6, 17, 6), (1, 10, 1.6), 2, 900, '#ffc890')

if __name__ == '__main__':
    out, part, frames, k, sm = args(); r = random.Random(6)
    for f in frames:
        if part == 'land':
            stage(k, sm); lights(); st = mat('st', '#b8a084', .92, 0, '#8a7460', 1.6, .8, 7); brk = mat('brk', '#a85c40', .92, 0, '#7c4030', 3, .6, 10); dk = mat('dk', '#241a22', 1); wood = mat('wd', '#6c472c', .85, 0, '#402a1c', 5, .6, 14)
            def wall(x0, x1, y, h, t, ruin=()):
                n = int((x1 - x0) / 1.1); rr = random.Random(int(y))
                for i in range(n):
                    x = x0 + (i + .5) * 1.1; hh = h
                    for a, b, q in ruin:
                        if a < x < b: hh = h * q * rr.uniform(.7, 1.25)
                    z = 0
                    while z < hh: q = min(1.05, hh - z); box('ws', (x, y + rr.uniform(-.02, .02), z + q / 2), (1.09, t, q), st, None, (0, rr.uniform(-.02, .02) if hh != h else 0, 0)); box('wb', (x, y - .02, z + q), (1.1, t, .20), brk); z += 1.25 if q > 1 else q + .01
                    if hh == h and i % 2 == 0: box('mer', (x, y - t * .4, h + .38), (.85, .4, .75), st)
            def tower(x, y, w, h, cut=0):
                z = 0
                while z < h: box('tw', (x, y, z + .55), (w, w, 1.1), st); box('tb', (x, y, z + 1.17), (w + .05, w + .05, .26), brk); z += 1.35
                if cut:
                    for i in range(16): box('rub', (x + r.uniform(-w / 2, w / 2), y - w / 2 + r.uniform(0, .8), z + r.uniform(-.1, .7)), (r.uniform(.3, .9),) * 3, st, None, (r.random(), r.random(), r.random()))
                else:
                    box('cr', (x, y, z + .1), (w + .5, w + .5, .4), st); [box('m', (x + a * (w / 2 + .05), y - w / 2 - .05, z + .72), (w * .19, .4, .85), st) for a in (-.9, -.3, .3, .9)]
                for a in (.35, .68): box('slit', (x, y - w / 2 - .06, h * a), (.26, .1, 1.1), dk); box('arch', (x, y - w / 2 - .05, h * a + .62), (.5, .08, .16), brk)
            wall(-62, 62, 84, 9.2, 1.6); [tower(-58 + i * 11.6, 82.6, 4.8, 13.2) for i in range(11)]; wall(-50, 50, 66, 5.4, 1.4, ((-23, -17, .35), (0, 5, .55))); [tower(-46 + i * 10.4, 65, 3.6, 7.8, i in (2,)) for i in range(10)]; e = group((-26, 118, 2), 0, 1.25); loft('dome', [(0, 0, 10, 8, 8), (0, 0, 15.5, 7.2, 7.2), (0, 0, 18.8, 5.2, 5.2), (0, 0, 20.8, 2.2, 2.2), (0, 0, 21.4, .2, .2)], st, seg=24, parent=e); box('nb', (0, 0, 7), (20, 14, 10), st, e); [loft('hd', [(s * 9, 0, 11, 4, 4), (s * 9, 0, 14.5, 3, 3), (s * 9, 0, 16, .3, .3)], st, seg=16, parent=e) for s in (-1, 1)]
            for i in range(90): x = r.uniform(-25, -14) if i < 60 else r.uniform(-2, 7); q = r.uniform(.3, 1.1); box('rb', (x, 63 + r.uniform(-1.6, 1), q * .3), (q, q, q), st if i % 3 else brk, None, (r.random() * 3, r.random() * 3, r.random() * 3))
            # trampled ground, wheel ruts, scattered stone shot
            mud = mat('mud', '#8c6a48', .95, 0, '#5e4634', 1.1, .8, 8); cloth('mud', lambda u, v: (lambda x, y: (x, y, .07 * noise.noise(V((x * .8, y * .8, 0))) + .035 * noise.noise(V((x * 3, y * 3, 0))) - .05 * math.exp(-((y - 8.4 - .12 * x) / .12) ** 2) - .05 * math.exp(-((y - 10.6 - .12 * x) / .14) ** 2)))((u - .5) * (12 + (3 + 45 * v ** 2) * 1.7), 3 + 45 * v ** 2), 300, 160, mud, None, .001)
            stone = mat('shot', '#938c8c', .9, 0, '#68626a', 4, .6, 12); ball = lambda x, y, z, q: rocky(lambda u, v: V((x, y, z)) + V((math.cos(u * tau) * math.sin(v * math.pi), math.sin(u * tau) * math.sin(v * math.pi), math.cos(v * math.pi))) * q, 22, 12, stone, .015, 5, x)
            for x, y, z in ((-.9, 11.9, .3), (-.3, 11.9, .3), (.3, 11.9, .3), (-.6, 12.3, .3), (0, 12.3, .3), (-.6, 12.05, .78), (0, 12.05, .78), (-.3, 12.1, 1.24)): ball(x, y, z, .30)
            for x, y in ((-4.9, 11.2), (-4.1, 11.5), (-3.3, 11.2), (6.6, 10.8)):       # wicker baskets packed with earth
                for i in range(18): a = tau * i / 18; tube('wk', [V((x + .38 * math.cos(a), y + .38 * math.sin(a), 0)), V((x + .42 * math.cos(a), y + .42 * math.sin(a), .55)), V((x + .38 * math.cos(a), y + .38 * math.sin(a), 1.12))], .03, wood, None, 5, 1)
                for q in range(9): tube('wv', [V((x + (.40 + .03 * (1 if (i + q) % 2 else -1)) * math.cos(tau * i / 18), y + (.40 + .03 * (1 if (i + q) % 2 else -1)) * math.sin(tau * i / 18), .08 + q * .12)) for i in range(19)], .034, wood, None, 5, 1)
                loft('earth', [(x, y, 0, .37, .37), (x, y, 1.0, .37, .37), (x, y, 1.10, .28, .28), (x, y, 1.16, .02, .02)], mud, seg=14)
            red, cream = mat('tr', '#a8443a', .9), mat('tc', '#e0cfa8', .9)
            for x, y, q in ((9.5, 27, 1.5), (13.5, 30, 1.7), (17, 25, 1.4), (6.2, 31, 1.3)):
                for i in range(12):
                    a0, a1 = tau * i / 12, tau * (i + 1) / 12; P = lambda a, rr, z: (x + rr * math.cos(a) * q, y + rr * math.sin(a) * q, z * q); mesh('tent', [P(a0, 1, 0), P(a1, 1, 0), P(a1, 1, 1), P(a0, 1, 1), P(a0, 1.12, .95), P(a1, 1.12, .95), (x, y, 2.1 * q)], [(0, 1, 2, 3), (4, 5, 6)], red if i % 2 else cream, False)
                tube('tp', [V((x, y, 2.0 * q)), V((x, y, 2.6 * q))], .04, wood, None, 5, 1); cloth('fl', lambda u, v: (x + .9 * u, y + .1 * math.sin(u * 6), 2.55 * q - .35 * v * (1 - u) - .06 * u), 8, 3, red, None)
            shoot(f'{out}/land_{f}.png')
        elif part == 'gun':
            stage(k, sm, .2, 1); lights(); e = group((1.35, 10.4, 0), 33); bod, bar = group(parent=e), group(parent=e); gun(f, e, bar, bod); A = act(f, N); bar.location.x += .34 * A.kick + .05 * A.hurt; bod.location.x += .20 * A.kick; bar.rotation_euler.y = .03 * A.kick + .05 * A.hurt; layers(out, f, {'gun': bod, 'barrel': bar}, {'barrel': ['gun']})
        elif part == 'crew':
            stage(k, sm, .2, 1); lights(); e = group(); pro = [jan(i, f, r) for i in range(3)]
            for i, (x, y, q, yaw) in enumerate(((-.55, 8.7, 0, 24), (.55, 8.2, 1, 30), (1.45, 8.6, 2, 16), (2.15, 8.1, 1, 34))): c = copy(pro[q], (x, y, .012 * abs(math.sin(tau * f / N + i * 1.3))), yaw, .70); c.parent = e
            for p in pro: [setattr(o, 'hide_render', True) for o in kids(p)]
            catcher('#8c6a48'); shoot(f'{out}/crew_{f}.png')
        else:
            stage(k, sm, .55, 1, 576); lights(); e = group((5.75, 13.2, 0), 36, .84); elephant(f, e); A = act(f, N); tilt(e, 13 * A.wind - 1.5 * A.go + 4 * A.hurt, .95, .16 * A.hurt); catcher('#8c6a48'); shoot(f'{out}/elephant_{f}.png')
