# People with real joints: feet stay planted, knees and elbows bend, robes wrap round the moving legs.
# A person faces +X, +Y is their left. Everything is cut from flat planes so it turns into clean pixels.
from lib import *
def ik(a, b, l1, l2, pole):         # the knee or elbow between a and b, pushed toward pole
    d = b - a; L = min(max(d.length, .05), (l1 + l2) * .999); u = d.normalized(); b = a + u * L; q = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - q * q)); p = pole - u * pole.dot(u); return a + u * q + p.normalized() * h, b
def bone(o, a, b, up=V((0, 0, 1))):  # lays a part built along +X from a toward b
    x = (b - a).normalized(); y = up.cross(x); y = V((0, 1, 0)) if y.length < 1e-3 else y.normalized(); z = x.cross(y); m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = a; o.matrix_basis = m
PAL = dict(cream=('#d8c8a4', 0), rust=('#a8432a', 0), teal=('#22635c', 0), ochre=('#c48a2c', 0), plum=('#6b2a48', 0), indigo=('#2c3564', 0), white=('#e6dcc8', 0), olive=('#5a6636', 0), madder=('#8e2a2a', 0), brown=('#5a3c28', 0), wine=('#4e141c', 0), navy=('#1a2440', 0), black=('#1a181e', 0), grey=('#6a665e', 0))
SKIN = ('#5e3824', '#74482e', '#8a5a3c', '#4a2c1e'); FAIR = '#b9835f'
class Folk:
    M = {}
    def m(s, col, rough=.9):
        col = PAL[col][0] if col in PAL else col
        if col not in Folk.M: Folk.M[col] = mat('f' + col, col, rough)
        return Folk.M[col]
    n = 0
    def __init__(s, top='cream', legs=None, dress='robe', hat='turban', hatcol='white', skin=0, beard=1, sash=None, shawl=None, parent=None, size=1.0, girth=1.0, arms='swing', load=None, seed=0, stoop=0):
        # dress: robe (to the ankle), tunic (to the knee, trousers), wrap (bare chest, cloth from the waist), port (doublet, hose, boots, cape)
        Folk.n += 1; s.id = Folk.n; s.R = random.Random(seed * 7 + 1); s.g = group(sc=size, parent=parent); s.size, s.dress, s.arms, s.girth, s.stoop, s.load = size, dress, arms, girth, stoop, load; sk = s.m(FAIR if skin == 'fair' else SKIN[skin % 4], .6); T = s.m(top); Lg = s.m(legs or top); s.P = []; g = s.g; s.look = 0; s.nod = 0; s.ph = s.R.uniform(0, 6.28)
        def part(n, rows, m, seg=8, i=1): o = loft(n, rows, m, seg=seg, n=i, parent=g, smooth=False); s.P.append(o); return o
        bare = dress == 'wrap'; s.l = dict(th=.445, sh=.43, ua=.295, fa=.27); k = girth
        lm = sk if dress in ('robe', 'wrap') else Lg; bt = s.m('#2c1c14', .6) if dress == 'port' else None
        s.thigh = [part('thigh', [(-.02, 0, 0, .085 * k, .08 * k), (.15, 0, .005, .088 * k, .080 * k), (.36, 0, 0, .062, .058), (.46, 0, 0, .056, .052)], lm) for _ in 'ab']
        s.shin = [part('shin', [(-.02, 0, 0, .056, .052), (.13, 0, -.012, .064, .055), (.32, 0, 0, .040, .037), (.42, 0, 0, .036, .034)] if not bt else [(-.04, 0, 0, .080, .074), (.02, 0, 0, .076, .070), (.2, 0, -.008, .068, .060), (.42, 0, 0, .052, .048)], bt or lm) for _ in 'ab']
        s.foot = [part('foot', [(-.075, 0, -.035, .028, .030), (-.02, 0, -.018, .052, .038), (.06, 0, -.038, .036, .044), (.15, 0, -.052, .020, .040), (.175, 0, -.056, .010, .025)], bt or s.m('#3a2418' if s.R.random() < .6 else SKIN[skin % 4 if skin != 'fair' else 0]), 6) for _ in 'ab']
        slv = {'robe': 1, 'tunic': 1, 'wrap': 0, 'port': .6}[dress]; am = T if slv else sk
        s.ua = [part('ua', [(-.065, 0, -.004, .018, .020), (-.035, 0, 0, .050 + .010 * slv, .046 + .010 * slv), (.05, 0, 0, .058 + .012 * slv, .054 + .012 * slv), (.18, 0, 0, .046 + .020 * slv, .044 + .020 * slv), (.31, 0, 0, .037 + .024 * slv, .036 + .024 * slv)], am) for _ in 'ab']
        s.fa = [part('fa', [(-.02, 0, 0, .038 + .024 * slv, .037 + .024 * slv), (.07, 0, 0, .042 + .024 * slv, .038 + .024 * slv), (.20, 0, -.012 * slv, .030 + .040 * slv, .027 + .034 * slv)] + ([(.25, 0, 0, .024, .026)] if not slv else [(.235, 0, -.020 * slv, .032 + .046 * slv, .028 + .034 * slv)]), am) for _ in 'ab']
        s.hd = [part('hand', [(.0, 0, 0, .020, .024), (.05, 0, 0, .022, .040), (.11, 0, -.008, .018, .036), (.145, 0, -.018, .010, .022)], sk, 6) for _ in 'ab']
        # one cloth skin from the shoulders to the hem, reshaped every frame
        hem = {'robe': .10, 'tunic': .52, 'wrap': .34 if seed % 3 else .56, 'port': .74}[dress]; s.NA = 44; s.up = [(1.500, .046, .060, -.020), (1.470, .070, .125, -.018), (1.425, .098, .182, -.012), (1.34, .118, .196, .0), (1.22, .124, .178, .008), (1.10, .114, .152, .010), (1.00, .118, .156, .006)]; s.up = [tuple(np.interp(q, range(7), [r[c_] for r in s.up]) for c_ in range(4)) for q in np.linspace(0, 6, 19)]; s.dn = [1.0 + (hem - 1.0) * q for q in np.linspace(.12, 1, 11)]; nr = len(s.up) + len(s.dn); a = np.arange(s.NA) / s.NA * 2 * np.pi; s.a = a
        f = [(j * s.NA + i, j * s.NA + (i + 1) % s.NA, (j + 1) * s.NA + (i + 1) % s.NA, (j + 1) * s.NA + i) for j in range(nr - 1) for i in range(s.NA)] + [tuple(range(s.NA))[::-1]]; s.body = mesh('body', [(0, 0, 0)] * (nr * s.NA), f, None, False, g); s.P.append(s.body); d = s.body.data; ms = [sk if bare else T, Lg if dress != 'tunic' else T, s.m(sash or 'brown'), s.m(shawl or 'white')]; [d.materials.append(x) for x in ms]; s.fold = np.array([s.R.uniform(0, 6.28) for _ in range(4)]); idx = []
        for j in range(nr - 1):
            for i in range(s.NA):
                z = s.up[j][0] if j < len(s.up) else 0; y = math.sin(a[i]) * (s.up[j][2] if j < len(s.up) else 0); q = 0 if z > 1.09 else 1
                if (j >= len(s.up) or z < 1.10) and j <= len(s.up) and (sash or bare): q = 2 if sash else 1
                if shawl and z > 1.06 and -.075 < (z - 1.27) * .86 - y * 1.0 < .105: q = 3
                idx.append(q)
        d.polygons.foreach_set('material_index', idx + [0]); s.shawl = shawl; s.nr = nr
        if dress == 'port': s.cape = mesh('cape', [(0, 0, 0)] * (9 * 15), [(j * 15 + i, j * 15 + i + 1, (j + 1) * 15 + i + 1, (j + 1) * 15 + i) for j in range(8) for i in range(14)], s.m('black' if top != 'black' else 'brown'), False, g); s.P.append(s.cape)
        h = s.h = group(parent=g, sc=1.07); hc = s.m(hatcol); hair = s.m('#1a1210' if beard != 2 else '#a8a098'); Q = lambda n, rows, m, seg=8, i=1: s.P.append(loft(n, rows, m, seg=seg, n=i, parent=h, smooth=False))
        Q('neck', [(-.015, 0, -.09, .052, .054), (.0, 0, .05, .046, .048)], sk); Q('skull', [(.030, 0, -.012, .034, .030), (.036, 0, .015, .066, .050), (.022, 0, .065, .090, .068), (.008, 0, .125, .102, .078), (-.004, 0, .185, .092, .073), (-.012, 0, .225, .055, .045)], sk, 10); Q('nose', [(.086, 0, .124, .018, .009), (.094, 0, .098, .030, .013), (.096, 0, .078, .036, .017), (.090, 0, .066, .030, .015)], sk, 6); [Q('ear', [(.0, .072 * q, .070, .010, .008), (-.004, .082 * q, .10, .022, .008), (.0, .074 * q, .128, .010, .008)], sk, 6) for q in (1, -1)]; [Q('eye', [(.084, .038 * q, .112, .013, .010), (.084, .038 * q, .092, .013, .010)], s.m('#0c0808'), 6) for q in (1, -1)]; Q('brow', [(.080, -.060, .126, .008, .016), (.098, 0, .129, .008, .020), (.080, .060, .126, .008, .016)], hair, 6)
        if beard: Q('beard', [(.060, 0, -.050, .014, .014), (.064, 0, -.018, .044, .038), (.050, 0, .022, .064, .058), (.026, 0, .060, .060, .073)], hair, 8); Q('lash', [(.090, -.040, .046, .010, .014), (.100, 0, .056, .011, .020), (.090, .040, .046, .010, .014)], hair, 6)
        if hat in ('turban', 'bun', 'cap'): Q('nape', [(-.035, 0, .035, .050, .052), (-.030, 0, .10, .074, .078), (-.024, 0, .165, .084, .080), (-.018, 0, .21, .06, .055)], hair, 8)
        if hat == 'turban':
            for i, (z, r, tl) in enumerate(((.155, .112, .10), (.190, .118, -.12), (.225, .098, .08))): s.P.append(tube('wrap', [(-.010 + r * math.cos(q), r * .92 * math.sin(q), z + tl * .32 * math.sin(q + i * 1.3) * .8 + .012 * math.cos(q)) for q in np.linspace(0, 6.2832, 11)], .034, hc, h, 6, 1))
            Q('crown', [(-.012, 0, .17, .10, .092), (-.014, 0, .262, .070, .064), (-.016, 0, .290, .02, .02)], hc)
        elif hat == 'cap': Q('cap', [(-.010, 0, .168, .118, .108), (-.012, 0, .182, .142, .134), (-.018, .012, .222, .132, .126), (-.026, .02, .246, .06, .06)], hc, 10)
        elif hat == 'bun': Q('hair', [(-.016, 0, .135, .094, .084), (-.018, 0, .205, .084, .075), (-.02, 0, .243, .03, .03)], hair, 10); Q('bun', [(-.095, 0, .115, .02, .02), (-.125, 0, .15, .044, .044), (-.11, 0, .19, .02, .02)], hair, 6)
        elif hat == 'veil': Q('veil', [(-.014, 0, .255, .03, .03), (-.014, 0, .225, .088, .080), (-.022, 0, .13, .112, .100), (-.052, 0, .03, .088, .104), (-.070, 0, -.10, .078, .135), (-.085, 0, -.24, .060, .160)], hc, 10)
        if load: Q('pad', [(-.01, 0, .275, .07, .07), (-.01, 0, .305, .07, .07)], hc); Q('bask', [(-.01, 0, .30, .15, .15), (-.01, 0, .37, .25, .25), (-.01, 0, .46, .29, .29)], s.m('#94683a'), 12); Q('fill', [(-.01, 0, .445, .27, .27), (-.01, 0, .53, .17, .17), (-.01, 0, .585, .03, .03)], load, 10)
        for i, o in enumerate(s.P): o.pass_index = s.id * 32 + min(31, i + 1); o['folk'] = 1
        s.dist = s.R.random(); s.last = None
    def show(s, on):
        for o in s.P: o.hide_render = not on
    def frame(s, t, x, y, z, yaw, dist=0, speed=0, reach=None, lean=0, sway=.0, crouch=0):
        # dist: how far they have walked, which is what turns the feet. reach: {0 or 1: point in their own space}
        g = s.g; k = s.size; g.location = (x, y, z); g.rotation_euler = (0, 0, yaw); go = min(1, speed / .55); S_ = .80 + .42 * speed / k; p0 = dist / k / S_ + s.dist; b = math.sin(t * 1.5 + s.ph); reach = reach or {}; wx = 0
        def legs(p):
            hip = V((0, 0, .938 - .024 * go - .022 * go * math.cos(4 * math.pi * p) - crouch - .05 * s.stoop)); hip.y = .022 * go * math.sin(2 * math.pi * p) + (1 - go) * .018 * math.sin(t * .5 + s.ph) + sway; out = []
            for i, sg in enumerate((1, -1)):
                u = (p + i * .5) % 1; H = hip + V((.018 * sg * go * math.sin(2 * math.pi * p), .086 * sg, 0))
                if u < .60: a = V((S_ * (.30 - u) * go, .075 * sg, .085 + .075 * go * max(0, (u - .40) / .20) ** 2)); pit = .75 * go * max(0, (u - .40) / .20) ** 1.5 - .28 * go * max(0, 1 - u / .09)
                else: w = (u - .60) / .40; e = w * w * (3 - 2 * w); a = V((S_ * (-.30 + .60 * e) * go, .070 * sg, .085 + go * (.075 * (1 - w) + .075 * math.sin(math.pi * w)))); pit = go * (.75 * (1 - w) ** 1.5 - .28 * w ** 3)
                if go < 1: a += V((.05 * sg * (1 - go), .035 * sg * (1 - go), 0))
                a.y += sway * 0; K_, A = ik(H, a, s.l['th'], s.l['sh'], V((1, .10 * sg, 0))); out.append((H, K_, A, pit))
            return hip, out
        hip, L = legs(p0)
        for i, (H, K_, A, pit) in enumerate(L): bone(s.thigh[i], H, K_, V((-1, 0, 0))); bone(s.shin[i], K_, A, V((-1, 0, 0))); s.foot[i].matrix_basis = Matrix.Translation(A) @ Matrix.Rotation(pit, 4, 'Y') @ Matrix.Rotation(.10 * (1, -1)[i], 4, 'Z')
        ca, sa = np.cos(s.a), np.sin(s.a); V_ = []; tw = .13 * go * math.sin(2 * math.pi * p0); ln = .035 * go + lean + s.stoop * .28; dz = hip.z - .925; gk = s.girth; br = .006 * b
        def up(z_, dx=0, dy=0): h = z_ - .95; q = tw * min(1, max(0, h / .45)); X = dx * math.cos(q) - dy * math.sin(q); Y = dx * math.sin(q) + dy * math.cos(q); return V((X + h * math.sin(ln) + .06 * s.stoop * h, Y + hip.y * (1 - .6 * h), .95 + h * math.cos(ln) + dz))
        for z_, rx, ry, ox in s.up:
            c = up(z_); q = tw * min(1, max(0, (z_ - .95) / .45)); w = (gk if z_ < 1.3 else 1) * (1 + br * (z_ > 1.1)); fo = 1 + .035 * np.sin(5 * s.a + s.fold[0]) * (z_ < 1.4) * (s.dress != 'wrap'); X = (ox + rx * w * ca) * fo; Y = ry * w * sa * fo; V_.append(np.stack([c.x + X * math.cos(q) - Y * math.sin(q), c.y + X * math.sin(q) + Y * math.cos(q), np.full(s.NA, c.z)], 1))
        hem = s.dn[-1]; ease_ = {'robe': .034, 'tunic': .050, 'wrap': .026, 'port': .055}[s.dress]
        for j, z_ in enumerate(s.dn):       # cloth hangs from the hips and is pushed out by whichever leg is there
            q = (j + 1) / len(s.dn); Lg = legs(p0 - .055 * q * go)[1] + legs(p0)[1]; zz = z_ + dz * (1 - q * .7); sup = []
            for H, K_, A, _ in Lg:
                if zz > K_.z: f = (H.z - zz) / max(.05, H.z - K_.z); c = H.lerp(K_, min(1, max(0, f)))
                else: f = (K_.z - zz) / max(.05, K_.z - A.z); c = K_.lerp(A, min(1.0, max(0, f)))
                r = .098 * gk * (1 - .30 * q) + ease_ * (.6 + 1.1 * q); sup.append(c.x * ca + c.y * sa + r)
            sup = np.array(sup); r = sup.max(0); r = np.log(np.exp(sup * 26).sum(0)) / 26 * .30 + r * .70; w = max(0, 1 - q * 1.8); r = r * (1 - w) + np.maximum(r, np.sqrt((.118 * gk * ca) ** 2 + (.156 * gk * sa) ** 2)) * w; F = .5 * np.sin(7 * s.a + s.fold[1] + .8 * q) + .35 * np.sin(11 * s.a + s.fold[2] - .6 * q); r = r + F * .024 * q ** .7; cx = -.018 * go * q; V_.append(np.stack([cx + r * ca, hip.y * (1 - q) + r * sa, np.full(s.NA, zz) + .018 * q * np.sin(3 * s.a + s.fold[3])], 1))
        s.body.data.vertices.foreach_set('co', np.concatenate(V_).astype('f').ravel()); s.body.data.update()
        for i, sg in enumerate((1, -1)):
            SH = up(1.405, -.008, .176 * sg); sw = math.sin(2 * math.pi * p0 + (0 if sg > 0 else math.pi)); mode = s.arms if isinstance(s.arms, str) else s.arms[i]; pole = V((-1, .35 * sg, -.25))
            if i in reach: T_ = V(reach[i]); pole = V((-.25, .55 * sg, -1))
            elif mode == 'load' : T_ = up(1.52) + V((.05, .20 * sg, .34)); pole = V((.15, sg, -.25))
            elif mode == 'hip': T_ = up(1.03, .06, .20 * sg); pole = V((-.6, sg, 0))
            elif mode == 'fold': T_ = up(1.17, .20, -.07 * sg); pole = V((-.2, .8 * sg, -1))
            elif mode == 'hold': T_ = up(1.08, .24, .06 * sg); pole = V((-.3, .7 * sg, -1))
            else: T_ = SH + V((.045 - .235 * sw * go * .8 + .01 * b, .055 * sg, -.525 + .045 * abs(sw) * go + .03 * max(0, -sw) * go))
            E, W_ = ik(SH, V(T_), s.l['ua'], s.l['fa'], pole); bone(s.ua[i], SH, E, V((0, sg, 0)) if abs((E - SH).normalized().z) > .9 else V((0, 0, 1))); bone(s.fa[i], E, W_, V((0, 0, 1)) if abs((W_ - E).normalized().z) < .9 else V((-1, 0, 0))); s.hd[i].matrix_basis = s.fa[i].matrix_basis @ Matrix.Translation((s.l['fa'] - .02, 0, 0)) @ Matrix.Rotation(.12, 4, 'Y')
        n = up(1.545, -.004); s.h.location = n; s.h.rotation_euler = (.02 * math.sin(t * .7 + s.ph), s.nod + .02 * b - .02, s.look + .06 * math.sin(t * .45 + s.ph))
        if s.dress == 'port':
            v = []
            for j in range(9):
                q = j / 8; z_ = 1.475 - .70 * q; c = up(z_) if z_ > .95 else V((up(.95).x - .02, hip.y, z_ + dz)); r = .095 + .13 * min(1, q * 4) + .05 * q
                for i in range(15): th = 1.25 + (5.03 - 1.25) * i / 14; f = 1 + .09 * q * math.sin(th * 6 + s.ph); v.append((c.x - .015 - .05 * q * go + r * .80 * math.cos(th) * f - .03 * q, c.y + r * 1.02 * math.sin(th) * f + .012 * q * math.sin(t * 2 + th), c.z))
            s.cape.data.vertices.foreach_set('co', np.array(v, 'f').ravel()); s.cape.data.update()
