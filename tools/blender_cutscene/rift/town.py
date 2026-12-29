# Pieces for towns and crowds in the Blender worlds (chapter 17 on): houses, cobbles, small far-off people, flags, smoke, and the rift as one object.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from lib import *

def glow_mat(name, col, k): m = mat(name, col, emit=k); m['nofog'] = 1; return m

# ---- many plain solids in one mesh per material (fast, and object coordinates are world coordinates)
class Pile:
    def __init__(s): s.d = {}
    def _at(s, m): return s.d.setdefault(m.name, (m, [], []))
    def quad(s, m, *p): _, v, f = s._at(m); k = len(v); v += [V(q) for q in p]; f.append(tuple(range(k, k + len(p))))
    def box(s, m, c, size, yaw=0, top=1.0):      # top < 1 tapers it
        _, v, f = s._at(m); k = len(v); a, b, h = (q / 2 for q in size); R = Matrix.Rotation(yaw, 3, 'Z')
        for z in (-1, 1):
            w = top if z > 0 else 1
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): v.append(V(c) + R @ V((x * a * w, y * b * w, z * h)))
        f += [tuple(k + i for i in q) for q in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
    def build(s, parent=None): return [mesh('pile', v, f, m, False, parent) for m, v, f in s.d.values()]

def cobble(name, a, b, gap, scale=3.2, rough=.45, bump=.7):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; co = t.nodes.new('ShaderNodeTexCoord'); q = S(t, co.outputs['Object'])
    v = new(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); put(t, q, v.inputs['Vector']); v.inputs['Scale'].default_value = scale; e = S(t, v.outputs['Distance']).smooth(.02, .12)
    w = new(t, 'ShaderNodeTexVoronoi'); put(t, q, w.inputs['Vector']); w.inputs['Scale'].default_value = scale; r = sep(t, w.outputs['Color'])[0]; c = mix(t, gap, mix(t, a, b, r), e); put(t, c, p.inputs['Base Color'])
    wet = noi(t, q, .35, 3).smooth(.45, .62); put(t, wet * -(rough - .10) + rough, p.inputs['Roughness']); bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05; put(t, e, bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); return m

def bricks(name, a, b, mortar, rough=.9):      # courses of brick on any upright wall
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; co = t.nodes.new('ShaderNodeTexCoord'); x, y, z = sep(t, co.outputs['Object']); br = new(t, 'ShaderNodeTexBrick'); put(t, comb(t, x + y, z, 0), br.inputs['Vector']); br.inputs['Scale'].default_value = 1.0
    for i, c in ((1, a), (2, b), (3, mortar)): br.inputs[i].default_value = (*lin(c), 1)
    br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .17; br.inputs['Mortar Size'].default_value = .018; soot = noi(t, comb(t, x, y, z * .4), .5, 4).smooth(.35, .7); put(t, mix(t, S(t, br.outputs[0]), mortar, soot * .45), p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough; return m

# ---- houses. s: which side of the street (-1 left, 1 right); the front stands at x and runs from y to y + d
def house(P, s, x, y, d, h, wall, roof, frame, dark, lit, rnd, floors=4, cols=3, litp=.4, base=0, shutters=None, dormers=True, z0=0):
    P.box(wall, (x + s * 3, y + d / 2, z0 + h / 2), (6, d - .06, h)); a, b, e = x - s * .25, x + s * 1.7, z0 + h; r = 2.4
    P.box(frame, (x - s * .06, y + d / 2, e - .1), (.36, d, .22)); P.box(frame, (x - s * .02, y + d / 2, z0 + h * .245), (.16, d, .12))
    P.quad(roof, (a, y, e), (a, y + d, e), (b, y + d, e + r), (b, y, e + r)); P.quad(roof, (b, y, e + r), (b, y + d, e + r), (x + s * 6, y + d, e + r + .6), (x + s * 6, y, e + r + .6)); P.quad(wall, (a, y, e), (b, y, e + r), (x + s * 6, y, e + r + .6), (x + s * 6, y, e)); P.quad(wall, (a, y + d, e), (b, y + d, e + r), (x + s * 6, y + d, e + r + .6), (x + s * 6, y + d, e))
    fh = h / floors
    for j in range(floors):
        for i in range(cols):
            yy = y + d * (i + .5) / cols; zz = z0 + fh * (j + .52); on = rnd.random() < litp; w, k = min(1.0, d / cols * .5), fh * .56
            if j == 0:
                if i == cols // 2: P.box(frame, (x - s * .02, yy, z0 + 1.15), (.12, 1.35, 2.3)); P.box(dark, (x - s * .07, yy, z0 + 1.05), (.1, 1.05, 2.1)); continue
            P.box(frame, (x - s * .02, yy, zz), (.12, w + .26, k + .26)); P.box(lit if on else dark, (x - s * .05, yy, zz), (.12, w, k)); P.box(frame, (x - s * .10, yy, zz), (.05, .07, k)); P.box(frame, (x - s * .10, yy, zz + k * .12), (.05, w, .07))
            if shutters and j: [P.box(shutters, (x - s * .10, yy + q * (w * .5 + .32), zz), (.06, .42, k + .1)) for q in (-1, 1)]
    if dormers:
        for i in range(max(1, cols - 1)):
            yy = y + d * (i + 1) / cols if cols > 1 else y + d / 2; on = rnd.random() < litp; P.box(wall, (x + s * .75, yy, e + 1.0), (1.5, 1.15, 1.5)); P.box(lit if on else dark, (x - s * .02, yy, e + 1.0), (.1, .7, .95)); P.quad(roof, (x - s * .15, yy - .75, e + 1.7), (x - s * .15, yy, e + 2.35), (x + s * 1.6, yy, e + 2.35), (x + s * 1.6, yy - .75, e + 1.7)); P.quad(roof, (x - s * .15, yy + .75, e + 1.7), (x - s * .15, yy, e + 2.35), (x + s * 1.6, yy, e + 2.35), (x + s * 1.6, yy + .75, e + 1.7)); P.quad(wall, (x - s * .05, yy - .7, e + 1.7), (x - s * .05, yy + .7, e + 1.7), (x - s * .05, yy, e + 2.3))
    for q in (.12, .86): P.box(wall, (x + s * 2.6, y + d * q, e + r + .8), (1.5, .7, 2.0)); [P.box(roof, (x + s * (2.1 + .5 * u), y + d * q, e + r + 2.0), (.26, .26, .5), top=.8) for u in range(3)]

# ---- far-off people: one mesh each, four walking poses swapped from picture to picture. They face +X
def fuse(objs, name):
    vs, fs, mi, ms = [], [], [], []
    for o in objs:
        k = len(vs); m = o.data.materials[0]; ms.append(m) if m not in ms else None; W_ = o.matrix_basis; vs += [W_ @ v.co for v in o.data.vertices]
        for p in o.data.polygons: fs.append(tuple(i + k for i in p.vertices)); mi.append(ms.index(m))
        d = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(v) for v in vs], [], fs); [d.materials.append(m) for m in ms]; d.polygons.foreach_set('material_index', mi); d.update(); return d
