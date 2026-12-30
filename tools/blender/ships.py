# The ships of Last Ship to Nagasaki, modeled in Blender. One model per run; seven headings, each rendered with light and as flat part marks.
#   blender -b -P ships.py -- OUTDIR junk|japan|galleon|fluyt [heading,heading,...]
# A ship is 10 units long and sails toward +x. Heading 0 = to the right, 90 = away from us, -90 = straight at us. ships_pixels.py makes the sprites.
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT, KIND = a[:2]; HEADS = [int(v) for v in (a[2] if len(a) > 2 else '-90,-60,-30,0,30,60,90').split(',')]
SIZE, SPAN = 416, 13.0                                        # picture side in pixels, and how many units it shows
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; root = bpy.data.objects.new('root', None); S.collection.objects.link(root)
# part: (mark color in thirds, base color, see-through like cloth in the sun)
PARTS = {'hull': ((2, 0, 0), (.20, .085, .05), 0), 'band': ((0, 2, 0), (.5, .2, .1), 0), 'deck': ((0, 0, 2), (.34, .16, .09), 0), 'mast': ((2, 2, 0), (.13, .06, .05), 0), 'sail': ((2, 0, 2), (.85, .66, .46), 1), 'batten': ((0, 2, 2), (.16, .07, .05), 0),
         'cross': ((2, 2, 2), (.75, .08, .05), 1), 'flagA': ((1, 0, 0), (.8, .1, .06), 1), 'flagB': ((0, 1, 0), (.9, .7, .3), 1), 'flagC': ((0, 0, 1), (.2, .3, .7), 1), 'window': ((2, 1, 0), (1, .6, .2), 2), 'port': ((1, 0, 2), (.02, .01, .02), 0), 'rope': ((0, 1, 2), (.05, .02, .03), 0)}
LV = [0, .2159, 1]; mats, flat = {}, {}
for n, (mk, col, soft) in PARTS.items():
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); d = t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*col, 1)
    if soft == 1: x = t.nodes.new('ShaderNodeBsdfTranslucent'); x.inputs[0].default_value = (*col, 1); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .6; t.links.new(d.outputs[0], mx.inputs[1]); t.links.new(x.outputs[0], mx.inputs[2]); d = mx
    if soft == 2: d = t.nodes.new('ShaderNodeEmission'); d.inputs[0].default_value = (*col, 1)
    t.links.new(d.outputs[0], o.inputs[0]); mats[n] = m
    f = bpy.data.materials.new('f_' + n); f.use_nodes = True; t = f.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*[LV[v] for v in mk], 1); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); flat[n] = f
PIV, HOLD = [], [root]                                        # sails and flags hang on pivots, so they can be trimmed toward the eye at every heading
def pivot(kind, x): e = bpy.data.objects.new(kind, None); S.collection.objects.link(e); e.parent = root; e.location = (x, 0, 0); PIV.append((kind, e)); return e
def mesh(V, F, parts, smooth=False):
    names = sorted(set(parts)) if isinstance(parts, list) else [parts]; me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F); me.update(); o = bpy.data.objects.new('m', me); S.collection.objects.link(o); o.parent = HOLD[-1]
    for n in names: me.materials.append(mats[n])
    for i, p in enumerate(me.polygons): p.use_smooth = smooth; p.material_index = names.index(parts[i]) if isinstance(parts, list) else 0
    return o
def beam(p, q, w, part, h=None):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 0, 1))); s = s.normalized() if s.length > 1e-3 else Vector((0, 1, 0)); u = s.cross(d); h = h or w
    mesh([e + s * i * w / 2 + u * j * h / 2 for e in (p, q) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], part)
def at(L, x):
    for (a, b), (c, d) in zip(L, L[1:]):
        if x <= c: return b + (d - b) * max(0, (x - a) / (c - a))
    return L[-1][1]
