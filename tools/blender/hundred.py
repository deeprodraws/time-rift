# The Hundred Years' War, chapter 6. blender -b -P tools/blender/hundred.py -- OUT part frames scale samples
# parts: land | war | home | gun | men
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd; from people import man, ranks
N = 8; tau = 2 * math.pi; X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
LOOKS = [dict(id='a', coat='#3458a0', coat2='#22386c', trim='#e0b84c', legs='#7c6c5c', head='kettle', arm='pike', skin='#d8a07c', plate=0, seed=3), dict(id='b', coat='#3458a0', coat2='#c8b68c', trim='#e0b84c', legs='#5a4a48', head='kettle', arm='pike', skin='#c88c68', plate=1, beard=1, seed=5)]

def armour(f, e, A):
    # an empty suit of plate armour as tall as a tower. Blue coat on one side, red on the other
    w = tau * f / N; br = .006 * math.sin(w); st = mat('plate', '#a4b0c0', .28, .85); std = mat('plated', '#5c6880', .4, .8); gold = mat('gold', '#e0b048', .35, .8); blue = mat('blue', '#2f56a8', .9); red = mat('red', '#b0302c', .9); void = mat('void', '#0a0a12', 1); lea = mat('lea', '#4a3226', .7); steel = mat('blade', '#dfe6f0', .2, .9)
    ln = .03 + .16 * A.go - .05 * A.wind - .10 * A.hurt; hip = V((0, 0, .98)); ch = V((-ln * .7, 0, 1.34 + br)); nk = V((-ln, 0, 1.56 + br))
    for s in (-1, 1):
        q = -.10 * s; P = lambda x, z: V((q * (1 - z) + x, s * (.13 + .05 * (1 - z)), z))
        loft('cuisse', [tuple(P(0, .98)) + (.12, .115), tuple(P(-.02, .80)) + (.125, .118), tuple(P(-.02, .62)) + (.095, .090)], st, seg=10, n=2, parent=e, smooth=False); loft('knee', [tuple(P(-.02, .64)) + (.085, .085), tuple(P(-.05, .56)) + (.118, .108), tuple(P(-.02, .48)) + (.080, .080)], std, seg=10, n=1, parent=e, smooth=False); loft('greave', [tuple(P(0, .50)) + (.078, .076), tuple(P(.02, .34)) + (.095, .088), tuple(P(.01, .12)) + (.066, .064)], st, seg=10, n=2, parent=e, smooth=False)
        for i in range(4): a = P(-.02 - i * .062, .10 - i * .018); loft('sab', [tuple(a + V((.05, 0, 0))) + (.075 - i * .010, .078 - i * .008), tuple(a + V((-.05, 0, -.01))) + (.066 - i * .012, .072 - i * .010)], st if i % 2 else std, seg=8, n=1, parent=e, smooth=False)
        rd.plates('tasset', [(V((-.03, s * .10, .98 - i * .055)), Z, Y, X, .165 + i * .010, .13 + i * .010, .10) for i in range(4)], std, e, .09, .07, a0=-1.5, a1=1.5)
    loft('torso', [tuple(hip) + (.155, .20), tuple(hip + Z * .10) + (.150, .19), tuple(ch + Z * -.06) + (.205, .255), tuple(ch + Z * .08) + (.200, .27), tuple(nk + Z * -.03) + (.11, .15), tuple(nk + Z * .05) + (.075, .08)], st, seg=16, n=3, pw=2.4, parent=e, smooth=False)
    # the coat over it, split down the middle, reaching to the knees and stirring in the wind
    def coat(side):
        def fn(u, v):
            a = v * 1.9 * side; z = 1.50 - u * 1.02; k = max(0, (z - .98) / .5); rr = (.215 + .03 * (z < .98) + .05 * max(0, .98 - z), .272 + .06 * max(0, .98 - z)) if z < 1.38 else (.20 - (z - 1.38) * .7, .275 - (z - 1.38) * .8)
            sway = max(0, .98 - z); return (-rr[0] * math.cos(a) - ln * .7 * k + .10 * sway * math.sin(w + v * 3) + .02 * math.sin(v * 22) * sway * 2, rr[1] * math.sin(a) + .03 * math.sin(v * 17) * sway, z + br * k - .03 * abs(math.sin(v * 12)) * (u > .96))
        return fn
    for side, m in ((-1, blue), (1, red)):
        fn = coat(side); cloth('coat', fn, 26, 26, m, e, .02); tube('trim', [V(fn(.985, i / 20)) + V((-.012, 0, 0)) for i in range(21)], .018, gold, e, 5, 1); tube('mid', [V(fn(i / 20, .012)) + V((-.014, 0, 0)) for i in range(21)], .014, gold, e, 5, 1)
        for u, v in ((.20, .24), (.20, .62), (.44, .42), (.70, .24), (.70, .62)):       # gold badges sewn on
            c = V(fn(u, v)); n = V((-math.cos(v * 1.9 * side), math.sin(v * 1.9 * side), 0)); t = Z.cross(n).normalized(); c += n * .018
            if side < 0: tube('badge', [c - Z * .05, c + Z * .06], .016, gold, e, 5, 1, .004); [tube('badge', [c - Z * .02, c + t * q * .045 + Z * .025, c + t * q * .055 - Z * .005], .012, gold, e, 5, 2, .004) for q in (-1, 1)]; tube('badge', [c - t * .035 - Z * .025, c + t * .035 - Z * .025], .010, gold, e, 5, 1)
            else: tube('badge', [c + t * -.055, c + t * .045, c + t * .06 + Z * .04], .020, gold, e, 5, 2, .012); [tube('badge', [c + t * q, c + t * (q - .012) - Z * .05], .010, gold, e, 5, 1) for q in (-.045, .035)]; tube('badge', [c - t * .05, c - t * .085 + Z * .03, c - t * .06 + Z * .06], .008, gold, e, 5, 2)
    tube('belt', [hip + V((.235 * -math.cos(a), .285 * math.sin(a), .02)) for a in [i * tau / 20 for i in range(21)]], .032, lea, e, 8, 1); box('buckle', tuple(hip + V((-.245, 0, .02))), (.04, .09, .09), gold, e)
    tube('gorget', [nk + V((.105 * math.cos(a), .115 * math.sin(a), .02)) for a in [i * tau / 16 for i in range(17)]], .034, std, e, 8, 1)
    # a great helm: flat topped, a dark slit with a low ember glow far inside
    hc = nk + V((-.02 + .03 * A.hurt, 0, .20)); look = V((-1, -.14, -.10 + .30 * A.hurt)).normalized(); hs = Z.cross(look).normalized(); hu = look.cross(hs); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + look * a + hs * b + hu * c; L = lambda n, rows, m, seg=14: loft(n, [tuple(at(*q[:3])) + q[3:] for q in rows], m, seg=seg, n=1, side=tuple(hs), parent=e, smooth=False)
    L('helm', [(.01, 0, -.17, .105, .100), (.0, 0, -.13, .140, .120), (0, 0, .03, .146, .124), (0, 0, .10, .142, .120), (0, 0, .165, .118, .100), (0, 0, .18, .02, .02)], st); tube('hband', [at(.150 * math.cos(a), .128 * math.sin(a), .072) for a in [i * tau / 18 for i in range(19)]], .012, gold, e, 5, 1); tube('hbar', [at(.150, 0, .15), at(.158, 0, .02), at(.148, 0, -.14)], .016, gold, e, 6, 2)
    for s in (-1, 1): tube('slit', [at(.146, s * .014, .030), at(.128, s * .066, .030), at(.080, s * .108, .030)], .017, void, e, 6, 2); tube('glowin', [at(.156, s * .034, .030), at(.143, s * .060, .030)], .0075, mat('emb', '#ffb050', .5, emit=2.4), e, 5, 1); [loft('hole', [tuple(at(.149 - j * .012, s * (.030 + j * .024), -.06 - i * .030)) + (.009, .009), tuple(at(.153 - j * .012, s * (.031 + j * .024), -.06 - i * .030)) + (.008, .008)], void, seg=6, n=1, side=tuple(hs), parent=e) for i in range(3) for j in range(2)]
    for i in range(22): a = at(-.01, 0, .165); q = -1 + 2 * i / 21; tube('crest', [a, a + V((.06, q * .05, .15)), a + V((.20, q * .13 + .02 * math.sin(w + i), .16)), a + V((.34, q * .17 + .04 * math.sin(w + i * .5), .02 - .05 * abs(q)))], .022, blue if q < 0 else red, e, 5, 3, .008)
    # arms and a sword as long as a man. It rests point down, then comes up and crashes into the ground
    rest, up, dwn = V((-.40, 0, 1.12)), V((-.10, -.05, 1.82)), V((-.62, 0, 1.00)); g = rest + (up - rest) * A.wind + (dwn - rest) * A.go + V((.10, 0, .14)) * A.hurt; q0 = math.pi; q = q0 + (-.45 - q0 + math.pi * 0) * A.wind + (1.95 - q0) * A.go + .25 * A.hurt; d = V((-math.sin(q), 0, math.cos(q)))
    for s in (-1, 1):
        a = ch + V((0, s * .27, .12)); c = g + V((0, s * .035, 0)) - d * (.05 + .06 * s); b = a.lerp(c, .5) + V((.10, s * .20, -.08)); up_ = (b - a).normalized(); lo = (c - b).normalized()
        loft('pauldron', [tuple(a + V((.0, 0, .10))) + (.09, .07), tuple(a + V((0, s * .05, .03))) + (.150, .125), tuple(a + V((0, s * .08, -.07))) + (.128, .105)], st, seg=10, n=2, parent=e, smooth=False); tube('pr', [a + V((.135 * math.cos(t), s * .08 + .110 * math.sin(t), -.07)) for t in [i * tau / 14 for i in range(15)]], .014, gold, e, 5, 1)
        loft('upper', [tuple(a) + (.080, .080), tuple(b) + (.072, .072)], std, seg=10, n=1, parent=e, smooth=False); loft('elbow', [tuple(b - up_ * .06) + (.070, .070), tuple(b) + (.098, .092), tuple(b + lo * .06) + (.070, .070)], st, seg=8, n=1, parent=e, smooth=False); loft('fore', [tuple(b) + (.070, .070), tuple(b.lerp(c, .5)) + (.080, .076), tuple(c - lo * .06) + (.056, .056)], st, seg=10, n=1, parent=e, smooth=False); loft('gaunt', [tuple(c - lo * .14) + (.092, .088), tuple(c - lo * .05) + (.058, .056), tuple(c + lo * .01) + (.066, .062), tuple(c + lo * .06) + (.050, .05)], std, seg=8, n=1, parent=e, smooth=False)
    n = V((-d.z, 0, d.x)); tube('grip', [g - d * .20, g + d * .10], .026, lea, e, 8, 1); loft('pommel', [tuple(g - d * .27) + (.02, .02), tuple(g - d * .23) + (.045, .045), tuple(g - d * .19) + (.02, .02)], gold, seg=10, parent=e); tube('guard', [g + d * .10 - Y * .21 , g + d * .115, g + d * .10 + Y * .21], .028, gold, e, 8, 1)
    Lb = 1.04; vs = []; fs = []
    for i in range(9): u = i / 8; wd = .060 * (1 - .35 * u) * (1 if i < 8 else .05); p = g + d * (.11 + Lb * u); vs += [p + Y * wd, p + n * .016, p - Y * wd, p - n * .016]
    for i in range(8): fs += [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for j in range(4)]
    mesh('sword', vs, fs, steel, False, e)

