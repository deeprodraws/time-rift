# The food of First Burger in Moscow, modeled in Blender: each thing once with light and once as flat part marks (see ships.py).
#   blender -b -P food.py -- OUTDIR [names]    food_pixels.py makes the sprites. One unit is about 10 pixels.
import bpy, sys, math, random
from mathutils import Vector
OUT, *ONLY = sys.argv[sys.argv.index('--') + 1:]; SPAN, SIZE, TILT = 3.2, 320, 28
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
PARTS = {'bun': ((2, 0, 0), (.85, .5, .2)), 'seed': ((0, 2, 0), (1, .9, .65)), 'leaf': ((0, 0, 2), (.25, .6, .15)), 'meat': ((2, 2, 0), (.28, .13, .08)), 'cheese': ((2, 0, 2), (1, .7, .1)), 'box': ((0, 2, 2), (.8, .08, .08)), 'fry': ((2, 2, 2), (1, .78, .25)), 'white': ((1, 0, 0), (.9, .88, .9)), 'pink': ((0, 1, 0), (.95, .5, .6)), 'soup': ((0, 0, 1), (.65, .05, .15)), 'cream': ((2, 1, 0), (1, .95, .9)), 'crust': ((1, 0, 2), (.3, .16, .1)), 'crumb': ((0, 1, 2), (.55, .33, .2)), 'tea': ((1, 2, 0), (.1, .3, .75)), 'metal': ((2, 1, 2), (.55, .55, .62))}
LV = [0, .2159, 1]; mats, flat = {}, {}
for n, (mk, col) in PARTS.items():
    for D, name, kind, c in ((mats, n, 'ShaderNodeBsdfDiffuse', col), (flat, 'f_' + n, 'ShaderNodeEmission', [LV[v] for v in mk])):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); d = t.nodes.new(kind); d.inputs[0].default_value = (*c, 1); t.links.new(d.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); D[n] = m
NOW = []
def mesh(V, F, part, smooth=True):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new('m', me); S.collection.objects.link(o); me.materials.append(mats[part]); NOW.append((o, part))
    for p in me.polygons: p.use_smooth = smooth
# a shape turned on a wheel: pairs of (radius, height). wave ruffles the edge
def lathe(P, part, wave=0, n=48, sx=1, sy=1, x0=0, y0=0): V = [(x0 + math.cos(i / n * 6.2832) * r * (1 + wave * math.sin(i * 7 / n * 6.2832)) * sx, y0 + math.sin(i / n * 6.2832) * r * (1 + wave * math.sin(i * 7 / n * 6.2832)) * sy, z + wave * .6 * math.sin(i * 7 / n * 6.2832 + 1)) for r, z in P for i in range(n)]; mesh(V, [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(P) - 1) for i in range(n)], part)
def ball(x, y, z, r, part, sx=1, sy=1, sz=1): lathe([(math.sin(k / 8 * math.pi) * r + 1e-4, z + math.cos(k / 8 * math.pi) * r * sz) for k in range(9)], part, 0, 16, sx, sy, x, y)
def box(a, b, part): (x0, y0, z0), (x1, y1, z1) = a, b; mesh([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], part, False)
def stick(p, q, w, part): p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 1, 0))).normalized(); u = s.cross(d); mesh([tuple(e + s * i * w / 2 + u * j * w / 2) for e in (p, q) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], part, False)
def burger():
    lathe([(0, 0), (1, 0), (1.12, .12), (1.1, .32), (0, .32)], 'bun'); lathe([(0, .34), (1.14, .34), (1.18, .48), (1.12, .64), (0, .64)], 'meat'); V = .8; mesh([(-1.15, -.75, .68), (.75, -1.15, .5), (1.15, .75, .68), (-.75, 1.15, .68), (0, 0, .72)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], 'cheese', False); lathe([(0, .74), (1.24, .72), (1.26, .84), (0, .86)], 'leaf', .07)
    lathe([(1.08, .86), (1.14, 1.02), (1.04, 1.3), (.78, 1.54), (.4, 1.68), (1e-3, 1.72)], 'bun'); random.seed(3)
    for a, r in ((0.2, .35), (1.4, .5), (2.7, .42), (3.9, .55), (4.8, .62), (5.6, .5), (4.4, .25)): ball(math.cos(a) * r, math.sin(a) * r, 1.66 - r * r * .42, .1, 'seed')
