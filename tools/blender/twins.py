# The Twin Engines, chapter 21: two great locomotive boilers on one frame, on a snowy harbour railway.
# blender -b -P tools/blender/twins.py -- OUT part frames scale samples    parts: land | engine | fleet | samurai | tsar
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
N = 8

def engine(f, e, A):
    # front toward -x. The green boiler is Russia, the red one Japan; one furnace burns between them
    w = tau * f / N; on = max(A.go, A.wind * .6); iron = mat('ti', '#343c58', .5, .3); iron2 = mat('ti2', '#5c6888', .5, .3); brass = mat('tb', '#f0b850', .4, .3); steel = mat('ts', '#9cacc8', .3, .3); grn = mat('tg', '#2c7c64', .6); grn2 = mat('tg2', '#1c5450', .7); rd_ = mat('trd', '#c03c44', .6); rd2 = mat('trd2', '#7c2840', .7); wht = mat('twh', '#f4ecdc', .7); dk = mat('tdk', '#24243c', .8); lamp = mat('lamp', '#ffe8a0', .4, emit=.9 + 2.5 * on); hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); snow = mat('tsn', '#f0f4fc', .9)
    def cyl(n, x0, x1, y, z, q, m, q2=None, seg=16): loft(n, [(x0, y, z, q, q), (x1, y, z, q2 or q, q2 or q)], m, seg=seg, n=1, parent=e, smooth=False)
    def face(x, y, z, q0, q1, m, n=16): vs = [(x, y + q * math.cos(i * tau / n), z + q * math.sin(i * tau / n)) for q in (q0, q1) for i in range(n)]; mesh('face', vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, False, e)
    for s, c, c2 in ((-1, rd_, rd2), (1, grn, grn2)):
        y = s * .72; z = 1.86 + .015 * math.sin(w * 2 + s); q = .64
        cyl('tboil', -1.95, 1.5, y, z, q, c); cyl('tface', -2.35, -1.92, y, z, q * 1.05, iron); [cyl('tband', x - .06, x + .06, y, z, q * 1.05, brass) for x in (-1.45, -.45, .55)]
        face(-2.36, y, z, .001, q * 1.05, iron); face(-2.38, y, z, .36, .54, c); face(-2.41, y, z, .30, .36, brass); face(-2.40, y, z, .001, .30, wht if s < 0 else c2)
        if s < 0: face(-2.42, y, z, .001, .17, rd_)
        else: mesh('star', [(-2.43, y, z)] + [(-2.42, y + (.25 if i % 2 == 0 else .11) * math.sin(i * tau / 10), z + (.25 if i % 2 == 0 else .11) * math.cos(i * tau / 10)) for i in range(10)], [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], brass, False, e)
        for i in range(10): a = i * tau / 10; box('riv', (-2.39, y + .60 * math.cos(a), z + .60 * math.sin(a)), (.05, .06, .06), brass, e)
        F = lambda h, k: (-1.95, y, h, k, k); loft('funnel', [F(2.42, .22), F(3.12, .19), F(3.15, .24), F(3.40, .32), F(3.46, .29)] if s > 0 else [F(2.42, .24), F(2.62, .20), F(3.28, .22), F(3.32, .29), F(3.42, .29)], iron, seg=10, n=1, parent=e, smooth=False); loft('funb', [F(2.58, .25), F(2.70, .25)], brass, seg=10, n=1, parent=e, smooth=False)
        loft('tdome', [(-.95, y, 2.42, .28, .28), (-.95, y, 2.68, .26, .26), (-.95, y, 2.82, .10, .10)], brass, seg=10, n=1, parent=e, smooth=False); loft('tdome', [(.05, y, 2.42, .22, .22), (.05, y, 2.60, .20, .20), (.05, y, 2.70, .06, .06)], c2, seg=8, n=1, parent=e, smooth=False);
        loft('lamp', [(-2.50, y, 2.62, .15, .15), (-2.25, y, 2.62, .15, .15)], lamp, seg=8, n=1, parent=e, smooth=False); tube('hand', [V((-1.9, y + s * .68, 2.05)), V((1.5, y + s * .68, 2.05))], .025, brass, e, 5, 1)
        box('cab', (2.05, y, 2.05), (1.1, 1.36, 1.9), c2, e, bevel=.03); box('cabw', (2.05, y + s * .69, 2.40), (.60, .04, .60), lamp if s < 0 else dk, e); box('cabw', (1.49, y, 2.72), (.04, .7, .34), lamp, e); box('roof', (2.0, y, 3.05), (1.45, 1.56, .12), c, e, bevel=.03); box('roofs', (2.0, y, 3.14), (1.35, 1.45, .08), snow, e, bevel=.02)
        # wheels, rods, steam cylinder on the outer side
        yy = s * 1.42; sh = .05 * math.sin(w)
        for x in (-.95, .25, 1.45): ov.disc(e, (x, yy, .66), .50, .62, -.08, .08, steel, 16); [tube('spk', [V((x, yy, .66)), V((x + .52 * math.cos(a), yy, .66 + .52 * math.sin(a)))], .05, c, e, 5, 1) for a in [i * tau / 8 + .2 for i in range(8)]]; ov.disc(e, (x, yy, .66), .001, .16, -.10, .10, brass, 8)
        tube('rod', [V((-.95, yy + s * .13, .50 + sh)), V((1.45, yy + s * .13, .50 + sh))], .06, steel, e, 6, 1); cyl('tcyl', -2.2, -1.5, s * 1.30, .82, .24, iron2, seg=10); [cyl('tband', x, x + .08, s * 1.30, .82, .27, brass, seg=10) for x in (-2.22, -1.56)]; tube('rod', [V((-1.5, s * 1.36, .82)), V((-.95, yy + s * .13, .50 + sh))], .045, steel, e, 6, 1)
        tube('bufr', [V((-2.55, s * .95, .95)), V((-2.80, s * .95, .95))], .07, iron2, e, 8, 1); cyl('bufd', -2.86, -2.80, s * .95, .95, .20, steel, seg=10)
    box('frame', (.1, 0, 1.12), (4.6, 2.5, .20), iron, e); box('beam', (-2.45, 0, .95), (.22, 2.9, .34), rd_, e, bevel=.02); [box('riv', (-2.58, y, .95), (.04, .08, .08), brass, e) for y in (-1.3, -.62, .62, 1.3)]
    n = 9; pts = [((i / (n - 1) - .5) * 2.7) for i in range(n)]; [tube('plow', [V((-2.55, y, .74)), V((-3.05 + .22 * abs(y), y * .92, .10))], .055, iron2, e, 5, 1) for y in pts]; tube('plow', [V((-3.05 + .22 * abs(y), y * .92, .10)) for y in pts], .06, brass, e, 5, 1)
    # the shared furnace mouth
    c = V((-2.62, 0, 1.22)); cyl('furn', -2.60, -1.9, 0, c.z, .42, iron); face(-2.62, 0, c.z, .32, .44, brass, 12); face(-2.61, 0, c.z, .001, .33, hot, 12); face(-2.63, 0, c.z, .001, .18, hot2, 12); [box('bar', (-2.66, q, c.z), (.04, .05, 2 * math.sqrt(.31 ** 2 - q * q)), dk, e) for q in (-.15, 0, .15)]

