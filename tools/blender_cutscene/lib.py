# Shared pieces for cinematic cutscenes built in Blender: sky, sea, fog, ships, palms, people.
# Scenes are modelled in meters, +Z up. pixel_film.py turns the renders into game pixels.
import bpy, math, sys, os, random
import numpy as np
from mathutils import Vector as V, Matrix, Euler, noise as mnoise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import mat, mesh, loft, tube, box, cloth, lin, sun, point, group, kids, spline, crease, camera, area

def start(w=960, h=540, samples=16, rt=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'
    e = s.eevee; e.taa_render_samples = samples; e.use_raytracing = rt; e.use_shadows = True
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = False; s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.image_settings.compression = 20
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; return s

# ---- tiny language for shader nodes: S(socket) with + - * / and friends
class S:
    def __init__(s, t, sock): s.t, s.k = t, sock
    def m(s, op, *a, clamp=False):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((s,) + a): put(s.t, x, n.inputs[i])
        return S(s.t, n.outputs[0])
    __add__ = __radd__ = lambda s, o: s.m('ADD', o)
    __mul__ = __rmul__ = lambda s, o: s.m('MULTIPLY', o)
    __sub__ = lambda s, o: s.m('SUBTRACT', o)
    __truediv__ = lambda s, o: s.m('DIVIDE', o)
    __pow__ = lambda s, o: s.m('POWER', o)
    def rsub(s, o): return (s * -1) + o
    def max(s, o): return s.m('MAXIMUM', o)
    def min(s, o): return s.m('MINIMUM', o)
    def smooth(s, a, b):
        n = s.t.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; put(s.t, s, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return S(s.t, n.outputs[0])
def put(t, x, inp):
    if isinstance(x, S): t.links.new(x.k, inp)
    elif isinstance(x, str): inp.default_value = (*lin(x), 1)
    else: inp.default_value = x
def new(t, kind, **p):
    n = t.nodes.new(kind)
    for k, v in p.items(): setattr(n, k, v)
    return n
def mix(t, a, b, f):
    n = new(t, 'ShaderNodeMix', data_type='RGBA'); n.clamp_factor = True; put(t, f, n.inputs[0]); put(t, a, n.inputs[6]); put(t, b, n.inputs[7]); return S(t, n.outputs[2])
def sep(t, v): n = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(v, n.inputs[0]); return [S(t, o) for o in n.outputs]
def comb(t, x, y, z): n = t.nodes.new('ShaderNodeCombineXYZ'); [put(t, q, n.inputs[i]) for i, q in enumerate((x, y, z))]; return S(t, n.outputs[0])
def noi(t, vec, scale, detail=5, rough=.55, w=None, dist=0):
    n = new(t, 'ShaderNodeTexNoise', noise_dimensions='4D' if w is not None else '3D'); put(t, vec, n.inputs['Vector']); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = dist
    if w is not None: put(t, w, n.inputs['W'])
    return S(t, n.outputs[0])
def dotv(t, a, b): n = new(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); put(t, a, n.inputs[0]); n.inputs[1].default_value = b; return S(t, n.outputs['Value'])
def value(t, name, v=0): n = t.nodes.new('ShaderNodeValue'); n.name = name; n.outputs[0].default_value = v; return S(t, n.outputs[0])

# ---- air: one horizon colour with a glow round the sun, shared by the sky and by distance
class Air:
    def __init__(s, haze, glow, sundir, dist, p=8, k=1.0, top=1.0): s.haze, s.glow, s.sd, s.dist, s.p, s.k, s.top = haze, glow, V(sundir).normalized(), dist, p, k, top
    def colour(s, t, viewdir): return mix(t, s.haze, s.glow, (dotv(t, viewdir, tuple(s.sd)).max(0) ** s.p) * s.k)
def fog_all(air):
    for m in bpy.data.materials:
        if m.get('nofog') or not m.node_tree: continue
        t = m.node_tree; out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
        if not out.inputs[0].links: continue
        src = out.inputs[0].links[0].from_socket; g = t.nodes.new('ShaderNodeNewGeometry'); inv = new(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], inv.inputs[0]); inv.inputs['Scale'].default_value = -1
        cd = t.nodes.new('ShaderNodeCameraData'); d = S(t, cd.outputs['View Distance']); f = ((d * value(t, 'fog', -1 / air.dist)).m('EXPONENT')).rsub(1) * air.top
        e = t.nodes.new('ShaderNodeEmission'); put(t, air.colour(t, S(t, inv.outputs[0])), e.inputs[0]); mx = t.nodes.new('ShaderNodeMixShader'); put(t, f, mx.inputs[0]); t.links.new(src, mx.inputs[1]); t.links.new(e.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])

def sky(air, zenith, mid, cloud_dark, cloud_lit, cover=.5, soft=.18, scale=.55, stars=0, disc=None, height=.10, strength=1.0, stretch=(1, 1), lit_k=3.2, rift=None):
    # clouds sit on a flat ceiling, lit on the side that faces the sun
    t = bpy.context.scene.world.node_tree; t.nodes.clear(); co = t.nodes.new('ShaderNodeTexCoord'); D = S(t, co.outputs['Generated']); x, y, z = sep(t, D.k); T = value(t, 'time'); up = z.max(0)
    c = mix(t, mix(t, air.colour(t, D), mid, up.smooth(0, .30)), zenith, up.smooth(.15, .85)); sd = air.sd; dt = dotv(t, D, tuple(sd)).max(0)
    if stars:
        v = new(t, 'ShaderNodeTexVoronoi'); put(t, D, v.inputs['Vector']); v.inputs['Scale'].default_value = 90; d = S(t, v.outputs['Distance']); br = noi(t, D, 60, 0).smooth(.45, .75); st = d.smooth(.13, .03) * br * up.smooth(.03, .25) * stars
        band = noi(t, D, 3.2, 7, .62).smooth(.42, .80) * (dotv(t, D, (.62, -.25, .74)).m('ABSOLUTE').smooth(.42, .0)); c = mix(t, c, '#5a6aa8', band * .55); c = mix(t, c, '#f4f2ff', st)
    k = (up + height); px, py = x / k * stretch[0] + T * .02, y / k * stretch[1]; P = comb(t, px, py, T * .03); q = V((sd.x, sd.y, 0)); q = q.normalized() * .22 if q.length > .01 else q; P2 = comb(t, px + q.x, py + q.y, T * .03)
    a = noi(t, P, scale, 8, .60, dist=.25); b = noi(t, P2, scale, 8, .60, dist=.25); den = a.smooth(1 - cover - soft, 1 - cover + soft) * up.smooth(.0, .07); lit = ((a - b) * lit_k + .30).max(0).min(1) * ((dt ** 3) * .75 + .25)
    cl = mix(t, cloud_dark, cloud_lit, lit); cl = mix(t, cl, air.colour(t, D), up.smooth(.22, .0)); c = mix(t, c, cl, den * .94)
    if disc: r0, r1, col = disc; c = mix(t, c, air.glow, dt.smooth(math.cos(r1 * 5), 1) * .8); c = mix(t, c, col, dt.smooth(math.cos(r1), math.cos(r0)) * (den * -.35 + 1))
    if rift: rd, rc, rp = rift; g = (dotv(t, D, tuple(V(rd).normalized())).max(0) ** rp) * value(t, 'rift'); c = mix(t, c, rc, g * (den * .65 + .35))
    bg = t.nodes.new('ShaderNodeBackground'); put(t, c, bg.inputs[0]); F = value(t, 'flash', strength); put(t, F, bg.inputs[1]); o = t.nodes.new('ShaderNodeOutputWorld'); t.links.new(bg.outputs[0], o.inputs[0]); return t

