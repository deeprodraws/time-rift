# The harbour for the drawn heroes: a camera that ends locked to the game screen, lit by the rift itself.
#   blender -b --factory-startup -P scene.py -- OUT first last [step]     (uses the graphics card)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from folk3d import *
start(); sd = (-.42, 1, .05); air = Air('#3f2f5e', '#ff8a66', sd, 520, 5, 1.0); C = V((16, 210, 43))
sky(air, '#0e1036', '#43306e', '#2a2250', '#e07a78', cover=.56, soft=.15, scale=.55, stars=.7, height=.12, lit_k=4.5, rift=(C, '#a04cf0', 34))
wm = water('#0c1a3a', '#28527e', '#e6d0f0', .07, (-.3, .5), .7, 1.5, 1.0, .8); sea = Sea(15, math.radians(-85), 24, .55, shortest=.7, chop=.8, spread=.6).build(wm, near=3, far=9000, fov=1.7); k = Kit(.5, 9)
L = sun((.42, -1, -.12), 2.0, '#ff9a78', .05); L.data.specular_factor = 0; f = sun((.3, .8, -.6), .55, '#7a7ad0', .8); f.data.specular_factor = .1
F = [(ship(k, 'full', crew=4 if i == 0 else 0, light=120 if i < 2 else 0, seed=i, billow=.55, rig=i < 3), p) for i, p in enumerate(((-21, 68, 232), (36, 104, 318), (-47, 140, 240), (-17, 165, 225)))]
sand = mat('sand', '#6a4a4a', .95, col2='#8a6458', scale=.9, bump=.6, bscale=5); nx, ny = 160, 70; zb = lambda x, y: 1.35 - .075 * (y + 2.2 * math.sin(x * .09)) - .0009 * y * abs(y) + .10 * mnoise.fractal(V((x * .3, y * .3, 0)), 1, 2, 5); mesh('beach', [(-60 + 120 * i / nx, -6 + 40 * j / ny, zb(-60 + 120 * i / nx, -6 + 40 * j / ny)) for i in range(nx + 1) for j in range(ny + 1)], [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], sand)
leaf = mat('leaf', '#16202a', .7, col2='#24343a', scale=3); trunk = mat('trunk', '#2a2028', .9, col2='#3a2c34', scale=6); PL = [palm(h, trunk, leaf, i + 3, group((x, y, zb(x, y))), lean=le, L=4.2) for i, (x, y, h, le) in enumerate(((-9.6, 13, 10.5, 2.4), (-13, 18, 8.5, 2), (13.2, 16, 9.5, 2.2), (17, 22, 11, 2.5), (-19, 21, 11, 2)))]
wood = planks('wood', '#2a1a16', '#5a3c2c', .2, 2)      # a beached rowing boat
def boat(x, y, a):
    g = group((x, y, zb(x, y) + .05), a); vs = []; n = 16
    for i in range(n + 1): u = i / n; w = .75 * math.sin(math.pi * (.06 + .88 * u)) ** .7; z = .62 + .35 * (2 * u - 1) ** 2; vs += [(u * 4.6 - 2.3, w, z), (u * 4.4 - 2.2, w * .75, .22 + .1 * (2 * u - 1) ** 2), (u * 4.2 - 2.1, 0, .06 + .1 * (2 * u - 1) ** 2), (u * 4.4 - 2.2, -w * .75, .22 + .1 * (2 * u - 1) ** 2), (u * 4.6 - 2.3, -w, z)]
    o = mesh('boat', vs, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(n) for j in range(4)], wood, True, g); o.modifiers.new('t', 'SOLIDIFY').thickness = .07; [box('seat', (x_, 0, .5), (.28, 1.25, .06), wood, g) for x_ in (-1, .1, 1.1)]; [tube('oar', [(-1.6, .3 * s, .62), (2.6, .55 * s, .80)], .03, wood, g, 6, 1) for s in (1, -1)]