def castle(f, e, A):
    st = mat('cst', '#9c948c', .92); std = mat('cstd', '#6e6868', .95); dk = mat('cdk', '#1c1a22', 1); roof = mat('croof', '#5c4c64', .8); wood = mat('cw', '#6a4a34', .85); w = tau * f / N; r = random.Random(5); fl = 1 + .5 * A.wind + .9 * A.go
    def tower(x, y, q, h, top=None):
        z = 0; g = group(parent=e)
        while z < h: loft('tw', [(x, y, z, q, q), (x, y, min(h, z + .42), q, q)], st if int(z * 10) % 2 == 0 else std, seg=12, n=1, parent=g, smooth=False); z += .42
        loft('cor', [(x, y, h, q, q), (x, y, h + .12, q * 1.22, q * 1.22), (x, y, h + .40, q * 1.22, q * 1.22)], st, seg=12, n=1, parent=g, smooth=False); [box('mer', (x + q * 1.12 * math.cos(a), y + q * 1.12 * math.sin(a), h + .54), (.24 * q, .24 * q, .30), st, g, (0, 0, a)) for a in [i * tau / 9 for i in range(9)]]
        for a, zz in ((-1.9, .35), (-1.2, .62), (-2.4, .78)): box('slit', (x + q * 1.0 * math.cos(a), y + q * 1.0 * math.sin(a), h * zz), (.10, .10, .38), dk, g, (0, 0, a))
        if top: loft('roof', [(x, y, h + .3, q * 1.05, q * 1.05), (x, y, h + .3 + top, .02, .02)], roof, seg=12, n=1, parent=g, smooth=False)
        return g
    a = tower(-1.0, 0, .72, 3.0); b = tower(1.0, .1, .78, 3.6); k = tower(.1, 1.4, 1.0, 4.4); a.location.z += .05 * A.go; k.rotation_euler.y = .012 * A.kick
    for z in range(5):
        for i in range(5): box('blk', (-.72 + i * .36 + (z % 2) * .12, -.25, .24 + z * .48), (.35, .62, .46), st if (i + z) % 3 else std, e, bevel=.02)
    [box('mer', (-.55 + i * .36, -.45, 2.62), (.20, .20, .30), st, e) for i in range(4)]; loft('gate', [(0, -.58, 0, .34, .04), (0, -.58, .80, .34, .04), (0, -.58, 1.15, .22, .04), (0, -.58, 1.25, .02, .02)], dk, seg=12, n=2, side=(1, 0, 0), parent=e); [box('bar', (x, -.62, .55), (.035, .04, 1.1), wood, e) for x in (-.2, -.07, .07, .2)]
    # cracks and fire where the guns have hit it
    fire = [mat('f0', '#ffc040', .9, emit=.75), mat('f1', '#ff7c1c', .9, emit=.75), mat('f2', '#d83c14', .9, emit=.7)]; smk = [mat('smk%d' % j, q, 1) for j, q in enumerate(('#3a3638', '#575054', '#787074'))]
    for (x, y, z, q) in ((-1.0, -.35, 3.0, .34), (.15, 1.0, 4.4, .46), (1.0, -.40, 2.3, .26)):
        for i in range(14): px = x + r.uniform(-1, 1) * q; h = r.uniform(.7, 1.2) * q * (2.2 - .9 * (i % 3) / 2) * fl * (1 + .25 * math.sin(w * (1 + i % 2) + i * 1.7)); s1, s2 = .05 * math.sin(w + i), .12 * math.sin(w + i + 1); y2 = y - .05 * (i % 3); loft('fl', [(px, y2, z - .04, q * .30, q * .24), (px, y2, z + h * .2, q * .38, q * .26), (px + s1, y2, z + h * .5, q * .25, q * .2), (px + s1 + s2 * .5, y2, z + h * .78, q * .11, q * .1), (px + s2, y2, z + h, .006, .006)], fire[2 - i % 3], seg=8, n=3, parent=e)
        for i in range(5): u = (i + f / N) / 5; m = V((x + .55 * u + .08 * math.sin(i * 2 + w), y + .3, z + q * 1.0 + 1.7 * u)); k_ = q * (.35 + .75 * u) * min(1, 6 * (1 - u)) * (1 + .3 * A.go); loft('puff', [tuple(m + Z * k_ * b) + (k_ * c, k_ * c) for b, c in ((-.9, .3), (-.5, .85), (0, 1), (.5, .8), (.9, .25))], smk[min(2, int(u * 3))], seg=8, n=1, parent=e)
    [box('rub', (r.uniform(-1.9, 1.7), r.uniform(-1.3, -.7), .10), (r.uniform(.16, .36),) * 3, st if i % 2 else std, e, (r.random() * 3, r.random() * 3, r.random() * 3)) for i in range(16)]

