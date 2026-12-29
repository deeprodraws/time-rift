# The Iron Caudillo, chapter 19: a strongman's statue come alive on its stone block in the town square.
# blender -b -P tools/blender/caudillo.py -- OUT part frames scale samples    parts: land | statue | king | riders | boat
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp; import rider as rd
N = 8

def statue(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); st = [mat('ps%d' % i, c, .95) for i, c in enumerate(('#c8a084', '#b08870', '#dcb898'))]; hot = mat('hot', '#ff9030', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe888', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); br = mat('brassr', '#f0bc54', .4, .4); r = random.Random(3)
    box('plin', (0, 0, .12), (3.5, 1.9, .24), st[1], e, bevel=.03)
    for j in range(2): [box('blk', (-1.18 + i * .59 + (.0 if j % 2 else 0), -.02, .40 + j * .33), (.575, 1.42, .315), st[r.randrange(3)], e, bevel=.02) for i in range(5)]
    box('plin', (0, 0, .99), (3.25, 1.7, .18), st[2], e, bevel=.03)
    c = V((0, -.80, .58)); C = lambda a, q, y=0: c + V((q * math.cos(a), y, q * math.sin(a)))      # a glowing medal set in the block
    for q0, q1, y, m, n in ((.30, .42, -.05, br, 12), (.001, .31, -.03, hot, 12)): vs = [C(i * tau / n, q0, y) for i in range(n)] + [C(i * tau / n, q1, y) for i in range(n)]; mesh('disc', vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, False, e)
    mesh('star', [c + V((0, -.10, 0))] + [c + V(((.28 if i % 2 == 0 else .12) * math.sin(i * tau / 10), -.08, (.28 if i % 2 == 0 else .12) * math.cos(i * tau / 10))) for i in range(10)], [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], hot2, False, e)
    q = group((.12, 0, 1.05), 0, 1.0, e); rd.rider('caudillo', .30 + .025 * math.sin(w), q, A); tilt(q, 9 * A.wind - 5 * A.go + 4 * A.hurt, .75, .06 * A.hurt - .10 * A.go); tilt

def lights():
    world('#8c7488', .9); sun((.80, .22, -.34), 4.8, '#ffd898', .03); sun((-.5, .6, -.4), 1.2, '#8c9cd8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 230, '#e8d0c8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffd098')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); tile = [mat('tl%d' % i, c, .95) for i, c in enumerate(('#c89878', '#b88468', '#d4a888'))]; dirt = mat('dirt', '#a87858', 1); wall = [mat('wl%d' % i, c, .95) for i, c in enumerate(('#ecd4b0', '#e0a878', '#d8c0b0', '#c8b088'))]; roof = mat('roof', '#b8543c', .95); dk = mat('dkw', '#4c3444', 1); lit = mat('litw', '#ffd070', .5, emit=1.2); trim = mat('trim', '#f4e8d0', .95); hill = mat('hill', '#7c6c94', 1); hill2 = mat('hill2', '#a48ca8', 1); snow = mat('snow', '#f4e8ec', 1); tr = mat('trk', '#6c4c38', .95); lf = mat('lf', '#3c7450', .9); lf2 = mat('lf2', '#6c9450', .9); iron = mat('lamp', '#3c3448', .6); hot = mat('bell', '#e8b450', .4)
            cloth('ground', lambda u, v: (lambda y: ((u - .5) * (12 + y * 1.8), y, 0))(3 + 60 * v ** 1.6), 20, 20, dirt, None, .001); y = 4.0; row = 0
            while y < 17: q = .8; row += 1; [box('til', (-11 + i * q + (row % 2) * .4, y, .02), (q * .96, .50, .05), tile[r.randrange(3)]) for i in range(28)]; y += .52
            sea = mat('sea', '#3c7c94', .2); cloth('sea', lambda u, v: (-90 + 86 * u, 30 + 110 * v ** 2, .05), 10, 10, sea, None, .001); box('quay', (-24, 29.8, .12), (40, .5, .30), trim); cloth('sea', lambda u, v: (-90 + 86 * u, 140 + v, .05), 10, 10, sea, None, .001)
            def peak(x, y, h, q, m, cap): n = 26; loft('mt', [(x, y, -1, q, 2), (x, y, h * .5, q * .55, 2), (x, y, h * .8, q * .22, 1), (x, y, h, q * .07, .5)], m, seg=12, n=2, smooth=False); cap and loft('mts', [(x, y - .6, h * .74, q * .29, 1.2), (x, y - .6, h * .82, q * .21, 1.1), (x, y - .6, h * 1.005, q * .072, .6)], snow, seg=12, n=1, smooth=False)
            for x, y, h, q, c in ((-20, 130, 27, 22, 1), (12, 140, 33, 26, 1), (44, 135, 29, 24, 1), (75, 140, 32, 26, 1), (-2, 120, 15, 17, 0), (28, 120, 17, 18, 0), (60, 118, 16, 18, 0)): peak(x, y, h, q, hill if not c else hill2, c)
            def house(x, y, w_, h, c):
                box('hs', (x, y, h / 2), (w_, 3, h), wall[c]); box('hst', (x, y - 1.55, h), (w_ * 1.03, .3, .22), trim); mesh('rf', [(x - w_ * .54, y - 1.9, h + .05), (x + w_ * .54, y - 1.9, h + .05), (x + w_ * .5, y + .4, h + 1.0), (x - w_ * .5, y + .4, h + 1.0)], [(0, 1, 2, 3)], roof, False); n = max(2, int(w_ / 1.4))
                for i in range(n): X0 = x - w_ / 2 + (i + .5) * w_ / n; loft('arch', [(X0, y - 1.52, 0, .36, .05), (X0, y - 1.52, h * .30, .36, .05), (X0, y - 1.52, h * .38, .22, .05), (X0, y - 1.52, h * .41, .02, .05)], dk, seg=6, n=1, side=(0, 1, 0), smooth=False); box('wn', (X0, y - 1.53, h * .72), (.44, .06, .78), lit if (i + c) % 3 == 0 else dk); box('bal', (X0, y - 1.72, h * .55), (.80, .3, .10), trim)
            house(1.6, 28, 5.6, 4.8, 0); house(16.8, 27, 6.6, 4.4, 2); house(23.6, 28, 6, 5, 1)
            # the church: a white front, two bell towers
            cx, cy = 11.0, 38; box('ch', (cx, cy, 3.3), (5.2, 4, 6.6), wall[2]); mesh('ped', [(cx - 2.7, cy - 2.1, 6.5), (cx + 2.7, cy - 2.1, 6.5), (cx, cy - 2.1, 8.0)], [(0, 1, 2)], trim, False); loft('door', [(cx, cy - 2.05, 0, .85, .05), (cx, cy - 2.05, 2.2, .85, .05), (cx, cy - 2.05, 2.9, .4, .05), (cx, cy - 2.05, 3.05, .03, .05)], dk, seg=6, n=1, smooth=False); disc_ = [V((cx + .62 * math.cos(a), cy - 2.1, 4.9 + .62 * math.sin(a))) for a in [i * tau / 10 for i in range(10)]]; mesh('rose', disc_, [tuple(range(10))], lit, False)
            for s in (-1, 1): X0 = cx + s * 3.3; box('ch', (X0, cy, 3.9), (1.9, 3.8, 7.8), wall[0]); box('chb', (X0, cy, 7.8), (2.1, 4.0, .25), trim); box('chb', (X0, cy, 6.0), (2.05, 3.9, .18), trim); box('wn', (X0, cy - 1.95, 6.9), (.8, .1, 1.2), dk); loft('blh', [(X0, cy - 2.0, 6.6, .3, .1), (X0, cy - 2.0, 7.1, .18, .1)], hot, seg=8, n=1); loft('cd', [(X0, cy - .4, 7.9, .95, .95), (X0, cy - .4, 8.5, .8, .8), (X0, cy - .4, 8.95, .3, .3), (X0, cy - .4, 9.2, .03, .03)], roof, seg=10, n=1, smooth=False)
            for i, (x, y, h) in enumerate(((-9.4, 24, 5.4), (-11.6, 27, 6.4), (-8.2, 29, 6.0), (12.9, 22, 4.8), (4.8, 24, 4.6))): palm(x, y, h, tr, (lf, lf2)[i % 2], i)
            for x in (-6.4, 4.2): tube('lp', [V((x, 19, 0)), V((x, 19, 3.0))], .08, iron, None, 6, 1); box('lpl', (x, 19, 3.2), (.34, .34, .46), lit); box('lpt', (x, 19, 3.48), (.44, .44, .08), iron)
        elif part == 'statue':
            stage(k, sm, .3, 1, 576); lights(); point((1.4, 7.4, 3.2), 120, '#ffe4c0', .4); e = group((2.95, 12.2, 0), 16, .90); statue(f, e, A); point((2.2, 9.8, .8), 10 + 90 * max(A.wind * .6, A.go), '#ffb050', .2); catcher('#c89878')
        elif part == 'king':
            stage(k, sm, .4, 1); lights(); base = dict(head='shako', arm='musket', hem=.56, coat2='#f0e8dc', trim='#f0c050', boot='#2c2430', legs='#f0ece4', hair='#4c3020'); L = [dict(base, id='a', coat='#4c68b0'), dict(base, id='b', coat='#4c68b0', seed=5, beard=1)]
            pp.ranks(L, [(0, 3.2, 9.8), (1, 3.85, 9.5), (0, 4.5, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#c89878')
        elif part == 'riders':
            stage(k, sm, .2, 1); lights(); e = group()
            for i, (x, y) in enumerate(((-1.15, 13.6), (.55, 15.0))): q = group((x, y, 0), 30, .90, e); rd.rider('gaucho', (f + i * 3) / N, q, A); tilt(q, 5 * A.wind - 2 * A.go + 5 * A.hurt, .75, .10 * A.hurt)
            catcher('#c89878')
        else:
            stage(k, sm, 0, .6); lights(); e = group((-9.6, 37, .05), 10, 1.30); steamer(e, f, N, A, dict(hull='#ece0cc', hull2='#3c7c6c', fun='#d05c40', flag='#3c5ca8', up='#f0d8a8')); e.rotation_euler.x = .012 * math.sin(T) + .06 * A.hurt + .03 * A.kick; g_ = mesh('gq', [(-60, 5, .10), (60, 5, .10), (60, 35.6, .10), (-60, 35.6, .10)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True
        shoot(f'{out}/{part}_{f}.png')