class Walker:       # goes along a list of points, turning smoothly, and drives the feet by the distance covered
    def __init__(s, f, pts, speed, start=0, z=lambda x, y: 0): s.f, s.v, s.s0, s.z = f, speed, start, z; P = spline([tuple(p) for p in pts], 24); s.P = np.array(P); s.d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(s.P, axis=0).T))])
    def frame(s, t, **k):
        d = s.s0 + s.v * t; on = 0 <= d <= s.d[-1]; s.f.show(on)
        if not on: return
        x, y = (np.interp(d, s.d, s.P[:, i]) for i in (0, 1)); a = [np.interp(min(d + e, s.d[-1]), s.d, s.P[:, i]) for e in (-.25, .25) for i in (0, 1)]; s.f.frame(t, x, y, s.z(x, y), math.atan2(a[3] - a[1], a[2] - a[0]), d, s.v, **k)
def ids_on():       # a second picture: which body part each pixel belongs to, 0 for scenery
    m = bpy.data.materials.new('who'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); i = S(t, t.nodes.new('ShaderNodeObjectInfo').outputs['Object Index']); em = t.nodes.new('ShaderNodeEmission'); c = t.nodes.new('ShaderNodeCombineColor'); put(t, i.m('MODULO', 64) / 63, c.inputs[0]); put(t, (i / 64).m('FLOOR') / 63, c.inputs[1]); t.links.new(c.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
def tag_all():      # everything gets a number: people as before, water 4095, spray 4094, the rift 4093, ropes 3800 up, other things 2048 up, sky 0
    for i, o in enumerate(sorted((o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and not o.get('folk')), key=lambda o: o.name)):
        n = (o.active_material.name if o.active_material else '').split('.')[0]; b = o.name.split('.')[0]; o.pass_index = 4095 if n == 'water' or b in ('sea', 'water') else 4093 if n in ('riftm', 'crack') else 4094 if b == 'bits' or n in ('dust', 'spray', 'comet', 'trail') else 3800 + i % 200 if n == 'rope' or b in ('stay', 'sheet', 'haul') else 2048 + i % 1700
def shoot_ids(m, path):
    if os.environ.get('SHARP'): tag_all()
    s = bpy.context.scene; v = bpy.context.view_layer; e = s.eevee; bg = next(n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND').inputs[1]; ln = bg.links[0].from_socket if bg.links else None; cam = s.camera.data; keep = (e.taa_render_samples, s.render.filter_size, s.view_settings.view_transform, bg.default_value, e.use_raytracing, cam.dof.use_dof)
    if ln: s.world.node_tree.links.remove(bg.links[0])
    bg.default_value = 0; v.material_override = m; e.taa_render_samples = 1; s.render.filter_size = .01; s.view_settings.view_transform = 'Raw'; e.use_raytracing = False; cam.dof.use_dof = False; s.render.filepath = path; bpy.ops.render.render(write_still=True); v.material_override = None; e.taa_render_samples, s.render.filter_size, s.view_settings.view_transform, bg.default_value, e.use_raytracing, cam.dof.use_dof = keep
    if ln: s.world.node_tree.links.new(ln, bg)
