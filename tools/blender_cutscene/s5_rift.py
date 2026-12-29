# Shot 5: dusk over the harbour. The sails come down, the sky splits, the heroes fall to the beach.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(); sd = (-.42, 1, .05); air = Air('#3f2f5e', '#ff8a66', sd, 520, 5, 1.0); C = V((16, 210, 43))
sky(air, '#0e1036', '#43306e', '#2a2250', '#e07a78', cover=.56, soft=.15, scale=.55, stars=.7, height=.12, lit_k=4.5, rift=(C, '#a04cf0', 34))
wm = water('#0c1a3a', '#28527e', '#e6d0f0', .07, (-.3, .5), .7, 1.5, 1.0, .8); sea = Sea(15, math.radians(-85), 24, .55, shortest=.7, chop=.8, spread=.6).build(wm, near=3, far=9000, fov=1.7); k = Kit(.5, 9)
L = sun((.42, -1, -.12), 2.0, '#ff9a78', .05); L.data.specular_factor = 0; f = sun((.3, .8, -.6), .55, '#7a7ad0', .8); f.data.specular_factor = .1
F = [(ship(k, 'full', crew=4 if i == 0 else 0, light=120 if i < 2 else 0, seed=i, billow=.55, rig=i < 3), p) for i, p in enumerate(((-21, 68, 232), (36, 104, 318), (-47, 140, 240), (4, 165, 225)))]
sand = mat('sand', '#6a4a4a', .95, col2='#8a6458', scale=.9, bump=.6, bscale=5); nx, ny = 160, 70; zb = lambda x, y: 1.35 - .075 * (y + 2.2 * math.sin(x * .09)) - .0009 * y * abs(y) + .10 * mnoise.fractal(V((x * .3, y * .3, 0)), 1, 2, 5); mesh('beach', [(-60 + 120 * i / nx, -6 + 40 * j / ny, zb(-60 + 120 * i / nx, -6 + 40 * j / ny)) for i in range(nx + 1) for j in range(ny + 1)], [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], sand)
leaf = mat('leaf', '#16202a', .7, col2='#24343a', scale=3); trunk = mat('trunk', '#2a2028', .9, col2='#3a2c34', scale=6); PL = [palm(h, trunk, leaf, i + 3, group((x, y, zb(x, y))), lean=le, L=4.2) for i, (x, y, h, le) in enumerate(((-9.6, 13, 10.5, 2.4), (-13, 18, 8.5, 2), (13.2, 16, 9.5, 2.2), (17, 22, 11, 2.5), (-19, 21, 11, 2)))]
wood = planks('wood', '#2a1a16', '#5a3c2c', .2, 2)      # a beached rowing boat
def boat(x, y, a):
    g = group((x, y, zb(x, y) + .05), a); vs = []; n = 16
    for i in range(n + 1): u = i / n; w = .75 * math.sin(math.pi * (.06 + .88 * u)) ** .7; z = .62 + .35 * (2 * u - 1) ** 2; vs += [(u * 4.6 - 2.3, w, z), (u * 4.4 - 2.2, w * .75, .22 + .1 * (2 * u - 1) ** 2), (u * 4.2 - 2.1, 0, .06 + .1 * (2 * u - 1) ** 2), (u * 4.4 - 2.2, -w * .75, .22 + .1 * (2 * u - 1) ** 2), (u * 4.6 - 2.3, -w, z)]
    o = mesh('boat', vs, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(n) for j in range(4)], wood, True, g); o.modifiers.new('t', 'SOLIDIFY').thickness = .07; [box('seat', (x_, 0, .5), (.28, 1.25, .06), wood, g) for x_ in (-1, .1, 1.1)]; [tube('oar', [(-1.6, .3 * s, .62), (2.6, .55 * s, .80)], .03, wood, g, 6, 1) for s in (1, -1)]
