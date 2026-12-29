# The Iron Warden, chapter 26: a giant steel guard tower standing on four legs beside a guarded wall, on a snowy night.
# blender -b -P tools/blender/warden.py -- OUT part frames scale samples    parts: land | tower | wall | missile | guards
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
from architect import slab, taper
N = 8

def tower(f, e, A):
    # four braced legs, a box of a head with one great searchlight, and two heavy gun arms
    w = tau * f / N; on = max(A.go, A.wind * .6); st = mat('w1', '#7c8ca0', .6, .25); st2 = mat('w2', '#54647c', .6, .25); st3 = mat('w3', '#a4b4c0', .55, .25); dk = mat('w4', '#242838', .9); rst = mat('w5', '#8c5c50', .9); sn = mat('snow', '#e4ecf4', .95); gl = mat('w6', '#ffd890', .4, emit=1.3); con = mat('w7', '#84848c', .95); wire = mat('wire', '#a89c98', .6)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on)
    L = {(-1, -1): None, (1, -1): None, (-1, 1): None, (1, 1): None}
    for sx, sy in L:
        a = V((sx * 1.12, sy * .82, .18)); b = V((sx * .66, sy * .50, 2.02)); tube('leg', [a, b], .15, st if sy < 0 else st2, e, 4, 1); taper('ft', (sx * 1.14, sy * .84, 0), (.74, .62), (.44, .40), .28, con, e); box('sn', (sx * 1.14, sy * .84, .30), (.46, .42, .05), sn, e); [box('riv', (a.lerp(b, q).x, a.lerp(b, q).y - .15, a.lerp(b, q).z), (.06, .05, .06), st3, e) for q in (.25, .5, .75)]
    P = lambda sx, sy, q: V((sx * 1.12, sy * .82, .18)).lerp(V((sx * .66, sy * .50, 2.02)), q)
    for q0, q1 in ((.12, .55), (.55, .97)):
        for s in (-1, 1): tube('br', [P(-s, -1, q0), P(s, -1, q1)], .05, st2, e, 4, 1)
        tube('br', [P(-1, -1, q1), P(1, -1, q1)], .06, st, e, 4, 1); tube('br', [P(-1, 1, q0), P(-1, -1, q1)], .05, st2, e, 4, 1)
    [box('rg', (.02, -.98 + .06 * i, .30 + i * .24), (.46, .05, .05), rst, e) for i in range(7)]; [tube('ld', [V((x, -.99, .1)), V((x, -.58, 1.95))], .03, rst, e, 4, 1) for x in (-.2, .24)]
    b = group((0, 0, 2.02 - .05 * A.kick), 0, 1, e); b.rotation_euler.z = .05 * math.sin(w) - .10 * A.wind + .06 * A.go
    box('dck', (0, 0, .06), (2.35, 1.95, .14), st2, b, bevel=.02); [box('rst', (x, -.95, .32), (.05, .05, .42), st, b) for x in (-1.12, -.56, 0, .56, 1.12)]; box('ral', (0, -.95, .50), (2.3, .05, .05), st, b)
    taper('cab', (0, 0, .13), (1.72, 1.36), (1.96, 1.54), 1.16, st, b); box('bnd', (0, -.72, .26), (1.70, .10, .12), st2, b); box('bnd', (0, -.79, 1.20), (1.92, .10, .12), st2, b); [box('riv', (x, -.86, 1.20), (.06, .05, .06), st3, b) for x in (-.85, -.5, .5, .85)]
    for x in (-.78, .80): box('win', (x, -.76, .74), (.20, .06, .46), gl, b, (.10, 0, 0)); box('wb', (x, -.80, .74), (.04, .05, .48), dk, b, (.10, 0, 0))
    taper('rof', (0, 0, 1.29), (2.36, 1.92), (.70, .56), .38, st2, b); taper('rsn', (-.02, -.02, 1.36), (2.10, 1.70), (.60, .48), .36, sn, b); box('eav', (0, -.94, 1.29), (2.36, .08, .10), st3, b); tube('mst', [V((.5, .1, 1.55)), V((.5, .1, 2.05))], .035, dk, b, 4, 1)
    # the searchlight
    c = (0, -.90, .72); ov.disc(b, c, .40, .55, -.16, .16, dk, 14); ov.disc(b, c, .52, .58, -.18, -.10, st3, 14); ov.disc(b, c, .001, .42, -.08, .06, hot, 14); ov.disc(b, c, .001, .23, -.11, .06, hot2, 12); [box('gr', (c[0] + q, c[1] - .12, c[2]), (.05, .04, 2 * math.sqrt(.40 ** 2 - q * q)), dk, b) for q in (-.15, .15)]
    # heavy arms: a shoulder, an upper arm hanging down, and a long gun in place of a hand
    for s in (-1, 1):
        a = group((s * 1.12, -.30 if s < 0 else .1, .92), 0, 1, b); box('sho', (0, 0, 0), (.50, .72, .56), st3, a, bevel=.05); k = 1 if s < 0 else .6
        a.rotation_euler.y = math.radians(3 * math.sin(w + s) + 26 * A.wind * k - 20 * A.go * k + 14 * A.kick * k - 6 * A.hurt); box('uar', (-.04, 0, -.42), (.30, .40, .62), st2, a); g_ = group((-.06, 0, -.78), 0, 1, a); g_.rotation_euler.y = math.radians(-8 * A.wind * k + 30 * A.go * k - 34)
        box('elb', (0, 0, 0), (.40, .50, .40), st, g_, bevel=.04); box('hsg', (-.42, 0, .02), (.62, .40, .36), st3, g_, bevel=.03); [tube('brl', [V((-.70 + .10 * A.kick, y, z)), V((-1.36 + .10 * A.kick, y, z))], .062, dk, g_, 7, 1) for y, z in ((-.10, .08), (.10, .08), (0, -.08))]; box('mz', (-1.30 + .10 * A.kick, 0, .02), (.08, .32, .28), st2, g_)
        if A.go > .8 and s < 0: loft('fire', [(-q, 0, .02, k_, k_) for q, k_ in ((1.36, .06), (1.54, .24), (1.78, .16), (2.0, .01))], mat('fire', '#ffe080', .4, emit=3), seg=7, n=1, parent=g_, smooth=False)
    # coils of wire round the deck
    for x0 in (-1.0, -.35, .35, 1.0): n = 9; tube('coil', [V((x0 + .28 * math.cos(a), -1.02, .16 + .15 * math.sin(a))) for a in [i * tau / n for i in range(n + 1)]], .018, wire, b, 4, 1)

