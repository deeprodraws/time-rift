import os
# Shared pieces for boss pictures that are modelled and lit in Blender, then
# turned into pixels by pixels.py. Models face -X (left), +Z is up, meters.
import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix, noise

def reset(w, h, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True
    s.cycles.max_bounces = 4; s.cycles.volume_bounces = 1
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = d.type == 'OPTIX'
        s.cycles.device = 'CPU' if os.environ.get('CPU') else 'GPU'
    except Exception as e: print('cpu', e)
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'
    s.render.image_settings.color_mode = 'RGBA'; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    return s

def world(col, k):
    b = bpy.context.scene.world.node_tree.nodes.get('Background') or bpy.context.scene.world.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value = (*lin(col), 1); b.inputs[1].default_value = k

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

CHUNK = os.environ.get('CHUNK') == '1'     # flat-sided people and animals

ROUND = set('fl disc boss skull socket spark cheek void nose nostril tooth bell band crown horn ring b h brow ear hat iris lid lip white neck head jaw eye'.split())     # these keep their true shape
def mat(name, col, rough=.7, metal=0, col2=None, scale=8, bump=0, bscale=30, stretch=(1, 1, 1), emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    if CHUNK and name != 'hide': col2, bump = None, 0      # the pixel step wants clean flat colour
    if col2 or bump:
        co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; t.links.new(co.outputs['Object'], mp.inputs[0])
    if col2:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5; r = t.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .62
        r.color_ramp.elements[0].color = (*lin(col), 1); r.color_ramp.elements[1].color = (*lin(col2), 1)
        t.links.new(mp.outputs[0], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 3; q = t.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .03
        t.links.new(mp.outputs[0], n.inputs['Vector']); t.links.new(n.outputs[0], q.inputs['Height']); t.links.new(q.outputs[0], b.inputs['Normal'])
    return m

def mesh(name, verts, faces, m=None, smooth=True, parent=None):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(v) for v in verts], [], faces); d.update()
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o)
    if m: d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    if parent: o.parent = parent
    return o

def spline(pts, n):
    # smooth curve through control rows of numbers
    out = []; k = len(pts)
    for i in range(k - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(k - 1, i + 2)]
        for j in range(n):
            t = j / n; out.append([.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)])
    out.append(list(pts[-1])); return out