def mini_mesh(coat, legs, skin, hat, hatm, skirt=False, prop=None, pm=None, pm2=None, ph=0, belt=None, hair=None, kilt=None, run=1.0):
    a = [0, .42 * run, 0, -.42 * run][ph]; b = [.12, 0, .12, 0][ph]; o = []; L = lambda rows, m, seg=8, n=1, **k: o.append(loft('p', rows, m, seg=seg, n=n, smooth=False, **k))
    if not skirt:
        for sg, w in ((1, a), (-1, -a)): L([(0, .09 * sg, .88, .085, .085), (.40 * math.sin(w) + .03, .09 * sg, .46, .06, .06), (.80 * math.sin(w) - .05 * abs(w), .09 * sg, .07 + .05 * max(0, -w), .05, .05)], legs, 6); L([(.80 * math.sin(w) - .10, .09 * sg, .05, .05, .05), (.80 * math.sin(w) + .15, .09 * sg, .04, .035, .045)], hair or legs, 6)
    hem = .06 if skirt else .60; L([(0, 0, hem, .27 if skirt else .19, .30 if skirt else .24), (0, 0, (hem + 1) / 2, .19, .23), (0, 0, 1.02, .125, .17), (0, 0, 1.32, .13, .215), (0, 0, 1.43, .09, .17), (0, 0, 1.49, .05, .06)], coat, 10, 2)
    if belt: o.append(tube('b', [(.14, .20, 1.36), (.15, 0, 1.18), (.13, -.16, 1.0)], .03, belt, None, 5, 1)); o.append(tube('b', [(-.14, .20, 1.36), (-.15, 0, 1.18), (-.13, -.16, 1.0)], .03, belt, None, 5, 1))
    raised = prop in ('torch', 'pike', 'fist', 'flag', 'spear')
    if kilt: L([(0, 0, .52, .20, .25), (0, 0, .75, .19, .235), (0, 0, 1.0, .14, .18)], kilt, 10)
    for sg, w in ((1, -a), (-1, a)):
        if sg < 0 and raised: q = [(0, -.21, 1.38), (.22, -.30, 1.42), (.26, -.28, 1.72)]
        elif prop == 'aim': q = [(0, .21 * sg, 1.38), (.16, .20 * sg, 1.24), (.30 if sg < 0 else .52, -.08, 1.42)]
        elif sg < 0 and prop == 'musket': q = [(0, -.21, 1.38), (.04, -.27, 1.10), (.20, -.20, 1.12)]
        else: q = [(0, .21 * sg, 1.38), (.18 * math.sin(w), .26 * sg, 1.10), (.42 * math.sin(w) + .06, .25 * sg, .84)]
        o.append(tube('a', q, .062, coat, None, 6, 2, .05)); e = V(q[-1]); L([(e.x, e.y, e.z - .05, .02, .02), (e.x, e.y, e.z, .045, .045), (e.x, e.y, e.z + .05, .02, .02)], skin, 6)
    L([(.01, 0, 1.46, .05, .05), (.025, 0, 1.56, .085, .07), (.0, 0, 1.68, .10, .082), (-.01, 0, 1.77, .05, .05)], skin, 8)
    if hair: L([(-.04, 0, 1.50, .05, .06), (-.04, 0, 1.60, .08, .085), (-.03, 0, 1.70, .09, .09)], hair, 8)
    if hat == 'tricorn': L([(-.01, 0, 1.68, .11, .10), (-.01, 0, 1.80, .10, .09), (-.01, 0, 1.83, .03, .03)], hatm); o.append(mesh('t', [(.24, 0, 1.74), (-.16, .21, 1.76), (-.16, -.21, 1.76), (.06, .12, 1.69), (-.20, 0, 1.69), (.06, -.12, 1.69), (0, 0, 1.72)], [(0, 3, 6), (3, 1, 6), (1, 4, 6), (4, 2, 6), (2, 5, 6), (5, 0, 6)], hatm, False))
    elif hat == 'liberty': L([(-.01, 0, 1.66, .115, .10), (-.01, 0, 1.78, .10, .09), (.04, 0, 1.87, .07, .06), (.13, 0, 1.86, .03, .03)], hatm)
    elif hat == 'bonnet': L([(-.02, 0, 1.55, .10, .10), (-.03, 0, 1.68, .13, .115), (-.02, 0, 1.79, .07, .07), (-.02, 0, 1.81, .02, .02)], hatm)
    elif hat == 'cap': L([(-.01, 0, 1.69, .13, .115), (-.01, 0, 1.74, .15, .13), (-.02, 0, 1.79, .06, .06)], hatm)
    elif hat == 'brim': L([(0, 0, 1.70, .21, .20), (0, 0, 1.725, .20, .19), (-.01, 0, 1.74, .10, .09), (-.01, 0, 1.85, .085, .08), (-.01, 0, 1.86, .02, .02)], hatm)
    if prop == 'musket': o.append(tube('m', [(.24, -.19, .98), (.05, -.20, 1.42), (-.32, -.21, 2.28)], .034, pm, None, 5, 1)); o.append(tube('m', [(-.32, -.21, 2.28), (-.46, -.21, 2.62)], .02, pm2, None, 4, 1))
    if prop == 'aim': o.append(tube('m', [(.02, -.12, 1.40), (.35, -.11, 1.47), (1.15, -.09, 1.51)], .036, pm, None, 5, 1)); o.append(tube('m', [(1.15, -.09, 1.51), (1.52, -.09, 1.52)], .018, pm2, None, 4, 1))
    if prop == 'spear':      # a long cowhide shield on one arm, a spear in the other hand
        o.append(tube('m', [(-.35, -.30, 1.60), (.95, -.26, 1.86)], .024, pm, None, 5, 1)); L([(.95, -.26, 1.86, .02, .02), (1.05, -.255, 1.88, .05, .02), (1.30, -.25, 1.93, .005, .005)], pm2, 6)
        sh = hatm; P = [(.36, .20 + .30 * math.sin(q) * (1 - .15 * abs(math.cos(q))), .98 + .66 * math.cos(q)) for q in np.linspace(0, 6.283, 13)[:12]]; o.append(mesh('sh', P + [(.44, .20, .98)], [(i, (i + 1) % 12, 12) for i in range(12)] + [tuple(range(12))[::-1]], sh, False)); o.append(tube('st', [(.40, .20, .25), (.46, .20, .98), (.40, .20, 1.78)], .018, pm, None, 4, 1))
    if prop == 'pike': o.append(tube('m', [(.26, -.28, .62), (.30, -.28, 3.0)], .028, pm, None, 5, 1)); o.append(mesh('h', [(.30, -.28, 3.36), (.30, -.19, 3.04), (.30, -.37, 3.04), (.30, -.28, 2.94), (.34, -.28, 3.05), (.26, -.28, 3.05)], [(0, 1, 4), (0, 4, 2), (0, 5, 1), (0, 2, 5), (3, 4, 1), (3, 2, 4), (3, 1, 5), (3, 5, 2)], pm2, False))
    if prop == 'torch': o.append(tube('m', [(.26, -.28, 1.5), (.30, -.28, 2.18)], .032, pm, None, 5, 1)); L([(.30, -.28, 2.12, .05, .05), (.30, -.28, 2.26, .10, .10), (.29 + .04 * (ph % 2), -.28, 2.42, .06, .06), (.30 - .05 * (ph % 2), -.28, 2.58, .01, .01)], pm2, 6)
    return fuse(o, 'mini')
