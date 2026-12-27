# Kubilai Khan, chapter 4. blender -b -P tools/blender/khan.py -- OUT set frames scale samples
# sets: land | boss (khan + throne) | army | fleet
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd
N = 8; tau = 2 * math.pi

def khan(f, e, th):
    w = tau * f / N; A = act(f, N); br = .010 * math.sin(w); r = random.Random(3)
    robe = brocade(mat('robe', '#2f5296', .6, 0, '#1f3568', 2.4, .5, 9), '#e2b04a', 11); trim = mat('trim', '#d8a03a', .4, .5, '#94601e', 9, .3, 30); gold = mat('gold', '#d79a34', .28, .9, '#8c5c1e', 8, .3, 26); skin = mat('skin', '#c98d62', .55, 0, '#aa6c4a', 7, .15, 40); hair = mat('hair', '#1a1418', .5); fur = mat('fur', '#d8ccc0', .95, 0, '#8e7c74', 14, .9, 70); eyew = mat('ew', '#e8dcc8', .3); boot = mat('boot', '#3a2420', .5); lac = mat('lac', '#6a1c20', .35, 0, '#3e1118', 5, .3, 14); hatm = mat('hat', '#ece6da', .8, 0, '#c9bfb2', 6, .3, 30); cush = mat('cush', '#a8323a', .8, 0, '#701c28', 6, .4, 20)
    # ---- the throne
    sg = group((0, 0, 0), 0, 1.053, e)      # the seat belongs to him, so he still sits on it when the throne breaks
    box('seat', (.10, 0, .24), (.86, 1.30, .40), lac, sg, bevel=.03); [box('sb', (-.34, 0, z), (.05, 1.34, .05), gold, sg) for z in (.08, .24, .42)]; box('cu', (.05, 0, .47), (.74, 1.12, .09), cush, sg, bevel=.035)
    pr = lambda y: 1.34 + .26 * math.cos(min(1, abs(y) / .60) * math.pi / 2) + (.05 if abs(y) > .5 else 0)
    for i in range(13): y = (i - 6) * .098; box('pan', (.50, y, .45 + pr(y) / 2 - .2), (.07, .094, pr(y) - .1), lac if i % 2 else cush, th)
    tubeg = [V((.48, y, pr(y) + .22)) for y in [(-.62 + i * .062) for i in range(21)]]; tube('crest', tubeg, .040, gold, th, 8, 2)
    for z in (.72, 1.18): tube('bar', [V((.455, -.60, z)), V((.455, .60, z))], .022, gold, th, 6, 1)
    for i in range(5):
        for z in (.95, 1.40): a = [(k * tau / 12) for k in range(13)]; y = (i - 2) * .22; tube('ring', [V((.450, y + .075 * math.cos(q), z + .075 * math.sin(q))) for q in a], .012, gold, th, 5, 1)
    for s in (-1, 1):
        tube('post', [V((.47, s * .66, 0)), V((.47, s * .66, 1.36))], .052, gold, th, 10, 2)
        # a dragon rises from each post and looks out over the terrace
        g = [(.47, s * .66, 1.32, .055), (.42, s * .72, 1.46, .062), (.30, s * .74, 1.54, .060), (.18, s * .74, 1.50, .055), (.10, s * .75, 1.54, .058), (.02, s * .76, 1.54, .060), (-.08, s * .76, 1.51, .042), (-.15, s * .76, 1.50, .030)]; loft('drag', [(x, y, z, q, q * .85) for x, y, z, q in g], gold, seg=12, n=5, parent=th); loft('jaw', [(.02, s * .76, 1.485, .025, .035), (-.08, s * .76, 1.44, .022, .030), (-.13, s * .76, 1.43, .010, .016)], gold, seg=8, parent=th)
        for q in (-1, 1): tube('horn', [V((.04, s * .76 + q * .03, 1.59)), V((.12, s * .76 + q * .06, 1.67)), V((.22, s * .76 + q * .07, 1.69))], .015, gold, th, 6, 3, .003); tube('wh', [V((-.11, s * .76 + q * .03, 1.51)), V((-.20, s * .76 + q * .09, 1.48)), V((-.22, s * .76 + q * .13, 1.56))], .008, gold, th, 5, 3, .003)
        for i in range(8): x = .44 - i * .045; tube('crestspike', [V((x, s * .73, 1.44 + (.14 if i > 1 else .04 * i))), V((x + .05, s * .73, 1.54 + (.10 if i > 1 else .02 * i)))], .014, gold, th, 5, 1, .002)
        box('arm', (.08, s * .66, .74), (.80, .10, .08), lac, th, bevel=.02); tube('armg', [V((-.34, s * .66, .10)), V((-.34, s * .66, .74)), V((-.40, s * .66, .82)), V((-.36, s * .66, .88))], .040, gold, th, 8, 3)
    # ---- the Khan: broad, heavy, robe spread over his knees
    loft('trunk', [(.12, 0, .46, .36, .46), (.10, 0, .62, .345, .43), (.08, 0, .80 + br, .325, .40), (.09, 0, .98 + br, .29, .385), (.11, 0, 1.12 + br, .23, .355), (.12, 0, 1.22 + br, .16, .24), (.10, 0, 1.30 + br, .115, .125)], robe, seg=34, pw=2.25, parent=e)
    for s in (-1, 1):
        loft('thigh', [(.10, s * .20, .58, .19, .19), (-.12, s * .28, .60, .185, .19), (-.34, s * .33, .58, .165, .175), (-.44, s * .335, .53, .11, .13)], robe, seg=20, parent=e)
        def drape(u, v, s=s): a = -1.75 + v * 3.5; q = .175 + .055 * u + .018 * math.sin(v * 34) * (.3 + u); return (-.40 - math.cos(a) * q * .72 + .02 * u, s * .335 + math.sin(a) * q, .60 - u * (.55 + .03 * math.sin(v * 40)))
        cloth('drape', drape, 18, 60, robe, e); cloth('hem', lambda u, v, s=s: (lambda p: (p[0] - .008, p[1], p[2]))(drape(.86 + u * .13, v)), 3, 60, trim, e, .016)
        loft('boot', [(-.36, s * .33, .10, .07, .07), (-.46, s * .34, .06, .065, .07), (-.58, s * .35, .05, .05, .06), (-.65, s * .355, .08, .018, .03)], boot, seg=12, parent=e)
        # sleeves, wide at the cuff, fists resting on the knees
        lift = (.02 + .02 * math.sin(w)) if s > 0 else 0; a, b, c = V((.10, s * .33, 1.13 + br)), V((.12, s * .60, .90 + br)), V((-.20, s * .63, .84 + lift)); rows = []
        if s > 0: b += (V((.10, .56, 1.32)) - b) * A.wind + (V((-.14, .58, 1.06)) - b) * A.go; c += (V((-.08, .62, 1.62)) - c) * A.wind + (V((-.42, .72, 1.16)) - c) * A.go
        for i in range(17): u = i / 16; p = a.lerp(b, u * 2) if u < .5 else b.lerp(c, u * 2 - 1); q = .135 - .02 * u + (.013 if i % 2 else -.009) + .0 * max(0, u - .7); rows.append((p.x, p.y, p.z - .02 * math.sin(u * 3), q, q * .95))
        loft('sleeve', rows, robe, seg=20, n=2, parent=e); d = (c - b).normalized(); loft('cuff', [tuple(c - d * .035) + (.116, .11), tuple(c + d * .005) + (.120, .115), tuple(c + d * .03) + (.10, .10)], trim, seg=20, n=2, parent=e); loft('fist', [tuple(c + d * .01) + (.05, .05), tuple(c + d * .06 + V((0, 0, -.01))) + (.068, .064), tuple(c + d * .115 + V((0, 0, -.025))) + (.062, .062), tuple(c + d * .145 + V((0, 0, -.04))) + (.03, .035)], skin, seg=14, pw=2.8, parent=e)
    cloth('lap', lambda u, v: (-.10 - .36 * u + .03 * math.sin(v * 15), (v - .5) * .52, .665 - .10 * (u ** 2) - .12 * math.sin(v * math.pi) * u + .014 * math.sin(v * 30 + u * 3)), 14, 40, robe, e)
    for i in range(10):    # folds that pull across the chest and belly
        u = i / 9; g = [V((.10 - (.33 + br) * math.cos(a) * .985, math.sin(a) * .40, 1.10 - u * .42 - .10 * (a + 1.1) * .5 + br)) for a in [-1.1 + k * .275 for k in range(9)]]; tube('fold', g, .008, robe, e, 5, 2, .003)
    tube('sash', [V((.10 - .345 * math.cos(a), .43 * math.sin(a), .665 + br)) for a in [-1.7 + i * .2 for i in range(18)]], .040, trim, e, 8, 2); [box('pl', (.10 - .39 * math.cos(a), .455 * math.sin(a), .665 + br), (.03, .075, .075), gold, e, (0, 0, -a), .01) for a in (-.9, -.45, 0, .45, .9)]
    # the crossed collar and a heavy fur wrap over the shoulders
    for s in (-1, 1): tube('collar', [V((.13, s * .16, 1.30 + br)), V((-.06, s * .12, 1.20 + br)), V((-.16, s * .02, 1.05 + br)), V((-.215, -s * .10, .90 + br))], .030, trim, e, 8, 4)
    for i in range(1000):
        q = r.uniform(-1, 1); a = q * 2.45; z = r.random(); p = V((.12 - (.17 + .15 * z) * math.cos(a), (.20 + .20 * z) * math.sin(a), 1.31 - .17 * z + br - .02 * math.cos(a)))
        if math.cos(a) > .82 and abs(p.y) < .10: continue
        n = V((-math.cos(a), math.sin(a), .35 - z * .5)).normalized(); tube('fur', [p, p + n * .05 + V((0, 0, -.03)), p + n * .06 + V((0, 0, -.075))], .013, fur, e, 4, 1, .003)
    # gold dragon roundels woven into the silk, and a dark blue panel down the front
    def disc(c, n, q):
        n = V(n).normalized(); a = n.cross(V((0, 0, 1))).normalized(); b = n.cross(a); c = V(c); tube('rd', [c + (a * math.cos(t) + b * math.sin(t)) * q for t in [i * tau / 18 for i in range(19)]], .011, gold, e, 6, 1); tube('rs', [c + (a * math.cos(t) + b * math.sin(t)) * q * (.78 - .09 * i / 3) for i, t in enumerate([k * .62 for k in range(16)])], .015, trim, e, 6, 2, .006)
    disc((-.222, 0, .86 + br), (-1, 0, .05), .115)
    for s in (-1, 1): disc((-.165, s * .245, .98 + br), (-.80, s * .55, .22), .075); disc((-.575, s * .335, .42), (-1, 0, .1), .085); disc((.0, s * .485, 1.02 + br), (-.45, s * .9, .3), .07)
    for o in kids(e):
        if o.data and o.data.materials and o.data.materials[0] == robe and o.name.split('.')[0] in ('trunk', 'thigh', 'sleeve', 'drape', 'lap'): crease(o, .15, .075 if o.name.startswith(('trunk', 'thigh')) else .05)
    # beads
    for i in range(23): a = -1.25 + i * 2.5 / 22; box('bd', (.10 - .345 * math.cos(a * .55), .20 * math.sin(a), 1.17 - .24 * math.cos(a) + br), (.026, .026, .026), gold, e, (a, .5, .4), .008)
    # ---- the head
    K = 1.62; hc = V((.03, 0, 1.53 + br * 1.3)); look = V((-1, -.10 + .04 * math.sin(w), -.05)).normalized(); hs = V((0, 0, 1)).cross(look).normalized(); hu = look.cross(hs); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + (look * a + hs * b + hu * c) * K; R = lambda a, b, c, x, y: tuple(at(a, b, c)) + (x * K, y * K); L = lambda n, rows, m, seg=12, **q: loft(n, rows, m, seg=seg, side=tuple(hs), parent=e, **q)
    H = [L('skull', [R(-.01, 0, .13, .05, .05), R(-.01, 0, .09, .098, .088), R(0, 0, .02, .110, .098), R(.006, 0, -.04, .110, .106), R(.012, 0, -.085, .098, .100), R(.018, 0, -.122, .072, .076), R(.02, 0, -.145, .03, .035)], skin, 26, pw=2.3), L('neck', [R(-.03, 0, -.08, .07, .075), R(-.03, 0, -.19, .085, .09)], skin, 16),
         L('nose', [R(.096, 0, .040, .010, .012), R(.112, 0, .010, .016, .016), R(.126, 0, -.022, .020, .022), R(.106, 0, -.040, .012, .020)], skin, 12), L('lip', [R(.098, -.030, -.066, .006, .007), R(.108, 0, -.064, .011, .011), R(.098, .030, -.066, .006, .007)], skin, 8)]
    L('tuft', [R(.106, 0, -.070, .008, .010), R(.106, 0, -.092, .014, .024), R(.092, 0, -.118, .012, .030)], hair, 8)
    for s in (-1, 1): H += [L('cheek', [R(.066, s * .040, -.016, .014, .016), R(.060, s * .064, -.026, .026, .024), R(.045, s * .076, -.055, .022, .020)], skin), L('nostril', [R(.100, s * .010, -.028, .010, .010), R(.106, s * .021, -.030, .012, .010), R(.094, s * .026, -.028, .006, .006)], skin, 8), L('brow', [R(.096, s * .012, .036, .010, .012), R(.092, s * .040, .042, .012, .014), R(.066, s * .070, .034, .008, .010)], skin, 8), L('lid', [R(.098, s * .018, .017, .008, .009), R(.096, s * .040, .021, .011, .012), R(.074, s * .064, .015, .007, .009)], skin, 8), L('ear', [R(-.01, s * .098, .025, .024, .010), R(-.012, s * .106, -.005, .030, .013), R(-.006, s * .102, -.040, .018, .012)], skin, 10)]
    weld(H, 'face', skin, .010, 2, e)
    for s in (-1, 1):
        L('white', [R(.104, s * .016, .003, .004, .004), R(.104, s * .036, .006, .0105, .011), R(.086, s * .060, .004, .004, .004)], eyew, 8); L('iris', [R(.110, s * .025, .007, .0095, .008), R(.108, s * .043, .007, .0095, .008)], hair, 8)
        tube('lash', [at(.114, s * .012, .012), at(.112, s * .036, .021), at(.088, s * .064, .012)], .006 * K, hair, e, 6, 3, .004 * K); tube('browh', [at(.112, s * .010, .036), at(.108, s * .040, .056), at(.078, s * .076, .046)], .0105 * K, hair, e, 6, 3, .003 * K)
        for k in range(4): tube('mou', [at(.112, s * (.004 + k * .004), -.050), at(.104, s * (.030 + k * .003), -.058 - k * .002), at(.084, s * (.050 + k * .002), -.092), at(.080, s * .054, -.132 - k * .006)], .0135 * K, hair, e, 5, 3, .0015 * K)
        for k in range(3): tube('loop', [at(-.02, s * (.098 + k * .004), .030), at(-.018 + k * .008, s * .122, -.03), at(-.016 + k * .010, s * .128, -.09 - k * .010), at(-.030, s * .110, -.13 - k * .012), at(-.045, s * .098, -.07), at(-.05, s * .090, .0)], .011 * K, hair, e, 7, 4)
    for i in range(17): b = (i - 8) * .0038; tube('beard', [at(.094, b, -.112), at(.112, b * .8, -.150), at(.104, b * .3, -.205 - .012 * math.cos(i))], .0055 * K, hair, e, 5, 3, .0012 * K)
    L('hat', [R(-.012, 0, .085, .120, .110), R(-.014, 0, .115, .122, .112), R(-.016, 0, .150, .104, .097), R(-.018, 0, .180, .066, .062), R(-.018, 0, .193, .02, .02)], hatm, 26, pw=2.2); tube('hatknob', [at(-.018, 0, .186), at(-.018, 0, .213)], .014 * K, gold, e, 8, 1)
    for i in range(420):
        a = tau * r.random(); z = r.uniform(.070, .105); p = at(.124 * math.cos(a) - .012, .114 * math.sin(a), z); n = look * math.cos(a) + hs * math.sin(a); tube('hf', [p - n * .01, p + n * .026 + hu * r.uniform(-.02, .02)], .012, fur, e, 4, 1, .003)

