# The Thirty Years' War, chapter 11. blender -b -P tools/blender/eagle.py -- OUT part frames scale samples
# parts: land | eagle | princes | allies | ruin
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; from people import ranks; import rider as rd
N = 8
LOOKS = [dict(id='a', coat='#3c6494', coat2='#2c2830', skin='#d8a47c', hair='#b88a4c', trim='#e8c040', legs='#8c7c64', boot='#4a3022', steel='#9ca4b4', head='wide', arm='musket', hem=.56, beard=1, seed=3), dict(id='b', coat='#c8a850', coat2='#3a2c2c', skin='#cc946c', hair='#5c3c24', trim='#4c7cb8', legs='#5c4c44', boot='#3c281c', steel='#949cac', head='wide', arm='musket', hem=.56, seed=5)]

def feather(a, d, ln, wd, m, e, n, bend=0, name='fea'):
    # one flat feather with a pointed end: from a along d, n is the way its face looks
    d, n = V(d).normalized(), V(n); s = d.cross(n).normalized(); a = V(a); q = [a, a + d * ln * .45 + n * bend, a + d * ln * .85 + n * bend * 1.6, a + d * ln + n * bend * 1.8]
    return mesh(name, [q[0] - s * wd * .5, q[0] + s * wd * .5, q[1] + s * wd * .62, q[1] - s * wd * .62, q[2] + s * wd * .46, q[2] - s * wd * .46, q[3]] + [q[1] + n * .025], [(0, 1, 2, 7), (0, 7, 3), (2, 4, 6, 7), (3, 7, 6, 5)], m, False, e)

