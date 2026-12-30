# The breaking in, the way the boss fights are made: few big things, each its own layer, seen from low down. Then tools/pixel/bastille_gate_px.py paints it.
#   CHUNK=1 blender -b -P bastille_gate.py -- OUT layer,layer|all scale samples
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bastille_kit')); from kit import *; from props import *; import people as pp
tau = math.tau; a = sys.argv[sys.argv.index('--') + 1:]; OUT, WHAT, K, SM = a[0], a[1].split(','), int(a[2]), int(a[3]); r = random.Random(4)
reset(480 * K, 270 * K, SM).render.use_persistent_data = True; camera((0, 0, .95), (0, 10, .95), 35, (0, 54 / 480))
world('#6c78a4', .85); sun((.80, .42, -.36), 4.0, '#ffc48c', .03); sun((-.5, .6, -.4), 1.1, '#7c8cc8', .2); area('fill', (-3, 1, 3.4), (1, 11, 1.6), 4, 260, '#ccd4e8'); area('rim', (-9, 20, 7), (2, 11, 2), 3, 1500, '#ffb478')
L = {n: group() for n in ('land', 'fort', 'doors', 'bits', 'back', 'ram', 'crew')}
class P0: wind = go = kick = hurt = 0; i = -1; on = 0
class PG(P0): go = .6
# ---------- land: the square and the old houses, painted soft later
e = L['land']; pav = [mat('pv%d' % i, c, .95) for i, c in enumerate(('#a08478', '#907468', '#b09080', '#846a64'))]
for j in range(24):
    y0 = 3.5 + .8 * j * (1 + j * .03); d_ = .8 * (1 + j * .06)
    for i in range(26): box('pv', (-17 + i * 1.4 + .7 * (j % 2), y0 + d_ / 2, -.05 + r.uniform(-.01, .01)), (1.36, d_ - .04, .1), pav[r.randrange(4)], e)
box('gr', (0, 60, -.14), (200, 120, .1), pav[3], e)
WL = [mat('hw%d' % i, c, 1) for i, c in enumerate(('#b07c68', '#a06c64', '#c08c70'))]; RF = [mat('hr%d' % i, c, 1) for i, c in enumerate(('#5c4864', '#6c5068'))]; DK = mat('hd', '#58405c', 1); LT = mat('hl', '#ffd078', 1, emit=1)
for y, z0, z1 in ((46, 8.4, 11), (36, 6.0, 8.2)):
    x = -26
    while x < 12: w = r.uniform(3.6, 5.2); gable(x + w / 2, y + r.uniform(-1, 1), r.uniform(-6, 6), w, 4, r.uniform(z0, z1), r.choice(WL), r.choice(RF), DK, LT, e, r.randrange(99)); x += w * .98
GY, RY = 44, 36; C_, S_ = math.cos(math.radians(RY)), math.sin(math.radians(RY)); TIP = V((3.25, 14.2, 0)) + V((-math.cos(math.radians(GY)), -math.sin(math.radians(GY)), 0)) * .25      # where the ram strikes
# ---------- the gatehouse: two fat round towers of big blocks, and a deep arch
G = group((3.25, 14.2, 0), GY); f = L['fort']; G.parent = f; ST = [mat('st%d' % i, c, .95) for i, c in enumerate(('#646484', '#565678', '#74718e'))]; TR = mat('trim', '#8c849c', .9); IN = mat('inner', '#3c3048', 1); GOLD = mat('gold', '#e8b048', .4, .3)
def round_tower(x, y, q, h, seed):
    rr = random.Random(seed); n = 13; bh = .62
    for k in range(int(h / bh)):
        q1 = q + max(0, .34 - k * .12)
        for i in range(n): t = tau * (i + .5 * (k % 2)) / n; box('blk', (x + math.cos(t) * q1 * .86, y + math.sin(t) * q1 * .86, (k + .5) * bh), (q1 * .32, tau * q1 / n * 1.02, bh * .985), ST[rr.choice((0, 0, 0, 1, 1, 2))], G, (0, 0, t), .03)
    z = int(h / bh) * bh; loft('ring', [(x, y, z - .1, q * 1.05, q * 1.05), (x, y, z + .15, q * 1.22, q * 1.22), (x, y, z + .45, q * 1.22, q * 1.22)], TR, seg=24, n=1, side=(0, 1, 0), parent=G, smooth=False)
    for i in range(10): t = tau * i / 10; box('mer', (x + math.cos(t) * q * 1.08, y + math.sin(t) * q * 1.08, z + .80), (.36, .55, .75), ST[2], G, (0, 0, t), .04)
    for zz, t in ((h * .36, 3.5), (h * .68, 3.9)): box('slit', (x + math.cos(t) * q * 1.02, y + math.sin(t) * q * 1.02, zz), (.16, .26, .92), TR, G, (0, 0, t)); box('slot', (x + math.cos(t) * q * 1.08, y + math.sin(t) * q * 1.08, zz), (.14, .12, .72), IN, G, (0, 0, t))