def soldier(kind, r, A=None):
    A = A or act(0); low = (.4, .95, 1, 1, .7, .3)[A.i] if 0 <= A.i < 6 else .25 * A.hurt; gx, gz = -.20 - .30 * A.go + .10 * A.wind, 1.14 - .08 * low
    e = group(); steel = mat('steel', '#7c7f8c', .32, .85, '#46464f', 9, .2, 40); lea = mat('lea', '#5c3326', .6, 0, '#38201c', 7, .4, 30); cl = mat('cl', '#7c2c34', .85, 0, '#521c28', 6, .5, 20); skin = mat('sk', '#b98058', .6); hair = mat('h', '#17131a', .6); wood = mat('wd', '#6a4630', .7); red = mat('sh', '#9a2c30', .5, 0, '#6c1c24', 5, .3, 20); gold = mat('gd', '#c98c34', .35, .8); tip = mat('tip', '#d6dae2', .2, 1)
    for s in (-1, 1): st = s * .07 * (1 if kind else -1); loft('leg', [(0, s * .09, .82, .09, .085), (-.02 + st, s * .10, .50, .072, .068), (st, s * .10, .28, .062, .058)], cl, seg=12, parent=e); loft('boot', [(st, s * .10, .34, .072, .066), (st + .01, s * .10, .12, .052, .05), (st - .02, s * .105, .05, .055, .05), (st - .14, s * .11, .035, .035, .045), (st - .18, s * .115, .05, .012, .02)], lea, seg=12, parent=e)
    loft('coat', [(0, 0, .46, .20, .22), (0, 0, .70, .165, .19), (0, 0, .92, .135, .165), (0, 0, 1.16, .145, .20), (0, 0, 1.30, .12, .185), (0, 0, 1.40, .055, .06), (0, 0, 1.46, .05, .05)], cl, seg=18, pw=2.4, parent=e); X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
    rd.plates('cuir', [(V((0, 0, 1.33 - i * .062)), Z, Y, X, .150 + .004 * abs(i - 3), .200 + .003 * abs(i - 3), .06) for i in range(7)], steel, e, .062, .085); rd.plates('skirt', [(V((0, 0, .86 - i * .066)), Z, Y, X, .168 + i * .012, .195 + i * .011, .10) for i in range(6)], steel, e, .066, .088); tube('belt', [V((.175 * math.cos(a), .205 * math.sin(a), .89)) for a in [i * tau / 16 for i in range(17)]], .022, gold, e, 6, 1)
    loft('head', [(0, 0, 1.44, .05, .05), (-.015, 0, 1.50, .075, .062), (-.015, 0, 1.58, .092, .074), (-.01, 0, 1.68, .08, .07)], skin, seg=14, parent=e); loft('nose', [(-.105, 0, 1.60, .008, .010), (-.120, 0, 1.565, .014, .014), (-.10, 0, 1.545, .008, .012)], skin, seg=8, parent=e); [box('eye', (-.098, s * .032, 1.598), (.014, .022, .010), hair, e) for s in (-1, 1)]; [tube('mo', [V((-.108, s * .006, 1.535)), V((-.10, s * .035, 1.515)), V((-.09, s * .045, 1.48))], .009, hair, e, 5, 2) for s in (-1, 1)]; loft('br', [(-.08, 0, 1.49, .02, .03), (-.10, 0, 1.44, .014, .018), (-.10, 0, 1.39, .003, .003)], hair, seg=8, parent=e)
    loft('helm', [(0, 0, 1.625, .118, .105), (0, 0, 1.68, .112, .100), (0, 0, 1.75, .082, .076), (0, 0, 1.81, .034, .032), (0, 0, 1.92, .005, .005)], steel, seg=10, n=3, parent=e, smooth=False); tube('hb', [V((.120 * math.cos(a), .107 * math.sin(a), 1.63)) for a in [i * tau / 14 for i in range(15)]], .014, gold, e, 6, 1); rd.plates('av', [(V((.015, 0, 1.60 - i * .046)), Z, Y, X, .112 + i * .014, .104 + i * .016, .15) for i in range(5)], steel, e, .04, .06, a0=1.0, a1=tau - 1.0)
    for i in range(12): a = V((0, 0, 1.84)); tube('tuft', [a, a + V((.05, r.uniform(-.03, .03), .05)), a + V((.13, r.uniform(-.05, .05), -.03 + r.uniform(-.03, .03)))], .012, red, e, 4, 2, .003)
    # spear arm on the near side, round shield on the far one
    for s, b, c in ((-1, (.02 + gx * .4, -.36, 1.08), (gx, -.37, gz)), (1, (-.12, .30, 1.06), (-.26, .16, 1.00))): a = V((0, s * .20, 1.30)); rd.sleeve('arm', a, V(b), V(c), .066, cl, e, 3); d = (V(b) - a).normalized(); o = V((0, s, 0)); o = (o - d * o.dot(d)).normalized(); rd.plates('pau', [(a + d * (-.03 + i * .055), -d, o, d.cross(o), .078, .084, .14) for i in range(4)], steel, e, .055, .075); loft('fist', [tuple(c) + (.035, .035), (c[0] - .04, c[1], c[2], .045, .042), (c[0] - .08, c[1], c[2], .02, .025)], skin, seg=8, parent=e)
    th_ = .045 + 1.42 * low; dd = V((-math.sin(th_), 0, math.cos(th_))); g = V((gx, -.37, gz)); p = g + dd * 1.16
    tube('spear', [g - dd * (1.06 - .2 * low), p], .016, wood, e, 6, 2); loft('blade', [tuple(p) + (.014, .014), tuple(p + dd * .06) + (.040, .010), tuple(p + dd * .26) + (.002, .002)], tip, seg=4, n=1, parent=e, smooth=False)
    for i in range(12): a = 6.28 * i / 12; tube('ts', [p, p + V((.03 * math.cos(a) + .02, .03 * math.sin(a), -.06)), p + V((.045 * math.cos(a) + .04, .045 * math.sin(a), -.15))], .010, red, e, 4, 1, .003)
    c = V((-.30, .10, .98)); vs = [c + V((-.075, 0, 0))]; fs = []; n = 24
    for q, h in ((.08, -.07), (.17, -.045), (.255, 0)): vs += [c + V((h, q * math.cos(i * tau / n), q * math.sin(i * tau / n))) for i in range(n)]
    for i in range(n): fs.append((0, 1 + i, 1 + (i + 1) % n)); [fs.append((1 + n * k + i, 1 + n * k + n + i, 1 + n * k + n + (i + 1) % n, 1 + n * k + (i + 1) % n)) for k in range(2)]
    mesh('shield', vs, fs, red, True, e); tube('rim', [c + V((0, .255 * math.cos(i * tau / 24), .255 * math.sin(i * tau / 24))) for i in range(25)], .016, gold, e, 6, 1); loft('boss', [(c.x - .06, c.y, c.z, .06, .06), (c.x - .105, c.y, c.z, .045, .045), (c.x - .13, c.y, c.z, .01, .01)], gold, seg=12, parent=e); [box('stud', (c.x - .042, c.y + .185 * math.cos(q * tau / 8), c.z + .185 * math.sin(q * tau / 8)), (.03, .03, .03), gold, e) for q in range(8)]
    return e

