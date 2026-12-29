# Shot 1: the storm off the Cape. Camera almost in the water; the lead ship climbs and crashes.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(); sd = (-.35, 1, .10); air = Air('#2b3a48', '#8fa39a', sd, 330, 5, .75)
sky(air, '#0b1119', '#1a2430', '#0c1219', '#6f8587', cover=.62, soft=.16, scale=.50, height=.16, lit_k=4)
sea = Sea(5, math.radians(200), 74, 7.4, shortest=1.3, chop=.80, spread=.42).build(water('#04141a', '#1f5a58', '#cfdcdc', .12, (-1, 4.5), .7, 1.4, .9)); k = Kit(.35, 14)
L = sun((.35, -1, -.32), 2.6, '#b9cfca', .15); L.data.specular_factor = .05; fill = sun((-.5, 1, -.45), .9, '#7fa0b4', .6); fill.data.specular_factor = .2; fl = sun((-.2, -1, -.25), 0, '#cfe0ff', .05)
A = ship(k, 'storm', light=260, seed=1); B = [ship(k, 'storm', light=200, seed=2 + i, rig=i == 0) for i in range(3)]
yaw = math.radians(-128); P0 = V((11, 56, 0)); far = [(-44, 112, -120), (52, 150, -125), (-4, 200, -122)]; fog_all(air); cam = camera((0, 0, 3), (0, 40, 4), 34)
spray = Bits(mat('spray', '#dfeaea', .9, emit=.25)); spray.m['nofog'] = 1
# lightning: a forked bolt far behind the fleet
bm = mat('bolt', '#eaf2ff', emit=30); bm['nofog'] = 1; R = random.Random(7); bolts = []
def bolt(x, y):
    g = group((x, y, 0)); p = V((0, 0, 170)); pts = [p.copy()]
    while p.z > 0:
        p = p + V((R.gauss(0, 5), 0, -R.uniform(5, 11))); pts.append(p.copy())
        if R.random() < .28: q = p.copy(); b = [q.copy()]; s = R.choice((-1, 1)); [(setattr(q, 'x', q.x + s * R.uniform(2, 7)), setattr(q, 'z', q.z - R.uniform(3, 8)), b.append(q.copy())) for _ in range(R.randint(3, 6))]; tube('b', b, .32, bm, g, 4, 1)
    tube('b', pts, .7, bm, g, 4, 1); bolts.append(g); return g
bolt(-115, 420); bolt(130, 440); FL = [(2.15, 0), (2.42, 0), (6.1, 1), (6.35, 1)]
rr = np.random.default_rng(3); N = 14000; q0 = rr.random((N, 7)); bursts = []
def pose(t): return sea.ride(P0.x + math.cos(yaw) * 2.6 * t, P0.y + math.sin(yaw) * 2.6 * t, yaw, t, 9, 3, -.1, 14, .85)
# where the bow slams down
prev = None
for i in range(-30, 150):
    t = i / 15; loc, e = pose(t); m = e.to_matrix(); bow = loc + m @ V((10.5, 0, 0)); h = bow.z - float(sea.at(bow.x, bow.y, t)[2])
    if prev is not None and h < 1.6 and prev >= 1.6 and (not bursts or t - bursts[-1][0] > .9): bursts.append((t, bow.copy()))
    prev = h
print('bursts', [round(b[0], 1) for b in bursts])

