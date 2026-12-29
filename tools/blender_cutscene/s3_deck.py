# Shot 3: before dawn on the lead ship. The pilot from Malindi raises an arm toward a coast with small lights.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(); sd = (1, .12, .02); air = Air('#1c2850', '#f0805a', sd, 1500, 9, .85)
sky(air, '#060a22', '#1c2a5c', '#141a3c', '#b06a6c', cover=.36, soft=.12, scale=.45, stars=1, height=.12, lit_k=4)
sea = Sea(11, math.radians(10), 34, 1.1, shortest=.8, chop=.8, spread=.7).build(water('#050d22', '#12355a', '#7a86b0', .08, (-.5, .9), .8, 1.8, 1.0, .8), near=6, far=9000, fov=1.7); k = Kit(.5, 10)
g, S_, fg = ship(k, 'full', light=140, fore=(13, 7.2), seed=3); 
L = sun((-1, -.12, -.10), 1.1, '#ff9c66', .05); L.data.specular_factor = 0; m = sun((.8, -.55, -.6), .75, '#7f9ae8', .1)
Z = 4.97; pil = Folk('white', dress='robe', hat='turban', hatcol='madder', skin=1, beard=1, sash='ochre', shawl='indigo', seed=3, parent=g); cp = Folk('wine', dress='port', legs='grey', hat='cap', hatcol='black', skin='fair', seed=5, arms=('swing', 'hip'), parent=g)
# things a deck has: a lantern on its post, coiled rope, a cask, a chest
lp = V((10.55, -1.38, Z)); tube('lpost', [lp, lp + V((0, 0, 1.55))], .045, k.dark, g, 6, 1); loft('lan', [(lp.x, lp.y, Z + 1.55, .06, .06), (lp.x, lp.y, Z + 1.60, .085, .085), (lp.x, lp.y, Z + 1.80, .075, .075), (lp.x, lp.y, Z + 1.86, .02, .02)], k.lamp, seg=8, n=2, parent=g); lamp = point((lp.x - .15, lp.y + .1, Z + 1.75), 42, '#ffa64a', .12); lamp.parent = g
lamp2 = point((6.3, 1.7, Z + 2.2), 26, '#ff9440', .3); lamp2.parent = g
for i in range(4): tube('coil', [(9.3 + (.30 - .02 * i) * math.cos(q), 1.35 + (.30 - .02 * i) * math.sin(q), Z + .05 + .075 * i) for q in np.linspace(0, 6.3, 17)], .042, k.trim, g, 7, 1)
loft('cask', [(9.3, -1.45, Z, .24, .24), (9.3, -1.45, Z + .35, .31, .31), (9.3, -1.45, Z + .72, .24, .24)], k.hull, seg=16, n=3, parent=g); [tube('hoop', [(9.3 + r * math.cos(q), -1.45 + r * math.sin(q), Z + z) for q in np.linspace(0, 6.3, 17)], .018, k.dark, g, 5, 1) for z, r in ((.12, .27), (.55, .285))]
# India: a long low dark coast, hills behind, a few lamps
cm = mat('coast', '#120f2c', 1); cn = mat('coast2', '#5a3a5e', 1); cn['nofog'] = cm['nofog'] = 1; [m_.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].__setattr__('default_value', (*lin(q_), 1)) or m_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .8) for m_, q_ in ((cm, '#1a1536'), (cn, '#6a4468'))]; lm = mat('shorelight', '#ffc060', emit=16); lm['nofog'] = 1; R = np.random.default_rng(4)
def hills(x, h, m, n=240, w=5200, s=0): y = np.linspace(-w / 2, w / 2, n); z = np.array([h * (.35 + .75 * abs(mnoise.fractal(V((q * .0016 + s, s, 0)), .9, 2.1, 6)) + .3 * math.exp(-(q / (w * .22)) ** 2)) for q in y]); mesh('hill', [(x, a, -3) for a in y] + [(x, a, b) for a, b in zip(y, z)], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], m, False)
hills(1500, 62, cm, s=2); hills(2300, 190, cn, w=7600, s=7); [box('li', (1490, float(R.normal(360, 110)), float(R.uniform(5, 26))), (2, float(q), float(q)), lm) for q in R.uniform(2.6, 5, 34)]
fog_all(air); cam = camera((5, 1, 6.6), (12, 0, 6.6), 26); cam.parent = g

face = point((0, 0, 0), 0, '#ffb060', .18); face.parent = g
def c3a(t, u): M = g.matrix_basis; h = V((10.78, .50, Z + 1.60)); cam_set(cam, V((10.95 - .12 * u, -1.16 + .10 * u, Z + 1.30)) + hand(t, .008), h + V((.12, 0, -.03 + .02 * u)), 36, -.03, 1.72, 2.4)
def c3b(t, u): e = ease(u); cam_set(cam, V((-37 + 7 * e, -17 + 4 * e, 12 + 9 * e)) + hand(t, .05), V((15 + 6 * e, 5 + 1.0 * e, 9.5 - .6 * e)), 31, .02 * (1 - e))
CUTS = {'s3a': (48, .6, c3a), 's3b': (64, 3.2, c3b)}
def update(t, f, cut, camf, u):
    near = cut == 's3a'; p, r = sea.ride(4 * t, 0, 0, t, 9, 3, 0, 9, .85); g.location = p; g.rotation_euler = r; flap(fg, S_, t, 0, .6); a = ease((t - 2.6) / 1.4) if near else 1; pil.look = .10 - .10 * a; pil.nod = -.05 - .05 * a
    pil.frame(t, 10.75, .50, Z, .06, reach={0: tuple(V((.05, .24, .92)).lerp(V((.58, .20, 1.44)), a))} if a > 0 else None); cp.frame(t, 10.05, 1.30 if near else -.62, Z, .15); cp.look = .1; lamp.data.energy = (30 if near else 60) * (1 + .10 * math.sin(t * 11) + .07 * math.sin(t * 17)); face.location = (11.9, -.35, Z + 1.70); face.data.energy = 34 * (1 + .12 * math.sin(t * 11) + .06 * math.sin(t * 17)) if near else 0
    camf(t, u)
    if near: cam.parent = g
    else: cam.parent = None; cam.location += V((p.x, 0, 0))
    bpy.context.view_layer.update(); w = cam.matrix_world; q = w.translation; sea.frame(t, q, q + w.to_quaternion() @ V((0, 0, -1)), (.40, .75), [(p.x, p.y, 0, 11, 3.7, .9)]); tick(t)
play(CUTS, update)