boat(-6.2, 11.0, 63); boat(8.4, 12.2, 112)
# the rift: a torn slit with a white-hot edge, a churning violet inside, and cracks running out of it
rm = bpy.data.materials.new('riftm'); rm['nofog'] = 1; rm.use_nodes = True; t = rm.node_tree; t.nodes.remove(t.nodes['Principled BSDF']); a = new(t, 'ShaderNodeAttribute', attribute_name='edge'); e = S(t, a.outputs['Fac']); g_ = t.nodes.new('ShaderNodeTexCoord'); P = S(t, g_.outputs['Object']); T = value(t, 'time'); x, y, z = sep(t, P.k)
n = noi(t, comb(t, x * 1.8 + T * 3, T * 1.5, z * .55 - T * 6), .10, 7, .62, dist=1.6); col = mix(t, '#12063a', '#7a2ee8', n.smooth(.34, .58)); col = mix(t, col, '#ff8ae8', n.smooth(.55, .72)); v = new(t, 'ShaderNodeTexVoronoi'); put(t, P, v.inputs['Vector']); v.inputs['Scale'].default_value = .30; col = mix(t, col, '#ffffff', S(t, v.outputs['Distance']).smooth(.16, .06)); hot = (e + (n - .5) * .5).smooth(.62, .90); col = mix(t, col, '#ff9af0', hot); col = mix(t, col, '#ffffff', (e + (n - .5) * .25).smooth(.80, .97)); em = t.nodes.new('ShaderNodeEmission'); put(t, col, em.inputs[0]); put(t, hot * 2.4 + 1.0, em.inputs[1]); t.links.new(em.outputs[0], t.nodes['Material Output'].inputs[0])
H, N = 41, 90; rnd = random.Random(9); jag = [[rnd.uniform(-1, 1) for _ in range(N + 1)] for _ in range(3)]; rift = mesh('rift', [(0, 0, 0)] * (5 * (N + 1)), [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(N) for j in range(4)], rm, False); rift.location = C; ea = rift.data.attributes.new('edge', 'FLOAT', 'POINT'); ea.data.foreach_set('value', np.tile([1, .72, 0, .72, 1], N + 1).astype('f'))
cm = mat('crack', '#ffd0ff', emit=9); cm['nofog'] = 1; cracks = []
for i in range(13):
    s = 1 if i % 2 else -1; z0 = -32 + i * 5.4; p = V((s * 4, 0, z0)); b = [p.copy()]; an = rnd.uniform(-.5, .8)
    for j in range(rnd.randint(5, 9)): an += rnd.uniform(-.7, .7) * (.9 if j else 0); p = p + V((s * math.cos(an), 0, math.sin(an))) * rnd.uniform(2, 5); b.append(p.copy()); 
    o = tube('crack', b, .34, cm, None, 4, 1, .04); o.location = C + V((0, 1, 0)); cracks.append((o, s, z0, rnd.random()))
