# Flat 2D drawing inside Blender: every frame is one mesh of colored shapes and ink ribbons, drawn back to front.
# The page is 16 wide and 9 tall with 0,0 in the middle. Points are (x, y) for a smooth curve or (x, y, 1) for a corner.
import bpy, sys, os, math, random, numpy as np
from mathutils import Vector as V2, geometry as G
def rgb(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def lin(c): c = np.clip(c, 0, 1); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def mix(a, b, k): return [tuple(lerp(p, q, k) for p, q in zip(x[:2], y[:2])) + tuple(x[2:]) for x, y in zip(a, b)]
def curve(P, closed=True, n=7):
    m = len(P); A = np.array([p[:2] for p in P], float); cor = [len(p) > 2 for p in P]; o = []
    for i in range(m if closed else m - 1):
        a, b = i, (i + 1) % m; d = A[b] - A[a]; pa = A[a - 1] if closed or a else A[a]; nb = A[(b + 1) % m] if closed or b < m - 1 else A[b]
        ta = d if cor[a] else (A[b] - pa) / 2; tb = d if cor[b] else (nb - A[a]) / 2; L = np.hypot(*d); f = lambda t: t * min(1, 1.6 * L / max(1e-6, np.hypot(*t))); ta, tb = f(ta), f(tb)
        for s in ([0] if cor[a] and cor[b] else np.arange(n) / n): o.append((2 * s ** 3 - 3 * s * s + 1) * A[a] + (s ** 3 - 2 * s * s + s) * ta + (3 * s * s - 2 * s ** 3) * A[b] + (s ** 3 - s * s) * tb)
    if not closed: o.append(A[-1])
    return np.array(o)
def ccw(A): x, y = A[:, 0], A[:, 1]; return A if (x * np.roll(y, -1) - y * np.roll(x, -1)).sum() > 0 else A[::-1]
def tris(A, B=None, keep='and'):
    A = ccw(A); vs = [V2(p) for p in A]; fs = [list(range(len(A)))]
    if B is not None: B = ccw(B); fs.append([len(vs) + i for i in range(len(B))]); vs += [V2(p) for p in B]
    v, _, f, _, _, of = G.delaunay_2d_cdt(vs, [], fs, 1, 1e-5); ok = [t for t, o in zip(f, of) if (0 in o) and (B is None or ((1 in o) == (keep == 'and')))]; return np.array([p[:] for p in v]), ok
class Page:
    def __init__(s, seed=0): s.V = []; s.C = []; s.F = []; s.n = 0; s.z = 0; s.M = [np.array([[1, 0, 0], [0, 1, 0]], float)]; s.r = np.random.default_rng(seed); s.tone = None; s.boil = .010
    def push(s, x=0, y=0, rot=0, sx=1, sy=None): sy = sx if sy is None else sy; c, q = math.cos(rot), math.sin(rot); L = np.array([[c * sx, -q * sy, x], [q * sx, c * sy, y]]); m = s.M[-1]; s.M.append(np.hstack([m[:, :2] @ L[:, :2], (m[:, :2] @ L[:, 2] + m[:, 2])[:, None]])); return s
    def pop(s): s.M.pop()
    def __enter__(s): return s
    def __exit__(s, *a): s.pop()
    def w(s, A): A = np.asarray(A, float); m = s.M[-1]; return A[:, :2] @ m[:, :2].T + m[:, 2]
    def size(s): m = s.M[-1]; return math.sqrt(abs(np.linalg.det(m[:, :2])))
    def put(s, v, f, col, a=1.0):
        if not len(f): return
        v = np.asarray(v); s.z += 1; c = np.zeros((len(v), 4)); q = np.asarray(col, float); q = np.broadcast_to(q, (len(v), 3)); q = s.tone(q) if s.tone else q; c[:, :3] = lin(q); c[:, 3] = a; s.V.append(np.hstack([v, np.full((len(v), 1), s.z * .002)])); s.C.append(c); s.F += [[i + s.n for i in t] for t in f]; s.n += len(v)
    def fill(s, P, col, a=1, line=0, lc='#141026', clip=None, cut=None, grad=None, raw=False, wob=1):
        # clip: keep only what is inside that outline. cut: keep only what is outside it. grad: (color2, y0, y1) down the page. Gives back the outline
        A = s.w(P if raw else curve(P)); q = rgb(col) if isinstance(col, str) else col
        try: v, f = tris(A, clip if clip is not None else cut, 'and' if clip is not None else 'not')
        except Exception as e: return A
        if grad: k = np.clip((v[:, 1] - grad[1]) / (grad[2] - grad[1]), 0, 1)[:, None]; q = q * (1 - k) + rgb(grad[0]) * k
        s.put(v, f, q, a)
        if line: s.ink(A, line, lc, closed=True, world=True, wob=wob)
        return A
    def shade(s, A, dx, dy, col, a=1, inside=None):      # cel shadow: the part of a shape that the same shape, moved, does not cover
        B = A + np.array([dx, dy]) * s.size(); s.fill(A, col, a, cut=B, raw=True) if s.M[-1] is None else s._raw(A, B, col, a)
    def _raw(s, A, B, col, a):
        try: v, f = tris(A, B, 'not')
        except Exception: return
        s.put(v, f, rgb(col), a)
    def ink(s, P, wd, col='#141026', closed=False, a=1, world=False, taper=.12, wob=1, clip=None, n=7):
        A = np.asarray(P, float) if world else s.w(curve(P, closed, n)); wd = wd * s.size()
        if closed: A = np.vstack([A, A[:1]])
        keep = np.r_[True, np.hypot(*np.diff(A, axis=0).T) > 1e-5]; A = A[keep]
        if len(A) < 2: return
        d = np.gradient(A, axis=0)
        if closed: d[0] = d[-1] = A[1] - A[-2]
        d /= np.maximum(1e-9, np.hypot(*d.T))[:, None]; nr = np.stack([-d[:, 1], d[:, 0]], 1); u = np.r_[0, np.cumsum(np.hypot(*np.diff(A, axis=0).T))]; L = u[-1]; ph = s.r.random() * 6; w = wd * (.80 + .28 * nr[:, 1] * (1 if closed else 0) + .16 * wob * np.sin(u * 2.3 + ph))
        if not closed and taper: w = w * np.clip(np.minimum(u, L - u) / (L * taper + 1e-6), .12, 1) ** .7
        A = A + nr * (np.sin(u * 3.1 + ph * 2) * s.boil * .5 * wob)[:, None]; v = np.vstack([A + nr * w[:, None] / 2, A - nr * w[:, None] / 2]); m = len(A); f = [(i, i + m, i + m + 1, i + 1) for i in range(m - 1)]
        if clip is None: s.put(v, f, rgb(col) if isinstance(col, str) else col, a)
        else:
            try: vv, ff = tris(np.vstack([v[:m], v[m:][::-1]]), clip); s.put(vv, ff, rgb(col), a)
            except Exception: pass
    def dot(s, x, y, r, col, a=1, line=0, ry=None, clip=None, lc='#141026', n=22): q = np.arange(n) / n * 6.2832; return s.fill(np.stack([x + r * np.cos(q), y + (ry or r) * np.sin(q)], 1), col, a, line, lc, clip, raw=True)
    def dots(s, X, Y, R, col, a=1, n=16):      # many circles in one go
        q = np.arange(n) / n * 6.2832; X, Y, R = map(np.asarray, (X, Y, R)); P = np.stack([(X[:, None] + R[:, None] * np.cos(q)).ravel(), (Y[:, None] + R[:, None] * np.sin(q)).ravel()], 1); s.put(s.w(P), [tuple(i * n + k for k in range(n)) for i in range(len(X))], rgb(col), a)
    def puff(s, X, Y, R, cols, line=.05, lc='#141026', sh=(.22, .30)):      # a cloud or foam bank made of round lumps: outline, shadow, light
        X, Y, R = map(lambda q: np.asarray(q, float), (X, Y, R))
        if line: s.dots(X, Y, R + line, lc)
        s.dots(X, Y, R, cols[0]); k = len(cols) - 1
        for i in range(1, k + 1): e = i / k; s.dots(X - sh[0] * R * e, Y + sh[1] * R * e, R * (1 - .30 * e), cols[i])
    def sky(s, stops, y0=-5, y1=5):
        ys = [lerp(y0, y1, k) for k, _ in stops]; v = [(x, y) for y in ys for x in (-20, 20)]; s.put(s.w(v), [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(ys) - 1)], np.repeat([rgb(c) for _, c in stops], 2, 0))
    def glow(s, x, y, r, col, a=.6, n=40):
        q = np.arange(n) / n * 6.2832; v = np.vstack([[[x, y]], np.stack([x + r * np.cos(q), y + r * np.sin(q)], 1)]); s.put(s.w(v), [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], rgb(col), np.r_[a, np.zeros(n)])