def eagle(f, e, A):
    # an iron two-headed eagle clamped on a broken church tower. Wings lift, then beat down; both heads strike.
    w = tau * f / N; br = .02 * math.sin(w); go, wd, hu = A.go, A.wind, A.hurt; r = random.Random(4)
    F = [mat('ir%d' % i, c, .55, .25) for i, c in enumerate(('#40485c', '#2c3244', '#565f76', '#20242f'))]; gold = mat('gold', '#d8a03c', .4, .5); goldd = mat('goldd', '#94662c', .5, .4); eye = mat('eye', '#ff5a28', .3, emit=3); st = mat('stone', '#948a80', .95); std = mat('stoned', '#6e6660', .95); dk = mat('void', '#0e0c10', 1); red = mat('red', '#a42c2c', .8); tong = mat('tong', '#c83028', .6)
    # the tower: courses of stone, a tall split window, a jagged top
    T = 1.12
    for j in range(5):
        n = 10
        for i in range(n):
            a = (i + (j % 2) * .5) * tau / n; q = .80 - j * .012; hh = .23
            if j == 4 and i in (1, 4, 5, 8): continue
            box('blk', (q * math.cos(a), q * math.sin(a), .13 + j * .235), (.24, .50, hh), (st, std, st)[(i * 3 + j) % 3], e, (0, 0, a), .02)
    loft('win', [(-.42, -.735, .20, .15, .05), (-.42, -.735, .62, .15, .05), (-.42, -.735, .80, .02, .05)], dk, seg=8, n=1, side=(1, .55, 0), parent=e); loft('fill', [(0, 0, 0, .66, .66), (0, 0, 1.0, .64, .64)], std, seg=10, n=1, parent=e)
    [box('rub', (r.uniform(-1.6, 1.2), r.uniform(-1.6, -.9), .10), (r.uniform(.16, .34),) * 3, (st, std)[i % 2], e, tuple(r.random() * 3 for _ in range(3))) for i in range(13)]
    # talons gripping the top
    for s in (-1, 1):
        c = V((s * .27, -.20, T + .30)); loft('leg', [tuple(c + Z * .30) + (.20, .18), tuple(c) + (.10, .10), tuple(c - Z * .22) + (.075, .075)], F[0], seg=10, n=2, parent=e)
        for i in range(3): a = -1.57 + (i - 1) * .55 + s * .12; p = V((math.cos(a), math.sin(a), 0)); b = c - Z * .24; tube('toe', [b, b + p * .22 + Z * .05, b + p * .38 - Z * .02], .058, gold, e, 6, 2, .045); tube('claw', [b + p * .37 - Z * .01, b + p * .47 - Z * .10, b + p * .44 - Z * .24], .045, F[3], e, 5, 3, .005)
    # body, tail fanned down the wall, breast feathers in rows, a shield with the emperor's band
    lean = -.10 * wd + .22 * go - .16 * hu; B = lambda x, y, z: V((x, y - lean * (z - T), z + br))
    loft('body', [tuple(B(0, .16, T + .22)) + (.26, .26), tuple(B(0, .06, T + .50)) + (.42, .44), tuple(B(0, 0, T + .92)) + (.44, .50), tuple(B(0, .02, T + 1.28)) + (.32, .42), tuple(B(0, .04, T + 1.45)) + (.15, .24)], F[1], seg=18, n=3, parent=e)
    for i in range(9): a = (i - 4) * .20; feather(B(.05 * (i - 4), .02, T + .35), (math.sin(a) * .9, -.35, -1), .95 - .05 * abs(i - 4), .19, F[i % 3], e, (0, -1, -.3), .03)
    for j in range(8):
        z = T + 1.34 - j * .125; q = .47 * math.sin(.55 + j * .27) + .03; n = 9 - (j > 5) * 2
        for i in range(n): a = -1.57 + (i - (n - 1) / 2) * .30 + (j % 2) * .13; p = B(q * 1.06 * math.cos(a), q * .92 * math.sin(a), z); feather(p, (math.cos(a) * .22, math.sin(a) * .22, -1), .25, .155, F[(i + j) % 3], e, (math.cos(a), math.sin(a), .25), .012)
    c = B(0, -.52, T + .84); sh = [(-.20, .26), (.20, .26), (.22, -.02), (.13, -.21), (0, -.31), (-.13, -.21), (-.22, -.02)]
    for q, y, m in ((1.18, 0, gold), (1.0, -.02, red)): mesh('shd', [c + V((a * q, y + .10 * abs(a) - .03 * (1 - abs(a)), b * q)) for a, b in sh] + [c + V((0, y - .09, 0))], [(i, (i + 1) % 7, 7) for i in range(7)], m, False, e)
    mesh('band', [c + V((-.21, -.01, .05)), c + V((0, -.125, .05)), c + V((.21, -.01, .05)), c + V((.215, -.01, -.06)), c + V((0, -.125, -.06)), c + V((-.215, -.01, -.06))], [(0, 1, 4, 5), (1, 2, 3, 4)], mat('white', '#e8dcc4', .8), False, e)
    # wings: arm and hand bones, three rows of blades
    for s in (-1, 1):
        lift = .12 + .04 * math.sin(w) + .42 * wd - .95 * go + .12 * hu - .25 * A.kick; fw = -.10 - .55 * go + .10 * wd; S = B(s * .36, .06, T + 1.25); up = lambda a: V((s * math.cos(a), 0, math.sin(a)))
        E_ = S + up(.45 + lift) * .62 + Y * fw * .25; Hn = E_ + up(1.05 + lift * .9) * .46 + Y * fw * .4; nm = V((0, -1, 0)) + up(lift - 1.2) * .1; bend = .05 + .16 * go
        for i in range(9): k = i / 8; a = 1.30 + lift * .75 - k * 1.75; feather(Hn + (E_ - Hn) * .10 * i / 8 + Y * .012 * i, up(a) + Y * fw * .6, 1.10 - .10 * abs(i - 3) * .6, .185, F[(1, 3)[i % 2]], e, nm, bend)
        for i in range(8): k = i / 7; a = -.42 + lift * .40 - k * .85; feather(E_.lerp(S, k) + Y * (.05 + .01 * i), up(a) + Y * fw * .3, .86 - .16 * k, .18, F[(3, 1)[i % 2]], e, nm, bend)
        for i in range(8): k = i / 7; a = .95 + lift * .75 - k * 1.5; feather(Hn + Y * (-.05 + .006 * i), up(a) + Y * fw * .4, .56, .15, F[(0, 2)[i % 2]], e, nm, bend * .6)
        for i in range(10): k = i / 9; a = -.55 + lift * .45 - k * .75; feather(E_.lerp(S, k) - Y * (.03 - .004 * i), up(a), .46, .14, F[(2, 0)[i % 2]], e, nm, .02)
        for i in range(9): k = i / 8; p = (Hn.lerp(E_, k * 2) if k < .5 else E_.lerp(S, k * 2 - 1)); feather(p - Y * .08 + Z * .04, up(-.35 + .8 * (1 - k)) - Z * .5, .26, .13, F[(0, 2)[i % 2]], e, nm, .02)
        tube('bone', [S - Y * .05, E_ - Y * .07, Hn - Y * .07], .085, F[2], e, 8, 3, .06); tube('claw', [Hn - Y * .08, Hn - Y * .10 + up(1.5) * .13, Hn - Y * .10 + up(.8) * .22], .035, gold, e, 5, 2, .004)
    # two necks and two crowned heads: one faces us, the other looks away and turns back to strike
    for s in (-1, 1):
        turn = go * .9 if s > 0 else 0; o = B(s * .10, 0, T + 1.36); m1 = B(s * (.30 + .06 * math.sin(w + s)), -.05, T + 1.62); h = B(s * (.40 - .10 * turn * 2) - .30 * go + .08 * wd, -.14 - .30 * go + .06 * wd, T + 1.92 + .06 * wd - .16 * go + .05 * hu + .012 * math.sin(w + s)); loft('neck', [tuple(o) + (.19, .19), tuple(m1) + (.145, .145), tuple(h) + (.12, .12)], F[0], seg=12, n=4, parent=e)
        R = spline([tuple(o), tuple(m1), tuple(h)], 5)
        for j in range(1, 10):
            p = V(R[j]); [feather(p + V((math.cos(a), math.sin(a), 0)) * (.17 - .007 * j), (math.cos(a) * .35, math.sin(a) * .35, -1), .20, .115, F[(i + j) % 3], e, (math.cos(a), math.sin(a), .3), .012) for i, a in enumerate([-2.9 + t * .52 for t in range(6)])]
        d = V((s * (1 - 1.7 * turn), -.55 - .3 * turn, -.10 + .22 * wd - .22 * go + .25 * hu)).normalized(); sd = d.cross(Z).normalized(); up2 = sd.cross(d); H = lambda a, b, c_: h + d * a + sd * b + up2 * c_; L = lambda n, rows, m, seg=12: loft(n, [tuple(H(*q[:3])) + q[3:] for q in rows], m, seg=seg, side=tuple(sd), parent=e); gp = .03 + .05 * wd + .15 * go + .08 * hu
        L('head', [(-.16, 0, .02, .10, .10), (-.02, 0, .05, .155, .135), (.12, 0, .04, .135, .115), (.21, 0, .02, .09, .08)], F[2], 16); L('beak', [(.17, 0, .02, .085, .065), (.31, 0, .02, .072, .05), (.42, 0, -.05, .045, .032), (.455, 0, -.15, .010, .008)], gold, 10); L('jawb', [(.17, 0, -.06 - gp * .3, .035, .05), (.30, 0, -.075 - gp * .9, .025, .035), (.38, 0, -.07 - gp * 1.2, .006, .008)], goldd, 8); tube('tongue', [H(.18, 0, -.04 - gp * .3), H(.32, 0, -.035 - gp * .6), H(.42, 0, .0 - gp * .4)], .018, tong, e, 5, 2, .004)
        for q in (-1, 1): L('eye', [(.085, q * .112, .065, .012, .010), (.12, q * .112, .062, .026, .018), (.155, q * .098, .055, .008, .008)], eye, 8); L('brow', [(.02, q * .11, .125, .025, .03), (.12, q * .115, .105, .024, .030), (.21, q * .075, .065, .012, .014)], F[3], 8)
        for i in range(8): a = i * tau / 8; feather(H(-.10, .09 * math.cos(a), .03 + .10 * math.sin(a)), tuple(-d * .9 + sd * math.cos(a) * .5 + up2 * (math.sin(a) * .5)), .20, .09, F[i % 3], e, tuple(sd * math.cos(a) + up2 * math.sin(a)), .01)
        t = H(-.02, 0, .17); tube('crown', [t + V((.105 * math.cos(a), .105 * math.sin(a), 0)) for a in [i * tau / 12 for i in range(13)]], .028, gold, e, 6, 1); [mesh('cp', [t + V((.10 * math.cos(a - .28), .10 * math.sin(a - .28), .01)), t + V((.10 * math.cos(a + .28), .10 * math.sin(a + .28), .01)), t + V((.135 * math.cos(a), .135 * math.sin(a), .17))], [(0, 1, 2)], gold, False, e) for a in [i * tau / 6 for i in range(6)]]

