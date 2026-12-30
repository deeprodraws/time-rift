# Small people with real joints for the pixel art way. Run with exec after the kit (needs loft, tube, mesh, V, np, math, town).
# You say where the hips, feet and hands are and how far the back bends; knees and elbows work themselves out, so nobody tips over like a plank.
#   f = Folk('peasant', top=.., legs=.., skin=.., hat='straw', hatm=.., sc=1.0);  f.frame(x, y, z, yaw, lean=25, hands=((x, y, z), (x, y, z)), feet=(.., ..), prop=lambda J: [objects])
# Everything is in metres in the person's own space: x forward, y to their left, z up. Left hand and left foot come first.
def nrm(a): return a.normalized() if a.length > 1e-6 else V((0, 0, 1))
def joint(a, b, l1, l2, pole):      # the bend between a and b; b comes closer if the limb cannot reach it
    d = b - a; L = min(d.length, (l1 + l2) * .995); u = nrm(d); b = a + u * L; q = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - q * q)); p = nrm(pole - u * pole.dot(u)); return a + u * q + p * h, b
def ring(rows, m, seg=8, side=(0, 1, 0), pw=2.0, pleat=0):      # a hard-sided loft; pleat folds the cloth, more towards the last row
    o = loft('p', [tuple(p) + (a, b) for p, a, b in rows], m, seg=seg, n=1, side=side, pw=pw, smooth=False)
    if pleat:
        for i, (p, a, b) in enumerate(rows):
            for k in range(1, seg, 2): v = o.data.vertices[i * seg + k]; v.co = V(p) + (v.co - V(p)) * (1 - pleat * i / (len(rows) - 1))
    return o
