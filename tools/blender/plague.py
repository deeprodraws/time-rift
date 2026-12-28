# The Black Death, chapter 3. blender -b -P tools/blender/plague.py -- OUT part frames scale samples
# parts: town | rider | horse | bell | rats
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import horse as H_
N = 8; tau = 2 * math.pi

def cloth(name, fn, nu, nv, m, parent, thick=.012):
    vs = [V(fn(i / nu, j / nv)) for i in range(nu + 1) for j in range(nv + 1)]; o = mesh(name, vs, [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)], m, True, parent); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; return o

def death(f, e, rd, hs, bl):
    A = act(f, N); t = f / N; w = tau * t; r = random.Random(4); bob = .018 * math.sin(2 * w)
    robe = mat('robe', '#46525a', .9, 0, '#262e38', 4, .7, 24); inner = mat('inner', '#0c0e12', 1); bone = mat('bone', '#d8cfae', .6, 0, '#a8996e', 7, .4, 26); dark = mat('dk', '#0e0d10', .5); green = mat('green', '#b8ff70', .3, emit=2.2); bronze = mat('bronze', '#a87838', .32, .9, '#5e4a26', 6, .25, 24); iron = mat('iron', '#4a4a50', .4, .9); rope = mat('rope', '#7a6440', .9)
    H_.horse(t, mat('pale', '#b9bfa6', .7, 0, '#7f8a72', 3.5, .5, 30), dark, mat('mane', '#5d6658', .8, 0, '#2e3630', 8), hs, .86, True, 1.0, green, .62)
    for s in (-1, 1): tube('rein', [V((-1.38, s * .06, 1.26)), V((-.8, s * .16, 1.30)), V((-.25, s * .10, 1.80))], .010, rope, hs, 6)
    # rider: a long robe, wider at the hem, over the saddle and down both sides
    hip = V((.02, 0, 1.56 + bob)); neck = V((-.10, 0, 2.30 + bob))
    loft('body', [tuple(hip) + (.24, .27), tuple(hip.lerp(neck, .35)) + (.21, .25), tuple(hip.lerp(neck, .72)) + (.22, .31), tuple(hip.lerp(neck, .93)) + (.15, .24), tuple(neck) + (.08, .09)], robe, seg=26, pw=2.2, parent=rd)
    def under(u, v):    # torn underskirts, hanging nearly to the stones
        a = v * tau; L_ = 1.18 + .16 * math.sin(v * 31) + .13 * math.sin(v * 83); return (.04 + .10 * u - .30 * math.cos(a) * (1 + .35 * u) + .02 * math.sin(v * 60) + .05 * u * math.sin(w + v * 9), .17 * math.sin(a) + .03 * math.sin(v * 71) * u, 1.6 - L_ * u)
    cloth('under', under, 24, 90, robe, rd)
    def skirt(u, v):    # over the near and far flank
        a = (v - .5) * 2; q = abs(a); fold = .035 * math.sin(v * 58) * (.25 + u) + .02 * math.sin(v * 23 + w); L_ = 1.05 + .16 * math.sin(v * 37) + .09 * math.sin(v * 91); x = .02 - .34 * math.cos(a * math.pi) * (1 + .55 * u) + .05 * u * math.sin(w + v * 8)
        y = math.sin(a * math.pi) * (.24 + .13 * min(1, u * 2.2)) + (.03 * math.sin(a * math.pi) * u); return (x + fold * .6, y * 1.06 + fold, 1.74 + bob - L_ * u * (.55 + .45 * abs(math.sin(a * math.pi))))
    cloth('skirt', skirt, 30, 130, robe, rd)
    def cape(u, v):     # blown back over the horse and trailing to the ground
        a = (v - .5) * 2; wv = math.sin(u * 6 - w + a * 1.6); L_ = 1 + .10 * math.sin(v * 41) + .06 * math.sin(v * 77); uu = u * L_
        return (.02 + .10 * u + 1.18 * uu ** 1.15 + .05 * math.sin(a * 11) * u, a * (.30 + .20 * u) + .10 * wv * u + .035 * math.sin(a * 17 + u * 4) * (.4 + u), 2.24 + bob - .34 * uu - 1.42 * uu ** 2.4 + .09 * wv * u + .045 * math.sin(a * 15 + u * 3) * (.3 + u) - .10 * a * a)
    cloth('cape', cape, 54, 70, robe, rd)
    # hood: a deep cowl hanging forward over a skull
    hc = neck + V((-.10, 0, .16)); look = V((-.93, -.22, -.30)).normalized(); hs_ = V((0, 0, 1)).cross(look).normalized(); hu = look.cross(hs_); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + look * a + hs_ * b + hu * c
    def cowl(u, v):
        a = (v - .5) * 2 * 2.75; rr = .20 * math.sqrt(max(0, 1 - (1 - min(1, u * 1.7)) ** 2)) + .022 * u; x = -.20 + .40 * u; lip = .03 * math.cos(a) * u; peak = .05 * max(0, math.cos(a)) * (1 - u) ; fold = .010 * math.sin(a * 9) * u
        return at(x + lip + .03 * max(0, math.cos(a)) * u, math.sin(a) * (rr * .86 + fold), math.cos(a) * (rr * 1.10 + fold) + peak - .02)
    cloth('cowl', cowl, 20, 44, robe, rd, .018); tube('hem', [V(cowl(1, i / 24)) for i in range(25)], .013, mat('hem', '#93a39a', .8), rd, 6, 1); loft('void', [tuple(at(-.10, 0, 0)) + (.15, .13), tuple(at(-.02, 0, 0)) + (.16, .14), tuple(at(0, 0, 0)) + (.15, .13)], inner, seg=18, side=tuple(hs_), parent=rd)
    loft('skull', [tuple(at(.02, 0, .115)) + (.05, .06), tuple(at(.02, 0, .07)) + (.098, .104), tuple(at(.03, 0, .0)) + (.092, .100), tuple(at(.035, 0, -.055)) + (.074, .074), tuple(at(.04, 0, -.115)) + (.062, .048), tuple(at(.045, 0, -.145)) + (.035, .032)], bone, seg=18, side=tuple(hs_), parent=rd)
    for s in (-1, 1):
        loft('socket', [tuple(at(.085, s * .036, .035)) + (.012, .012), tuple(at(.112, s * .038, .014)) + (.038, .033), tuple(at(.100, s * .036, -.012)) + (.010, .010)], inner, seg=10, side=tuple(hs_), parent=rd); loft('spark', [tuple(at(.134, s * .036, .021)) + (.002, .002), tuple(at(.140, s * .036, .010)) + (.007, .007), tuple(at(.134, s * .036, .005)) + (.002, .002)], green, seg=8, side=tuple(hs_), parent=rd)
        loft('cheek', [tuple(at(.10, s * .028, -.028)) + (.012, .014), tuple(at(.075, s * .068, -.022)) + (.014, .012)], bone, seg=8, side=tuple(hs_), parent=rd)
    loft('nose', [tuple(at(.124, 0, -.015)) + (.004, .004), tuple(at(.126, 0, -.038)) + (.018, .018)], inner, seg=6, side=tuple(hs_), parent=rd)
    for i in range(6): a = at(.112 - abs(i - 2.5) * .006, (i - 2.5) * .014, -.066); tube('tooth', [a, a - hu * .034], .0062, bone, rd, 5, 1)
    # the arm held out, sleeve hanging open; a rope wound round it carries the bell
    sh = hip.lerp(neck, .84) + V((-.04, .22, 0)); el = sh + V((-.38, .12, .02)); wr = el + V((-.42, .02, .26)); g = [sh, el, wr]
    rows = [];
    for i in range(17): u = i / 16; p = sh.lerp(el, u * 2) if u < .5 else el.lerp(wr, u * 2 - 1); q = .115 - .02 * math.sin(u * 3) + .012 * math.sin(i * 2.1); rows.append((p.x, p.y, p.z - .13 * max(0, u - .35), q + .17 * max(0, u - .35), q * .8))
    loft('sleeve', rows, robe, seg=18, n=2, parent=rd); loft('mouth', [tuple(V(rows[-1][:3]) + V((.03, 0, 0))) + (.17, .068), tuple(V(rows[-1][:3]) + V((-.012, 0, 0))) + (.165, .064)], inner, seg=16, parent=rd)
    wr = wr + V((-.02, 0, 0)); tube('wrist', [wr + V((.10, 0, 0)), wr + V((-.10, 0, .01))], .026, bone, rd, 8); loft('fist', [tuple(wr + V((-.07, 0, .01))) + (.036, .032), tuple(wr + V((-.12, 0, .01))) + (.048, .042), tuple(wr + V((-.17, 0, 0))) + (.036, .034)], bone, seg=10, pw=3, parent=rd)
    sw = .20 * math.sin(w) * (1 - A.on) + .62 * A.wind - .85 * A.go + .5 * A.kick - .4 * A.hurt; P0 = wr + V((-.12, -.01, -.03)); dn = V((math.sin(sw), 0, -math.cos(sw))); sd = V((dn.z, 0, -dn.x)); Q = lambda d, x=0: tuple(P0 + dn * d * .92 + sd * x)
    for i in range(4): tube('coil', [wr + V((-.07 - i * .026, .05 * math.cos(q), .008 + .055 * math.sin(q))) for q in [k * tau / 8 for k in range(9)]], .011, rope, bl, 5, 1)
    tube('rope', [V(Q(0)), V(Q(.20))], .014, rope, bl, 6, 2); tube('crown', [V(Q(.27, .05 * math.cos(a)))+ dn * -.05 * math.sin(a) for a in [k * math.pi / 6 for k in range(7)]], .016, bronze, bl, 6, 1)
    prof = ((.25, .03), (.27, .09), (.30, .125), (.38, .145), (.48, .165), (.57, .20), (.63, .245), (.66, .262), (.685, .262)); loft('bell', [Q(d) + (q, q) for d, q in prof], bronze, seg=30, n=3, parent=bl)
    for d, q in ((.315, .135), (.335, .139), (.55, .194), (.60, .222)): loft('band', [Q(d - .008) + (q, q), Q(d) + (q + .010, q + .010), Q(d + .008) + (q + .004, q + .004)], bronze, seg=30, n=1, parent=bl)
    loft('hollow', [Q(.60) + (.20, .20), Q(.688) + (.236, .236)], inner, seg=24, n=1, parent=bl); sw2 = .34 * math.sin(w - .9) * (1 - A.on) + .3 * A.wind - .2 * A.go - .7 * A.kick; dn2 = V((math.sin(sw2), 0, -math.cos(sw2))); a = V(Q(.50)); tube('clap', [a, a + dn2 * .22], .014, iron, bl, 6, 1); loft('ball', [tuple(a + dn2 * .18) + (.02, .02), tuple(a + dn2 * .225) + (.045, .045), tuple(a + dn2 * .27) + (.012, .012)], iron, seg=12, parent=bl)

