# Sumaworo and the Soso army, chapter 7. blender -b -P tools/blender/soso.py -- OUT part frames scale samples
# parts: land | sumaworo | horse | army | ash
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import horse as H_, rider as rd; from people import man, ranks
N = 8; tau = 2 * math.pi; X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
LOOKS = [dict(id='a', coat='#c8a468', coat2='#7a3424', skin='#80523a', hair='#140e0c', trim='#c88c3c', legs='#8a6c48', boot='#5a3828', head='cap', charms=3, arm='spear', shield='oval', face='#8c4a2c', seed=3), dict(id='b', coat='#a04c2c', coat2='#34508c', skin='#7a4c34', hair='#140e0c', trim='#d8a848', legs='#6c4c38', boot='#4c2e22', head='wrap', arm='spear', shield='oval', face='#6a4a34', beard=1, seed=5)]

def mount(f, hs, rdr, A):
    t = f / N; two = tau; red = mat('red', '#8c2a20', .9); och = mat('och', '#d89a3c', .8); lea = mat('lea', '#4a2c1c', .7); gold = mat('gold', '#e0a83c', .4, .7); w = tau * t
    h = H_.horse(t, mat('hcoat', '#7c4a30', .45), mat('hdk', '#120c0e', .4), mat('hmane', '#100a0c', .6), hs, 1.0, True); P, HH = h['P'], h['H']; Q = lambda x, y, z: V((P(x, z)[0], y, P(x, z)[1]))
    # bridle and rein
    for u, k in ((.40, .078), (.16, .15)): c = V(HH(u, -.005 if u < .3 else .002)); a = (V(HH(u, .1)) - V(HH(u, 0))).normalized(); wd = .064 if u > .3 else .092; tube('strap', [c + a * math.cos(q) * k + Y * math.sin(q) * wd for q in [i * two / 14 for i in range(15)]], .013, gold, hs, 6, 2)
    for s in (-1, 1): a = V(HH(.40, 0)); a.y = s * .066; tube('rein', [a, Q(-.75, s * .19, 1.45), Q(-.42, s * .12, 1.74)], .010, lea, hs, 6, 3)
    # a long quilted cloth, striped, down to the knee
    def quilt(u, v):
        x = -.62 + 1.30 * u; q = (v - .5) * 2; a = min(abs(q) * 2.6, 1.57); sg = 1 if q > 0 else -1; zt = 1.53 - .07 * math.sin(u * math.pi) + .12 * max(0, .25 - u) * 2; y = .30 * math.sin(a) * (1 - .25 * max(0, .2 - u) * 4); z = zt - (1 - math.cos(a)) * .30; dr = max(0, abs(q) - .604)
        return Q(x, sg * (y + dr * (.14 + .04 * math.sin(u * 21 + w))), z - dr * 1.75 - .04 * abs(math.sin(u * math.pi * 7)) * (abs(q) > .97))
    for i in range(7): cloth('quilt', lambda u, v, i=i: quilt((i + u * 1.03) / 7, v), 6, 44, red if i % 2 == 0 else och, hs, .03)
    for s in (0, 1): tube('hem', [V(quilt(i / 24, .012 if s else .988)) for i in range(25)], .024, gold, hs, 6, 1)
    # ---- the king: a wide robe, charms across his chest, a tall cap, a staff in his fist
    e = rdr; robe = mat('robe', '#3c3870', .85); robe2 = mat('robe2', '#7c4a8c', .85); skin = mat('kskin', '#94603e', .5); hair = mat('khair', '#120c0a', .6); trim = mat('ktrim', '#e8b040', .45, .6); charm = mat('charm', '#c8783c', .7); eye = mat('eyeb', '#0c0808', .4); wood = mat('kw', '#5c3a24', .7); bone = mat('bone', '#e8d8b0', .7)
    br = .008 * math.sin(w); ln = .10 + .16 * A.go - .08 * A.wind - .18 * A.hurt; hip = Q(.04, 0, 1.60); ch = hip + V((-ln * .8, 0, .46 + br)); nk = ch + V((-ln * .4, 0, .24))
    loft('robe', [tuple(hip + Z * -.06) + (.24, .30), tuple(hip + Z * .10) + (.20, .25), tuple(hip.lerp(ch, .6)) + (.19, .25), tuple(ch + Z * .04) + (.20, .29), tuple(ch + Z * .15) + (.15, .24), tuple(nk) + (.075, .08), tuple(nk + Z * .08) + (.06, .06)], robe, seg=18, n=3, pw=2.3, parent=e, smooth=False)
    for s in (-1, 1):      # robe over the legs, a bare foot in the stirrup
        def skirt(u, v, s=s): a = hip + V((-.10 - .22 * v, s * .16, .02 - .10 * v)); b = Q(-.44 + .52 * (1 - v) + .02 * math.sin(v * 14), s * (.42 + .02 * math.sin(v * 16 + w)), 1.02 + .05 * math.sin(v * 9)); m = Q(-.38 + .50 * (1 - v), s * .40, 1.46); return tuple(a.lerp(m, u * 2)) if u < .5 else tuple(m.lerp(b, u * 2 - 1))
        cloth('skirt', skirt, 16, 22, robe, e, .03); tube('shem', [V(skirt(.985, i / 14)) + Y * s * .012 for i in range(15)], .020, trim, e, 6, 1); an = Q(-.24, s * .40, 1.00); loft('shin', [tuple(Q(-.26, s * .39, 1.18)) + (.055, .05), tuple(an) + (.040, .038)], skin, seg=12, parent=e); loft('foot', [tuple(an + V((.02, 0, .02))) + (.045, .04), tuple(an + V((-.05, 0, -.05))) + (.05, .045), tuple(an + V((-.17, 0, -.07))) + (.03, .04)], lea, seg=10, parent=e)
    for k_, z in ((.232, .0), (.215, .07)): tube('sash', [hip + V((-ln * z, 0, .06 + z)) + V((k_ * -math.cos(a), (k_ + .05) * math.sin(a), 0)) for a in [i * two / 18 for i in range(19)]], .030, trim if z else red, e, 6, 1)
    # head
    hc = nk + V((-.03 + .04 * A.hurt, 0, .20)); look = V((-1, -.42, -.10 + .34 * A.hurt)).normalized(); hs_ = Z.cross(look).normalized(); hu = look.cross(hs_); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + look * a + hs_ * b + hu * c; L = lambda n, rows, m, seg=14, sm=True: loft(n, [tuple(at(*q[:3])) + q[3:] for q in rows], m, seg=seg, side=tuple(hs_), parent=e, smooth=sm)
    L('skull', [(0, 0, .14, .05, .05), (0, 0, .09, .110, .092), (.005, 0, 0, .122, .096), (.018, 0, -.085, .106, .080), (.04, 0, -.14, .056, .05)], skin, 18); L('nose', [(.108, 0, .035, .012, .014), (.134, 0, -.012, .020, .024), (.108, 0, -.040, .012, .022)], skin, 10); L('mouth', [(.112, 0, -.066, .018, .036), (.110, 0, -.084, .014, .030)], mat('lip', '#6c3a2a', .6), 8)
    for s in (-1, 1): L('eye', [(.108, s * .024, .014, .005, .006), (.102, s * .046, .015, .008, .011), (.086, s * .066, .012, .004, .005)], eye, 8); tube('brow', [at(.120, s * .012, .034), at(.112, s * .046, .048), at(.088, s * .076, .036)], .012, hair, e, 5, 2); L('cheek', [(.088, s * .040, -.022, .015, .014), (.074, s * .068, -.016, .016, .012)], skin, 8)
    L('beard', [(.070, 0, -.104, .056, .056), (.085, 0, -.145, .048, .044), (.080, 0, -.215, .012, .012)], hair, 12)
    L('cap', [(0, 0, .045, .134, .108), (0, 0, .11, .130, .106), (-.02, 0, .22, .10, .086), (-.05, 0, .36, .045, .04), (-.06, 0, .42, .01, .01)], robe2, 12, False); [tube('cband', [at(r1 * math.cos(a) + dx, r2 * math.sin(a), z) for a in [i * two / 18 for i in range(19)]], .017, trim, e, 6, 1) for z, r1, r2, dx in ((.055, .140, .113, 0), (.15, .126, .102, -.008))]
    for i in range(7): a = -1.2 + 2.4 * i / 6; p = at(.146 * math.cos(a), .120 * math.sin(a), .102); box('charm', tuple(p), (.030, .045, .055), charm, e, (0, 0, a))
    for s in (-1, 1): tube('horn', [at(.04, s * .09, .13), at(.07, s * .17, .19), at(.06, s * .20, .30), at(.02, s * .18, .39)], .030, bone, e, 8, 3, .006)
    # strings of leather charms and beads over the robe
    for j, (rr, drop) in enumerate(((.16, .06), (.20, .16), (.225, .27))):
        g = [ch + V((-.10 - rr * .62 * math.cos(a), rr * 1.12 * math.sin(a), .16 - drop * math.cos(a) ** 2 - .02)) for a in [-1.4 + 2.8 * i / 14 for i in range(15)]]; tube('cord', g, .010, trim, e, 5, 2)
        for i in range(2, 13, 2 if j else 3): box('charm', tuple(g[i] + V((-.018, 0, -.025))), (.03, .046, .062), charm if (i // 2 + j) % 2 else bone, e)
    # arms in wide sleeves, fists only. Near hand lifts the staff, then thrusts it down at you
    def arm(s, b, c):
        a = ch + V((0, s * .26, .06)); b, c = V(b), V(c); rows = [];
        for i in range(13): u = i / 12; p = a.lerp(b, u * 2) if u < .5 else b.lerp(c, u * 2 - 1); q = .080 + .034 * u + (.010 if i % 2 else -.008); rows.append((p.x, p.y, p.z - .05 * math.sin(u * 3) * u, q, q * .92))
        d = (c - b).normalized(); loft('sleeve', rows, robe, seg=14, n=2, parent=e, smooth=False); loft('cuff', [tuple(c - d * .05) + (.128, .118), tuple(c - d * .01) + (.134, .124)], trim, seg=14, n=1, parent=e); loft('fore', [tuple(c - d * .02) + (.044, .044), tuple(c + d * .06) + (.040, .040)], skin, seg=10, parent=e); loft('fist', [tuple(c + d * .05) + (.046, .046), tuple(c + d * .10) + (.060, .054), tuple(c + d * .155) + (.045, .045), tuple(c + d * .17) + (.02, .02)], skin, seg=10, parent=e); return c + d * .105
    arm(1, ch + V((-.12, .34, -.20)), Q(-.36, .14, 1.78)); c = ch + V((.08 + .10 * A.wind - .60 * A.go, -.52, -.10 + .36 * A.wind + .04 * A.go)); g = arm(-1, ch + V((.20 + .08 * A.wind - .36 * A.go, -.40, -.20 + .20 * A.wind + .06 * A.go)), c); q = -.06 - .30 * A.wind + 1.05 * A.go - .25 * A.hurt; d = V((-math.sin(q), -.05, math.cos(q))).normalized(); tip = g + d * .62
    tube('staff', [g - d * .95, tip], .024, wood, e, 8, 1); [tube('sring', [tip - d * z, tip - d * (z - .035)], .036, trim, e, 8, 1) for z in (.10, .20, .55)]
    n = V((-d.z, 0, d.x)); [tube('prong', [tip, tip + d * .10 + n * s * .11, tip + d * .27 + n * s * .07], .024, wood, e, 6, 3, .008) for s in (-1, 1)]; ember = mat('ember', '#ff8a30', .5, emit=2.2 + 1.5 * (A.wind + A.go)); hot = mat('hot', '#ffd880', .5, emit=3); qz = .075 + .02 * A.wind; o = tip + d * .11
    loft('coal', [tuple(o + d * z * qz) + (qz * b, qz * b) for z, b in ((-1, .1), (-.6, .8), (0, 1), (.6, .75), (1, .1))], ember, seg=8, n=1, parent=e, smooth=False); loft('coal2', [tuple(o + d * z * qz - Y * qz * .55) + (qz * b, qz * b) for z, b in ((-.6, .1), (0, .5), (.6, .1))], hot, seg=6, n=1, parent=e)

def ashes(f, e, A):
    # a long bank of hot ash along the ground, coals breathing in it and low flames licking out
    ash = mat('ash', '#8a8088', 1); ashd = mat('ashd', '#4a4048', 1); coal = mat('coal', '#ff5a18', .8, emit=.9); hot = mat('hot', '#ffb838', .8, emit=1); fl = [mat('f0', '#ffc040', .9, emit=.75), mat('f1', '#ff7c1c', .9, emit=.75), mat('f2', '#d83c14', .9, emit=.7)]; w = tau * f / N; r = random.Random(4); up = 1 - .35 * A.wind + 1.7 * A.go + .25 * A.kick - .55 * A.hurt
    for k, (x, y, qx, qy, h) in enumerate(((-.75, 0, .75, .36, .20), (.10, -.15, .85, .42, .30), (.95, .10, .70, .36, .22))): rocky(lambda u, v: V((x + qx * v * math.cos(u * tau), y + qy * v * math.sin(u * tau), h * (1 - v ** 2) + .02)), 30, 9, ash if k != 1 else ashd, .10, 3, k, e)
    top = lambda x, y: max(h * (1 - ((x - a) / qx) ** 2 - ((y - b) / qy) ** 2) for a, b, qx, qy, h in ((-.75, 0, .75, .36, .20), (.10, -.15, .85, .42, .30), (.95, .10, .70, .36, .22)))
    for i in range(60):
        x = r.uniform(-1.35, 1.5); y = r.uniform(-.38, .25); z = top(x, y)
        if z < .01: continue
        q = r.uniform(.035, .075); m = hot if math.sin(w + i * 2.4) > .55 - .5 * A.on else coal; loft('coal', [(x, y, z - q * .4, q * .8, q * .7), (x, y, z + q * .3, q, q * .8), (x, y, z + q * .9, q * .4, q * .3)], m if i % 4 else ashd, seg=6, n=1, parent=e, smooth=False)
    # flames in three layers: red tongues behind, yellow hearts low in front
    for j, (n, y0, hh, qq) in enumerate(((13, .10, .60, .13), (12, -.06, .42, .11), (9, -.20, .22, .09))):
        for i in range(n):
            x = -1.15 + 2.4 * (i + .5) / n + r.uniform(-.05, .05); y = y0 + r.uniform(-.05, .05); z = max(0, top(x, y)); h = hh * (1.15 - .45 * abs(x - .1)) * up * (1 + .30 * math.sin(w * (1 + i % 2) + i * 2.3 + j)) * r.uniform(.8, 1.15); q = qq * r.uniform(.85, 1.2); s1 = .06 * math.sin(w + i * 1.3) - .10 * A.go; s2 = .11 * math.sin(w + i * 1.3 + 1) - .38 * A.go * h
            loft('fl', [(x, y, z - .05, q * .8, q * .6), (x + s1 * .2, y, z + h * .18, q * 1.05, q * .7), (x + s1, y, z + h * .45, q * .72, q * .5), (x + s1 + s2 * .6, y, z + h * .75, q * .32, q * .3), (x + s2 * 1.3, y, z + h, .006, .006)], fl[2 - j], seg=8, n=3, parent=e)

def lights():
    world('#5a3a4a', .8); sun((.84, .16, -.32), 6.6, '#ffb070', .03); sun((-.5, .65, -.4), 1.1, '#a878b8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 260, '#d0a090'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1300, '#ffa878')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); earth = mat('earth', '#a8623c', .95, 0, '#7c4430', 1.2, .7, 8); rock = mat('rock', '#8c4c34', .95, 0, '#5a3028', 1.4, .9, 5); mud = mat('mud', '#b07c50', .95); mudd = mat('mudd', '#6c4430', .95); th = mat('th', '#b8904c', 1); thd = mat('thd', '#7c5c34', 1); dk = mat('dk', '#1c1014', 1); bark = mat('bark', '#84604c', .95, 0, '#5a3e38', 3, .8, 9); leaf = mat('leaf', '#5c6430', .95); lit = mat('lit', '#ffb050', .5, emit=2)
            # the near ground breaks off on the left into a deep ravine; the far side is a red cliff
            edge = lambda x: 11.8 + .5 * math.sin(x * .9) + .25 * math.sin(x * 2.7) + max(0, x + 1.2) * 2.2; h = lambda x, y: .07 * noise.noise(V((x * .8, y * .8, 0))) + .03 * noise.noise(V((x * 3, y * 3, 0)))
            def near(u, v): x = (u - .5) * (12 + 26 * v); y = 3 + (min(edge(x), 40) - 3) * min(1, v * 1.08); return (x, y, h(x, y) - (2.8 * ((v - .926) / .074) if v > .926 else 0))
            cloth('near', near, 260, 150, earth, None, .001); far = lambda x: 20.5 + .8 * math.sin(x * .5 + 1) + .4 * math.sin(x * 1.7) + max(0, x + 1.2) * 2.4
            cloth('cliff', lambda u, v: (lambda x: (x, far(x) - .7 * (1 - v) + .35 * noise.noise(V((x * 1.2, v * 3, 1))) + .18 * abs(math.sin(v * 17)), -4 + 4.0 * v))((u - .5) * 60), 300, 40, rock, None, .001)
            cloth('plain', lambda u, v: (lambda x: (x, far(x) + (120 - far(x)) * v ** 2, .12 * noise.noise(V((x * .3, v * 20, 5)))))((u - .5) * (60 + 200 * v ** 2)), 200, 120, earth, None, .001)
            def hut(x, y, q): loft('wall', [(x, y, 0, 1.2 * q, 1.2 * q), (x, y, 1.35 * q, 1.12 * q, 1.12 * q)], mud, seg=16, n=1, smooth=False); [loft('roof', [(x, y, (1.15 + i * .38) * q, (1.62 - i * .40) * q, (1.62 - i * .40) * q), (x, y, (1.60 + i * .38) * q, (1.16 - i * .38) * q, (1.16 - i * .38) * q)], th if i % 2 == 0 else thd, seg=18, n=1, smooth=False) for i in range(3)]; loft('tip', [(x, y, 2.3 * q, .4 * q, .4 * q), (x, y, 2.75 * q, .04, .04)], thd, seg=10, n=1, smooth=False); loft('door', [(x - .2 * q, y - 1.17 * q, 0, .30 * q, .08), (x - .2 * q, y - 1.15 * q, .75 * q, .30 * q, .08), (x - .2 * q, y - 1.13 * q, .95 * q, .1 * q, .06)], dk if r.random() < .6 else lit, seg=10, n=1, side=(1, 0, 0)); tube('band', [V((x + 1.2 * q * math.cos(a), y + 1.2 * q * math.sin(a), .9 * q)) for a in [i * tau / 16 for i in range(17)]], .06, mudd, None, 5, 1)
            [hut(*q) for q in ((-13, 27, 1.3), (-9.6, 25.5, 1.1), (-7.2, 29, 1.3), (-16.5, 30, 1.4), (-4.5, 33, 1.2), (-11.5, 32, 1.4), (.5, 40, 1.5), (4.5, 42, 1.4), (17, 44, 1.6), (21, 42, 1.5))]
            for i in range(2):      # clay granaries with timber spikes
                x, y = ((-14.9, 25), (-1.9, 35))[i]; loft('gran', [(x, y, 0, .9, .9), (x, y, 1.6, 1.0, 1.0), (x, y, 3.0, .6, .6), (x, y, 3.7, .15, .15)], mud, seg=14, n=3); [tube('spike', [V((x + .8 * math.cos(a), y + .8 * math.sin(a), z)), V((x + 1.45 * math.cos(a), y + 1.45 * math.sin(a), z))], .05, dk, None, 5, 1) for z in (1.2, 2.2) for a in [j * tau / 7 for j in range(7)]]
            def baobab(x, y, q, sd):
                rr = random.Random(sd); loft('trunk', [(x, y, 0, 1.25 * q, 1.25 * q), (x, y, .7 * q, .95 * q, .95 * q), (x, y, 2.6 * q, .85 * q, .85 * q), (x, y, 3.5 * q, .62 * q, .62 * q), (x, y, 3.9 * q, .3 * q, .3 * q)], bark, seg=11, n=2, smooth=False)
                for i in range(11):
                    a = i * tau / 11 + rr.uniform(-.2, .2); d = V((math.cos(a), math.sin(a), 0)); p = V((x, y, rr.uniform(3.0, 3.7) * q)) + d * .4 * q; m = p + d * rr.uniform(.8, 1.4) * q + Z * rr.uniform(.3, .8) * q; t = m + d * rr.uniform(.4, .9) * q + Z * rr.uniform(.3, .9) * q; tube('br', [p, m, t], .20 * q, bark, None, 7, 3, .04 * q)
                    for j in range(4): c = m.lerp(t, rr.random()) + V((rr.uniform(-.4, .4), rr.uniform(-.4, .4), rr.uniform(.0, .3))) * q; w_ = rr.uniform(.28, .5) * q; loft('lf', [tuple(c + Z * -.3 * w_) + (w_ * .7, w_ * .7), tuple(c) + (w_, w_), tuple(c + Z * .5 * w_) + (w_ * .5, w_ * .5)], leaf, seg=7, n=1, smooth=False)
            baobab(-6.2, 23.4, 1.15, 1); baobab(9, 38, 1.7, 3); baobab(-20, 34, 1.5, 4); baobab(12.5, 60, 1.9, 5)
            for m, cnt, ofs in ((th, 700, 0), (thd, 500, 9)):      # dry grass, one mesh
                vs, fs = [], []; rr = random.Random(ofs)
                for i in range(cnt):
                    y = rr.uniform(4.2, 36); x = rr.uniform(-.75, .75) * (5 + y)
                    if edge(x) - .2 < y < far(x) + .2: continue
                    z = h(x, y) if y < edge(x) else 0; hh = rr.uniform(.10, .30); q = .012 + y * .0012; n = len(vs); vs += [(x - q, y, z), (x + q, y, z), (x + rr.uniform(-.09, .09), y, z + hh)]; fs.append((n, n + 1, n + 2))
                mesh('grass', vs, fs, m, False)
            for i in range(30): x = r.uniform(-7, 6); y = r.uniform(5, 11); q = r.uniform(.05, .17); rocky(lambda u, v: (x + q * math.cos(u * tau) * math.sin(v * 1.6), y + q * math.sin(u * tau) * math.sin(v * 1.6), q * .8 * math.cos(v * 1.6)), 8, 5, rock, q * .5, 3, i)
        elif part in ('sumaworo', 'horse'):
            stage(k, sm, .4, 1); lights(); point((1.0, 7.6, 2.9), 120, '#ffc890', .3); e = group((3.0, 10.4, 0), 32, 1.10); hs, rr = group(parent=e), group(parent=e); mount(f, hs, rr, A); tilt(e, 13 * A.wind - 4 * A.go + 6 * A.hurt, .75, .10 * A.hurt); catcher('#8c5038'); cutout(hs if part == 'sumaworo' else rr)
        elif part == 'ash':
            stage(k, sm, .3, .9); lights(); e = group((1.30, 8.75, 0), 6, .84); ashes(f, e, A); point((1.2, 8.1, .7), 25 + 50 * A.go, '#ff8030', .2); catcher('#8c5038')
        else:
            stage(k, sm, .05, .7); lights(); point((-3, 7, 2.2), 70, '#ffc890', .3); ranks(LOOKS, [((i + j) % 2, -1.95 + i * .60 + j * .30, 9.9 + j * .8) for j in (1, 0) for i in range(4)], f, N, A, 26, .76); catcher('#8c5038')
        shoot(f'{out}/{part}_{f}.png')