def wall(e, f, A):
    # concrete slabs side by side with a round pipe along the top; on the attack they lurch toward us and one cracks
    w = tau * f / N; con = [mat('cw%d' % i, c, .95) for i, c in enumerate(('#a4a8ac', '#94989c', '#b0b0b0'))]; dk = mat('cwd', '#5c6068', .95); pip = mat('cwp', '#c0c0bc', .9); wire = mat('wire', '#a89c98', .6); sn = mat('snow', '#e4ecf4', .95); st = mat('cws', '#4c5464', .7, .2); P = [mat('pt%d' % i, c, .95) for i, c in enumerate(('#b86c5c', '#5c8ca0', '#c0a058'))]; r = random.Random(5)
    for i in range(5):
        x = -2.9 + i * 1.22; g = group((x, .02 * (i % 2), 0), 0, 1, e); lean = [.3, 1, .5, 1.2, .2][i]; g.rotation_euler = (math.radians(9 * A.go * lean - 4 * A.wind * lean + 5 * A.hurt * lean + .6 * math.sin(w + i)), math.radians((2.5 if i % 2 else -2.5) * (A.go + A.hurt) * lean), 0)
        taper('pan', (0, 0, 0), (1.18, .42), (1.18, .24), 2.35, con[i % 3], g, .02); box('sea', (.59, -.16, 1.2), (.05, .06, 2.2), dk, g); loft('pip', [(-.60, 0, 2.42, .19, .19), (.60, 0, 2.42, .19, .19)], pip, seg=9, n=1, parent=g, smooth=False); box('psn', (0, 0, 2.60), (1.12, .22, .05), sn, g)
        [crag((r.uniform(-.4, .4), -.20 + .03 * z, z), r.uniform(.07, .13), dk, g, i * 3 + q, (1.3, .2, 1), 9) for q, z in enumerate((r.uniform(.4, .9), r.uniform(1.1, 2.0)))]
    # painted marks people left on the western side
    for i, (x, z, a, c) in enumerate(((-2.7, 1.25, .5, 0), (-2.35, 1.45, -.6, 0), (-1.55, 1.2, 0, 1), (-1.3, 1.5, 1.2, 1), (-.25, 1.35, .3, 2), (.05, 1.15, -.4, 2), (1.2, 1.4, .8, 0), (1.45, 1.2, -.2, 1))): box('pt', (x, -.225 + .02 * z - .09 * (1 - z / 2.35) - .24 * A.go * .3, z), (.62, .03, .20), P[c], e, (0, a, 0))
    for x in (-3.3, -1.6, .1, 1.8, 2.45): tube('ps', [V((x, .3, 0)), V((x, .3, 3.1))], .04, st, e, 4, 1); tube('pa', [V((x, .3, 3.05)), V((x, -.05, 3.35))], .035, st, e, 4, 1)
    for z, y in ((2.85, .3), (3.08, .28), (3.33, -.04)): tube('wr', [V((-3.3 + i * .575, y, z + .04 * math.sin(i * 1.7))) for i in range(11)], .016, wire, e, 4, 1)