# ---- the sea: a sum of rolling waves on a fan of points that is always dense near the camera
class Sea:
    def __init__(s, seed, wind, longest, height, n=56, shortest=1.6, chop=.8, spread=.6, extra=()):
        r = np.random.default_rng(seed); L = longest * (shortest / longest) ** np.linspace(0, 1, n); a = wind + r.normal(0, spread, n) * np.linspace(.45, 1.5, n); A = L ** 1.05 * r.uniform(.5, 1, n); A *= height / np.sqrt((A ** 2).sum() / 2) / 4
        for l, amp, ang, ph in extra: L = np.append(L, l); A = np.append(A, amp); a = np.append(a, ang)
        s.L, s.A, s.k = L, A, 2 * np.pi / L; s.dx, s.dy = np.cos(a), np.sin(a); s.w = np.sqrt(9.81 * s.k); s.ph = r.uniform(0, 6.283, len(L)); s.chop = chop
        for i, e in enumerate(extra): s.ph[n + i] = e[3]
    def at(s, x, y, t, space=None, minL=0):
        X = np.array(x, float); Y = np.array(y, float); Z = np.zeros_like(X); F = np.zeros_like(X); ox, oy = X.copy(), Y.copy()
        for i in range(len(s.L)):
            if s.L[i] < minL: continue
            f = 1. if space is None else np.clip(s.L[i] / (space * 2.2) - .6, 0, 1)
            th = s.k[i] * (s.dx[i] * ox + s.dy[i] * oy) - s.w[i] * t + s.ph[i]; si, co = np.sin(th), np.cos(th); a = s.A[i] * f; Z += a * si; X += s.chop * s.dx[i] * a * co; Y += s.chop * s.dy[i] * a * co; F += s.k[i] * a * si
        return X, Y, Z, F
    def build(s, m, rows=380, cols=460, near=1.2, far=5000, fov=1.5):
        s.rows, s.cols, s.near, s.far, s.fov = rows, cols, near, far, fov; i, j = np.mgrid[0:rows, 0:cols]; s.r = near * (far / near) ** (i / (rows - 1)); s.q = (j / (cols - 1) - .5) * fov; s.sp = np.maximum(s.r * fov / cols, s.r * (math.log(far / near) / rows) * .5)
        a = (i[:-1, :-1] * cols + j[:-1, :-1]).ravel(); f = np.stack([a, a + 1, a + cols + 1, a + cols], 1); me = bpy.data.meshes.new('sea'); me.vertices.add(rows * cols); me.loops.add(f.size); me.polygons.add(len(f)); me.loops.foreach_set('vertex_index', f.ravel().astype('i')); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype='i')); me.update(calc_edges=True)
        me.attributes.new('foam', 'FLOAT', 'POINT'); me.attributes.new('high', 'FLOAT', 'POINT'); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(f)); s.o = bpy.data.objects.new('sea', me); bpy.context.collection.objects.link(s.o); return s
    def frame(s, t, cam, look, foam=(.42, .75), hulls=(), extra=None):
        # hulls: (x, y, yaw, half length, half width, speed) leave foam at the waterline and a wake behind
        d_ = V(look) if V(look).length < 1.01 else V(look) - V(cam); d_.normalize(); th = math.atan2(d_.y, d_.x); fv = 6.2832 if d_.z < -.42 else max(s.fov, 2.1 if d_.z < -.2 else 0); nr = min(s.near, max(.25, .45 * abs(cam[2]))); i, j = np.mgrid[0:s.rows, 0:s.cols]; s.r = nr * (s.far / nr) ** (i / (s.rows - 1)); s.q = (j / (s.cols - 1) - .5) * fv; s.sp = np.maximum(s.r * fv / s.cols, s.r * (math.log(s.far / nr) / s.rows) * .5); x = cam[0] + s.r * np.cos(th + s.q); y = cam[1] + s.r * np.sin(th + s.q); s.t = t; X, Y, Z, F = s.at(x, y, t, s.sp); fo = np.clip((F - foam[0]) / (foam[1] - foam[0]), 0, 1)
        for hx, hy, ya, hl, hw, sp in hulls:
            u = (X - hx) * math.cos(ya) + (Y - hy) * math.sin(ya); v = -(X - hx) * math.sin(ya) + (Y - hy) * math.cos(ya); d = np.hypot(np.maximum(np.abs(u) - hl * .55, 0) / (hl * .45), v / hw); fo = np.maximum(fo, np.clip(1.75 - d, 0, 1) * .95 * sp)
            b = -u + hl * .8; vee = np.abs(np.abs(v) - hw * .7 - b * .26); fo = np.maximum(fo, sp * np.clip(1 - vee / (.5 + b * .035), 0, 1) * np.exp(-np.maximum(b, 0) / (hl * 2.2)) * (b > 0)); w = -u - hl * .85; fo = np.maximum(fo, sp * .85 * np.clip(1 - np.abs(v) / (hw * .75 + np.maximum(w, 0) * .05), 0, 1) * np.exp(-np.maximum(w, 0) / (hl * 2.8)) * (w > 0))
        if extra: Z, fo = extra(X, Y, Z, fo)
        me = s.o.data; me.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype('f').ravel()); me.attributes['foam'].data.foreach_set('value', fo.astype('f').ravel()); me.attributes['high'].data.foreach_set('value', Z.astype('f').ravel()); me.update()
    def ride(s, x, y, yaw, t, half=9, wide=3, draft=0, minL=11, follow=1.0):
        c, q = math.cos(yaw), math.sin(yaw); P = [(half * c, half * q), (-half * c, -half * q), (-wide * q, wide * c), (wide * q, -wide * c)]; z = [float(s.at(x + a, y + b, t, minL=minL)[2]) for a, b in P]; pitch = -math.atan2(z[0] - z[1], 2 * half) * follow; roll = math.atan2(z[2] - z[3], 2 * wide) * .55 * follow
        return V((x, y, sum(z) / 4 + draft)), Euler((roll, pitch, yaw), 'XYZ')
