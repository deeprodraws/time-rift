# The Stone Calendar, chapter 8. blender -b -P tools/blender/calendar_stone.py -- OUT part frames scale samples
# parts: land | calendar | ring | sun | war
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd; from people import man, ranks
N = 8; tau = 2 * math.pi; Z = V((0, 0, 1))
LOOKS = [dict(id='e', coat='#6e4c40', coat2='#d8ccb0', skin='#a86c44', hair='#17100e', trim='#e8b848', legs='#a86c44', barelegs=1, boot='#7c4c2c', head='eagle', arm='club', shield='feather', face='#2c8c84', hem=.66, seed=3), dict(id='j', coat='#b47838', coat2='#a84028', skin='#9c6440', hair='#17100e', trim='#d8d0b0', legs='#9c6440', barelegs=1, boot='#8c5c30', head='jaguar', mottle=1, arm='club', shield='feather', face='#b83c30', hem=.70, seed=5)]

# The disc stands upright, its face toward -Y. P(r, a) is a point on the face; d is how far it stands out
def slab(n, r0, r1, d, m, e, seg=72, back=.12, bev=.02):
    vs, fs = [], []; ring = [(r0, back), (r0, -d + bev), (r0 + bev, -d), (r1 - bev, -d), (r1, -d + bev), (r1, back)]
    for i in range(seg): a = tau * i / seg; vs += [(r * math.cos(a), y, r * math.sin(a)) for r, y in ring]
    k = len(ring)
    for i in range(seg): fs += [(i * k + j, i * k + (j + 1) % k, ((i + 1) % seg) * k + (j + 1) % k, ((i + 1) % seg) * k + j) for j in range(k)]
    return mesh(n, vs, fs, m, False, e)
