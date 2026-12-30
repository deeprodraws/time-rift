# The army truck of Last Truck South, modeled in Blender: every heading rendered with light and as flat part marks (see ships.py).
#   blender -b -P truck.py -- OUTDIR [heading,heading,...]
# One unit is a meter. The truck faces +x. Heading 0 = to the right, 90 = away from us, -90 = straight at us. truck_pixels.py makes the sprites.
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; HEADS = [int(v) for v in (a[1] if len(a) > 1 else '-90,-60,-30,0,30,60,90').split(',')]
SPAN, SIZE, TILT = 9.0, 610, 24
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; root = bpy.data.objects.new('root', None); S.collection.objects.link(root)
PARTS = {'body': ((2, 0, 0), (.22, .26, .13)), 'wood': ((0, 2, 0), (.42, .25, .13)), 'tire': ((0, 0, 2), (.05, .05, .06)), 'hub': ((2, 2, 0), (.3, .3, .24)), 'glass': ((2, 0, 2), (.2, .3, .45)), 'dark': ((0, 2, 2), (.03, .03, .05)), 'lamp': ((2, 2, 2), (1, .9, .6)), 'snow': ((1, 0, 0), (.85, .88, .95)), 'floor': ((0, 1, 0), (.25, .15, .1)), 'red': ((0, 0, 1), (.8, .1, .05)), 'iron': ((2, 1, 0), (.16, .17, .15))}
LV = [0, .2159, 1]; mats, flat = {}, {}
for n, (mk, col) in PARTS.items():
    for D, name, kind, c in ((mats, n, 'ShaderNodeEmission' if n == 'lamp' else 'ShaderNodeBsdfDiffuse', col), (flat, 'f_' + n, 'ShaderNodeEmission', [LV[v] for v in mk])):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); d = t.nodes.new(kind); d.inputs[0].default_value = (*c, 1); t.links.new(d.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); D[n] = m
def mesh(V, F, part):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F); me.update(); o = bpy.data.objects.new('m', me); S.collection.objects.link(o); o.parent = root; me.materials.append(mats[part]); return o
BOX = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
# a box; `top` draws the upper face in at (x0, x1, y), for hoods and cabs that lean
def box(x0, x1, y0, y1, z0, z1, part, top=(0, 0, 0)): return mesh([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0 + top[0], y0 + top[2], z1), (x1 - top[1], y0 + top[2], z1), (x1 - top[1], y1 - top[2], z1), (x0 + top[0], y1 - top[2], z1)], BOX, part)
def disc(x, y, z, r, w, part, n=28):                           # a wheel: a short cylinder lying across the truck
    V = [(x + math.cos(i / n * 6.2832) * r, y + s * w / 2, z + math.sin(i / n * 6.2832) * r) for s in (-1, 1) for i in range(n)]; mesh(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))], part)
def lampdisc(x, y, z, r, part):
    n = 16; mesh([(x + d, y + math.cos(i / n * 6.2832) * r, z + math.sin(i / n * 6.2832) * r) for d in (0, .16) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))], part)
# frame and wheels
for s in (-1, 1):
    box(-3.2, 3.2, s * .42 - .08, s * .42 + .08, .62, .82, 'dark')
    for x in (2.25, -1.25, -2.35): disc(x, s * .92, .5, .5, .34, 'tire'); disc(x, s * 1.08, .5, .25, .08, 'hub')
    # front mudguard: up and over the wheel, then down to the step
    P = [(3.0, .78), (2.85, 1.0), (2.55, 1.13), (2.0, 1.13), (1.7, 1.0), (1.45, .68), (.35, .62)]
    for (p, q), (u, v) in zip(P, P[1:]): mesh([(p, s * .62, q), (p, s * 1.14, q), (u, s * 1.14, v), (u, s * .62, v), (p, s * .62, q + .09), (p, s * 1.14, q + .09), (u, s * 1.14, v + .09), (u, s * .62, v + .09)], BOX, 'body')
    lampdisc(2.98, s * .74, 1.27, .2, 'lamp'); box(2.72, 3.0, s * .74 - .2, s * .74 + .2, 1.08, 1.46, 'iron', (.1, 0, .05))
    box(-3.34, -3.26, s * .95 - .09, s * .95 + .09, .84, .98, 'red')