def missile(e, f, A):
    # a long launcher truck, six wheels a side, with one rocket on a lifting cradle
    w = tau * f / N; gr = mat('mt1', '#6c7c5c', .75); gr2 = mat('mt2', '#505c48', .75); gr3 = mat('mt3', '#8c9c74', .75); dk = mat('mtd', '#282c34', .9); rk = mat('mr1', '#d8dcd8', .7); rk2 = mat('mr2', '#a8b0b4', .7); red = mat('mr3', '#c05848', .75); gl = mat('mtg', '#80a0b8', .4); lamp = mat('lmp', '#ffe0a0', .4, emit=1.2); fire = mat('fire2', '#ffd070', .4, emit=3 * on_(A))
    b = group((0, 0, .012 * math.sin(w * 2)), 0, 1, e); box('ch', (.1, 0, .62), (3.7, .92, .22), gr2, b, bevel=.02)
    for x in (-1.35, -.45, .45, 1.35):
        for s in (-1, 1): ov.disc(e, (x, s * .50, .34), .001, .34, -.13, .13, dk, 12); ov.disc(e, (x, s * .50 - .15 * (s < 0), .34), .001, .15, -.03, .05, gr3, 8)
    taper('cab', (-1.45, 0, .70), (.98, 1.0), (.80, .92), .74, gr, b); box('wn', (-1.42, -.50, 1.18), (.46, .05, .28), gl, b, (.05, 0, 0)); box('wf', (-1.93, 0, 1.18), (.05, .70, .26), gl, b, (0, .12, 0)); box('gdl', (-1.98, 0, .74), (.10, .98, .22), gr2, b); [box('lp', (-2.04, s * .34, .80), (.05, .15, .13), lamp, b) for s in (-1, 1)]; box('bx', (.55, -.44, .84), (1.6, .14, .24), gr, b); [box('bxl', (x, -.52, .84), (.06, .03, .20), gr2, b) for x in (0, .4, .8, 1.2)]
    # cradle and rocket hinge at the back and tip up on the attack
    c = group((1.40, 0, 1.02), 0, 1, b); up = 4 + 1.0 * math.sin(w) + 14 * A.wind + 30 * A.go - 2 * A.hurt; c.rotation_euler.y = math.radians(up); [box('cr', (-1.35, s * .24, -.02), (2.9, .09, .13), gr3, c) for s in (-1, 1)]; [box('ct', (x, 0, 0), (.14, .62, .20), gr2, c) for x in (-2.4, -1.3, -.3)]
    slide = -.55 * A.go; q = .24; loft('rk', [(.10 + slide, 0, .28, q, q), (-2.35 + slide, 0, .28, q, q)], rk, seg=10, n=1, parent=c, smooth=False); loft('rn', [(-2.35 + slide, 0, .28, q, q), (-2.65 + slide, 0, .28, q * .74, q * .74), (-2.98 + slide, 0, .28, .02, .02)], red, seg=10, n=1, parent=c, smooth=False); [loft('rb', [(x + slide, 0, .28, q + .012, q + .012), (x - .10 + slide, 0, .28, q + .012, q + .012)], m, seg=10, n=1, parent=c, smooth=False) for x, m in ((-2.0, rk2), (-1.0, red), (-.3, rk2))]
    for y, z in ((-1, 0), (0, 1), (1, 0)): slab('fn', [(.16 + slide, .28 + z * .2), (-.36 + slide, .28 + z * .2), (.0 + slide, .28 + z * .56), (.16 + slide, .28 + z * .56)], -.03, .03, red, c) if z else mesh('fnh', [(.16 + slide, y * .2, .28), (-.36 + slide, y * .2, .28), (.0 + slide, y * .54, .28), (.16 + slide, y * .54, .28)], [(0, 1, 2, 3)], red, False, c)
    if A.go > .5: loft('fl', [(.12 + slide, 0, .28, .16, .16), (.40 + slide, 0, .28, .24, .24), (.80 + slide, 0, .28, .02, .02)], fire, seg=7, n=1, parent=c, smooth=False)
    tube('ram', [V((.35, 0, .72)), c.matrix_basis @ V((-.95, 0, -.05))], .06, rk2, b, 6, 1)
