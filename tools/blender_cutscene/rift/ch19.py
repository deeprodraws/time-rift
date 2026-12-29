# The Blender worlds of the chapter 19 opening, for the pixel art way (see RECIPE.md). The close-up people and the heroes are drawn on top in src/cutscenes/ch19.js.
#   PX=1 blender -b --factory-startup -P ch19.py -- hill|sea|spain|dol|dolrift OUT first last [step]     (NEAR=0 gives each world's second camera, saved as SHOTnear)
import os
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = open(os.path.join(HERE, 'ch18.py'), encoding='utf8').read()
exec(compile(SRC[:SRC.index("\nif SHOT == 'zoo'")], 'ch18 kit', 'exec'))      # the shared kit at the top of ch18.py: soft, finish, Shots, grass_tufts, colours
import town
NR = NEAR is not None

def dress(rows, **k):      # a small person with extra clothes: rows of (loft, colour)
    f = town.fuse; town.fuse = lambda o, n: f(o + [loft('hx', r, m, seg=8, n=1, smooth=False) for r, m in rows], n)
    try: return Mini(**k)
    finally: town.fuse = f
shako = lambda m, p: [([(0, 0, 1.70, .13, .12), (0, 0, 1.73, .115, .105), (0, 0, 1.99, .14, .13), (0, 0, 2.0, .02, .02)], m), ([(.09, 0, 1.96, .035, .035), (.09, 0, 2.16, .05, .05), (.09, 0, 2.22, .01, .01)], p)]
kepi = lambda m, b: [([(0, 0, 1.69, .125, .115), (0, 0, 1.76, .12, .11)], b), ([(0, 0, 1.76, .115, .105), (.02, 0, 1.90, .10, .095), (.02, 0, 1.91, .02, .02)], m)]
sombrero = lambda m: [([(0, 0, 1.73, .02, .02), (0, 0, 1.71, .36, .36), (0, 0, 1.75, .35, .35), (0, 0, 1.76, .12, .11), (0, 0, 1.96, .07, .07), (0, 0, 1.97, .01, .01)], m)]
sarape = lambda m, b: [([(0, 0, .72, .27, .35), (0, 0, .86, .26, .34)], b), ([(0, 0, .86, .255, .335), (0, 0, 1.15, .22, .30), (0, 0, 1.43, .12, .20), (0, 0, 1.47, .07, .07)], m)]
pack = lambda m: [([(-.27, 0, 1.04, .01, .01), (-.27, 0, 1.05, .11, .17), (-.27, 0, 1.40, .11, .17), (-.27, 0, 1.41, .01, .01)], m)]

def terrain(name, h, xs, ys, m): n = len(xs); return mesh(name, [(x, y, h(x, y)) for y in ys for x in xs], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m, False)
def ridge(y, h, m, s_, z=-2, x0=-1400, x1=1400, n=130, k=.0032): xs = np.linspace(x0, x1, n); return mesh('ridge', [(x, y, z) for x in xs] + [(x, y, z + 6 + h * abs(mnoise.fractal(V((x * k, s_, 0)), .9, 2, 4))) for x in xs], [(i, i + 1, n + 1 + i, n + i) for i in range(n - 1)], m, False)
def ground(name, a, b, c=None, wet=0):      # soil of two or three colours in soft patches
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeNewGeometry'); P_ = S(t, g.outputs['Position']); q = mix(t, a, b, noi(t, P_, .5, 4).smooth(.38, .62))
    if c: q = mix(t, q, c, noi(t, P_, .13, 3).smooth(.52, .60))
    put(t, q, p.inputs['Base Color']); p.inputs['Roughness'].default_value = .9 - wet; return m
def door_shape(P, m, x, y, z, w, h, n=8): P.quad(m, *([(x - w / 2, y, z), (x + w / 2, y, z)] + [(x + w / 2 * math.cos(a), y, z + h - w / 2 + w / 2 * math.sin(a)) for a in np.linspace(0, math.pi, n)]))      # an arched opening on a wall that faces us
def maguey(m, x, y, z, s, seed=0):      # a rosette of thick pointed leaves
    r = random.Random(seed); vs, fs = [], []
    for i in range(17):
        a = i * 2.4 + r.uniform(-.2, .2); e = .35 + .95 * (i / 17); L = s * r.uniform(.85, 1.1); d = V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); q = V((-math.sin(a), math.cos(a), 0)); k = len(vs); o = V((x, y, z)); vs += [o - q * .07 * s, o + q * .07 * s, o + d * L * .5 + q * .11 * s, o + d * L * .5 - q * .11 * s, o + d * L, o + d * L * .5 - V((0, 0, .06 * s))]; fs += [(k, k + 1, k + 5), (k + 1, k + 2, k + 5), (k, k + 5, k + 3), (k + 2, k + 4, k + 5), (k + 3, k + 5, k + 4)]
    return mesh('maguey', vs, fs, m, False)
def nopal(m, x, y, z, s):      # prickly pear: flat round pads growing out of each other
    for dx, dz, r_, a in ((0, 0, .42, 0), (-.34, .62, .34, -.35), (.36, .66, .36, .4), (-.62, 1.12, .27, -.5), (-.12, 1.20, .30, .1), (.62, 1.22, .28, .5), (.24, 1.24, .25, -.1)):
        q = np.linspace(-1, 1, 7); loft('pad', [(x + s * (dx + math.sin(a) * r_ * (1 + v)), y + .03 * dx, z + s * (dz + math.cos(a) * r_ * (1 + v)), max(.01, s * r_ * .8 * math.sqrt(max(0, 1 - v * v))), max(.01, s * .09 * math.sqrt(max(0, 1 - v * v)))) for v in q], m, seg=10, n=1, smooth=False, side=(0, 1, 0))

