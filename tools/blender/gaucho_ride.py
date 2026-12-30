# Last Gaucho Ride: a gaucho ropes a runaway steer at sunset while the railroad comes in behind. Made like the boss fights: big things on their own layers,
# seen from low down. Then tools/pixel/gaucho_ride_px.py paints it.   CHUNK=1 blender -b --factory-startup -P gaucho_ride.py -- OUT layer,layer|all scale samples
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bastille_kit')); from kit import *; from props import *; import horse as hs, train as tr
tau = math.tau; a = sys.argv[sys.argv.index('--') + 1:]; OUT, WHAT, K, SM = a[0], a[1].split(','), int(a[2]), int(a[3]); r = random.Random(4)
reset(480 * K, 270 * K, SM); camera((0, 0, 1.2), (0, 10, 1.2), 35, (0, 34 / 480))
world('#6c78a4', .8); sun((.72, .50, -.40), 4.2, '#ffc48c', .03); sun((-.5, .6, -.4), 1.0, '#7c8cc8', .2); area('fill', (-3, 1, 3.4), (1, 9, 1.4), 4, 230, '#ccd4e8'); area('rim', (-8, 18, 6), (2, 9, 1.6), 3, 1400, '#ffb478')
L = {n: group() for n in ('land', 'rail', 'herd', 'steer', 'rider', 'rope')}; WHAT = list(L) if WHAT == ['all'] else WHAT
T = lambda n, p, q, m, e, seg=6, k=3: tube(n, [V(x) for x in p], q, m, e, seg, k)
# ---------- the plain: open grass as far as you can see, and the track the herd has worn
def land(e):
    dirt = mat('dirt', '#a87c54', 1); G = [mat('g%d' % i, c, 1) for i, c in enumerate(('#8c8448', '#7c7844', '#a09450'))]; T2 = [mat('t%d' % i, c, 1) for i, c in enumerate(('#a89c50', '#c4ac5c', '#6c7040'))]
    box('gr', (0, 100, -.1), (300, 200, .2), G[0], e)
    for i in range(46): y = 5 + 60 * r.random() ** 1.5; w = r.uniform(.25, .6) * (1 + y * .11); x = r.uniform(-.6, .6) * y; mesh('pat', [(x + math.cos(t) * w * r.uniform(5, 6), y + math.sin(t) * w, .004 + i * .0002) for t in [tau * k / 11 for k in range(11)]], [tuple(range(11))], G[1 + i % 2], False, e)
    n = 60; U = [(-14 + 32 * i / n) for i in range(n + 1)]; lo = [(x, 5.7 + .15 * math.sin(x * 1.3) + r.uniform(-.1, .1), .02) for x in U]; hi = [(x, 11.6 + .3 * math.sin(x * .9 + 2) + r.uniform(-.14, .14), .02) for x in U]; mesh('way', lo + hi, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], dirt, False, e)
    dk = mat('dirt2', '#8c6448', 1)
    for i in range(60): x, y = r.uniform(-7, 9), r.uniform(6.0, 11.2); w = r.uniform(.10, .3); mesh('rut', [(x - w * 2.4, y, .03), (x, y - w * .35, .03), (x + w * 2.6, y, .03), (x, y + w * .35, .03)], [(0, 1, 2, 3)], dk, False, e)
    def tufts(n, y0, y1, h, seed):
        q = random.Random(seed)
        for k in range(n):
            y = y0 + (y1 - y0) * q.random(); x = q.uniform(-.6, .6) * y
            if 5.55 < y < 11.8: continue
            vs = []; fs = []
            for j in range(9): bx = x + q.uniform(-.24, .24) * h * 2; H = h * q.uniform(.6, 1.15); w = .045 * h * 2; o = len(vs); ln = (bx - x) * 1.1 - .12 * h; vs += [(bx - w, y, 0), (bx + w, y, 0), (bx + ln, y - .02, H)]; fs.append((o, o + 1, o + 2))
            mesh('tuft', vs, fs, T2[q.choice((0, 0, 1, 2))], False, e)
    tufts(80, 4.3, 5.5, .26, 5); tufts(130, 11.9, 20, .38, 6); tufts(120, 20, 42, .5, 7)
    WA, RO, D2, LI = mat('ra', '#c08c70', 1), mat('rr', '#6c5068', 1), mat('rd', '#58405c', 1), mat('rl', '#ffd078', 1, emit=1); TR = mat('tr', '#54604c', 1)
    gable(-22, 60, 8, 7, 5, 3.4, WA, RO, D2, LI, e, 3); gable(-29, 62, -4, 5, 4, 2.8, WA, RO, D2, LI, e, 5)
    for x, y, q in ((-15.5, 62, 2.3), (-13, 64, 1.8), (-34, 63, 2.6), (7, 78, 2.2), (10, 79, 1.7)): crag((x, y, q * 1.1), q, TR, e, int(x), (1.2, 1, .85), 14, 'tree')