glow = point(tuple(C + V((0, -12, -8))), 0, '#b26aff', 9); glow2 = point((3, 60, 34), 0, '#b26aff', 8); glow.data.specular_factor = glow2.data.specular_factor = .05
cmt = mat('comet', '#fff0ff', emit=14); cmt['nofog'] = 1; tail = mat('tail', '#c77aff', emit=5); tail['nofog'] = 1; CB, TB = Bits(cmt), Bits(tail); land = [(-2.7, 12.6), (-.9, 11.6), (1.0, 12.0), (2.8, 12.9)]; T0_ = [7.05, 6.7, 6.9, 7.2]; pl = point((0, 11.5, 2.2), 0, '#d9a0ff', 1); rr = np.random.default_rng(2); q0 = rr.random((900, 5)); fog_all(air); cam = camera((0, 0, 2.6), (0, 60, 12), 26); OPEN = 3.0
def c5a(t, u): cam_set(cam, V((-3.5 + 2.6 * u, -4.5, 3.1)) + hand(t, .01), V((-19 + 2.5 * u, 66, 9.6)), 52)
def c5b(t, u): e = ease(u * 1.3); c = V((3.0, 50, 0)); c.z = float(sea.at(c.x, c.y, t)[2]) + 1.0; k_ = math.exp(-max(0, t - OPEN) * 2) * (t > OPEN); cam_set(cam, c + hand(t * 3, .03 + .30 * k_), V((8 + 7 * e, 210, 30 + 30 * e)), 19, -.12 + .10 * u)
def c5c(t, u): e = ease(u); cam_set(cam, V((.4, -5.4 + 3.6 * e, 2.05 + .25 * e)) + hand(t, .012), V((3.5 + 2.6 * e, 60, 11.2 - 3.8 * e)), 25 + 3 * e)
CUTS = {'s5a': (44, .3, c5a), 's5b': (32, 2.75, c5b), 's5c': (84, 5.0, c5c)}
def update(t, f, cut, camf, uu):
    hulls = []; down = ease((t - .5) / 2.6)
    for i, ((h, s_, ff), (x, y, a)) in enumerate(F):
        ya = math.radians(a); p, r = sea.ride(x, y, ya, t, 9, 3, 0, 9, .9); h.location = p; h.rotation_euler = r; flap(ff, s_, t, i, .5); d = ease((t - .3 - .35 * i) / 2.4)
        for e in s_: e.scale = (e.scale[0] * (1 - .8 * d), 1, 1 - .93 * d)
    o = max(0, t - OPEN); w = 0 if t < OPEN else (.10 + .90 * ease(o / 1.5) + .12 * math.exp(-o * 2) * math.sin(o * 14)); hh = 0 if t < OPEN - .25 else ease((t - OPEN + .25) / .7); vs = []
    for i in range(N + 1):
        u = i / N * 2 - 1; half = max(0, 1 - abs(u) ** 1.7); off = 2.6 * jag[2][i // 6 * 6 % N] * half * .7 + 3 * math.sin(u * 3); wob = .6 * math.sin(t * 7 + i * .9)
        for sx, ed in ((-1, 1), (-.72, .72), (0, 0), (.72, .72), (1, 1)): j = jag[0 if sx < 0 else 1][i]; hw = (17 * w * half ** .8 + (.5 if hh else 0)) * (1 + .28 * j) + wob * w * half; vs.append((off + sx * max(.15 * hh, hw), 0, u * H * hh))
    rift.data.vertices.foreach_set('co', np.array(vs, 'f').ravel()); rift.data.update(); rift.hide_render = hh <= 0
    for ob, s, z0, ph in cracks: q = ease((o - .15 - ph * .5) / .5); ob.scale = (max(.001, q), 1, 1); ob.location = C + V((s * 13 * w * max(0, 1 - abs(z0 / H) ** 1.7) - s * 4 * q, 1, 0)); ob.hide_render = q <= 0 or math.sin(t * (17 + 9 * ph) + ph * 40) < -.55
    pw = w * (1 + .10 * math.sin(t * 9) + .06 * math.sin(t * 23)) + 1.6 * math.exp(-max(0, o) * 3.5) * (o > 0); glow.data.energy = 1.3e6 * pw; glow2.data.energy = 1.5e5 * pw; bpy.context.scene.world.node_tree.nodes['rift'].outputs[0].default_value = .8 * pw
    camf(t, uu)
    def ring(X, Y, Z, fo): 
        d = np.hypot(X - C.x, Y - C.y); s_ = 46 * o; g = np.exp(-((d - s_) / (5 + s_ * .05)) ** 2) * (o > 0) * math.exp(-o * .45); edge = np.clip(1 - np.abs(Y - 16.6 + 1.4 * np.sin(X * .23) + .8 * np.sin(X * .61 + t) + 1.0 * math.sin(t * 1.1)) / 1.1, 0, 1); return Z + g * 2.0, np.maximum(np.maximum(fo, g * .9), edge)
    sea.frame(t, cam.location, cam.matrix_basis.to_3x3() @ V((0, 0, -1)), (.55, .9), hulls, ring); cp, cr, tp, tr = [], [], [], []
    for i, ((lx, ly), t1) in enumerate(zip(land, T0_)):
        b = V((lx, ly, zb(lx, ly) + .8)); u = (t - t1 + 1.15) / 1.15; A = C + V((i * 2 - 3, 0, -6)); at = lambda q: A.lerp(b, q ** 1.15) + V((0, 0, 26 * math.sin(math.pi * q) * (1 - q * .3)))
        if 0 < u < 1:
            cp.append(tuple(at(u))); cr.append(.20 + 1.2 * (1 - u))
            for j in range(46): q = u - j * .0085; (tp.append(tuple(at(q) + V((rr.normal(0, .02), 0, rr.normal(0, .02))) * j * (1.4 - u))), tr.append((.17 + 1.1 * (1 - q)) * (1 - j / 46))) if q > 0 else None
        s = t - t1
        if 0 <= s < 1.5:
            q = q0[i * 200:i * 200 + 200]; an = q[:, 0] * 6.283; v = 1.5 + 4 * q[:, 1]; X = np.stack([b.x + np.cos(an) * v * s, b.y + np.sin(an) * v * s, b.z - .7 + (2 + 5 * q[:, 2]) * s - 4.9 * s * s], 1); ok = X[:, 2] > b.z - .8; tp += [tuple(z_) for z_ in X[ok]]; tr += list((.018 + .035 * q[ok, 3]) * (1.5 - s))
    CB.set(np.array(cp).reshape(-1, 3), cr); TB.set(np.array(tp).reshape(-1, 3), tr); pl.data.energy = 900 * sum(math.exp(-(t - t1) * 2.6) for t1 in T0_ if t >= t1); tick(t)
    if cut == 's5c': from bpy_extras.object_utils import world_to_camera_view as wv; bpy.context.view_layer.update(); print('FEET', f, [(round(wv(bpy.context.scene, cam, V((x, y, zb(x, y))))[0] * 480, 1), round(270 - wv(bpy.context.scene, cam, V((x, y, zb(x, y))))[1] * 270, 1)) for x, y in land])
play(CUTS, update, bool(os.environ.get('SHARP')))