round_tower(.35, 3.15, 1.45, 6.0, 1); round_tower(.35, -3.15, 1.45, 6.0, 2)
GW, GS = 1.45, 2.35
for k in range(9):      # the wall between, with the arch left open
    for i in range(5):
        y = -1.8 + i * .9 + .45 * (k % 2); z = .31 + k * .62
        if z > GS and math.hypot(y, z - GS) < GW + .5 or z <= GS: continue
        box('blk', (.35, y, z), (.8, .88, .61), ST[r.choice((0, 1, 2))], G, bevel=.03)
for i in range(9): t = math.pi * (i + .5) / 9; box('vou', (-.12, math.cos(t) * (GW + .27), GS + math.sin(t) * (GW + .27)), (.62, .58, .60), TR if i != 4 else ST[2], G, (t - math.pi / 2, 0, 0), .04)
for s in (-1, 1): [box('jamb', (-.12, s * (GW + .27), .30 + k * .59), (.62, .54, .57), TR, G, bevel=.04) for k in range(4)]
box('in', (3.2, 0, 2.2), (.2, 5, 5), mat('innerg', '#f09040', 1, emit=.8), G); [box('in', (1.8, s * 1.6, 2), (2.8, .2, 4.4), IN, G) for s in (-1, 1)]; box('mer', (.35, 0, 5.95), (.8, 4, .5), TR, G); [box('mer', (.3, y, 6.45), (.6, .55, .6), ST[2], G) for y in (-1.2, 0, 1.2)]
# ---------- the doors: red oak and iron, one leaf torn half away
D = group((3.25, 14.2, 0), GY); D.parent = L['doors']; OAK = [mat('oak%d' % i, c, .8) for i, c in enumerate(('#84492e', '#6e3a28', '#965a38'))]; OE = mat('oake', '#d8a468', .9); IRN = mat('irn', '#4c5474', .5, .3)
def leaf(s, yaw, gone):
    h = group((.10, s * GW, 0), yaw, 1, D)
    for i in range(4):
        y = -s * (.18 + i * .36); top = GS + math.sqrt(max(.02, GW ** 2 - (GW - .18 - i * .36) ** 2)) - .04; lo, hi = gone.get(i, (0, top)); box('oakp', (0, y, (lo + hi) / 2), (.16, .34, hi - lo), OAK[(i + (s > 0)) % 3], h, bevel=.02)
        if i in gone: q = hi if lo == 0 else lo; u = 1 if lo == 0 else -1; mesh('oakt', [(-.08, y - .17, q), (-.08, y - .02, q + u * .42), (-.08, y + .05, q + u * .10), (-.08, y + .13, q + u * .30), (-.08, y + .17, q), (.08, y, q)], [(0, 1, 2, 3, 4), (0, 1, 5), (3, 4, 5)], OE, False, h)
    for z in (.62, 2.1): w = 1.42 if z > 2 or not gone else .8; box('band', (-.12, -s * w / 2, z), (.08, w, .24), IRN, h, bevel=.02); [box('stud', (-.18, -s * (.18 + k * .36), z), (.06, .12, .12), GOLD, h) for k in range(int(w / .36))]
leaf(1, 24, {3: (0, .5), 2: (0, .95), 1: (0, 2.5)}); leaf(-1, -30, {3: (0, .4), 2: (0, .8), 1: (2.7, 3.4)})
# ---------- planks and splinters flying out at us
B = L['bits']
for i, (x, y, z, w, l, rot) in enumerate(((.75, 11.4, 3.15, .34, 1.4, (.5, .9, .4)), (2.3, 10.6, 3.75, .32, 1.1, (1.2, -.5, .9)), (.15, 11.8, 2.2, .30, .9, (-.4, 1.3, .2)), (4.0, 10.4, 2.5, .34, 1.2, (.3, -.9, -.5)), (3.9, 10.8, .75, .28, .8, (1.0, .6, 1.2)))):
    g = group((x, y, z), 0, 1, B); g.rotation_euler = rot; box('oakp', (0, 0, 0), (.13, w, l), OAK[i % 3], g, bevel=.02); [mesh('oakt', [(-.07, -w / 2, s * l / 2), (-.07, -w * .2, s * (l / 2 + .28)), (-.07, w * .1, s * (l / 2 + .04)), (-.07, w * .34, s * (l / 2 + .2)), (-.07, w / 2, s * l / 2), (.07, 0, s * l / 2)], [(0, 1, 2, 3, 4), (0, 1, 5), (3, 4, 5)], OE, False, g) for s in (1, -1)]