# ---------- the railroad and its telegraph line
def rail(e):
    BK, RL, TI, PO, WI = mat('bk', '#847848', 1), mat('rl2', '#b0b0c0', .4, .3), mat('ti2', '#5c4438', 1), mat('po', '#5c4038', 1), mat('wi', '#4c3c4c', 1); Y = 34
    box('bank', (0, Y, .85), (120, 3.4, 1.7), BK, e); [box('tie', (-30 + i * 1.0, Y - 1.1, 1.73), (.42, .9, .12), TI, e) for i in range(62)]; box('rail', (0, Y - .8, 1.84), (120, .12, .14), RL, e)
    q = random.Random(9); BG = [mat('bg%d' % i, c, 1) for i, c in enumerate(('#a89850', '#646c40'))]
    for i in range(130): x = q.uniform(-24, 24); z = q.uniform(0, 1.35); mesh('tuft', [(x - .35, Y - 1.75, z), (x + .35, Y - 1.75, z), (x + q.uniform(-.3, .1), Y - 1.78, z + q.uniform(.3, .6))], [(0, 1, 2)], BG[i % 2], False, e)
    g0 = group((0, 0, 1.3), 0, 1, e); t = group((1.7, Y, .5), 0, 1, g0); t.scale = (-1.7, 1.7, 1.7); tr.train(0, t, act(0))
    CR, CR2, DK, TM = mat('car', '#a04c40', .8), mat('car2', '#7c3c3c', .8), mat('card', '#3c2c3c', 1), mat('cart', '#d8b080', .8)
    for i in range(4):      # cattle cars and carriages behind it
        x = -6.6 - i * 5.0; box('crb', (x, Y, 2.5), (4.5, 1.9, 2.1), CR if i % 2 == 0 else CR2, g0, bevel=.05); box('crr', (x, Y, 3.66), (4.8, 2.2, .24), TM, g0); box('crf', (x, Y, 1.34), (4.6, 1.9, .22), DK, g0)
        [box('win', (x - 1.6 + k * 1.07, Y - .97, 2.75), (.62, .08, .8), mat('lit', '#ffd078', 1, emit=1.1) if i < 9 else DK, g0) for k in range(4)]
        for q in (-1.4, 1.4): loft('whl', [(x + q, Y - 1.05, .98, .44, .44), (x + q, Y - .85, .98, .44, .44)], DK, seg=12, n=1, side=(1, 0, 0), parent=g0, smooth=False)
        box('cpl', (x + 2.5, Y, 1.4), (.6, .2, .16), DK, g0)
    P = [-22.5 + i * 10.2 for i in range(7)]
    for x in P: box('pole', (x, Y - 3.0, 3.4), (.2, .2, 6.8), PO, e); [box('arm', (x, Y - 3.05, z), (1.1, .12, .13), PO, e) for z in (6.4, 5.8)]