def rat(e, ph, fur, skin, dark, eye):
    w = tau * ph; b = .012 * abs(math.sin(w)); st = .5 + .5 * math.sin(w)
    B = [loft('b', [(-.10, 0, .085 + b, .035, .032), (-.03, 0, .10 + b, .055, .048), (.07, 0, .105 + b * 1.4, .066, .058), (.15, 0, .085 + b, .05, .048), (.20, 0, .07 + b, .015, .015)], seg=14), loft('h', [(-.09, 0, .09 + b, .038, .034), (-.145, 0, .095 + b, .035, .031), (-.195, 0, .078 + b, .02, .018), (-.225, 0, .070 + b, .008, .008)], seg=12)]
    weld(B, 'rat', fur, .008, 2, e)
    for s in (-1, 1):
        loft('ear', [(-.120, s * .022, .120 + b, .012, .008), (-.112, s * .034, .143 + b, .021, .008), (-.108, s * .038, .158 + b, .006, .003)], skin, seg=8, parent=e); loft('eye', [(-.172, s * .022, .096 + b, .002, .002), (-.168, s * .025, .098 + b, .007, .006), (-.162, s * .024, .098 + b, .002, .002)], eye, seg=6, parent=e)
        for x, q in ((-.05, 0), (.12, math.pi)): a = w + q + (s > 0) * .8; dx = .055 * math.cos(a); tube('leg', [V((x, s * .035, .07 + b)), V((x + dx * .5 + .015, s * .045, .04)), V((x + dx, s * .045, max(.006, .022 * math.sin(a)))), V((x + dx - .025, s * .045, max(.004, .018 * math.sin(a))))], .013, skin, e, 6, 2, .007)
    tube('tail', [V((.19, 0, .075 + b)), V((.28, .02 * math.sin(w), .06)), V((.38, -.035 * math.sin(w), .05)), V((.47, .045 * math.sin(w + 1), .06))], .013, skin, e, 6, 3, .003)