class Folk:
    def __init__(s, kind, top, legs, skin, hat=None, hatm=None, hair=None, trim=None, extra=None, beard=False, sc=1.0): s.kind, s.top, s.legs, s.skin, s.hat, s.hatm, s.hair, s.trim, s.extra, s.beard, s.sc, s.o = kind, top, legs, skin, hat, hatm, hair or mat('fhair', '#4c3428', .9), trim or CREAM, extra or CREAM, beard, sc, None
    def build(s, hip=(0, 0, .90), lean=4, side=0, twist=0, nod=0, look=0, feet=((.02, .12, 0), (-.02, -.12, 0)), hands=((.10, .30, .84), (.10, -.30, .84)), prop=None, sit=False):
        up = V((0, 0, 1)); P = V(hip); a, b, tw = math.radians(lean), math.radians(side), math.radians(twist); d = nrm(V((math.sin(a), math.sin(b), math.cos(a)))); l = V((-math.sin(tw), math.cos(tw), 0)); l = nrm(l - d * l.dot(d)); f = l.cross(d); d0 = nrm(up + d * .8); K = s.kind; o = []
        W = P + d0 * .13; Cc = W + d * .22; N = W + d * .40; T = lambda x, y, z: W + f * x + l * y + d * z; J = dict(P=P, W=W, N=N, T=T, d=d, f=f, l=l); F = [V(q) + V((0, 0, .09)) for q in feet]; hands = [V(h) for h in hands]
        # ---- legs
        kn = []
        for q, ft in zip((1, -1), F):
            h = P + V((0, .095 * q, -.03)); k, e = joint(h, ft, .42, .42, V((1, .18 * q, .3 if sit else 0))); kn.append(k)
            if K in ('woman', 'lady'): pass
            elif K == 'samurai': o.append(ring([(h, .13, .11), (k, .15, .13), (e.lerp(k, .16), .19, .17)], s.legs, 8, pleat=.22))
            else:
                r = .105 if K == 'peasant' else .092; o.append(ring([(h, r, r), (h.lerp(k, .55), r * 1.02, r), (k, r * .86, r * .84), (k.lerp(e, .35), r * .82, r * .8), (k.lerp(e, .55), .06, .06)], s.legs, 7)); o.append(ring([(k.lerp(e, .42), .075, .072), (k.lerp(e, .55), .072, .07), (e, .055, .055)], s.skin if K in ('boatman', 'flapper') else s.extra, 7))
            o.append(ring([(e + V((-.09, 0, -.05)), .045, .05), (e + V((.02, 0, -.035)), .06, .058), (e + V((.13, 0, -.055)), .038, .055), (e + V((.19, 0, -.065)), .02, .035)], BLK if K != 'peasant' else s.hair, 7))
        mid = (F[0] + F[1]) * .5; sp = max(abs(F[0].x - F[1].x), abs(F[0].y - F[1].y) * .6) / 2
        # ---- what hangs from the waist
        if K in ('woman', 'lady'):
            H = V((mid.x * .8 + P.x * .2, mid.y, .10)); m1 = P.lerp(H, .5); rows = [(W + d0 * .02, .125, .150), (P.lerp(W, .45) + V((.01, 0, .01)), .150, .180), (P + V((.03, 0, -.03)), .170, .198), (P.lerp(H, .22), .195, .212), (m1, .215 + sp * .4, .235), (P.lerp(H, .86), .265 + sp * .8, .285), (H, .285 + sp, .305)]; o.append(ring(rows, s.legs, 14, pleat=.16)); o.append(ring([(P.lerp(H, .84), .272 + sp * .8, .292), (P.lerp(H, .91), .284 + sp * .9, .303)], s.trim, 14))
            if K == 'woman': o.append(mesh('ap', [tuple(p) for p in (W + f * .135 + l * .08, W + f * .135 - l * .08, P + V((.215, -.12, -.05)), P + V((.215, .12, -.05)), m1 + V((.245 + sp * .4, -.15, -.12)), m1 + V((.245 + sp * .4, .15, -.12)))], [(0, 1, 2, 3), (3, 2, 4, 5)], s.extra, False))
        elif not sit:
            L_ = {'peasant': .36, 'soldier': .62, 'coat': .66, 'boatman': .26, 'samurai': .16, 'flapper': .44}[K]; dn = nrm(V(((mid.x - P.x) * .5 - math.sin(a) * .12 + (.40 if K == 'flapper' else 0), 0, -1))); r = {'soldier': 1.05, 'coat': 1.2, 'flapper': 1.45}.get(K, 1); o.append(ring([(W + d0 * .01, .128, .165), (P + V((-.01, 0, 0)), .165, .190), (P + dn * L_ * .55, .175 * r + sp * .25, .205 * r), (P + dn * L_, .195 * r + sp * .5, .225 * r)], s.top, 12, pleat=.14))
            if K == 'flapper': o.append(ring([(P + V((0, 0, -.02)), .172, .197), (P + V((0, 0, -.08)), .176, .202)], s.trim, 12)); o.append(ring([(P + dn * (L_ - .10), .198 * r + sp * .5, .230 * r), (P + dn * (L_ + .01), .205 * r + sp * .5, .235 * r)], s.trim, 12, pleat=.14))
            if K == 'coat': o.append(ring([(P + dn * (L_ - .07), .205 * r + sp * .5, .236 * r), (P + dn * (L_ + .02), .21 * r + sp * .5, .24 * r)], s.extra, 12))
        # ---- back and shoulders
        o.append(ring([(W - d0 * .03, .125, .160), (T(0, 0, .10), .128, .172), (T(.01, 0, .24), .138, .200), (T(0, 0, .34), .112, .200), (T(0, 0, .40), .062, .085), (T(.01, 0, .43), .05, .055)], s.top, 10, side=l, pw=2.4))
        if K == 'woman': o.append(ring([(W - d0 * .02, .132, .166), (T(0, 0, .08), .134, .178), (T(.012, 0, .20), .146, .186)], s.legs, 10, side=l, pw=2.4)); [o.append(tube('st', [T(.145, .10 * q, .18), T(.10, .11 * q, .355), T(-.13, .10 * q, .20)], .022, s.legs, None, 5, 1)) for q in (-1, 1)]
        if K in ('peasant', 'soldier', 'samurai', 'boatman', 'coat'): o.append(ring([(W - d0 * .055, .142, .178), (W + d0 * .015, .140, .175)], s.trim if K != 'soldier' else BLK, 10, side=l, pw=2.3))
        if K == 'soldier':
            for q in (-1, 1): o.append(tube('xb', [T(.135, .15 * q, .02), T(.155, 0, .19), T(.115, -.13 * q, .35)], .022, s.trim, None, 5, 1)); o.append(tube('xb', [T(-.130, .15 * q, .02), T(-.150, 0, .19), T(-.115, -.13 * q, .35)], .022, s.trim, None, 5, 1)); o.append(ring([(T(0, .15 * q, .365), .05, .05), (T(0, .235 * q, .335), .055, .055)], s.hatm, 6, side=f))
            o.append(ring([(T(-.16, -.12, -.06), .05, .08), (T(-.16, -.12, .08), .05, .08)], BLK, 6, side=l))
        if K == 'samurai':
            for q in (-1, 1): o.append(mesh('wing', [tuple(p) for p in (T(.13, .05 * q, .33), T(.05, .33 * q, .36), T(-.10, .31 * q, .35), T(-.14, .05 * q, .33), T(.135, .05 * q, .04), T(-.14, .05 * q, .04))], [(0, 1, 2, 3), (0, 4, 1), (3, 2, 5)], s.extra, False))
            for z0, r0, e in ((.0, .022, .42), (.05, .017, .28)): o.append(tube('sw', [W + V((.24, .19, .07 + z0)), W + V((-.05, .22, -.02 + z0)), W + V((-.05 - e, .27, -.17 + z0))], r0, BLK, None, 5, 1))
        if K == 'coat' or K == 'lady': o.append(ring([(T(0, 0, .30), .135, .215), (T(0, 0, .37), .125, .19), (T(.01, 0, .43), .09, .10)], s.extra, 9, side=l))
        # ---- head
        n_ = math.radians(nod); lk = tw * .4 + math.radians(look); h0 = nrm(up * .62 + d * .5); hl = V((-math.sin(lk), math.cos(lk), 0)); hl = nrm(hl - h0 * hl.dot(h0)); hf = hl.cross(h0); hh = nrm(h0 * math.cos(n_) + hf * math.sin(n_)); hf = hl.cross(hh); B = N + hh * .03; E = lambda x, y, z: B + hf * x * 1.18 + hl * y * 1.18 + hh * z * 1.18; R = lambda rows, m, seg=9, pw=2.2: o.append(ring([(E(x, 0, z), a_ * 1.18, b_ * 1.18) for x, z, a_, b_ in rows], m, seg, side=hl, pw=pw))
        R([(0, -.03, .05, .05), (.0, .03, .05, .05), (.025, .035, .070, .060), (.012, .11, .096, .080), (.005, .19, .098, .086), (-.005, .25, .070, .066)], s.skin); o.append(mesh('nose', [tuple(E(*q)) for q in ((.10, .018, .10), (.10, -.018, .10), (.148, 0, .098), (.098, 0, .155))], [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], s.skin, False))
        for q in (-1, 1): o.append(mesh('eye', [tuple(E(*c)) for c in ((.114, .022 * q, .128), (.096, .072 * q, .128), (.096, .072 * q, .172), (.114, .022 * q, .172))], [(0, 1, 2, 3)], mat('eye', '#241c24', .9), False))
        if K not in ('woman',): R([(-.028, .07, .078, .085), (-.022, .17, .093, .094), (-.012, .235, .088, .086), (-.01, .275, .045, .045)], s.hair if K != 'samurai' else BLK, 9)
        if s.beard: R([(.052, -.045, .022, .03), (.062, .02, .050, .058), (.052, .075, .058, .072)], s.hair, 8)
        elif K == 'soldier': R([(.098, .066, .018, .045), (.100, .088, .020, .040)], s.hair, 7)
        if s.hat == 'straw': R([(0, .195, .20, .19), (0, .212, .19, .18), (0, .225, .105, .10), (0, .295, .092, .088), (0, .305, .03, .03)], s.hatm, 11); R([(0, .222, .112, .106), (0, .244, .110, .104)], s.trim, 11)
        elif s.hat == 'cap': R([(0, .185, .110, .106), (0, .225, .112, .108)], s.trim, 10); R([(0, .222, .115, .110), (.005, .265, .145, .140), (0, .29, .12, .118), (0, .295, .03, .03)], s.hatm, 10); o.append(mesh('peak', [tuple(E(*q)) for q in ((.085, .08, .195), (.165, .04, .172), (.165, -.04, .172), (.085, -.08, .195))], [(0, 1, 2, 3)], BLK, False))
        elif s.hat == 'kerchief': R([(-.035, .02, .075, .082), (-.028, .10, .098, .104), (-.022, .19, .104, .104), (-.015, .262, .070, .070), (-.015, .272, .02, .02)], s.hatm, 10); o.append(mesh('tail', [tuple(E(*q)) for q in ((-.11, .055, .085), (-.11, -.055, .085), (-.17, 0, -.10), (-.14, 0, .06))], [(0, 3, 2), (3, 1, 2), (0, 1, 3)], s.hatm, False)); R([(.050, -.004, .034, .036), (.045, .030, .058, .066)], s.hatm, 7)
        elif s.hat == 'fur': R([(-.01, .175, .118, .114), (-.01, .23, .130, .126), (-.01, .30, .120, .116), (-.01, .325, .05, .05)], s.hatm, 9)
        elif s.hat == 'cone': R([(0, .185, .25, .25), (0, .215, .235, .235), (0, .33, .03, .03)], s.hatm, 12)
        elif s.hat == 'knot': o.append(tube('kn', [E(-.10, 0, .235), E(-.075, 0, .30), E(.035, 0, .292)], .024, BLK, None, 6, 1))
        elif s.hat == 'spike': R([(0, .150, .128, .120), (0, .172, .150, .138), (0, .186, .112, .108), (0, .245, .104, .100), (0, .295, .060, .060), (0, .305, .02, .02)], s.hatm, 10); o.append(tube('spk', [E(0, 0, .29), E(0, 0, .40)], .022, s.hatm, None, 5, 1, .008))
        elif s.hat == 'kepi': R([(0, .165, .108, .104), (0, .205, .108, .104)], s.trim, 10); R([(0, .200, .110, .106), (.012, .305, .098, .094), (.012, .312, .03, .03)], s.hatm, 10); o.append(mesh('peak', [tuple(E(*q)) for q in ((.085, .08, .180), (.175, .045, .155), (.175, -.045, .155), (.085, -.08, .180))], [(0, 1, 2, 3)], BLK, False))
        elif s.hat == 'brodie': R([(0, .185, .195, .185), (0, .205, .185, .175), (0, .222, .118, .112), (0, .275, .085, .080), (0, .292, .03, .03)], s.hatm, 11)
        elif s.hat == 'wide': R([(-.01, .205, .250, .240), (-.01, .228, .240, .230), (-.01, .240, .125, .120), (-.01, .315, .115, .110), (-.01, .325, .03, .03)], s.hatm, 12); R([(-.01, .236, .135, .130), (-.01, .268, .130, .126)], s.trim, 11)
        elif s.hat == 'fez': R([(0, .185, .104, .100), (0, .320, .078, .076), (0, .326, .02, .02)], s.hatm, 10); o.append(tube('ts', [E(0, 0, .325), E(-.09, .02, .31), E(-.12, .02, .20)], .016, BLK, None, 5, 1))
        elif s.hat == 'flat': R([(.0, .180, .120, .114), (.02, .215, .145, .132), (.0, .262, .115, .112), (.0, .270, .03, .03)], s.hatm, 10)
        elif s.hat == 'sombrero': R([(0, .200, .12, .115), (0, .192, .30, .30), (0, .222, .37, .37), (0, .242, .36, .36), (0, .218, .27, .27), (0, .215, .118, .112), (0, .33, .088, .082), (0, .375, .04, .04)], s.hatm, 13); R([(0, .216, .126, .120), (0, .250, .118, .112)], s.trim, 11)
        elif s.hat == 'cloche': R([(.01, .165, .135, .128), (0, .185, .116, .110), (-.01, .25, .108, .102), (-.01, .30, .06, .06), (-.01, .31, .02, .02)], s.hatm, 10); R([(.0, .188, .121, .115), (-.004, .215, .118, .112)], s.trim, 10)
        elif s.hat == 'band': R([(-.004, .185, .108, .102), (-.006, .215, .104, .100)], s.hatm, 10); o.append(tube('fth', [E(.02, -.09, .20), E(-.02, -.12, .32), E(-.07, -.10, .40)], .030, s.trim, None, 5, 1, .008))
        # ---- arms last, so tools can follow the hands
        J['hands'] = []
        for q, g in zip((1, -1), hands):
            S = T(0, .195 * q, .325); e, g2 = joint(S, g, .285, .27, l * .55 * q - f * .35 - up * .75); wide = {'woman': 1.18, 'samurai': 1.55, 'boatman': 1.2, 'coat': 1.18, 'peasant': 1.12}.get(K, 1); w0 = .068 * min(wide, 1.2); o.append(ring([(T(0, .13 * q, .335), w0 * .9, w0 * .9), (S, w0 * 1.08, w0 * 1.08), (S.lerp(e, .6), w0 * 1.04, w0), (e, w0 * .92, w0 * .9), (e.lerp(g2, .55), .056 * wide, .054 * wide), (e.lerp(g2, .88), .048 * wide, .046 * wide)], s.top, 7)); u = nrm(g2 - e); o.append(ring([(g2 - u * .05, .034, .034), (g2, .050, .044), (g2 + u * .045, .034, .034)], s.skin, 7)); J['hands'].append(g2)
        if prop: o += [x for x in prop(J) if x]
        me = town.fuse(o, 'folk')
        if s.o is None: s.o = bpy.data.objects.new('folk', me); bpy.context.collection.objects.link(s.o); s.o.scale = (s.sc,) * 3
        else:      # same shape, new places: the part numbers of the id picture stay as they are
            c = np.zeros(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', c); assert len(c) == len(s.o.data.vertices) * 3; s.o.data.vertices.foreach_set('co', c); s.o.data.update(); bpy.data.meshes.remove(me)
        return s
    def frame(s, x, y, z, yaw, parent=None, **k): s.build(**k); s.o.location = (x, y, z); s.o.rotation_euler = (0, 0, yaw); s.o.parent = parent; return s
def rod(a, b, r, m, seg=6): return tube('rod', [a, b], r, m, None, seg, 1)
def ease01(k): return k * k * (3 - 2 * k)
def stroke(u, cut=.55): u %= 1; return ease01(u / cut) if u < cut else 1 - ease01((u - cut) / (1 - cut))      # 0 to 1 and back, the way back a little quicker

# ---- jobs: each returns what Folk.frame needs. u: how far through the loop, 0 to 1
def mow(u, wood, steel):      # a scythe swung low from right to left, turning from the hips
    k = stroke(u); A = math.radians(-62 + 112 * k); back = (u % 1) >= .55; lift = .16 * math.sin(math.pi * (((u % 1) - .55) / .45)) if back else 0; A2 = A * .55; c, q = math.cos, math.sin
    B = V((1.22 * c(A), 1.22 * q(A), .10 + lift)); T_ = V((.26 * c(A2), .26 * q(A2) + .10, 1.18)); G1, G2 = T_.lerp(B, .10), T_.lerp(B, .46); t, r = V((-q(A), c(A), 0)), V((c(A), q(A), 0)); e = V((0, 0, .02))
    def pr(J): bl = [B - t * .06 - r * .03, B + t * .30 + r * .055, B + t * .62 + r * .015, B + t * .86 - r * .12, B + t * .58 - r * .11, B + t * .28 - r * .085, B - t * .02 - r * .12]; n = 7; return [tube('sn', [T_ + (T_ - B) * .06, T_.lerp(B, .5) + r * .03, B], .026, wood, None, 6, 2), rod(G1, J['hands'][0], .02, wood, 5), rod(G2, J['hands'][1], .02, wood, 5), mesh('bl', [tuple(p) for p in bl] + [tuple(p + e * 1.6) for p in bl], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], steel, False)]
    return dict(hip=(-.05, .05 * (k - .5), .83), lean=24, side=4 * (.5 - k), twist=-34 + 66 * k, nod=14, look=-10 + 22 * k, feet=((.20, .24, 0), (-.16, -.22, 0)), hands=(G1 + V((0, .03, 0)), G2 + V((0, -.03, 0))), prop=pr)
