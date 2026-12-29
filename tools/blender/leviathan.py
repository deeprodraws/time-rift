# The Iron Leviathan, chapter 18. blender -b -P tools/blender/leviathan.py -- OUT part frames scale samples
# parts: land | hulk | fort | gun | boats
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp
N = 8

def hulk(f, e, A):
    # the warship, with a great furnace mouth open in her side: the glowing heart
    w = tau * f / N; on = max(A.go, A.wind * .6); steamer(e, f, N, A); hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); br = mat('brassr', '#e8b450', .4, .4); dk = mat('st_dk', '#28283c')
    c = V((-1.55, -.88, .66)); C = lambda a, q, y=0: c + V((q * math.cos(a), y, q * math.sin(a)))
    for q0, q1, y, m in ((.32, .46, -.05, br), (.001, .33, -.03, hot), (.001, .18, -.06, hot2)): vs = [C(i * tau / 12, q0, y) for i in range(12)] + [C(i * tau / 12, q1, y) for i in range(12)]; mesh('disc', vs, [(i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i) for i in range(12)], m, False, e)
    [box('bar', (c.x + q, c.y - .08, c.z), (.05, .04, 2 * math.sqrt(.31 ** 2 - q * q)), dk, e) for q in (-.16, 0, .16)]

def gun(f, e, A):
    # a machine gun on its wheeled carriage behind sandbags, two soldiers in sun helmets
    w = tau * f / N; sack = [mat('sk%d' % i, c, 1) for i, c in enumerate(('#d0b080', '#b89468', '#dcc090'))]; wood = mat('wh', '#8c5c38', .9); wood2 = mat('wh2', '#5c3c2c', .95); br = mat('gbr', '#e0a848', .4, .3); st = mat('gst', '#44506c', .4, .4); fire = mat('fire', '#ffe080', .4, emit=3 * A.go); r = random.Random(4); j = .04 * A.kick
    for row in range(2):
        for i in range(5 - row): x = -1.35 + (i + row * .5) * .46; loft('bag', [(x - .24, -.62, .12 + row * .19, .05, .07), (x - .15, -.62, .12 + row * .19, .10, .15), (x + .15, -.62, .12 + row * .19, .10, .15), (x + .24, -.62, .12 + row * .19, .05, .07)], sack[(i + row) % 3], seg=8, n=1, side=(0, 1, 0), parent=e, smooth=False)
    for y in (-.32, .30):
        c = V((.10, y, .46)); tube('rim', [c + V((.44 * math.cos(a), 0, .44 * math.sin(a))) for a in [i * tau / 14 for i in range(15)]], .045, wood2, e, 5, 1); [tube('spoke', [c, c + V((.42 * math.cos(a), 0, .42 * math.sin(a)))], .028, wood, e, 5, 1) for a in [i * tau / 8 for i in range(8)]]; loft('hub', [(c.x, y - .06, .46, .08, .08), (c.x, y + .06, .46, .08, .08)], br, seg=8, n=1, side=(1, 0, 0), parent=e)
    tube('trail', [V((.10, 0, .55)), V((1.15, 0, .08))], .07, wood, e, 6, 1); b = V((.06 + j, -.02, .86)); d = V((-1, -.06, .06 + .06 * A.wind)).normalized(); tube('jack', [b - d * .1, b + d * .62], .125, st, e, 8, 1); tube('muz', [b + d * .60, b + d * .82], .05, st, e, 6, 1); box('brch', tuple(b - d * .28), (.42, .22, .26), st, e, bevel=.02); tube('belt', [b + V((-.15, -.12, .0)), b + V((-.10, -.24, -.18)), b + V((.0, -.26, -.40))], .045, br, e, 5, 2); box('ammo', (.02, -.28, .34), (.34, .22, .24), wood2, e)
    if A.go > .3: loft('fl', [tuple(b + d * .82) + (.05, .05), tuple(b + d * .98) + (.14 + .05 * (A.i % 2), .14), tuple(b + d * 1.35) + (.01, .01)], fire, seg=6, n=1, parent=e)
    base = dict(coat='#c84c40', coat2='#d8c8a0', trim='#f4e8c8', head='sun', arm='musket', hem=.66, legs='#e4d8bc', boot='#4c3428', hair='#5c3a20')
    for (x, y), o, yaw in zip(((.78, .10), (1.48, -.25)), (dict(base, id='a', beard=1), dict(base, id='b', seed=5, hair='#8c5a2c')), (26, 30)): m = pp.man(o, w + x, A); m.location = (x, y, 0); m.rotation_euler = (0, 0, math.radians(yaw)); m.parent = e; tilt(m, 9 * A.hurt - 4 * A.go, 0, .06 * A.wind - .10 * A.go)