# the crew: two hauling a line, one braced at the rail, one struggling aft
rope = tube('haul', [(6.6, -.9, 5.9), (3.0, -.9, 2.62), (.2, -.9, 2.3)], .05, k.rope, A[0], 5, 1); Zd = 1.42
CR = [Folk('white', dress='tunic', legs='brown', hat='cap', hatcol='madder', skin='fair', sash='brown', seed=21, parent=A[0]), Folk('grey', dress='tunic', legs='navy', hat='bun', skin='fair', beard=1, seed=22, parent=A[0]), Folk('navy', dress='port', legs='brown', hat='cap', hatcol='black', skin='fair', seed=23, parent=A[0]), Folk('brown', dress='tunic', legs='grey', hat='cap', hatcol='grey', skin='fair', seed=24, parent=A[0])]
key = area('key', (0, 0, 0), (0, 0, -1), 14, 0, '#a8d0d8'); wl = point((0, 0, 0), 0, '#cfe8ff', 1.2)
def fwd(a, b=0, z=0): return V((math.cos(yaw) * a - math.sin(yaw) * b, math.sin(yaw) * a + math.cos(yaw) * b, z))
def c1a(t, u, S0): b = pose(6.0)[0]; c = V((b.x - 26 + 6 * u, b.y - 120, 0)); c.z = float(sea.at(c.x, c.y, t, minL=14)[2]) * .5 + 6.5; cam_set(cam, c + hand(t, .10), V((b.x + 7 - 3 * u, b.y, 17.5)), 50 + 7 * u, .03 * math.sin(t))
def c1b(t, u, S0): M = A[0].matrix_basis; sh = hand(t * 2.4, .045); cam_set(cam, M @ (V((-2.9 + .55 * u, -2.25, 2.72)) + sh), M @ V((6.4, .1 - .5 * u, 2.95)), 24, .13 * math.sin(t * 1.5) + .06)
def c1c(t, u, S0): b = pose(6.15)[0]; c = b + fwd(21 - 3 * u, -7.5); c.z = float(sea.at(c.x, c.y, t, minL=8)[2]) + 2.1; n = A[0].matrix_basis @ V((8.5, 0, 6.2 + 1.5 * (1 - u))); cam_set(cam, c + hand(t * 2, .06 + .22 * math.exp(-max(0, t - 6.25) * 2.5) * (t > 6.25)), n, 19, -.10 + .06 * u)
CUTS = {'s1a': (50, 1.25, c1a), 's1b': (42, 9.3, c1b), 's1c': (45, 4.75, c1c)}; FL = [(2.35, 0), (2.60, 0), (3.9, 1), (6.35, 1), (6.6, 1), (10.2, 0)]
def rogue(X, Y, Z, fo):      # one wave far bigger than the rest, rearing up behind the ship
    b = pose(6.0)[0]; T_ = sea.t; y0 = b.y + 58 - 6.0 * (T_ - 1.25); cr = 31 * np.exp(-((X - b.x - 20) / 85) ** 2) * (.92 + .08 * np.sin(X * .11)); d = Y - y0 + .0016 * (X - b.x - 20) ** 2; h = cr * np.where(d < 0, np.exp(-(d / 18) ** 2), np.exp(-(d / 30) ** 2)); n = np.sin(X * .6 + 3 * np.sin(X * .17)) * 1.3 + np.sin(X * 1.7 + np.sin(X * .4) * 2); wx = X + 2.5 * np.sin(d * .16 + X * .05) + 4 * np.sin(d * .05); st = np.abs(np.sin(wx * .42) * np.sin(wx * .173 + 1.3) + .35 * np.sin(wx * 1.13)); st = np.clip((.20 - np.abs(st - .30)) * 3.4, 0, .56) * np.clip(-d / 5, 0, 1) * np.clip(1.25 + d / 38, 0, 1) * (cr > 5); return Z * (1 - .35 * np.clip(h / 31, 0, 1)) + h, np.maximum(fo * (1 - np.clip(h / 14, 0, .7)), np.maximum(np.clip(1.25 - np.abs(d + .5 + n) / (3.2 + .16 * cr), 0, 1) * (cr > 5), st))
