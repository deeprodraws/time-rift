# Hulegu before Baghdad, chapter 5. blender -b -P tools/blender/hulegu.py -- OUT part frames scale samples
# parts: land | hulegu | flag | siege | raid
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd
N = 8; tau = 2 * math.pi

def engine(f, e, A):
    # a great stone thrower: two tall frames, a long beam with a stone box on the short end and a sling on the long one
    wood = mat('wood', '#8a5c38', .85); woodd = mat('woodd', '#5c3a26', .9); iron = mat('iron', '#4c4a54', .5, .7); rope = mat('rope', '#c8a870', .95); st = mat('st', '#a09aa0', .9); w = tau * f / N; piv = V((0, 0, 3.0))
    for s in (-1, 1):
        for x in (-1.15, 1.15): tube('leg', [V((x, s * .85, 0)), V((x * .06, s * .52, 3.12))], .115, wood, e, 6, 1)
        tube('leg', [V((0, s * 1.15, 0)), V((0, s * .55, 2.9))], .09, woodd, e, 6, 1); box('foot', (0, s * .85, .12), (3.1, .26, .24), woodd, e); [tube('tie', [V((-1.15 + z * .36, s * (.85 - z * .105), z)), V((1.15 - z * .36, s * (.85 - z * .105), z))], .065, woodd, e, 6, 1) for z in (.9, 1.75)]
        for i in range(5): z = 2.75 + i * .07; tube('lash', [V((.22 * math.cos(a), s * .54 + .16 * math.sin(a), z)) for a in [k * tau / 10 for k in range(11)]], .03, rope, e, 5, 1)
    for x in (-1.2, 1.2): box('bar', (x, 0, .26), (.24, 1.9, .24), wood, e)
    tube('axle', [piv + V((0, -.78, 0)), piv + V((0, .78, 0))], .09, iron, e, 8, 1)
    # idle: the long arm rests drawn down behind; the strike whips it up and over to the front
    q = math.radians(32 + 1.2 * math.sin(w) * (1 - A.on) + 7 * A.wind - 128 * A.go + 5 * A.hurt); d = V((math.cos(q), 0, -math.sin(q))); long, short = 3.0, 1.15
    tube('beam', [piv - d * short, piv, piv + d * long], .15, wood, e, 8, 1, .075); [tube('ring', [piv + d * u + V((0, .16 * math.cos(a), .16 * math.sin(a))) for a in [k * tau / 10 for k in range(11)]], .035, iron, e, 5, 1) for u in (-.8, -.3, .4, 1.1)]
    c = piv - d * short; b = c + V((0, 0, -.62)); [tube('hang', [c + V((0, s * .14, 0)), b + V((x, s * .30, .34))], .035, iron, e, 5, 1) for s in (-1, 1) for x in (-.32, .32)]; box('crate', tuple(b), (.92, .80, .72), woodd, e, bevel=.02); [box('cb', (b.x + x, b.y, b.z), (.08, .84, .76), iron, e) for x in (-.36, .36)]
    r = random.Random(4); [rocky(lambda u, v, p=b + V((r.uniform(-.28, .28), r.uniform(-.24, .24), .40)), q=r.uniform(.12, .18): p + V((math.cos(u * tau) * math.sin(v * math.pi), math.sin(u * tau) * math.sin(v * math.pi), math.cos(v * math.pi))) * q, 9, 6, st, .05, 3, i, e) for i in range(9)]
    t = piv + d * long; loose = A.go > .1; m = t + (V((-.45, 0, -.55)) if loose else V((-.75, 0, -.16))); m.z = max(m.z, .25); [tube('sling', [t, t.lerp(m, .5) + V((0, s * .06, -.05)), m + V((0, s * .10, 0))], .025, rope, e, 5, 2) for s in (-1, 1)]
    if not loose: rocky(lambda u, v: m + V((0, 0, .10)) + V((math.cos(u * tau) * math.sin(v * math.pi), math.sin(u * tau) * math.sin(v * math.pi), math.cos(v * math.pi))) * .27, 14, 9, st, .04, 4, 2, e)