for i in range(26): t = r.uniform(-.4, 3.0); q = r.uniform(1.3, 2.9); c = V((2.3 + math.cos(t) * q, 11.6 - r.random() * 1.4, 1.5 + math.sin(t) * q)); d = V((math.cos(t), -.3, math.sin(t))) * r.uniform(.12, .30); shard(c, c + d, .05, OE if i % 2 else OAK[2], B, i, 'spl')
# ---------- the ram: a whole tree on ropes, with an iron ram's head
R = group((TIP.x - .55 * C_, TIP.y - .55 * S_, 1.10), RY); R.parent = L['ram']; BK = mat('bark', '#8c5c3c', .9); CUT = mat('cut', '#e0a868', .9); IR2 = mat('ir2', '#8c98b8', .7); RP = mat('rope', '#e8cc90', .95)
loft('log', [(-5.4, 0, 0, .30, .30), (-3, 0, .02, .33, .33), (-.3, 0, 0, .30, .30)], BK, seg=9, n=2, parent=R, smooth=False); loft('cute', [(-5.44, 0, 0, .27, .27), (-5.40, 0, 0, .27, .27)], CUT, seg=9, n=1, parent=R, smooth=False)
loft('iron', [(-.5, 0, 0, .37, .37), (.10, 0, 0, .39, .39), (.42, 0, 0, .30, .30), (.62, 0, 0, .12, .12)], IR2, seg=10, n=1, parent=R, smooth=False); [loft('ringg', [(x, 0, 0, .41, .41), (x + .13, 0, 0, .41, .41)], GOLD, seg=12, n=1, parent=R, smooth=False) for x in (-.55,)]
for x in (-4.4, -3.0, -1.6): [loft('ropeb', [(x + k * .11, 0, 0, .37, .37), (x + k * .11 + .09, 0, 0, .37, .37)], RP, seg=10, n=1, parent=R, smooth=False) for k in range(3)]
# ---------- the people of Paris
LK = [dict(coat='#3c64a0', coat2='#c8343c', head='cap', legs='#d8c8a8'), dict(coat='#c88c3c', coat2='#3c3450', head='tricorn', legs='#5c5c7c', hair='#7c4828'), dict(coat='#4c8c64', coat2='#c8343c', head='cap', legs='#8c6c54'), dict(coat='#a83c44', coat2='#544058', head='tricorn', legs='#dcccb0', beard=1), dict(coat='#d8c8a8', coat2='#c8343c', head='cap', legs='#4c5478', beard=1, hair='#8c5430'), dict(coat='#7c5490', coat2='#c89c4c', head='wrap', legs='#6c5c50')]
def one(layer, i, x, y, yaw, arm, sc=1.0, **k): m = pp.man(dict(LK[i], id=f'{layer}{i}{arm}', arm=arm, seed=i, trim='#f0d080', skin=('#d89c70', '#c08058', '#e0a87c')[i % 3], hem=.62, **k), i * 1.3, P0); m.location = (x, y, 0); m.rotation_euler = (0, 0, math.radians(yaw)); m.scale = (sc,) * 3; m.parent = L[layer]; return m
ax = V((C_, S_, 0)); sd = V((ax.y, -ax.x, 0)); at = lambda u, s: V((TIP.x - .55 * C_, TIP.y - .55 * S_, 0)) + ax * u + sd * s
for i, (u, s) in enumerate(((-1.3, -.55), (-2.7, -.55), (-4.1, -.55))): p = at(u, s); one('back', (3, 4, 1)[i], p.x, p.y, 216, 'haul', stride=.26, lean=.16)
for i, (u, s) in enumerate(((-1.9, .52), (-3.3, .52), (-4.7, .52))): p = at(u, s); one('crew', (0, 2, 3)[i], p.x, p.y, 200, 'haul', stride=.26, lean=.16)
for i, x, y, yaw, arm in ((5, -3.3, 12.4, 165, 'torch'), (1, -2.4, 13.6, 170, 'pike'), (0, -1.4, 14.6, 160, 'fist'), (4, -4.5, 13.4, 168, 'pike'), (2, -.5, 15.6, 172, 'torch'), (3, -3.5, 15.0, 165, 'pike'), (1, -5.6, 15.4, 160, 'torch'), (0, -2.4, 16.4, 165, 'pike'), (5, -6.6, 14.6, 165, 'fist'), (2, -4.8, 17.0, 165, 'pike'), (4, -.9, 17.4, 168, 'pike')): one('back', i, x, y, yaw, arm)
one('crew', 4, -3.75, 9.3, 158, 'fist', 1.0)
point((4.3, 15.4, 1.9), 240, '#ffb050', .3); point((1.0, 11.0, 2.6), 24, '#ffc070', .3)
bpy.context.view_layer.update(); print('objects', len(bpy.data.objects), flush=True)
for n in (L if WHAT == ['all'] else WHAT):      # the others still throw their shadows
    for m, g in L.items():
        for o in kids(g): o.visible_camera = m == n
    shoot(f'{OUT}/{n}_0.png')
