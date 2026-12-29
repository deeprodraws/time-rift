# The Gun and Slave Cycle, chapter 13. blender -b -P tools/blender/cycle.py -- OUT part frames scale samples
# parts: land | wheel | guns | fort | ship. The people who were sold are never shown.
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp
N = 8

def wheel(f, e, A):
    # a great iron wheel hung between two stone posts. Its spokes are muskets, and it hauls a heavy chain up out of the ground.
    w = tau * f / N; go, wd, hu = A.go, A.wind, A.hurt; on = max(go, wd * .6); st = [mat('ws%d' % i, c, .95) for i, c in enumerate(('#7c6c74', '#685a66', '#90808a'))]; iron = mat('iron', '#505468', .5, .3); iron2 = mat('iron2', '#7c8298', .4, .3); rust = mat('rust', '#a85c38', .8); wood = mat('stock', '#a86434', .7); steel = mat('barrel', '#b4bccc', .35, .4); hot = mat('hot', '#ff8a30', .4, emit=.9 + .3 * math.sin(w) + 2.5 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .4 * math.sin(w) + 3 * on); chain = mat('chain', '#c0c8dc', .35, .2); beam = mat('beam', '#6c4830', .9); beamd = mat('beamd', '#4c3224', .95); r = random.Random(3)
    for s in (-1, 1):      # posts of big blocks, wider at the foot
        for j in range(9): q = .74 - .025 * j; box('blk', (s * 1.78 + r.uniform(-.02, .02), .10, .18 + j * .335), (q, .95 - .03 * j, .325), st[(j + (s > 0)) % 3], e, bevel=.03)
        box('blk', (s * 1.78, .10, 3.22), (.86, 1.05, .22), st[2], e, bevel=.03); tube('brace', [V((s * 2.35, -.35, .05)), V((s * 1.92, -.25, 2.3))], .09, beam, e, 6, 1)
    box('lint', (0, .10, 3.45), (4.5, .55, .30), beam, e, bevel=.03); [box('lband', (x, .10, 3.45), (.12, .60, .35), iron, e) for x in (-1.78, -.6, .6, 1.78)]; box('axle', (0, .05, 1.72), (3.3, .22, .22), beamd, e)
    turn = (f % N) / N * tau / 8 + (.0, .0, 0)[0] + {8: -.12, 9: -.26, 10: .30, 11: .62, 12: .76, 13: .80, 14: -.10, 15: -.05}.get(f, 0)
    c = group((0, -.42 + .10 * hu, 1.72), 0, 1, e); c.rotation_euler = (math.radians(4 * hu), math.radians(5 * hu), 0); C = lambda a, q, y=0: V((q * math.cos(a), y, q * math.sin(a)))
    def band(q0, q1, y0, y1, m, name='disc', n=40):
        vs = [C(i * tau / n, q, y) for q, y in ((q0, y0), (q1, y0), (q1, y1), (q0, y1)) for i in range(n)]; mesh(name, vs, [(k * n + i, k * n + (i + 1) % n, ((k + 1) % 4) * n + (i + 1) % n, ((k + 1) % 4) * n + i) for k in range(4) for i in range(n)], m, False, c)
    band(1.20, 1.44, -.16, .16, iron); band(1.40, 1.48, -.22, .22, iron2); band(1.16, 1.23, -.22, .22, iron2)
    for i in range(16): a = tau * i / 16 + turn; box('stud', tuple(C(a, 1.32, -.19)), (.12, .10, .12), rust if i % 2 else iron2, c, (0, -a, 0))
    for i in range(8):      # muskets, butts at the hub, muzzles out through the rim
        a = tau * i / 8 + turn; t = V((-math.sin(a), 0, math.cos(a))); P = lambda q, s=0, y=-.10: C(a, q, y) + t * s
        tube('butt', [P(.30, -.10), P(.44, -.06), P(.58, 0)], .10, wood, c, 6, 1, .07); tube('stock2', [P(.56), P(1.12)], .058, wood, c, 6, 1); tube('barrel', [P(.54, .055, -.15), P(1.62, .055, -.15)], .040, steel, c, 6, 1); box('lock', tuple(P(.62, .09, -.17)), (.14, .06, .09), iron2, c, (0, -a, 0))
        if go > .8: loft('fl', [tuple(P(1.62, .055)) + (.05, .05), tuple(P(1.80, .055)) + (.13, .13), tuple(P(2.05, .055)) + (.01, .01)], hot2, seg=6, n=2, parent=c)
    band(.001, .36, -.34, -.10, iron2); band(.001, .25, -.40, -.30, hot); band(.001, .13, -.44, -.38, hot2)
    [box('hstud', tuple(C(tau * i / 8 + turn, .305, -.36)), (.08, .07, .08), rust, c) for i in range(8)]
    # the chain, hooked over the wheel and running down across the ground to the left
    def links(pts, q, m0):
        L = [V(p) for p in pts]; d = [0]
        for a, b in zip(L, L[1:]): d.append(d[-1] + (b - a).length)
        n = int(d[-1] / (q * 1.55)); slide = ((f % N) / N * 2 + go * .8) % 2
        for i in range(-1, n + 1):
            t = (i + slide) * q * 1.55
            if t < 0 or t > d[-1]: continue
            k = max(j for j in range(len(d)) if d[j] <= t); k = min(k, len(L) - 2); u = (t - d[k]) / (d[k + 1] - d[k]); p = L[k].lerp(L[k + 1], u); v = (L[k + 1] - L[k]).normalized(); s = v.cross(Y).normalized() if i % 2 else Y; z = v.cross(s).normalized(); s = s if i % 2 else (s * .5 + z * .85).normalized()
            tube('link', [p + v * q * math.cos(a) + s * q * .62 * math.sin(a) for a in [j * tau / 10 for j in range(11)]], q * .24, (chain, rust)[i % 3 == 0], e, 6, 1)
    links([(1.46 * math.cos(a), -.62, 1.72 + 1.46 * math.sin(a)) for a in [math.pi * (.10 + .90 * i / 12) for i in range(13)]] + [(-1.52, -.70, 1.0), (-1.62, -.80, .40), (-1.85, -.95, .12), (-2.4, -1.1, .09), (-3.2, -1.2, .09)], .21, iron2)
    [crag((x, y, .02), q, st[1], e, i, (1.2, 1, .6), 9) for i, (x, y, q) in enumerate(((-2.45, -.4, .26), (2.45, -.55, .30), (1.35, -.70, .16), (-1.0, -.6, .14)))]