def junk(f, ph, e, r):
    w = tau * (f / N + ph); g = group(parent=e); g.rotation_euler = (.03 * math.sin(w), .045 * math.sin(w + 1), 0); A = act(f, N); g.rotation_euler.y += .11 * A.wind - .10 * A.go; g.rotation_euler.x += .16 * A.hurt + .05 * A.kick; g.location = (.10 * A.wind - .38 * A.go, 0, .05 * math.sin(w + .5) + .05 * A.hurt); wood = mat('hull', '#6e4630', .8, 0, '#3e2820', 5, .6, 14, (1, 1, 6)); dk = mat('deck', '#3c2620', .8); sail = mat('sail', '#a8503a', .9, 0, '#7c3430', 3, .5, 9); rib = mat('rib', '#40281e', .8); gold = mat('gd', '#c98c34', .4, .7); lamp = mat('lamp', '#ffb050', .5, emit=2.4); red = mat('sh', '#9a2c30', .5)
    def hull(u, v): a = (v - .5) * 2; x = -1.55 + 3.2 * u; wd = .50 * (math.sin(min(1, u * 1.35 + .20) * math.pi / 2) ** .7) * (1 if u < .8 else 1 - (u - .8) * .9); top = .42 + .50 * max(0, u - .55) ** 1.3 * 2.2 + .42 * max(0, .28 - u) ** 1.2 * 3; q = abs(a); z = -.35 + (top + .35) * q ** 1.5; return (x + (-.25 * q if u < .1 else .10 * q if u > .9 else 0), a / max(q, .001) * wd * min(1, q * 1.9) ** .7, z)
    cloth('hull', hull, 40, 32, wood, g, .03)
    for q in (.60, .74, .88, 1.0): [tube('wale', [V(hull(i / 20, .5 + s * q / 2)) + V((0, s * .012, 0)) for i in range(21)], .018, dk if q < 1 else gold if False else dk, g, 6, 1) for s in (-1, 1)]
    cloth('deck', lambda u, v: (-1.3 + 2.8 * u, (v - .5) * .84 * math.sin(min(1, u * 1.35 + .2) * 1.57), .30 + .05 * abs(u - .4)), 10, 4, dk, g); box('cab', (1.08, 0, .72), (.62, .60, .50), wood, g); box('roof', (1.08, 0, 1.0), (.80, .78, .06), rib, g); [box('win', (x, -.31, .76), (.13, .02, .16), lamp, g) for x in (.92, 1.12, 1.30)]
    for x in (-1.72, 1.72): tube('st', [V((x * .92, 0, .55)), V((x * .98, 0, 1.12))], .02, rib, g, 5, 1); box('lan', (x * .98, 0, 1.12), (.12, .12, .16), lamp, g)
    for x, hh, sw in ((-.75, 1.75, .85), (.18, 2.35, 1.10)):
        tube('mast', [V((x, 0, .1)), V((x - .06, 0, hh + .40))], .032, rib, g, 8, 1, .018)
        def sf(u, v, x=x, hh=hh, sw=sw): c = u; wd = sw * (.72 + .28 * math.sin(c * 2.6 + .3)); y0 = .62 + c * (hh - .45); b = .20 * math.sin(v * math.pi) * (1 + .15 * math.sin(w)) + .02 * math.sin(c * 34); return (x - .06 * c + (v - .34) * wd, -.10 - b * .9, y0 + (v - .34) * .24 + .03 * math.sin(v * 9))
        cloth('sail', sf, 40, 22, sail, g, .010)
        for i in range(8): tube('bat', [V(sf(i / 7, v / 6)) + V((0, -.018, 0)) for v in range(7)], .015, rib, g, 5, 1)
        for i in range(8): tube('line', [V(sf(i / 7, 1)), V((x + sw * .75, 0, .5))], .005, rib, g, 4, 1)
        cloth('pen', lambda u, v, x=x, hh=hh: (x - .06 + .45 * u, .05 * math.sin(u * 7 - w * 2), hh + .38 - v * .14 * (1 - u) - .02 * u), 14, 3, red, g, .006)
    for i in range(9): x = -1.0 + i * .22; c = V(hull((x + 1.55) / 3.2, .02)); c = V((x, c.y - .03, .40)); loft('sh', [(c.x, c.y, c.z, .10, .10), (c.x, c.y - .03, c.z, .085, .085), (c.x, c.y - .055, c.z, .02, .02)], red if i % 2 else gold, seg=14, side=(1, 0, 0), parent=g)