def rake(u, wood):      # draws the cut stalks in with a wide wooden rake
    k = stroke(u, .6); H = V((1.45 - .55 * k, 0, .07 + .10 * math.sin(math.pi * max(0, (u % 1) - .6) / .4))); T_ = V((.10 - .20 * k, .08, 1.22)); D = nrm(H - T_)
    return dict(hip=(.06 - .16 * k, 0, .85), lean=36 - 14 * k, twist=-12, nod=14, feet=((.30, .13, 0), (-.20, -.14, 0)), hands=(T_ + D * .22, T_ + D * .72), prop=lambda J: [rod(T_, H, .024, wood), rod(H + V((0, .36, 0)), H - V((0, .36, 0)), .032, wood)] + [rod(H + V((0, y, 0)), H + V((-.03, y, -.10)), .016, wood, 4) for y in np.linspace(-.32, .32, 6)])
def gather(u, straw, tie):      # folds at the hips, takes up stalks and lays them on the bundle in her arm
    k = stroke(u, .5); lean = 34 + 48 * k; a = math.radians(lean); hip = V((-.05 - .17 * k, 0, .87 - .07 * k)); C = hip + V((math.sin(a) * .26 + .20 * math.cos(a) + .06, .10, .10 + math.cos(a) * .26 - .10)); low = V((.62, -.12, .16)); R_ = (C + V((.04, -.12, .02))).lerp(low, k) + V((.10 * math.sin(math.pi * k), 0, 0)); ax = nrm(V((.35, -.75, .45)))
    return dict(hip=hip, lean=lean, twist=-14 * k, nod=6, feet=((.10, .14, 0), (-.08, -.14, 0)), hands=(C + V((.02, .06, -.05)), R_), prop=lambda J: [ring([(C - ax * .42, .10, .10), (C - ax * .16, .065, .065), (C + ax * .22, .10, .10), (C + ax * .48, .17, .17), (C + ax * .56, .06, .06)], straw, 9, side=(1, 0, 0)), ring([(C - ax * .20, .078, .078), (C - ax * .10, .076, .076)], tie, 8, side=(1, 0, 0)), ring([(R_ + V((-.10, 0, -.02)), .02, .02), (R_, .03, .03), (R_ + V((.24, .03, .04)), .055, .055)], straw, 6)])