def tile(e, m, pts, d0, d1, n='tile', inset=.86):       # a flat carved shape standing out from d0 to d1. pts are (r, angle)
    q = [(r * math.cos(a), r * math.sin(a)) for r, a in pts]; cx, cz = sum(x for x, _ in q) / len(q), sum(z for _, z in q) / len(q); k = len(q)
    return mesh(n, [(x, -d0, z) for x, z in q] + [(cx + (x - cx) * inset, -d1, cz + (z - cz) * inset) for x, z in q], [tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m, False, e)
def mats(heat=0):
    return dict(st=mat('st', '#857c78', .92), hi=mat('hi', '#aaa090', .9), lo=mat('lo', '#4e484e', .95), red=mat('red', '#8a3a30', .9), teal=mat('teal', '#2e6a64', .9), och=mat('och', '#b48440', .9), dk=mat('dk', '#241c20', 1), jade=mat('jade', '#3c9c7c', .4))

def outer(e, f, A, M):
    turn = -tau / 20 * f / N if not A.on else -(tau / 20) * (0, .0, 0, 0, 0, 0, 0, 0)[A.i] - (-.16 * A.wind + .95 * A.go * (1 if A.i == 2 else 0) + (0, 0, 0, 1.45, 1.75, 1.88, 0, 0)[A.i]) + .10 * A.hurt; g = group(parent=e); g.rotation_euler = (0, turn, 0)
    slab('ringstone', 1.13, 1.78, .30, M['st'], g); [slab('rim', a, b, .345, M[m], g) for a, b, m in ((1.70, 1.78, 'hi'), (1.13, 1.18, 'hi'))]
    for i in range(20):      # twenty carved day signs
        a = tau * (i + .5) / 20; h = tau / 20 * .43; c = (M['red'], M['teal'], M['och'], M['hi'])[i % 2 * 1 + (i // 2 % 2) * 0]; tile(g, M['lo'], [(1.21, a - h), (1.21, a + h), (1.45, a + h), (1.45, a - h)], .30, .33); tile(g, c, [(1.24, a - h * .78), (1.24, a + h * .78), (1.42, a + h * .78), (1.42, a - h * .78)], .33, .375)
        if i % 2: tile(g, M['dk'], [(1.31, a - h * .3), (1.31, a + h * .3), (1.36, a + h * .3), (1.36, a - h * .3)], .375, .378, inset=1); tile(g, M['hi'], [(1.375, a - h * .5), (1.375, a + h * .5), (1.40, a + h * .5), (1.40, a - h * .5)], .375, .395)
        else: [tile(g, M['hi'], [(1.27 + .05 * j, a - h * .5), (1.27 + .05 * j, a + h * .5), (1.29 + .05 * j, a + h * .5), (1.29 + .05 * j, a - h * .5)], .375, .395) for j in range(3)]
    for i in range(20):      # sun points and feather bars round the edge
        a = tau * i / 20; h = tau / 20 * .40
        if i % 2 == 0: tile(g, M['och'], [(1.48, a - h), (1.48, a + h), (1.68, a)], .30, .40)
        else: [tile(g, M['red'] if j % 2 else M['hi'], [(1.48, a + (j - 1) * h * .7 - h * .28), (1.48, a + (j - 1) * h * .7 + h * .28), (1.67, a + (j - 1) * h * .7 + h * .28), (1.67, a + (j - 1) * h * .7 - h * .28)], .30, .36) for j in range(3)]

def body(e, f, A, M):
    # the middle band, which does not turn, on a stepped stone seat
    slab('core', .60, 1.12, .24, M['st'], e); slab('cr', 1.04, 1.12, .29, M['lo'], e); slab('cr', .60, .66, .30, M['hi'], e); slab('hole', .02, .60, .06, M['dk'], e)
    for i in range(4):      # four square panels for the four ages already ended
        a = tau * (i + .5) / 4; h = .33; tile(e, M['hi'], [(.70, a - h * 1.1), (.70, a + h * 1.1), (1.01, a + h), (1.01, a - h)], .24, .33); tile(e, M['teal'] if i % 2 else M['red'], [(.75, a - h * .85), (.75, a + h * .85), (.96, a + h * .8), (.96, a - h * .8)], .33, .36); [tile(e, M['hi'], [(.78 + j * .055, a - h * .5), (.78 + j * .055, a + h * .5), (.80 + j * .055, a + h * .5), (.80 + j * .055, a - h * .5)], .36, .385) for j in range(3)]
        b = tau * i / 4; tile(e, M['och'], [(.68, b - .17), (.68, b + .17), (1.02, b)], .24, .36); [tile(e, M['lo'], [(.72, b + s * .30 - .05), (.72, b + s * .30 + .05), (.98, b + s * .22 + .03), (.98, b + s * .22 - .03)], .24, .29) for s in (-1, 1)]
    for j, (w, h, z) in enumerate(((3.5, .42, -1.98), (2.7, .40, -1.58))):
        n = int(w / .38); [box('seat', (-w / 2 + (i + .5) * w / n, -.05, z), (w / n * .97, 1.5 - j * .4, h * .97), M['st'] if (i + j) % 3 else M['hi'], e, bevel=.03) for i in range(n)]
        [box('seatc', (-w / 2 + (i + .5) * w / 7, -.05 - (1.5 - j * .4) / 2, z), (w / 7 * .6, .10, h * .5), M[('red', 'teal')[i % 2]], e, bevel=.02) for i in range(7)]
    for s in (-1, 1): box('arm', (s * 1.42, -.05, -1.10), (.40, .95, .95), M['st'], e, (0, -s * .42, 0), .04); box('armt', (s * 1.42, -.56, -1.10), (.26, .08, .62), M['red'], e, (0, -s * .42, 0), .02)

def face(e, f, A, M):
    # the sun's own face, cut in the stone: eyes are plain hollows
    g = group(parent=e); k = A.wind + A.go; push = .10 * A.wind + .22 * A.go - .06 * A.hurt; g.location = (0, -push, 0); g.rotation_euler = (0, .12 * A.hurt, 0)
    hot = mat('hot', '#2a1c1c', .9) if k < .2 else mat('hot', '#ff8a28' if k < .8 else '#ffb840', .8, emit=.9); st = mat('fst', '#a88a6c' if k < .2 else '#c88448', .9); std = mat('fstd', '#6c5048', .95); teal, red, hi, dk = M['teal'], M['red'], M['hi'], M['dk']
    slab('disc', .02, .585, .22, std, g, 40); slab('dr', .52, .585, .30, M['och'], g, 40); F = lambda x, z, d: V((x, -d, z)); S = lambda n, rows, m, seg=12, sm=False: loft(n, [(x, -d, z, a, b) for x, d, z, a, b in rows], m, seg=seg, n=2, parent=g, smooth=sm)
    S('face', [(0, .24, -.40, .14, .06), (0, .25, -.33, .26, .16), (0, .25, -.12, .335, .22), (0, .25, .12, .345, .22), (0, .25, .30, .30, .16), (0, .24, .37, .22, .08)], st, 20, True)
    S('nose', [(0, .47, .13, .035, .03), (0, .52, .0, .052, .05), (0, .50, -.055, .078, .045), (0, .44, -.08, .05, .02)], st, 10)
    for s in (-1, 1):
        S('lid', [(s * .165, .43, .055, .020, .02), (s * .165, .44, .085, .10, .05), (s * .165, .44, .115, .085, .04)], st, 10); S('eyeh', [(s * .165, .455, -.005, .03, .02), (s * .165, .47, .025, .082, .025), (s * .165, .47, .060, .080, .025), (s * .165, .455, .075, .05, .02)], hot, 10); tube('brow', [F(s * .05, .125, .485), F(s * .17, .175, .48), F(s * .29, .12, .42)], .028, hi, g, 6, 4)
        S('ear', [(s * .37, .30, .10, .03, .03), (s * .40, .32, .02, .085, .06), (s * .40, .32, -.06, .085, .06), (s * .39, .30, -.13, .03, .03)], teal, 10); tube('earp', [F(s * .40, -.12, .34), F(s * .40, -.27, .33)], .034, hi, g, 6, 1); tube('scar', [F(s * .24, -.03, .455), F(s * .27, -.13, .42)], .014, std, g, 5, 1)
    S('mouthh', [(0, .425, -.235, .10, .04), (0, .44, -.20, .150, .045), (0, .44, -.165, .13, .04)], hot, 12); tube('lip', [F(-.155, -.185, .44), F(0, -.145, .50), F(.155, -.185, .44)], .024, hi, g, 6, 4); tube('lip', [F(-.145, -.215, .43), F(0, -.262, .47), F(.145, -.215, .43)], .024, hi, g, 6, 4); [box('tooth', (x, -.485, -.18), (.045, .03, .045), hi, g) for x in (-.085, -.028, .028, .085)]
    # a stone headdress and a band across the brow
    tube('hband', [F(x, .285 - .16 * x * x, .455 - .9 * x * x) for x in [-.34 + .68 * i / 14 for i in range(15)]], .042, red, g, 8, 1); [box('hb', (x, -.51 + .9 * x * x, .285 - .16 * x * x), (.055, .05, .07), M['jade'], g) for x in (-.24, -.12, 0, .12, .24)]; [tile(g, (hi, teal, red)[i % 3], [(.40, a - .07), (.40, a + .07), (.56, a + .055), (.56, a - .055)], .24, .36) for i, a in enumerate([.42 + j * (math.pi - .84) / 8 for j in range(9)])]

def lights():
    world('#506a88', .85); sun((.76, .44, -.42), 7.0, '#ffd9a0', .03); sun((-.5, .6, -.4), 1.1, '#88b0e8', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 280, '#b8c8e0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1300, '#ffd8a0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); wh = mat('wh', '#e8dcc4', .9); st = mat('gst', '#a89c90', .92, 0, '#7c7470', 2, .6, 10); std = mat('std', '#7c7274', .95); red = mat('red', '#b04838', .9); teal = mat('teal', '#3c8c84', .9); th = mat('th', '#b8945c', 1); dk = mat('dk', '#2a2026', 1); grn = mat('grn', '#5c8048', .95); grd = mat('grd', '#3c5c3c', .95); wood = mat('wd', '#6c4a34', .9); rock = mat('rock', '#5c6484', 1, 0, '#48506c', .1, .4, .4); snow = mat('snow', '#e8ecf4', .9)
            # the lake
            def sea(u, v): y = 13 + 130 * v ** 2; x = (u - .5) * (24 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.5 + .035 * noise.noise(p) + .018 * noise.noise(p * 3))
            cloth('sea', sea, 240, 120, mat('sea', '#3c7484', .16, 0, '#2c586c', 2), None, .001)
            for x, h, q in ((-58, 34, 40), (34, 30, 36)): loft('volc', [(x, 190, -1, q, 14), (x, 190, h * .42, q * .58, 9), (x, 190, h * .72, q * .30, 6), (x, 190, h * .90, q * .16, 3), (x, 190, h, q * .09, 2)], rock, seg=22, n=4, pw=2); loft('sn', [(x, 189, h * .74, q * .295, 6), (x, 189, h * .90, q * .17, 3.4), (x, 189, h * 1.01, q * .10, 2.4)], snow, seg=22, n=2)
            for i in range(14): x = -150 + i * 23; loft('hill', [(x, 170, -1, 26, 9), (x, 170, r.uniform(4, 8), 13, 5), (x, 170, r.uniform(8, 13), 3, 2)], rock, seg=12, n=2)
            # the island city: a great double temple, smaller ones, white flat houses, a causeway
            def pyramid(x, y, w, n, h, twin):
                for j in range(n): q = w * (1 - .62 * j / n); box('py', (x, y, -.4 + h * (j + .5) / n), (q, q * .8, h / n * .98), wh if j % 2 == 0 else st); box('pyb', (x, y - q * .4 - .02, -.4 + h * (j + .92) / n), (q * 1.01, .1, h / n * .16), red)
                for s in ((-1, 1) if twin else (0,)):
                    q = w * .38; cx = x + s * w * .095; mesh('stair', [(cx - w * .07, y - w * .46, -.4), (cx + w * .07, y - w * .46, -.4), (cx + w * .07, y - q * .4, h - .4), (cx - w * .07, y - q * .4, h - .4)], [(0, 1, 2, 3)], std, False); [box('sr', (cx + t * w * .078, y - w * .43 + (w * .43 - q * .4) * .5 - .1, h * .5 - .35), (w * .018, .15, h * 1.12), red, None, (-math.atan2(w * .46 - q * .4, h), 0, 0)) for t in (-1, 1)]
                    box('tm', (cx, y, h + w * .055), (w * .15, w * .13, w * .11 + .8), wh); box('tr', (cx, y, h + w * .16), (w * .16, w * .14, w * .12), red if s <= 0 else teal); box('td', (cx, y - w * .066, h + w * .035), (w * .05, .1, w * .09), dk)
            pyramid(-15, 60, 17, 5, 9.5, True); pyramid(-31, 66, 11, 4, 6, False); pyramid(2, 70, 10, 4, 5.6, False); pyramid(20, 72, 11, 4, 6, False)
            for i in range(150):
                x = r.uniform(-46, 40); y = r.uniform(46, 58); q = r.uniform(1.4, 2.8); h = r.uniform(1.0, 2.2); box('hs', (x, y, h / 2 - .4), (q, q, h), wh if r.random() < .75 else st); box('hr', (x, y, h - .36), (q * 1.06, q * 1.06, .14), (red, st, th)[i % 3]); box('hd', (x + q * .1, y - q * .5, h * .3 - .3), (.4, .1, .9), dk)
            box('cause', (-26, 36, -.35), (2.2, 28, .45), st, None, (0, 0, -.34))
            for i in range(26):      # gardens floating by the shore: raised beds edged with trees
                x = -21 + (i % 9) * 2.6 + r.uniform(-.3, .3); y = 24 + (i // 9) * 4.4; box('bed', (x, y, -.42), (2.0, 3.0, .22), grd); [loft('crop', [(x + r.uniform(-.8, .8), y + r.uniform(-1.3, 1.3), -.35, .12, .12), (x + r.uniform(-.8, .8), y + r.uniform(-1.3, 1.3), -.05 + r.uniform(0, .2), .16, .16), (x, y, .1, .02, .02)], grn, seg=5, n=1, smooth=False) for _ in range(8)]
                if i % 3 == 0: loft('tr', [(x - .9, y, -.3, .08, .08), (x - .9, y, .7, .08, .08), (x - .9, y, .75, .4, .4), (x - .9, y, 1.6, .34, .34), (x - .9, y, 2.1, .06, .06)], grn, seg=7, n=1, smooth=False)
            for x, y in ((-7.2, 19.5), (-3.4, 23), (-11.5, 21)): loft('canoe', [(x - 1.3, y, -.28, .02, .05), (x - 1.0, y, -.36, .10, .20), (x, y, -.38, .12, .28), (x + 1.0, y, -.36, .10, .20), (x + 1.3, y, -.28, .02, .05)], wood, seg=10, n=3, side=(0, 1, 0)); loft('load', [(x + .1, y, -.3, .5, .2), (x + .1, y, -.05, .3, .12)], th, seg=8, n=1, smooth=False)
            # the temple court: big worn flagstones, a stepped edge, a carved wall
            for i in range(-15, 15):
                for j in range(9):
                    x = i * 1.0 + (.5 if j % 2 else 0); y = 4.0 + j * 1.0; c = r.random(); box('flag', (x + r.uniform(-.02, .02), y, -.08 + r.uniform(-.012, .012)), (.965, .965, .16), st if c < .7 else std, bevel=.02)
            [box('edge', (-14 + i * 1.15, 12.75, -.05 + r.uniform(-.01, .01)), (1.11, .5, .42), st, bevel=.03) for i in range(26)]
            for i in range(12): x = -12.6 + i * 1.15 if i < 8 else 5.6 + (i - 8) * 1.15; box('wall', (x, 12.8, .36), (1.1, .42, .44), st, bevel=.03); loft('skul', [(x, 12.56, .22, .16, .05), (x, 12.52, .36, .22, .07), (x, 12.56, .50, .14, .05)], (red, teal)[i % 2], seg=8, n=1, smooth=False)
            for x in (-6.3, 6.1): loft('bz', [(x, 11.0, 0, .30, .30), (x, 11.0, .30, .20, .20), (x, 11.0, .62, .24, .24), (x, 11.0, .84, .46, .46), (x, 11.0, .96, .46, .46)], st, seg=10, n=1, smooth=False); [loft('fl', [(x + q, 11 - .1 * abs(q), .9, .14, .14), (x + q * 1.2, 11, 1.2, .11, .11), (x + q * .6, 11, 1.2 + hh, .01, .01)], mat('fl' + str(q), c, .5, emit=2.6), seg=6, n=2) for q, hh, c in ((-.18, .3, '#ff8c30'), (0, .55, '#ffc850'), (.18, .25, '#ff7028'))]; point((x, 10.6, 1.3), 40, '#ff9a48', .1)
        elif part in ('calendar', 'ring', 'sun'):
            stage(k, sm, .4, 1); lights(); M = mats(); e = group((3.0, 11.0, 1.745), 0, .80); e.rotation_euler = (math.radians(-3), 0, math.radians(-13)); point((1.2, 7.4, 3.6), 130, '#ffdca8', .4); gs = {n: group(parent=e) for n in ('calendar', 'ring', 'sun')}
            body(gs['calendar'], f, A, M); outer(gs['ring'], f, A, M); face(gs['sun'], f, A, M); [cutout(g) for n, g in gs.items() if n != part]; catcher('#8c8480')
            if part == 'sun' and (A.wind + A.go) > .5: point((2.7, 9.6, 1.75), 40, '#ffa040', .2)
            if part == 'calendar': e.location.x += .02 * A.kick; e.rotation_euler.y = .02 * A.hurt
        else:
            stage(k, sm, .05, .75); lights(); point((-3, 7, 2.2), 70, '#ffdca8', .3); ranks(LOOKS, [((i + j) % 2, -1.85 + i * .78 + j * .38, 9.2 + j * .9) for j in (1, 0) for i in range(3)], f, N, A, 28, .84); catcher('#8c8480')
        shoot(f'{out}/{part}_{f}.png')
