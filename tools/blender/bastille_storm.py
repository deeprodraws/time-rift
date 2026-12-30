# The breaking in, moving: the way the boss fights are made: few big things, each its own layer, seen from low down. Then tools/pixel/bastille_gate_px.py paints it.
#   CHUNK=1 blender -b -P bastille_storm.py -- OUT doors|mob|top|topland|topwall scale samples frame,frame   (land and fort come from bastille_gate.py)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bastille_kit')); from kit import *; from props import *; import people as pp
tau = math.tau; a = sys.argv[sys.argv.index('--') + 1:]; OUT, WHAT, K, SM = a[0], a[1].split(','), int(a[2]), int(a[3]); r = random.Random(4)
reset(480 * K, 270 * K, SM).render.use_persistent_data = True; camera((0, 0, .95), (0, 10, .95), 35, (0, 54 / 480))
world('#6c78a4', .85); sun((.80, .42, -.36), 4.0, '#ffc48c', .03); sun((-.5, .6, -.4), 1.1, '#7c8cc8', .2); area('fill', (-3, 1, 3.4), (1, 11, 1.6), 4, 260, '#ccd4e8'); area('rim', (-9, 20, 7), (2, 11, 2), 3, 1500, '#ffb478')
L = {n: group() for n in ('fort', 'doors', 'mob')}; FR = [int(q) for q in a[4].split(',')] if len(a) > 4 else []; _m = {}
def mat(name, col, *k, _new=mat, **o):      # one material per name and colour, however many frames are drawn
    if (name, col) not in _m: _m[name, col] = _new(name + col[1:], col, *k, **o)
    return _m[name, col]
pp.mat = pp.rd.mat = mat
class P0: wind = go = kick = hurt = 0; i = -1; on = 0
class PG(P0): go = .6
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
def leaf(s, yaw, gone, torn=0):
    h = group((.10, s * GW, 0), yaw, 1, D)
    for i in range(4):
      for lo, hi in gone.get(i, [(0, 9)]):
        y = -s * (.18 + i * .36); top = GS + math.sqrt(max(.02, GW ** 2 - (GW - .18 - i * .36) ** 2)) - .04; cut = hi < 9; hi = min(hi, top); box('oakp', (0, y, (lo + hi) / 2), (.16, .34, hi - lo), OAK[(i + (s > 0)) % 3], h, bevel=.02)
        if cut or lo: q = hi if lo == 0 else lo; u = 1 if lo == 0 else -1; mesh('oakt', [(-.08, y - .17, q), (-.08, y - .02, q + u * .42), (-.08, y + .05, q + u * .10), (-.08, y + .13, q + u * .30), (-.08, y + .17, q), (.08, y, q)], [(0, 1, 2, 3, 4), (0, 1, 5), (3, 4, 5)], OE, False, h)
    for z in (.62, 2.1): w = 1.42 if z > 2 or not torn else .8; box('band', (-.12, -s * w / 2, z), (.08, w, .24), IRN, h, bevel=.02); [box('stud', (-.18, -s * (.18 + k * .36), z), (.06, .12, .12), GOLD, h) for k in range(int(w / .36))]

from bpy_extras.object_utils import world_to_camera_view as w2c
import json
DOORS = [((1, 0, {}), (-1, 0, {})), ((1, 4, {3: [(0, .95), (1.25, 9)]}), (-1, -3, {})), ((1, 8, {3: [(0, .6), (1.75, 9)], 2: [(0, 1.0), (1.35, 9)]}), (-1, -7, {3: [(0, .7), (1.55, 9)]})),
         ((1, 26, {3: [(0, .5)], 2: [(0, .95)], 1: [(0, 2.5)]}, 1), (-1, -30, {3: [(0, .4)], 2: [(0, .8)], 1: [(2.7, 9)]}, 1)), ((1, 56, {3: [(0, .5)], 2: [(0, .95)], 1: [(0, 2.5)]}, 1), (-1, -58, {3: [(0, .4)], 2: [(0, .8)], 1: [(2.7, 9)]}, 1)), ((1, 78, {3: [(0, .5)], 2: [(0, .95)], 1: [(0, 2.5)]}, 1), (-1, -80, {3: [(0, .4)], 2: [(0, .8)], 1: [(2.7, 9)]}, 1))]