def banner(f, e, A):
    # a tall pole with a gold trident head, horse tails and a long cloth
    wood = mat('wood', '#6a4630', .7); gold = mat('gold', '#e0ac44', .35, .8); red = mat('red', '#b03428', .9); redd = mat('redd', '#7c2428', .9); tail = mat('tail', '#241a1c', .8); w = tau * f / N; amp = 1 + 1.1 * (A.wind + A.go) + .5 * A.hurt; H = 3.35
    tube('pole', [V((0, 0, 0)), V((0, 0, H))], .042, wood, e, 8, 1); [tube('pr', [V((0, 0, z)), V((0, 0, z + .06))], .060, gold, e, 8, 1) for z in (.9, 1.5, 3.0, 3.28)]; loft('foot', [(0, 0, 0, .30, .30), (0, 0, .10, .22, .22), (0, 0, .24, .06, .06)], mat('mud', '#5c4a3e', 1), seg=10, parent=e)
    tube('tine', [V((0, 0, H)), V((0, 0, H + .34))], .030, gold, e, 6, 1, .004); [tube('tine', [V((0, 0, H + .02)), V((0, s * .14, H + .06)), V((0, s * .15, H + .26))], .024, gold, e, 6, 3, .004) for s in (-1, 1)]
    tube('arm', [V((-.02, 0, 3.12)), V((1.18, 0, 3.12))], .024, wood, e, 6, 1)
    def fl(u, v): x = .03 + 1.12 * v; return (x + .05 * math.sin(u * 3 + w) * u * amp, (.10 * math.sin(u * 5 - w + v * 2.2) * u + .04 * math.sin(v * 9 + w) * u) * amp, 3.10 - 1.55 * u - .16 * abs(math.sin(v * math.pi * 3)) * (u > .93) + .10 * u * v * (amp - 1))
    cloth('flag', fl, 34, 26, red, e, .02); [tube('edge', [V(fl(i / 20, v)) + V((0, -.014, 0)) for i in range(21)], .026, gold, e, 5, 1) for v in (.03, .97)]
    o = lambda a, b, q: V(fl(.42 + q * math.sin(a) * .20, .5 + q * math.cos(a) * .26)) + V((0, -.026 * b, 0))
    for b in (-1, 1): tube('sun', [o(k * tau / 20, -b, 1) for k in range(21)], .024, gold, e, 5, 1); tube('sun', [o(k * tau / 12, -b, .45) for k in range(13)], .034, gold, e, 5, 1)
    for s in (-1, 1):
        for i in range(26): a = V((-.02 + .02 * s, .06 * s, 2.98)); rr = random.Random(i * 3 + s); q = rr.uniform(-1, 1); tube('tl', [a, a + V((-.10, q * .06, -.10)), a + V((-.13 + .04 * math.sin(w + i * .3) * amp, q * .08, -.42)), a + V((-.10 + .08 * math.sin(w + i * .3) * amp, q * .07, -.78 - rr.random() * .12))], .018, tail, e, 4, 2, .006)