def loft(name, rows, m=None, seg=20, n=6, side=(0, 1, 0), pw=2.0, parent=None, smooth=True):
    # rows: x, y, z, up radius, side radius. pw > 2 gives flatter, boxier sides.
    off = 0; grow = 1
    if CHUNK and name not in ROUND and seg <= 30 and max(max(r[3], r[4]) for r in rows) > .035:      # bodies cut from flat planes, not turned on a lathe
        seg = 8 if seg > 10 else 6; n = 1; smooth = False; off = .5; grow = 1.05
    R = spline(rows, n); vs = []; fs = []; side = V(side)
    for i, r in enumerate(R):
        c = V(r[:3]); a, b = V(R[max(0, i - 1)][:3]), V(R[min(len(R) - 1, i + 1)][:3]); d = (b - a).normalized()
        s = side - d * side.dot(d); s = (s if s.length > .02 else V((1, 0, 0)) - d * d.x).normalized(); u = d.cross(s)
        for k in range(seg):
            q = 2 * math.pi * (k + off) / seg; co, si = math.cos(q), math.sin(q); f = (abs(co) ** pw + abs(si) ** pw) ** (-1 / pw)
            vs.append(c + (u * co * r[3] + s * si * r[4]) * f * grow + u * co * .001)
    for i in range(len(R) - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; fs.append((a, b, b + seg, a + seg))
    fs.append(tuple(range(seg))[::-1]); fs.append(tuple((len(R) - 1) * seg + k for k in range(seg)))
    o = mesh(name, vs, fs, m, smooth, parent); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o

def weld(objs, name, m, voxel=.014, smooth=4, parent=None):
    # joins separate solids into one skin
    vs = []; fs = []
    for o in objs:
        k = len(vs); vs += [v.co.copy() for v in o.data.vertices]; fs += [tuple(i + k for i in p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
    if CHUNK and name not in ('face', 'head', 'rat'): return mesh(name, vs, fs, m, False, parent)
    o = mesh(name, vs, fs, m, True, parent)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    c = o.modifiers.new('s', 'CORRECTIVE_SMOOTH' if False else 'SMOOTH'); c.iterations = smooth; c.factor = .5
    return o

def area(name, loc, look, size, power, col):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = power; d.color = lin(col); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (V(look) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def sun(direction, power, col, angle=.03):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = power; d.color = lin(col); d.angle = angle; o = bpy.data.objects.new('sun', d); bpy.context.collection.objects.link(o); o.rotation_euler = V(direction).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(loc, look, lens, shift=(0, 0)):
    d = bpy.data.cameras.new('c'); d.lens = lens; d.shift_x, d.shift_y = shift; o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (V(look) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
def shoot(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
    if CHUNK: who(path[:-4])
def who(path):
    # a second picture that says which object each pixel belongs to, for the pixel step
    s = bpy.context.scene; L = [o for o in s.objects if o.type == 'MESH' and not o.hide_render and not o.is_holdout and not o.is_shadow_catcher]; names = {}
    for i, o in enumerate(L): o.pass_index = i + 1; names[i + 1] = [o.data.materials[0].name if o.data.materials else '', o.name.split('.')[0]]
    m = bpy.data.materials.get('who')
    if not m:
        m = bpy.data.materials.new('who'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; k = t.links.new; inf = N('ShaderNodeObjectInfo'); c = N('ShaderNodeCombineColor'); em = N('ShaderNodeEmission'); out = N('ShaderNodeOutputMaterial')
        lo = N('ShaderNodeMath'); lo.operation = 'MODULO'; lo.inputs[1].default_value = 64; k(inf.outputs['Object Index'], lo.inputs[0]); hi = N('ShaderNodeMath'); hi.operation = 'DIVIDE'; hi.inputs[1].default_value = 64; k(inf.outputs['Object Index'], hi.inputs[0]); fl = N('ShaderNodeMath'); fl.operation = 'FLOOR'; k(hi.outputs[0], fl.inputs[0])
        for q, sock in ((lo, 'Red'), (fl, 'Green')): d = N('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = 63; k(q.outputs[0], d.inputs[0]); k(d.outputs[0], c.inputs[sock])
        k(c.outputs[0], em.inputs[0]); k(em.outputs[0], out.inputs[0])
    v = bpy.context.view_layer; keep = (s.cycles.samples, s.cycles.use_denoising, s.cycles.filter_width, s.view_settings.view_transform); v.material_override = m; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.filter_width = .01; s.view_settings.view_transform = 'Raw'
    s.render.filepath = path + '_id.png'; bpy.ops.render.render(write_still=True); v.material_override = None; s.cycles.samples, s.cycles.use_denoising, s.cycles.filter_width, s.view_settings.view_transform = keep
    import json; json.dump(names, open(path + '_id.json', 'w'))

def args():
    import sys
    a = sys.argv[sys.argv.index('--') + 1:]; return a[0], a[1], [int(x) for x in a[2].split(',')], int(a[3]), int(a[4])
def stage(k, sm, x0=0, x1=1, wide=480):     # wide > 480 also draws what stands past the right edge
    # the camera every boss picture uses: low, wide, horizon near the bottom
    s = reset(wide * k, 168 * k, sm); camera((0, 0, .9), (0, 10, .9), 35 * 480 / wide, ((wide - 480) / 2 / wide, 28 / wide)); x0 *= 480 / wide
    if x0 or x1 < 1: s.render.use_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 0, 1
    return s
def group(loc=(0, 0, 0), yaw=0, sc=1, parent=None):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, math.radians(yaw)); e.scale = (sc,) * 3; e.parent = parent; return e
def kids(e): return [o for c in e.children for o in [c] + kids(c)]
def cutout(e):          # hides what is behind it but is not drawn itself
    for o in kids(e): o.is_holdout = True
def unseen(e):          # still lights and shades, is not drawn
    for o in kids(e): o.visible_camera = False
def catcher(col='#806040'):
    g = mesh('g', [(-60, -5, 0), (60, -5, 0), (60, 90, 0), (-60, 90, 0)], [(0, 1, 2, 3)], mat('g', col)); g.is_shadow_catcher = True; return g
def point(loc, power, col, r=.3):
    d = bpy.data.lights.new('p', 'POINT'); d.energy = power; d.color = lin(col); d.shadow_soft_size = r; o = bpy.data.objects.new('p', d); bpy.context.collection.objects.link(o); o.location = loc; return o
def tube(name, pts, r, m, parent=None, seg=8, n=4, r2=None):
    k = len(pts) - 1; return loft(name, [tuple(p) + ((r + ((r if r2 is None else r2) - r) * i / k),) * 2 for i, p in enumerate(pts)], m, seg=seg, n=n, parent=parent)
def box(name, c, size, m, parent=None, rot=(0, 0, 0), bevel=0):
    x, y, z = (q / 2 for q in size); o = mesh(name, [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False, parent); o.location = c; o.rotation_euler = rot
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2
    return o
def rocky(fn, nu, nv, m, amp=.5, freq=.6, seed=0, parent=None):
    # a rock face: fn(u, v) -> point, pushed about by noise in hard-edged slabs
    vs = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            p = V(fn(i / nu, j / nv)); q = p * freq + V((seed, seed * 2, 0)); d = noise.fractal(q, .9, 2.1, 5) * amp + noise.cell(q * 2.2) * amp * .30; vs.append(p + V((d * .4, -d, d * .35)))
    return mesh('rock', vs, [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)], m, False, parent)
def brocade(m, col, scale=9, hole=.16, rim=.27):
    if CHUNK: return m
    # small round medallions woven over a cloth
    t = m.node_tree; N = t.nodes.new; L = t.links.new; b = t.nodes['Principled BSDF']; s = b.inputs['Base Color']; prev = s.links[0].from_socket if s.links else None
    co = N('ShaderNodeTexCoord'); v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; v.inputs['Randomness'].default_value = .12; L(co.outputs['Object'], v.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].color = (1, 1, 1, 1); e[1].position = hole * .5; e[1].color = (0, 0, 0, 1); x = e.new(hole); x.color = (1, 1, 1, 1); x = e.new(rim); x.color = (0, 0, 0, 1)
    L(v.outputs['Distance'], r.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(r.outputs[0], mx.inputs[0]); mx.inputs[7].default_value = (*lin(col), 1)
    if prev: L(prev, mx.inputs[6])
    L(mx.outputs[2], s); return m
def crease(o, size=.16, k=.05, seed=0):
    # pushes a smooth cloth into sharp uneven folds
    sd = o.modifiers.new('sub', 'SUBSURF'); sd.levels = sd.render_levels = 1; t = bpy.data.textures.new('cr', 'CLOUDS'); t.noise_scale = size; t.noise_type = 'HARD_NOISE'; t.noise_depth = 3; d = o.modifiers.new('cr', 'DISPLACE'); d.texture = t; d.strength = k; d.mid_level = .5; d.texture_coords = 'LOCAL'; return o
def layers(out, f, groups, over={}, only=None):
    # one build, one picture per layer. over: {layer: [layers that cut into it]}
    for n, e in groups.items():
        if only and n not in only: continue
        for m, g in groups.items():
            for o in kids(g): o.hide_render = m != n and m not in over.get(n, []); o.is_holdout = m != n
        shoot(f'{out}/{n}_{f}.png')
def copy(e, loc, yaw, sc):      # another of the same thing, sharing its shape
    g = group(loc, yaw, sc)
    for o in kids(e):
        c = o.copy(); bpy.context.collection.objects.link(c); c.parent = g
    return g
def cloth(name, fn, nu, nv, m, parent, thick=.012):
    vs = [V(fn(i / nu, j / nv)) for i in range(nu + 1) for j in range(nv + 1)]; o = mesh(name, vs, [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)], m, True, parent); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; return o

class act:
    # The pose for frame f. 0..N-1 is the idle loop, then 6 attack frames (two
    # winding up, the strike, three coming back) and 2 of flinching.
    # wind: drawn back, go: the strike, kick: the recoil after it, hurt: the flinch, on: 1 while acting
    def __init__(s, f, N=8):
        i = f - N; s.on = i >= 0; s.i = i; pick = lambda t: t[i] if 0 <= i < len(t) else 0.
        s.wind = pick((.55, 1, .15, 0, 0, 0)); s.go = pick((0, 0, 1, .9, .5, .15)); s.kick = pick((0, 0, .35, 1, .5, .15)); s.hurt = pick((0, 0, 0, 0, 0, 0, 1, .5))

def tilt(e, deg, px=0, dx=0, dz=0):
    # rock a finished group about a point on the ground at px; + lifts its front (its -X end). dx slides it, + is back
    from mathutils import Matrix as Mx
    p = Mx.Translation((px, 0, 0)); e.matrix_basis = e.matrix_basis @ Mx.Translation((dx, 0, dz)) @ p @ Mx.Rotation(math.radians(deg), 4, 'Y') @ p.inverted()
