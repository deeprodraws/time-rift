# The rift on its own, on a see-through background, lined up 1:1 with the 480x270 game screen.
#   blender -b --factory-startup -t 4 -P rift.py -- OUT rift|comet first last [step]
# Runs on the processor (Cycles, light-only), so it never takes a graphics card slot.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from lib import *
a_ = sys.argv[sys.argv.index('--') + 1:]; OUT, LAYER, F0, F1 = a_[0], a_[1], int(a_[2]), int(a_[3]); STEP = int(a_[4]) if len(a_) > 4 else 1
start(960, 540); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 4; c.use_adaptive_sampling = c.use_denoising = False; c.max_bounces = 0
s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; os.makedirs(OUT, exist_ok=True)
PX = 76 / 41; RX, RY = 240, 80; at_px = lambda x, y, d=0: V(((x - RX) / PX, d, (RY - y) / PX))
cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = 480 / PX; cd.clip_end = 900; cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; cam.location = at_px(240, 135, -300); cam.rotation_euler = (math.pi / 2, 0, 0)
FPS, OPEN = 12, .25; LAND = [(208, 214, 31/12-.25), (376, 214, 35/12-.25), (136, 214, 33/12-.25), (304, 214, 29/12-.25)]; FLY = .95      # x, y on screen, landing time after the tear
def smooth(k): k = max(0, min(1, k)); return k * k * (3 - 2 * k)
rnd = random.Random(9); rr = np.random.default_rng(2)
if LAYER == 'rift':
    rm = bpy.data.materials.new('riftm'); rm.use_nodes = True; t = rm.node_tree; t.nodes.remove(t.nodes['Principled BSDF']); a = new(t, 'ShaderNodeAttribute', attribute_name='edge'); e = S(t, a.outputs['Fac']); g_ = t.nodes.new('ShaderNodeTexCoord'); P = S(t, g_.outputs['Object']); T = value(t, 'time'); x, y, z = sep(t, P.k)
    n = noi(t, comb(t, x * 1.25 + T * 2, T * 2.5, z * .62 - T * 9), .085, 4, .55, dist=2.6); col = mix(t, '#12063a', '#7a2ee8', n.smooth(.34, .58)); col = mix(t, col, '#ff8ae8', n.smooth(.55, .72)); deep = (e + (n - .5) * 1.1).smooth(.42, .05); col = mix(t, col, '#d890f8', deep); col = mix(t, col, '#fffaff', (e + (n - .5) * .9).smooth(.20, .02)); hot = (e + (n - .5) * .5).smooth(.62, .90); col = mix(t, col, '#ff9af0', hot); col = mix(t, col, '#ffffff', (e + (n - .5) * .25).smooth(.80, .97))
    em = t.nodes.new('ShaderNodeEmission'); put(t, col, em.inputs[0]); t.links.new(em.outputs[0], t.nodes['Material Output'].inputs[0])
    H, N = 41, 90; jag = []
    for side in range(3):      # big torn teeth of uneven size, with a little fray on them
        ks = [0]; v = [0]
        while ks[-1] < N: ks.append(ks[-1] + rnd.choice((3, 5, 8, 12, 16))); v.append((1 if len(ks) % 2 else -1) * rnd.uniform(.2, 1.1))
        jag.append([float(np.interp(i, ks, v)) + rnd.uniform(-.10, .10) for i in range(N + 1)])
    rift = mesh('rift', [(0, 0, 0)] * (5 * (N + 1)), [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(N) for j in range(4)], rm, False); ea = rift.data.attributes.new('edge', 'FLOAT', 'POINT'); ea.data.foreach_set('value', np.tile([1, .72, 0, .72, 1], N + 1).astype('f'))
    cm = mat('crack', '#ffd0ff', emit=3); cracks = []
    for i in range(13):
        sg = 1 if i % 2 else -1; z0 = -32 + i * 5.4; p = V((sg * 4, 0, z0)); b = [p.copy()]; an = rnd.uniform(-.5, .8)
        for j in range(rnd.randint(5, 9)): an += rnd.uniform(-.7, .7) * (.9 if j else 0); p = p + V((sg * math.cos(an), 0, math.sin(an))) * rnd.uniform(2, 5); b.append(p.copy())
        cracks.append((tube('crack', b, .42, cm, None, 4, 1, .06), sg, z0, rnd.random()))
    def update(t):
        o = max(0, t); w = 0 if t < 0 else (.10 + .90 * smooth(o / 1.5) + .12 * math.exp(-o * 2) * math.sin(o * 14)); hh = smooth((t + OPEN) / .7); vs = []
        for i in range(N + 1):
            u = i / N * 2 - 1; half = max(0, 1 - abs(u) ** 1.7); off = 6.5 * jag[2][i] * half ** .5 * (.4 + .6 * w) + 4 * math.sin(u * 2.6); off *= hh ** 1.5; wob = .6 * math.sin(t * 7 + i * .9)
            for sx in (-1, -.72, 0, .72, 1): j = jag[0 if sx < 0 else 1][i]; hw = (21 * w * half ** .8 + .5) * (1 + (.30 if sx < 0 else .22) * j) + wob * w * half; vs.append((off + sx * max(.75 * hh, hw), 0, u * H * hh))
        rift.data.vertices.foreach_set('co', np.array(vs, 'f').ravel()); rift.data.update(); T.t.nodes['time'].outputs[0].default_value = t
        for ob, sg, z0, ph in cracks: q = smooth((o - .15 - ph * .5) / .5); ob.scale = (max(.001, q), 1, 1); ob.location = (sg * 16 * w * max(0, 1 - abs(z0 / H) ** 1.7) - sg * 4 * q, 1, 0); ob.hide_render = q <= 0 or math.sin(t * (17 + 9 * ph) + ph * 40) < -.55
