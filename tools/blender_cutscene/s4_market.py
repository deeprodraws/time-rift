# Shot 4: Calicut. The camera skims the spice table, then lifts over the crowd toward the harbour.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(); sd = (.62, 1, .50); air = Air('#b98a68', '#ffd592', sd, 120, 4, 1.0, .62)
sky(air, '#3f78b4', '#a8b4b0', '#b08a70', '#fff0c8', cover=.40, scale=.5, disc=(.03, .045, '#ffffff'), height=.14)
L = sun([-x for x in sd], 9.5, '#ffc684', .012); f = sun((-.25, .8, -.5), .55, '#7f8fc0', .9); c = Cloths(); rnd = random.Random(12)
B = lambda n, a, b, s=6, bump=.6: mat(n, a, .95, col2=b, scale=s, bump=bump, bscale=14)
dirt = B('dirt', '#7a5236', '#a07248', 1.3); lat = B('laterite', '#8a4a30', '#b06a44', 2.2); lime = B('lime', '#c9b594', '#e6d6b6', 1.6); wood = planks('wood', '#3a2316', '#6a4428', .18, 2); tile = planks('tile', '#7a3420', '#a8502e', .28, 1); c.basket = B('basket', '#8a6434', '#b88a4c', 20); brass = mat('brass', '#c8963c', .32, .85); sack = B('sack', '#a08660', '#c4aa80', 14); iron = mat('iron', '#23232a', .5, .4); leaf = mat('leaf', '#2c4a22', .7, col2='#4a6a2c', scale=3); trunk = mat('trunk', '#5a4634', .9, col2='#7a6248', scale=6)
def spice(n, a, b): return mat(n, a, .95, col2=b, scale=55, bump=1.0, bscale=90)
SP = [spice('turmeric', '#e09a14', '#f6c23a'), spice('chili', '#a81e10', '#d8401e'), spice('pepper', '#1c1614', '#463a32'), spice('cinnamon', '#8a4a20', '#b8703a'), spice('cardamom', '#5f7a34', '#8ea850'), spice('ginger', '#d8b47a', '#f0d8a4'), spice('clove', '#4a2414', '#7a4024')]
nx, ny = 130, 260; mesh('ground', [(-14 + 28 * i / nx, -6 + 62 * j / ny, .05 * mnoise.fractal(V((i * .5, j * .5, 0)), 1, 2, 4)) for i in range(nx + 1) for j in range(ny + 1)], [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], dirt)
def heap(x, y, z, r, h, m, bowl=None):
    n, k = 40, 14; vs = [V((x, y, z + h))]
    for j in range(1, k + 1):
        for i in range(n): q = i / n * 6.283; u = j / k; w = 1 + .05 * mnoise.noise(V((math.cos(q) * 2, math.sin(q) * 2, u * 3 + x * 5))); vs.append(V((x + r * u * w * math.cos(q), y + r * u * w * math.sin(q), z + h * (1 - u ** 1.15) + .012 * mnoise.noise(V((q * 6, u * 14, x)))) ))
    mesh('heap', vs, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for j in range(k - 1) for i in range(n)], m)
    if bowl: loft('bowl', [(x, y, z - .13, r * .55, r * .55), (x, y, z - .09, r * .85, r * .85), (x, y, z + .02, r * 1.10, r * 1.10), (x, y, z + .035, r * 1.13, r * 1.13), (x, y, z + .03, r * 1.02, r * 1.02), (x, y, z - .02, r * .9, r * .9)], bowl, seg=28, n=3)
def awning(x, y, w, d, h, m1, m2, s):       # striped cloth sagging between poles, low side toward the street
    for a, b in ((-1, -1), (-1, 1), (1, -1), (1, 1)): tube('pole', [(x + a * w / 2, y + b * d / 2, 0), (x + a * w / 2 + .03, y + b * d / 2, h - (.45 if a * s < 0 else 0))], .045, wood, None, 6, 1)
    for i in range(8): cloth('aw', lambda u, v, i=i: (x + (v - .5) * w * 1.16, y - d / 2 * 1.05 + (i + u) / 8 * d * 1.05, h - (.45 * (1 - v) if s > 0 else .45 * v) - .22 * math.sin(math.pi * v) * (.6 + .4 * math.sin((i + u) * 1.57)) + .04), 3, 12, m1 if i % 2 else m2, None)
    e = x - s * w * .58; [cloth('fr', lambda u, v, i=i: (e, y - d / 2 * 1.05 + (i + u) / 8 * d * 1.05, h - .43 - .24 * v * (.75 + .25 * math.sin(math.pi * u))), 3, 3, m1 if i % 2 else m2, None) for i in range(8)]