if SHOT == 'hill':      # a wet grey morning on the Hill of Bells. Near: the brow with the city below. Wide: the three prisoners, their guards, and the valley in mist
    sd = (-.5, 1, .30); air = Air('#8c94a8', '#d8ccc4', sd, 520 if NR else 300, 3, .8, .9); sky(air, '#4a5470', '#7c869c', '#4c5470', '#c8bcbc', cover=.72, soft=.2, scale=.5, height=.13, lit_k=3); sun([-x for x in sd], 2.8, '#ffe8d4', .08); sun((.5, .7, -.8), 1.2 if NR else 2.8, '#8c9cd0' if NR else '#d8d0dc', .9); BR = 11 if NR else 36; VZ = -34
    hh = lambda x, y: .35 * mnoise.noise(V((x * .25, y * .25, 0))) + .10 * mnoise.noise(V((x, y, 3))) - max(0, y - BR) ** 1.0 * (.75 if NR else .5) - .02 * abs(x) ** 1.3 * (y > 5) * .3
    H_ = lambda x, y: max(VZ - 1, hh(x, y)); terrain('top', H_, np.linspace(-60, 60, 121), list(np.linspace(-3, 60, 90)) + [80, 110], ground('field', '#5c6444', '#7c7850', '#6c5648', .3)); mesh('val', [(-900, 60, VZ), (900, 60, VZ), (900, 1300, VZ), (-900, 1300, VZ)], [(0, 1, 2, 3)], ground('veld', '#6c7858', '#8c8860', None), False)
    ridge(1100, 230, mat('hm', '#5c6888', 1), 2, VZ); ridge(700, 95, mat('hm2', '#64788c', 1), 7, VZ, k=.005); P = Pile(); r = random.Random(19); WL = [mat('cw%d' % i, c, .9) for i, c in enumerate(('#e8d0b0', '#cc9078', '#f0e4cc', '#c07868', '#b8a8a8'))]; dk = mat('dkw', '#4a4454', .8); tr = mat('trim', '#f0e4d0', .9); dm = mat('tile', '#a4503c', .7); PINK = mat('aq', '#c89480', .9)
    for i in range(210 if NR else 60):      # flat-roofed houses
        y = r.uniform(120, 285); x = r.uniform(-1, 1) * y * .75; w, d, h = r.uniform(9, 17), r.uniform(9, 14), r.uniform(6, 10); m = WL[i % 5]; P.box(m, (x, y, VZ + h / 2), (w, d, h)); P.box(tr, (x, y, VZ + h + .3), (w + .8, d + .8, .8)); [P.box(dk, (x + q * w * .28, y - d / 2 - .1, VZ + h * .52), (1.8, .3, 3)) for q in (-1, 0, 1)]
    for x, y, s in ((-62, 215, 1.1), (38, 180, 1.0), (104, 235, 1.15), (-128, 240, .9), (4, 262, 1.0)):      # churches with tiled domes and bell towers
        P.box(tr, (x, y, VZ + 8 * s), (20 * s, 26 * s, 16 * s)); loft('dome', [(x, y, VZ + 16 * s, 8.6 * s, 8.6 * s), (x, y, VZ + 19 * s, 8.6 * s, 8.6 * s), (x, y, VZ + 24 * s, 6.8 * s, 6.8 * s), (x, y, VZ + 27.5 * s, 3 * s, 3 * s), (x, y, VZ + 28.5 * s, .4, .4)], dm, seg=10, n=1, smooth=False); P.box(tr, (x, y, VZ + 30 * s), (1.2, 1.2, 4 * s))
        tx = x + 13 * s; P.box(WL[0], (tx, y - 9 * s, VZ + 14 * s), (7 * s, 7 * s, 28 * s)); P.box(dk, (tx, y - 12.7 * s, VZ + 23 * s), (2.6 * s, .4, 5 * s)); P.box(tr, (tx, y - 9 * s, VZ + 28 * s), (8.4 * s, 8.4 * s, 1.2)); loft('cap', [(tx, y - 9 * s, VZ + 28 * s, 3.8 * s, 3.8 * s), (tx, y - 9 * s, VZ + 33 * s, 2.4 * s, 2.4 * s), (tx, y - 9 * s, VZ + 36 * s, .2, .2)], dm, seg=8, n=1, smooth=False)
    for i in range(-22, 23):      # the long aqueduct across the valley
        x = i * 16; P.box(PINK, (x, 320, VZ + 11), (4.6, 5, 22)); [P.quad(PINK, (x + q * 2.3, 317.4, VZ + 22), (x + q * 8, 317.4, VZ + 22), (x + q * 5, 317.4, VZ + 19.4), (x + q * 2.3, 317.4, VZ + 14)) for q in (-1, 1)]
    P.box(PINK, (0, 320, VZ + 24), (720, 5, 5)); P.box(tr, (0, 317.2, VZ + 26.8), (720, .8, 1))
    NAVY = mat('navy', '#2c4478', .85); RB = mat('rband', '#b8343c', .8); SK = mat('sk', '#9c6844', .7); FS = mat('fs', '#e0b090', .7); GRY = mat('gry', '#8c8898', .8); COAT = mat('coat', '#2c2834', .85); BRD = mat('beard', '#c89038', .8)
    G = dress(kepi(NAVY, RB), sc=1.05, coat=NAVY, legs=CREAM, skin=SK, hat=None, hatm=NAVY, prop='musket', pm=WOOD, pm2=STEEL, belt=CREAM); OF = dress(kepi(NAVY, RB), sc=1.08, coat=NAVY, legs=NAVY, skin=SK, hat=None, hatm=NAVY, belt=RB)
    MX = dress([([(.07, 0, 1.40, .03, .05), (.10, 0, 1.55, .05, .06), (.09, 0, 1.62, .03, .05)], BRD)], sc=1.12, coat=COAT, legs=COAT, skin=FS, hat='brim', hatm=GRY); GE = dress(kepi(COAT, RB), sc=1.06, coat=mat('gc', '#3c4c3c', .85), legs=COAT, skin=FS, hat=None, hatm=COAT)
    if NR: PP = [(G.one(), x, y, a) for x, y, a in ((-1.6, 9.4, 1.9), (2.7, 9.8, 1.3), (5.0, 9.2, 1.7), (7.2, 9.9, 1.4))]
    else:
        ad = M('adobe', '#d0a080', '#dcb090', .6, .3); P.box(ad, (4.0, 13.4, 1.0), (8.4, .7, 2.5)); P.box(tr, (4.0, 13.4, 2.32), (8.7, .95, .22)); [P.box(ad, (4.0 + q * 4.3, 13.3, 1.2), (.9, .95, 3.0)) for q in (-1, 1)]
        PP = [(MX.one(), 2.9, 11.2, -1.75), (GE.one(), 1.5, 11.5, -1.6), (GE.one(), 4.3, 11.5, -1.7)] + [(G.one(), -5.0 + i * .98, 8.3 + .05 * i, 1.25) for i in range(6)] + [(OF.one(), 5.9, 10.2, 2.2)]
    P.build(); AG = mat('agv', '#5c9c88', .8, emit=.12); NP = mat('nop', '#64a05c', .8, emit=.08); RK = mat('rock', '#8c8078', .9)
    for i, (x, y, s) in enumerate(((-5.6, 7.6, 1.1), (6.2, 6.6, .9), (.6, 8.4, .6)) if NR else ((-7.6, 11, 1.2), (6.9, 7.2, 1.2), (-2.2, 17, .9), (11, 17, 1.2))): maguey(AG, x, y, H_(x, y), s, i)
    [nopal(NP, x, y, H_(x, y) - .1, s) for x, y, s in (((8.6, 10.5, 1.0), (-8.2, 10.5, 1.1)) if NR else ((-9.8, 15, 1.4), (12.2, 19, 1.5), (-5, 24, 1.3)))]; lumps(RK, [(x, y, H_(x, y) + .05, r.uniform(.12, .42)) for x, y in [(r.uniform(-9, 9), r.uniform(5, BR + 1)) for _ in range(20)]], 4)
    grass_tufts(mat('tf', '#8c8c58', .9), [(x, y, H_(x, y)) for x, y in [(r.uniform(-1, 1) * (3 + y), y) for y in [4 + (BR - 3) * r.random() for _ in range(420)]]], .34, 5); mst = soft('dust', '#b8bcc8', .5, .2); MS = [lumps(mst, [(x + r.uniform(-14, 14), y, VZ + 2, r.uniform(5, 9)) for _ in range(7)], i) for i, (x, y) in enumerate(((-90, 300), (60, 296), (150, 300), (-20, 308)))]
    finish(air); cam = camera((0, 0, 3), (0, 9, 3), 30)
    def update(f):
        t = f / 12; tick(0); level(cam, V((0, 0, 3.3)), 30, 112) if NR else level(cam, V((1.0, -.6, 2.15)), 33, 118)
        for i, (p, x, y, a) in enumerate(PP): pose(p, x, y, H_(x, y), a, 0, .012 * math.sin(beat(t, 1, i * .37)))
        for i, m in enumerate(MS): m.location.x = 5 * math.sin(beat(t, 1, i * .3))

