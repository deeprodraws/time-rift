# The army jeep of Road to Havana, modeled in Blender: every heading rendered with light and as flat part marks (see ships.py, truck.py).
#   blender -b -P jeep.py -- OUTDIR [heading,heading,...]        jeep_pixels.py makes the sprites
# One unit is a meter. The jeep faces +x. Heading 0 = to the right, 90 = away from us, -90 = straight at us. Its searchlight looks forward.
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; HEADS = [int(v) for v in (a[1] if len(a) > 1 else '-90,-60,-30,0,30,60,90').split(',')]
SPAN, SIZE, TILT = 6.6, 488, 24
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; root = bpy.data.objects.new('root', None); S.collection.objects.link(root)
PARTS = {'body': ((2, 0, 0), (.24, .27, .13)), 'seat': ((0, 2, 0), (.38, .26, .14)), 'tire': ((0, 0, 2), (.05, .05, .06)), 'hub': ((2, 2, 0), (.3, .3, .24)), 'glass': ((2, 0, 2), (.3, .45, .5)), 'dark': ((0, 2, 2), (.03, .03, .05)), 'lamp': ((2, 2, 2), (1, .95, .75)), 'star': ((1, 0, 0), (.8, .8, .7)), 'red': ((0, 0, 1), (.8, .1, .05)), 'iron': ((2, 1, 0), (.17, .18, .16))}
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
# frame, wheels, flat mudguards
for s in (-1, 1):
    box(-1.65, 1.7, s * .36 - .07, s * .36 + .07, .42, .56, 'dark')
    for x in (1.08, -1.08): disc(x, s * .7, .4, .4, .26, 'tire'); disc(x, s * .83, .4, .19, .06, 'hub')
    box(.62, 1.6, s * .68 - .22, s * .68 + .22, .84, .91, 'body', (.05, .05, .02)); box(-1.55, -.62, s * .68 - .2, s * .68 + .2, .84, .92, 'body')
    lampdisc(1.6, s * .46, .82, .12, 'lamp'); box(-1.72, -1.66, s * .6 - .07, s * .6 + .07, .62, .74, 'red')
# hood with a pale star, grille, bumper, tub with a low open side, seats, windshield, spare wheel
box(.55, 1.6, -.46, .46, .5, 1.02, 'body', (0, .05, .05)); box(.86, 1.24, -.2, .2, 1.02, 1.035, 'star'); box(1.6, 1.64, -.42, .42, .52, .98, 'dark')
for i in range(5): y = -.32 + i * .16; box(1.62, 1.67, y - .035, y + .035, .52, .98, 'body')
box(1.76, 1.88, -.78, .78, .44, .6, 'iron'); box(-1.66, .6, -.6, .6, .5, .62, 'body')
for s in (-1, 1): box(-1.66, -.5, s * .57 - .04, s * .57 + .04, .6, 1.08, 'body'); box(-.5, .56, s * .57 - .04, s * .57 + .04, .6, .78, 'body'); box(.42, .56, s * .57 - .04, s * .57 + .04, .7, 1.04, 'body')
box(-1.7, -1.62, -.6, .6, .5, 1.08, 'body')
for y in (-.3, .3): box(-.34, .1, y - .2, y + .2, .62, .8, 'seat'); box(-.42, -.32, y - .2, y + .2, .7, 1.22, 'seat')
box(.46, .5, -.55, .55, 1.0, 1.52, 'glass', (-.08, .08, 0))
for y in (-.57, -.02, .53): box(.45, .52, y, y + .05, 1.0, 1.56, 'body', (-.08, .08, 0))
box(.35, .43, -.58, .58, 1.52, 1.58, 'body')
for i in range(1): V = [(-1.72 - d, .18 + math.cos(q / 24 * 6.2832) * .36, .86 + math.sin(q / 24 * 6.2832) * .36) for d in (0, .2) for q in range(24)]; mesh(V, [(q, (q + 1) % 24, 24 + (q + 1) % 24, 24 + q) for q in range(24)] + [tuple(range(24)), tuple(range(47, 23, -1))], 'tire')
# the searchlight: a post in the back and a fat drum that looks forward
box(-1.1, -1.0, -.05, .05, .6, 1.5, 'iron')
for y in (-.4, .36): box(-1.1, -1.0, y, y + .04, 1.4, 1.95, 'iron')
box(-1.1, -1.0, -.4, .4, 1.4, 1.48, 'iron')
def drum(x0, x1, r, part, z=1.86, n=28): V = [(x, math.cos(i / n * 6.2832) * r, z + math.sin(i / n * 6.2832) * r) for x in (x0, x1) for i in range(n)]; mesh(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))], part)
drum(-1.3, -.72, .34, 'iron'); drum(-1.42, -1.3, .24, 'iron'); drum(-.72, -.66, .38, 'body'); drum(-.68, -.63, .31, 'lamp')
# eye and light: a huge moon, low behind and to the right; the night is green-blue
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cd.type = 'ORTHO'; cd.ortho_scale = SPAN; tilt = math.radians(TILT); cam.location = (0, -40 * math.cos(tilt), 40 * math.sin(tilt)); cam.rotation_euler = (math.radians(90) - tilt, 0, 0); cd.shift_y = 1.0 / SPAN; S.camera = cam
S.render.resolution_x = S.render.resolution_y = SIZE; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.max_bounces = 3; S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 4
def sun(to, e, col, ang): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(to).to_track_quat('-Z', 'Y')
sun((-1, -.8, -.5), 4.6, (1, .9, .66), .08); sun((.4, 1, -1.1), 1.2, (.45, .8, .85), .4)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.2, .42, .5, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55
objs = [o for o in S.objects if o.type == 'MESH']; own = {o: o.material_slots[0].material.name for o in objs}
for h in HEADS:
    root.rotation_euler = (0, 0, math.radians(h))
    for tag, M, n in (('mark', flat, 3), ('lit', mats, 10)):
        for o in objs: o.material_slots[0].material = M[own[o]]
        S.cycles.samples = n; S.render.filepath = f'{OUT}/jeep_{h:+04d}_{tag}.png'; bpy.ops.render.render(write_still=True)
