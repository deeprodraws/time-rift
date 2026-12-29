# The Architect of Order, chapter 23: a faceless concrete giant rising out of its own scaffolding.
# blender -b -P tools/blender/architect.py -- OUT part frames scale samples    parts: land | giant | bank | truck | guards
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp, overseer as ov
N = 8

def slab(n, pts, y0, y1, m, e): k = len(pts); return mesh(n, [(x, y, z) for y in (y0, y1) for x, z in pts], [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], m, False, e)
def taper(n, c, a, b, h, m, e, bev=.04):      # a block, a wide below and b wide above
    x, y, z = c; o = mesh(n, [(x + i * w[0] / 2, y + j * w[1] / 2, z + k) for k, w in ((0, a), (h, b)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], m, False, e); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 1; return o

def giant(f, e, A):
    # built facing -Y (at us); its right arm, on our left, holds a great square and drives it down
    w = tau * f / N; on = max(A.go, A.wind * .6); c1 = mat('gc1', '#a8a4a8', .95); c2 = mat('gc2', '#8c8890', .95); c3 = mat('gc3', '#c4beb8', .95); dk = mat('gdk', '#4c4858', .95); red = mat('gred', '#a83c3c', .9); wd = mat('gwd', '#a87c50', .95); wd2 = mat('gwd2', '#7c5840', .95); iron = mat('gir', '#4c5468', .5, .3); r = random.Random(3)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on)
    sqm = mat('sqm', '#6c94c4', .5, .2)
    # plinth, coat skirts like a building, chest, shoulders
    taper('pl', (0, 0, 0), (4.0, 2.4), (3.8, 2.2), .42, c2, e); taper('pl', (0, 0, .42), (3.3, 1.9), (3.2, 1.8), .22, c3, e); b = group((0, .06 * A.hurt - .10 * A.go, .64 + .012 * math.sin(w)), 0, 1, e); b.rotation_euler = (math.radians(3 * A.go - 5 * A.hurt), 0, math.radians(3 * A.wind - 7 * A.go))
    taper('sk', (0, 0, 0), (2.5, 1.35), (1.95, 1.10), 1.15, c1, b); [taper('fold', (x, -.62, 0), (.20, .20), (.14, .10), 1.10, c3 if i % 2 else c2, b, .02) for i, x in enumerate((-1.02, -.62, .62, 1.02))]
    taper('belt', (0, 0, 1.12), (2.1, 1.22), (2.1, 1.22), .17, dk, b); taper('ch', (0, 0, 1.28), (2.0, 1.10), (2.55, 1.25), 1.10, c1, b); taper('sho', (0, 0, 2.36), (2.75, 1.30), (2.0, 1.0), .30, c3, b)
    for s in (-1, 1): slab('lap', [(s * .10, 1.36), (s * .95, 2.34), (s * .42, 2.60), (s * .12, 2.20)], -.74, -.55, c3, b); [box('btn', (s * .86, -.60, z), (.11, .10, .11), dk, b) for z in (1.50, 1.80)]
    # head: planes only, no face, under a flat stone cap
    n_ = group((0, -.04 - .06 * A.go + .10 * A.hurt, 2.62), 0, 1, b); n_.rotation_euler = (math.radians(6 * A.go - 10 * A.hurt), 0, math.radians(-10 * A.wind + 8 * A.go)); taper('nk', (0, 0, -.06), (.62, .60), (.55, .52), .22, c2, n_); taper('jaw', (0, -.03, .12), (.52, .50), (.80, .72), .30, c1, n_); taper('hd', (0, -.03, .42), (.80, .72), (.76, .70), .34, c3, n_); mesh('nose', [(-.09, -.38, .30), (.09, -.38, .30), (0, -.50, .34), (0, -.38, .66)], [(0, 1, 2), (0, 2, 3), (1, 3, 2)], c1, False, n_); box('brow', (0, -.40, .66), (.74, .12, .09), c2, n_); taper('cap', (0, -.03, .75), (.88, .80), (.92, .84), .12, dk, n_, .02); taper('cap', (0, -.03, .87), (.80, .72), (.66, .60), .10, c2, n_, .02)
    # cracks, and the furnace burning in its chest
    ov.disc(b, (0, -.80, 1.80), .42, .54, -.10, .16, dk, 12); ov.disc(b, (0, -.80, 1.80), .001, .43, -.02, .1, hot, 12); ov.disc(b, (0, -.80, 1.80), .001, .24, -.05, .1, hot2, 10); [box('rib', (0, -.88, 1.80 + q), (2 * math.sqrt(.37 ** 2 - q * q), .04, .05), dk, b) for q in (0,)]
    for a, L_ in ((.5, .5), (2.4, .62), (3.7, .5), (5.5, .55)): p = [V((.5 * math.cos(a), -.70, 1.8 + .5 * math.sin(a)))]; [p.append(p[-1] + V((math.cos(a + (-1) ** i * .6) * L_ / 3, .03, math.sin(a + (-1) ** i * .6) * L_ / 3))) for i in range(3)]; tube('crk', p, .028, hot, b, 4, 1, .008)
    # arms: blocks jointed at the elbow, fists as plain cubes
    def limb(sh, el, ha, m1, m2):
        for p, q, a, c, m in ((sh, el, .56, .48, m1), (el, ha, .50, .40, m2)):
            d = q - p; o = taper('arm', (0, 0, 0), (a, a), (c, c), d.length, m, b); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.location = p
        d = (ha - el).normalized(); o = taper('cuff', (0, 0, 0), (.56, .56), (.56, .56), .14, dk, b); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.location = ha - d * .12; o = taper('fist', (0, 0, 0), (.50, .50), (.46, .46), .42, c3, b, .07); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.location = ha
        return ha + d * .2
    u = A.wind; g = max(A.go, A.kick * .8); L3 = lambda a, w_, g_: V(a).lerp(V(w_), u).lerp(V(g_), g)
    h = limb(V((-1.28, -.05, 2.32)), L3((-1.80, -.40, 1.55), (-1.95, -.25, 2.45), (-1.75, -.75, 1.75)), L3((-2.15, -1.05, 1.62), (-2.25, -.65, 2.95), (-2.35, -1.45, 1.00)), c2, c1)
    # the builder's square it carries: two iron beams
    q = math.radians(18 + 30 * u - 62 * g); d = V((-math.sin(q), 0, math.cos(q))); n2 = V((d.z, 0, -d.x)); tip = h + d * 1.15; tube('sq', [h - d * .55, tip], .11, sqm, b, 4, 1); tube('sq', [h - d * .55, h - d * .55 + n2 * .80], .11, sqm, b, 4, 1); [box('tick', tuple(h + d * (.25 + i * .22) - n2 * .02 + V((0, -.10, 0))), (.13, .03, .035), c3, b, (0, -q, 0)) for i in range(4)]
    h2 = limb(V((1.28, -.05, 2.32)), V((1.72, -.30, 1.55)), V((1.30, -.95, 1.12)), c2, c1); box('plan', tuple(h2 + V((-.10, -.28, .02))), (.95, .16, .16), mat('pln', '#5c80b0', .9), b, (0, .15, 0)); box('plane', tuple(h2 + V((-.50, -.28, .08))), (.10, .19, .19), mat('pln2', '#e8e0d0', .9), b, (0, .15, 0))
    # scaffolding on its left side
    for x in (1.55, 2.55):
        for y in (.2, 1.1): tube('sc', [V((x, y, 0)), V((x, y, 3.4))], .045, wd, e, 5, 1)
    for z in (.95, 1.85, 2.75): box('plk', (2.05, .65, z), (1.25, 1.05, .07), wd2, e); tube('sc', [V((1.5, .15, z + .42)), V((2.6, .15, z + .42))], .035, wd, e, 5, 1)
    [tube('sc', [V((1.55, .15, z)), V((2.55, .15, z + .9))], .035, wd, e, 5, 1) for z in (.05, .95, 1.85)]; crate((2.2, .6, 2.95), (.34, .34, .30), wd, wd2, e); [box('blk', (1.85 + .3 * i, .5, 1.04), (.26, .3, .22), c3, e) for i in range(2)]