elif SHOT == 'sea':      # a bright windy day: a ship runs past St. Domingue with the news. Smoke stands over the island's hills
    sd = (.55, 1, .42); air = Air('#a8dce0', '#fff4c8', sd, 2600, 5, .8, .92); sky(air, '#1c6cb0', '#5cb4d4', '#7c9cc4', '#fffaf0', cover=.52, soft=.14, scale=.6, height=.12, lit_k=3.6); sun((.75, 1, -.75), 4.2, '#fff0cc', .02).data.specular_factor = 0; sun((-.5, .8, -.8), 1.3, '#a0c4f0', .9).data.specular_factor = 0
    wm = water('#0c5878', '#38b0b0', '#f4fffc', .12, (.1, .5), .8, 1.2, 1.0, .5); wx, wy = np.linspace(-1, 1, 90), np.array([3 + 1200 * (i / 80) ** 2.4 for i in range(81)]); W0 = [(x * (14 + y * 1.3), y) for y in wy for x in wx]; sea = mesh('sea', [(x, y, 0) for x, y in W0], [(j * 90 + i, j * 90 + i + 1, (j + 1) * 90 + i + 1, (j + 1) * 90 + i) for j in range(80) for i in range(89)], wm, True); mesh('far', [(-5000, 1100, -.4), (5000, 1100, -.4), (5000, 9000, -.4), (-5000, 9000, -.4)], [(0, 1, 2, 3)], wm, False)
    isl = lambda x, y: -14 + 215 * max(0, 1 - ((x - 420) / 520) ** 2 - ((y - 1150) / 330) ** 2) * (.45 + .9 * abs(mnoise.fractal(V((x * .006, y * .006, 4)), .9, 2, 4))); terrain('isle', isl, np.linspace(-120, 960, 90), np.linspace(810, 1300, 36), ground('veld', '#2c6c50', '#4c8c58', '#3c5c5c')); smk = Smoke(soft('dust', '#6c6478', .8, .06), 26, 13, T_, 4); sm2 = Smoke(soft('dust1', '#6c6478', .8, .06), 26, 13, T_, 8); FR = [lumps(FIRE, [(x + q * 6, y - 4, max(4, isl(x, y)) + 5, 4.5 - abs(q)) for q in (-1, 0, 1)], 3) for x, y in ((340, 900), (540, 880))]
    k = Kit(.5, 8); k.cross = k.plain; h, s_, ff = ship(k, 'full', seed=3, billow=1.0, rig=True); h2, s2, ff2 = ship(k, 'full', seed=5, billow=.8, rig=True); P = Pile(); sto = M('quay', '#a88c74', '#c4a888', 1.4); wht = mat('wht', '#e4d0ac', .8); wdn = mat('cask', '#8a5834', .8); wdk = mat('caskd', '#6a4028', .8)
    if not NR:
        for i in range(-9, 10): P.box(sto, (i * 2.0, 1.9, .55), (1.94, 1.8, 1.3))
        P.box(sto, (0, -5, .5), (40, 12.0, 1.3)); P.box(wht, (0, 2.75, 1.22), (40, .5, .16)); [loft('bol', [(x, 2.2, 1.2, .26, .26), (x, 2.2, 1.75, .20, .20), (x, 2.2, 1.8, .32, .32), (x, 2.2, 1.98, .28, .28), (x, 2.2, 2.0, .02, .02)], BLK, seg=8, n=1, smooth=False) for x in (-4.6, 2.4, 9.2)]
        for x, y, z in ((5.1, 1.0, 1.2), (6.1, 1.3, 1.2), (5.6, 1.15, 2.12)): loft('cask', [(x, y, z, .02, .02), (x, y, z, .34, .34), (x, y, z + .45, .44, .44), (x, y, z + .92, .34, .34), (x, y, z + .92, .02, .02)], wdn, seg=10, n=1, smooth=False); [tube('hoop', [(x + q * math.cos(a), y + q * math.sin(a), z + w) for a in np.linspace(0, TAU, 13)], .03, BLK, None, 5, 1) for w, q in ((.18, .39), (.74, .39))]
        P.box(wdk, (7.4, 1.1, 1.75), (1.2, 1.1, 1.1)); [P.box(wdn, (7.4 + q * .56, .5, 1.75), (.12, .1, 1.1)) for q in (-1, 1)]; [P.box(wdn, (7.4, .5, 1.75 + q * .5), (1.2, .1, .12)) for q in (-1, 1)]
    P.build(); finish(air); cam = camera((0, 0, 3), (0, 9, 3), 30); X0 = 14 if not NR else 3; FOAM = [lumps(soft('dust2', '#f4fffc', .8, .5), [(0, 0, 0, 1)], i) for i in range(16)]
    def update(f):
        t = f / 12; tick(.12 * math.sin(beat(t, 1))); q = beat(t, 1)
        sea.data.vertices.foreach_set('co', np.array([(x, y, min(1, y / 30) * (.42 * math.sin(x * .22 + y * .35 - q) + .22 * math.sin(-x * .5 + y * .8 - 2 * q))) for x, y in W0], 'f').ravel()); sea.data.update()
        h.location = (X0, 66, .35 * math.sin(q)); h.rotation_euler = (.05 + .035 * math.sin(q + 1), .035 * math.sin(q), math.radians(200)); h2.location = (-52, 190, .3 * math.sin(q + 2)); h2.rotation_euler = (.04 * math.sin(q + 1), .03 * math.sin(q), math.radians(195)); flap(ff, s_, t * TAU / 3 * 6 / 7, 0, .6); flap(ff2, s2, t * TAU / 3 * 6 / 7, 2, .6)
        smk.frame(t, (340, 900, max(4, isl(340, 900)) + 8), lambda k_: (-150 * k_ ** 1.4, 0, 190 * k_), 6, 34); sm2.frame(t, (540, 880, max(4, isl(540, 880)) + 8), lambda k_: (-150 * k_ ** 1.4, 0, 170 * k_), 6, 32); [setattr(o, 'location', V((0, 0, 1.2 * math.sin(beat(t, 3, i * .5))))) for i, o in enumerate(FR)]
        for i, o in enumerate(FOAM): k_ = (t / T_ + i / 16) % 1; w = 1.5 * math.sin(math.pi * k_ ** .6) + .02; o.location = (X0 - 12.5 + 27 * k_, 66 - 5.2 + 3.5 * k_, .1); o.scale = (w * 1.5, w * .6, w * .42)      # white water along her side
        level(cam, V((5, 24, 3.4)), 28, 178) if NR else level(cam, V((0, -8, 3.1)), 28, 140)

