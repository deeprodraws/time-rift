# The Endless Stalemate, chapter 22: a huge riveted war tank bogged down between the trenches.
# blender -b -P tools/blender/stalemate.py -- OUT part frames scale samples    parts: land | tank | peace | trench | allies
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
N = 8; OUT_ = [(-3.05, 1.55), (-2.35, 2.35), (-1.6, 2.52), (1.1, 2.40), (2.7, 1.62), (3.0, 1.15), (2.6, .55), (1.5, .08), (-1.3, .06), (-2.5, .70)]

def slab(n, pts, y0, y1, m, e): k = len(pts); return mesh(n, [(x, y, z) for y in (y0, y1) for x, z in pts], [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], m, False, e)
def round_(pts, step, off):      # points spaced evenly along a closed outline, with the way it runs
    P = [V((x, 0, z)) for x, z in pts]; L = [(P[(i + 1) % len(P)] - P[i]).length for i in range(len(P))]; T = sum(L); n = int(T / step); out = []
    for j in range(n):
        s = ((j + off) / n * T) % T; i = 0
        while s > L[i]: s -= L[i]; i += 1
        d = (P[(i + 1) % len(P)] - P[i]).normalized(); out.append((P[i] + d * s, d))
    return out

def tank(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); st = [mat('tk%d' % i, c, .75) for i, c in enumerate(('#7c8060', '#686c54', '#8c8c68'))]; dk = mat('tkd', '#3c3c44', .8); rst = mat('rust', '#a06840', .9); trk = mat('trk', '#5c5450', .8); trk2 = mat('trk2', '#a08c70', .9); riv = mat('riv', '#a8a880', .7); mud = mat('mudb', '#6c5040', 1); r = random.Random(4)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); fire = mat('fire', '#ffe080', .4, emit=3 * A.go)
    roll = (.35 * A.wind - 1.4 * A.go) if A.on else 0
    ins = [(x * .90, 1.25 + (z - 1.25) * .84) for x, z in OUT_]
    for s in (-1, 1):
        y0, y1 = sorted((s * 1.05, s * 1.62)); slab('frame', OUT_, y0, y1, dk, e); slab('side', ins, y0 - .05, y1 + .05, st[0], e)
        for p, d in round_(OUT_, .30, roll):
            a = -math.atan2(d.z, d.x); n_ = V((-d.z, 0, d.x)); c = p - n_ * .0; b = box('link', (c.x, s * 1.335, c.z), (.24, .70, .12), trk, e, (0, a, 0)); box('lug', tuple(V((c.x, s * 1.335, c.z)) + n_ * (.07 if n_.dot(p - V((0, 0, 1.25))) > 0 else -.07)), (.07, .72, .07), trk2, e, (0, a, 0))
    # plate seams, rivets and mud on the near side
    y = -1.69; [box('seam', (x, y, 1.3), (.05, .04, 1.86 - abs(x) * .16), st[1], e) for x in (-1.75, -.98, .78, 1.65)]; box('plate', (1.22, y, 1.62), (.78, .04, .50), st[2], e); box('plate', (-1.37, y, .82), (.68, .04, .50), rst, e)
    for x in (-1.85, -1.65, -1.08, .68, .88, 1.55, 1.75): [box('riv', (x, y - .03, z), (.07, .05, .07), riv, e) for z in (.55, .85, 1.15, 1.45, 1.75, 2.0) if abs(x) < 1.7 or .7 < z < 1.9]
    for i in range(22): x = r.uniform(-2.0, 2.0); crag((x, y, r.uniform(.22, .55) + abs(x) * .1), r.uniform(.07, .17), mud, e, i, (1.4, .4, 1), 9)
    # hull and cab between the tracks
    box('hull', (-.1, 0, 1.45), (4.6, 2.1, 1.7), st[1], e); box('cab', (-1.55, 0, 2.62), (1.15, 1.7, .75), st[0], e, bevel=.03); box('cabt', (-1.55, 0, 3.02), (1.25, 1.8, .08), st[2], e); box('slit', (-2.14, 0, 2.72), (.05, 1.1, .13), dk, e); box('slit', (-1.55, -.86, 2.72), (.5, .05, .13), dk, e); [box('riv', (x, -.87, 2.42), (.07, .05, .07), riv, e) for x in (-2.0, -1.7, -1.4, -1.1)]
    [tube('pipe', [V((.3, q, 2.3)), V((.3, q, 2.95)), V((.9, q, 3.0)), V((1.5, q, 2.55))], .09, rst, e, 7, 2) for q in (-.45,)]
    box('beam', (.75, 0, 2.62), (.34, 3.5, .20), mat('bm', '#9c7450', .95), e, (0, .05, 0)); [tube('chain', [V((.75, q, 2.75)), V((.95, q, 2.40))], .035, dk, e, 5, 1) for q in (-1.3, 1.3)]
    # the gun house on its side
    g = group((-1.32 + .10 * A.kick, -1.72, 1.46), 0, 1, e); mesh('spon', [(x, y_, z) for z in (-.46, .42) for x, y_ in ((-.52, 0), (-.40, -.55), (.20, -.62), (.56, 0))], [(0, 1, 2, 3), (7, 6, 5, 4)] + [(i, 4 + i, 4 + (i + 1) % 4, (i + 1) % 4) for i in range(4)], st[2], False, g); [box('riv', (x, -.63, z), (.06, .05, .06), riv, g) for x in (-.3, .1) for z in (-.34, .30)]
    d = V((-.98, -.18, .10 + .12 * A.kick)).normalized(); o = V((-.42, -.30, .02)); tube('gun', [o - d * .1, o + d * .5], .17, st[1], g, 8, 1); tube('gun', [o + d * .4, o + d * 1.55], .10, dk, g, 8, 1); tube('gun', [o + d * 1.42, o + d * 1.62], .14, dk, g, 8, 1)
    if A.go > .8: loft('fire', [tuple(o + d * q) + (k, k) for q, k in ((1.62, .10), (1.85, .34), (2.15, .26), (2.45, .02))], fire, seg=7, n=1, parent=g, smooth=False)
    # the open engine door
    c = (.02, -1.70, 1.36); ov.disc(e, c, .46, .62, -.10, .06, dk, 16); ov.disc(e, c, .001, .47, -.02, .04, hot, 14); ov.disc(e, c, .001, .24, -.05, .02, hot2, 12); [box('riv', (c[0] + .54 * math.cos(a), -1.82, c[2] + .54 * math.sin(a)), (.08, .05, .08), riv, e) for a in [i * tau / 8 for i in range(8)]]; [box('bar', (c[0] + q, -1.78, c[2]), (.05, .04, 2 * math.sqrt(.45 ** 2 - q * q)), dk, e) for q in (-.22, 0, .22)]