def ruin(f, e, A):
    # a burnt-out cottage: half its walls, black rafters, a chimney still standing, fire inside that flares when it attacks
    w = tau * f / N; wall = mat('pl', '#a89478', .95); st = mat('rst', '#7c746c', .95); std = mat('rstd', '#5c5450', .95); ch = mat('char', '#2c2422', 1); chl = mat('charl', '#54402f', 1); r = random.Random(7); up = 1 + .6 * A.wind + 1.1 * A.go
    for j in range(8): [box('ch', (.95 + (i - .5) * .27, .30, .11 + j * .235), (.26, .46, .225), (st, std)[(i + j) % 2], e, bevel=.02) for i in range(2)]
    for i in range(9):
        x = -1.20 + i * .27; h = (.95, .80, 1.05, .52, .30, .34, .66, 1.02, .90)[i]; [box('stn', (x, -.42, .10 + j * .20), (.25, .22, .19), (st, std, st)[(i + j) % 3], e, bevel=.02) for j in range(max(1, int(h / .40)))]; box('pl', (x, -.40, h * .5 + .22), (.27, .13, h * .75), wall, e) if h > .5 else None
    for x, h, t in ((-1.28, 1.55, .04), (-.50, 1.15, -.10), (.45, .85, .16), (1.22, 1.35, -.05)): box('post', (x, -.42, h / 2), (.12, .15, h), ch, e, (0, t, 0))
    tr = .05 * A.kick
    for x0, z0, x1, z1 in ((-1.35, 1.20, -.62, 2.05), (.20, .90, -.62, 2.05), (-.95, 1.15, -.10, 1.82), (.95, 1.15, .30, 1.70)): tube('raft', [V((x0, -.30, z0)), V((x1 + tr, -.12, z1 - .10 * A.hurt))], .062, ch, e, 6, 1)
    tube('raft', [V((-.75, -.12, 2.0)), V((.42, .02, 1.66))], .066, chl, e, 6, 1); tube('raft', [V((-1.45, -.95, .06)), V((-.20, -.62, .34))], .07, ch, e, 6, 1); tube('raft', [V((.10, -.90, .05)), V((1.05, -.66, .22))], .065, chl, e, 6, 1)
    flames(((-.85, -.05, .10, .34), (-.10, -.12, .08, .46), (.55, -.05, .10, .34)), f, N, e, up); flames(((-1.05, -.55, .95, .15), (1.20, -.50, 1.20, .14)), f, N, e, up)
    for i in range(16): x, y = r.uniform(-1.5, 1.4), r.uniform(-1.15, -.70); box('rub', (x, y, .06), (r.uniform(.08, .22),) * 3, (st, ch, std)[i % 3], e, tuple(r.random() * 3 for _ in range(3)))