class Mini:
    def __init__(s, sc=1.0, **k): s.m = [mini_mesh(ph=i, **k) for i in range(4)]; s.sc = sc
    def one(s): o = bpy.data.objects.new('mini', s.m[0]); bpy.context.collection.objects.link(o); o.scale = (s.sc,) * 3; o['k'] = 0; return o, s
def pose(p, x, y, z, yaw, step=0, bob=0):      # step: how many poses it has walked; standing people use 1
    o, s = p; o.data = s.m[int(step) % 4]; o.location = (x, y, z + bob); o.rotation_euler = (0, 0, yaw)

# ---- a waving flag: bands of colour down it (up=False) or side by side (up=True)
class Flag:
    def __init__(s, w, h, cols, up=False, canton=None, star=None, n=18):
        s.w, s.h, s.n, s.o = w, h, n, []; K = len(cols); s.k = K
        for i, m in enumerate(cols): s.o.append((mesh('flag', [(0, 0, 0)] * (2 * (n + 1)), [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], m, True), (i / K, (i + 1) / K) if not up else None, (i / K, (i + 1) / K) if up else None, 0))
        if canton: s.o.append((mesh('flag', [(0, 0, 0)] * (2 * (n + 1)), [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], canton, True), (0, 7 / 13), (0, .42), .025))
        s.st = [(mesh('star', [(0, 0, 0)] * 4, [(0, 1, 2, 3)], star, False), .21 + .125 * math.cos(q) , .27 + .17 * math.sin(q)) for q in np.linspace(0, 6.283, 14)[:13]] if star else []
    def frame(s, p, t, om, yaw=0, droop=.12, amp=.16):      # p: where its top corner meets the pole; om: wave speed (use whole turns per loop)
        c, q = math.cos(yaw), math.sin(yaw)
        def at(u, v, off=0): a = amp * s.w * u ** .8 * math.sin(u * 6.5 - om * t); L = u * s.w * .96; return (p[0] + L * c - (a + off) * q, p[1] + L * q + (a - off) * c if abs(c) > .5 else p[1] + L * q + a * c, p[2] - v * s.h - droop * s.w * u * u + .05 * s.w * math.sin(u * 5 - om * t + 1) * u)
        for o, vv, uu, off in s.o:
            v0, v1 = vv or (0, 1); u0, u1 = uu or (0, 1); pts = []
            for j in range(s.n + 1): u = u0 + (u1 - u0) * j / s.n; pts += [at(u, v0, off), at(u, v1, off)]
            o.data.vertices.foreach_set('co', np.array(pts, 'f').ravel()); o.data.update()
        for o, u, v in s.st: o.data.vertices.foreach_set('co', np.array([at(u + a, v + b, .06) for a, b in ((-.022, 0), (0, -.032), (.022, 0), (0, .032))], 'f').ravel()); o.data.update()