def trench(f, N, A):
    e = group(); bag = [mat('bg%d' % i, c, .95) for i, c in enumerate(('#c4a87c', '#b89c72', '#ceb286'))]; wd = mat('twd', '#7c5c44', .95); iron = mat('tir', '#444c5c', .4, .4); wire = mat('wr', '#8c7c78', .6); r = random.Random(8); fire = mat('fire2', '#ffe080', .4, emit=3 * A.go)
    pro = [pp.man(dict(id='t%d' % i, head='kettle', arm='musket', coat=c, coat2='#5c5444', legs='#6c6048', trim='#8c7450', boot='#30282c', steel='#8c9080', hem=.55, seed=i + 2), tau * f / N, A) for i, c in enumerate(('#a08c5c', '#8c7c58'))]
    for k, x, y in ((0, -.85, .70), (1, .85, .80)): c = copy(pro[k], (x, y, .0), 24, 1); tilt(c, 9 * A.hurt - 4 * A.go, 0, .06 * A.wind - .1 * A.go); c.parent = e
    for p in pro: [setattr(q, 'hide_render', True) for q in kids(p)]
    for row in range(3):
        n = 6 - row // 2
        for i in range(n):
            x = -1.45 + (i + .5 * (row % 2)) * .58; y = .10 + .05 * (x * x); z = .15 + row * .26
            loft('bag', [(x - .30, y, z, .06, .05), (x - .22, y, z, .19, .14), (x + .22, y, z, .19, .14), (x + .30, y, z, .06, .05)], bag[(i + row) % 3], seg=8, n=1, parent=e, smooth=False)
    # the machine gun rests in the gap
    k = .07 * A.kick; p = V((.02 + k, -.10, 1.02)); d = V((-1, -.22, .03)).normalized(); tube('mg', [p, p + d * .55], .10, iron, e, 8, 1); tube('mg', [p + d * .5, p + d * .95], .045, iron, e, 6, 1); box('mgb', tuple(p - d * .18), (.40, .16, .22), iron, e, (0, 0, .2)); box('belt', tuple(p + V((.0, -.20, -.10))), (.16, .30, .05), mat('blt', '#e0b850', .4, .3), e)
    if A.go > .8: loft('fire', [tuple(p + d * q) + (s, s) for q, s in ((.95, .05), (1.12, .20), (1.32, .13), (1.5, .01))], fire, seg=7, n=1, parent=e, smooth=False)
    # posts and barbed wire in front
    P = [V((x, -.75 + .1 * (i % 2), 0)) for i, x in enumerate((-1.75, -.55, .65, 1.85))]
    for i, q in enumerate(P): tube('post', [q, q + V((.06 * (-1) ** i, 0, .74))], .045, wd, e, 5, 1)
    for a, b in zip(P, P[1:]):
        for z in (.26, .60): m_ = (a + b) / 2 + V((0, 0, z - .09)); pts = [a + V((0, -.05, z)), m_, b + V((0, -.05, z))]; tube('wire', pts, .016, wire, e, 4, 4); [box('barb', tuple(a.lerp(b, t) + V((0, -.05, z - .30 * t * (1 - t)))), (.03, .03, .13), wire, e, (0, .6, 0)) for t in (.2, .4, .6, .8)]
    return e