# ---------- cattle: heavy, flat-backed, long-horned, running flat out
def cow(t, e, hide, spot, horn=1.0, head=0, seed=0):
    dk = mat('chf', '#3c2830', .7); pale = mat(spot[0], spot[1], .9); hn = mat('horn', '#f0e0b8', .5); w = tau * t; bob = .06 * math.sin(w); B = []; R = lambda x, z, h, q, y=0: (x, y, z + bob + x * .07 * math.sin(w + 1), h, q)
    B.append(loft('b', [R(-.80, 1.12, .18, .15), R(-.66, 1.14, .36, .24), (R(-.40, 1.16, .43, .31)), R(0, 1.10, .41, .36), R(.36, 1.12, .40, .35), R(.70, 1.18, .36, .31), R(.92, 1.20, .24, .22), R(.98, 1.20, .10, .1)], seg=12, n=3, pw=2.8))
    B.append(loft('n', [R(-.55, 1.30, .30, .22), R(-.85, 1.34 + head * .4, .25, .17), R(-1.08, 1.38 + head, .20, .14)], seg=10, n=2)); B.append(loft('dw', [R(-.60, .90, .18, .06), R(-.86, 1.04, .16, .05), R(-1.02, 1.16 + head, .08, .04)], seg=8, n=2)); B.append(loft('hump', [R(-.62, 1.52, .06, .08), R(-.42, 1.56, .12, .13), R(-.16, 1.48, .06, .08)], seg=8, n=2))
    for s, ph, f in ((-1, .42, 1), (1, .54, 1), (-1, 0, 0), (1, .12, 0)):
        fx, fz = hs.step(t + ph, .60 if f else .52, .46 if f else .60, .42 if f else .34); y = s * .22; x0 = -.52 if f else .70; sh = V(R(x0, .98, 0, 0)[:3]); sh.y = y; k, ft = hs.bend(sh, V((x0 + fx, y, .13 + fz)), .46, .44, -1 if f else 1)
        if f and k.x > (sh.x + ft.x) / 2: k, ft = hs.bend(sh, V((x0 + fx, y, .13 + fz)), .46, .44, 1)
        if not f and k.x < (sh.x + ft.x) / 2: k, ft = hs.bend(sh, V((x0 + fx, y, .13 + fz)), .46, .44, -1)
        B.append(loft('l', [tuple(sh + V((0, 0, .14))) + (.21, .10), tuple(sh.lerp(k, .5)) + (.15, .09), tuple(k) + (.085, .07), tuple(k.lerp(ft, .5)) + (.06, .052), tuple(ft) + (.066, .056)], seg=8, n=2)); loft('hoof', [tuple(ft + V((0, 0, .03))) + (.07, .062), tuple(ft + V((-.03, 0, -.12))) + (.092, .078)], dk, seg=8, n=1, parent=e, smooth=False)
    sk = weld(B, 'skin', hide, .035, 1, e); bpy.context.view_layer.update(); me = sk.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); vs = [v.co.copy() for v in me.vertices]; F = [[], []]
    for f in me.polygons: c = f.center; F[int(noise.noise(V((c.x * 1.5 + seed * 7.3, c.y * .9 + (3 if c.y > 0 else 0), c.z * 1.7))) + (.16 if c.z < .95 and abs(c.x) < .5 else 0) > .13)].append(tuple(f.vertices))
    bpy.data.objects.remove(sk)
    for k, m, nm in ((0, hide, 'skin'), (1, pale, 'patch')):
        used = sorted({i for f in F[k] for i in f}); ix = {v: i for i, v in enumerate(used)}
        if used: mesh(nm, [vs[i] for i in used], [tuple(ix[i] for i in f) for f in F[k]], m, False, e)
    c = V(R(-1.06, 1.46 + head, 0, 0)[:3]); d = V((-.80, 0, -.60)).normalized(); up = V((-.60, 0, .80)); H = lambda f, s, u: c + (d * f + V((0, s, 0)) + up * u) * 1.15
    loft('hd', [tuple(H(-.08, 0, 0)) + (.13, .13), tuple(H(.06, 0, 0)) + (.17, .165), tuple(H(.24, 0, -.01)) + (.14, .12), tuple(H(.42, 0, -.02)) + (.105, .10)], hide, seg=8, n=1, pw=2.8, parent=e, smooth=False); loft('blaze', [tuple(H(.02, 0, .13)) + (.05, .07), tuple(H(.24, 0, .10)) + (.05, .055), tuple(H(.42, 0, .06)) + (.05, .06)], pale, seg=6, n=1, parent=e, smooth=False)
    loft('muz', [tuple(H(.41, 0, -.02)) + (.11, .11), tuple(H(.53, 0, -.03)) + (.10, .11), tuple(H(.57, 0, -.03)) + (.06, .07)], mat('muz', '#c89080', .8), seg=8, n=1, parent=e, smooth=False)
    for s in (-1, 1):
        loft('eye', [tuple(H(.09, s * .165, .055)) + (.045, .03), tuple(H(.19, s * .150, .055)) + (.045, .03)], dk, seg=6, n=1, parent=e); loft('ear', [tuple(H(-.02, s * .13, .02)) + (.05, .03), tuple(H(-.12, s * .24, -.02)) + (.07, .035), tuple(H(-.24, s * .34, -.08)) + (.01, .01)], hide, seg=6, n=1, parent=e, smooth=False)
        loft('horn', [tuple(H(-.04, s * .10, .13)) + (.055, .055), tuple(H(-.05, s * (.10 + .24 * horn), .19)) + (.05, .05), tuple(H(.02, s * (.10 + .40 * horn), .34)) + (.036, .036), tuple(H(.04, s * (.10 + .38 * horn), .56)) + (.008, .008)], hn, seg=8, n=3, parent=e)
    q = V(R(.96, 1.42, 0, 0)[:3]); T('tail', [q, q + V((.16, .02, .22)), q + V((.30, .04, .46)), q + V((.52, .05, .50))], .036, hide, e, 6, 3); loft('tip', [tuple(q + V((.48, .05, .50))) + (.03, .03), tuple(q + V((.68, .05, .44))) + (.08, .065), tuple(q + V((.88, .05, .28))) + (.012, .012)], dk, seg=6, n=1, parent=e)