# ---- smoke that repeats exactly: `same` puffs pass in every loop of T seconds
class Smoke:
    def __init__(s, m, n=24, same=6, T=3.0, seed=1):
        s.n, s.same, s.T = n, same, T; r = random.Random(seed); s.r = [[r.uniform(-1, 1) for _ in range(5)] for _ in range(same)]; s.o = []; me = []
        for k in range(3):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3); o = bpy.context.object; [setattr(v, 'co', v.co * (1 + .55 * mnoise.fractal(v.co * 1.1 + V((k * 7 + seed, 0, 0)), .9, 2, 4))) for v in o.data.vertices]; o.data.materials.append(m); me.append(o.data); bpy.data.objects.remove(o)
        for i in range(n): o = bpy.data.objects.new('puff', me[i % same % 3]); bpy.context.collection.objects.link(o); s.o.append(o)
    def frame(s, t, p, path, r0, r1, wob=.5):      # path(k): how far the puff has gone at k in 0..1
        for i, o in enumerate(s.o):
            q = i + t * s.same / s.T; k = (q % s.n) / s.n; a = s.r[i % s.same]; R = (r0 + (r1 - r0) * k ** .8) * min(1, k * 14 + .3) * min(1, (1 - k) * 5); o.scale = (R * (1 + .2 * a[3]),) * 3; o.location = V(p) + V(path(k)) + V(a[:3]) * wob * R; o.rotation_euler = (a[0] * 3 + k * 2, a[1] * 3, a[2] * 3 + k)