def lights():
    world('#4a5e86', .8); sun((.80, -.30, -.36), 6.5, '#ffc89a', .03); sun((-.5, .7, -.4), 1.2, '#7ca0f0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 260, '#a8b8e0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1300, '#8fb4ff')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); st = mat('st', '#a89484', .92, 0, '#7c6a64', 1.4, .8, 7); std = mat('std', '#6c5c5c', .95); dk = mat('dk', '#1e1a26', 1); lit = mat('lit', '#ffa848', .5, emit=2.2); blue = mat('blue', '#3f8090', .5, 0, '#2c5c70', 4); wood = mat('wd', '#5a4030', .85)
            # the round wall of Baghdad, a great gate, domes and minarets behind it
            for i in range(-34, 35):
                a = i * .030; R_ = 62; x, y = -4 + R_ * math.sin(a) * 1.25, 112 - R_ * math.cos(a) * .9; gap = i in (-9, -8, 13); h = 5.6 * (.45 if gap else 1); box('wall', (x, y, h / 2), (2.6, 2.4, h), st, None, (0, 0, a)); box('band', (x, y - 1.25, h * .82), (2.6, .2, .4), std, None, (0, 0, a))
                if not gap: [box('mer', (x + q * .8 * math.cos(a), y - .8 + q * .8 * math.sin(a), h + .42), (.62, .6, .85), st, None, (0, 0, a)) for q in (-1, 0, 1)]
                if i % 6 == 0: loft('tower', [(x, y - .6, 0, 2.6, 2.6), (x, y - .6, 7.6, 2.3, 2.3), (x, y - .6, 7.7, 2.7, 2.7), (x, y - .6, 8.5, 2.7, 2.7)], st, seg=14, n=1, smooth=False); [box('tm', (x + 2.4 * math.cos(q), y - .6 + 2.4 * math.sin(q), 8.9), (.8, .8, .9), st) for q in [j * tau / 8 for j in range(8)]]; box('slit', (x, y - 3.2, 4.6), (.4, .2, 1.6), dk)
            def dome(x, y, q, z, m): loft('drum', [(x, y, 0, q, q), (x, y, z, q, q)], st, seg=20, n=1, smooth=False); loft('dome', [(x, y, z, q * 1.02, q * 1.02), (x, y, z + q * .5, q * 1.05, q * 1.05), (x, y, z + q * 1.05, q * .72, q * .72), (x, y, z + q * 1.42, q * .22, q * .22), (x, y, z + q * 1.62, .06, .06)], m, seg=22); tube('fin', [V((x, y, z + q * 1.6)), V((x, y, z + q * 1.95))], .09, mat('gd', '#e0b050', .4, .7), None, 6, 1)
            def minaret(x, y, h): loft('min', [(x, y, 0, 1.0, 1.0), (x, y, h * .7, .8, .8), (x, y, h * .705, 1.15, 1.15), (x, y, h * .74, 1.15, 1.15), (x, y, h * .745, .62, .62), (x, y, h * .93, .58, .58), (x, y, h, .02, .02)], st, seg=14, n=1, smooth=False)
            dome(-14, 78, 4.4, 8.5, blue); dome(-24, 84, 3.0, 7.0, blue); dome(4, 90, 3.6, 8.0, blue); dome(22, 86, 4.0, 8.0, blue); dome(-36, 90, 3.0, 6.0, blue); [minaret(*q) for q in ((-19.5, 74, 17), (-8, 74, 17), (-29, 82, 14), (10, 84, 16), (29, 84, 15))]
            for i in range(40): x = r.uniform(-40, 34); y = r.uniform(66, 84); h = r.uniform(4, 8); box('hs', (x, y, h / 2), (r.uniform(2, 4), 3, h), st); [box('win', (x + q, y - 1.55, h - 1.4), (.35, .1, .7), lit if r.random() < .5 else dk) for q in (-.7, .5)]
            # dry ground, ruts, a camp of round felt tents and palms
            gr = mat('gr', '#7c6656', .95, 0, '#4e4244', 1.1, .8, 8); cloth('gr', lambda u, v: (lambda x, y: (x, y, .07 * noise.noise(V((x * .8, y * .8, 0))) + .035 * noise.noise(V((x * 3, y * 3, 0)))))((u - .5) * (12 + (3 + 50 * v ** 2) * 1.7), 3 + 50 * v ** 2), 300, 160, gr, None, .001)
            felt = mat('felt', '#b8aa98', .95, 0, '#8c8078', 3); red = mat('red', '#a03c30', .9)
            for x, y, q in ((-9.5, 27, 1.5), (-13.5, 31, 1.6), (13, 26, 1.5), (18, 30, 1.7), (9, 33, 1.5)): loft('yurt', [(x, y, 0, 1.5 * q, 1.5 * q), (x, y, 1.1 * q, 1.5 * q, 1.5 * q), (x, y, 1.75 * q, .55 * q, .55 * q), (x, y, 1.85 * q, .5 * q, .5 * q)], felt, seg=18, n=1, smooth=False); tube('yb', [V((x + 1.53 * q * math.cos(a), y + 1.53 * q * math.sin(a), 1.02 * q)) for a in [i * tau / 18 for i in range(19)]], .07, red, None, 5, 1); box('dr', (x, y - 1.5 * q, .5 * q), (.6 * q, .1, 1.0 * q), red)
            for x, y, h in ((-6.4, 13.5, 3.4), (-7.6, 15, 4.1), (-5.4, 17, 3.3)):
                g = [V((x, y, 0)), V((x + .15, y, h * .5)), V((x + .05, y, h))]; tube('palm', g, .13, wood, None, 8, 6, .085); gn = mat('frond', '#5c7048', .8)
                for i in range(12): a = tau * i / 12 + x; d = V((math.cos(a), math.sin(a), 0)); cloth('fr', lambda u, v, d=d: tuple(g[2] + d * 1.25 * u + V((0, 0, .34 * math.sin(u * 2.2) - .60 * u * u)) + d.cross(V((0, 0, 1))) * (v - .5) * .30 * math.sin(min(1, u * 1.4 + .15) * math.pi * .9) + V((0, 0, -.10 * abs(v - .5) * 2))), 9, 4, gn, None, .01)
            for i in range(26): x = r.uniform(-7, 8); y = r.uniform(6, 20); q = r.uniform(.05, .16); rocky(lambda u, v: (x + q * math.cos(u * tau) * math.sin(v * 1.6), y + q * math.sin(u * tau) * math.sin(v * 1.6), q * .8 * math.cos(v * 1.6)), 8, 5, std, q * .5, 3, i)
        elif part == 'hulegu':
            stage(k, sm, .4, 1); lights(); e = group((2.80, 10.6, 0), 28, 1.06); point((1.0, 7.6, 2.9), 110, '#ffd0a0', .3); rd.rider('hulegu', f / N, e, A); tilt(e, 9 * A.wind - 3 * A.go + 6 * A.hurt, .75, .10 * A.hurt); catcher('#7c6656')
        elif part == 'flag':
            stage(k, sm, .6, 1, 576); lights(); e = group((5.05, 11.7, 0), 14, .92); banner(f, e, A); tilt(e, 3 * A.wind - 5 * A.go + 9 * A.hurt, 0); catcher('#7c6656')
        elif part == 'siege':
            stage(k, sm, .2, .8); lights(); e = group((1.30, 16.2, 0), 20, 1.0); engine(f, e, A); tilt(e, -1.5 * A.wind + 3 * A.kick + 3 * A.hurt, 0); catcher('#7c6656')
        else:
            stage(k, sm, .10, .70); lights(); point((-3.2, 8.2, 2.4), 90, '#ffd0a0', .3); e = group()
            for i, (x, y) in enumerate(((-1.95, 11.6), (-.72, 11.2), (-.55, 14.0))): q = group((x, y, 0), 30, .84, e); rd.rider('raider', (f + i * 3) / N, q, A); tilt(q, 5 * A.hurt, .75, .10 * A.hurt)
            catcher('#7c6656')
        shoot(f'{out}/{part}_{f}.png')
