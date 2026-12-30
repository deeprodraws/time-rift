# Things several scenes share: fire, smoke and mist, boulders, sailing ships, houses, dry trees.
from kit import *
tau = 2 * math.pi; X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
def get(name, col, *a, **k): return bpy.data.materials.get(name) or mat(name, col, *a, **k)

def flames(spots, f, N, e, up=1, cols=('#ffc040', '#ff7c1c', '#d83c14'), emit=.75):
    # spots: (x, y, z, size). Red tongues behind, yellow hearts in front.
    m = [get('f%d%s' % (i, c[1:]), c, .9, emit=emit) for i, c in enumerate(cols)]; r = random.Random(4); w = tau * f / N
    for x, y, z, q in spots:
        for i in range(13):
            px = x + r.uniform(-1, 1) * q; h = r.uniform(.7, 1.2) * q * (2.2 - .9 * (i % 3) / 2) * up * (1 + .25 * math.sin(w * (1 + i % 2) + i * 1.7)); s1, s2 = .05 * math.sin(w + i), .12 * math.sin(w + i + 1); y2 = y - .05 * (i % 3)
            loft('fl', [(px, y2, z - .04, q * .30, q * .24), (px, y2, z + h * .2, q * .38, q * .26), (px + s1, y2, z + h * .5, q * .25, q * .2), (px + s1 + s2 * .5, y2, z + h * .78, q * .11, q * .1), (px + s2, y2, z + h, .006, .006)], m[2 - i % 3], seg=8, n=3, parent=e)

def puffs(o, d, n, f, N, e, cols, q0=.15, q1=.6, wob=.1, name='puff', big=1, seed=1, spread=0):
    # n round clouds drifting from o along d, swelling and fading out at the end
    r = random.Random(seed); o, d = V(o), V(d); m = [get('%s%d%s' % (name, i, c[1:]), c, 1) for i, c in enumerate(cols)]
    for i in range(n):
        u = ((i + f / N) / n) % 1; a = i * 2.4; c = o + d * u + V((math.cos(a), math.sin(a) * .6, math.sin(a * 1.3))) * (wob + spread * u); k = (q0 + (q1 - q0) * u) * min(1, 5 * (1 - u)) * min(1, .35 + u * 5) * big * r.uniform(.8, 1.15)
        loft(name, [tuple(c + Z * k * b) + (k * s, k * s) for b, s in ((-.9, .3), (-.5, .85), (0, 1), (.5, .8), (.9, .25))], m[min(len(m) - 1, int(u * len(m)))], seg=8, n=1, parent=e)

def boulder(c, r, m, e, seed=0, sq=(1, 1, 1), nu=11, nv=7, amp=.16):
    c = V(c); return rocky(lambda u, v: c + V((sq[0] * math.cos(u * tau) * math.sin(v * math.pi), sq[1] * math.sin(u * tau) * math.sin(v * math.pi), sq[2] * math.cos(v * math.pi))) * r, nu, nv, m, amp * r, 1.4 / r, seed, e)

def crag(c, r, m, e, seed=0, sq=(1, 1, 1), n=15, name='rock'):
    # a broken block of stone with flat faces and hard corners
    q = random.Random(seed); bm = bmesh.new(); c = V(c)
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996 + q.uniform(-.35, .35); h = math.sqrt(1 - z * z); k = r * q.uniform(.80, 1.12); bm.verts.new((sq[0] * h * math.cos(a) * k, sq[1] * h * math.sin(a) * k, sq[2] * z * k))
    bmesh.ops.convex_hull(bm, input=bm.verts); d = bpy.data.meshes.new(name); bm.to_mesh(d); bm.free(); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); d.materials.append(m); o.location = c; o.parent = e; return o