else:
    ico = lambda name, col: mat(name, col, emit=1)
    mats = [ico('w', '#fff4ff'), ico('p', '#e6a8ff'), ico('v', '#a04cf0')]; balls = []
    for m in mats:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2); o = bpy.context.object; o.data.materials.append(m); o.hide_render = True; balls.append(o)
    pool = []; q0 = rr.random((400, 5))
    def put_ball(k, p, r): o = bpy.data.objects.new('b', balls[k].data); o.location = p; o.scale = (r, r, r); s.collection.objects.link(o); pool.append(o)
    def update(t):
        while pool: bpy.data.objects.remove(pool.pop())
        for i, (lx, ly, t1) in enumerate(LAND):
            A, B = V((i * 2 - 3, 0, -4)), at_px(lx, ly - 14); u = 1 - (t1 - t) / FLY; path = lambda q: A.lerp(B, q ** 1.25) + V((0, 0, 24 * math.sin(math.pi * q) * (1 - q * .3)))
            if 0 < u < 1.0001:
                put_ball(0, path(u) - V((0, 60, 0)), 1.6 + 3.0 * u)
                for j in range(1, 60):
                    q = u - j * .0085
                    if q > 0: k = 1 - j / 60; jj = j + rr.normal(0, 4); put_ball(0 if jj < 10 else 1 if jj < 28 else 2, path(q) + V((rr.normal(0, .035) * j, -40 + j * .3, rr.normal(0, .035) * j)), (1.3 + 2.6 * q) * k)
            d = t - t1
            if 0 <= d < 1.0:
                b = at_px(lx, ly)
                for q in q0[i * 90:i * 90 + 90]:
                    an = q[0] * math.tau; v = 14 + 34 * q[1]; X = b.x + math.cos(an) * v * (d + .10) * 1.5; Z = b.z + math.sin(an) * v * (d + .10) * .22 + (14 + 46 * q[2]) * d - 62 * d * d
                    if Z > b.z - 7: put_ball(0 if d < .15 else 1 if q[3] > .4 else 2, V((X, -50, Z)), (.45 + .75 * q[4]) * (1 - d))
for f in range(F0, F1 + 1, STEP): update(f / FPS - OPEN); s.render.filepath = f'{OUT}/{LAYER}_{f:03d}.png'; bpy.ops.render.render(write_still=True)