def bank(f, e, A):
    # a bank with its columns cracking and boards across the door
    w = tau * f / N; st = mat('bk1', '#d0c0ac', .95); st2 = mat('bk2', '#a8988c', .95); st3 = mat('bk3', '#8c7c78', .95); dk = mat('bkd', '#3c3844', .9); wd = mat('bkw', '#a07850', .95); gold = mat('bkg', '#d0a850', .4, .4); pap = mat('pap', '#f4ecd8', .9); r = random.Random(5); sh = .03 * math.sin(f * 2.4) * A.on
    [box('stp', (0, -.55 + .16 * i, .07 + .13 * i), (3.6 - .16 * i, 1.9 - .3 * i, .14), st2 if i % 2 else st, e) for i in range(3)]; box('wall', (0, .55, 1.35), (3.0, .5, 2.0), st3, e); box('door', (0, .28, 1.05), (.72, .06, 1.35), dk, e); [box('brd', (0, .22, z), (.86, .05, .13), wd, e, (0, a, 0)) for z, a in ((.85, .22), (1.15, -.25), (1.45, .12))]; [box('win', (x, .28, 1.35), (.36, .06, .80), dk, e) for x in (-.95, .95)]; [box('win', (x, .24, 1.35), (.06, .05, .80), st2, e) for x in (-.95, .95)]
    for i, x in enumerate((-1.35, -.55, .55, 1.35)):
        a = .05 * (1 if i == 1 else -.6 if i == 2 else 0) + sh * (-1) ** i; top = V((x + a, -.25, 2.32)); mid = V((x + (.09 if i == 1 else 0), -.25, 1.30))
        if i == 3: loft('col', [(x, -.25, .40, .17, .17), (x, -.25, 1.05, .16, .16)], st, seg=9, n=1, parent=e, smooth=False); shard((x, -.25, 1.0), (x + .06, -.25, 1.42), .15, st, e, 3); loft('col', [(x, -.25, 2.32, .15, .15), (x, -.25, 1.98, .15, .15), (x - .05, -.25, 1.86, .06, .06)], st, seg=9, n=1, parent=e, smooth=False)
        else: loft('col', [(x, -.25, .40, .17, .17), tuple(mid - V((0, 0, .02))) + (.16, .16)], st, seg=9, n=1, parent=e, smooth=False); loft('col', [tuple(mid + V((.03, 0, .03))) + (.16, .16), tuple(top) + (.15, .15)], st, seg=9, n=1, parent=e, smooth=False)
        box('cap', (x, -.25, .44), (.44, .44, .10), st2, e); box('cap', tuple(top), (.42, .42, .10), st2, e)
    q = group((0, 0, 2.38 + .4 * abs(sh)), 0, 1, e); q.rotation_euler = (0, math.radians(3.0 + 40 * sh), 0); box('ent', (0, .05, .12), (3.3, 1.2, .24), st, q); slab('ped', [(-1.65, .24), (1.65, .24), (.55, .72), (.30, .60), (0, .92)], -.45, .5, st, q); slab('pedi', [(-1.15, .30), (1.0, .30), (.0, .72)], -.50, -.44, st3, q); ov.disc(q, (-.05, -.52, .46), .001, .13, -.03, .03, gold, 10)
    [box('ltr', (-1.0 + i * .28, -.57, .12), (.16, .04, .10), gold, q) for i in range(8) if i != 5]
    for i in range(9): box('sheet', (r.uniform(-1.7, 1.7), r.uniform(-1.9, -1.0), .03 + .02 * (i % 3)), (.24, .18, .02), pap, e, (0, 0, i * 1.3))
    [crag((x, -1.35 + .2 * i, .10), .15 + .04 * i, st, e, i) for i, x in enumerate((1.45, 1.8, 1.15))]

