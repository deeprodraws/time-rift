# Warehouses and cargo for Rooftops of Canton (chapter 20), modeled in Blender, processor only.
#   blender -b -P canton.py -- OUTDIR roofA|roofB|roofC|opium|tea|silk|vase
# One unit is 10 game pixels. No perspective, the eye looks down a little, the moon stands behind. canton_pixels.py makes the sprites.
import bpy, sys, math, random
from mathutils import Vector
OUT, KIND = sys.argv[sys.argv.index('--') + 1:][:2]; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
# part: (mark color in halves, base color, light it gives off)
PARTS = {'pan': ((2, 0, 0), (.3, .3, .3), 0), 'rib': ((0, 2, 0), (.6, .6, .6), 0), 'ridge': ((0, 0, 2), (.6, .6, .6), 0), 'plaster': ((2, 2, 0), (.9, .9, .9), 0), 'brickA': ((2, 0, 2), (.5, .5, .5), 0), 'brickB': ((0, 2, 2), (.36, .36, .36), 0),
         'wood': ((2, 2, 2), (.5, .5, .5), 0), 'glow': ((1, 0, 0), (1, .8, .5), 3), 'bar': ((0, 1, 0), (.1, .1, .1), 0), 'lantern': ((0, 0, 1), (1, .5, .3), 2), 'crate': ((2, 1, 0), (.6, .6, .6), 0), 'strap': ((1, 0, 2), (.7, .7, .7), 0),
         'ball': ((0, 1, 2), (.5, .5, .5), 0), 'cloth': ((1, 2, 0), (.7, .7, .7), 0), 'roll': ((2, 0, 1), (.8, .8, .8), 0), 'china': ((0, 2, 1), (.9, .9, .9), 0), 'blue': ((1, 1, 0), (.5, .5, .5), 0), 'gold': ((1, 1, 2), (.8, .8, .8), 0)}
LV = [0, .2159, 1]; mats, flat = {}, {}
for n, (mk, col, glow) in PARTS.items():
    for d, c, kind in ((mats, col, 'ShaderNodeEmission' if glow else 'ShaderNodeBsdfDiffuse'), (flat, [LV[v] for v in mk], 'ShaderNodeEmission')):
        m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); b = t.nodes.new(kind); b.inputs[0].default_value = (*c, 1); t.links.new(b.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); d[n] = m
def mesh(V, F, parts, smooth=False):
    names = sorted(set(parts)) if isinstance(parts, list) else [parts]; me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F); me.update(); o = bpy.data.objects.new('m', me); S.collection.objects.link(o)
    for n in names: me.materials.append(mats[n])
    for i, p in enumerate(me.polygons): p.use_smooth = smooth; p.material_index = names.index(parts[i]) if isinstance(parts, list) else 0