def fries():
    random.seed(5); mesh([(-.55, -.3, 0), (.55, -.3, 0), (.55, .3, 0), (-.55, .3, 0), (-.8, -.42, 1.15), (.8, -.42, 1.15), (.8, .42, 1.4), (-.8, .42, 1.4)], [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], 'box', False); box((-.22, -.42, .45), (.22, -.36, .85), 'cheese')
    for i in range(15): x = -.66 + (i % 8) * .19; y = -.2 + (i // 8) * .3; stick((x * .8, y, .6), (x * 1.16 + random.uniform(-.08, .08), y, 1.62 + random.random() * .55), .17, 'fry')
def shake():
    lathe([(0, 0), (.46, 0), (.68, 1.5), (0, 1.5)], 'white'); lathe([(.555, .5), (.62, .95)], 'pink'); lathe([(.7, 1.48), (.76, 1.52), (.74, 1.62), (.6, 1.86), (.3, 2.04), (1e-3, 2.08)], 'pink'); stick((.05, 0, 1.6), (.42, 0, 2.62), .15, 'box')
def soup():
    lathe([(0, 0), (.5, 0), (.62, .1), (1.02, .42), (1.22, .78), (1.3, .8), (1.3, .72)], 'white'); lathe([(1.2, .7), (0, .72)], 'soup'); ball(-.12, -.1, .72, .36, 'cream', 1, .8, .5); ball(.5, .25, .72, .14, 'leaf', 1, 1, .6); ball(-.6, .3, .72, .12, 'leaf', 1, 1, .6); lathe([(1.13, .5), (1.24, .68)], 'soup')
def bread():                                                   # a dark loaf, turned so its pale cut side faces us, and one slice leaning on it
    yaw = math.radians(-58); c, q = math.cos(yaw), math.sin(yaw); T = lambda x, y, z: (x * c - y * q - .1, x * q + y * c, z); R = lambda y0, z0, w, h: [(math.cos(j / 20 * math.pi) * w + y0, z0 + (.3 + math.sin(j / 20 * math.pi) ** .6 * h if 0 < j < 20 else 0)) for j in range(21)]
    A = R(0, 0, .86, .95); n = 8; V = [T(-1.35 + 2.0 * i / n, y, z) for i in range(n + 1) for y, z in A]; mesh(V, [(i * 21 + j, i * 21 + j + 1, (i + 1) * 21 + j + 1, (i + 1) * 21 + j) for i in range(n) for j in range(20)] + [tuple(range(20, -1, -1))], 'crust')
    B = R(0, .09, .73, .76); mesh([T(.68, y, z) for y, z in A], [tuple(range(21))], 'crust', False); mesh([T(.72, y, z) for y, z in B], [tuple(range(21))], 'crumb', False)
def tea():                                                     # a blue teapot
    lathe([(0, 0), (.55, 0), (.88, .3), (.98, .68), (.84, 1.08), (.5, 1.32)], 'tea'); lathe([(.56, 1.3), (.5, 1.42), (.2, 1.54), (1e-3, 1.56)], 'tea'); ball(0, 0, 1.66, .15, 'white'); lathe([(.99, .6), (.985, .78)], 'white')
    stick((.75, 0, .5), (1.12, 0, .82), .32, 'tea'); stick((1.08, 0, .74), (1.36, 0, 1.3), .24, 'tea')
    for k in range(9): a = 1.7 + k / 9 * 2.9; stick((-.82 + math.cos(a) * .52, 0, .76 + math.sin(a) * .5), (-.82 + math.cos(a + .36) * .52, 0, .76 + math.sin(a + .36) * .5), .19, 'tea')
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cd.type = 'ORTHO'; cd.ortho_scale = SPAN; tilt = math.radians(TILT); cam.location = (0, -20 * math.cos(tilt), 20 * math.sin(tilt)); cam.rotation_euler = (math.radians(90) - tilt, 0, 0); cd.shift_y = .95 / SPAN; S.camera = cam
S.render.resolution_x = S.render.resolution_y = SIZE; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.max_bounces = 2; S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 4
def sun(to, e, col): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = .2; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(to).to_track_quat('-Z', 'Y')
sun((.9, .35, -1), 3.4, (1, .92, .8)); sun((-.6, -.8, -.3), 1.2, (1, .6, .4))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.5, .5, .65, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .5
for f in [q for q in (burger, fries, shake, soup, bread, tea) if not ONLY or q.__name__ in ONLY]:
    for o, _ in NOW: o.hide_render = True
    NOW.clear(); f()
    for tag, M, n in (('mark', flat, 3), ('lit', mats, 12)):
        for o, p in NOW: o.data.materials[0] = M[p]
        S.cycles.samples = n; S.render.filepath = f'{OUT}/{f.__name__}_{tag}.png'; bpy.ops.render.render(write_still=True)