def truck(f, e, A):
    # an open lorry facing -X, stacked with loudspeaker horns
    w = tau * f / N; bl = mat('trb', '#3c3c4c', .7); bl2 = mat('trb2', '#58586c', .7); dk = mat('trk_', '#24242c', .9); br = mat('hrn', '#d8a848', .4, .3); br2 = mat('hrn2', '#a87838', .5, .3); wd = mat('trw', '#8c6448', .95); rim = mat('rim', '#b0a8a0', .6); lamp = mat('lmp', '#ffe0a0', .4, emit=1); red = mat('trr', '#a83c3c', .9); gl = mat('trg', '#a0c0d0', .3)
    for x in (-1.15, 1.10):
        for y in (-.62, .62): ov.disc(e, (x, y, .36), .20, .36, -.10, .10, dk, 14); ov.disc(e, (x, y, .36), .001, .21, -.07, .07, rim, 10); ov.disc(e, (x, y, .36), .001, .07, -.12, .12, dk, 6)
    j = .012 * math.sin(w * 2); b = group((0, 0, j), 0, 1, e); box('ch', (0, 0, .50), (3.2, 1.0, .14), dk, b); taper('hood', (-1.28, 0, .56), (.80, .84), (.76, .66), .44, bl, b); box('gril', (-1.70, 0, .80), (.06, .64, .46), rim, b); [box('gb', (-1.74, y, .80), (.04, .04, .44), dk, b) for y in (-.2, -.07, .07, .2)]; [ov.disc(b, (-1.62, s * .46, .86), .001, .11, -.08, .08, lamp, 8) for s in (-1, 1)]; [loft('fnd', [(-1.15 + .46 * math.cos(a), s * .62, .36 + .46 * math.sin(a), .13, .06) for a in [i * math.pi / 6 for i in range(7)]], bl2, seg=5, n=1, parent=b, smooth=False) for s in (-1, 1)]
    box('cab', (-.52, 0, .98), (.74, 1.02, .82), bl, b, bevel=.03); box('win', (-.52, -.52, 1.16), (.44, .04, .34), gl, b); box('roof', (-.50, 0, 1.44), (.92, 1.12, .09), bl2, b); box('drl', (-.52, -.53, .86), (.70, .03, .05), rim, b)
    box('bed', (.85, 0, .66), (2.0, 1.16, .14), wd, b); [box('side', (.85, s * .58, .84), (2.0, .06, .26), wd, b) for s in (-1, 1)]; box('band', (.85, -.62, .84), (2.0, .03, .09), red, b); [tube('pst', [V((x, 0, .7)), V((x, 0, 2.35))], .05, dk, b, 6, 1) for x in (.25, 1.35)]; [tube('pst', [V((.15, 0, z)), V((1.45, 0, z))], .045, dk, b, 6, 1) for z in (1.35, 2.1)]
    boom = 1 + .10 * A.go + .05 * A.wind + .03 * math.sin(w * 2)
    for i, (x, z, q) in enumerate(((.10, 1.35, .40), (1.05, 1.32, .38), (.18, 2.12, .37), (1.12, 2.10, .40))):
        d = V((-.72, -.69, .06 + .10 * A.wind - .08 * A.kick)).normalized(); o = V((x + .22, .10, z)); g = q * boom; loft('horn', [tuple(o - d * .20) + (.09, .09), tuple(o + d * .10) + (.08, .08), tuple(o + d * .38) + (.16, .16), tuple(o + d * .58) + (g * .72, g * .72), tuple(o + d * .72) + (g, g)], br, seg=12, n=1, parent=b, smooth=False); loft('mouth', [tuple(o + d * .725) + (g * .86, g * .86), tuple(o + d * .735) + (.02, .02)], br2, seg=12, n=1, parent=b, smooth=False); loft('thr', [tuple(o + d * .74) + (g * .42, g * .42), tuple(o + d * .745) + (.02, .02)], dk, seg=10, n=1, parent=b, smooth=False); box('mag', tuple(o - d * .26), (.22, .22, .22), dk, b)