def box(x0, x1, y0, y1, z0, z1, part): mesh([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], part)
def tube(pts, r, part, n=8, cap=True):                        # a round bar through any points; r may change along the way
    V, F = [], []; R = r if isinstance(r, list) else [r] * len(pts); P = [Vector(p) for p in pts]
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); s = d.cross(Vector((0, 0, 1))); s = s.normalized() if s.length > 1e-3 else Vector((1, 0, 0)); u = s.cross(d); V += [p + (s * math.cos(a) + u * math.sin(a)) * R[i] for a in [k / n * 2 * math.pi for k in range(n)]]
    for i in range(len(P) - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    if cap: F += [tuple(range(n)), tuple(range(len(V) - n, len(V)))]
    mesh(V, F, part, True)
def ball(c, r, part): tube([(c[0], c[1], c[2] + r * math.cos(a)) for a in [math.pi * i / 8 for i in range(9)]], [max(.001, r * math.sin(math.pi * i / 8)) for i in range(9)], part, 12)
def lamp(x, y, z, watts, col=(1, .6, .3)): l = bpy.data.lights.new('l', 'POINT'); l.energy = watts; l.color = col; l.shadow_soft_size = .3; o = bpy.data.objects.new('l', l); o.location = (x, y, z); S.collection.objects.link(o)

# a warehouse with a tiled roof: half width w, ridge height H, eave height E, depth D of the slope we see
def house(w, H, E, D, low, doors, windows, lanterns, lift=.7):
    up = lambda x: lift * max(0, (abs(x) / w - .62) / .38) ** 2
    at = lambda x, t: Vector((x, -D * t, E + (H - E) * (1 - t) ** 1.4 + up(x) * (.35 + .65 * t))); n, k = 60, 14
    mesh([at(-w + 2 * w * i / n, j / k) for i in range(n + 1) for j in range(k + 1)], [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(n) for j in range(k)], 'pan')
    m = round(2 * w / .5)
    for i in range(m + 1):                                    # round tiles in rows, one lip where each tile lies on the next
        x = -w + 2 * w * i / m; pts, r = [], []
        for j in range(7):
            for q, a in ((0, .13), (.86, .17), (.88, .13)): pts.append(at(x, min(1, (j + q) / 7)) + Vector((0, 0, .04))); r.append(a)
        tube(pts, r, 'rib'); ball(at(x, 1) + Vector((0, -.04, .02)), .17, 'plaster')
    P = [Vector((x, 0, H + up(x) * .35)) for x in [-w + 2 * w * i / 40 for i in range(41)]]
    for a, b in zip(P, P[1:]):                                # the ridge: a dark wall of tile with a pale cap to run on
        mesh([p + Vector((0, y, z)) for p in (a, b) for y in (-.2, .2) for z in (0, .42)], [(0, 1, 5, 4), (2, 3, 7, 6), (1, 3, 7, 5)], 'ridge'); mesh([p + Vector((0, y, z)) for p in (a, b) for y in (-.28, .28) for z in (.42, .58)], [(0, 1, 5, 4), (2, 3, 7, 6), (1, 3, 7, 5)], 'plaster')
    for s in (-1, 1): e = P[-1 if s > 0 else 0]; tube([e + Vector((s * x, 0, z)) for x, z in ((-.5, .5), (0, .7), (.35, 1.05), (.35, 1.5), (.02, 1.7))], [.24, .26, .22, .17, .07], 'plaster')
    y = -D + .9; bw, bh = .8, .4; V, F, Q = [], [], []; W = w - .45; j = 0; z = E - .05
    while z > low:                                            # brick by brick, so the lantern light has something to play on
        x = -W - (j % 2) * bw / 2
        while x < W:
            a, b = max(-W, x), min(W, x + bw - .1); q = len(V)
            if b - a > .1: V += [(a, y, z), (b, y, z), (b, y, z - bh + .09), (a, y, z - bh + .09)]; F.append((q, q + 1, q + 2, q + 3)); Q.append('brickA' if random.random() < .7 else 'brickB')
            x += bw
        z -= bh; j += 1
    mesh(V, F, Q); box(-W, W, y + .03, y + .5, low, E, 'bar'); box(-W, W, y - .25, y, E - .5, E - .2, 'wood')
    for x in doors:
        box(x - 1.3, x + 1.3, y - .1, y, low, E - 1.3, 'wood'); box(x - 1.05, x + 1.05, y - .13, y, low, E - 1.55, 'glow')
        for q in (-1.05, -.35, .35, 1.05): box(x + q - .07, x + q + .07, y - .2, y, low, E - 1.5, 'bar')
        box(x - 1.05, x + 1.05, y - .2, y, E - 2.75, E - 2.6, 'bar')
    for x, h in windows:
        box(x - .75, x + .75, y - .12, y, h - .65, h + .65, 'wood'); box(x - .55, x + .55, y - .16, y, h - .45, h + .45, 'glow')
        for q in (-.2, .2): box(x + q - .06, x + q + .06, y - .2, y, h - .45, h + .45, 'bar'); box(x - .55, x + .55, y - .2, y, h + q - .05, h + q + .05, 'bar')
    for x in lanterns:
        z = E - 1.35; box(x - .04, x + .04, -D + .16, -D + .24, z, E, 'bar'); tube([(x, -D + .2, z + d) for d in (.42, .36, .15, -.15, -.36, -.42)], [.2, .3, .42, .42, .3, .2], 'lantern', 14); box(x - .16, x + .16, -D, -D + .4, z + .4, z + .5, 'bar'); lamp(x, -D - .9, z - .1, 26)
TILT = 24; look = 0; span = 4.4; RES = 8                       # span: units across the picture; RES: render pixels for one game pixel
if KIND == 'roofA': house(8.4, 5, 3, 3.4, -5, [-3.4], [(1.2, 0), (4.4, 0)], [-6.4, -1.2, 6.2]); look, span, RES = 1.5, 20, 4
elif KIND == 'roofB': house(8.0, 5, 3, 3.4, -5, [2.6], [(-4.6, 0), (-1.6, 0)], [-6, .2, 5.4]); look, span, RES = 1.5, 20, 4
elif KIND == 'roofC': house(6.6, 7.4, 4.8, 3.4, -5, [-2.2], [(1.5, 2), (3.8, 2)], [-4.7, .3, 5]); look, span, RES = 1.5, 20, 4
elif KIND == 'opium':                                         # an open crate, full of black balls
    TILT = 26; box(-1.25, 1.25, -.8, .8, 0, 1.0, 'crate'); box(-1.05, 1.05, -.6, .6, .98, 1.02, 'bar'); box(-1.26, 1.26, -.83, -.8, .46, .56, 'bar')
    for x in (-1.0, 1.0): box(x - .14, x + .14, -.88, .85, 0, 1.06, 'strap')
    for x, y, z in [(-.6, -.25, 1.2), (.02, -.3, 1.2), (.62, -.25, 1.2), (-.3, .2, 1.3), (.34, .2, 1.3), (-.28, -.05, 1.68), (.32, -.05, 1.68), (.02, 0, 2.12)]: ball((x, y, z), .37, 'ball')
elif KIND == 'tea':                                           # a tall closed box, tied with rope, a pale paper label
    TILT = 26; box(-.85, .85, -.7, .7, 0, 1.9, 'cloth')
    for z in (.12, 1.78): box(-.95, .95, -.8, .8, z - .14, z + .14, 'strap')
    box(-.55, .55, -.76, -.7, .5, 1.45, 'china'); mesh([(x, -.8, z) for x, z in ((-.36, .62), (-.3, 1.05), (.08, 1.33), (.38, 1.36), (.34, 1.02), (.04, .7))], [(0, 1, 2, 3, 4, 5)], 'cloth')
elif KIND == 'silk':                                          # rolls of cloth in a pile
    TILT = 24
    for x, z in ((-.78, .42), (0, .42), (.78, .42), (-.39, 1.08), (.39, 1.08), (0, 1.74)):
        tube([(x, -.95, z), (x, .8, z)], .41, 'roll', 18); tube([(x, -.99, z), (x, -.95, z)], .24, 'gold', 14); tube([(x, -1.03, z), (x, -.98, z)], .1, 'bar', 10)
else:                                                         # a tall blue vase with white flowers
    TILT = 20; Z = [0, .1, .5, 1.0, 1.4, 1.7, 1.95, 2.2, 2.4]; R = [.4, .42, .62, .84, .8, .5, .32, .34, .5]; tube([(0, 0, z) for z in Z], R, 'blue', 24)
    for a, b, c, d in ((.36, .46, .58, .62), (1.44, 1.52, .77, .7), (2.3, 2.4, .43, .5)): tube([(0, 0, a), (0, 0, b)], [c + .03, d + .03], 'china', 24, False)
    for q in range(8): a = q / 8 * 2 * math.pi; ball((.64 * math.cos(a), .64 * math.sin(a), .98), .27, 'china')
prop = RES == 8; t = math.radians(TILT); cz = look or 1.0
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cd.type = 'ORTHO'; cd.ortho_scale = span; cam.location = (0, -40 * math.cos(t), cz + 40 * math.sin(t)); cam.rotation_euler = (math.pi / 2 - t, 0, 0); S.camera = cam
sun = bpy.data.lights.new('s', 'SUN'); so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); sun.energy = 3.2; sun.angle = .05; sun.color = (.8, .9, 1); so.rotation_euler = Vector((-.45, -.62, .8) if prop else (-.35, .62, .72)).to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .3 if prop else .1
S.render.resolution_x = S.render.resolution_y = round(span * 10 * RES); S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.max_bounces = 2; S.render.threads_mode = 'FIXED'; S.render.threads = 3
S.cycles.samples = 32; S.render.filepath = f'{OUT}/{KIND}_lit.png'; bpy.ops.render.render(write_still=True)
for o in S.objects:
    if o.type == 'MESH':
        for s in o.material_slots: s.material = flat[s.material.name.split('.')[0]]
S.cycles.samples = 3; w.node_tree.nodes['Background'].inputs[1].default_value = 0; S.render.filepath = f'{OUT}/{KIND}_mark.png'; bpy.ops.render.render(write_still=True)