# the hull: rail height and half width along the ship, a round belly, one painted band under the rail
def hull(rail, wide, ports=(), band=(.66, .8), floor=.35):
    n, k = 48, 12; x0, x1 = rail[0][0], rail[-1][0]; V, F, P = [], [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; r, w = at(rail, x), at(wide, x)
        for s in (-1, 1):
            for j in range(k + 1): t = j / k; u = (x - x0) / (x1 - x0); lean = 1.1 * max(0, (u - .72) / .28) ** 1.6 - .5 * max(0, (.16 - u) / .16); V.append((x - lean * (1 - t) ** 1.3, s * w * (.45 + .55 * math.sin(min(1, t * 1.4) * math.pi / 2)) * (1 - .12 * max(0, t - .6)), -.15 + (r + .15) * t))
    st = 2 * (k + 1)
    for i in range(n):
        for s in (0, 1):
            for j in range(k):
                b = i * st + s * (k + 1) + j; F.append((b, b + 1, b + st + 1, b + st)); P.append('band' if band[0] <= (j + .5) / k <= band[1] else 'hull')
    for i in (0, n):
        for j in range(k): b = i * st + j; F.append((b, b + 1, b + k + 2, b + k + 1)); P.append('hull')
    mesh(V, F, P)
    D = [];                                                    # the deck lies a little under the rail
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; D += [(x, -at(wide, x) * .92, at(rail, x) - floor), (x, at(wide, x) * .92, at(rail, x) - floor)]
    mesh(D, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)], 'deck')
    for i in range(n):                                         # a pale rail that catches the light
        x, y = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        for s in (-1, 1): beam((x, s * at(wide, x) * .96, at(rail, x)), (y, s * at(wide, y) * .96, at(rail, y)), .13, 'deck')
    for x in ports:
        for s in (-1, 1): w = at(wide, x); beam((x - .14, s * w * 1.0, at(rail, x) * .42), (x + .14, s * w * 1.0, at(rail, x) * .42), .1, 'port', .26)
def mast(x, z0, z1, w=.2): beam((x, 0, z0), (x, 0, z1), w, 'mast')
# a square sail full of wind, on a yard turned `turn` degrees so it also shows from the side
def square(x, z0, z1, w0, w1, belly=.7, cross=False, stripes=None):
    HOLD.append(pivot('yard', x)); x = 0; n, k = 28, 20; c, s = 1, 0; V, F, P = [], [], []
    for j in range(k + 1):
        for i in range(n + 1): u, v = i / n * 2 - 1, j / k; y = u * (w0 + (w1 - w0) * v) / 2; b = belly * (1 - u * u * .8) * math.sin(min(1, v * 1.15 + .08) * math.pi) ** .7 + .15; z = z1 - (z1 - z0) * v * (1 - .1 * (1 - u * u)); V.append((x + b * c - y * s, b * s + y * c, z))
    for j in range(k):
        for i in range(n):
            q = j * (n + 1) + i; F.append((q, q + 1, q + n + 2, q + n + 1)); u, v = (i + .5) / n * 2 - 1, (j + .5) / k
            P.append('cross' if cross and (abs(u) < .27 or abs(v - .45) < .19) and abs(u) < .88 and .04 < v < .96 else 'batten' if stripes and any(abs(u - q) < .1 for q in stripes) else 'sail')
    mesh(V, F, P, True); y = w0 / 2 + .15; beam((x + .1 * c + y * s, .1 * s - y * c, z1), (x + .1 * c - y * s, .1 * s + y * c, z1), .15, 'mast'); HOLD.pop()
# a stiff ribbed junk sail that swings on the mast
def lug(x, z0, z1, fore, aft, ribs):
    HOLD.append(pivot('lug', x)); x = 0; c, s = 1, 0; n = 10; V, F = [], []; R = lambda u, v: (x + u * c, u * s + .25 * math.sin(max(0, min(1, (u + aft) / (fore + aft))) * math.pi), z0 + (z1 - z0) * v)
    for j in range(ribs + 1):
        v = j / ribs; f, b = fore * (1 - .25 * v), aft * (1 - .42 * max(0, v - .1) - (.35 if j == ribs else 0)); lift = lambda u: .05 * (z1 - z0) * (-(u) / aft) * v
        for i in range(n + 1): u = -b + (f + b) * i / n; p = R(u, v); V.append((p[0], p[1], p[2] + lift(u)))
    for j in range(ribs):
        for i in range(n): q = j * (n + 1) + i; F.append((q, q + 1, q + n + 2, q + n + 1))
    mesh(V, F, 'sail', True)
    for j in range(ribs + 1): r = V[j * (n + 1):(j + 1) * (n + 1)]; [beam(r[i], r[i + 1], .11, 'batten') for i in range(n)]
    HOLD.pop()