def lights():
    world('#7c8494', .9); sun((.80, .22, -.34), 4.4, '#ffd8b0', .03); sun((-.5, .6, -.4), 1.2, '#8ca0c8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#d0d8e0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc8a0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); pav = [mat('pv%d' % i, c, .95) for i, c in enumerate(('#a89c94', '#988c88', '#b4a89c', '#a09490'))]; far = [mat('cf%d' % i, c, 1) for i, c in enumerate(('#8c98a4', '#9ca4ac', '#7c8898'))]; win = mat('cw', '#c8b898', .9, emit=.15); wind = mat('cwd', '#64707c', .9); dk = mat('dkw', '#4c4c58', .9)
            x0 = -13
            for j in range(26):
                y0 = 3 + .7 * j * (1 + j * .02); d_ = .7 * (1 + j * .04)
                for i in range(30): box('pv', (-15 + i * 1.1 + .55 * (j % 2), y0 + d_ / 2, -.05 + r.uniform(-.008, .008)), (1.07, d_ - .03, .1), pav[r.randrange(4)])
            box('gr', (0, 60, -.12), (200, 120, .1), dk)
            # skyscrapers, stepped like the ones that went up in the 1920s, and factory chimneys
            for i, (x, y, w_, h) in enumerate(((-38, 78, 8, 11), (-29, 84, 7, 15), (-21, 76, 7, 9), (-13, 88, 7, 17), (-5, 80, 8, 10), (4, 90, 7, 14), (12, 80, 8, 11), (20, 86, 7, 16), (29, 78, 8, 10), (37, 86, 7, 13))):
                m = far[i % 3]; box('sky', (x, y, h * .35), (w_, 5, h * .7), m); box('sky', (x, y, h * .8), (w_ * .66, 4, h * .3), m); box('sky', (x, y, h * 1.0), (w_ * .36, 3, h * .22), m); tube('spire', [V((x, y, h * 1.1)), V((x, y, h * 1.32))], .16, m, None, 5, 1)
                for a in range(5):
                    for b in range(int(h * .6)): box('wn', (x - w_ * .38 + a * w_ * .19, y - 2.6, .9 + b * 1.05), (w_ * .09, .1, .55), win if r.random() < .35 else wind)
            for x in (-24, -16.5, 8, 15.5): tube('chm', [V((x, 56, 0)), V((x, 56, 6.4))], .55, far[2], None, 8, 1, .40); box('fac', (x + 2.4, 57, 1.2), (4.2, 3, 2.4), far[0]); [slab('saw', [(x + .4 + q * 1.4, 2.4), (x + 1.8 + q * 1.4, 2.4), (x + 1.8 + q * 1.4, 3.3)], 55.6, 58, far[1], None) for q in range(3)]
            for x in (-8.6, -2.4, 7.4): tube('lamp', [V((x, 20, 0)), V((x, 20, 3.0))], .06, dk, None, 6, 1); loft('glb', [(x, 20, 2.95, .10, .10), (x, 20, 3.15, .20, .20), (x, 20, 3.35, .10, .10)], mat('lg', '#ffe8b8', .5, emit=1.2), seg=8, n=1, smooth=False)
        elif part == 'giant':
            stage(k, sm, .3, 1, 600); lights(); point((1.4, 9.4, 3.0), 150, '#ffe8d0', .5); e = group((2.55, 14.6, 0), 10, .87); giant(f, e, A); point((2.0, 11.6, 2.4), 14 + 130 * max(A.wind * .6, A.go), '#ff9850', .2); catcher('#a89c94')
        elif part == 'bank':
            stage(k, sm, 0, .55); lights(); e = group((-4.45, 16.6, 0), 12, 1.10); bank(f, e, A); e.rotation_euler.y = math.radians(-2.5 * A.hurt); catcher('#a89c94')
        elif part == 'truck':
            stage(k, sm, .1, .65); lights(); e = group((-1.25 - .10 * A.go + .10 * A.wind + .08 * A.hurt, 11.6, 0), 20, .92); truck(f, e, A); tilt(e, 2 * A.hurt + 1.5 * A.kick, 1.1); catcher('#a89c94')
        else:
            stage(k, sm, .4, 1); lights(); base = dict(head='flat', arm='musket', hem=.46, trim='#c83c3c', boot='#241c24', legs='#4c4c5c', hair='#6c4830'); L = [dict(base, id='a', coat='#8c6848', coat2='#5c4c40'), dict(base, id='b', coat='#4c5c74', coat2='#a83c3c', beard=1, seed=5), dict(base, id='c', coat='#7c7c64', coat2='#54584c', seed=7)]
            pp.ranks(L, [(0, 3.35, 9.8), (1, 4.02, 9.5), (2, 4.65, 9.9)], f, N, A, 28, .92); point((2.6, 8.6, 1.4), 120 * A.go, '#ffc060', .2); catcher('#a89c94')
        shoot(f'{out}/{part}_{f}.png')