elif SHOT == 'spain':      # a red stormy evening: Napoleon's soldiers march down a road in Spain under a castle. Near: the ranks from the roadside
    sd = (-.45, 1, .08); air = Air('#a04c50', '#ffc070', sd, 340, 5, 1.0, .92); sky(air, '#2c1838', '#8c3448', '#3c1c3c', '#ff9458', cover=.62, soft=.17, scale=.5, height=.12, lit_k=4.5); sun([-x for x in sd], 5.0, '#ffa464', .02); sun((.4, .8, -.7), 2.0, '#8c70c8', .8)
    mesh('land', [(-500, -5, 0), (500, -5, 0), (500, 900, 0), (-500, 900, 0)], [(0, 1, 2, 3)], ground('field', '#5c3034', '#7c4438', '#4c3c30'), False); ridge(800, 150, mat('hm', '#5c2c50', 1), 5); A0, B0 = (V((-19, 10.2, 0)), V((19, 10.2, 0))) if NR else (V((-7, 97, 0)), V((9.6, 5, 0))); d = (B0 - A0).normalized(); sd_ = V((-d.y, d.x, 0)); L_ = (B0 - A0).length; yaw = math.atan2(d.y, d.x); rd = M('road', '#a8705c', '#c08c70', 2, 0)
    a, b = A0 - d * 30, B0 + d * 30; mesh('rd', [a + sd_ * 2.9 + V((0, 0, .02)), a - sd_ * 2.9 + V((0, 0, .02)), b - sd_ * 2.9 + V((0, 0, .02)), b + sd_ * 2.9 + V((0, 0, .02))], [(0, 1, 2, 3)], rd, False); P = Pile(); cs = mat('cst', '#6c3c4c', .95); csl = mat('cstl', '#8c5454', .95); dk = mat('dkw', '#2c1828', .8); hx, hy = (-52, 215) if NR else (92, 250)
    terrain('knoll', lambda x, y: -1 + 30 * max(0, 1 - ((x - hx) / 95) ** 2 - ((y - hy) / 60) ** 2) ** .9 + 1.2 * mnoise.noise(V((x * .1, y * .1, 0))), np.linspace(hx - 100, hx + 100, 40), np.linspace(hy - 62, hy + 62, 26), mat('kn', '#54303c', 1))
    for x, y, w, h_ in ((-26, 0, 11, 24), (26, 2, 11, 20), (6, 8, 13, 33), (0, 0, 52, 13), (-12, 4, 14, 18)):
        P.box(cs, (hx + x, hy + y, 26 + h_ / 2), (w, 11, h_)); [P.box(csl, (hx + x + q, hy + y - 5, 27.2 + h_), (2.0, 1.6, 2.6)) for q in np.arange(-w / 2 + 1, w / 2, 4)]; w < 20 and P.box(dk, (hx + x, hy + y - 5.7, 26 + h_ * .7), (1.8, .3, 4))
    for i in range(12): x, y = hx - 60 + i * 11, hy - 48 + (i % 3) * 6; P.box(csl, (x, y, 9 + (i % 3) * 3), (8, 7, 7)); P.box(mat('tile', '#a4443c', .8), (x, y, 13 + (i % 3) * 3), (9, 8, 1.6))
    P.build(); bark = mat('bark', '#3c242c', .9); OL = mat('olv', '#4c5444', .85, col2='#6c6c50', scale=2); r = random.Random(4)
    for x, y, s in (((-13, 24, 1.1), (4, 30, 1.2), (15, 26, 1.1), (27, 40, 1.4)) if NR else ((11.5, 26, 1.0), (15.5, 40, 1.2), (-11, 46, 1.3), (-17, 34, 1.1), (22, 62, 1.5), (-20, 70, 1.6))): tube('tr', [(x, y, -.1), (x + .3 * s, y, 1.1 * s), (x - .1 * s, y, 2.2 * s)], .26 * s, bark, None, 7, 2, .14 * s); lumps(OL, [(x + s * r.gauss(0, .95), y + s * r.gauss(0, .6), s * r.uniform(2.1, 3.5), s * r.uniform(.35, .7)) for _ in range(46)], int(x + 90))
    BL = mat('blu', '#34508c', .85); RP = mat('plume', '#d03c3c', .8); FS = mat('fs', '#dca084', .7); HD = mat('hidep', '#8c5c3c', .9); FM = [dress(shako(BLK, RP) + pack(HD), sc=1.06, coat=BL, legs=CREAM, skin=FS, hat=None, hatm=BLK, prop='musket', pm=WOOD, pm2=STEEL, belt=CREAM, hair=None, run=.8), dress(shako(BLK, CREAM) + pack(HD), sc=1.03, coat=BL, legs=CREAM, skin=FS, hat=None, hatm=BLK, prop='musket', pm=WOOD, pm2=STEEL, belt=CREAM, run=.8)]
    SPC = 1.4; COL = [(FM[(j + q) % 2].one(), j, (q - 1.5) * (.95 if NR else .85), (j * 2 + q) % 4 * 0 + (q % 2) * 0) for j in range(int(L_ / SPC)) for q in range(4)]; bx, by_ = (3.1, 21.5); BE = [(FM[0].one(), bx, by_, -1.9), (FM[1].one(), bx - 1.2, by_ + .5, -1.9)] if not NR else []; FLG = Flag(2.5, 1.6, [mat('fb', '#2c4a9c', .8), CREAM, mat('fr', '#c8303c', .8)], up=True) if not NR else None
    if FLG: tube('pole', [(bx + .5, by_ - .2, .1), (bx + .5, by_ - .2, 5.0)], .06, WOOD, None, 6, 1)
    dst = soft('dust', '#d89478', .4, .15); DS = [lumps(dst, [(0, 0, 0, .5)], i) for i in range(0 if NR else 26)]; grass_tufts(mat('tf', '#8c5c48', .9), [(x, y, 0) for x, y in [(r.uniform(-1, 1) * (3 + y * .8), y) for y in [4.5 + 34 * r.random() ** 1.5 for _ in range(500)]] if abs((V((x, y, 0)) - A0).dot(sd_)) > 3.1], .38, 5); finish(air); cam = camera((0, 0, 3), (0, 9, 3), 30)
    def update(f):
        t = f / 12; tick(0); u = t / T_
        for p, j, q, _ in COL: s = (j + 3 * u) * SPC; at = A0 + d * s + sd_ * q; pose(p, at.x, at.y, 0, yaw, int(u * 12) + j % 1, .03 * (int(u * 12) % 2))      # three ranks forward in every loop, in step
        for i, (p, x, y, a_) in enumerate(BE): pose(p, x, y, 0, a_, 1)
        if FLG: FLG.frame((bx + .5, by_ - .2, 4.9), t, TAU, 0)
        for i, o in enumerate(DS): k_ = (u + i / 26) % 1; at = A0 + d * (L_ * ((i * .618) % 1)) + sd_ * (2.2 if i % 2 else -2.2); o.location = at + V((-1.2 * k_, 0, .15 + .5 * k_)); o.scale = (.9 * math.sin(math.pi * k_) + .01, .6, .3 * math.sin(math.pi * k_) + .01)
        level(cam, V((0, 0, 1.35)), 30, 158) if NR else level(cam, V((0, 0, 4.1)), 30, 116)