HD = {'red': ('#8a4c36', 'pa', '#c8b098'), 'dun': ('#c88c50', 'pb', '#c8b098'), 'dark': ('#5c3c40', 'pc', '#d8b898')}; HM = {k: mat('h_' + k, v[0], .9) for k, v in HD.items()}
def beast(e, x, y, yaw, t, kind, sc=1, **k): q = group((x, y, 0), yaw, sc, e); cow(t, q, HM[kind], (HD[kind][1], HD[kind][2]), **k); return q
def herd(e):
    P = [beast(e, 5.6, 12.6, 166, .10, 'red', seed=1), beast(e, 7.4, 13.2, 168, .45, 'dark', head=-.1, seed=2), beast(e, -1.6, 13.4, 165, .75, 'dun', seed=3)]
    for i, x, y in ((2, 6.6, 15.0), (0, 9.4, 16.2), (1, 4.4, 16.4), (0, -4.2, 14.6), (1, -6.6, 15.2), (2, 8.2, 18.4), (0, 6.0, 19), (2, -8.4, 17), (1, -4.8, 18), (0, -1.4, 18.6), (1, 11, 18.4)): copy(P[i], (x, y, 0), 164 + r.uniform(-5, 5), r.uniform(.94, 1.05)).parent = e
# ---------- the gaucho on his galloping horse, arm up, rope away
SX, SY, SW = 2.65, 9.5, 149
RX, RY, RW = -1.85, 6.9, 157
def man(e, t, pose='still', walk=False, u=None):      # pose: still | swing | throw | rein | hat
    h = hs.horse(t, mat('coat', '#9c6440', .6), mat('dkh', '#2c1c28', .6), mat('mane', '#4c2c2c', .8), e, eyes=mat('heye', '#20141c', .6), walk=walk); P, HH = h['P'], h['H']; Q = lambda x, y, z: V((P(x, z)[0], y, P(x, z)[1]))
    LE, LE2, PC, PC2, PC3, TR, HA, HB, SK, HR, SF, SI = mat('lea', '#7c4830', .7), mat('lea2', '#4c2c2c', .7), mat('pon', '#b83c38', .9), mat('pon2', '#f0d8a8', .9), mat('pon3', '#3c4c7c', .9), mat('trs', '#e8dcc8', .9), mat('hat', '#8c6450', .9), mat('hatb', '#f0c050', .8), mat('skin', '#e0a074', .8), mat('hair', '#2c1c24', .9), mat('scarf', '#f0c860', .9), mat('sil', '#d8dce8', .4, .3)
    JN, TR2 = mat('jns', '#54587c', .9), mat('flc', '#c4aa8c', 1)
    for u, k, w in ((.40, .080, .070), (.14, .15, .098)): c = V(HH(u, 0)); v = (V(HH(u, .1)) - c).normalized(); T('strap', [c + v * math.cos(q) * k + V((0, 1, 0)) * math.sin(q) * w for q in [i * tau / 10 for i in range(11)]], .016, SI, e, 5, 1)
    for s in (-1, 1): a, b = V(HH(.40, 0)), Q(-.36, -.10, 1.80); a.y = s * .07; T('rein', [a, Q(-.75, s * .19, 1.50), b], .014, LE2, e, 5, 3)
    loft('breast', [tuple(Q(-.22, -.27, 1.34)) + (.03, .03), tuple(Q(-.55, -.24, 1.20)) + (.03, .03), tuple(Q(-.78, 0, 1.14)) + (.03, .03), tuple(Q(-.55, .24, 1.20)) + (.03, .03), tuple(Q(-.22, .27, 1.34)) + (.03, .03)], LE2, seg=5, n=2, side=(0, 0, 1), parent=e)
    def pad(z0, x0, x1, drop, m, nm):      # sheepskin and blanket folded over the back, straight hems
        sec = [(-.33, 1.52 - drop), (-.31, 1.44), (-.20, 1.56), (0, 1.60), (.20, 1.56), (.31, 1.44), (.33, 1.52 - drop)]; vs = [Q(x, y * (1 + z0), z + z0 * (.6 if abs(y) < .3 else 0)) for x in (x0, x1) for y, z in sec]; mesh(nm, vs, [(i, i + 1, i + 8, i + 7) for i in range(6)], m, False, e).modifiers.new('t', 'SOLIDIFY').thickness = .03
    pad(0, -.32, .42, .62, PC3, 'blk'); pad(.04, -.32, -.24, .62, PC2, 'stri'); pad(.04, .34, .42, .62, PC2, 'stri'); pad(.07, -.20, .22, .26, TR2, 'fleece')
    hip = Q(.06, 0, 1.76); chest = hip + V((-.20, 0, .46)); neck = chest + V((-.08, 0, .20)); up = (chest - hip).normalized()
    for s in (-1, 1):      # wide pale trousers tucked into boots
        k = Q(-.36, s * .40, 1.42); an = Q(-.12, s * .42, 1.00); toe = Q(-.36, s * .45, .95)
        loft('leg', [tuple(hip + V((0, s * .12, 0))) + (.15, .13), tuple((hip + V((0, s * .14, 0))).lerp(k, .6)) + (.16, .13), tuple(k) + (.12, .11), tuple(k.lerp(an, .25)) + (.13, .12)], JN, seg=8, n=1, parent=e, smooth=False); loft('boot', [tuple(k.lerp(an, .18)) + (.10, .095), tuple(k.lerp(an, .9)) + (.066, .064), tuple(an + V((0, 0, -.06))) + (.07, .064)], LE2, seg=8, n=1, parent=e, smooth=False); loft('foot', [tuple(an + V((.05, 0, -.03))) + (.06, .055), tuple(toe) + (.035, .04)], LE2, seg=6, n=1, parent=e, smooth=False)
        T('stir', [an + V((-.12, 0, .22)), an + V((-.18, 0, -.10)), an + V((-.02, 0, -.12)), an + V((-.12, 0, .22))], .018, SI, e, 5, 1)
    loft('body', [tuple(hip) + (.17, .20), tuple(hip.lerp(chest, .5)) + (.17, .20), tuple(chest) + (.19, .25), tuple(chest + up * .14) + (.12, .18), tuple(neck) + (.07, .07)], TR, seg=8, n=1, side=(0, 1, 0), parent=e, smooth=False); loft('sash', [tuple(hip + up * .02) + (.20, .225), tuple(hip + up * .13) + (.195, .22)], SF, seg=8, n=1, side=(0, 1, 0), parent=e, smooth=False)
    # the poncho: a square of cloth with the head through the middle, streaming back
    def pon(u0, u1, m, nm, g=0):
        n = 14; vs = []
        for u in (u0, u1):
            for i in range(n + 1):
                q = tau * i / n; f, s = -math.cos(q), math.sin(q); back = max(0, -math.cos(q)); sq = 1 / max(abs(f), abs(s)) ** .55
                vs.append(neck + V((f * (.10 + .24 * u) * sq + back * 1.0 * u ** 1.15 + .10 * u * (1 - back), s * (.10 + .30 * u) * sq, .04 - .66 * u * (1 - .62 * back) + (.09 * math.sin(i * 2.2 + u * 5 + t * tau)) * u)) + V((f, s, .4)) * g)
        mesh(nm, vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False, e).modifiers.new('t', 'SOLIDIFY').thickness = .025
    for u0, u1, m, nm in ((0, .30, PC, 'pon'), (.30, .62, PC, 'pona'), (.62, .72, PC2, 'strp'), (.72, .82, PC3, 'strb'), (.82, .90, PC2, 'strp'), (.90, 1.04, PC, 'ponb')): pon(u0, u1, m, nm)
    # arms: one on the reins, the other thrown up and forward
    def arm(a, b, c): loft('arm', [tuple(a) + (.095, .09), tuple(b) + (.075, .07), tuple(c) + (.055, .055)], TR, seg=7, n=1, parent=e, smooth=False); d = (c - b).normalized(); loft('fist', [tuple(c) + (.055, .055), tuple(c + d * .07) + (.07, .06), tuple(c + d * .13) + (.04, .04)], SK, seg=6, n=1, parent=e, smooth=False); return c + d * .07
    arm(chest + V((0, -.22, .06)), chest + V((-.12, -.32, -.22)), Q(-.34, -.10, 1.80)); w_ = tau * (t if u is None else u); A0 = chest + V((.02, .24, .10))
    hand = arm(A0, *{'still': (chest + V((.20, .46, .34)), chest + V((.10, .44, .80))), 'swing': (chest + V((.18, .46, .34)), chest + V((.08 - .14 * math.cos(w_), .42 + .10 * math.sin(w_), .66))), 'throw': (chest + V((-.20, .44, .22)), chest + V((-.60, .40, .40))),
        'rein': (chest + V((-.10, .36, -.20)), Q(-.38, .12, 1.82)), 'hat': (chest + V((.02, .50, .36)), chest + V((-.06 + .08 * math.sin(w_), .52, .66)))}[pose])
    if pose == 'swing':      # the loop turning over his head
        RP = mat('rope', '#f0d8a0', .9); c = hand + V((-.10, 0, .08)); q = lambda a: c + V((math.cos(a) * .78, math.sin(a) * .55, math.sin(a + 1) * .07)); a0 = -w_; T('lasso', [hand, hand.lerp(q(a0), .5) + V((0, 0, .05)), q(a0)], .017, RP, e, 5, 3); T('lasso', [q(a0 + tau * i / 18) for i in range(19)], .017, RP, e, 5, 1)
    # head: turned a little to us, big hat with the brim blown up in front
    c = neck + V((-.06, 0, .24)); f = V((-.86, .50, -.06)).normalized(); s_ = V((0, 0, 1)).cross(f).normalized(); u_ = f.cross(s_); u_ = -u_ if u_.z < 0 else u_; at = lambda a, b, d: c + (f * a + s_ * b + u_ * d) * 1.2
    loft('skull', [tuple(at(.03, 0, -.17)) + (.07, .065), tuple(at(.01, 0, -.10)) + (.12, .10), tuple(at(0, 0, .02)) + (.135, .11), tuple(at(0, 0, .12)) + (.12, .10)], SK, seg=8, n=1, side=tuple(s_), parent=e, smooth=False); loft('hairb', [tuple(at(-.05, 0, -.13)) + (.09, .10), tuple(at(-.05, 0, .10)) + (.115, .115)], HR, seg=8, n=1, side=tuple(s_), parent=e, smooth=False)
    loft('nose', [tuple(at(.13, 0, .02)) + (.02, .02), tuple(at(.165, 0, -.04)) + (.03, .03)], SK, seg=6, n=1, side=tuple(s_), parent=e); loft('moust', [tuple(at(.135, -.075, -.095)) + (.018, .02), tuple(at(.15, 0, -.072)) + (.03, .03), tuple(at(.135, .075, -.095)) + (.018, .02)], HR, seg=6, n=1, side=tuple(f), parent=e)
    for s in (-1, 1): loft('eye', [tuple(at(.118, s * .035, .025)) + (.022, .02), tuple(at(.108, s * .072, .025)) + (.022, .02)], HR, seg=5, n=1, side=tuple(f), parent=e)
    if pose == 'hat': loft('hairb', [tuple(at(-.03, 0, .06)) + (.145, .125), tuple(at(-.02, 0, .13)) + (.140, .120), tuple(at(-.02, 0, .19)) + (.09, .08)], HR, seg=8, n=1, side=tuple(s_), parent=e, smooth=False)
    if pose == 'hat': c = hand + V((-.02, .02, .06))      # he lifts it to the train
    n = 14; rim = lambda q, k: at(math.cos(q) * .33 * k, math.sin(q) * .29 * k, .085 + .10 * k * max(0, math.cos(q)) - .03 * abs(math.sin(q)) * k); mesh('hat', [rim(tau * i / n, k) for k in (.42, 1) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], HA, False, e).modifiers.new('t', 'SOLIDIFY').thickness = .035
    loft('hatc', [tuple(at(0, 0, .08)) + (.155, .14), tuple(at(-.01, 0, .24)) + (.13, .12), tuple(at(-.01, 0, .27)) + (.08, .08)], HA, seg=9, n=1, side=tuple(s_), parent=e, smooth=False); loft('hatb', [tuple(at(0, 0, .10)) + (.165, .15), tuple(at(0, 0, .155)) + (.160, .145)], HB, seg=9, n=1, side=tuple(s_), parent=e, smooth=False)
    loft('scarf', [tuple(neck + V((0, 0, -.03))) + (.13, .13), tuple(neck + V((0, 0, .06))) + (.10, .10)], SF, seg=8, n=1, side=(0, 1, 0), parent=e, smooth=False); mesh('scarf', [neck + V(p) for p in ((.08, .05, .04), (.08, -.05, .02), (.42, .10, .12), (.52, .02, -.02), (.36, -.04, -.04))], [(0, 1, 4, 3, 2)], SF, False, e).modifiers.new('t', 'SOLIDIFY').thickness = .02
    return hand