def cannon(f, e, A):
    # an early gun: iron bars held by hoops, tied into a wooden trough on a sledge
    iron = mat('iron', '#6c6e7c', .4, .8); hoop = mat('hoop', '#3c3c48', .45, .8); wood = mat('wood', '#94623c', .85); woodd = mat('woodd', '#5e3c28', .9); rope = mat('rope', '#cdb07c', .95); void = mat('void', '#08080c', 1); st = mat('shot', '#a8a4a4', .9); b = group(parent=e); s_ = group(parent=e)
    ax = V((math.cos(.14), 0, -math.sin(.14))); o = V((0, 0, .72)); P = lambda u: tuple(o + ax * u)
    loft('tube', [P(-1.12) + (.235, .235), P(-1.06) + (.25, .25), P(.50) + (.25, .25), P(.56) + (.17, .17), P(1.02) + (.16, .16), P(1.06) + (.05, .05)], iron, seg=16, n=1, parent=b, smooth=False); loft('bore', [P(-1.135) + (.17, .17), P(-1.13) + (.17, .17)], void, seg=16, n=1, parent=b)
    for u, q in ((-1.06, .27), (-.80, .262), (-.54, .262), (-.28, .262), (-.02, .262), (.24, .262), (.50, .265), (.72, .18), (.94, .18)): c = V(P(u)); n1 = V((ax.z, 0, -ax.x)); tube('ring', [c + Y * q * math.cos(a) + n1 * q * math.sin(a) for a in [i * tau / 18 for i in range(19)]], .036, hoop, b, 6, 1)
    for s in (-1, 1): box('beam', (.10, s * .30, .42), (2.5, .16, .30), wood, s_, (0, .09, 0), .02); box('run', (.10, s * .36, .12), (2.7, .16, .18), woodd, s_, bevel=.02); [box('post', (x, s * .36, .30), (.16, .14, .36), woodd, s_) for x in (-.9, .1, 1.1)]
    [box('cross', (x, 0, .20), (.16, .9, .14), woodd, s_) for x in (-1.0, 0, 1.1)]; box('stop', (1.22, 0, .60), (.18, .74, .70), wood, s_, (0, -.15, 0), .02)
    for u in (-.42, .36): c = V(P(u)); [tube('lash', [c + V((q * .05, .33 * math.cos(a), .31 * math.sin(a))) for a in [-.5 + i * (math.pi + 1) / 14 for i in range(15)]], .030, rope, b, 6, 1) for q in (-1, 0, 1)]
    b.location = (.16 * A.kick, 0, 0); s_.location = (.22 * A.kick, 0, 0); b.rotation_euler.y = .05 * A.kick + .07 * A.hurt
    for x, y, z in ((1.75, -.3, .17), (2.1, -.1, .17), (1.95, -.45, .17), (1.93, -.26, .43)): rocky(lambda u, v: V((x, y, z)) + V((math.cos(u * tau) * math.sin(v * math.pi), math.sin(u * tau) * math.sin(v * math.pi), math.cos(v * math.pi))) * .17, 12, 8, st, .02, 5, x, e)