else:      # the plaza of Dolores and its pink church: morning (`dol`), its bell close up (NEAR), and the evening when the rift opens (`dolrift`)
    RIFT = SHOT == 'dolrift'; EYE, LENS, HOR = V((0, -6, 1.75)), 28, 165; C = screen(EYE, LENS, HOR, 240, 80, 56); sd = (-.55, 1, .30) if not RIFT else (-.40, 1, .16)
    if RIFT: air = Air('#5c4080', '#ffa890', sd, 1600, 5, .9, .95); sky(air, '#14103c', '#48347c', '#2c2050', '#d880a8', cover=.52, scale=.5, height=.13, lit_k=4.5, rift=(C - EYE, '#a04cf0', 34)); sun((.45, 1, -.55), 1.6, '#ffa890', .05); sun((.3, .8, -.6), .8, '#8080d8', .8)
    else: air = Air('#a8d8d8', '#fff0b0', sd, 3000, 5, .9, .9); sky(air, '#1c74b4', '#58b4d0', '#90a8cc', '#fff4e4', cover=.36, scale=.6, height=.14, lit_k=3.4); sun((.62, 1, -.80), 3.3, '#fff0d4', .02); sun((-.6, .8, -.6), 1.3, '#a0b8f0', .9)
    YC = 58; ROSE = M('rose', '#d86c70', '#e07c7c', .5, .2); TRM = mat('trim', '#f8e0c4', .85); DK = mat('dkw', '#4a3048', .8); DOOR = mat('door', '#74402c', .7); LIT = glow_mat('litw', '#ffd070', 2.2); TILE = mat('tile', '#b8503c', .7); GOLD = mat('gold', '#f09c28', .6, emit=.12); P = Pile(); r = random.Random(8); FY = YC - 3
    P.box(ROSE, (0, YC + 4, 5.6), (13, 14, 11.2)); P.quad(ROSE, (-6.5, FY, 11.2), (6.5, FY, 11.2), (4.2, FY, 13.0), (1.6, FY, 14.4), (-1.6, FY, 14.4), (-4.2, FY, 13.0)); P.quad(ROSE, (-6.5, FY + 1, 11.2), (6.5, FY + 1, 11.2), (4.2, FY + 1, 13.0), (1.6, FY + 1, 14.4), (-1.6, FY + 1, 14.4), (-4.2, FY + 1, 13.0))
    [P.quad(TRM, (a, FY - .2, z), (b, FY - .2, w), (b, FY - .2, w + .45), (a, FY - .2, z + .45)) for (a, z), (b, w) in zip(((-6.5, 11.2), (-4.2, 13), (-1.6, 14.4), (1.6, 14.4), (4.2, 13)), ((-4.2, 13), (-1.6, 14.4), (1.6, 14.4), (4.2, 13), (6.5, 11.2)))]; P.box(TRM, (0, FY - .1, 16.0), (.28, .28, 2.8)); P.box(TRM, (0, FY - .1, 16.4), (1.4, .28, .28))
    P.box(TRM, (0, FY - .15, 7.6), (13, .5, .4)); P.box(TRM, (0, FY - .15, 11.1), (13, .5, .4)); P.box(TRM, (0, FY - .2, .4), (13.2, .6, .8)); door_shape(P, TRM, 0, FY - .22, 0, 4.6, 6.6); door_shape(P, DOOR if not RIFT else LIT, 0, FY - .3, 0, 3.2, 5.6); P.box(TRM, (0, FY - .36, 2.4), (.18, .1, 4.8)); door_shape(P, TRM, 0, FY - .22, 8.1, 2.4, 2.9); door_shape(P, DK if not RIFT else LIT, 0, FY - .3, 8.35, 1.6, 2.3)
    for x in (-5.4, -3.2, 3.2, 5.4): P.box(TRM, (x, FY - .25, 3.9), (.7, .5, 7.2)); P.box(TRM, (x, FY - .25, 9.4), (.6, .5, 3.0)); loft('fin', [(x, FY + .1, 11.4 if abs(x) > 4 else 13.2, .3, .3), (x, FY + .1, 12.6 if abs(x) > 4 else 14.3, .35, .35), (x, FY + .1, 13.4 if abs(x) > 4 else 15.0, .02, .02)], TRM, seg=6, n=1, smooth=False)
    BELLS = []
    for s in (-1, 1):      # the two bell towers
        x = s * 9.6; P.box(ROSE, (x, YC, 6.4), (6.2, 6.2, 12.8)); [P.box(TRM, (x, YC, z), (6.8, 6.8, .5)) for z in (7.6, 12.9)]; [P.box(TRM, (x + q * 2.85, FY - .12, 6.2), (.6, .3, 12.4)) for q in (-1, 1)]; door_shape(P, TRM, x, FY - .2, 8.8, 1.8, 2.8); door_shape(P, DK if not RIFT else LIT, x, FY - .3, 9.0, 1.2, 2.3)
        for q in (-1, 1): [P.box(ROSE, (x + q * 2.1, YC + w * 2.1, 15.4), (1.3, 1.3, 5.0)) for w in (-1, 1)]; [P.box(TRM, (x + q * 2.1, YC + w * 2.1 - .1, 17.2), (1.6, 1.6, .35)) for w in (-1, 1)]
        for a in np.linspace(0, math.pi, 9)[:-1]:      # the round arch over the bell
            c = a + math.pi / 8; [P.quad(ROSE, (x + 1.45 * math.cos(a), y, 16.0 + 1.45 * math.sin(a)), (x + 1.45 * math.cos(c), y, 16.0 + 1.45 * math.sin(c)), (x + 2.8 * math.cos(c), y, 18.2), (x + 2.8 * math.cos(a), y, 18.2)) for y in (YC - 2.7, YC + 2.7)]
        P.box(TRM, (x, YC, 18.3), (6.4, 6.4, .5)); P.box(DK, (x, YC, 17.7), (4.8, .3, .3)); loft('tdome', [(x, YC, 18.5, 2.7, 2.7), (x, YC, 19.6, 2.6, 2.6), (x, YC, 20.9, 1.9, 1.9), (x, YC, 21.7, .9, .9), (x, YC, 22.0, .5, .5), (x, YC, 22.9, .5, .5), (x, YC, 23.3, .05, .05)], TILE, seg=10, n=1, smooth=False); P.box(GOLD, (x, YC, 24.2), (.2, .2, 2.0)); P.box(GOLD, (x, YC, 24.6), (1.0, .2, .2))
        g = group((x, YC, 17.6)); loft('bell', [(0, 0, 0, .14, .14), (0, 0, -.35, .20, .20), (0, 0, -.5, .55, .55), (0, 0, -1.2, .68, .68), (0, 0, -1.7, .95, .95), (0, 0, -1.8, 1.05, 1.05), (0, 0, -1.82, .7, .7)], GOLD, seg=12, n=1, smooth=False, parent=g); loft('clap', [(0, 0, -1.6, .05, .05), (0, 0, -2.0, .20, .20), (0, 0, -2.15, .02, .02)], DK, seg=6, n=1, parent=g); BELLS.append(g)
    if not RIFT: loft('dome', [(0, YC + 13, 11, 5.2, 5.2), (0, YC + 13, 14.5, 5.2, 5.2), (0, YC + 13, 18, 4.0, 4.0), (0, YC + 13, 20, 1.6, 1.6), (0, YC + 13, 22, .8, .8), (0, YC + 13, 22.6, .05, .05)], TILE, seg=12, n=1, smooth=False)
    WC = [mat('hw%d' % i, c, .9) for i, c in enumerate(('#f0c468', '#e88468', '#f8ecd4', '#78b0a8', '#e0a078'))]
    def low(x, y, w, d, h, m, side=0):      # a low plastered house: side 0 faces us, +1/-1 faces across the plaza
        P.box(m, (x, y, h / 2), (w, d, h)); P.box(TILE, (x, y, h + .22), (w + 1.0, d + 1.0, .5)); P.box(TRM, (x, y, h - .35), (w + .16, d + .16, .3)); P.box(DK, (x, y, .35), (w + .1, d + .1, .7)); n = max(1, int((d if side else w) / 3.4))
        for i in range(n):
            q = ((i + .5) / n - .5) * (d if side else w); lit_ = LIT if RIFT and r.random() < .6 else DK; tall = i % 2 == 0; zz, hh_ = (1.35, 2.7) if tall else (1.95, 1.6)
            if side: P.box(TRM, (x + side * w / 2, y + q, zz), (.16, 1.7, hh_ + .35)); P.box(DOOR if tall and not RIFT else lit_, (x + side * (w / 2 + .06), y + q, zz), (.12, 1.25, hh_)); P.box(TRM, (x + side * (w / 2 + .10), y + q, zz), (.12, .13, hh_))
            else: P.box(TRM, (x + q, y - d / 2, zz), (1.7, .16, hh_ + .35)); P.box(DOOR if tall and not RIFT else lit_, (x + q, y - d / 2 - .06, zz), (1.25, .12, hh_)); P.box(TRM, (x + q, y - d / 2 - .10, zz), (.13, .12, hh_))
    for i, (x, w, h) in enumerate(((-19, 11, 6.2), (-31, 12, 7.2), (-44, 13, 6.0), (19, 11, 7.0), (31, 12, 6.0), (44, 13, 7.0))): low(x, YC + 2, w, 8, h, WC[(i * 2 + 1) % 5])
    for s in (-1, 1):
        for i, (y, d, h) in enumerate(((50, 9, 6.4), (40, 10, 5.4), (29.5, 10, 6.6), (18.5, 11, 5.6))): low(s * 26, y, 10, d - .3, h, WC[(i + (s > 0) * 2) % 5], -s)
    P.build(); G = cobble('qs', '#c89470' if not RIFT else '#7c5c74', '#d8a480' if not RIFT else '#9c7890', '#ac7860' if not RIFT else '#34203c', 2.2, .7, .4); mesh('q', [(-60, -8, .01), (60, -8, .01), (60, 80, .01), (-60, 80, .01)], [(0, 1, 2, 3)], G, False); ridge(900, 170, mat('hm', '#5c7ca0' if not RIFT else '#4c3468', 1), 3)
    if not NR: tree = mat('leaf', '#3c7848' if not RIFT else '#3c3c5c', .8, col2='#6ca050' if not RIFT else '#544c74', scale=2); tk = mat('trunk', '#6c4834', .9); [(tube('tt', [(x, y, 0), (x, y, 2.6)], .22, tk, None, 7, 1), lumps(tree, [(x + r.gauss(0, .75), y + r.gauss(0, .5), r.uniform(2.6, 4.6), r.uniform(.4, .75)) for _ in range(50)], int(x + 40))) for x, y in ((-17, 44), (17, 45), (-18.5, 27), (18.5, 28))]
    CC = [mat('cc%d' % i, c, .9) for i, c in enumerate(('#c84038', '#e8a83c', '#3c7c8c', '#f0e4cc', '#5c8c4c', '#8c4c7c'))]; ST = mat('straw', '#ecc878', .9); SKN = [mat('is%d' % i, c, .7) for i, c in enumerate(('#a86c48', '#8c5838', '#b87c54'))]; HR_ = mat('hr2', '#2c1c20', .9)
    VL = [dress(sombrero(ST) + sarape(CC[i], CC[(i + 2) % 6]), sc=1.05, coat=CREAM, legs=CREAM, skin=SKN[i % 3], hat=None, hatm=ST) for i in range(5)] + [dress([], sc=.98, coat=CC[(i * 2 + 1) % 6], legs=CREAM, skin=SKN[i % 3], hat='bonnet', hatm=CC[(i * 2 + 2) % 6], skirt=True) for i in range(3)] + [dress(sombrero(ST), sc=1.04, coat=CREAM, legs=mat('pt', '#e0d4bc', .9), skin=SKN[i], hat=None, hatm=ST) for i in range(2)]
    CR = []
    if RIFT: CR = [(VL[(i * 3) % len(VL)].one(), s * (9.5 + (i % 4) * 2.1 + r.random()), 18 + (i % 3) * 3.6 + r.random() * 2, math.pi / 2 + s * .35, i) for s in (-1, 1) for i in range(9)]
    elif not NR:
        while len(CR) < 54:      # people keep a little room from each other
            y = 4.6 + 24 * r.random() ** 1.1; x = r.uniform(-.36, .72) * (y + 6)
            if all((x - q[1]) ** 2 + ((y - q[2]) * .8) ** 2 > 1.5 for q in CR): CR.append((VL[r.randrange(len(VL))].one(), x, y, math.pi / 2 + r.uniform(-.3, .3), len(CR)))
    if RIFT: K0 = .20; RF = Rift(C, K0); g1 = point(C + V((0, -6, -3)), 0, '#b26aff', 3); g2 = point((0, 5, 9), 0, '#b26aff', 2.5); g2.data.specular_factor = .12; SPOT = [ground_at(EYE, LENS, HOR, px, 214) for px in (136, 208, 304, 376)]; LAND = [n / 12 - .25 for n in (33, 31, 29, 35)]; HL = [point((0, 0, 0), 0, '#e0b0ff', .3) for _ in SPOT]
    finish(air); cam = camera((0, 0, 1), (0, 10, 1), 28)
    def update(f):
        t = f / 12; tick(t * .6 if RIFT else 0)
        for i, g in enumerate(BELLS): g.rotation_euler = (0, 0 if RIFT else .62 * math.sin(beat(t, 2, i * .3)), 0)
        for p, x, y, a, i in CR: pose(p, x, y, 0, a, 0, 0 if RIFT else .07 * max(0, math.sin(beat(t, 1 + i % 2, i * .37))))
        if NR: level(cam, V((-5.2, 37.5, 16.0)), 30, 150); return
        if not RIFT: level(cam, EYE + V((0, 0, .6)), LENS, HOR - 7, 0, 292); return
        o = (f - 5) / 12 - .25; level(cam, EYE, LENS, HOR); w = RF.frame(o, t); g1.data.energy = 1.3e6 * K0 ** 2 * w * .22; g2.data.energy = 2000 * w; bpy.context.scene.world.node_tree.nodes['rift'].outputs[0].default_value = .8 * w
        for l, (x, y, z), t1 in zip(HL, SPOT, LAND): q = 1 - (t1 - o) / .95; p = C.lerp(V((x, y, .9)), max(0, min(1, q)) ** 1.25); l.location = p + V((0, -.4, 0)); l.data.energy = (500 + 5000 * (1 - q)) * (0 < q < 1) + 700 * math.exp(-(o - t1) * 3.2) * (o >= t1)

exec(compile(SRC[SRC.index('bpy.context.scene.render.image_settings.compression'):], 'ch18 loop', 'exec'))