# buildings: laterite and lime walls, steep tiled roofs with deep eaves
for s in (-1, 1):
    y = -4
    for i in range(8):
        d = rnd.uniform(5, 7.5); h = rnd.uniform(3.6, 6.2); x = s * (6.6 + rnd.uniform(0, .8)); m = (lat, lime, lime)[rnd.randrange(3)]; box('house', (x + s * 2.5, y + d / 2, h / 2), (5, d - .25, h), m, None, bevel=.05); [box('beam', (x - s * .1, y + q * d, h * .52), (.35, .18, .18), wood) for q in np.linspace(.1, .9, 6)]
        for q in (.25, .7): box('door', (x - .02 * s, y + q * d, 1.0), (.14, 1.0, 2.0), wood); box('dk', (x - .06 * s, y + q * d, 1.0), (.10, .66, 1.8), c.black); box('win', (x - .02 * s, y + q * d, h * .74), (.12, .9, .8), wood); [box('bar', (x - .09 * s, y + q * d + b, h * .74), (.05, .06, .74), wood) for b in (-.25, 0, .25)]
        a, b = x - s * 1.1, x + s * 2.6; mesh('roof', [(a, y - .3, h - .35), (a, y + d + .1, h - .35), (b, y + d + .1, h + 2.2), (b, y - .3, h + 2.2)], [(0, 1, 2, 3)], tile, False).modifiers.new('t', 'SOLIDIFY').thickness = .16; mesh('gab', [(a + s * 1.0, y, h - .1), (b, y, h - .1), (b, y, h + 2.0)], [(0, 1, 2)], m, False); y += d