def flag(x, z, w, h, parts):
    HOLD.append(pivot('flag', x)); x = 0; c, s = 1, 0; m = len(parts)
    for q, part in enumerate(parts):
        V = [];
        for i in range(9): u = i / 8; y = .16 * math.sin(u * 5); V += [(x - u * w * c, u * w * s + y, z - h * q / m - u * .1), (x - u * w * c, u * w * s + y, z - h * (q + 1) / m - u * .1)]
        mesh(V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(8)], part)
    HOLD.pop()
def line(p, q): beam(p, q, .06, 'rope')
def box(x0, x1, w, z0, z1, part): beam(((x0), 0, (z0 + z1) / 2), (x1, 0, (z0 + z1) / 2), w, part, z1 - z0)
def cabin(x0, x1, w, z, h):
    box(x0, x1, w, z, z + h, 'hull'); V = [(x0 - .2, -w * .65, z + h), (x1 + .2, -w * .65, z + h), (x1 + .2, w * .65, z + h), (x0 - .2, w * .65, z + h), (x0, 0, z + h + .5), (x1, 0, z + h + .5)]; mesh(V, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], 'deck')
def stern(x, w, z, n): [beam((x - .05, (i - (n - 1) / 2) * w / n, z - .2), (x - .05, (i - (n - 1) / 2) * w / n, z + .2), .2, 'window', .24) for i in range(n)]
if KIND == 'junk':
    hull([(-4.9, 2.6), (-3.4, 1.95), (-1, 1.35), (2, 1.35), (4, 1.9), (5, 2.6)], [(-4.9, .95), (-3, 1.35), (1, 1.4), (3.6, .95), (5, .5)], band=(.7, .84)); cabin(-3.9, -2.2, 1.7, 1.6, .7); stern(-4.95, 1.5, 1.7, 3)
    mast(-3.3, 1, 5.8, .18); mast(-.2, 1, 9, .24); mast(3.1, 1, 6.6, .18); lug(-3.3, 3, 5.7, .55, 1.4, 4); lug(-.2, 2.3, 8.7, 1.1, 2.6, 7); lug(3.1, 2.2, 6.4, .75, 1.7, 5); flag(-.2, 9.5, 1.9, .6, ['flagA']); mast(-.2, 9, 9.6, .1)
    for s in (-1, 1): beam((4.1, s * .84, 1.45), (4.45, s * .72, 1.55), .12, 'window', .34)
elif KIND == 'japan':                                          # one broad striped sail, a deck house, an open stern
    hull([(-4.7, 2.5), (-3.6, 1.7), (-1, 1.2), (2.4, 1.2), (4.2, 1.8), (5.1, 2.9)], [(-4.7, 1.1), (-2, 1.4), (1.6, 1.35), (4, .7), (5.1, .2)], band=(.62, .78)); cabin(-3.5, -.8, 1.9, 1.1, 1.0); stern(-2.1, 1.0, 1.7, 2)
    for x in (-3.2, -2.3, -1.4): [beam((x, s * .97, 1.5), (x + .4, s * .97, 1.5), .1, 'window', .4) for s in (-1, 1)]
    mast(.8, 1, 8.4, .28); square(.8, 1.9, 8, 5, 5.2, .9, stripes=(-.55, .55)); flag(-4.5, 4.7, 1.2, 1.3, ['flagB', 'flagA', 'flagB']); mast(-4.5, 2.2, 4.8, .1); line((.8, 0, 8.2), (5, 0, 2.8)); line((.8, 0, 8.2), (-4.5, 0, 2.5))