# hood, grille, bumper
box(1.45, 2.95, -.56, .56, .8, 1.62, 'body', (0, .06, .12)); box(1.5, 2.86, -.34, .34, 1.6, 1.68, 'body', (0, .05, .1)); box(2.95, 3.0, -.5, .5, .82, 1.5, 'dark')
for i in range(6): y = -.42 + i * .168; box(2.98, 3.05, y - .035, y + .035, .84, 1.5, 'body')
box(3.14, 3.3, -1.1, 1.1, .56, .8, 'iron'); box(1.6, 2.5, -.3, .3, 1.68, 1.71, 'snow')
# cab: doors, windows, a flat snowy roof
box(.3, 1.5, -.92, .92, .72, 1.68, 'body'); box(.34, 1.46, -.86, .86, 1.68, 2.36, 'glass', (0, .14, .05)); box(.22, 1.46, -.93, .93, 2.34, 2.46, 'body', (.03, .03, .03)); box(.3, 1.36, -.82, .82, 2.46, 2.57, 'snow', (.08, .08, .08))
for s in (-1, 1):
    for x, w in ((.3, .14), (.86, .07), (1.34, .1)): box(x, x + w, s * .89 - .05, s * .89 + .05, 1.66, 2.36, 'body')
    box(.38, 1.38, s * .93 - .015, s * .93 + .015, 1.2, 1.25, 'dark'); box(1.36, 1.46, s * .93 - .01, s * .93 + .01, .8, 1.66, 'dark')
for y in (-.86, -.05, .78): box(1.4, 1.52, y, y + .1, 1.66, 2.36, 'body', (-.1, .1, 0))
box(1.42, 1.54, -.9, .9, 1.62, 1.7, 'body')
# the bed: a plank floor, slatted sides, posts, an open back with the tailgate down a little
box(-3.3, .1, -1.12, 1.12, .98, 1.12, 'floor'); box(-3.3, .1, -1.14, 1.14, .88, 1.0, 'body')
for s in (-1, 1):
    for z in (1.2, 1.5, 1.8): box(-3.3, .1, s * 1.1 - .035, s * 1.1 + .035, z, z + .2, 'wood')
    for x in (-3.24, -2.4, -1.56, -.72, .04): box(x - .06, x + .06, s * 1.16 - .04, s * 1.16 + .04, .92, 2.08, 'body')
for z in (1.2, 1.5, 1.8, 2.1): box(.02, .1, -1.1, 1.1, z, z + .2, 'wood')
box(-3.36, -3.3, -1.08, 1.08, .98, 1.46, 'wood')
# eye and light: the fire is low behind and to the left, the night is blue
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cd.type = 'ORTHO'; cd.ortho_scale = SPAN; tilt = math.radians(TILT); cam.location = (0, -40 * math.cos(tilt), 40 * math.sin(tilt)); cam.rotation_euler = (math.radians(90) - tilt, 0, 0); cd.shift_y = 1.0 / SPAN; S.camera = cam
S.render.resolution_x = S.render.resolution_y = SIZE; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.max_bounces = 3; S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 4
def sun(to, e, col, ang): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(to).to_track_quat('-Z', 'Y')
sun((1, -.75, -.42), 5.5, (1, .55, .25), .08); sun((-.35, 1, -1.1), 1.5, (.6, .72, 1), .4)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.24, .3, .55, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55
objs = [o for o in S.objects if o.type == 'MESH']; own = {o: o.material_slots[0].material.name for o in objs}
for h in HEADS:
    root.rotation_euler = (0, 0, math.radians(h))
    # 'near' is only what lies between the eye and the middle of the bed: it is drawn again over the riders
    for tag, M, n in (('near', flat, 3), ('mark', flat, 3), ('lit', mats, 12)):
        cd.clip_end = 40 - 1.2 * math.sin(math.radians(TILT)) + (-1.6 * math.sin(math.radians(h))) * math.cos(tilt) if tag == 'near' else 100
        for o in objs: o.material_slots[0].material = M[own[o]]
        S.cycles.samples = n; S.render.filepath = f'{OUT}/truck_{h:+04d}_{tag}.png'; bpy.ops.render.render(write_still=True)