def stage(w=1280, h=720, samples=12):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 64; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; r.threads_mode = 'FIXED'; r.threads = max(4, (os.cpu_count() or 8) // 2); r.resolution_x, r.resolution_y = w, h; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; sc.view_settings.view_transform = 'Standard'; r.use_persistent_data = False
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; c.data.type = 'ORTHO'; c.data.ortho_scale = 16; c.location = (0, 0, 50); c.data.clip_end = 100
    m = bpy.data.materials.new('ink'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'; em = t.nodes.new('ShaderNodeEmission'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); mx = t.nodes.new('ShaderNodeMixShader'); o = t.nodes.new('ShaderNodeOutputMaterial'); k = t.links.new; k(at.outputs['Color'], em.inputs[0]); k(at.outputs['Alpha'], mx.inputs[0]); k(tr.outputs[0], mx.inputs[1]); k(em.outputs[0], mx.inputs[2]); k(mx.outputs[0], o.inputs[0]); ob = bpy.data.objects.new('page', bpy.data.meshes.new('page')); sc.collection.objects.link(ob); return c, ob, m
def shoot(st, page, path, cam=(0, 0, 1, 0)):      # cam: x, y, zoom, roll
    c, ob, m = st; c.location = (cam[0], cam[1], 50); c.data.ortho_scale = 16 / cam[2]; c.rotation_euler = (0, 0, cam[3]); me = bpy.data.meshes.new('p'); me.from_pydata(np.vstack(page.V).tolist(), [], page.F); at = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.vstack(page.C).astype('f').ravel()); me.materials.append(m); old = ob.data; ob.data = me; bpy.data.meshes.remove(old); bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