def wipe(e):
    for o in kids(e): d = o.data; bpy.data.objects.remove(o); d and d.users == 0 and bpy.data.meshes.remove(d)
def doors(k):
    global D
    wipe(L['doors']); D = group((3.25, 14.2, 0), GY); D.parent = L['doors']; [leaf(*q) for q in DOORS[k]]
# ---------- the ram and the people
BK = mat('bark', '#8c5c3c', .9); CUT = mat('cut', '#e0a868', .9); IR2 = mat('ir2', '#8c98b8', .7); RP = mat('rope', '#e8cc90', .95); DIR = V((C_, S_, 0)); SD = V((S_, -C_, 0)); GN = V((math.cos(math.radians(GY)), math.sin(math.radians(GY)), 0)); GS_ = V((GN.y, -GN.x, 0))
def ram(d, lift=0):
    R = group(tuple(TIP + DIR * (d - .55) + V((0, 0, 1.10 + lift))), RY); R.parent = L['mob']
    loft('log', [(-5.4, 0, 0, .30, .30), (-3, 0, .02, .33, .33), (-.3, 0, 0, .30, .30)], BK, seg=9, n=2, parent=R, smooth=False); loft('cute', [(-5.44, 0, 0, .27, .27), (-5.40, 0, 0, .27, .27)], CUT, seg=9, n=1, parent=R, smooth=False)
    loft('iron', [(-.5, 0, 0, .37, .37), (.10, 0, 0, .39, .39), (.42, 0, 0, .30, .30), (.62, 0, 0, .12, .12)], IR2, seg=10, n=1, parent=R, smooth=False); loft('ringg', [(-.55, 0, 0, .41, .41), (-.42, 0, 0, .41, .41)], GOLD, seg=12, n=1, parent=R, smooth=False)
    for x in (-4.4, -3.0, -1.6): [loft('ropeb', [(x + k * .11, 0, 0, .37, .37), (x + k * .11 + .09, 0, 0, .37, .37)], RP, seg=10, n=1, parent=R, smooth=False) for k in range(3)]
LK = [dict(coat='#3c64a0', coat2='#c8343c', head='cap', legs='#d8c8a8'), dict(coat='#c88c3c', coat2='#3c3450', head='tricorn', legs='#5c5c7c', hair='#7c4828'), dict(coat='#4c8c64', coat2='#c8343c', head='cap', legs='#8c6c54'), dict(coat='#a83c44', coat2='#544058', head='tricorn', legs='#dcccb0', beard=1), dict(coat='#d8c8a8', coat2='#c8343c', head='cap', legs='#4c5478', beard=1, hair='#8c5430'), dict(coat='#7c5490', coat2='#c89c4c', head='wrap', legs='#6c5c50')]
FEET = []
def one(i, p, yaw, arm, **k):
    m = pp.man(dict(LK[i], arm=arm, seed=i, trim='#f0d080', skin=('#d89c70', '#c08058', '#e0a87c')[i % 3], hem=.62, **k), 0, P0); m.location = (p[0], p[1], (p[2] if len(p) > 2 else 0) - m.get('dz', 0)); m.rotation_euler = (0, 0, math.radians(yaw)); m.parent = L['mob']; FEET.append((p[0], p[1], .34)); return m
CREW = [(3, -1.3, -.55), (4, -2.7, -.55), (1, -4.1, -.55), (0, -1.9, .52), (2, -3.3, .52), (3, -4.7, .52)]
def crew(d, lean, gait=None, step=.5):
    for j, (i, u, s) in enumerate(CREW):
        p = TIP + DIR * (d - .55 + u) + SD * s; g = dict(stride=.26) if gait is None else dict(gait=gait + j * 1.9, step=step); one(i, p, 216 if s < 0 else 200, 'haul', lean=lean, **g)