def shard(a, b, q, m, e, seed=0, name='rock'):      # a pointed splinter from a to b
    r = random.Random(seed); a, b = V(a), V(b); d = (b - a).normalized(); s = d.cross(Y if abs(d.y) < .9 else Z).normalized(); u = d.cross(s); k = 5
    vs = [a + (s * math.cos(i * tau / k) + u * math.sin(i * tau / k)) * q * r.uniform(.8, 1.15) for i in range(k)] + [a.lerp(b, .6) + (s * math.cos(i * tau / k) + u * math.sin(i * tau / k)) * q * r.uniform(.5, .8) for i in range(k)] + [b]
    return mesh(name, vs, [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [(k + i, k + (i + 1) % k, 2 * k) for i in range(k)], m, False, e)

def tree(x, y, h, m, seed, e=None):      # a bare, wind-bent tree
    r = random.Random(seed)
    def limb(p, d, ln, q, k):
        a = p + d * ln * .5 + V((r.uniform(-.1, .1), 0, 0)) * ln; b = p + d * ln; tube('limb', [p, a, b], q, m, e, 6, 2, q * .55)
        if k: [limb(b.lerp(p, r.uniform(0, .35)), (d + V((r.uniform(-.9, .9), r.uniform(-.4, .4), r.uniform(-.1, .5)))).normalized(), ln * r.uniform(.55, .75), q * .55, k - 1) for _ in range(3)]
    limb(V((x, y, -.05)), V((r.uniform(-.15, .15), 0, 1)).normalized(), h * .45, h * .035, 3)

def ship(e, f, N, A, kind='cog', look={}):
    # side on, bow to the left (-X), waterline at z = 0. cog: one mast and a rotting sail. galleon: three masts, gilded, gun ports. caravel: two slanting sails.
    # look: other colours, by material name. 'plates' adds bolted iron along the hull.
    g = kind == 'galleon'; cv = kind == 'caravel'; w = tau * f / N; r = random.Random(3); L_, Hh, B = (3.3, 1.15, .95) if g else (2.0, .95, .75) if cv else (1.65, 1.35, .85); mat = lambda n, c, *a, **k: globals()['mat'](n, look.get(n, c), *a, **k)
    dk = mat('hull2', '#4c3020' if g else '#322a30', .9); wd = mat('hull', '#8a5432' if g else '#54464a', .9); trim = mat('gilt', '#e0a838' if g else '#6c6a54', .5); void = mat('void', '#0c0a10', 1); sail = mat('sail', '#efe2c4' if g else '#8c8a6c', .95); sail2 = mat('sail2', '#b83a30' if g else '#5c6248', .95); rope = mat('rope', '#4a3a2c', 1); spar = mat('spar', '#6c4830' if g else '#463a38', .9)
    sheer = lambda u: Hh + (.75 * max(0, u - .15) ** 1.2 + .35 * max(0, -u - .4) ** 1.1 if g else .55 * u * u + .15 * u)
    wide = lambda u: B * max(.04, 1 - abs(u) ** (3 if u > 0 else 2.4)) ** .6
    def side(u, v, s): h = sheer(u); return ((u * (1 - .10 * (1 - v) * (1 if u < 0 else .5))) * L_, s * wide(u) * (.55 + .45 * math.sin(min(1, v * 1.25 + .15) * 1.57)) * (1 - .12 * v * v), -.45 + (h + .45) * v)
    K = 7 if g else 6
    for s in (-1, 1):
        for i in range(K): cloth('strake', lambda u, v, i=i: V(side(u * 2 - 1, (i + v * .98) / K, s)) + Y * s * .02 * (i % 2), 26, 2, (wd, dk)[i % 2], e, .03)
        for v in ((.62, 1.0) if g else (1.0,)): tube('wale', [V(side(i / 13 - 1, v, s)) + Y * s * .03 for i in range(27)], .045, trim, e, 6, 1)
    cloth('deck', lambda u, v: (lambda a, b: (a[0], a[1] * (1 - 2 * v), a[2] - .12))(side(u * 1.9 - .95, .97, 1), 0), 20, 4, dk, e); tube('stem', [V((-L_ * .9, 0, -.4)), V((-L_ * 1.0, 0, .3)), V((-L_ * 1.03, 0, sheer(-1) + .15))], .07, dk, e, 6, 3)
    def block(x0, x1, z, h, m, wy):      # a raised deck with a railing
        box('cast', ((x0 + x1) / 2, 0, z + h / 2), (x1 - x0, wy * 2, h), m, e); [box('rl', (x0 + (x1 - x0) * i / 6, s * wy, z + h + .10), (.05, .05, .22), trim, e) for i in range(7) for s in (-1, 1)]; [box('rl', ((x0 + x1) / 2, s * wy, z + h + .20), (x1 - x0 + .06, .06, .05), trim, e) for s in (-1, 1)]
    if g:
        block(L_ * .42, L_ * .98, sheer(.55) - .1, .50, wd, .70); block(L_ * .62, L_ * 1.0, sheer(.8) + .22, .42, dk, .58); block(-L_ * .80, -L_ * .48, sheer(-.6) - .05, .36, wd, .55)
        [box('win', (L_ * q, -.72, sheer(.6) + .12), (.20, .04, .22), trim, e) for q in (.50, .62, .74, .86)]; tube('sprit', [V((-L_ * .9, 0, sheer(-.9))), V((-L_ * 1.38, 0, sheer(-1) + .75))], .05, spar, e, 6, 1, .03)
        if look.get('plates'):
            pl, bo = mat('plate', '#5c6474', .4, .6), mat('bolt', '#a8b0bc', .4)
            for i in range(9):
                for v0, v1 in ((.10, .32), (.66, .90)): a, b, c, d = (V(side(-.86 + (i + q) * .185, v, -1)) - Y * .06 for q, v in ((.04, v0), (.96, v0), (.96, v1), (.04, v1))); mesh('plate', [a, b, c, d], [(0, 1, 2, 3)], pl, False, e); [box('bolt', tuple(a.lerp(c, q) if j else b.lerp(d, q)), (.06, .05, .06), bo, e) for j in (0, 1) for q in (.12, .88)]
        lit = mat('muz', '#ffc050', .5, emit=3 * A.go)
        for i in range(6):
            u = -.62 + i * .20; c = V(side(u, .47, -1)); box('port', tuple(c + V((0, -.045, 0))), (.26, .05, .22), void, e); box('lid', tuple(c + V((0, -.14, .17))), (.26, .20, .04), sail2, e, (.5, 0, 0)); p = c + V((-.05, .02 - .16 * A.go * 0 - .14 + .20 * A.kick, 0)); tube('gun', [p + Y * .2, p - Y * .20], .062, void, e, 8, 1)
            if A.go > .8: loft('fl', [tuple(p - Y * .22) + (.07, .07), tuple(p - Y * .40 + X * .05) + (.16, .16), tuple(p - Y * .75 + X * .14) + (.01, .01)], lit, seg=8, n=2, side=(1, 0, 0), parent=e)
    elif cv:
        block(L_ * .45, L_ * .98, sheer(.7) - .05, .40, wd, .48); lit = mat('muz', '#ffc050', .5, emit=3 * A.go)
        for i in range(3):
            c = V(side(-.45 + i * .36, .62, -1)); box('port', tuple(c - Y * .04), (.22, .05, .18), void, e); p = c - Y * .10; tube('gun', [p + Y * .2, p - Y * (.20 - .15 * A.kick)], .055, void, e, 8, 1)
            if A.go > .8: loft('fl', [tuple(p - Y * .22) + (.07, .07), tuple(p - Y * .40) + (.15, .15), tuple(p - Y * .72) + (.01, .01)], lit, seg=8, n=2, side=(1, 0, 0), parent=e)
    else:
        block(L_ * .50, L_ * .98, sheer(.75) - .05, .36, wd, .52); block(-L_ * .96, -L_ * .62, sheer(-.8) - .02, .28, dk, .42); lan = mat('lan', '#a8e04c', .5, emit=2.2 + 2 * A.wind + 2 * A.go)
        for q in (-.72, .10, .82): c = V((L_ * q, -.62 if abs(q) > .5 else -.92, sheer(q) + .40)); tube('lp', [c + V((.12, .2, .35)), c + V((0, 0, .32)), c + V((0, 0, .1))], .02, spar, e, 5, 2); loft('lantern', [tuple(c + Z * .12) + (.06, .06), tuple(c) + (.11, .11), tuple(c - Z * .13) + (.06, .06)], lan, seg=8, n=1, parent=e)
    masts = ((-.52, 3.9, .9), (.02, 4.6, 1.15), (.58, 3.5, .75)) if g else ((-.22, 2.9, 1.5), (.55, 2.2, 1.05)) if cv else ((.0, 2.75, 1.05),)
    for j, (q, h, b) in enumerate(masts):
        x = L_ * q; z0 = sheer(q) - .1; top = V((x + .06, 0, z0 + h)); tube('mast', [V((x, 0, z0)), top], .075, spar, e, 8, 1, .04); loft('nest', [(x + .04, 0, z0 + h * .64, .13, .13), (x + .04, 0, z0 + h * .64 + .16, .22, .22)], spar, seg=10, n=1, parent=e)
        for s in (-1, 1):
            for i in range(4): p = V((x - .45 + i * .30, s * wide(q) * .95, sheer(q))); tube('shroud', [p, V((x + .04, 0, z0 + h * .64))], .014, rope, e, 4, 1)
        if cv:      # a long slanting yard with a three-cornered sail under it
            lo, hi, bk = V((x - b * .95, -.14, z0 + h * .30)), V((x + b * .62, -.14, z0 + h * 1.22)), V((x + b * .85, -.14, z0 + h * .16)); tube('yard', [lo, hi], .045, spar, e, 6, 1)
            for i in range(5): cloth('sl', lambda u, v, i=i: (lambda q: lo.lerp(hi, q).lerp(lo.lerp(bk, q), u) - Y * (.34 + .05 * math.sin(w + j) + .15 * A.go) * math.sin(u * 2.6 + .1) * math.sin(q * 3.0))((i + .02 + v * .96) / 5), 10, 4, sail2 if i == 2 and j == 0 else sail, e, .012)
            cloth('flag', lambda u, v: hi + V((.55 * u, .08 * math.sin(u * 6 - w), -.02 - .26 * v)), 8, 3, sail2, e); continue
        for k, (zt, zb, wy) in enumerate(((.60, .20, b), (.94, .66, b * .72)) if g else ((.86, .26, b),)):
            zt, zb = z0 + h * zt, z0 + h * zb; yaw = V((.90, -.42, 0)).normalized(); yd = [V((x, -.12, zt)) + yaw * wy * t for t in (-1, 1)]; tube('yard', yd, .042, spar, e, 6, 1); n = V((-yaw.y, yaw.x, 0)); n = -n if n.y > 0 else n; blow = .30 + .05 * math.sin(w + j) + .16 * A.go
            for i in range(6):      # sewn strips; the plague ship's are torn off at different lengths
                cut = 1 if g else (1, .82, .55, .95, .70, .88)[i]
                cloth('sl', lambda u, v, i=i: V((x, -.14, 0)) + yaw * wy * .94 * (((i + .02 + v * .96) / 6) * 2 - 1) * (1 + .06 * u) + n * blow * math.sin(min(1, u / (1 if g else 1.1)) * 2.7 + .1) * (1 - .5 * (((i + v) / 6) * 2 - 1) ** 2) + Z * (zt - .03 - (zt - zb) * u * cut + (0 if g else .06 * math.sin(v * 9 + i) * u)), 10, 4, (sail, sail2)[(i % 2 if not g else (k == 0 and i in (2, 3)))], e, .012)
        if g or j == 0: cloth('flag', lambda u, v: top + V((.75 * u, .10 * math.sin(u * 6 - w), -.02 - .34 * v * (1 - .5 * u) - .05 * u)), 10, 3, sail2, e)

def gable(x, y, yaw, w, d, h, wall, roof, dark, lit=None, e=None, seed=0):      # a plain steep-roofed town house
    g = group((x, y, 0), yaw, 1, e); r = random.Random(seed); box('wl', (0, 0, h / 2), (w, d, h), wall, g); z = h + w * .75
    mesh('rf', [(-w * .56, -d * .54, h * .97), (w * .56, -d * .54, h * .97), (0, -d * .54, z), (-w * .56, d * .54, h * .97), (w * .56, d * .54, h * .97), (0, d * .54, z)], [(0, 2, 5, 3), (1, 4, 5, 2), (0, 1, 2), (3, 5, 4), (0, 3, 4, 1)], roof, False, g); mesh('gb', [(-w * .46, -d * .56, h * .97), (w * .46, -d * .56, h * .97), (0, -d * .56, z - w * .10)], [(0, 1, 2)], wall, False, g)
    for i in range(3):
        for j in range(max(1, int(h / 1.5))): box('wn', ((i - 1) * w * .28, -d * .51, .9 + j * 1.4), (w * .13, .05, .62), lit if lit and r.random() < .3 else dark, g)
    return g

def barrel(c, q, h, m, hoop, e, lie=0):      # a keg, standing or (lie=1) on its side
    c = V(c); d = V((0, 1, 0)) if lie else Z; R_ = lambda t, k: tuple(c + d * h * t) + (q * k, q * k); s = (1, 0, 0); loft('keg', [R_(0, .82), R_(.25, .97), R_(.5, 1.02), R_(.75, .97), R_(1, .82)], m, seg=10, n=1, side=s, parent=e); [loft('hoop', [R_(t - .05, k), R_(t + .05, k)], hoop, seg=10, n=1, side=s, parent=e) for t, k in ((.18, 1.0), (.82, 1.0))]
def crate(c, size, m, dk, e, yaw=0):
    g = group(c, yaw, 1, e); x, y, z = size; box('crate', (0, 0, z / 2), size, m, g); [box('slat', (0, -y / 2 - .015, z * t), (x + .03, .04, .06), dk, g) for t in (.08, .92)]; [box('slat', (s * x * .46, -y / 2 - .02, z / 2), (.07, .04, z), dk, g) for s in (-1, 1)]; return g
def bastion(e, f, N, A, cols, flag='#c03838', tower=1):
    # a squat stone fort on a rock: sloping wall, teeth along the top, three cannon, a round tower with a flag
    w = tau * f / N; st = [mat('fs%d' % i, c, .95) for i, c in enumerate(cols)]; dk = mat('fvoid', '#120e14', 1); iron = mat('firon', '#34323c', .5); roof = mat('froof', '#8c4030', .9); fl = mat('fflag', flag, .9); lit = mat('muz', '#ffc050', .5, emit=3 * A.go); rk = mat('frock', '#5c5058', 1); r = random.Random(7); wd = mat('fwood', '#5c4030', .9)
    [crag((-2.2 + i * .64 + r.uniform(-.1, .1), -.75 + r.uniform(-.15, .2), .05), r.uniform(.40, .62), rk, e, i, (1.2, .9, .8), 11) for i in range(8)]
    for j in range(6):
        z = .30 + j * .28; ins = j * .045; x = -2.0 + ins
        while x < 2.0 - ins - .05: q = min(r.uniform(.45, .75), 2.0 - ins - x); box('stn', (x + q / 2, -.60 + ins, z + .14), (q * .97, .5, .27), st[r.randrange(len(st))], e, bevel=.02); x += q
    box('core', (0, .4, 1.0), (3.6, 1.7, 1.9), st[0], e)
    for i in range(8): box('tooth_', (-1.62 + i * .46, -.36, 2.12), (.27, .34, .30), st[i % len(st)], e, bevel=.02)
    for i in range(3):
        x = -1.25 + i * .80; box('port', (x, -.72, 1.28), (.36, .30, .32), dk, e); y = -.62 + .28 * A.kick; tube('gun', [V((x, y + .3, 1.28)), V((x, y - .42, 1.26))], .10, iron, e, 8, 1); tube('gunlip', [V((x, y - .38, 1.26)), V((x, y - .46, 1.26))], .13, iron, e, 8, 1)
        if A.go > .8: loft('fl', [(x, y - .46, 1.26, .10, .10), (x, y - .75, 1.27, .26, .26), (x, y - 1.2, 1.29, .01, .01)], lit, seg=8, n=2, side=(1, 0, 0), parent=e)
    box('door', (1.35, -.86, .62), (.62, .12, .80), wd, e); [box('dband', (1.35, -.93, z), (.62, .04, .07), iron, e) for z in (.42, .82)]
    if tower:
        x = 1.25 * tower; loft('tw', [(x, .3, 1.8, .66, .66), (x, .3, 2.9, .58, .58)], st[1], seg=12, n=1, parent=e); loft('tw', [(x, .3, 2.88, .68, .68), (x, .3, 3.10, .70, .70)], st[0], seg=12, n=1, parent=e); [box('tooth_', (x + .6 * math.cos(a), .3 + .6 * math.sin(a), 3.22), (.22, .22, .24), st[2 % len(st)], e, (0, 0, a)) for a in [i * tau / 8 for i in range(8)]]; box('slit', (x, -.32, 2.45), (.12, .06, .42), dk, e)
        tube('pole', [V((x, .3, 3.0)), V((x, .3, 4.3))], .04, wd, e, 6, 1); cloth('flag', lambda u, v: V((x + .95 * u, .3 + .10 * math.sin(u * 6 - w), 4.25 - .55 * v - .06 * u)), 10, 4, fl, e)
def palm(x, y, h, trunk, leaf, seed=0, e=None):
    r = random.Random(seed); b = r.uniform(-.25, .25) * h; top = V((x + b, y, h)); tube('trunk', [V((x, y, -.1)), V((x + b * .35, y, h * .5)), top], h * .030, trunk, e, 6, 3, h * .02)
    for i in range(9): a = i * tau / 9 + r.uniform(-.2, .2); q = h * r.uniform(.30, .42); d = V((math.cos(a), math.sin(a) * .7, 0)); tube('leaf_', [top, top + d * q * .5 + Z * q * .28, top + d * q + Z * q * -.12, top + d * q * 1.15 - Z * q * .45], h * .030, leaf, e, 4, 2, h * .006)

def steamer(e, f, N, A, look={}):
    # an iron steam warship seen from her left side, bow to the left: about 7.4 long, ram bow, turret, bridge, two funnels
    w = tau * f / N; go, wd = A.go, A.wind; g = lambda n, c, *a, **k: mat('st_' + n, look.get(n, c), *a, **k); hull = g('hull', '#3c4860', .5, .3); hull2 = g('hull2', '#a83c38', .8); band = g('band', '#e8b450', .5); up = g('up', '#ece0c8', .8); up2 = g('up2', '#c4ae90', .85); fun = g('fun', '#e0a040', .7); dk = g('dk', '#28283c', .7); deck = g('deck', '#b07c4c', .9); gun = g('gun', '#5c6c88', .4, .4); wood = g('wood', '#74503c', .9); port = g('port', '#ffd880', .5, emit=.8 + .3 * math.sin(w)); fire = mat('fire', '#ffe080', .4, emit=2.5 * go); rec = A.kick; r = random.Random(3)
    # x along the hull, half-width, height of the deck there
    H = [(-3.75, .04, 1.42), (-3.45, .26, 1.36), (-2.9, .50, 1.27), (-2.0, .70, 1.17), (-.6, .80, 1.08), (1.2, .80, 1.08), (2.6, .66, 1.14), (3.3, .42, 1.22), (3.62, .10, 1.28)]; Z = [-.25, .10, .16, .55, .92, 1.0]
    def P(i, j, s): x, b, d = H[i]; z = Z[j] if j < 5 else 1.0; z = z if j < 4 else d - .10 if j == 4 else d; q = (.62, .80, .82, .93, 1, 1.03)[j]; rake = (.55, .1, .06, -.02, -.05, -.05)[j] if i == 0 else (.2, .04, .02, 0, 0, 0)[j] if i == 1 else 0; return V((x + rake * (-1 if j == 0 else 1) * (1.0 if j else .9), s * b * q, z))
    for s in (-1, 1):
        for j, m in enumerate((hull2, band, hull, hull, band)): mesh('hull', [P(i, k, s) for k in (j, j + 1) for i in range(len(H))], [(i, i + 1, len(H) + i + 1, len(H) + i) for i in range(len(H) - 1)], m, False, e)
        for i in range(8): tube('port', [V((-2.5 + i * .72, s * .70, .70)), V((-2.5 + i * .72, s * (.80 if 1 < i < 7 else .74), .70))], .075, port, e, 6, 1)
        for i in range(1, len(H) - 1): tube('seam', [P(i, 2, s) * 1.0 + V((0, s * .012, 0)), P(i, 4, s) + V((0, s * .012, 0))], .016, dk, e, 4, 1)
        rl = [P(i, 5, s) + Z_(.22) for i in range(len(H))]; tube('rail', rl, .016, up, e, 4, 2); [tube('rail', [p, p - Z_(.22)], .014, up, e, 4, 1) for p in rl]
    mesh('deck', [P(i, 5, s) - Z_(.02) for s in (-1, 1) for i in range(len(H))], [(i, i + 1, len(H) + i + 1, len(H) + i) for i in range(len(H) - 1)], deck, False, e); mesh('stern', [P(len(H) - 1, j, s) for s in (-1, 1) for j in range(6)], [(j, j + 1, 7 + j, 6 + j) for j in range(5)], hull, False, e)
    def turret(x, z, q, face):      # a round gun house with two long barrels
        loft('barb', [(x, 0, z - .10, q * 1.12, q * 1.12), (x, 0, z + .08, q * 1.12, q * 1.12)], dk, seg=12, n=1, parent=e, smooth=False); loft('turr', [(x, 0, z + .06, q, q), (x, 0, z + .36, q * .95, q * .95), (x, 0, z + .46, q * .6, q * .6)], gun, seg=12, n=1, parent=e, smooth=False); el = .10 + .20 * wd - .02 * go; d = V((face, 0, el)).normalized()
        for y in (-.17, .15):
            b = V((x, y - .02, z + .24)) - d * .16 * rec; tube('gunb', [b + d * q * .8, b + d * (q + .45), b + d * (q + 1.05)], .075, gun, e, 8, 1, .055); tube('gunm', [b + d * (q + .98), b + d * (q + 1.08)], .075, dk, e, 8, 1)
            if go > .8: k = b + d * (q + 1.08); loft('fl', [tuple(k) + (.08, .08), tuple(k + d * .28) + (.24, .24), tuple(k + d * .80) + (.01, .01)], fire, seg=8, n=2, parent=e)
    turret(-2.05, 1.20, .40, -1); turret(2.55, 1.18, .36, 1)
    # deckhouses, bridge with lit windows, two funnels, masts
    box('house', (.35, 0, 1.32), (3.0, 1.05, .50), up, e, bevel=.02); box('hroof', (.35, 0, 1.59), (3.12, 1.16, .06), up2, e); [box('win', (-.90 + i * .42, -.53, 1.36), (.20, .03, .20), dk if i % 3 else port, e) for i in range(7)]
    box('house', (-.80, 0, 1.86), (.72, .95, .50), up, e, bevel=.02); box('win', (-.80, -.485, 1.92), (.60, .03, .18), port, e); box('win', (-1.17, 0, 1.92), (.03, .80, .18), port, e); box('hroof', (-.80, 0, 2.14), (.90, 1.20, .07), hull2, e)
    for x, h in ((.10, 1.45), (1.05, 1.35)): loft('funn', [(x, 0, 1.6, .24, .27), (x + .10, 0, 1.6 + h * .72, .24, .27)], fun, seg=12, n=1, parent=e, smooth=False); loft('funt', [(x + .10, 0, 1.6 + h * .72, .245, .275), (x + .14, 0, 1.6 + h, .25, .28)], dk, seg=12, n=1, parent=e, smooth=False); tube('pip', [V((x - .30, -.1, 1.6)), V((x - .22, -.1, 1.6 + h * .6))], .035, up2, e, 5, 1)
    for x, h in ((-1.32, 3.9), (1.95, 3.6)): tube('mast', [V((x, 0, 1.2)), V((x + .12, 0, h))], .055, wood, e, 6, 1, .03); box('yard', (x + .08, 0, h * .78), (.06, 1.3, .05), wood, e); box('yard', (x + .06, 0, h * .70), (.46, .40, .10), up2, e)
    top = V((2.06, 0, 3.45)); cloth('ensign', lambda u, v: top + V((.06 + .75 * u, .08 * math.sin(u * 5 - w), -.02 - .42 * v - .06 * u)), 8, 4, g('flag', '#c83c44', .9), e)
    for x in (-.35, .55, 1.45): d = V((-.35, -1, .10 + .10 * wd)).normalized(); b = V((x, -.80, .98)); loft('spon', [(x, -.72, .82, .20, .20), (x, -.78, 1.10, .22, .22)], dk, seg=8, n=1, parent=e, smooth=False); tube('gunb', [b, b + d * (.55 - .1 * rec)], .055, gun, e, 6, 1)
def Z_(k): return V((0, 0, k))