def lights():
    world('#66748c', .9); sun((.74, .30, -.46), 7.0, '#ffe6bc', .03); sun((-.5, .6, -.4), 1.0, '#8ca4d8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 280, '#c0cce0'); area('rim', (6, 18, 7), (2, 10, 1.6), 2, 1200, '#d8e4ff')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); grass = mat('grass', '#74783e', .95, 0, '#4a5630', 1.2, .6, 9); mud = mat('mud', '#6c5640', .95, 0, '#4a3c30', 1.4, .8, 9); wood = mat('wd', '#6a4c34', .9); thatch = mat('th', '#a88a54', 1); wall = mat('wl', '#b8a88c', .95); stone = mat('stone', '#94908c', .95); dk = mat('dk', '#2a2622', 1)
            hill = lambda x, y: .06 * noise.noise(V((x * .7, y * .7, 0))) + .03 * noise.noise(V((x * 3, y * 3, 0))) + (max(0, y - 22) * .035) * (1 + .7 * math.sin(x * .07 + 1)) + 1.1 * max(0, noise.noise(V((x * .05, y * .05, 3)))) * min(1, max(0, (y - 20) / 20))
            def ground(u, v): y = 3 + 90 * v ** 2; x = (u - .5) * (14 + y * 1.6); return (x, y, hill(x, y))
            cloth('ground', ground, 280, 170, grass, None, .001)
            cloth('field', lambda u, v: (lambda x, y: (x, y, hill(x, y) + .012 + .04 * abs(math.sin(x * 2.2))))((u - .5) * 26 - 1, 5.0 + v * 9), 260, 60, mud, None, .001)
            for m, w0 in ((grass, 1), (thatch, 0)):      # stubble and tufts, all in one mesh so it builds quickly
                vs, fs = [], []
                for i in range(1000 if w0 else 500): y = 4 + 24 * r.random() ** 1.5; x = r.uniform(-.8, .8) * (6 + y); h = r.uniform(.08, .24); q = .012 + y * .001; z = hill(x, y); n = len(vs); vs += [(x - q, y, z), (x + q, y, z), (x + r.uniform(-.05, .05), y, z + h)]; fs.append((n, n + 1, n + 2))
                mesh('tf', vs, fs, m, False)
                y = 4 + 24 * r.random() ** 1.5; x = r.uniform(-.8, .8) * (6 + y); h = r.uniform(.08, .24); p = V((x, y, hill(x, y))); tube('tf', [p, p + V((r.uniform(-.05, .05), 0, h))], .012 + y * .0010, grass if i % 3 else thatch, None, 3, 1, .002)
            for x, y, q in ((-20, 46, 1.0), (-15.5, 48, .8), (-25, 50, .9), (-11, 52, .9), (3, 56, .8), (-30, 54, 1.0)): z = hill(x, y); box('hs', (x, y, z + 1.0 * q), (3.2 * q, 2.4 * q, 2.0 * q), wall); mesh('rf', [(x - 1.9 * q, y - 1.6 * q, z + 1.8 * q), (x + 1.9 * q, y - 1.6 * q, z + 1.8 * q), (x + 1.9 * q, y, z + 3.5 * q), (x - 1.9 * q, y, z + 3.5 * q), (x - 1.9 * q, y + 1.6 * q, z + 1.8 * q), (x + 1.9 * q, y + 1.6 * q, z + 1.8 * q)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], thatch, False)
            x, y = -21, 58; z = hill(x, y); box('ch', (x, y, z + 2.2), (6, 3, 4.4), stone); box('ct', (x - 3.6, y, z + 4), (2.6, 2.8, 8), stone); loft('sp', [(x - 3.6, y, z + 8, 1.6, 1.6), (x - 3.6, y, z + 14, .02, .02)], dk, seg=4, n=1, smooth=False)
            for i in range(80): x = r.uniform(-60, 60); y = r.uniform(58, 86); q = r.uniform(1.2, 2.6); z = hill(x, y); loft('tr', [(x, y, z, q * .7, q * .7), (x, y, z + q * .9, q, q), (x, y, z + q * 1.9, q * .6, q * .6), (x, y, z + q * 2.3, .1, .1)], mat('tree', '#44542f', .95) if i == 0 else bpy.data.materials['tree'], seg=7, n=1, smooth=False)
            for x, y, m1 in ((-8.6, 22, '#3458a0'), (-11.5, 25, '#b0302c'), (-6.2, 27, '#b0302c'), (1.5, 30, '#3458a0')):       # a camp: tents in both sides' colours
                a_, b_ = mat('ta', m1, .9), mat('tb', '#e4dcc4', .9); q = 1.35; z = hill(x, y)
                for i in range(12): a0, a1 = tau * i / 12, tau * (i + 1) / 12; P = lambda a, rr, h: (x + rr * math.cos(a) * q, y + rr * math.sin(a) * q, z + h * q); mesh('tent', [P(a0, 1, 0), P(a1, 1, 0), P(a1, 1, 1), P(a0, 1, 1), P(a0, 1.12, .95), P(a1, 1.12, .95), (x, y, z + 2.0 * q)], [(0, 1, 2, 3), (4, 5, 6)], a_ if i % 2 else b_, False)
                tube('tp', [V((x, y, z + 1.9 * q)), V((x, y, z + 2.7 * q))], .05, wood, None, 5, 1); cloth('pn', lambda u, v: (x + 1.2 * u, y + .12 * math.sin(u * 6), z + 2.65 * q - .45 * v * (1 - u) - .06 * u), 8, 3, a_, None)
            for i in range(9): x = -7.6 + i * .52; y = 11.2 + .22 * i; [tube('stake', [V((x + q * .16, y - q * .3, 0)), V((x - q * .3, y - .2, 1.05 + .12 * math.sin(i * 3)))], .055, wood, None, 6, 1, .012) for q in (-1, 1)]
            tube('rail', [V((-7.8, 11.0, .55)), V((-3.2, 13.0, .55))], .05, wood, None, 6, 1)
        elif part == 'war':
            stage(k, sm, .5, 1); lights(); point((1.2, 9.5, 4.5), 160, '#ffe0b0', .4); e = group((3.45, 13.2, 0), 62 - 44 * A.go, 1); e.scale = (2.05, 2.05, 1.76); armour(f, e, A); tilt(e, 3 * A.hurt - 3 * A.go, 0); catcher('#6c5640')
        elif part == 'home':
            stage(k, sm, .6, 1, 576); lights(); point((5.4, 12.6, 3.6), 120, '#ff9040', .4); e = group((7.0, 17.4, 0), 14, .92); castle(f, e, A); tilt(e, 1.2 * A.hurt, 1.0); catcher('#6c5640')
        elif part == 'gun':
            stage(k, sm, .4, .9); lights(); e = group((1.12, 9.2, 0), 26, .80); cannon(f, e, A); catcher('#6c5640')
        else:
            stage(k, sm, .05, .7); lights(); point((-3, 7, 2.2), 60, '#ffe0b8', .3); ranks(LOOKS, [(i % 2, -1.95 + i * .54 + j * .24, 9.9 + j * .75) for j in (1, 0) for i in range(4)], f, N, A, 26, .72); catcher('#6c5640')
        shoot(f'{out}/{part}_{f}.png')