CROWD = [(5, -3.3, 12.4, 165, 'torch'), (1, -2.4, 13.6, 170, 'pike'), (0, -1.4, 14.6, 160, 'fist'), (4, -4.5, 13.4, 168, 'pike'), (2, -.5, 15.6, 172, 'torch'), (3, -3.5, 15.0, 165, 'pike'), (1, -5.6, 15.4, 160, 'torch'), (0, -2.4, 16.4, 165, 'pike'), (5, -6.6, 14.6, 165, 'fist'), (2, -4.8, 17.0, 165, 'pike'), (4, -.9, 17.4, 168, 'pike')]
MORE = [(3, -8.4, 12.2, 'pike'), (0, -9.3, 13.6, 'torch'), (4, -10.0, 11.8, 'fist'), (5, -10.6, 13.0, 'pike'), (2, -11.4, 12.2, 'torch'), (1, -12.4, 13.8, 'pike'), (3, -12.6, 11.8, 'fist'), (0, -13.6, 12.9, 'pike'), (4, -14.4, 12.0, 'torch')]
LATE = [8, 9, 11, 10, 13, 12, 14, 16, 15, 19, 18]
def run(p0, side, late, t, v=.40):      # where somebody is t pictures after the doors burst: over to the gate, then in under the arch
    pts = [V((p0[0], p0[1], 0)), TIP - GN * 1.5 + GS_ * side, TIP + GN * 4.6 + GS_ * side * .8]; d = max(0, t - late) * v; q = d
    for A_, B_ in zip(pts, pts[1:]):
        n = (B_ - A_).length
        if q <= n: return A_.lerp(B_, q / n), math.degrees(math.atan2(*(B_ - A_).yx)) + 180, d
        q -= n
    return None, 0, d
# planks and splinters: thrown out of the arch at the burst, then lying on the stones
rb = random.Random(9); PL = []
for i in range(34):
    big = i < 9; t = rb.uniform(-.2, 3.3); q = rb.uniform(2.6, 4.6) if big else rb.uniform(2, 6); PL.append((big, TIP + V((math.cos(t) * .5, -.2, 1.5 + math.sin(t) * .6)), V((math.cos(t) * q - 1.2, -rb.uniform(1.0, 2.6), .8 + math.sin(t) * q)), [rb.uniform(-3, 3) for _ in range(3)], [rb.uniform(-5, 5) for _ in range(3)], rb.uniform(.9, 1.5), i))
def bits(t):
    for big, p, v, r0, r1, l, i in PL:
        c = p + v * t + V((0, 0, -4.2 * t * t)); down = c.z < .09
        if down: tt = (v.z + math.sqrt(v.z ** 2 + 4 * 4.2 * (p.z - .09))) / 8.4; c = p + v * tt; c.z = .09; ang = (0, 1.57 if big else 0, r0[2] + r1[2] * tt)
        else: ang = tuple(x + y * t for x, y in zip(r0, r1))
        g = group(tuple(c), 0, 1, L['mob']); g.rotation_euler = ang
        if big:
            w = .30; g.rotation_euler = ang if not down else (0, 0, ang[2]); box('oakp', (0, 0, 0), (w, l, .13) if down else (.13, w, l), OAK[i % 3], g, bevel=.02)
            if not down: [mesh('oakt', [(-.07, -w / 2, s * l / 2), (-.07, -w * .2, s * (l / 2 + .28)), (-.07, w * .1, s * (l / 2 + .04)), (-.07, w * .34, s * (l / 2 + .2)), (-.07, w / 2, s * l / 2), (.07, 0, s * l / 2)], [(0, 1, 2, 3, 4), (0, 1, 5), (3, 4, 5)], OE, False, g) for s in (1, -1)]
        else: shard(V((0, 0, 0)), V((l * .16, 0, .05)), .045, OE if i % 2 else OAK[2], g, i, 'spl')
def chips(t):      # a few splinters at every blow
    for i in range(12): q = random.Random(i); an = q.uniform(0, 3.14); p = TIP + V((math.cos(an) * (.3 + t * 5) - .3, -.4 - t * 2, 1.2 + math.sin(an) * (.3 + t * 5) - 5 * t * t)); shard(p, p + V((math.cos(an), 0, math.sin(an))) * q.uniform(.12, .26), .05, OE if i % 2 else OAK[2], L['mob'], i, 'spl')
