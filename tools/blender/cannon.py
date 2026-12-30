# The harbor cannon for Last Ship to Nagasaki, modeled in Blender and seen by the same eye as the picture: a level camera
# 3 m above the wall, its horizon on row 130 of the 480x270 screen. Renders each aim twice: with light, and as flat material marks.
#   blender -b -P cannon.py -- OUTDIR [yaw,yaw,...]      yaw in degrees, + is to the right. cannon_pixels.py does the rest.
import bpy, sys, math, json
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; YAWS = [float(v) for v in (a[1] if len(a) > 1 else '-30,-15,0,15,30').split(',')]
BW, BH, UP, FOC, HOR = 132, 100, 4, 300, 130            # box in art pixels, render scale, focal length in art pixels, horizon row
CX, CY, GROUND = 240, 222, 251; CAMH = 3.0; DIST = FOC * CAMH / (GROUND - HOR)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
root = bpy.data.objects.new('root', None); S.collection.objects.link(root); gun = bpy.data.objects.new('gun', None); S.collection.objects.link(gun); gun.parent = root
MARK = {'bronze': (1, 0, 0), 'wood': (0, 1, 0), 'iron': (0, 0, 1), 'band': (1, 1, 0), 'knob': (1, 0, 1)}; mats = {}
for n, col, met, ro in [('bronze', (0.62, 0.30, 0.11), 0.3, 0.55), ('band', (0.70, 0.36, 0.14), 0.3, 0.5), ('knob', (0.66, 0.33, 0.12), 0.3, 0.5), ('wood', (0.24, 0.10, 0.055), 0, 0.7), ('iron', (0.10, 0.09, 0.13), 0.6, 0.5)]:
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = met; b.inputs['Roughness'].default_value = ro; mats[n] = m
def mesh(name, verts, faces, mat, parent, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.validate(); me.update(); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(mats[mat]); o.parent = parent
    for f in me.polygons: f.use_smooth = smooth
    return o
def lathe(name, prof, mat, parent, axis='y', at=(0, 0, 0), n=40):           # prof: [along, radius]
    V, F = [], []
    for t, r in prof:
        for k in range(n):
            u = 2 * math.pi * k / n; p = (r * math.cos(u), t, r * math.sin(u)) if axis == 'y' else (t, r * math.cos(u), r * math.sin(u)); V.append(tuple(p[i] + at[i] for i in range(3)))
    for i in range(len(prof) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    return mesh(name, V, F, mat, parent)
def box(name, a, b, w, h, mat, parent):                                     # a beam from a to b
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); s = d.cross(Vector((0, 0, 1))); s = s.normalized() if s.length > 1e-3 else Vector((1, 0, 0)); u = s.cross(d).normalized()
    V = [tuple(p + s * i * w / 2 + u * j * h / 2) for p in (a, b) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return mesh(name, V, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mat, parent, False)
# barrel: y runs from the breech toward the muzzle, 0 at the trunnions
B = [(-.93, 0), (-.92, .12), (-.88, .19), (-.84, .222), (-.84, .262), (-.77, .262), (-.77, .236), (-.36, .222), (-.36, .25), (-.29, .25), (-.29, .214), (.12, .2), (.12, .226), (.18, .226), (.18, .19), (.98, .15), (.98, .176), (1.03, .176), (1.03, .152), (1.14, .165), (1.24, .205), (1.29, .205), (1.31, .185), (1.31, .1), (.9, .09), (.9, 0)]
lathe('barrel', B, 'bronze', gun)
for t0, t1, r in ((-.86, -.74, .275), (-.37, -.27, .258), (.11, .2, .232), (.96, 1.05, .182), (1.22, 1.32, .214)): lathe('band', [(t0, r * .8), (t0, r), (t1, r), (t1, r * .8)], 'band', gun)
lathe('knob', [(-1.2, 0), (-1.195, .05), (-1.16, .095), (-1.1, .115), (-1.04, .095), (-1.0, .055), (-.88, .055)], 'knob', gun); lathe('trunnion', [(-.36, 0), (-.36, .07), (.36, .07), (.36, 0)], 'bronze', gun, 'x')
for s in (-1, 1):                                                             # the two lifting handles
    for p, q in (((s * .1, -.12, .2), (s * .1, -.08, .29)), ((s * .1, -.08, .29), (s * .1, .07, .29)), ((s * .1, .07, .29), (s * .1, .11, .18))): box('handle', p, q, .045, .045, 'bronze', gun)
gun.location = (0, 0, .82); gun.rotation_euler = (math.radians(9), 0, 0)
# carriage: two cheeks that run back into a trail on the ground, an axle and two spoked wheels
for s in (-1, 1):
    box('cheek', (s * .3, .34, .72), (s * .27, -.5, .6), .1, .3, 'wood', root); box('trail', (s * .27, -.44, .6), (s * .2, -1.08, .1), .1, .2, 'wood', root); box('strap', (s * .305, .05, .84), (s * .305, -.08, .82), .13, .06, 'iron', root)
    x = s * .56; R = .56; n = 36; V, F = [], []
    for k in range(n):
        u = 2 * math.pi * k / n
        for r, d in ((R, -.05), (R, .05), (R - .1, .05), (R - .1, -.05)): V.append((x + d, r * math.cos(u), R + r * math.sin(u)))
    for k in range(n):
        for j in range(4): F.append((k * 4 + j, k * 4 + (j + 1) % 4, (k + 1) % n * 4 + (j + 1) % 4, (k + 1) % n * 4 + j))
    mesh('rim', V, F, 'wood', root, False); lathe('tire', [(x - .055, R - .02), (x - .055, R + .025), (x + .055, R + .025), (x + .055, R - .02)], 'iron', root, 'x', (0, 0, R), 36)
    for k in range(10):
        u = 2 * math.pi * k / 10 + .15; box('spoke', (x, 0, R), (x, (R - .06) * math.cos(u), R + (R - .06) * math.sin(u)), .055, .055, 'wood', root)
    lathe('hub', [(x - .11, 0), (x - .11, .07), (x - .05, .11), (x + .05, .11), (x + .11, .07), (x + .11, 0)], 'iron', root, 'x', (0, 0, R), 16)
box('axle', (-.55, 0, .56), (.55, 0, .56), .11, .11, 'wood', root); box('tie', (-.26, -1.04, .13), (.26, -1.04, .13), .1, .12, 'iron', root); 
root.location = (10 / FOC * DIST, DIST, 0)
# the camera: level, so upright things stay upright, with the frame slid down to the wall
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); cam.location = (0, 0, CAMH); cam.rotation_euler = (math.radians(90), 0, 0); cd.sensor_width = 36; cd.lens = 36 * FOC / BW; cd.shift_x = 10 / BW; cd.shift_y = -(CY - HOR) / BW; S.camera = cam
S.render.resolution_x = BW * UP; S.render.resolution_y = BH * UP; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'
S.render.threads_mode = 'FIXED'; S.render.threads = 3; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 24; S.cycles.use_denoising = False; S.cycles.max_bounces = 4
def lamp(rot, e, col, ang=.05):
    l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_euler = tuple(math.radians(v) for v in rot)
lamp((-74, 0, 0), 5.0, (1, .62, .34)); lamp((38, -42, 0), 2.3, (.95, .72, .85), .3)     # the low sun out in the bay, and soft sky light over the left shoulder
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.32, .24, .5, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .45
floor = mesh('floor', [(-9, 2, 0), (9, 2, 0), (9, 12, 0), (-9, 12, 0)], [(0, 1, 2, 3)], 'wood', None); floor.is_shadow_catcher = True; floor.hide_render = True
flat = {}
for n, c in MARK.items():
    m = bpy.data.materials.new('f_' + n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); flat[n] = m
info = {}; objs = [o for o in S.objects if o.type == 'MESH' and o is not floor]
for y in YAWS:
    root.rotation_euler = (0, 0, math.radians(-y)); bpy.context.view_layer.update(); tag = f'{y:+04.0f}'
    v = world_to_camera_view(S, cam, gun.matrix_world @ Vector((0, 1.34, 0))); info[tag] = [round(v.x * BW, 1), round((1 - v.y) * BH, 1)]
    S.cycles.samples = 24; S.render.filepath = f'{OUT}/lit{tag}.png'; bpy.ops.render.render(write_still=True)
    names = [o.data.materials[0].name for o in objs]
    for o, n in zip(objs, names): o.data.materials[0] = flat[n]
    S.cycles.samples = 4; S.render.filepath = f'{OUT}/mark{tag}.png'; bpy.ops.render.render(write_still=True)
    for o, n in zip(objs, names): o.data.materials[0] = mats[n]
json.dump({'box': [250 - BW // 2, CY - BH // 2, BW, BH], 'muzzle': info}, open(OUT + f'/cannon{YAWS[0]:+04.0f}.json', 'w'))