def lights():
    world('#8c7c80', .85); sun((.80, .22, -.34), 4.6, '#ffc890', .03); sun((-.5, .6, -.4), 1.2, '#8c94c0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#dcd0c8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffb880')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); mud = [mat('md%d' % i, c, 1) for i, c in enumerate(('#7c6450', '#6c5444', '#8c7458'))]; far = mat('far', '#9c8c80', 1); far2 = mat('far2', '#b4a498', 1); wood = mat('wd', '#54443c', .95); wl = mat('ruin', '#b8a48c', .95); wl2 = mat('ruin2', '#94806c', .95); dk = mat('dkw', '#4c4044', .9); wat = mat('wat', '#a8a4a0', .10); wire = mat('wr', '#6c5c58', .8)
            pits = [(-2.6, 7.2, .55), (1.1, 6.4, .5), (3.6, 8.3, .6), (-5.4, 11.6, .8), (6.6, 12.5, .9), (-1.2, 17.5, 1.2), (5.5, 19, 1.2), (-8, 19, 1.3)]
            def gnd(u, v):
                y = 3 + 60 * v ** 2; x = (u - .5) * (14 + y * 1.6); z = .10 * noise.fractal(V((x * .6, y * .6, 2)), .8, 2, 4)
                for a, b, q in pits: d = math.hypot(x - a, (y - b)) / q; z += .16 * math.exp(-(d - 1.25) ** 2 * 6) - .34 * max(0, 1 - d * d)
                return (x, y, z - .05)
            cloth('ground', gnd, 220, 160, mud[0], None, .001)
            for a, b, q in pits: mesh('pool', [(a, b, -.17)] + [(a + q * .8 * math.cos(i * tau / 14), b + q * .8 * math.sin(i * tau / 14), -.17) for i in range(14)], [(0, 1 + i, 1 + (i + 1) % 14) for i in range(14)], wat, False)
            for i in range(70): x = r.uniform(-9, 9); y = r.uniform(4.4, 20); q = r.uniform(.04, .14) * (1 + y * .03); crag((x, y, q * .2), q, mud[i % 3], None, i, (1.3, 1, .7), 8)
            def ridge(y, z, m, sd): n = 120; vs = [(-90 + 180 * i / n, y, -2) for i in range(n + 1)] + [(-90 + 180 * i / n, y + 2, .4 + z * (.5 + .6 * noise.noise(V((i * .06, sd, 0))))) for i in range(n + 1)]; mesh('rg', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            ridge(75, 5, far2, 3); ridge(56, 2.6, far, 8)
            # splintered trees, a ruined village church, lines of wire on stakes
            for x, y, h, s_ in ((-13, 30, 5.5, 1), (-10.5, 34, 7, 2), (-3.4, 36, 6, 3), (2.6, 33, 5, 4), (13.5, 30, 6.4, 5), (17, 34, 7, 6), (-19, 36, 7, 8)): tube('trunk', [V((x, y, 0)), V((x + .1, y, h * .3)), V((x - .1, y, h * .55))], .26, wood, None, 6, 2, .15); shard((x - .1, y, h * .5), (x + .1, y, h * .72), .15, wood, None, s_); [tube('stub', [V((x, y, h * q)), V((x + s1 * .7, y, h * q + .5))], .07, wood, None, 5, 1, .02) for q, s1 in ((.36, 1), (.46, -1))]
            for y in (22, 27):
                X_ = [-16 + i * 2.1 for i in range(17)]; [tube('stk', [V((x, y, 0)), V((x + .1, y, .95))], .05, wood, None, 5, 1) for x in X_]; [tube('wr', [V((a, y, z)), V(((a + b) / 2, y, z - .18)), V((b, y, z))], .022, wire, None, 4, 2) for a, b in zip(X_, X_[1:]) for z in (.45, .85)]
        elif part == 'tank':
            stage(k, sm, .2, 1, 600); lights(); point((1.0, 8.6, 3.0), 150, '#ffe0c0', .5); e = group((1.95 - .28 * A.go + .12 * A.wind + .10 * A.hurt, 13.9 - .14 * A.go + .06 * A.wind, -.14), 24, 1.13); tank(f, e, A); tilt(e, 1.0 * math.sin(T) * .35 + 3 * A.kick - 1.5 * A.wind - 3 * A.hurt, 1.5); point((1.9, 11.0, 1.6), 14 + 130 * max(A.wind * .6, A.go), '#ff9850', .2); catcher('#7c6450')
        elif part == 'peace':
            # the peacemakers at their long table, in front of a palace window left standing
            stage(k, sm, 0, .5); lights(); e = group((-4.9, 15.6, 0), 8, 1.06); gilt = mat('gilt', '#e8b850', .4, .3); wl = mat('pal', '#e4d4bc', .9); wl2 = mat('pal2', '#b8a490', .9); gls = mat('gls', '#7c90a8', .3); grn = mat('baize', '#3c7c5c', .95); pap = mat('pap', '#f8ecd0', .9); wd = mat('pwd', '#7c4c38', .8)
            slab('wall', [(-2.0, 0), (1.95, 0), (1.95, 1.3), (1.6, 1.9), (1.75, 2.3), (1.2, 2.55), (.9, 3.05), (.2, 2.9), (-.3, 3.25), (-1.0, 3.0), (-1.4, 2.3), (-1.75, 2.1), (-2.0, 1.5)], .75, 1.0, wl, e)
            for x in (-1.12, 0, 1.12): box('wf', (x, .72, 1.35), (.92, .06, 2.0), gilt, e); box('wg', (x, .68, 1.35), (.80, .06, 1.88), mat('panel', '#f4e4cc', .9), e)
            [box('wf', (x, .70, 1.4), (.14, .10, 2.3), wl2, e) for x in (-1.72, -.56, .56, 1.72)]
            box('step', (0, 0, .07), (4.0, 2.0, .16), wl2, e); base = dict(head='top', arm='paper', hem=.42, trim='#e8dcc8', boot='#201c28', legs='#4c4858'); L = [dict(base, id='a', coat='#3c4068', coat2='#e8dcd0', hair='#e4dcd4', beard=1), dict(base, id='b', coat='#6c4458', coat2='#d8c8c0', hair='#6c4c38', seed=5), dict(base, id='c', coat='#38586c', coat2='#e0d8c8', hair='#b8a898', seed=7)]
            q = pp.ranks(L, [(0, -1.10, .30), (1, 0, .36), (2, 1.10, .30)], f, N, A, 60, .98); q.parent = e; q.location.z = .15
            box('table', (0, -.42, .62), (3.5, .62, .10), wd, e); box('cloth', (0, -.74, .42), (3.5, .05, .52), grn, e); box('cloth', (0, -.42, .69), (3.52, .66, .05), grn, e); box('fring', (0, -.77, .17), (3.5, .04, .07), gilt, e); [box('sheet', (x, -.48 + .06 * math.sin(i), .73), (.34, .26, .03), pap, e, (0, 0, i * .5)) for i, x in enumerate((-1.4, -.75, -.1, .6, 1.3))]
            tilt(e, 2.5 * A.hurt, 0); catcher('#7c6450')
        elif part == 'trench':
            stage(k, sm, .1, .65); lights(); e = trench(f, N, A); e.location = (-1.05 + .06 * A.hurt, 10.9, -.03); e.rotation_euler = (0, 0, math.radians(6)); e.scale = (.86,) * 3; point((-1.7, 9.6, 1.2), 90 * A.go, '#ffc060', .2); catcher('#7c6450')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(arm='musket', hem=.50, boot='#2c2428', hair='#6c4c34', steel='#a0a498'); L = [dict(base, id='a', head='kettle', coat='#5c78a4', coat2='#3c5078', legs='#a04848', trim='#d0a860'), dict(base, id='b', head='flat', coat='#a48c5c', coat2='#8c7448', legs='#8c7850', trim='#6c4c34', seed=5), dict(base, id='c', head='flat', coat='#7c8468', coat2='#5c6450', legs='#4c5044', trim='#c84848', beard=1, seed=7)]
            pp.ranks(L, [(0, 3.35, 9.8), (1, 4.02, 9.5), (2, 4.65, 9.9)], f, N, A, 28, .94); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#7c6450')
        shoot(f'{out}/{part}_{f}.png')