def bind(u):      # leans over a standing sheaf and pulls the band tight
    k = .5 - .5 * math.cos(u * math.tau); return dict(hip=(-.10 - .05 * k, 0, .80 + .02 * k), lean=42 - 7 * k, twist=6 * math.sin(u * math.tau), nod=16, feet=((.12, .17, 0), (-.16, -.16, 0)), hands=((.40 - .10 * k, .20 + .10 * k, .72 + .06 * k), (.40 - .10 * k, -.20 - .10 * k, .72 + .06 * k)))
def walk(u, step=.30, arms=True):      # u goes through 1 for two steps; the body moves step * 3.33 metres meanwhile
    ft = []
    for o_, y in ((0, .10), (.5, -.10)): p = (u + o_) % 1; ft.append((step - 2 * step * p / .6, y, 0) if p < .6 else (-step + 2 * step * ease01((p - .6) / .4), y, .13 * math.sin(math.pi * (p - .6) / .4)))
    sw = math.sin(u * math.tau + .3); return dict(hip=(0, 0, .865 + .018 * math.cos(u * 2 * math.tau)), lean=5, twist=6 * sw, feet=tuple(ft), hands=((.08 - .20 * sw, .29, .86), (.08 + .20 * sw, -.29, .86)))
def seated(u=0, hands=((.36, .13, .72), (.36, -.13, .72)), h=.50, lean=6): b = math.sin(u * math.tau); return dict(hip=(0, 0, h), lean=lean + 1.5 * b, sit=True, feet=((.42, .10, h - .50), (.42, -.10, h - .50)), hands=hands, look=6 * b)
def shoulder_arms(J, wood, steel):      # a rifle over the right shoulder, and a pack on the back
    h = J['hands'][1]; return [tube('rf', [h + V((.04, 0, -.10)), h + V((-.12, .0, .34)), h + V((-.42, -.02, 1.02))], .030, wood, None, 5, 1), rod(h + V((-.42, -.02, 1.02)), h + V((-.58, -.02, 1.38)), .017, steel, 4)]