def update(t, f, cut, camf, u):
    loc, e = pose(t); g, S_, fg = A
    if cut == 's1a': up_ = 5.5 * ease(u * 1.1); loc = V((pose(6.0)[0].x, pose(6.0)[0].y, loc.z * .6 + up_)); e = Euler((e.x * .6 - .16 * ease(u), e.y * .7 - .05, e.z))
    if cut == 's1b': e = Euler((e.x * 1.25, e.y * 1.1, e.z))
    g.location = loc; g.rotation_euler = e; flap(fg, S_, t, 0, 1.6); hulls = [(loc.x, loc.y, yaw, 11, 3.7, 1.0)]
    for i, ((x, y, ya), (h, s_, ff)) in enumerate(zip(far, B)): ya = math.radians(ya); p, r = sea.ride(x + math.cos(ya) * 2 * t, y + math.sin(ya) * 2 * t, ya, t, 9, 3, 0, 14, 1.1); h.location = p; h.rotation_euler = r; flap(ff, s_, t, i * 2, 1.4); hulls.append((p.x, p.y, ya, 11, 3.7, .8)); [setattr(o, 'hide_render', (cut == 's1b' and i == 0) or (cut == 's1a' and i != 1)) for o in kids(h)]
    on = cut == 's1b'; [c.show(on) for c in CR]; rope.hide_render = not on
    if on:
        lt = -e.x * .8; pull = .5 + .5 * math.sin(t * 3.1); r = lambda x_: 2.3 + (x_ - .2) / 2.8 * .32
        for i, (c, x) in enumerate(((CR[0], 1.75), (CR[1], .45))): h = .16 * (pull if i == 0 else 1 - pull); X = x - .18 * pull; sd_ = 1 if i == 0 else -1; c.frame(t, X, -.9 - .34 * sd_, Zd, .10 * sd_, 0, 0, reach={i: (.34 + h * .5, .30 * sd_, r(x + .34) - Zd - .10), 1 - i: (.14 + h * .3, .28 * sd_, r(x + .14) - Zd - .14)}, lean=-.30 - .14 * pull, crouch=.17 + .05 * pull); c.g.rotation_euler = (lt, -e.y * .5, .10 * sd_); c.look = .15; c.nod = -.10
        CR[2].frame(t, 3.7, -2.35, Zd, -.75, 0, 0, reach={0: (.42, .16, 1.02), 1: (.42, -.22, 1.02)}, lean=.22 + .08 * math.sin(t * 2), crouch=.08); CR[2].g.rotation_euler = (lt, 0, -.75); CR[2].look = -.35
        d = .55 * (t - 9.3); CR[3].frame(t, -1.7 + d, .35 + .10 * math.sin(t * 2), Zd, .05, d, .55, lean=.30, crouch=.10); CR[3].g.rotation_euler = (lt * 1.3, 0, .05)
    camf(t, u, 0); c = cam.location; z = float(sea.at(c.x, c.y, t)[2]); cam.location.z = max(c.z, z + .7) if cut != 's1b' else c.z
    look = cam.matrix_basis.to_3x3() @ V((0, 0, -1)); sea.frame(t, cam.location, look, (.22, .52), hulls, rogue if cut == 's1a' else None); fog_set({'s1a': 620, 's1b': 330, 's1c': 420}[cut]); hit = [max(0, 1 - (t - a) / .16) for a, _ in FL if t >= a]; hz = max(hit, default=0); [setattr(o, 'hide_render', not any(b == i and 0 <= t - a < .14 for a, b in FL)) for i, h in enumerate(bolts) for o in kids(h)]
    b0 = pose(6)[0]; bolts[0].location = (b0.x - 42, 460, 0) if cut == 's1a' else (-115, 420, 0); fl.data.energy = 9 * hz; tick(t, 1 + 2.0 * hz); M = Matrix.LocRotScale(loc, e, None)
    key.location = loc + fwd(26, -22, 26) if cut != 's1a' else loc + V((60, -10, 50)); key.rotation_euler = (V(loc) + V((0, 0, 5)) - key.location).to_track_quat('-Z', 'Y').to_euler(); key.data.energy = {'s1a': 9000, 's1b': 5200, 's1c': 6500}[cut]; wl.location = M @ V((-2.6, 1.6, 4.4)); wl.data.color = lin('#ffa050'); wl.data.energy = 95 if on else 0; p = []; r = []
    for t0, at, k_ in [(b[0], b[1], 1) for b in bursts] + [(9.75, M @ V((8.6, -2.6, 5.2)), .8), (10.7, M @ V((5.5, -3.6, 3.4)), .7)]:
        w_ = t - t0
        if not 0 <= w_ < 2.4: continue
        q = q0; an = q[:, 0] * 6.283; sp = (2 + 7 * q[:, 1]) * k_; back = V((0, 0, 0)) if k_ == 1 else fwd(-7, 2); v = np.stack([np.cos(an) * sp + math.cos(yaw) * 3 - 6 * w_ * (k_ == 1) + back.x, np.sin(an) * sp + math.sin(yaw) * 3 + back.y, (3 + 11 * q[:, 2] ** 1.6) * k_], 1); dl = q[:, 3] * .35; w = np.maximum(w_ - dl, 0)[:, None]; x = np.array(at)[None] + v * w / (1 + .35 * w_) + np.array([0, 0, -4.9]) * w * w + (q[:, 4:7] - .5) * 1.8; ok = (w[:, 0] > 0) & (x[:, 2] > at.z - 3.5); ok &= np.linalg.norm(x - np.array(cam.location), axis=1) > 5; p.append(x[ok]); r.append(((.022 + .070 * q[:, 6] ** 4) if k_ == 1 else (.010 + .030 * q[:, 6] ** 3))[ok] * (1 - w_ / 2.6))
    spray.set(np.concatenate(p) if p else np.zeros((0, 3)), np.concatenate(r) if r else [])
play(CUTS, update)