boat(-6.2, 11.0, 63); boat(8.4, 12.2, 112)
# the rift: a torn slit with a white-hot edge, a churning violet inside, and cracks running out of it
rnd = random.Random(9)
rm = bpy.data.materials.new('riftm'); rm['nofog'] = 1; rm.use_nodes = True; t = rm.node_tree; t.nodes.remove(t.nodes['Principled BSDF']); a = new(t, 'ShaderNodeAttribute', attribute_name='edge'); e = S(t, a.outputs['Fac']); g_ = t.nodes.new('ShaderNodeTexCoord'); P = S(t, g_.outputs['Object']); T = value(t, 'time'); x, y, z = sep(t, P.k)
n = noi(t, comb(t, x * 1.25 + T * 2, T * 2.5, z * .62 - T * 9), .085, 4, .55, dist=2.6); col = mix(t, '#12063a', '#7a2ee8', n.smooth(.34, .58)); col = mix(t, col, '#ff8ae8', n.smooth(.55, .72)); deep = (e + (n - .5) * 1.1).smooth(.26, .02); col = mix(t, col, '#d890f8', deep); col = mix(t, col, '#fffaff', (e + (n - .5) * .9).smooth(.07, -.06)); hot = (e + (n - .5) * .3).smooth(.76, .92); col = mix(t, col, '#ff9af0', hot); col = mix(t, col, '#ffffff', (e + (n - .5) * .12).smooth(.88, .97))
em = t.nodes.new('ShaderNodeEmission'); put(t, col, em.inputs[0]); em.inputs[1].default_value = 1.0; t.links.new(em.outputs[0], t.nodes['Material Output'].inputs[0])
H, N = 41, 90; jag = []
for side in range(3):      # big torn teeth of uneven size, with a little fray on them
    ks = [0]; v = [0]
    while ks[-1] < N: ks.append(ks[-1] + rnd.choice((7, 10, 14, 18))); v.append((1 if len(ks) % 2 else -1) * rnd.uniform(.2, 1.1))
    jag.append([float(np.interp(i, ks, v)) + rnd.uniform(-.03, .03) for i in range(N + 1)])
rift = mesh('rift', [(0, 0, 0)] * (5 * (N + 1)), [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(N) for j in range(4)], rm, False); rift.location = C; ea = rift.data.attributes.new('edge', 'FLOAT', 'POINT'); ea.data.foreach_set('value', np.tile([1, .72, 0, .72, 1], N + 1).astype('f'))
cm = mat('crack', '#ffd0ff', emit=9); cm['nofog'] = 1; cracks = []
for i in range(13):
    s = 1 if i % 2 else -1; z0 = -32 + i * 5.4; p = V((s * 4, 0, z0)); b = [p.copy()]; an = rnd.uniform(-.5, .8)
    for j in range(rnd.randint(5, 9)): an += rnd.uniform(-.7, .7) * (.9 if j else 0); p = p + V((s * math.cos(an), 0, math.sin(an))) * rnd.uniform(2, 5); b.append(p.copy()); 
    o = tube('crack', b, .42, cm, None, 4, 1, .04); o.location = C + V((0, 1, 0)); cracks.append((o, s, z0, rnd.random()))
glow = point(tuple(C + V((0, -12, -8))), 0, '#b26aff', 9); glow2 = point((3, 60, 34), 0, '#b26aff', 8); glow.data.specular_factor = glow2.data.specular_factor = .05
cmt = mat('comet', '#fff0ff', emit=14); cmt['nofog'] = 1; tail = mat('tail', '#c77aff', emit=5); tail['nofog'] = 1; CB, TB = Bits(cmt), Bits(tail); land = [(-2.7, 12.6), (-.9, 11.6), (1.0, 12.0), (2.8, 12.9)]; T0_ = [7.05, 6.7, 6.9, 7.2]; pl = point((0, 11.5, 2.2), 0, '#d9a0ff', 1); rr = np.random.default_rng(2); q0 = rr.random((900, 5)); fog_all(air); cam = camera((0, 0, 2.6), (0, 60, 12), 26); OPEN = 3.0

from bpy_extras.object_utils import world_to_camera_view as wv
def view(k): k = 1 - ease(k); cam_set(cam, V((.4 - 1.4 * k, -1.8 - 3.5 * k, 2.3 + .5 * k)), V((4.95, 60, 4.96 + .8 * k)), 28 - 2.5 * k)
def on_sand(px, py):
    view(1); bpy.context.view_layer.update(); x, y = 0, 11
    for _ in range(60):
        q = wv(bpy.context.scene, cam, V((x, y, zb(x, y)))); x += (px / 480 - q[0]) * 14; y += ((1 - py / 270) - q[1]) * 40
    return x, y