def pack(J, m, roll=None): T = J['T']; return [ring([(T(-.14, 0, .02), .07, .15), (T(-.20, 0, .06), .11, .17), (T(-.20, 0, .32), .11, .17), (T(-.14, 0, .36), .06, .14)], m, 8, side=J['l'], pw=4)] + ([ring([(T(-.20, .20, .38), .065, .065), (T(-.20, -.20, .38), .065, .065)], roll, 8, side=(0, 0, 1))] if roll else [])
def march(u, wood, steel, pk, roll=None): w = walk(u, .30); w['hands'] = (w['hands'][0], (.20, -.20, 1.10)); w['prop'] = lambda J: shoulder_arms(J, wood, steel) + pack(J, pk, roll); return w
def wave(u, h=1.92, thing=None): q = math.sin(u * math.tau); return dict(lean=1 + 2 * q, side=-3 * q, nod=-10, hands=((.10, .30, .84), (.20, -.30 - .16 * q, h + .05 * abs(q))), prop=(lambda J: [mesh('hk', [tuple(J['hands'][1] + V(c)) for c in ((0, 0, .02), (.02, .10 + .08 * q, .30), (.02, -.14 + .08 * q, .26), (0, -.05, .05))], [(0, 1, 2, 3)], thing, False)]) if thing else None)
def dig(u, wood, steel, mud):      # drives the spade in low, then throws the mud up over his shoulder side
    k = stroke(u, .45); A = V((.72, -.05, .02)).lerp(V((.78, .30, 1.10)), k); T_ = V((-.05, .12, .95)).lerp(V((.02, -.10, 1.02)), k); D = nrm(A - T_); up = V((0, 0, 1))
    def pr(J): s_ = nrm(D.cross(up)); return [rod(T_, A, .026, wood), rod(T_ + s_ * .08, T_ - s_ * .08, .024, wood), mesh('bld', [tuple(q) for q in (A + s_ * .11, A - s_ * .11, A - s_ * .10 + D * .30, A + D * .36, A + s_ * .10 + D * .30)], [(0, 1, 2, 3, 4)], steel, False), ring([(A + D * .06, .03, .03), (A + D * .16 + up * .05, .09, .11), (A + D * .30, .03, .04)], mud, 7)]
    return dict(hip=(-.08, 0, .74 + .12 * k), lean=44 - 30 * k, twist=-8 + 30 * k, nod=12, feet=((.24, .17, 0), (-.24, -.17, 0)), hands=(T_ + D * .04, T_ + D * .58), prop=pr)