def water(deep, shallow, foamcol='#e8f0f2', rough=.10, crest=(0, 3), ripple=.5, rscale=1.6, foamscale=1.3, spec=.5):
    m = bpy.data.materials.new('water'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeNewGeometry'); P = S(t, g.outputs['Position']); T = value(t, 'time')
    a = new(t, 'ShaderNodeAttribute', attribute_name='foam'); h = new(t, 'ShaderNodeAttribute', attribute_name='high'); fo = S(t, a.outputs['Fac']); hi = S(t, h.outputs['Fac']); x, y, z = sep(t, P.k); Q = comb(t, x, y, T * .5)
    n1 = noi(t, Q, foamscale, 6, .65, dist=.6); n2 = noi(t, Q, foamscale * .35, 4, .6); v = new(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); put(t, Q, v.inputs['Vector']); v.inputs['Scale'].default_value = foamscale * .9; web = S(t, v.outputs['Distance']).smooth(.10, .0)
    f = ((fo * 1.5 + n1 * 1.1 + web * .16 - 1.12).smooth(.0, .32)).max((n2 * n1 * web).smooth(.30, .55) * .5); col = mix(t, deep, shallow, hi.smooth(*crest)); put(t, mix(t, col, foamcol, f), b.inputs['Base Color']); put(t, f * .7 + rough, b.inputs['Roughness']); b.inputs['IOR'].default_value = 1.33; b.inputs['Specular IOR Level'].default_value = spec
    r = noi(t, Q, rscale, 5, .6); cd = t.nodes.new('ShaderNodeCameraData'); near = (S(t, cd.outputs['View Distance']) / -90).m('EXPONENT'); bp = t.nodes.new('ShaderNodeBump'); put(t, near * ripple, bp.inputs['Strength']); bp.inputs['Distance'].default_value = .25; put(t, r + f * .5, bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal']); return m
def tick(t, flash=None):
    for tr in [m.node_tree for m in bpy.data.materials if m.node_tree] + [bpy.context.scene.world.node_tree]:
        n = tr.nodes.get('time')
        if n: n.outputs[0].default_value = t
    if flash is not None: bpy.context.scene.world.node_tree.nodes['flash'].outputs[0].default_value = flash

# ---- loose bits (spray, sparks) as one mesh rebuilt every frame
class Bits:
    O = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float); FA = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]])
    def __init__(s, m): s.m = m; s.o = None
    def set(s, p, r):
        if s.o: d = s.o.data; bpy.data.objects.remove(s.o); bpy.data.meshes.remove(d); s.o = None
        if len(p) == 0: return
        v = (p[:, None] + s.O[None] * np.asarray(r)[:, None, None]).reshape(-1, 3); f = (np.arange(len(p))[:, None, None] * 6 + s.FA[None]).reshape(-1, 3); s.o = mesh('bits', v, f.tolist(), s.m, False)

# ---- the ship. Bow points to +X.
def sail_image(name, cross=True, base=(222, 205, 170), seed=1):
    W = 256; r = np.random.default_rng(seed); y, x = np.mgrid[0:W, 0:W] / W; n = np.zeros((W, W))
    for o in (4, 8, 16, 32): g = r.random((o + 1, o + 1)); i = np.minimum((y * o).astype(int), o - 1); j = np.minimum((x * o).astype(int), o - 1); fy, fx = y * o - i, x * o - j; n += (g[i, j] * (1 - fy) * (1 - fx) + g[i + 1, j] * fy * (1 - fx) + g[i, j + 1] * (1 - fy) * fx + g[i + 1, j + 1] * fy * fx) / o * 4
    n = (n - n.min()) / (n.max() - n.min()); c = np.array(base, float)[None, None] * (.80 + .24 * n[..., None]); c *= (1 - .22 * ((x * 9) % 1 < .07))[..., None]; c *= (1 - .18 * np.abs((y * 4) % 1 - .5).__lt__(.03))[..., None]; c *= (1 - .3 * np.clip((.16 - y) / .16, 0, 1) * n)[..., None]
    if cross:
        u, v = np.abs(x - .5), np.abs(y - .52); arm = lambda a, b: (a < .33) & (b < .045 + .16 * np.clip(a / .33, 0, 1) ** 1.6); k = arm(u, v) | arm(v, u); c[k] = np.array([158, 26, 30]) * (.75 + .35 * n[k][:, None])
    im = bpy.data.images.new(name, W, W); im.pixels = np.dstack([c / 255, np.ones((W, W))]).clip(0, 1).astype('f').ravel(); im.pack(); return im