A2 = [(c.robe[1], c.robe[6]), (c.robe[2], c.robe[6]), (c.robe[3], c.robe[5]), (c.robe[4], c.robe[0]), (c.robe[5], c.robe[6])]
for i, (x, y) in enumerate(((-4.2, 3.0), (-4.3, 7.6), (-4.2, 12.4), (-4.4, 17.5), (4.3, 5.2), (4.3, 10.0), (4.2, 15.0), (4.3, 20.0), (-4.3, 23), (4.3, 26))): awning(x, y, 3.0, 3.6, 3.0 + .25 * (i % 3), *A2[i % 5], 1 if x > 0 else -1)
for i, (x, y) in enumerate(((-3.3, 3.0), (-3.5, 7.6), (-3.5, 12.4), (3.6, 5.2), (3.6, 10), (3.6, 15), (-3.6, 17.5))):
    box('table', (x, y, .78), (1.5, 3.3, .07), wood); [box('leg', (x + a * .65, y + b * 1.5, .38), (.08, .08, .76), wood) for a in (-1, 1) for b in (-1, 1)]
    if i % 3 != 1:
        for a in range(3):
            for b in range(5): r = .235 + .03 * rnd.random(); heap(x - .46 + a * .46, y - 1.3 + b * .64, .86, r, r * rnd.uniform(.85, 1.15), SP[(a * 2 + b * 3 + i) % 7], brass if (a + b) % 2 else c.basket)
    else:
        for a in range(3):
            for b in range(7): m = c.robe[rnd.randrange(8)]; z = .90 + .17 * (b % 3); loft('bolt', [(x - .6, y - 1.2 + a * 1.1 + (b // 3) * .28, z, .085, .12), (x + .6, y - 1.2 + a * 1.1 + (b // 3) * .28, z, .085, .12)], m, seg=12, n=1); cloth('hang', lambda u, v: (x + s_ * .78, y - 1.3 + a * 1.1 + u * .7, .84 - .55 * v), 6, 4, m, None) if (s_ := (-1 if x > 0 else 1)) and b < 1 else None
for x, y, i in ((-2.3, 5.4, 0), (-2.45, 6.1, 1), (2.5, 7.6, 3), (2.6, 8.3, 5), (2.4, 12.6, 2), (-2.4, 10.3, 4), (-2.35, 14.8, 6), (2.45, 17.2, 0)): loft('sack', [(x, y, 0, .24, .24), (x, y, .12, .33, .33), (x, y, .48, .31, .31), (x, y, .62, .27, .27), (x, y, .66, .31, .31), (x, y, .60, .25, .25)], sack, seg=18, n=3); heap(x, y, .58, .26, .20, SP[i])
for x, y in ((2.2, 9.1), (-2.2, 8.2), (2.3, 13.6)): loft('jar', [(x, y, 0, .10, .10), (x, y, .20, .24, .24), (x, y, .42, .20, .20), (x, y, .52, .09, .09), (x, y, .60, .15, .15)], brass, seg=20, n=4)
# what the Portuguese brought: iron pots, coarse cloth, a string of beads on an open chest
box('chest', (1.15, 8.0, .24), (.9, .6, .48), wood, bevel=.02); box('lid', (1.15, 8.36, .62), (.9, .08, .5), wood, None, (.35, 0, 0)); [loft('pot', [(x, y, z, .07, .07), (x, y, z + .08, .19, .19), (x, y, z + .24, .17, .17), (x, y, z + .29, .20, .20), (x, y, z + .25, .13, .13)], iron, seg=18, n=3) for x, y, z in ((.42, 7.75, 0), (.60, 8.25, 0), (.95, 8.0, .48), (.30, 8.2, 0))]; loft('coarse', [(1.2, 7.8, .55, .07, .16), (1.55, 7.8, .55, .07, .16)], c.wool, seg=10, n=1)
# the harbour at the end of the street
hw = water('#3a6a72', '#7ab0a4', '#fff2dc', .12, (-.1, .1), .5, 2, 1); mesh('harb', [(-300, 56, -.3), (300, 56, -.3), (300, 900, -.3), (-300, 900, -.3)], [(0, 1, 2, 3)], hw, False); k = Kit(.5, 4)
for x, y, a, s in ((-4, 96, 205, 1), (24, 130, 160, 1)): g, _, ff = ship(k, 'furled', seed=int(x), rig=True); g.location = (x, y, -.2); g.rotation_euler = (0, 0, math.radians(a)); flap(ff, [], 1)
for i, (x, y, h) in enumerate(((-7.5, 50, 9), (8.5, 47, 10.5), (6.4, 54, 8), (-10, 53, 11), (12, 56, 9))): palm(h, trunk, leaf, i, group((x, y, 0)))
# the crowd: some walk, most stop, look, bargain or carry
C_ = ('cream', 'rust', 'teal', 'ochre', 'plum', 'indigo', 'white', 'olive', 'madder'); W_ = []; ST = []; r_ = random.Random(31)
def some(i, load=False):
    d = ('robe', 'wrap', 'tunic', 'wrap', 'robe', 'robe')[i % 6]; v = i % 6 == 4; t_ = C_[(i * 5 + 1) % 9]; l_ = C_[(i * 7 + 3) % 9]; return Folk(t_, dress=d, legs=l_ if l_ != t_ else 'white', hat='veil' if v else ('turban', 'turban', 'bun')[i % 3], hatcol=C_[(i * 4 + 6) % 9] if (i * 4 + 6) % 9 != (i * 5 + 1) % 9 else 'cream', skin=i % 4, beard=0 if v or i % 5 == 1 else 2 if i % 7 == 2 else 1, sash=C_[(i * 2 + 4) % 9] if d != 'wrap' else None, shawl=C_[(i * 3 + 8) % 9] if d == 'wrap' and i % 2 else None, size=r_.uniform(.92, 1.04) * (.95 if v else 1), girth=r_.uniform(.92, 1.2), stoop=r_.choice((0, 0, 0, .3, .7)), load=r_.choice(SP) if load else None, arms=('load', 'swing') if load else r_.choice(('swing', 'swing', ('hold', 'swing'))), seed=i)
for i in range(15):
    up = i % 2; lane = r_.uniform(-1.5, -.35) if up else r_.uniform(-.1, .75); ys = [-3 + 9 * j for j in range(6)]; P_ = [(lane + r_.uniform(-.25, .25), y) for y in ys]; P_ = P_ if up else P_[::-1]; W_.append(Walker(some(i, i % 5 == 3), P_, r_.uniform(.75, 1.15), 2 + i * 2.55 + r_.uniform(-.5, .5)))
def stand(f, x, y, a, reach=None, lean=0): ST.append((f, x, y, math.radians(a), reach, lean)); return f
for i, (x, y, a, rc, ln) in enumerate(((-4.5, 3.0, 0, {1: (.50, -.1, 1.02)}, .12), (-4.6, 7.4, 0, None, 0), (-4.6, 12.3, 5, None, 0), (4.7, 5.4, 180, None, 0), (4.7, 9.8, 178, {0: (.5, .1, 1.02)}, .1), (4.7, 14.8, 184, None, 0), (-2.25, 6.9, 175, {0: (.52, .05, 1.0)}, .22), (-2.35, 12.6, 182, None, .05), (-2.2, 13.4, 165, None, 0), (2.35, 10.6, 5, {1: (.50, 0, .98)}, .2), (2.4, 15.6, -8, None, 0), (2.25, 4.3, 0, {0: (.5, 0, .98)}, .2), (-2.3, 17.0, 180, None, 0), (2.4, 19.4, 0, None, 0))): stand(some(20 + i), x, y, a, rc, ln)
pot = loft('pot', [(0, 0, 0, .07, .07), (0, 0, .07, .17, .17), (0, 0, .20, .15, .15), (0, 0, .25, .175, .175), (0, 0, .22, .11, .11)], iron, seg=12, n=1); cap_ = Folk('wine', dress='port', legs='grey', hat='cap', hatcol='black', skin='fair', seed=5); mate = Folk('navy', dress='port', legs='brown', hat='cap', hatcol='madder', skin='fair', seed=61, arms='fold'); mer = Folk('cream', dress='robe', hat='turban', hatcol='rust', skin=0, sash='ochre', shawl='ochre', girth=1.25, seed=77, arms=('hip', 'swing'))
dust = Bits(mat('dust', '#fff0c8', emit=1.3)); r0 = np.random.default_rng(5).random((120, 5)); fog_all(air); cam = camera((-2.4, 0, 1.2), (0, 20, 2), 26)
def c4a(t, u): cam_set(cam, V((-3.95 + .75 * u, 1.05 + .10 * u, 1.24 + .03 * u)) + hand(t, .004), V((-2.2 + .5 * u, 6.0, .98)), 30, -.03 + .03 * u, 1.35, 2.8)
def c4b(t, u): cam_set(cam, V((-.6 + .5 * u, 7.5 + 3.4 * u, 14.5 - 1.2 * u)), V((-.35 + .5 * u, 8.6 + 3.4 * u, 0)), 25, .42 - .16 * u)
def c4c(t, u): cam_set(cam, V((-.95 + .22 * u, 4.55, 1.38)) + hand(t, .010), V((1.02 - .10 * u, 8.0, 1.27)), 46, 0, 3.75, 2.4)
CUTS = {'s4a': (40, 0, c4a), 's4b': (44, 3, c4b), 's4c': (46, 7, c4c)}
key4 = area('key4', (3.4, 5.6, 3.6), (0, 0, -1), .8, 0, '#ffd9a0'); key4.rotation_euler = (V((.7, 7.9, 1.3)) - key4.location).to_track_quat('-Z', 'Y').to_euler(); BL = {}
def blocks(w):      # leave out, for the whole shot, anyone who would walk between the lens and the two men (so nobody pops in or out)
    if id(w) not in BL:
        hit = False
        for i in range(24): w.frame(7 + i * .14); x, y = w.f.g.location[:2]; hit |= y < 7.4 or (x > .1 and y < 9.2)
        BL[id(w)] = hit
    return BL[id(w)]
def update(t, f, cut, camf, u):
    for w in W_: w.frame(t)
    if cut == 's4c': [w.f.show(False) for w in W_ if blocks(w)]; [w.frame(t) for w in W_ if not blocks(w)]; ST[11][0].show(False)
    key4.data.energy = 420 if cut == 's4c' else 0
    for q, x, y, a, rc, ln in ST: q.frame(t, x, y, 0, a, reach=rc, lean=ln); q.look = .35 * math.sin(t * .6 + q.ph); q.nod = .10 if rc else 0
    s = t - 7 if cut == 's4c' else 0; off = ease((s - .5) / .6); no = ease((s - .9) / .3) * (1 - ease((s - 2.0) / .3)); tn = ease((s - 2.0) / .8)
    cap_.frame(t, 1.38, 7.75, 0, 2.95, reach={0: (.34 + .16 * off, .13, 1.06 + .08 * off), 1: (.34 + .16 * off, -.13, 1.06 + .08 * off)}, lean=.06 * off); cap_.nod = .04; pot.location = V((1.38, 7.75, 0)) + Matrix.Rotation(2.95, 3, 'Z') @ V((.47 + .16 * off, 0, .98 + .08 * off)); mate.frame(t, 1.95, 8.35, 0, 3.35); mate.look = .2
    mer.frame(t, .28, 8.02, 0, -.22 + 2.2 * tn, reach={1: tuple(V((.05, -.24, .90)).lerp(V((.42, -.14, 1.30)), no))}, lean=-.06 * no); mer.look = .28 * math.sin(s * 9.5) * no; mer.nod = -.08 * no
    camf(t, u); q = r0[:, :3] * np.array([9, 16, 4.2]) + np.array([-4.5, 2.5, .3]) + np.stack([np.sin(t * .5 + r0[:, 3] * 6), 0 * r0[:, 3], .5 * np.sin(t * .7 + r0[:, 4] * 6)], 1) * .3; dust.set(q if cut == 's4b' and False else q[:0], (.002 + .005 * r0[:, 4])[:0]); tick(t)
play(CUTS, update)