def lights():
    world('#7c84a8', .95); sun((.80, .22, -.34), 4.6, '#ffd0b0', .03); sun((-.5, .6, -.4), 1.3, '#8ca0e0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#d0d4ec'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc8b0')
def waterline(y): g_ = mesh('gq', [(-60, 5, -.12), (60, 5, -.12), (60, y, -.12), (-60, y, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); sn = mat('snow', '#dce4f4', .95); sn2 = mat('snow2', '#b4c0dc', .95); rail = mat('rail', '#8c94ac', .3, .4); tie = mat('tie', '#5c4844', .95); rock = mat('rock', '#5c6080', .95); hill = mat('hill', '#8c98c0', 1); hill2 = mat('hill2', '#b8bcd8', 1); wood = mat('wd', '#6c5450', .95); red = mat('bred', '#a04c4c', .95); lit = mat('litw', '#ffd080', .5, emit=1.4); dk = mat('dkw', '#3c3c5c', 1); hs = lambda x, y: .07 * noise.noise(V((x * .5, y * .7, 0)))
            cloth('ground', lambda u, v: (lambda y: ((u - .5) * (14 + y * 1.4), y, hs((u - .5) * 40, y) - .1 * v ** 8))(3 + 16 * v), 160, 80, sn, None, .001)
            def sea(u, v): y = 18.8 + 160 * v ** 2; x = (u - .5) * (30 + y * 1.8); p = V((x * .5, y * .8, 0)); return (x, y, -.16 + .05 * noise.noise(p))
            cloth('sea', sea, 200, 110, mat('sea', '#3c6494', .12), None, .001)
            # the line the engine stands on, and one more running along the shore
            def track(x0, y0, yaw, L_, g):
                q = group((x0, y0, 0), yaw); [box('tie', (-L_ / 2 + i * .55, 0, .04), (.26, g * 2.6, .08), tie, q) for i in range(int(L_ / .55))]; [box('rl', (0, s * g, .12), (L_, .08, .10), rail, q) for s in (-1, 1)]
            track(3.6, 14.4, 38, 26, 1.42); track(0, 17.6, 0, 60, .55)
            def range_(y, z, m, sd, x0, x1): n = 140; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 5, (1 - i / n) * 5) ** .8 * (.5 + .8 * abs(noise.fractal(V((i * .04, sd, 0)), .9, 2.1, 4))))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            range_(170, 32, hill2, 1.3, -110, 110); range_(120, 15, hill, 6.4, -20, 90)
            # a harbour light on a rock, telegraph poles, a goods shed
            crag((-20.0, 46, 0), 2.6, rock, None, 3, (1.5, 1, .6), 14); loft('lh', [(-20.0, 46, 1.0, 1.0, 1.0), (-20.0, 46, 6.6, .66, .66)], mat('lhw', '#f0ece8', .9), seg=10, n=1, smooth=False); loft('lhr', [(-20.0, 46, 3.0, .92, .92), (-20.0, 46, 4.4, .83, .83)], red, seg=10, n=1, smooth=False); loft('lhl', [(-20.0, 46, 6.6, .5, .5), (-20.0, 46, 7.5, .5, .5)], lit, seg=8, n=1, smooth=False); loft('lht', [(-20.0, 46, 7.5, .8, .8), (-20.0, 46, 8.3, .05, .05)], red, seg=8, n=1, smooth=False)
            px = [-7.4, -3.2, 1.0, 5.2, 9.4]
            for x in px: tube('pole', [V((x, 18.3, 0)), V((x, 18.3, 3.1))], .06, wood, None, 6, 1); box('arm', (x, 18.3, 2.85), (.9, .08, .08), wood); box('snp', (x, 18.3, 2.92), (.9, .1, .05), sn)
            for a, b in zip(px, px[1:]): [tube('wire', [V((a + s, 18.3, 2.95)), V(((a + b) / 2 + s, 18.3, 2.60)), V((b + s, 18.3, 2.95))], .012, dk, None, 4, 4) for s in (-.38, .38)]
            for i in range(26): x = r.uniform(-8, 7); y = r.uniform(4.6, 12); q = r.uniform(.05, .13); crag((x, y, q * .2), q, rock, None, i, (1.3, 1, .7), 8); loft('sc', [(x, y, q * .55, q * .9, q * .7), (x, y, q * .95, q * .3, q * .2)], sn, seg=7, n=1, smooth=False)
        elif part == 'engine':
            stage(k, sm, .3, 1, 600); lights(); point((1.2, 9.0, 3.2), 170, '#ffe8d0', .5); e = group((3.6 - .30 * A.go + .12 * A.wind + .10 * A.hurt, 14.4 - .24 * A.go + .10 * A.wind, .12), 38, 1.02); engine(f, e, A); e.location.z += .012 * math.sin(T * 2); point((.9, 11.4, 1.0), 14 + 130 * max(A.wind * .6, A.go), '#ff9850', .2); catcher('#dce4f4')
        elif part == 'fleet':
            stage(k, sm, 0, .6); lights(); e = group((-6.5, 24.5, -.25), 10, 1.04); steamer(e, f, N, A, dict(hull='#5c6c90', hull2='#8c3c4c', up='#dcdce4', up2='#a8a8bc', fun='#c8a878', flag='#f0ece4', deck='#8c6c5c')); e.rotation_euler.x = .012 * math.sin(T) + .06 * A.hurt + .03 * A.kick; waterline(23.2)
        elif part == 'samurai':
            stage(k, sm, .1, .75); lights(); base = dict(head='kabuto', arm='sword', hem=.40, hemtrim=1, trim='#f0c050', boot='#2c2430', hair='#1c1820', steel='#e4ecf8', skin='#d8a078'); L = [dict(base, id='a', coat='#3c4c94', coat2='#c84848', legs='#2c3458'), dict(base, id='b', coat='#b83c4c', coat2='#e8dcc8', legs='#4c2838', seed=5)]
            pp.ranks(L, [(0, -1.40, 11.0), (1, -.65, 10.7), (0, .10, 11.2)], f, N, A, 24, .98); catcher('#dce4f4')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='flat', arm='musket', hem=.28, trim='#c84848', boot='#241c2c', legs='#4c4c60', hair='#7c5438'); L = [dict(base, id='a', coat='#7c8c88', coat2='#3c5450', beard=1), dict(base, id='b', coat='#6c7c7c', coat2='#34484c', beard='long', seed=5)]
            pp.ranks(L, [(0, 3.25, 9.8), (1, 3.95, 9.5), (0, 4.6, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#dce4f4')
        shoot(f'{out}/{part}_{f}.png')