else:
    G = KIND == 'galleon'                                      # the galleon has the tall castles, the fluyt is low and round
    if G: hull([(-4.8, 3.9), (-3.3, 3.5), (-3.2, 2.7), (-1.6, 2.5), (-1.5, 1.6), (2, 1.6), (2.1, 2.7), (4, 2.9), (4.9, 3.1)], [(-4.8, .95), (-2.5, 1.35), (1.5, 1.45), (3.8, .95), (4.9, .25)], [-2.6, -1.4, -.2, 1, 2.2], (.6, .74)); stern(-4.85, 1.5, 3, 4); stern(-4.85, 1.5, 2.2, 3)
    else: hull([(-4.8, 3.1), (-3.2, 2.5), (-3.1, 1.75), (2.4, 1.6), (2.5, 2.05), (4.8, 2.4)], [(-4.8, .7), (-3, 1.4), (1.8, 1.5), (3.9, 1.1), (4.8, .4)], [-1.8, -.4, 1, 2.4], (.6, .76)); stern(-4.85, 1.1, 2.3, 3)
    T = 9.4 if G else 9; K = G
    mast(-3, 1.5, 7); mast(-.1, 1, T, .24); mast(2.9, 1.5, T - 1.2, .2); beam((4.4, 0, 2.6), (6.4, 0, 3.9), .17, 'mast')
    square(-3, 3.7, 6.6, 1.9, 2.5, .5); square(-.1, 2.3, 5.4, 3.6, 4.1, .8, cross=K); square(-.1, 5.7, 8.7, 2.5, 3.2, .65, cross=K); square(2.9, 2.9, 5.2, 2.9, 3.2, .65); square(2.9, 5.5, 7.8, 2.1, 2.7, .5)
    for p, q in (((2.9, 0, 8), (6.3, 0, 3.9)), ((-.1, 0, 9), (2.9, 0, 5.4)), ((-3, 0, 6.9), (-4.8, 0, 3.4)), ((-.1, 0, 8.8), (-3, 0, 4))): line(p, q)
    flag(-.1, T + .7, 1.8, .6, ['flagA', 'flagB']); mast(-.1, T, T + .7, .1); flag(2.9, T - .6, 1.4, .5, ['flagA', 'flagB']); mast(2.9, T - 1.2, T - .5, .1)
    z = 6.1 if G else 5.4; mast(-4.8, 2.5, z, .1); flag(-4.8, z, 1.5, 1.25, ['flagA', 'flagB', 'flagC'])
# the eye: a little above, no perspective, so one model serves every size
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cd.type = 'ORTHO'; cd.ortho_scale = SPAN; tilt = math.radians(11); cam.location = (0, -40 * math.cos(tilt), 40 * math.sin(tilt)); cam.rotation_euler = (math.radians(90) - tilt, 0, 0); cd.shift_y = 4.6 / SPAN; S.camera = cam
S.render.resolution_x = S.render.resolution_y = SIZE; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.max_bounces = 3; S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 4
def lamp(rot, e, col, ang): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_euler = tuple(math.radians(v) for v in rot)
lamp((-72, 0, 0), 5, (1, .64, .36), .05); lamp((48, -40, 0), 1.6, (.95, .74, .86), .3)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.34, .25, .5, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .5
objs = [o for o in S.objects if o.type == 'MESH']; own = {o: [s.material.name for s in o.material_slots] for o in objs}
# everything under the water is cut away
for o in objs:
    if min(v.co.z for v in o.data.vertices) < 0:
        for v in o.data.vertices: v.co.z = max(0, v.co.z)
for h in HEADS:
    root.rotation_euler = (0, 0, math.radians(h))
    for k, e in PIV: e.rotation_euler = (0, 0, math.radians({'yard': 48 if h > 0 else -48, 'lug': max(-38, min(38, 12 - h)), 'flag': 12 - h}[k]))
    S.cycles.samples = 20; S.render.filepath = f'{OUT}/{KIND}_{h:+03d}_lit.png'; bpy.ops.render.render(write_still=True)
    for o in objs:
        for i, n in enumerate(own[o]): o.material_slots[i].material = flat[n]
    S.cycles.samples = 3; S.render.filepath = f'{OUT}/{KIND}_{h:+03d}_mark.png'; bpy.ops.render.render(write_still=True)
    for o in objs:
        for i, n in enumerate(own[o]): o.material_slots[i].material = mats[n]