def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#5c6c94', .85); sun((.75, .30, -.42), 3.0, '#ffe4c0', .05); sun((-.5, .6, -.4), 1.4, '#7ca0d8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 230, '#c0d0ec'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#a8c0f0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(9); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); sn = mat('gsn', '#b8c8e0', .95); sn2 = mat('gsn2', '#94a8c8', .95); cb = [mat('cb%d' % i, c, .95) for i, c in enumerate(('#5c6480', '#6c7490', '#505870'))]; far = [mat('cf%d' % i, c, 1) for i, c in enumerate(('#4c5478', '#3c4468'))]; win = mat('cw', '#f0c878', .9, emit=.9); dkw = mat('cwk', '#343c5c', .9); rf = mat('rf', '#a8b8d4', .95)
            hs = lambda x, y: .06 * noise.noise(V((x * .5, y * .7, 0)))
            cloth('ground', lambda u, v: (lambda y: ((u - .5) * (14 + y * 1.6), y, hs((u - .5) * 40, y)))(3 + 40 * v * v), 170, 90, sn, None, .001)
            # trodden cobbles showing through the snow
            for i in range(230):
                y = r.uniform(4.2, 13); x = r.uniform(-7.5, 7.5); m = noise.noise(V((x * .30, y * .5, 3)))
                if m > .02: box('cob', (x, y, .035 + hs(x, y)), (r.uniform(.24, .42), r.uniform(.16, .26), .08), cb[r.randrange(3)], None, (0, 0, r.uniform(-.1, .1)), .02)
            for i in range(26): x = r.uniform(-8, 8); y = r.uniform(5, 15); loft('drf', [(x - .5, y, .02, .05, .02), (x, y, .05, .25, .07), (x + .5, y, .02, .05, .02)], sn2, seg=8, n=2)
            # tall plain flats beyond the wall, a few windows lit
            for row, (y, m, lo, hi) in enumerate(((95, far[0], 13, 22), (62, far[1], 6, 11))):
                x = -y * .62
                while x < y * .62:
                    q = r.uniform(8, 13) if row else r.uniform(7, 12); h = r.uniform(lo, hi); box('flt', (x + q / 2, y, h / 2), (q, 4, h), m); box('rfs', (x + q / 2, y - .2, h + .15), (q + .3, 4.4, .4), rf); nx = int(q / 1.5)
                    [box('wn', (x + (a + .7) * q / (nx + .4), y - 2.1, 1.4 + c_ * 1.9), (q / nx * .42, .1, .9), win if r.random() < .16 else dkw) for a in range(nx) for c_ in range(int((h - 1) / 1.9))]; x += q + r.uniform(.8, 4)
            # lamp posts in the empty strip
            for x in (-7.5, 0.2, 8.2): tube('lp', [V((x, 24, 0)), V((x, 24, 4.6)), V((x - .7, 24, 4.9))], .07, dkw, None, 5, 2); box('lh', (x - .9, 24, 4.84), (.5, .24, .12), mat('lmpp', '#ffe4a0', .4, emit=4))
        elif part == 'tower':
            stage(k, sm, .2, 1, 600); lights(); point((1.2, 8.8, 3.0), 160, '#ffe8c8', .5); e = group((2.35 + .10 * A.hurt, 14.0, 0), 12, 1.0); tower(f, e, A); tilt(e, -1.4 * A.hurt, 0); point((1.8, 11.2, 2.4), 14 + 130 * on_(A), '#ff9850', .2); catcher('#b8c8e0')
        elif part == 'wall':
            stage(k, sm, 0, .6); lights(); e = group((-4.0, 17.2, 0), 6, 1.0); wall(e, f, A); catcher('#b8c8e0')
        elif part == 'missile':
            stage(k, sm, .1, .65); lights(); e = group((-1.15 + .10 * A.kick + .08 * A.hurt, 11.2, 0), 14, .84); missile(e, f, A); tilt(e, 1.6 * A.hurt, 1.1); point((.6, 9.6, 1.0), 90 * A.go, '#ffc060', .2); catcher('#b8c8e0')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='fur', arm='musket', hem=.42, trim='#6c4838', boot='#282430', legs='#4c5464', hair='#6c4830'); L = [dict(base, id='a', coat='#8c8468', coat2='#5c5848'), dict(base, id='b', coat='#74785c', coat2='#50543c', beard=1, seed=5), dict(base, id='c', coat='#8c7c60', coat2='#645840', seed=7)]
            pp.ranks(L, [(0, 3.35, 9.8), (1, 4.02, 9.5), (2, 4.65, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#b8c8e0')
        shoot(f'{out}/{part}_{f}.png')