def lumps(m, pts, seed=0):      # leafy masses: rough hard-sided balls
    vs, fs = [], []; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2); o = bpy.context.object; base = [v.co.copy() for v in o.data.vertices]; F = [tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
    for i, (x, y, z, r) in enumerate(pts): k = len(vs); vs += [V((x, y, z)) + c * r * (1 + .7 * mnoise.noise(c * 1.7 + V((i * 3.1 + seed, 0, 0)))) for c in base]; fs += [tuple(a + k for a in f) for f in F]
    return mesh('leaf', vs, fs, m, False)

# ---- a camera that stays level, so walls stay upright: the horizon sits at `hor` (0 to 270 on the game screen)
def level(cam, loc, lens, hor, yaw=0, cx=240): cam.location = loc; cam.rotation_euler = (math.pi / 2, 0, -yaw); d = cam.data; d.lens = lens; d.dof.use_dof = False; d.shift_y = (hor - 135) / 480; d.shift_x = (240 - cx) / 480
def screen(cam_loc, lens, hor, px, py, dist): f = lens / 36 * 480; return V(cam_loc) + V(((px - 240) / f * dist, dist, (hor - py) / f * dist))      # the point seen at (px, py), that far away
def ground_at(cam_loc, lens, hor, px, py, z=0): f = lens / 36 * 480; d = (cam_loc[2] - z) * f / (py - hor); return screen(cam_loc, lens, hor, px, py, d)

# ---- the rift of chapter 16 (scene.py) at any place and size: K = 1 is 82 m tall
class Rift:
    def __init__(s, C, K):
        s.C, s.K = V(C), K; rnd = random.Random(9); g = s.g = group(C, 0, K); rm = bpy.data.materials.new('riftm'); rm['nofog'] = 1; rm.use_nodes = True; t = rm.node_tree; t.nodes.remove(t.nodes['Principled BSDF']); a = new(t, 'ShaderNodeAttribute', attribute_name='edge'); e = S(t, a.outputs['Fac']); g_ = t.nodes.new('ShaderNodeTexCoord'); P = S(t, g_.outputs['Object']); T = value(t, 'time'); x, y, z = sep(t, P.k)
        n = noi(t, comb(t, x * 1.25 + T * 2, T * 2.5, z * .62 - T * 9), .085, 4, .55, dist=2.6); col = mix(t, '#12063a', '#7a2ee8', n.smooth(.34, .58)); col = mix(t, col, '#ff8ae8', n.smooth(.55, .72)); deep = (e + (n - .5) * 1.1).smooth(.26, .02); col = mix(t, col, '#d890f8', deep); col = mix(t, col, '#fffaff', (e + (n - .5) * .9).smooth(.07, -.06)); hot = (e + (n - .5) * .3).smooth(.76, .92); col = mix(t, col, '#ff9af0', hot); col = mix(t, col, '#ffffff', (e + (n - .5) * .12).smooth(.88, .97))
        em = t.nodes.new('ShaderNodeEmission'); put(t, col, em.inputs[0]); t.links.new(em.outputs[0], t.nodes['Material Output'].inputs[0]); s.H, s.N = 41, 90; s.jag = []; H, N = s.H, s.N
        for _ in range(3):
            ks = [0]; v = [0]
            while ks[-1] < N: ks.append(ks[-1] + rnd.choice((7, 10, 14, 18))); v.append((1 if len(ks) % 2 else -1) * rnd.uniform(.2, 1.1))
            s.jag.append([float(np.interp(i, ks, v)) + rnd.uniform(-.03, .03) for i in range(N + 1)])
        s.o = mesh('rift', [(0, 0, 0)] * (5 * (N + 1)), [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(N) for j in range(4)], rm, False, g); ea = s.o.data.attributes.new('edge', 'FLOAT', 'POINT'); ea.data.foreach_set('value', np.tile([1, .72, 0, .72, 1], N + 1).astype('f'))
        cm = glow_mat('crack', '#ffd0ff', 9); s.cr = []
        for i in range(13):
            q = 1 if i % 2 else -1; z0 = -32 + i * 5.4; p = V((q * 4, 0, z0)); b = [p.copy()]; an = rnd.uniform(-.5, .8)
            for j in range(rnd.randint(5, 9)): an += rnd.uniform(-.7, .7) * (.9 if j else 0); p = p + V((q * math.cos(an), 0, math.sin(an))) * rnd.uniform(2, 5); b.append(p.copy())
            s.cr.append((tube('crack', b, .42, cm, g, 4, 1, .04), q, z0, rnd.random()))
    def frame(s, o, t):      # o: seconds since it began to tear (may be below 0). Returns how bright its light is
        H, N, jag = s.H, s.N, s.jag; w = 0 if o < 0 else (.10 + .90 * ease(o / 1.5) + .12 * math.exp(-o * 2) * math.sin(o * 14)); hh = ease((o + .25) / .7); vs = []; o = max(0, o)
        for i in range(N + 1):
            u = i / N * 2 - 1; half = max(0, 1 - abs(u) ** 1.7); off = 6.5 * jag[2][i] * half ** .5 * (.4 + .6 * w) + 4 * math.sin(u * 2.6); off *= hh ** 1.5; wob = .6 * math.sin(t * 7 + i * .9)
            for sx in (-1, -.72, 0, .72, 1): j = jag[0 if sx < 0 else 1][i]; hw = (24 * w * half ** .8 + .5) * (1 + (.30 if sx < 0 else .22) * j) + wob * w * half; vs.append((off + sx * max(.75 * hh, hw), 0, u * H * hh))
        s.o.data.vertices.foreach_set('co', np.array(vs, 'f').ravel()); s.o.data.update(); s.o.hide_render = hh <= 0
        for ob, q, z0, ph in s.cr: k = ease((o - .15 - ph * .5) / .5); ob.scale = (max(.001, k), 1, 1); ob.location = (q * 16 * w * max(0, 1 - abs(z0 / H) ** 1.7) - q * 4 * k, 1, 0); ob.hide_render = k <= 0 or math.sin(t * (17 + 9 * ph) + ph * 40) < -.55
        return w * (1 + .10 * math.sin(t * 9) + .06 * math.sin(t * 23)) + 1.6 * math.exp(-o * 3.5) * (o > 0)