def boat(f, e, A, seed):
    # a long rowing boat with settlers and their boxes; the oars dip together
    w = tau * f / N + seed * 1.2; wd = mat('bt', '#f0e4c8', .85); wd2 = mat('bt2', '#8c5c3c', .9); red = mat('bt3', '#4c84a0', .85); oar = mat('oar', '#d8a868', .9); H = [(-1.55, .03, .62), (-1.2, .24, .50), (-.5, .38, .42), (.5, .38, .42), (1.15, .26, .46), (1.42, .10, .52)]
    for s in (-1, 1):
        for a, b, m in ((0, .35, red), (.35, .85, wd), (.85, 1, wd2)): P = lambda i, u: V((H[i][0], s * H[i][1] * (.55 + .45 * u), -.05 + (H[i][2] + .05) * u)); mesh('boat', [P(i, u) for u in (a, b) for i in range(6)], [(i, i + 1, 7 + i, 6 + i) for i in range(5)], m, False, e)
    stroke = math.sin(w) if not A.on else -.9 * A.wind + 1.3 * A.go
    for i, x in enumerate((-.75, -.05, .65)):
        o = V((x, -.40, .46)); d = V((.45 * stroke, -1, -.42 - .12 * math.cos(w))).normalized(); tube('oar', [o - d * .35, o + d * .95], .026, oar, e, 5, 1); tube('oarb', [o + d * .90, o + d * 1.22], .055, oar, e, 5, 1)
        m = pp.man(dict(id='s%d%d' % (seed, i), coat=('#4c6c9c', '#b85c40', '#6c8c5c')[(i + seed) % 3], coat2='#3c3048', trim='#e8d8b0', head='wide' if i != 1 else 'cap', arm='none', hem=.66, legs='#5c4c44', hair='#5c3a20', beard=i % 2, seed=i + seed), w, A); m.location = (x + .06 * stroke, .02, -.42); m.scale = (.80,) * 3; m.rotation_euler = (0, 0, math.radians(20)); m.parent = e
    box('trk', (1.12, 0, .56), (.34, .40, .28), wd2, e, (0, 0, .1), .02)

def lights():
    world('#5c7088', .9); sun((.80, .22, -.34), 4.8, '#ffd8a0', .03); sun((-.5, .6, -.4), 1.2, '#7ca0d0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#c8d0d8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffcc98')