def still(t):      # the crowd waiting, shaking what they carry
    for j, (i, x, y, yaw, arm) in enumerate(CROWD): u = math.sin(tau * t / 6 + j * 2.1); one(i, (x, y), yaw, arm, up=u, fk=math.sin(tau * t / 3 + j), lean=.03 * u)
BLOW = [(-1.35, .02, 1.2), (-1.75, -.04, 2.4), (0, .26, 0), (-.35, .16, 5.6), (-.75, .08, 4.4), (-.95, .06, 3.4)]
def mob(f):      # 0-5 waiting, 6-11 one blow of the ram (it lands on 8), 12-53 the burst and everybody running in
    if f < 6: ram(-1 + .03 * math.sin(tau * f / 6), .02 * math.sin(tau * f / 6)); crew(-1 + .03 * math.sin(tau * f / 6), .06 + .02 * math.sin(tau * f / 6)); still(f)
    elif f < 12: d, ln, g = BLOW[f - 6]; ram(d); crew(d, ln, g, .55); still(f); f in (8, 9, 10) and chips((f - 8) * .1 + .02)
    else:
        t = f - 12; d = max(0, t - 3) * .36
        if d < 9: ram(d, .03 * math.sin(d * 5)); crew(d, .2, d * 3.6, .6) if d < 8 else None
        bits(.04 + t * .085)
        for j, (i, x, y, yaw, arm) in enumerate(CROWD + [(i, x, y, 180, arm) for i, x, y, arm in MORE]):
            late = LATE[j] if j < len(LATE) else 7; p, yw, d = run((x, y), (.5, -.55, 0, .7, -.3)[j % 5], late, t)
            if p is None: continue
            u = math.sin(tau * t / 6 + j * 2.1)
            if d <= 0: one(i, p, yaw, arm, up=1 - abs(u) * .5, fk=u); continue
            one(i, p, yw - 10, arm, gait=d * 3.0 + j * 1.7, step=.72, lean=.16, up=u * .5, fk=u)
def feet(path):
    s = bpy.context.scene; c = s.camera; o = []
    for x, y, q in FEET: a_, b_, h_ = (w2c(s, c, V(z)) for z in ((x, y, 0), (x + q, y, 0), (x, y + q, 0))); o.append([a_.x * 480, 270 - a_.y * 270, abs(b_.x - a_.x) * 480, abs(h_.y - a_.y) * 270])
    json.dump(o, open(path, 'w')); FEET.clear()