def guns(f, e, A):
    # two European gun sellers in front of their crates of muskets and kegs of powder
    w = tau * f / N; wood = mat('crw', '#b07840', .9); dk = mat('crd', '#74492c', .95); keg = mat('kg', '#8c5434', .9); hoop = mat('hp', '#4c4c5c', .5); straw = mat('straw', '#d8b860', 1); stock = mat('stock', '#a86434', .7); steel = mat('barrel', '#b4bccc', .35, .4); cl = mat('bale', '#a83c48', .9); r = random.Random(2); sh = .05 * A.kick
    crate((.10, .55, 0), (1.25, .75, .62), wood, dk, e, 4); crate((1.35, .45, 0), (1.05, .75, .58), wood, dk, e, -8); g = crate((.55, .60, .62 + sh), (1.15, .70, .50), wood, dk, e, 7)
    [tube('strw', [V((r.uniform(-.5, .5), r.uniform(-.3, .3), .48)), V((r.uniform(-.65, .65), r.uniform(-.45, .3), r.uniform(.55, .68)))], .022, straw, g, 4, 1) for _ in range(26)]
    for i in range(5): x = -.40 + i * .2; a = V((x, .1, .30)); d = V((-.28 + i * .13, -.05, 1)).normalized(); tube('butt', [a, a + d * .42, a + d * .50], .055, stock, g, 6, 1); tube('barrel', [a + d * .48, a + d * (1.25 + .06 * (i % 2))], .030, steel, g, 6, 1)
    [barrel((x, y, 0), .24, .60, keg, hoop, e) for x, y in ((2.10, .30), (2.25, -.15))]; barrel((1.70, -.42, .22), .21, .52, keg, hoop, e, 1); box('bale', (1.35, .42, .74), (.8, .5, .30), cl, e, (0, 0, -.1), .05); [box('bstr', (1.35 + q, .42, .74), (.05, .54, .33), straw, e, (0, 0, -.1)) for q in (-.2, .2)]
    L = [dict(id='a', coat='#3c5c8c', coat2='#1e2a44', trim='#e8c860', head='wide', arm='musket', hem=.62, hair='#5c3a20', beard=1, brim=.022), dict(id='b', coat='#8c3c3c', coat2='#30222c', trim='#e8d8b0', head='wide', arm='musket', hem=.62, hair='#8c5a2c', seed=3, brim=.022)]
    for (x, y), o, yaw in zip(((-1.45, -.15), (-.55, -.55)), L, (24, 30)): m = pp.man(o, w + x, A); m.location = (x, y, 0); m.rotation_euler = (0, 0, math.radians(yaw)); m.parent = e; tilt(m, 9 * A.hurt - 4 * A.go, 0, .06 * A.wind - .10 * A.go)