def sail_mat(name, im, trans=.45):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .1; i = new(t, 'ShaderNodeTexImage', image=im); t.links.new(i.outputs[0], b.inputs['Base Color']); tr = t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(i.outputs[0], tr.inputs[0]); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans; o = t.nodes['Material Output']; t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0]); return m
def planks(name, a, b, width=.32, axis=2, rough=.75):
    # long boards with dark gaps, each board its own shade
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; co = t.nodes.new('ShaderNodeTexCoord'); q = sep(t, co.outputs['Object']); u = q[axis] / width; cell = u.m('FLOOR'); fr = u.m('FRACT'); L = q[0]; sh = noi(t, comb(t, cell * 7.3, (L / 5 + cell * .37).m('FLOOR') * 3.1, 0), 1, 0); gr = noi(t, comb(t, L * .5, u * 5, 0), 2.5, 4); c = mix(t, a, b, (sh * .7 + gr * .5 - .1).max(0).min(1)); gap = fr.smooth(.10, .0).max(fr.smooth(.90, 1.0)); put(t, mix(t, c, '#0c0706', gap * .85), p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough
    bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .04; put(t, gap.rsub(1) + gr * .3, bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); return m
class Kit:
    def __init__(s, trans=.45, lamp=30):
        s.hull = planks('hull', '#3b2114', '#7a4a28'); s.dark = mat('tar', '#1d1210', .6); s.deck = planks('deck', '#7a5a3a', '#a9845a', .24, 1); s.trim = mat('trim', '#8a5a2a', .6, col2='#b07a38', scale=3); s.red = mat('red', '#7a1f1c', .7); s.rope = mat('rope', '#2a1c14', .9); s.spar = mat('spar', '#5a3a22', .7, col2='#7a5230', scale=4)
        s.cross = sail_mat('sailx', sail_image('sx'), trans); s.plain = sail_mat('sailp', sail_image('sp', False, seed=4), trans); s.flag = mat('flag', '#a81e24', .8); s.lamp = mat('lamp', '#ffb347', emit=lamp); s.gold = mat('gold', '#c08a30', .35, .8)
T0 = lambda t: 2.3 + 1.45 * math.sin(math.pi / 2 * t / .45) if t < .45 else 3.75 * max(0, 1 - ((t - .45) / .55) ** 2.5) ** .75
sheer = lambda t: 2.1 + 1.1 * (max(0, .36 - t) / .36) ** 1.2 + 1.7 * (max(0, t - .62) / .38) ** 1.7
def side(t, v):
    ex = .42 + .75 * abs(t - .42) ** 1.5 * 2.2; z = -2.3 + (sheer(t) + 2.3) * v; hb = T0(t) * math.sin(math.pi / 2 * min(1, v / .72)) ** ex * (1 - .09 * max(0, (v - .72) / .28)); return V((-11 + 20 * t + 3.0 * t ** 5 * v ** .8 - 1.2 * (1 - t) ** 6 * v, hb, z))
def ship(k, sails='full', parent=None, fore=None, crew=0, light=0, seed=0, billow=1.0, rig=True):
    g = group(parent=parent); R = random.Random(seed); N, M = 40, 16; vs = []; fs = []
    for sg in (1, -1):
        o = len(vs)
        for i in range(N + 1):
            for j in range(M + 1): p = side(i / N, j / M); vs.append(V((p.x, p.y * sg, p.z)))
        for i in range(N):
            for j in range(M): a = o + i * (M + 1) + j; f = (a, a + M + 1, a + M + 2, a + 1); fs.append(f if sg < 0 else f[::-1])
    mesh('hull', vs, fs, k.hull, True, g); tr = [side(0, j / M) for j in range(M + 1)]; mesh('transom', tr + [V((p.x, -p.y, p.z)) for p in tr], [(j, j + 1, M + 2 + j, M + 1 + j) for j in range(M)], k.hull, False, g)
    def slab(t0, t1, z0, lift, inset, m, n=14):      # a deck that follows the hull's outline
        P = []; [P.append((side(t0 + (t1 - t0) * i / n, .97), sheer(t0 + (t1 - t0) * i / n))) for i in range(n + 1)]; v = [V((p.x, p.y * inset * sg, (z0 if z0 is not None else s_ - .75) + lift)) for p, s_ in P for sg in (1, -1)]; return mesh('deck', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m, False, g)
    def wall(t0, t1, z1, inset, flare=0, m=k.hull, n=14):    # castle sides standing on the hull
        for sg in (1, -1):
            v = []
            for i in range(n + 1): t = t0 + (t1 - t0) * i / n; p = side(t, 1); v += [V((p.x, p.y * sg, p.z - .1)), V((p.x + flare * t, (p.y * inset + flare * .3) * sg, z1(t)))]
            mesh('wall', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m, True, g); tube('rail', [v[2 * i + 1] for i in range(n + 1)], .10, k.trim, g, 6, 1); tube('band', [v[2 * i + 1] * .6 + v[2 * i] * .4 for i in range(n + 1)], .07, k.dark, g, 5, 1)
            for i in range(0, n + 1, 2): a = v[2 * i + 1]; tube('post', [a, a + V((0, 0, .75))], .055, k.trim, g, 5, 1)
            tube('top', [v[2 * i + 1] + V((0, 0, .75)) for i in range(n + 1)], .075, k.trim, g, 6, 1)
        for t in (t0, t1): a, b = side(t, 1), z1(t); mesh('end', [V((a.x, a.y, a.z - .8)), V((a.x, -a.y, a.z - .8)), V((a.x + flare * t, -(a.y * inset + flare * .3), b)), V((a.x + flare * t, a.y * inset + flare * .3, b))], [(0, 1, 2, 3)], m, False, g)
    slab(.02, .97, None, 0, .97, k.deck, 24); za = lambda t: 4.9 + .5 * (1 - t / .34); wall(.0, .34, za, .90); slab(.0, .34, 4.9, 0, .88, k.deck); zb = lambda t: 6.7 + .4 * (1 - t / .15); wall2 = [side(t, 1) for t in (0, .15)]
    box('poop', (-10.6, 0, 5.8), (3.2, 4.0, 1.9), k.hull, g, bevel=.08); box('poopd', (-10.6, 0, 6.8), (3.5, 4.3, .14), k.trim, g)
    for sg in (1, -1): tube('pr', [(-12.2, 2.05 * sg, 7.5), (-8.9, 2.05 * sg, 7.4)], .07, k.trim, g, 5, 1); [tube('pp', [(x, 2.05 * sg, 6.8), (x, 2.05 * sg, 7.45)], .05, k.trim, g, 5, 1) for x in (-12.1, -11, -10, -9)]
    zf = lambda t: 5.0 + .5 * (t - .78) / .22; wall(.78, .995, zf, 1.0, .5); slab(.78, .995, 4.95, 0, 1.02, k.deck)
    for sg in (1, -1):
        for v, r in ((.56, .10), (.74, .15), (.87, .11), (1.0, .13)): tube('wale', [V((p.x, (p.y + .03) * sg, p.z)) for p in (side(i / 30, v) for i in range(31))], r, k.dark if v < 1 else k.trim, g, 6, 1)
        for t in (.12, .2, .28, .36, .44, .52, .60, .68): p, q = side(t, .62), side(t, .98); tube('rib', [V((p.x, (p.y + .02) * sg, p.z)), V((side(t, .8).x, (side(t, .8).y + .04) * sg, side(t, .8).z)), V((q.x, (q.y + .04) * sg, q.z))], .07, k.dark, g, 5, 1)
        p = side(.9, .9); tube('anchor', [(p.x, (p.y + .3) * sg, p.z + .4), (p.x - .2, (p.y + .35) * sg, p.z - 1.6)], .09, k.dark, g, 5, 1); tube('fluke', [(p.x - .9, (p.y + .3) * sg, p.z - 1.0), (p.x - .2, (p.y + .35) * sg, p.z - 1.7), (p.x + .5, (p.y + .3) * sg, p.z - 1.0)], .08, k.dark, g, 5, 3)
    for y in (-1.1, 0, 1.1): box('win', (-12.26, y, 5.75), (.12, .7, .75), k.lamp if light else k.dark, g); box('wf', (-12.24, y, 5.75), (.08, .9, .95), k.gold, g)
    box('rudder', (-12.2, 0, .2), (.9, .28, 5), k.dark, g, (0, .06, 0)); box('hatch', (2.2, 0, 1.55), (2.4, 2, .35), k.dark, g); box('hatch2', (2.2, 0, 1.75), (2.1, 1.7, .08), k.trim, g)
    masts = {'main': (-.3, 1.3, 20.5, .34), 'fore': (7.6, 4.8, 17.0, .27), 'miz': (-7.4, 4.8, 15.5, .22)}; bs = [V((10.3, 0, 5.2)), V((17.8, 0, 8.6))]; tube('bowsprit', bs, .24, k.spar, g, 8, 1, .13); g['sails'] = 1; S_ = []
    for n, (x, z0, z1, r) in masts.items(): tube(n, [(x, 0, z0), (x - .012 * z1, 0, z1)], r, k.spar, g, 10, 1, r * .5)
    def square(x, ztop, zbot, wt, wb, deep, m, st):
        tube('yard', [(x + .35, -wt / 2 - .7, ztop - .1), (x + .4, 0, ztop + .12), (x + .35, wt / 2 + .7, ztop - .1)], .15, k.spar, g, 7, 3)
        if st == 'furled':
            pts = [(x + .45, y, ztop - .30 - .16 * abs(math.sin(y * 2.2))) for y in np.linspace(-wt / 2, wt / 2, 25)]; tube('furl', pts, .27, k.plain, g, 8, 2); [tube('gask', [(x + .45, y, ztop + .15), (x + .75, y, ztop - .3), (x + .45, y, ztop - .65)], .05, k.rope, g, 4, 2) for y in np.linspace(-wt / 2 + .5, wt / 2 - .5, 7)]; return
        nu, nv = 20, 14; e = group((x + .45, 0, ztop), parent=g); vs = []; uv = []
        for i in range(nu + 1):
            for j in range(nv + 1): u, v = i / nu, j / nv; w = wt + (wb - wt) * v; b = deep * math.sin(math.pi * min(1, v * .92 + .04)) ** .7 * (1 - (2 * u - 1) ** 2 * .65); vs.append(V((b, (u - .5) * w, -(ztop - zbot) * v * (1 - .10 * (1 - (2 * u - 1) ** 2) * v) + .12 * math.sin(u * 22) * v * .4))); uv.append((1 - u, 1 - v))
        o = mesh('sail', vs, [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)], m, True, e); l = o.data.uv_layers.new(name='uv'); [setattr(l.data[q.index], 'uv', uv[q.vertex_index]) for q in o.data.loops]; S_.append(e)
        for sg, i in ((1, nu), (-1, 0)): a = o.data.vertices[i * (nv + 1) + nv].co; tube('sheet', [V((x + .45 + a.x, a.y, ztop + a.z)), V((x - 5, 3.3 * sg, 2.6))], .035, k.rope, g, 4, 1)
    st = sails; main = {'full': (13.6, 4.2), 'storm': (10.4, 5.4), 'furled': (13.2, 0)}[st]; fo = {'full': (13.0, 7.2), 'storm': (11.6, 8.2), 'furled': (12.6, 0)}[st]
    fo = fore or fo
    square(-.5, main[0], main[1], 12.2, 13.0, 2.6 * billow, k.cross, st); square(7.4, fo[0], fo[1], 8.6, 9.2, 1.9 * billow, k.cross, st)
    if st != 'storm': square(-.6, 18.7, 14.4, 5.4, 8.4, 1.3 * billow, k.cross if st == 'full' else k.plain, st)
    if st == 'full': square(7.3, 16.2, 13.6, 4.0, 6.2, .9 * billow, k.plain, st)
    a, b, c = V((-3.4, .3, 5.8)), V((-11.5, .3, 15.0)), V((-13.4, .5, 7.8)); tube('lat', [a + (a - b) * .1, b + (b - a) * .06], .12, k.spar, g, 6, 1)
    if st == 'full':
        n = 12; vs = [a.lerp(b, i / n).lerp(a.lerp(c, i / n), j / n) + V((0, .9 * math.sin(math.pi * j / n) * (i / n) * billow, 0)) for i in range(n + 1) for j in range(n + 1)]; o = mesh('lateen', vs, [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n)], k.plain, True, g); l = o.data.uv_layers.new(name='uv'); [setattr(l.data[q.index], 'uv', ((q.vertex_index // (n + 1)) / n, (q.vertex_index % (n + 1)) / n)) for q in o.data.loops]
    else: tube('latf', [a.lerp(b, i / 12) + V((.1, 0, -.2 - .1 * (i % 2))) for i in range(13)], .22, k.plain, g, 7, 2)
    for x, z, r in ((-.55, 14.0, 1.05), (7.35, 13.2, .7)): loft('top', [(x, 0, z - .8, r * .35, r * .35), (x, 0, z - .2, r * .8, r * .8), (x, 0, z + .5, r, r)], k.trim, seg=14, n=2, parent=g)
    if rig:
        T = lambda p, q, r=.045: tube('stay', [p, q], r, k.rope, g, 4, 1)
        for x, z, t0, n in ((-.5, 13.8, .44, 6), (7.4, 13.0, .74, 4), (-7.5, 12.6, .10, 4)):
            for sg in (1, -1):
                F = [side(min(.98, t0 + i * .026), 1) for i in range(n)]; F = [V((p.x, (p.y + .15) * sg, p.z + (.1 if x == -.5 else 2.0))) for p in F]; H = V((x, 0, z)); [T(H, p) for p in F]
                for q in np.arange(.12, .92, .085): T(H.lerp(F[0], 1 - q * .98), H.lerp(F[-1], 1 - q * .98), .03)
        T((-.6, 0, 18.5), (7.5, 0, 14), .05); T((7.3, 0, 16.5), bs[1], .05); T((7.4, 0, 13), bs[0].lerp(bs[1], .6), .05); T((-.6, 0, 14), (7.6, 0, 5), .05); T((-7.5, 0, 15), (-.4, 0, 9), .045)
    fl = []
    for x, z, L in ((-.85, 20.3, 4.6), (7.1, 16.9, 3.2)):
        n = 16; o = mesh('pennant', [(0, 0, 0)] * (2 * n + 2), [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], k.flag, True, g); fl.append((o, x, z, L, n))
    tube('lp', [(-12.2, 0, 7.4), (-12.7, 0, 8.3)], .06, k.dark, g, 5, 1); loft('lantern', [(-12.7, 0, 8.2, .12, .12), (-12.7, 0, 8.5, .28, .28), (-12.7, 0, 9.0, .24, .24), (-12.7, 0, 9.3, .05, .05)], k.lamp, seg=8, n=2, parent=g)
    if light: p = point((-13.0, 0, 9.0), light, '#ff9c40', .3); p.parent = g; p = point((-3.2, 0, 4.2), light * .5, '#ff9c40', .3); p.parent = g
    if crew:
        cm = [mat('c%d' % i, c, .9) for i, c in enumerate(('#6a5238', '#8a7a60', '#5a2a22', '#3a4450'))]; sk = mat('skin', '#a06a48', .7); hr = mat('hair', '#20140e', .8)
        for i in range(crew):
            x = R.uniform(-5.5, 5.5); y = R.uniform(-2.2, 2.2); z = 1.45; w = cm[i % 4]; loft('b', [(x, y, z, .16, .24), (x, y, z + .5, .17, .2), (x, y, z + 1.0, .17, .26), (x, y, z + 1.42, .14, .25), (x, y, z + 1.5, .06, .08)], w, seg=8, n=2, parent=g); loft('h', [(x, y, z + 1.48, .06, .06), (x, y, z + 1.6, .12, .10), (x, y, z + 1.74, .12, .10), (x, y, z + 1.82, .03, .03)], sk if i % 2 else hr, seg=8, n=2, parent=g)
    return g, S_, fl
def flap(fl, S_, t, ph=0, wind=1, side_=1):
    for o, x, z, L, n in fl:
        v = []
        for i in range(n + 1): u = i / n; a = math.sin(u * 7 - t * 7 + ph) * .55 * u; hh = .42 * (1 - u * .8); v += [(x + u * L * .92, a * 1.2 + u * L * .15 * side_, z + hh - u * u * .5 + .15 * math.sin(u * 5 - t * 6)), (x + u * L * .92, a * 1.2 + u * L * .15 * side_, z - hh - u * u * .5 + .15 * math.sin(u * 5 - t * 6))]
        o.data.vertices.foreach_set('co', np.array(v, 'f').ravel()); o.data.update()
    for i, e in enumerate(S_): e.scale = (1 + .10 * wind * math.sin(t * 2.1 + i * 1.7 + ph) + .05 * wind * math.sin(t * 5.3 + i), 1, 1 + .008 * math.sin(t * 2.1 + i))

# ---- palms and people
def palm(h, m_trunk, m_leaf, seed=0, parent=None, lean=1.5, L=3.6, fronds=15):
    R = random.Random(seed); g = group(parent=parent); a = R.uniform(0, 6.28); top = V((math.cos(a) * lean, math.sin(a) * lean, h)); tube('t', [(0, 0, -.5), (top.x * .15, top.y * .15, h * .35), (top.x * .5, top.y * .5, h * .7), top], .24, m_trunk, g, 8, 5, .13); c = group(top, parent=g); vs = []; fs = []
    for i in range(fronds):
        q = i / fronds * 6.283 + R.uniform(-.2, .2); up = R.uniform(-.1, 1.0); l = L * R.uniform(.8, 1.1); d = V((math.cos(q), math.sin(q), 0)); s = V((-d.y, d.x, 0)); P = [d * l * u * (1 - .15 * u) + V((0, 0, up * l * .6 * u - l * .75 * u * u)) for u in np.linspace(0, 1, 15)]
        for j in range(1, 14):
            w = .75 * math.sin(math.pi * min(1, j / 14 * .9 + .12)) ** .6; f = (P[j + 1] - P[j]).normalized()
            for sg in (1, -1): k = len(vs); vs += [P[j] - f * .06, P[j] + f * .10, P[j] + s * sg * w + f * w * .55 - V((0, 0, w * .55))]; fs.append((k, k + 1, k + 2))
        for j in range(14): k = len(vs); vs += [P[j] - s * .035, P[j] + s * .035, P[j + 1] + s * .03, P[j + 1] - s * .03]; fs.append((k, k + 1, k + 2, k + 3))
    mesh('fr', vs, fs, m_leaf, False, c)
    for i in range(5): q = i * 1.3; loft('nut', [(math.cos(q) * .22, math.sin(q) * .22, z, r, r) for z, r in ((-.05, .03), (-.18, .13), (-.32, .13), (-.44, .03))], m_trunk, seg=8, n=2, parent=c)
    return g, c
def folds(name, rows, m, parent, n=13, seed=0, seg=72, open_=None):
    # hanging cloth: rows of (x, y, z, depth, width, fold); folds gather toward the hem. open_=(a0, a1) leaves a gap
    r = random.Random(seed); ph = [r.uniform(0, 6.28) for _ in range(4)]; R = spline(rows, 5); vs = []; a0, a1 = open_ or (0, 2 * math.pi); W = seg + (1 if open_ else 0)
    for q in R:
        for i in range(W): th = a0 + (a1 - a0) * i / seg; w = abs(math.sin(th * n / 2 + ph[0] + .5 * math.sin(th * 2 + ph[1]) + q[2] * .5)) ** .8 - .5; w += .35 * math.sin(th * (n * .37) + ph[2]); f = 1 + q[5] * w; vs.append((q[0] + q[3] * math.cos(th) * f, q[1] + q[4] * math.sin(th) * f, q[2]))
    fs = [(j * W + i, j * W + (i + 1) % W, (j + 1) * W + (i + 1) % W, (j + 1) * W + i) for j in range(len(R) - 1) for i in range(seg)]; o = mesh(name, vs, fs, m, True, parent); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .015; return o
class Cloths:
    def __init__(s):
        c = lambda n, a, b, sc=9: mat(n, a, .92, col2=b, scale=sc, bump=.5, bscale=26); s.skin = [mat('sk%d' % i, a, .62, col2=b, scale=5) for i, (a, b) in enumerate((('#6a3f26', '#7d4d30'), ('#54301d', '#65402a'), ('#8a5738', '#9b6644')))]; s.fair = mat('fair', '#b57f60', .6); s.hair = mat('hair', '#120c0a', .55); s.leather = mat('leather', '#2b1a12', .55, col2='#3d2618')
        s.robe = [c('r%d' % i, a, b) for i, (a, b) in enumerate((('#cdbf9f', '#e6dabc'), ('#a83c22', '#c65a2c'), ('#1f5c58', '#2d7a6c'), ('#c98a24', '#e0a63a'), ('#3a3566', '#514a86'), ('#8e2742', '#ab3a54'), ('#d8d0c0', '#f0e8d6'), ('#4f6a2c', '#6a8640')))]; s.navy = c('navy', '#16223c', '#22345a'); s.wine = c('wine', '#4a1016', '#6d1a20'); s.black = c('blk', '#15141a', '#24222a'); s.gold = mat('gold2', '#c8922c', .4, .7); s.wool = c('wool', '#3c3026', '#544434')
def head(c, g, z, skin, hat, col, seed=0, beard=True):
    loft('neck', [(0, 0, z - .12, .058, .06), (.005, 0, z + .03, .052, .054)], skin, seg=10, n=2, parent=g); loft('head', [(.01, 0, z - .015, .03, .03), (.028, 0, z + .02, .078, .058), (.018, 0, z + .09, .098, .074), (.0, 0, z + .16, .102, .080), (-.008, 0, z + .22, .078, .066), (-.01, 0, z + .25, .02, .02)], skin, seg=16, n=3, parent=g); loft('nose', [(.108, 0, z + .135, .008, .009), (.128, 0, z + .092, .014, .015), (.112, 0, z + .080, .010, .012)], skin, seg=8, n=2, parent=g); [loft('ear', [(-.004, .080 * s, z + .07, .012, .008), (-.004, .088 * s, z + .10, .022, .009), (-.004, .080 * s, z + .135, .012, .008)], skin, seg=8, n=2, parent=g) for s in (1, -1)]
    if beard: loft('beard', [(.05, 0, z - .075, .02, .02), (.062, 0, z - .02, .052, .046), (.05, 0, z + .045, .062, .070)], c.hair, seg=12, n=3, parent=g)
    loft('nape', [(-.045, 0, z + .03, .045, .05), (-.042, 0, z + .10, .075, .078), (-.03, 0, z + .16, .085, .084)], c.hair, seg=14, n=2, parent=g)
    if hat == 'turban':
        for i in range(4): tl = (-1) ** i * .22 + .05 * i; tube('wrap', [(-.012 + (.112 - .012 * i) * math.cos(q), (.100 - .010 * i) * math.sin(q), z + .150 + .040 * i + math.sin(q + i) * tl * .13) for q in np.linspace(0, 6.3, 19)], .034 - .003 * i, col, g, 8, 1)
        loft('crown', [(-.01, 0, z + .16, .10, .092), (-.012, 0, z + .28, .078, .072), (-.015, 0, z + .325, .02, .02)], col, seg=14, n=3, parent=g); cloth('tail', lambda u, v: (-.115 - .035 * v - .015 * math.sin(v * 5), (u - .5) * (.055 + .03 * v) + .03, z + .15 - .24 * v), 4, 8, col, g)
    elif hat == 'cap': loft('cap', [(-.01, 0, z + .175, .135, .125), (-.012, 0, z + .19, .150, .140), (-.015, .01, z + .235, .135, .125), (-.02, .015, z + .262, .05, .05)], col, seg=18, n=3, parent=g)
    elif hat == 'bun': loft('hr', [(-.02, 0, z + .13, .095, .086), (-.02, 0, z + .22, .088, .078), (-.02, 0, z + .262, .03, .03)], c.hair, seg=14, n=3, parent=g); loft('bun', [(-.10, 0, z + .11, .02, .02), (-.135, 0, z + .15, .05, .05), (-.12, 0, z + .20, .02, .02)], c.hair, seg=10, n=2, parent=g)
    elif hat == 'cloth': folds('veil', [(-.02, 0, z + .27, .03, .03, 0), (-.018, 0, z + .235, .10, .092, .02), (-.02, 0, z + .12, .125, .112, .05), (-.03, 0, z - .06, .135, .15, .10), (-.03, 0, z - .30, .16, .22, .16)], col, g, 9, seed, open_=(.75, 5.53))
def arm(c, g, s, z, m, skin, up=0, L=.60):
    # a sleeve from the shoulder down to a small closed hand. Returns the shoulder so it can swing
    e = group((0, .175 * s, z), parent=g); folds('sl', [(0, 0, .035, .05, .05, 0), (0, .035 * s, -.06, .072, .066, .05), (.012, .055 * s, -L * .5, .068, .062, .14), (.045, .055 * s, -L, .088, .075, .20)], m, e, 7, int(z * 99) + s, 30); loft('hand', [(.045, .055 * s, -L + .03, .03, .024), (.052, .055 * s, -L - .06, .042, .028), (.055, .055 * s, -L - .12, .016, .014)], skin, seg=10, n=3, parent=e); return e
def person(c, kind='robe', col=0, hat='turban', hatcol=6, skin=0, seed=0, parent=None, sash=None, load=None, sc=1):
    g = group(parent=parent, sc=sc); R = c.robe; sk = c.skin[skin] if skin >= 0 else c.fair; m = R[col] if isinstance(col, int) else col; hc = R[hatcol] if isinstance(hatcol, int) else hatcol; z = 1.45; legs = []
    if kind in ('robe', 'wrap'):
        hem = .10 if kind == 'robe' else .42
        folds('skirt', [(0, 0, 1.0, .118, .152, .02), (0, 0, .80, .150, .190, .06), (0, 0, .45, .165, .205, .12), (-.02, 0, hem, .195, .235, .17)], m if kind == 'robe' else R[(col + 3) % 8], g, 13, seed)
        if kind == 'robe': folds('body', [(0, 0, .96, .122, .158, .03), (0, 0, 1.12, .122, .165, .04), (.005, 0, 1.30, .125, .185, .04), (-.005, 0, 1.41, .098, .175, .02), (-.005, 0, 1.475, .055, .07, 0)], m, g, 11, seed + 1)
        else: loft('torso', [(0, 0, .95, .105, .145), (0, 0, 1.12, .105, .150), (.008, 0, 1.29, .122, .180), (-.004, 0, 1.40, .085, .165), (0, 0, 1.47, .05, .06)], sk, seg=18, n=4, parent=g); cloth('drape', lambda u, v: ((.135 if v < .5 else -.13) * math.cos((v - .5) * 2.2) * (1 if v < .5 else 1), .14 - .26 * abs(v - .5) * 2 + (u - .5) * .15, 1.46 - .50 * abs(v - .5) * 2 + .01 * math.sin(u * 14)), 6, 16, m, g)
    else:   # Portuguese: doublet, hose, boots, short cape
        folds('doublet', [(0, 0, .80, .165, .205, .16), (0, 0, .96, .128, .165, .06), (0, 0, 1.12, .120, .160, .03), (.01, 0, 1.30, .132, .190, .03), (-.005, 0, 1.41, .10, .178, .02), (-.005, 0, 1.485, .062, .072, 0)], m, g, 15, seed); folds('cape', [(-.02, 0, 1.47, .085, .11, 0), (-.03, 0, 1.40, .145, .225, .05), (-.05, 0, 1.15, .185, .255, .12), (-.07, 0, .72, .235, .29, .20)], c.black, g, 13, seed + 3, open_=(1.0, 5.28)); tube('scab', [(-.02, .20, .98), (-.42, .26, .50)], .018, c.leather, g, 6, 1); tube('hilt', [(.0, .19, 1.0), (.10, .18, 1.14)], .013, c.gold, g, 6, 1)
    lm = sk if kind != 'port' else c.wool
    for s in (1, -1):
        e = group((0, .085 * s, .86), parent=g); loft('leg', [(0, 0, .02, .082, .078), (.012, 0, -.36, .058, .054), (0, 0, -.44, .056, .052), (-.012, 0, -.60, .056, .048), (0, 0, -.80, .036, .034)], lm, seg=10, n=3, parent=e); loft('foot', [(-.05, 0, -.80, .035, .035), (.03, 0, -.815, .034, .042), (.15, 0, -.83, .018, .035)], c.leather, seg=10, n=2, parent=e)
        if kind == 'port': loft('boot', [(-.01, 0, -.40, .078, .072), (0, 0, -.62, .066, .058), (0, 0, -.82, .05, .046)], c.leather, seg=10, n=2, parent=e)
        legs.append(e)
    if sash is not None: folds('sash', [(0, 0, .93, .142, .180, .03), (0, 0, 1.06, .136, .175, .03)], R[sash], g, 17, seed + 5)
    A = [arm(c, g, s, 1.385, m if kind != 'wrap' else sk, sk) for s in (1, -1)]; head(c, g, 1.53, sk, hat, hc, seed)
    if load:
        folds('ring', [(0, 0, 1.80, .10, .10, .02), (0, 0, 1.86, .12, .12, .02)], hc, g, 9, 1); loft('bask', [(0, 0, 1.85, .17, .17), (0, 0, 1.95, .28, .28), (0, 0, 2.08, .33, .33)], c.basket, seg=20, n=3, parent=g); loft('fill', [(0, 0, 2.05, .30, .30), (0, 0, 2.16, .20, .20), (0, 0, 2.23, .03, .03)], load, seg=16, n=3, parent=g)
    return g, legs, A
def walk(P, t, sp=1.1, ph=0):
    g, legs, A = P; q = t * sp * 4.6 + ph; [setattr(e, 'rotation_euler', (0, -.42 * math.sin(q + i * math.pi) * min(1, sp), 0)) for i, e in enumerate(legs)]; [setattr(e, 'rotation_euler', (0, .32 * math.sin(q + i * math.pi) * min(1, sp), 0)) for i, e in enumerate(A)]; return .025 * abs(math.cos(q)) * min(1, sp)

ease = lambda x: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, x)))
lerp = lambda a, b, f: tuple(p + (q - p) * f for p, q in zip(a, b))
def aim(c, loc, look, roll=0, lens=None):
    c.location = loc; q = (V(look) - V(loc)).to_track_quat('-Z', 'Y'); c.rotation_euler = (q.to_matrix().to_4x4() @ Matrix.Rotation(roll, 4, 'Z')).to_euler()
    if lens: c.data.lens = lens
def hand(t, k):      # hand-held sway. With SHARP set, only the rough storm shots keep it: a slow drift makes every pixel crawl
    if os.environ.get('SHARP') and k < .06: return V((0, 0, 0))
    return V((math.sin(t * 1.3) + .5 * math.sin(t * 2.9 + 1), math.sin(t * 1.1 + 2) + .5 * math.sin(t * 2.3), math.sin(t * 1.7 + 4) + .5 * math.sin(t * 3.1 + 2))) * k
def play(cuts, update, folk=True):
    # cuts: {name: (frames, start time, camera)}.  -- OUT cuts|all step [first]. Makes NAME_0000.png and a who-is-where picture beside it
    a = sys.argv[sys.argv.index('--') + 1:]; o, want, st = a[0], a[1], int(a[2]); f0 = int(a[3]) if len(a) > 3 else 0; os.makedirs(o, exist_ok=True); import folk3d; w = folk3d.ids_on() if folk else None
    for n, (N, t0, cam_) in cuts.items():
        if want != 'all' and n not in want.split(','): continue
        for f in range(f0, N, st):
            p = f'{o}/{n}_{f:04d}.png'
            if os.path.exists(p) and (not folk or os.path.exists(p[:-4] + '_id.png')): continue
            update(t0 + f / 15, f, n, cam_, f / max(1, N - 1)); bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
            if folk: folk3d.shoot_ids(w, p[:-4] + '_id.png')
def fog_set(dist):
    for m in bpy.data.materials:
        n = m.node_tree and m.node_tree.nodes.get('fog')
        if n: n.outputs[0].default_value = -1 / dist
def cam_set(cam, loc, look, lens, roll=0, dof=None, stop=2.0):
    dof = None if os.environ.get('SHARP') else dof; aim(cam, loc, look, roll, lens); d = cam.data.dof; d.use_dof = dof is not None
    if dof is not None: d.focus_distance = dof; d.aperture_fstop = stop