def lights():
    world('#5c5c6c', .85); sun((.80, .22, -.38), 4.8, '#ffd8b8', .03); sun((-.5, .6, -.4), 1.2, '#7c8cb8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#c0c0d0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1300, '#ffb088')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); mud = mat('mud', '#6c5a4c', .95); mudd = mat('mudd', '#4c4038', .95); ash = mat('ash', '#84786c', .95); hill = mat('hill', '#5c5654', 1); hill2 = mat('hill2', '#74686a', 1); bark = mat('bark', '#3a2e2c', 1); wall = mat('wall', '#8c8074', .95); walld = mat('walld', '#5c5452', .95); dk = mat('dk', '#1c1818', 1); gl = mat('gl', '#ff8c38', .6, emit=2.4); wood = mat('wd', '#54402f', .95); wat = mat('wat', '#6c7488', .1); gr = mat('grs', '#7c6c4c', 1)
            h = lambda x, y: .07 * noise.noise(V((x * .7, y * .7, 0))) + .04 * noise.noise(V((x * 3, y * 3, 0))) + max(0, y - 20) * .02 + 1.4 * max(0, noise.noise(V((x * .05, y * .05, 3)))) * min(1, max(0, (y - 18) / 20))
            cloth('ground', lambda u, v: (lambda y, x: (x, y, h(x, y)))(3 + 95 * v ** 2, (u - .5) * (14 + (3 + 95 * v ** 2) * 1.6)), 280, 170, mud, None, .001)
            for j in range(4): cloth('rut', lambda u, v, j=j: (lambda y: (-6.5 + j * .5 + (j // 2) * 1.6 + 5.6 * math.sin(v * 1.9) + (u - .5) * .20, y, h(-6.5 + j * .5, y) + .035))(4 + 32 * v ** 1.4), 3, 130, mudd, None, .001)
            for x, y, a, b in ((-4.6, 8.6, .9, .35), (-2.0, 6.4, .7, .25), (-8, 13, 1.4, .6), (2.4, 14.5, 1.3, .4), (-5.4, 19, 2, .8)): mesh('pud', [(x + a * math.cos(t) * (1 + .15 * math.sin(t * 3)), y + b * math.sin(t), h(x, y) + .075) for t in [i * tau / 18 for i in range(18)]], [tuple(range(18))], wat, False)
            for i in range(12): x = -110 + i * 20; q = 5 + 7 * abs(math.sin(i * 2.3)); loft('hl', [(x, 130, -2, 22, 9), (x, 130, q * .7, 13, 6), (x, 130, q, 3, 2)], (hill, hill2)[i % 2], seg=9, n=1, smooth=False)
            # a walled town with holes in it, some of it burning
            for i in range(34):
                x = -44 + i * 2.6; z = h(x, 60); q = 4.2 + 1.4 * math.sin(i * 2.7) - (2.6 if i % 7 in (3, 4) else 0); box('tw', (x, 60, z + q / 2), (2.5, 1.6, q), (wall, walld)[i % 2]); [box('mr', (x + s * .7, 59.6, z + q + .35), (.7, .7, .7), wall) for s in (-1, 1) if i % 7 not in (3, 4)]
            for i in range(40): x = -40 + i * 2.1 + r.uniform(-.8, .8); y = 66 + r.uniform(0, 8); z = h(x, y); q = r.uniform(3.6, 7); broke = i % 3 == 0; box('hs', (x, y, z + q / 2), (2.6, 2.4, q), (walld, wall)[i % 2]); box('wn', (x + .3, y - 1.25, z + q * .74), (.6, .1, .9), gl if i % 4 == 0 else dk); (mesh('rf', [(x - 1.5, y - 1.3, z + q), (x + 1.5, y - 1.3, z + q), (x, y - 1.3, z + q + 2.4), (x - 1.5, y + 1.3, z + q), (x + 1.5, y + 1.3, z + q), (x, y + 1.3, z + q + 2.4)], [(0, 2, 5, 3), (1, 4, 5, 2), (0, 1, 2), (3, 5, 4)], dk, False) if not broke else [box('mr', (x + s * .9, y, z + q + .5), (.6, 1.6, 1 + s * .4), walld) for s in (-1, 1)])
            for x, q in ((-22, 13), (4, 10)): z = h(x, 72); box('ct', (x, 72, z + q / 2), (4.2, 4, q), wall); [box('cw', (x + s * .9, 69.9, z + q * .82), (.7, .1, 1.8), dk) for s in (-1, 1)]; mesh('spb', [(x - 2.1, 70, z + q), (x + 2.1, 70, z + q), (x + 1.2, 71, z + q + 4), (x - .4, 71, z + q + 6.5), (x - 1.1, 71, z + q + 3)], [(0, 1, 2, 3, 4)], dk, False)
            for x, y, hh, s in ((-9.4, 19, 5.5, 1), (-14, 26, 7, 2), (-5.2, 29, 6.5, 3), (5.6, 27, 6, 4), (11.5, 24, 6.5, 5), (-19, 33, 8, 6)): tree(x, y, hh, bark, s)
            # a wrecked wagon, a broken fence, stubble
            q = group((-6.1, 12.8, h(-6.1, 12.8)), 24, 1.0); [box('pl', (0, -.4 + i * .2, .45), (2.0, .18, .06), wood, q, (0, .25, 0)) for i in range(5)]; [tube('rim', [V((x, y, .42)) + V((.42 * math.cos(a), 0, .42 * math.sin(a))) for a in [i * tau / 16 for i in range(17)]], .05, wood, q, 6, 1) for x, y in ((.55, -.62), (.55, .62))]; [tube('sp', [V((.55, -.62, .42)), V((.55 + .4 * math.cos(a), -.62, .42 + .4 * math.sin(a)))], .025, wood, q, 5, 1) for a in [i * tau / 8 for i in range(8)]]
            for i in range(7): x = -10.8 + i * .8; tube('fp', [V((x, 15.6, 0)), V((x + r.uniform(-.25, .25), 15.6, r.uniform(.5, 1.1)))], .06, wood, None, 6, 1)
            vs, fs = [], []; rr = random.Random(9)
            for i in range(90):
                y = rr.uniform(4.2, 26); x = rr.uniform(-.75, .75) * (5 + y)
                for j in range(8): q = .013 + y * .0012; hh = rr.uniform(.10, .28); xx = x + rr.uniform(-.10, .10); n = len(vs); z = h(x, y); vs += [(xx - q, y, z), (xx + q, y, z), (xx + rr.uniform(-.12, .12), y, z + hh)]; fs.append((n, n + 1, n + 2))
            mesh('grass', vs, fs, gr, False)
            for i in range(30): x = r.uniform(-8, 7); y = r.uniform(4.6, 14); q = r.uniform(.05, .16); crag((x, y, h(x, y) + q * .3), q, (ash, mudd)[i % 2], None, i, (1.2, 1, .8), 9)
        elif part == 'eagle':
            stage(k, sm, .45, 1, 576); lights(); point((1.6, 7.4, 3.6), 170, '#ffe0c0', .4); e = group((3.25, 11.4, -.12), -16, .86); eagle(f, e, A); catcher('#6c5a4c')
        elif part == 'ruin':
            stage(k, sm, .5, 1, 576); lights(); e = group((4.05, 9.1, 0), 12, .70); ruin(f, e, A); point((4.0, 8.4, .8), 30 + 50 * A.go, '#ff8030', .2); catcher('#6c5a4c')
        elif part == 'princes':
            stage(k, sm, .2, .85); lights(); point((-1.0, 9.5, 2.8), 100, '#ffe0c8', .3); e = group()
            for i, (x, y) in enumerate(((.90, 11.9), (2.05, 14.2))): q = group((x, y, 0), 30, .88, e); rd.rider('prince', (f + i * 3) / N, q, A); tilt(q, 7 * A.wind - 2 * A.go + 6 * A.hurt, .75, .10 * A.hurt)
            catcher('#6c5a4c')
        else:
            stage(k, sm, .05, .75); lights(); point((-3, 7, 2.2), 70, '#ffe0c8', .3); ranks(LOOKS, [((i + j) % 2, -1.78 + i * .74 + j * .37, 9.4 + j * .9) for j in (1, 0) for i in range(3)], f, N, A, 24, .82); catcher('#6c5a4c')
        shoot(f'{out}/{part}_{f}.png')
