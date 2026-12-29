# Shot 2: the storm breaks. The camera climbs over the last sail and finds the whole fleet passing the cape.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(); sd = (.30, 1, .17); air = Air('#8a7f92', '#ffc27a', sd, 1500, 6, 1)
sky(air, '#28406a', '#6a7f9c', '#3b3f58', '#ffd9a0', cover=.50, soft=.14, scale=.55, disc=(.024, .034, '#ffffff'), height=.13, lit_k=4.5)
sea = Sea(8, math.radians(80), 46, 2.0, shortest=1.2, chop=.9, spread=.55).build(water('#0a3140', '#2c8a88', '#fff0dc', .14, (-.6, 1.4), .8, 1.1, .8), far=9000, fov=1.6); k = Kit(.72, 8); L = sun([-x for x in sd], 7.0, '#ffbe7c', .02); L.data.specular_factor = .25; f = sun((-.4, .7, -.6), .8, '#8fa8d0', .8); f.data.specular_factor = .1
yaw = math.radians(72); sp = 3.2; F = [(ship(k, 'full', seed=i, rig=i < 3), p) for i, p in enumerate(((4.5, 36), (-14, 92), (34, 138), (6, 215)))]
# the headland: a long rocky ridge that drops into the sea
rock = bpy.data.materials.new('rock'); rock.use_nodes = True; t = rock.node_tree; b = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeNewGeometry'); P = S(t, g.outputs['Position']); nz = sep(t, g.outputs['Normal'])[2]; z = sep(t, P.k)[2]; st = noi(t, comb(t, sep(t, P.k)[0] * .02, sep(t, P.k)[1] * .02, z * .16), 1.6, 5, .6); c = mix(t, '#3e2f34', '#b4805e', st.smooth(.35, .65)); c = mix(t, c, '#4f5a34', (nz.smooth(.55, .82)) * noi(t, P, .06, 5).smooth(.35, .55)); c = mix(t, c, '#20181c', z.smooth(5, 0)); put(t, c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .95
nx, ny = 300, 170; u, v = np.mgrid[0:1:nx * 1j, 0:1:ny * 1j]; X = -760 + 700 * u; w = 190 * (1 - u) ** .55 + 16; cy = 560 - 130 * u + 40 * np.sin(u * 7); Y = cy + (v * 2 - 1) * w * 1.15; d = (1 - np.abs(v * 2 - 1) * 1.15) * w; fr = np.array([[mnoise.fractal(V((a * .012, b_ * .012, 3)), .9, 2.1, 7) for a, b_ in zip(r, q)] for r, q in zip(X, Y)]); ri = np.array([[mnoise.ridged_multi_fractal(V((a * .007, b_ * .007, 9)), 1, 2.1, 5, 1, 2) for a, b_ in zip(r, q)] for r, q in zip(X, Y)])
dd = d + fr * 26; H = np.clip(dd / 14, 0, 1) ** .7 * (34 + 40 * (1 - u)) + np.clip(dd / np.maximum(w, 1), 0, 1) ** .8 * (300 * (1 - u) ** .62) * (.6 + .28 * ri) + fr * 9 * np.clip(dd / 20, 0, 1) - 4; H = np.round(H / 7) * 7 * .35 + H * .65
mesh('cape', np.stack([X, Y, H], -1).reshape(-1, 3), [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)], rock, False)
for q, (x, y, s) in enumerate(((-52, 432, 13), (-34, 428, 7), (-70, 408, 6), (-20, 436, 4))): vs = [V((x, y, -2)) + V((a[0] * s, a[1] * s, a[2] * s * 1.5)) * (1 + .5 * mnoise.noise(V(a) * 2 + V((q, 0, 0)))) for a in [(math.cos(i / 12 * 6.283) * math.cos(j / 6 * 1.57), math.sin(i / 12 * 6.283) * math.cos(j / 6 * 1.57), math.sin(j / 6 * 1.57)) for j in range(7) for i in range(12)]]; mesh('stack', vs, [(j * 12 + i, j * 12 + (i + 1) % 12, (j + 1) * 12 + (i + 1) % 12, (j + 1) * 12 + i) for j in range(6) for i in range(12)], rock, False)
gm = mat('gull', '#e8e4e0', .9); G = [mesh('gull', [(0, 0, 0)] * 7, [(0, 1, 2), (0, 2, 3), (0, 4, 5), (0, 5, 6)], gm, False) for _ in range(7)]; fog_all(air); cam = camera((0, 0, 9), (0, 40, 8), 30)
def shore(X, Y, Z, fo):
    uu = np.clip((X + 760) / 700, 0, 1); w = 190 * (1 - uu) ** .55 + 16; cy = 560 - 130 * uu + 40 * np.sin(uu * 7); d = np.hypot(np.maximum(X + 60, 0), np.maximum(np.abs(Y - cy) - w, 0)); return Z, np.maximum(fo, np.clip(1.1 - d / 26, 0, 1))

