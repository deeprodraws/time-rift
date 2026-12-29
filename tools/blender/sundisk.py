# The Stolen Sun Disk, chapter 12. blender -b -P tools/blender/sundisk.py -- OUT part frames scale samples
# parts: land | disk | riders | pox | fleet
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import rider as rd
N = 8

def disk(f, e, A):
    # a hammered gold sun roped upright on a log sledge, with a heap of looted gold around its foot
    w = tau * f / N; go, wd, hu = A.go, A.wind, A.hurt; r = random.Random(4); on = max(wd, go); g1 = mat('gold', '#e0a030', .35, .35); g2 = mat('goldd', '#a86c20', .45, .35); g3 = mat('goldl', '#f4c850', .3, .3); hot = mat('hot', '#ffc840', .3, emit=.55 + .25 * math.sin(w) + 2.6 * on); hot2 = mat('hot2', '#fff0a0', .3, emit=1.2 + .4 * math.sin(w) + 3.5 * on); wood = mat('lw', '#8c603c', .9); woodd = mat('lwd', '#5c3e2a', .95); rope = mat('rope', '#d0b078', .95); red = mat('rd', '#a83440', .8); teal = mat('tl', '#2c8c84', .6)
    # the sledge
    for s in (-1, 1): tube('log', [V((-1.95, s * .62, .30)), V((-1.70, s * .62, .14)), V((1.75, s * .62, .14))], .13, wood, e, 8, 2)
    [tube('xlog', [V((x, -.86, .32)), V((x, .86, .32))], .10, woodd if i % 2 else wood, e, 8, 1) for i, x in enumerate((-1.25, -.85, -.45, -.05, .35, .75, 1.15, 1.5))]
    [tube('post', [V((s * 1.30, .34, .32)), V((s * .92, .30, 2.55))], .085, wood, e, 8, 1) for s in (-1, 1)]; tube('beam', [V((-1.12, .34, 1.95)), V((1.12, .34, 1.95))], .07, woodd, e, 8, 1); [tube('brace', [V((s * .95, 1.0, .32)), V((s * .75, .36, 1.7))], .06, woodd, e, 6, 1) for s in (-1, 1)]
    # the sun: a dished plate, rings of bosses, stepped patterns, long and wavy rays by turns. It rocks back and flares.
    c = group((0, .02 + .10 * wd - .08 * go, 1.72), 0, 1.0, e); c.rotation_euler = (math.radians(-9 - 5 * wd + 7 * go - 6 * hu), math.radians(2.0 * math.sin(w) * .4 + 5 * hu), 0); C = lambda a, q, y=0: V((q * math.cos(a), y, q * math.sin(a)))
    for i in range(24):
        a = tau * i / 24 + .13; long = i % 2 == 0; q1 = 1.50 if long else 1.30; m = (g3, g2)[i % 2]; hw = .105; pts = []
        for j in range(6): u = j / 5; aa = a + (0 if long else .045 * math.sin(u * 6.3)); pts.append((C(aa, .98 + (q1 - .98) * u, -.01 - .03 * (1 - u)), hw * (1 - u ** 1.6) * (1 if long else .8)))
        t = V((-math.sin(a), 0, math.cos(a))); vs = [p + t * q for p, q in pts] + [p - t * q for p, q in pts] + [p - Y * .05 * (1 - j / 5.) for j, (p, q) in enumerate(pts)]; mesh('ray', vs, [(j, j + 1, 13 + j, 12 + j) for j in range(5)] + [(12 + j, 13 + j, 7 + j, 6 + j) for j in range(5)], m, False, c)
    def plate(q0, q1, y0, y1, m, n=48, name='disc'): vs = [C(i * tau / n, q0, y0) for i in range(n)] + [C(i * tau / n, q1, y1) for i in range(n)]; mesh(name, vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, True, c)
    plate(1.04, 1.00, .06, -.10, g2); plate(1.00, .92, -.10, -.12, g3); plate(.92, .84, -.12, -.02, g2); plate(.84, .56, -.02, -.05, g1); plate(.56, .50, -.05, -.16, g2); plate(.50, .42, -.16, -.17, g3); plate(.42, .36, -.17, -.06, g2); plate(.36, .0001, -.06, -.10, hot)
    [tube('ring', [C(i * tau / 36, q, y) for i in range(37)], .022, g3, c, 6, 1) for q, y in ((.93, -.13), (.46, -.18))]
    for i in range(20): p = C(tau * i / 20, .745, -.06); loft('boss', [tuple(p) + (.062, .062), tuple(p - Y * .035) + (.045, .045), tuple(p - Y * .055) + (.01, .01)], (g3, g1)[i % 2], seg=8, n=1, side=(1, 0, 0), parent=c)
    for i in range(12):      # stepped triangles pointing in
        a = tau * i / 12 + .13; [box('step', tuple(C(a, .665 - j * .035, -.075)), (.030, .03, .13 - j * .042), (red, teal)[i % 2] if j == 1 else g3, c, (0, -a, 0)) for j in range(3)]
    for i in range(16): a = tau * i / 16; mesh('inr', [C(a - .10, .34, -.10), C(a + .10, .34, -.10), C(a, .19, -.16)], [(0, 1, 2)], g2, False, c)
    loft('boss', [tuple(C(0, 0, -.08)) + (.19, .19), tuple(C(0, 0, -.16)) + (.165, .165), tuple(C(0, 0, -.215)) + (.09, .09), tuple(C(0, 0, -.23)) + (.01, .01)], hot2, seg=16, n=2, side=(1, 0, 0), parent=c)
    # ropes lashed right across it
    for a, b in (((-1.18, .05, 2.42), (-.62, -.30, .40)), ((1.18, .05, 2.42), (.62, -.30, .40)), ((-1.28, .10, 1.15), (1.28, .10, 1.15))): a, b = V(a), V(b); m = (a + b) / 2 + V((0, -.42, 0)); [tube('cord', [a + V((0, 0, q)), a.lerp(m, .5) + V((0, -.10, q)), m + V((0, .02, q)), b.lerp(m, .5) + V((0, -.10, q)), b + V((0, 0, q))], .026, rope, e, 5, 4) for q in (0, .055)]
    # loot: jars, cups, maize cobs of gold, a gold llama, bars, a woven cloth
    def jar(x, y, q, m, z=.0): J = lambda h, b: (x, y, z + h * q, b * q, b * q); loft('jar', [J(0, .30), J(.25, .50), J(.60, .56), J(.95, .36), J(1.10, .22), J(1.25, .34)], m, seg=12, n=2, parent=e); [tube('jb', [V((x + b * q * math.cos(a), y + b * q * math.sin(a), z + h * q)) for a in [i * tau / 14 for i in range(15)]], .022, (red, teal)[int(x * 10) % 2], e, 5, 1) for h, b in ((.42, .56), (.80, .50))]
    hop = lambda k: .10 * go * abs(math.sin(k * 2.3)); jar(-1.42, -.62, .42, g1, hop(1)); jar(-.92, -.92, .32, g2, hop(2)); jar(1.38, -.60, .46, g1, hop(3)); jar(.92, -.96, .30, g3, hop(4))
    for i in range(12): x = -.42 + (i % 4) * .30 + (i // 4) * .10; box('bar', (x, -1.0 + (i % 2) * .06, .07 + (i // 4) * .105 + hop(i) * .6), (.27, .16, .10), (g1, g3, g2)[i % 3], e, (0, 0, r.uniform(-.2, .2)), .02)
    for i in range(4): x = 1.70 + (i % 2) * .16; y = -.95 + i * .13; loft('cob', [(x - .20, y, .10, .03, .03), (x - .10, y, .10, .085, .085), (x + .10, y, .12, .075, .075), (x + .22, y, .13, .02, .02)], (g3, g1)[i % 2], seg=8, n=2, parent=e)
    L_ = group((-1.95, -.86, hop(5)), 10, .62, e); loft('ll', [(.32, 0, .52, .10, .08), (.0, 0, .55, .17, .13), (-.28, 0, .56, .13, .11)], g3, seg=8, n=2, parent=L_); loft('ln', [(-.24, 0, .58, .10, .09), (-.36, 0, .85, .07, .06), (-.38, 0, 1.05, .07, .06), (-.55, 0, 1.03, .035, .035)], g3, seg=8, n=2, parent=L_); [tube('lg', [V((x, s * .08, .5)), V((x, s * .08, 0))], .045, g1, L_, 6, 1) for x in (-.22, .24) for s in (-1, 1)]; [tube('le', [V((-.36, s * .04, 1.08)), V((-.34, s * .05, 1.22))], .022, g1, L_, 5, 1, .006) for s in (-1, 1)]
    for i in range(26): x, y = r.uniform(-1.6, 1.8), r.uniform(-1.38, -1.05); tube('coin', [V((x, y, .012)), V((x, y, .035))], .06, (g1, g3, g2)[i % 3], e, 8, 1)

def pox(f, e, A):
    # an Inca stone house with nobody left in it. Sickness drifts out of the dark doorway; it billows when it strikes.
    w = tau * f / N; st = [mat('is%d' % i, c, .92) for i, c in enumerate(('#8c8480', '#746c6c', '#a0968c'))]; dk = mat('void', '#100c12', 1); th = mat('th', '#a88c50', 1); thd = mat('thd', '#7c6438', 1); pole = mat('pole', '#6c4c34', .9); clay = mat('clay', '#a4583c', .9); clo = mat('clo', '#9c3850', .9); clo2 = mat('clo2', '#d8a848', .9); dry = mat('dry', '#8c7c48', 1); r = random.Random(5)
    for j in range(6):      # big stones fitted close, walls leaning in
        z = .12 + j * .245; ins = .035 * j; x = -1.15 + ins
        while x < 1.13 - ins:
            q = min(r.uniform(.28, .50), 1.17 - ins - x); half = .30 - .022 * j
            if q > .05 and not (x + q > -half - .10 and x < half - .10 and j < 5): box('stn', (x + q / 2, -.62 + ins, z), (q * .97, .26, .235), st[r.randrange(3)], e, bevel=.025)
            elif q > .05 and j < 5:
                for a, b in ((x, min(x + q, -half - .10)), (max(x, half - .10), x + q)):
                    if b - a > .04: box('stn', ((a + b) / 2, -.62 + ins, z), ((b - a) * .97, .26, .235), st[r.randrange(3)], e, bevel=.02)
            x += q
        for i in range(3): box('stn', (-1.12 + ins, -.36 + i * .42, z), (.26, .40, .235), st[(i + j) % 3], e, bevel=.025)
    mesh('void', [(-.42, -.50, 0), (.22, -.50, 0), (.12, -.50, 1.24), (-.32, -.50, 1.24)], [(0, 1, 2, 3)], dk, False, e); box('lintel', (-.10, -.70, 1.345), (.80, .30, .20), st[2], e, bevel=.03)
    # a steep thatch, part fallen in
    for s in (-1, 1): mesh('tb', [(-1.35, -.95 * s if s > 0 else .95, 1.46), (1.35, -.95 if s > 0 else .95, 1.46), (1.15, 0, 2.40), (-1.15, 0, 2.40)], [(0, 1, 2, 3)], thd, False, e)
    for i in range(330):
        u = r.random(); v = r.random(); x = -1.35 + 2.7 * u; x *= 1 - .15 * v
        if .35 < x < .85 and v > .45: continue
        p = V((x, -.97 + .97 * v, 1.48 + .94 * v)); tube('straw', [p + V((0, .015, .02)), p + V((r.uniform(-.05, .05), -.17, -.165)) * r.uniform(.8, 1.4)], .026, (th, thd, th)[i % 3], e, 4, 1, .010)
    mesh('hole', [(.38, -.52, 1.96), (.82, -.50, 1.98), (.78, -.10, 2.36), (.36, -.12, 2.34)], [(0, 1, 2, 3)], dk, False, e); [tube('pol', [V((x, -.60, 1.86)), V((x - .03, -.02, 2.44))], .035, pole, e, 6, 1) for x in (.44, .62, .78)]; tube('pol', [V((-1.30, -.02, 2.42)), V((1.30, -.02, 2.42))], .05, pole, e, 6, 1)
    # a dropped blanket, a broken jar, dead maize
    cloth('blkt', lambda u, v: (.62 + .72 * u, -1.35 + .40 * v, .03 + .05 * abs(math.sin(u * 9 + v * 4)) + .04 * math.sin(v * 7)), 18, 10, clo, e, .02); [cloth('bs', lambda u, v, q=q: (.62 + q + .07 * u, -1.36 + .42 * v, .06 + .05 * abs(math.sin((q + .07 * u) / .72 * 9 + v * 4)) + .04 * math.sin(v * 7)), 2, 10, clo2, e, .02) for q in (.12, .52)]
    loft('jar', [(-1.05, -1.10, .02, .09, .09), (-1.05, -1.10, .14, .20, .20), (-1.05, -1.10, .30, .21, .21), (-1.05, -1.10, .40, .13, .13)], clay, seg=10, n=2, parent=e); [box('shrd', (-.75 + i * .12, -1.22 + .05 * (i % 2), .03), (.12, .09, .03), clay, e, (.2, .1, i)) for i in range(4)]
    for i in range(7): x = -1.62 + (i % 4) * .13; y = -.95 + i * .08; t = V((x + .10 * math.sin(w + i) + .10 * (i % 3 - 1), y, .95 + .10 * (i % 3))); tube('stk', [V((x, y, 0)), V((x, y, .5)), t], .022, dry, e, 5, 3, .012); [tube('lf', [V((x, y, z)), V((x + s * .16, y - .04, z + .08)), V((x + s * .27, y - .05, z - .12))], .022, dry, e, 4, 3, .004) for z, s in ((.35, 1), (.55, -1), (.72, 1))]

def lights():
    world('#5c587c', .85); sun((.80, .20, -.34), 5.0, '#ffcc98', .03); sun((-.5, .6, -.4), 1.2, '#7c84d0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#d0b8d0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffb898')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); sand = mat('sand', '#c09868', .95); wet = mat('wet', '#8c7060', .35); rock = mat('rock', '#74606c', .95); foam = mat('foam', '#f0e0dc', .8); m1 = mat('m1', '#6c5c84', 1); m2 = mat('m2', '#8c6c8c', 1); m3 = mat('m3', '#5c4c70', 1); snow = mat('snow', '#f4dcd8', .9); gr = mat('grs', '#8c8048', 1); wall = mat('wall', '#9c8878', .95); th = mat('th', '#94784c', 1); wood = mat('wd', '#5c4030', .95)
            shore = lambda x: 14.6 + .5 * math.sin(x * .5) + .25 * math.sin(x * 1.3 + 1) + max(0, x - 4.5) * 1.6; hs = lambda x, y: .06 * noise.noise(V((x * .6, y * .8, 0))) + .025 * noise.noise(V((x * 3, y * 3, 0)))
            cloth('beach', lambda u, v: (lambda x: (lambda y: (x, y, hs(x, y) * (1 - v ** 6) - .05 * v ** 4))(3 + (shore(x) - 3) * v))((u - .5) * (12 + 34 * v)), 260, 140, sand, None, .001)
            cloth('wet', lambda u, v: (lambda x: (x, shore(x) - 1.2 + 1.8 * v, -.028 - .05 * v))((u - .5) * 46), 200, 14, wet, None, .001)
            def sea(u, v): y = 14.0 + 130 * v ** 2; x = (u - .5) * (30 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.16 + .05 * noise.noise(p) + .025 * noise.noise(p * 3))
            cloth('sea', sea, 260, 150, mat('sea', '#5c5c94', .12), None, .001)
            for j, (o, q) in enumerate(((.15, .16), (1.3, .10), (3.0, .09), (5.6, .10))): cloth('foam', lambda u, v, o=o, q=q, j=j: (lambda x: (x, shore(x) + o + .22 * math.sin(x * 1.9 + j * 2) + q * 2 * (v - .5) * (1 + .7 * math.sin(x * 3.1 + j)), -.045 + .02 * j))((u - .5) * (40 + j * 8)), 300, 3, foam, None, .001)
            # the Andes run down the right-hand side to the sea
            def range_(y, z, m, sd, x0, x1, amp): n = 160; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 2.2) ** 1.2 * (.55 + amp * abs(noise.fractal(V((i * .022, sd, 0)), .9, 2.1, 5)) * 1.3))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False); return vs[n + 1:]
            range_(150, 38, m2, 1.3, -30, 130, .55); range_(120, 24, m1, 4.1, -12, 110, .55); range_(90, 13, m3, 7.7, 2, 90, .5)
            for x, y, h, q in ((46, 170, 40, 24), (92, 168, 50, 28), (8, 176, 26, 20)): loft('pk', [(x, y, -1, q, 8), (x, y, h * .45, q * .52, 5), (x, y, h * .78, q * .22, 3), (x, y, h, q * .02, .2)], m2, seg=11, n=1, smooth=False); loft('sn', [(x, y - 1.2, h * .66, q * .34, 3.4), (x, y - 1.2, h * .80, q * .21, 2.6), (x, y - 1.2, h * 1.02, q * .02, .2)], snow, seg=11, n=1, smooth=False)
            slope = lambda x, y: max(0, y - 44) * .42 * min(1, max(0, (x - 9) / 16)) - .1      # a village on the near slope
            cloth('ter', lambda u, v: (lambda x, y: (x, y, slope(x, y) + .3 * noise.noise(V((x * .2, y * .2, 0)))))(8 + 60 * u, 42 + 24 * v), 90, 24, gr, None, .01)
            for i in range(15): x = 17 + i * 2.0; row = i % 3; y = 45 + row * 4.6; z = slope(x, y); box('hs', (x, y, z + .8), (1.7, 1.4, 1.6), wall); mesh('rf', [(x - 1, y - .9, z + 1.6), (x + 1, y - .9, z + 1.6), (x + 1, y, z + 2.7), (x - 1, y, z + 2.7), (x - 1, y + .9, z + 1.6), (x + 1, y + .9, z + 1.6)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], th, False)
            for x, y, q in ((-13, 25, 1.6), (-11.4, 26, 1.0), (-15.5, 27, 2.2), (-6.8, 15.6, .5), (-7.5, 15.9, .35)): crag((x, y, .1), q, rock, None, int(q * 10), (1, .8, 1.1), 17)
            for x, y, a in ((-7.4, 13.2, .35), (-5.0, 17.6, -.1)): g = group((x, y, .05), 30 * a, 1.0); loft('bt', [(-1.3, 0, .42, .03, .06), (-1.0, 0, .20, .20, .30), (0, 0, .14, .24, .42), (.9, 0, .20, .22, .36), (1.1, 0, .30, .12, .28)], wood, seg=10, n=2, parent=g); [box('st', (q, 0, .40), (.12, .78, .05), sand, g) for q in (-.5, .1, .6)]; tube('or', [V((-.3, -.3, .42)), V((1.5, -.75, .30))], .03, sand, g, 5, 1)
            for i in range(60): x = r.uniform(-8, 7); y = r.uniform(4.4, 12.5); q = r.uniform(.03, .13); crag((x, y, hs(x, y) + q * .25), q, rock, None, i, (1.3, 1, .7), 8)
            for i in range(26): x = r.uniform(-7, 7); y = r.uniform(4.4, 11); [tube('tf', [V((x + r.uniform(-.08, .08), y, 0)), V((x + r.uniform(-.2, .2), y, r.uniform(.12, .30)))], .014, gr, None, 3, 1, .003) for _ in range(7)]
        elif part == 'disk':
            stage(k, sm, .5, 1, 576); lights(); point((1.6, 7.0, 3.0), 120, '#ffe0b0', .4); e = group((3.55, 10.9, 0), -20, .88); disk(f, e, A); point((3.1, 9.4, 1.6), 12 + 130 * max(A.wind * .6, A.go), '#ffc060', .2); catcher('#c09868')
        elif part == 'pox':
            stage(k, sm, .25, 1); lights(); e = group((1.62, 10.6, 0), -14, .84); pox(f, e, A); e.rotation_euler.y += .02 * A.hurt; catcher('#c09868')
        elif part == 'fleet':
            stage(k, sm, .1, .95); lights(); e = group((.10, 25.0, -.35), 8, 1.22); ship(e, f, N, A, 'galleon'); e.rotation_euler.x = .02 * math.sin(tau * f / N) + .05 * A.wind - .02 * A.go + .10 * A.kick + .10 * A.hurt; e.location.z += .05 * math.sin(tau * f / N); g_ = mesh('gq', [(-40, 5, -.12), (40, 5, -.12), (40, 24.2, -.12), (-40, 24.2, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True
        else:
            stage(k, sm, .05, .75); lights(); point((-3.2, 8.2, 2.4), 90, '#ffd8b0', .3); e = group()
            for i, (x, y) in enumerate(((-1.25, 10.6), (-.10, 12.4))): q = group((x, y, 0), 30, .86, e); rd.rider('spaniard', (f + i * 3) / N, q, A); tilt(q, 5 * A.wind - 2 * A.go + 5 * A.hurt, .75, .10 * A.hurt)
            catcher('#c09868')
        shoot(f'{out}/{part}_{f}.png')