class Crowd:      # many people from a few: everyone who shares an actor shares its pose. places: (actor, x, y, z, yaw, scale)
    def __init__(s, places): s.pl, s.o = places, None
    def frame(s, poses, shift=(0, 0, 0)):      # poses: {actor: keywords for build}
        for a, k in poses.items(): a.build(**k); a.o.hide_render = True
        if s.o is None: s.o = [bpy.data.objects.new('crowd', a.o.data) for a, *_ in s.pl]; [bpy.context.collection.objects.link(o) for o in s.o]
        for o, (a, x, y, z, yaw, sc) in zip(s.o, s.pl): o.location = (x + shift[0], y + shift[1], z + shift[2]); o.rotation_euler = (0, 0, yaw); o.scale = (sc * a.sc,) * 3
def charleston(u, a=1):      # knees and heels kicked out in turn, arms swinging against them
    q = math.sin(u * math.tau); g = lambda v: max(0, v); return dict(hip=(0, 0, .895 + .02 * abs(q)), lean=5, twist=14 * q * a, side=5 * q, look=8 * q, feet=((.02 - .10 * g(q), .12 + .24 * g(q), .16 * g(q)), (.02 - .10 * g(-q), -.12 - .24 * g(-q), .16 * g(-q))), hands=((.30, .36, 1.16 - .26 * q), (.30, -.36, 1.16 + .26 * q)))
def warm(u, k=0): q = math.sin(u * math.tau + k); return dict(lean=9, nod=10, look=6 * q, hands=((.42, .11, 1.02 + .02 * q), (.42, -.11, 1.02 - .02 * q)))      # holds both hands out to a fire
def fist(u, h=1.95): q = .5 + .5 * math.sin(u * math.tau); return dict(lean=3 + 3 * q, nod=-12, hands=((.12, .30, .86), (.16 + .06 * q, -.24, h - .32 + .32 * q)))      # shouts with one arm thrown up