def lights():
    world('#4c6070', .85); sun((.80, .25, -.36), 4.8, '#ffc890', .03); sun((-.5, .6, -.4), 1.2, '#6c98c0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#b8c8d0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc090')
SHIP = dict(hull='#5c4840', hull2='#38303a', gilt='#a88c5c', sail='#d8ccb0', sail2='#a89880', spar='#5c4438')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); sand = mat('sand', '#b8945c', .95); wet = mat('wet', '#7c6c54', .35); rock = mat('rock', '#5c5460', .95); foam = mat('foam', '#e8f0e4', .8); gr = mat('grs', '#5c7c44', 1); gr2 = mat('gr2', '#44603c', 1); tr = mat('trk', '#6c4c38', .95); lf = mat('lf', '#3c7048', .9); lf2 = mat('lf2', '#5c8c48', .9); hill = mat('hill', '#5c7c74', 1); hill2 = mat('hill2', '#7c9890', 1)
            shore = lambda x: 13.4 + .5 * math.sin(x * .5) + .25 * math.sin(x * 1.3 + 1) + max(0, x - 3.0) * 2.0; hs = lambda x, y: .06 * noise.noise(V((x * .6, y * .8, 0))) + .025 * noise.noise(V((x * 3, y * 3, 0)))
            cloth('beach', lambda u, v: (lambda x: (lambda y: (x, y, hs(x, y) * (1 - v ** 6) - .05 * v ** 4))(3 + (shore(x) - 3) * v))((u - .5) * (12 + 34 * v)), 260, 140, sand, None, .001)
            cloth('wet', lambda u, v: (lambda x: (x, shore(x) - 1.0 + 1.6 * v, -.028 - .05 * v))((u - .5) * 46), 200, 14, wet, None, .001)
            def sea(u, v): y = 13.0 + 130 * v ** 2; x = (u - .5) * (30 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.16 + .05 * noise.noise(p) + .025 * noise.noise(p * 3))
            cloth('sea', sea, 260, 150, mat('sea', '#2c7084', .12), None, .001)
            for j, (o, q) in enumerate(((.15, .16), (1.3, .10), (3.2, .09))): cloth('foam', lambda u, v, o=o, q=q, j=j: (lambda x: (x, shore(x) + o + .22 * math.sin(x * 1.9 + j * 2) + q * 2 * (v - .5) * (1 + .7 * math.sin(x * 3.1 + j)), -.045 + .02 * j))((u - .5) * (40 + j * 8)), 300, 3, foam, None, .001)
            def range_(y, z, m, sd, x0, x1): n = 160; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 2.6) ** .8 * (.6 + .7 * abs(noise.fractal(V((i * .03, sd, 0)), .9, 2.1, 4))))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            range_(120, 17, hill2, 1.3, -2, 110); range_(80, 9, hill, 4.1, 6, 80); range_(46, 4.5, gr2, 6.2, 6, 48)
            cloth('bank', lambda u, v: (lambda x, y: (x, y, .1 + max(0, y - 15) * .10 + .25 * noise.noise(V((x * .5, y * .5, 0)))))(5.0 + 30 * u + 5 * v, 14 + 26 * v), 80, 40, gr, None, .01)
            for i, (x, y, h) in enumerate(((7.4, 15.0, 4.6), (9.0, 16.5, 5.6), (10.6, 15.5, 4.4), (6.6, 19, 4.6), (12.5, 20, 6.2), (14.5, 22, 6.6), (17, 25, 7), (9.8, 24, 5.6), (-9.6, 21, 0))): h and palm(x, y, h, tr, (lf, lf2)[i % 2], i)
            for x, y, q in ((-13, 25, 1.6), (-11.4, 26, 1.0), (-15.5, 27, 2.2), (6.1, 13.4, .5), (6.9, 13.8, .7)): crag((x, y, .1), q, rock, None, int(q * 10), (1, .8, 1.1), 17)
            for i in range(44): x = r.uniform(-8, 7); y = r.uniform(4.4, 11.5); q = r.uniform(.03, .12); crag((x, y, hs(x, y) + q * .25), q, rock, None, i, (1.3, 1, .7), 8)
            for i in range(30): x = r.uniform(-7, 7); y = r.uniform(4.4, 11); [tube('tf', [V((x + r.uniform(-.08, .08), y, 0)), V((x + r.uniform(-.2, .2), y, r.uniform(.12, .30)))], .014, gr, None, 3, 1, .003) for _ in range(7)]
        elif part == 'wheel':
            stage(k, sm, .3, 1, 576); lights(); point((1.2, 7.0, 3.0), 120, '#ffe0b0', .4); e = group((3.35, 11.0, 0), -14, .92); wheel(f, e, A); point((2.9, 9.4, 1.6), 14 + 130 * max(A.wind * .6, A.go), '#ff9850', .2); catcher('#b8945c')
        elif part == 'guns':
            stage(k, sm, .15, 1); lights(); e = group((.45, 9.8, 0), -6, .88); guns(f, e, A); point((-1.4, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#b8945c')
        elif part == 'fort':
            stage(k, sm, .2, 1); lights(); e = group((1.35, 19.0, 1.0), -10, 1.16); bastion(e, f, N, A, ('#c8a888', '#b09078', '#dcc0a0'), '#f0ece0', -1); hr = mat('hillr', '#6c6058', 1); hg = mat('hillg', '#5c7c44', 1); [crag((x, y, z), q, m, None, i, (1.5, .9, .8), 13) for i, (x, y, z, q, m) in enumerate(((-.6, 18.2, .0, 1.0, hr), (.9, 17.9, .0, 1.1, hr), (2.6, 18.1, .0, 1.1, hr), (4.0, 18.6, .0, 1.0, hr), (.2, 17.4, -.1, .55, hg), (1.9, 17.2, -.1, .6, hg), (3.3, 17.5, -.1, .6, hg)))]; e.rotation_euler.y += .015 * A.hurt; catcher('#b8945c')
        else:
            stage(k, sm, 0, .8); lights(); e = group((-5.4, 26.0, -.35), 8, 1.05); ship(e, f, N, A, 'galleon', SHIP); e.rotation_euler.x = .02 * math.sin(tau * f / N) + .05 * A.wind - .02 * A.go + .10 * A.kick + .10 * A.hurt; e.location.z += .05 * math.sin(tau * f / N); g_ = mesh('gq', [(-40, 5, -.12), (40, 5, -.12), (40, 23.2, -.12), (-40, 23.2, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True
        shoot(f'{out}/{part}_{f}.png')