def house(x, y, yaw, w, d, h, r, M, storeys=2, lit=.35):
    e = group((x, y, 0), yaw); wall = M['wall'][r.randrange(3)]; z = 0; T = M['timber']
    for s in range(storeys):
        hh = h / storeys; ov = .14 * s; W_, D_ = w + ov * 2, d + ov * 2; box('w', (0, 0, z + hh / 2), (W_, D_, hh), wall if s else M['stone'] if storeys > 1 else wall, e); fy = -D_ / 2 - .03
        for q in (-1, 1): box('t', (q * (W_ / 2 - .06), fy, z + hh / 2), (.12, .07, hh), T, e); box('t', (q * (W_ / 2 + .02), 0, z + hh / 2), (.05, .12, hh), T, e)
        box('t', (0, fy, z + .06), (W_, .08, .13), T, e); box('t', (0, fy, z + hh - .06), (W_, .08, .12), T, e)
        for sx in (-1, 1): box('t', (sx * (W_ / 2 + .02), 0, z + .06), (.05, D_, .13), T, e)
        n = max(2, int(w / .9))
        for i in range(n):
            cx = (i + .5) / n * W_ - W_ / 2; on = r.random() < lit; box('win', (cx, fy + .01, z + hh * .55), (.34, .05, .46), M['lit'] if on else M['pane'], e); [box('f', (cx + a, fy - .01, z + hh * .55), (.05, .06, .56), T, e) for a in (-.19, 0, .19)]; [box('f', (cx, fy - .01, z + hh * .55 + a), (.43, .06, .05), T, e) for a in (-.25, 0, .25)]
            if i and s: box('t', (i / n * W_ - W_ / 2, fy, z + hh / 2), (.10, .07, hh), T, e); box('b', ((i / n * W_ - W_ / 2) + (.18 if i % 2 else -.18), fy, z + hh * .25), (.08, .06, hh * .55), T, e, (0, .55 if i % 2 else -.55, 0))
        z += hh
    if storeys: box('door', (w * .22, -d / 2 - .05, .48), (.42, .08, .96), T, e)
    rh = w * .72; ov = .16 * storeys + .12; D_ = d / 2 + ov
    for i in range(9):      # tiled gable roof, row over row, ridge front to back
        u = i / 9; [box('tile', (s * ((w / 2 + ov) * (1 - u - .055)), 0, z + rh * (u + .055) - .04), ((w / 2 + ov) / 9 * 1.35, D_ * 2, .06), M['roof'][(i + (s > 0)) % 2], e, (0, s * math.atan2(rh, w / 2 + ov) + s * .10, 0)) for s in (-1, 1)]
    g = mesh('gable', [(-w / 2 - ov * .7, -D_ + .10, z), (w / 2 + ov * .7, -D_ + .10, z), (0, -D_ + .10, z + rh * .94), (-w / 2, D_ - .1, z), (w / 2, D_ - .1, z), (0, D_ - .1, z + rh * .94)], [(0, 1, 2), (4, 3, 5)], wall, False, e)
    for q in (-1, 1): a = math.atan2(rh, w / 2 + ov); box('t', (q * (w / 4 + ov / 2), -D_ + .06, z + rh * .47), (math.hypot(rh, w / 2 + ov), .08, .11), T, e, (0, q * a, 0))
    box('t', (0, -D_ + .06, z + rh * .45), (.10, .07, rh * .9), T, e); box('t', (0, -D_ + .06, z + rh * .36), (w * .62, .07, .09), T, e); box('gw', (0, -D_ + .07, z + rh * .20), (.30, .06, .34), M['lit'] if r.random() < lit else M['pane'], e)
    if r.random() < .8: box('chim', (w * .24, .2, z + rh * .85), (.34, .34, .9), M['stone'], e); box('chim', (w * .24, .2, z + rh * .85 + .47), (.44, .44, .10), M['stone'], e)