def waterline(y): g_ = mesh('gq', [(-60, 5, -.12), (60, 5, -.12), (60, y, -.12), (-60, y, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True
shore = lambda x: 11.6 + .35 * math.sin(x * .6) + .2 * math.sin(x * 1.5 + 1)

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); sand = mat('sand', '#c89c68', .95); wet = mat('wet', '#8c7458', .35); foam = mat('foam', '#f0f4e8', .8); rock = mat('rock', '#5c5c6c', .95); gr = mat('grs', '#4c7c50', 1); hill = mat('hill', '#4c7474', 1); hill2 = mat('hill2', '#74949c', 1); tr = mat('trk', '#6c4c38', .95); lf = mat('lf', '#2c6c4c', .9); lf2 = mat('lf2', '#5c9050', .9); hs = lambda x, y: .05 * noise.noise(V((x * .6, y * .8, 0)))
            cloth('beach', lambda u, v: (lambda x: (lambda y: (x, y, hs(x, y) * (1 - v ** 6) - .05 * v ** 4))(3 + (shore(x) - 3) * v))((u - .5) * (14 + 20 * v)), 200, 100, sand, None, .001); cloth('wet', lambda u, v: (lambda x: (x, shore(x) - .7 + 1.2 * v, -.028 - .05 * v))((u - .5) * 34), 160, 10, wet, None, .001)
            def sea(u, v): y = 11.0 + 140 * v ** 2; x = (u - .5) * (30 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.16 + .05 * noise.noise(p) + .025 * noise.noise(p * 3))
            cloth('sea', sea, 260, 150, mat('sea', '#2c6c8c', .12), None, .001)
            for j, (o, q) in enumerate(((.15, .14), (1.2, .09))): cloth('foam', lambda u, v, o=o, q=q, j=j: (lambda x: (x, shore(x) + o + .18 * math.sin(x * 1.9 + j * 2) + q * 2 * (v - .5) * (1 + .7 * math.sin(x * 3.1 + j)), -.045 + .02 * j))((u - .5) * 34), 260, 3, foam, None, .001)
            def range_(y, z, m, sd, x0, x1): n = 160; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 4, (1 - i / n) * 4) ** .8 * (.6 + .7 * abs(noise.fractal(V((i * .03, sd, 0)), .9, 2.1, 4))))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            range_(140, 24, hill2, 2.3, -90, 60); range_(100, 13, hill, 5.1, -80, 10); range_(60, 3.6, gr, 7.1, -44, -3)
            for i in range(15): palm(-31 + i * 1.95 + r.uniform(-.5, .5), 57 + r.uniform(-1, 3), r.uniform(4.0, 6.0), tr, (lf, lf2)[i % 2], i)
            for i in range(34): x = r.uniform(-8, 7); y = r.uniform(4.6, 10.6); q = r.uniform(.04, .12); crag((x, y, hs(x, y) + q * .25), q, rock, None, i, (1.3, 1, .7), 8)
        elif part == 'hulk':
            stage(k, sm, .3, 1, 600); lights(); point((1.6, 9.5, 3.0), 160, '#ffe0b0', .5); e = group((4.45, 15.4, -.25), 12, 1.22); hulk(f, e, A); e.rotation_euler.x = .012 * math.sin(T) + .06 * A.hurt + .03 * A.kick; e.location.z += .03 * math.sin(T) ; point((2.6, 12.4, 1.0), 14 + 140 * max(A.wind * .6, A.go), '#ff9850', .2); waterline(14.3)
        elif part == 'fort':
            stage(k, sm, 0, .6); lights(); e = group((-4.6, 30.0, .9), 14, 1.15); bastion(e, f, N, A, ('#d8a888', '#c08c74', '#ecc4a0'), '#c83c44', 1); rk = mat('hillr', '#6c6468', 1); gg = mat('hillg', '#4c7c50', 1); [crag((x, y, z), q, m, None, i, (1.5, .9, .8), 13) for i, (x, y, z, q, m) in enumerate(((-7.6, 28.6, -.1, 1.3, rk), (-5.8, 28.2, -.1, 1.4, rk), (-3.9, 28.0, -.1, 1.4, rk), (-2.2, 28.4, -.1, 1.2, rk), (-6.6, 27.4, -.2, .8, gg), (-4.4, 27.0, -.2, .8, gg), (-2.6, 27.4, -.2, .8, gg)))]; e.rotation_euler.y += .015 * A.hurt; waterline(26.6)
        elif part == 'gun':
            stage(k, sm, .3, 1); lights(); e = group((3.50, 9.6, 0), -4, .78); gun(f, e, A); point((2.2, 8.6, 1.2), 100 * A.go, '#ffc060', .2); catcher('#c89c68')
        else:
            stage(k, sm, .1, .8); lights()
            for i, (x, y, s) in enumerate(((-1.75, 14.6, .98), (-.45, 17.0, 1.0))): e = group((x, y, -.16 + .04 * math.sin(T + i * 2)), 12, s); boat(f + i * 2 if f < N else f, e, A, i); e.rotation_euler.x = .05 * math.sin(T + i) + .22 * A.hurt; e.rotation_euler.y = .03 * math.sin(T + i) + .08 * A.go
            waterline(13.7)
        shoot(f'{out}/{part}_{f}.png')