gR = group((RX, RY, 0), RW, 1.0, L['rider']); HAND = None
if 'rider' in WHAT or 'rope' in WHAT: h_ = man(gR, .30); bpy.context.view_layer.update(); HAND = gR.matrix_world @ h_
def rope(e):
    R = mat('rope', '#f0d8a0', .9); c = V((SX + .10, SY - .75, 2.62)); q = lambda t: c + V((math.cos(t) * .62, math.sin(t) * .45, math.sin(t) * -.10 + .12 * math.cos(t))); st = q(math.pi)
    T('lasso', [q(math.pi + tau * i / 20) for i in range(21)], .016, R, e, 5, 1); T('lasso', [HAND, HAND.lerp(st, .3) + V((0, 0, .42)), HAND.lerp(st, .65) + V((0, 0, .34)), st], .016, R, e, 5, 6); T('lasso', [HAND, HAND + V((-.22, 0, -.30)), HAND + V((-.36, 0, -.75)), HAND + V((-.10, 0, -1.10))], .016, R, e, 5, 5)
for n in WHAT: dict(land=land, rail=rail, herd=herd, rope=rope, steer=lambda e: beast(e, SX, SY, SW, .62, 'red', 1.08, horn=1.15, head=.05, seed=5), rider=lambda e: None)[n](L[n])
bpy.context.view_layer.update(); print('objects', len(bpy.data.objects), flush=True)
for n in WHAT:
    for m, g in L.items():
        for o in kids(g): o.visible_camera = m == n      # the others still throw their shadows
    shoot(f'{OUT}/{n}_0.png')