if WHAT[0] in ('doors', 'mob'):
    for o in kids(L['fort']): o.is_holdout = True
    glow = point((4.3, 15.4, 1.9), 240, '#ffb050', .3); point((1.0, 11.0, 2.6), 24, '#ffc070', .3)
    for f in FR:
        if WHAT[0] == 'doors': doors(f); shoot(f'{OUT}/doors_{f}.png'); continue
        if f < 12:
            for o in kids(L['fort']): o.hide_render = True
        else:
            for o in kids(L['fort']): o.hide_render = False
            doors(min(5, 3 + (f - 12) // 2)); [setattr(o, 'is_holdout', True) for o in kids(L['doors'])]
        glow.data.energy = 240 if f >= 12 else 0; wipe(L['mob']); mob(f); FEET.extend((*(TIP + DIR * q), 0) for q in ()); bpy.context.view_layer.update(); feet(f'{OUT}/mob_{f}_feet.json'); shoot(f'{OUT}/mob_{f}.png'); print('mob', f, len(bpy.data.objects), flush=True)

# ---------- the end: up on the tower, with all of Paris below
if WHAT[0].startswith('top'):
    for n in L: wipe(L[n])
    e = L['fort']; T0 = V((0, 11, 0)); Q = 3.6; rr = random.Random(3); PAV = mat('pvt', '#907468', .95)
    if WHAT[0] == 'topland':
        WL = [mat('hw', c, 1) for c in ('#b07c68', '#a06c64', '#c08c70')]; RF = [mat('hr', c, 1) for c in ('#5c4864', '#6c5068')]; DK = mat('hd', '#58405c', 1); LT = mat('hl', '#ffd078', 1, emit=1); H_ = group((0, 0, -12)); H_.parent = e
        for y, z0, z1 in ((64, 1.5, 4), (46, .6, 3), (32, -.6, 1.4), (22, -1.8, 0)):
            x = -y * .62
            while x < y * .62: w = rr.uniform(.09, .13) * y; gable(x + w / 2, y + rr.uniform(-1, 1), rr.uniform(-8, 8), w, 4, 12 - w * .8 + rr.uniform(z0, z1), rr.choice(WL), rr.choice(RF), DK, LT, H_, rr.randrange(99)); x += w
        for x in (21, 26.5): box('blk', (x, 72, 4), (4, 4, 14), WL[1], e); box('mer', (x, 72, 11.2), (4.6, 4.6, .7), RF[0], e); [box('slot', (x + q, 69.9, 8), (.8, .2, 3), DK, e) for q in (-.9, .9)]      # two far church towers
        shoot(f'{OUT}/topland_0.png')
    def wall():
        for k in range(4):
            for i in range(26): t = tau * (i + .5 * (k % 2)) / 26; box('blk', (math.cos(t) * Q * .95, 11 + math.sin(t) * Q * .95, .02 - k * .42), (.5, tau * Q / 26, .41), ST[rr.choice((0, 0, 1, 2))], e, (0, 0, t), .03) if math.sin(t) < .4 else None
        for i in range(48): t = tau * i / 48; box('ring', (math.cos(t) * Q, 11 + math.sin(t) * Q, .30), (.66, tau * Q / 46, .18), TR, e, (0, 0, t))
        for i in range(18): t = tau * (i + .5) / 18 + math.pi / 18; box('mer', (math.cos(t) * Q, 11 + math.sin(t) * Q, .66), (.5, .78, .56), ST[2], e, (0, 0, t), .05) if math.sin(t) < .75 else None
    wall()
    if WHAT[0] == 'topwall': shoot(f'{OUT}/topwall_0.png')
    if WHAT[0] == 'topmob':
        for o in kids(e): o.is_holdout = True
        RD, BL, POLE = mat('bred', '#c03440', .9), mat('bblue', '#34549c', .9), mat('pole', '#8c5c3c', .8); point((0, 8.6, 1.6), 30, '#ffc070', .4)
        for f in FR:
            wipe(L['mob']); m = L['mob']
            for j, (i, x, y, yaw, arm) in enumerate(((0, -2.55, 10.2, 62, 'fist'), (1, -1.75, 9.4, 75, 'pike'), (5, -1.0, 10.3, 80, 'torch'), (3, 1.0, 9.6, 100, 'fist'), (2, 2.5, 9.9, 112, 'torch'), (4, 1.75, 10.5, 104, 'pike'), (3, -2.1, 11.6, 70, 'pike'), (4, -.35, 11.5, 86, 'fist'), (1, .55, 11.2, 95, 'pike'), (0, 2.6, 11.8, 110, 'fist'), (2, -1.35, 12.2, 80, 'fist'))):
                u = math.sin(tau * f / 12 * (1 if j % 3 else 2) + j * 2.3); one(i, (x, y, .02 + .07 * max(0, u)), yaw, arm, up=u, fk=math.sin(tau * f / 4 + j))
            tube('pole', [V((1.35, 10.9, 0)), V((1.35, 10.9, 4.55))], .05, POLE, m, 6, 1); loft('knob', [(1.35, 10.9, 4.55, .09, .09), (1.35, 10.9, 4.72, .09, .09)], GOLD, seg=8, n=1, parent=m, smooth=False)
            wv = lambda u, z: (1.35 - 2.5 * u, 10.9 - .5 * u + .30 * u * math.sin(tau * (u * 1.2 - f / 12)), z - .35 * u * u + .12 * u * math.sin(tau * (u - f / 12)))
            cloth('flagA', lambda u, v: wv(u, 4.45 - .75 * v), 16, 3, BL, m, .03); cloth('flagB', lambda u, v: wv(u, 3.70 - .75 * v), 16, 3, RD, m, .03)
            bpy.context.view_layer.update(); FEET.clear(); shoot(f'{OUT}/topmob_{f}.png'); print('mob', f, flush=True)