cp = Folk('wine', dress='port', legs='grey', hat='cap', hatcol='black', skin='fair', seed=5, arms=('hip', 'swing'), parent=F[0][0][0]); sl = Folk('white', dress='tunic', legs='brown', hat='bun', skin='fair', beard=1, sash='madder', seed=9, parent=F[0][0][0]); sxy = V((sd[0], sd[1], 0)).normalized()
def c2a(t, u, g): h = g.matrix_basis @ V((10.35, .55, 6.52)); c = h - V(sd).normalized() * (10.5 - .8 * u) + V((.30 - .62 * u, 0, 0)); cam_set(cam, c + hand(t, .008), h + V((.36, 0, -.06)), 118)
def c2b(t, u, g): e = ease(u * 1.12); c = V((-20 + 17 * e, 4 + 12 * e, 40 - 9 * e)); a = -1.02 + .97 * e; h = 1.35 + .16 * e; cam_set(cam, c + hand(t, .05), c + V((math.cos(h) * math.cos(a), math.sin(h) * math.cos(a), math.sin(a))) * 100, 25 + 3 * e, -.16 * (1 - e))
CUTS = {'s2a': (38, 2, c2a), 's2b': (72, 1, c2b)}
def update(t, f, cut, camf, u):
    hulls = []; near = cut == 's2a'
    for i, ((h, s_, ff), (x, y)) in enumerate(F):
        ya = yaw + .05 * math.sin(i * 2)
        if near and i == 0: ya = sxy.to_2d().angle_signed(V((1, 0))) + math.pi / 2 if False else math.atan2(sxy.y, sxy.x) - math.pi / 2 + .10
        p, r = sea.ride(x + math.cos(ya) * sp * t, y + math.sin(ya) * sp * t, ya, t, 9, 3, -.05, 10); h.location = p; h.rotation_euler = r; flap(ff, s_, t, i * 2, .7); hulls.append((p.x, p.y, ya, 11, 3.7, .95)); [setattr(o, 'hide_render', near and i in (1, 2, 3)) for o in kids(h)]
    for q in (cp, sl): q.show(near)
    if near: cp.frame(t, 10.35, .55, 4.97, .12); cp.look = -.05 + .25 * ease((u - .35) * 2); cp.nod = -.06; sl.frame(t, 9.0, .75, 4.97, .0, reach={0: (.42, .16, 1.22), 1: (.42, -.16, 1.22)}, lean=.12)
    bpy.context.view_layer.update(); camf(t, u, F[0][0][0]); c = cam.location; sea.frame(t, c, cam.matrix_basis.to_3x3() @ V((0, 0, -1)), (.40, .72), hulls, shore)
    for i, o in enumerate(G):
        a = t * (.35 + .03 * i) + i * .8; q = V((-10 + 3.0 * t + 9 * math.cos(a) + i * 2, 62 + 7 * math.sin(a) + i * 5 + 3 * t, 20 + 2.2 * i + math.sin(a * 2))); h = a + 1.57; w = math.sin(t * 9 + i * 2) * (.6 if math.sin(t * .9 + i) > -.2 else .1); d = V((math.cos(h), math.sin(h), 0)); s = V((-d.y, d.x, 0)); up = V((0, 0, 1)); vs = [q + d * .6]
        for sg in (1, -1): vs += [q - d * .35, q + s * sg * .8 + up * w * .7 - d * .1, q + s * sg * 1.7 + up * w * .9 - d * .5]
        o.data.vertices.foreach_set('co', np.array(vs, 'f').ravel()); o.data.update()
    tick(t)
play(CUTS, update)