def lights():
    world('#24404a', .75); sun((-.28, -.80, -.52), 3.2, '#b8f0d0', .03); area('moon', (3.0, 17, 7), (1, 10, 1.6), 2, 2900, '#c4ffd8'); point((-3.3, 7.6, 2.1), 330, '#ffb060', .15); area('fill', (-4, 2, 3), (1, 10, 1.6), 4, 210, '#7fc0b8')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        if part == 'town':
            s = stage(k, sm); lights(); r = random.Random(7); M = dict(wall=[mat('w1', '#b8a888', .95, 0, '#8d8068', 4, .5, 20), mat('w2', '#a39a86', .95, 0, '#777262', 4, .5, 20), mat('w3', '#b09478', .95, 0, '#806a56', 4, .5, 20)], stone=mat('stone', '#7a7c78', .95, 0, '#4e5350', 5, .9, 9), timber=mat('timber', '#33261f', .9, 0, '#1e1716', 6, .5, 20), roof=[mat('r1', '#5a4440', .8, 0, '#38302f', 14, .8, 24), mat('r2', '#4a3a3a', .8, 0, '#2e2829', 14, .8, 24)], lit=mat('lit', '#ffb24a', .5, emit=2.2), pane=mat('pane', '#1c2c34', .15))
            for a in ((-6.4, 12.5, 26, 3.2, 3.4, 3.6, 2), (-7.2, 17.5, 20, 3.0, 3.4, 4.2, 2), (-5.2, 22, 14, 2.9, 3, 3.4, 2), (-2.3, 27, 6, 3.2, 3, 3.6, 2), (1.3, 29, 0, 3.0, 3, 2.7, 2), (8.0, 27, -10, 3.2, 3, 3.0, 2), (8.8, 21, -16, 3.4, 3.4, 4.0, 2), (8.6, 15.5, -24, 3.3, 3.6, 4.0, 2), (-9.5, 24, 10, 3, 3, 4, 2), (12, 28, -10, 3, 3, 4, 2)): house(*a[:7][:6], r, M, a[6])
            # the church tower at the end of the street
            e = group((-.4, 36, 0)); box('tw', (0, 0, 4.6), (3.0, 3.0, 9.2), M['stone'], e); [box('b', (0, 0, z), (3.25, 3.25, .22), M['stone'], e) for z in (3.4, 6.3, 9.2)]; mesh('sp', [(-1.75, -1.75, 9.3), (1.75, -1.75, 9.3), (1.75, 1.75, 9.3), (-1.75, 1.75, 9.3), (0, 0, 14.4)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], M['roof'][1], False, e); [box('o', (q * .6, -1.52, 7.7), (.62, .1, 1.7), M['pane'], e) for q in (-1, 1)]; box('c', (0, 0, 14.9), (.10, .10, 1.1), M['timber'], e); box('c', (0, 0, 15.1), (.55, .10, .10), M['timber'], e)
            # wet cobbles, each stone separate
            cob = [mat('cob' + str(i), c, .38, 0, d, 3, .3, 12) for i, (c, d) in enumerate((('#59605c', '#3c4442'), ('#4a5250', '#30383a'), ('#666860', '#474a46')))]; vs = [[], [], []]; fs = [[], [], []]; y = 4.2
            while y < 30:
                sz = .20 + .010 * y; x = -(y * .62) + r.random() * sz
                while x < y * .62:
                    k_ = r.randrange(3); b = len(vs[k_]); hh = r.uniform(.03, .075); X, Y = x + r.uniform(-.02, .02), y + r.uniform(-.02, .02); a, c = sz * r.uniform(.40, .50), sz * .44
                    for z, q in ((0, 1), (hh, .82), (hh * 1.35, .42)): vs[k_] += [(X + a * q * math.cos(i * tau / 8 + .39), Y + c * q * math.sin(i * tau / 8 + .39), z) for i in range(8)]
                    fs[k_] += [(b + l * 8 + i, b + l * 8 + (i + 1) % 8, b + l * 8 + 8 + (i + 1) % 8, b + l * 8 + 8 + i) for l in range(2) for i in range(8)] + [tuple(b + 16 + i for i in range(8))]; x += sz
                y += sz * .9
            [mesh('cobbles', vs[i], fs[i], cob[i], True) for i in range(3)]; mesh('mud', [(-40, 2, .012), (40, 2, .012), (40, 60, .012), (-40, 60, .012)], [(0, 1, 2, 3)], mat('mud', '#1c2624', .12, 0, '#2a322e', 2))
            # lamp on a bracket, a cart left in the road
            T = M['timber']; e = group((-4.0, 9.0, 0)); box('p', (0, 0, 1.3), (.10, .10, 2.6), T, e); box('a', (.28, 0, 2.5), (.6, .07, .07), T, e); box('br', (.18, 0, 2.3), (.5, .05, .05), T, e, (0, -.8, 0)); box('l', (.52, 0, 2.24), (.17, .17, .24), M['lit'], e); [box('lt', (.52, 0, z), (.23, .23, .04), T, e) for z in (2.11, 2.38)]
            e = group((3.9, 13.4, 0), -20); [box('pl', (0, 0, .75 + i * .16), (1.9, 1.0, .13), T, e) for i in range(3)]
            for s in (-1, 1): tube('wh', [V((.1 + .5 * math.cos(a), s * .60, .5 + .5 * math.sin(a))) for a in [i * tau / 20 for i in range(21)]], .045, T, e, 6, 1); [tube('sp', [V((.1, s * .6, .5)), V((.1 + .5 * math.cos(a), s * .60, .5 + .5 * math.sin(a)))], .025, T, e, 5, 1) for a in [i * tau / 8 for i in range(8)]]; box('sh', (-1.5, s * .4, .72), (1.5, .07, .07), T, e, (0, -.22, 0))
        else:
            stage(k, sm, 0 if part == 'rats' else .25, 1); lights(); e = group((1.95, 9.8, 0), 27, 1.0); catcher('#4a5250')
            if part == 'rats':
                r = random.Random(11); fur = [mat('fur' + str(i), c, .85, 0, d, 20, .8, 90) for i, (c, d) in enumerate((('#5a4a40', '#2e2624'), ('#6d6058', '#3c3432'), ('#3c3436', '#1e1a1e')))]; sk = mat('sk', '#b07a70', .6); dk = mat('dk', '#111', .3) if False else mat('dk', '#101010', .3); ey = mat('ey', '#c8ff80', .3, emit=2)
                for i, (x, y) in enumerate(((-1.35, 8.7), (-1.2, 9.4),  (-1.0, 7.7), (-.5, 9.4), (-.35, 8.2), (.05, 7.6), (.2, 8.8), (.7, 8.1), (.95, 9.0), (1.35, 7.7), (1.7, 8.5), (2.2, 8.0), (2.5, 8.9))): g = group((x, y, 0), r.uniform(-12, 30), r.uniform(1.25, 1.75)); rat(g, 2 * f / N + r.random(), fur[i % 3], sk, dk, ey); A = act(f, N); tilt(g, -6 * A.wind + 20 * A.go * (A.i == 2) + 14 * A.hurt, .15, .05 * A.wind - .12 * A.go, (0, 0, .10, .055, 0, 0, .07, .02)[A.i] * r.uniform(.6, 1.3) if A.on else 0)
            else:
                rd, hs, bl = group(parent=e), group(parent=e), group(parent=e); death(f, e, rd, hs, bl); A = act(f, N); tilt(e, 8 * A.wind - 2.5 * A.go + 5 * A.hurt, .75, .10 * A.hurt); mine = {'rider': rd, 'horse': hs, 'bell': bl}[part]
                if part == 'rider': [setattr(o, 'hide_render', True) for q in (hs, bl) for o in kids(q)]
                else: [cutout(q) for q in (rd, hs, bl) if q is not mine and not (part == 'horse' and q is bl)]; [setattr(o, 'hide_render', True) for o in kids(bl)] if part == 'horse' else None
        shoot(f'{out}/{part}_{f}.png')