SPOT = [on_sand(px, 214) for px in (136, 208, 304, 376)]; LAND = [OPEN + n / 12 - .25 for n in (33, 31, 29, 35)]; print('SPOT', SPOT, 'zmid', [round(v, 3) for v in wv(bpy.context.scene, cam, C)])
PL_ = [point((0, 0, 0), 0, '#e0b0ff', .4) for _ in SPOT]
def update(t, f):
    hulls = []; down = 0
    for i, ((h, s_, ff), (x, y, a)) in enumerate(F):
        ya = math.radians(a); p, r = sea.ride(x, y, ya, t, 9, 3, 0, 9, .9); h.location = p; h.rotation_euler = r; flap(ff, s_, t, i, .5); d = ease((t - 2.2 - .3 * i) / 2.2)
        for e in s_: e.scale = (e.scale[0] * (1 - .8 * d), 1, 1 - .93 * d)
    o = max(0, t - OPEN); w = 0 if t < OPEN else (.10 + .90 * ease(o / 1.5) + .12 * math.exp(-o * 2) * math.sin(o * 14)); hh = ease((t - OPEN + .25) / .7); vs = []
    for i in range(N + 1):
        u = i / N * 2 - 1; half = max(0, 1 - abs(u) ** 1.7); off = 6.5 * jag[2][i] * half ** .5 * (.4 + .6 * w) + 4 * math.sin(u * 2.6); off *= hh ** 1.5; wob = .6 * math.sin(t * 7 + i * .9)
        for sx in (-1, -.72, 0, .72, 1): j = jag[0 if sx < 0 else 1][i]; hw = (24 * w * half ** .8 + .5) * (1 + (.30 if sx < 0 else .22) * j) + wob * w * half; vs.append((off + sx * max(.75 * hh, hw), 0, u * H * hh))
    rift.data.vertices.foreach_set('co', np.array(vs, 'f').ravel()); rift.data.update(); rift.hide_render = hh <= 0
    for ob, s, z0, ph in cracks: q = ease((o - .15 - ph * .5) / .5); ob.scale = (max(.001, q), 1, 1); ob.location = C + V((s * 16 * w * max(0, 1 - abs(z0 / H) ** 1.7) - s * 4 * q, 1, 0)); ob.hide_render = q <= 0 or math.sin(t * (17 + 9 * ph) + ph * 40) < -.55
    pw = w * (1 + .10 * math.sin(t * 9) + .06 * math.sin(t * 23)) + 1.6 * math.exp(-max(0, o) * 3.5) * (o > 0); glow.data.energy = 1.3e6 * pw; glow2.data.energy = 1.5e5 * pw; bpy.context.scene.world.node_tree.nodes['rift'].outputs[0].default_value = .8 * pw
    view(f / 32)
    def ring(X, Y, Z, fo): 
        d = np.hypot(X - C.x, Y - C.y); s_ = 46 * o; g = np.exp(-((d - s_) / (5 + s_ * .05)) ** 2) * (o > 0) * math.exp(-o * .45); edge = np.clip(1 - np.abs(Y - 16.6 + 1.4 * np.sin(X * .23) + .8 * np.sin(X * .61 + t) + 1.0 * math.sin(t * 1.1)) / 1.1, 0, 1); return Z + g * 2.0, np.maximum(np.maximum(fo, g * .9), edge)
    sea.frame(t, cam.location, cam.matrix_basis.to_3x3() @ V((0, 0, -1)), (.55, .9), hulls, ring); cp, cr, tp, tr = [], [], [], []
    for i, (p, (lx, ly), t1) in enumerate(zip(PL_, SPOT, LAND)):
        u = 1 - (t1 - t) / .95; p.location = C.lerp(V((lx, ly, zb(lx, ly) + 1.6)), max(0, min(1, u)) ** 1.25) + V((0, 0, 24 * math.sin(math.pi * max(0, min(1, u))) * .4))
        p.data.energy = (2500 + 900 * (1 - u) * 30) * (0 < u < 1) + 2600 * math.exp(-(t - t1) * 3.2) * (t >= t1)
    tick(t)
a_ = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(a_[0], exist_ok=True); bpy.context.scene.render.image_settings.compression = 15
for f in range(int(a_[1]), int(a_[2]) + 1, int(a_[3]) if len(a_) > 3 else 1):      # frame 5 is the first beat of the tear, 12 a second
    update(OPEN + (f - 5) / 12 - .25, f); bpy.context.scene.render.filepath = f'{a_[0]}/bg_{f:03d}.png'; bpy.ops.render.render(write_still=True)