def hall(x, y, yaw, w, d, h, M, tiers=1):
    e = group((x, y, 0), yaw); box('base', (0, 0, .35), (w + 1, d + 1, .7), M['stone'], e); z = .7
    for t in range(tiers):
        q = 1 - .26 * t; W, D = w * q, d * q; box('wall', (0, .25, z + h / 2), (W - .3, D - .5, h), M['plum'], e); n = max(4, int(W / .8))
        for i in range(n + 1): tube('col', [V((-W / 2 + i * W / n, -D / 2, z)), V((-W / 2 + i * W / n, -D / 2, z + h))], .10, M['red'], e, 8, 1)
        for i in range(n): c = -W / 2 + (i + .5) * W / n; box('win', (c, -D / 2 + .22, z + h * .5), (W / n * .55, .05, h * .62), M['lit'] if (i * 7 + t) % 3 else M['dark'], e); [box('g', (c + k * W / n * .14, -D / 2 + .18, z + h * .5), (.03, .04, h * .62), M['dark'], e) for k in (-1, 0, 1)]
        box('beam', (0, -D / 2, z + h - .1), (W + .3, .24, .24), M['gold'], e); ov = .9; hh = h * .75
        for s in (-1, 1):
            def rf(u, v, s=s): a = (v - .5) * 2; up = .55 * abs(a) ** 5 * (1 - u) ** 2; return (a * (W / 2 + ov - (.25 if t == tiers - 1 else .1) * u * W * .5), s * (D / 2 + ov) * (1 - u) ** 1.0, z + h - .15 + hh * u ** 1.55 + up)
            cloth('roof', rf, 14, 70, M['tile'], e, .06)
            for i in range(int(W * 5)): v = i / int(W * 5); tube('rt', [V(rf(k / 6, v)) + V((0, 0, .05)) for k in range(7)], .040, M['tile'], e, 5, 1) if s < 0 else None
        tube('ridge', [V((-W * .38, 0, z + h + hh)), V((0, 0, z + h - .15 + hh)), V((W * .38, 0, z + h + hh))], .10, M['gold'], e, 8, 3); z += h + hh * .55

def lights():
    world('#5a4a86', .8); sun((.86, .30, -.30), 7.5, '#ff9a78', .03); sun((-.55, .55, -.5), 1.0, '#8f86e0', .2); area('fill', (-2, 1, 3.5), (3, 10, 1.6), 4, 330, '#c8a0c8'); area('rim', (7, 17, 6), (3, 10, 1.6), 2, 1400, '#a88cff')

if __name__ == '__main__':
    out, part, frames, k, sm = args(); r = random.Random(6)
    for f in frames:
        if part == 'land':
            stage(k, sm); lights(); M = dict(stone=mat('stone', '#8f8492', .85, 0, '#6a6072', 3, .6, 12), plum=mat('plum', '#5a3040', .8), red=mat('red', '#a83a34', .5), lit=mat('lit', '#ffa040', .5, emit=1.0), dark=mat('dark', '#2c1a28', .7), gold=mat('gold', '#d09a40', .4, .6), tile=mat('tile', '#54486a', .5, 0, '#3a3250', 6, .3, 20))
            hall(7.6, 34, -8, 15, 6, 2.4, M, 2); hall(-1.2, 46, 4, 9, 5, 2.4, M, 2); hall(19, 27, -20, 9, 6, 2.6, M, 1)
            # the terrace: dressed stone, rail with carved posts, broad steps
            for j in range(3):
                for i in range(26): box('blk', (1.05 + i * .62 + (.31 if j % 2 else 0), 9.55 + r.uniform(-.015, .015), .07 + j * .135), (.60, .4, .125), M['stone'], None, (0, 0, 0), .012)
            box('top', (9.6, 15.3, .20), (17.6, 11.9, .40), M['stone']); [box('fl', (1.4 + i * 1.0 + r.uniform(-.01, .01), 10 + j * 1.0, .415), (.97, .97, .03), M['stone'], None, (0, 0, 0), .01) for i in range(14) for j in range(8)]
            for i in range(6): y = 9.6 + i * 1.3; tube('post', [V((.95, y, .4)), V((.95, y, 1.05))], .075, M['stone'], None, 8, 1); loft('ball', [(.95, y, 1.04, .05, .05), (.95, y, 1.12, .10, .10), (.95, y, 1.22, .02, .02)], M['stone'], seg=12); [box('rail', (.95, y + .65, z), (.09, 1.2, h), M['stone']) for z, h in ((.96, .09), (.66, .34))] if i < 5 else None
            for x in (1.55, 5.95): loft('brz', [(x, 9.9, .4, .16, .16), (x, 9.9, .55, .06, .06), (x, 9.9, .82, .07, .07), (x, 9.9, .95, .20, .20), (x, 9.9, 1.05, .22, .22)], M['gold'], seg=14); point((x, 9.7, 1.35), 60, '#ff9a48', .1); loft('fire', [(x, 9.9, 1.02, .17, .17), (x, 9.9, 1.14, .13, .13), (x + .03, 9.9, 1.30, .05, .05), (x + .01, 9.9, 1.42, .004, .004)], mat('fl', '#ffb040', .5, emit=2.6), seg=10)
            # beach, rocks, then the sea
            sand = mat('sand', '#8a6a60', .95, 0, '#5e4850', 1.2, .7, 12)
            def shore(u, v): x = (u - .5) * 40; y = 3 + v * 11; return (x, y, .05 * noise.noise(V((x * .9, y * .9, 0))) + (.0 if x > .5 else -.55 * max(0, (y - 8.6 - .6 * math.sin(x * 1.3)) / 2.4) ** 1.2) + .015 * noise.noise(V((x * 6, y * 6, 2))))
            cloth('sand', shore, 260, 90, sand, None, .001)
            def sea(u, v): y = 8.5 + 70 * v ** 2.4; x = (u - .5) * (16 + y * 1.7); a = .5 + min(1, (y - 8.5) / 6) * .5; p = V((x * .55, y * .85, 0)); return (x, y, -.19 + a * (.10 * noise.noise(p) + .055 * abs(noise.noise(p * 2.6)) + .03 * noise.noise(p * 6)))
            cloth('sea', sea, 420, 240, mat('sea', '#2c2c56', .16, 0, '#3e3466', .5, .25, 7), None, .001)
            for i in range(24): x = r.uniform(-9, .8); y = 9.4 + r.uniform(-.8, .9); q = r.uniform(.08, .30); rocky(lambda u, v: (x + q * math.cos(u * 6.283) * math.sin(v * 1.6), y + q * math.sin(u * 6.283) * math.sin(v * 1.6), q * .8 * math.cos(v * 1.6) - .06), 10, 6, mat('rk', '#5c5068', .7, 0, '#3a3448', 3, .6, 14) if i == 0 else bpy.data.materials['rk'], q * .5, 3, i)
            shoot(f'{out}/land_{f}.png')
        elif part == 'boss':
            stage(k, sm, .5, 1); lights(); e, th = group((3.55, 10.9, .42), 63, 1.50), group((3.55, 10.9, .42), 63, 1.58); khan(f, e, th); A = act(f, N); tilt(e, 4 * A.hurt - 2 * A.go, .3); tilt(th, 1.5 * A.hurt, .3); layers(out, f, {'khan': e, 'throne': th})
        elif part == 'army':
            stage(k, sm, .5, 1, 576); lights(); r = random.Random(6); A = act(f, N); pro = [soldier(i, r, A) for i in range(2)]; e = group(); i = 0
            for y, x0, n in ((9.15, 1.55, 6), (8.45, 1.15, 6), (7.75, .95, 6)):
                for j in range(n): ph = tau * (f / N + j * .13 + y); c = copy(pro[(i + ((f // 4) if not A.on else (A.go > .4))) % 2], (x0 + j * .74 + r.uniform(-.05, .05), y + r.uniform(-.06, .06), .022 * abs(math.sin(ph))), 28 + r.uniform(-6, 6), .66 + r.uniform(-.02, .02)); tilt(c, 9 * A.hurt - 5 * A.go, 0, .06 * A.wind - .16 * A.go); c.parent = e; i += 1
            for p in pro: [setattr(o, 'hide_render', True) for o in kids(p)]
            catcher('#8a6a60'); shoot(f'{out}/army_{f}.png')
        elif part == 'fleet':
            stage(k, sm, 0, .62); lights(); e = group(); [junk(f, ph, group((x, y, -.12), yaw, sc, e), r) for x, y, yaw, sc, ph in ((-1.55, 13.6, 14, 1.0, 0), (-7.0, 21, 8, 1.0, .4), (-1.0, 24, 18, 1.0, .7))]
            s = mesh('sea', [(-60, 0, -.16), (60, 0, -.16), (60, 90, -.16), (-60, 90, -.16)], [(0, 1, 2, 3)], mat('s', '#2c2c56')); s.is_holdout = True; shoot(f'{out}/fleet_{f}.png')
