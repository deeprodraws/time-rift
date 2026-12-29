# The Silver Vein, chapter 10. blender -b -P tools/blender/silver.py -- OUT part frames scale samples
# parts: land | giant | cart | army | chests
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; from people import ranks
N = 8
LOOKS = [dict(id='a', coat='#b03428', coat2='#d8a83c', skin='#c08a62', hair='#2c1a12', trim='#e0b040', legs='#d0b078', boot='#4c3020', steel='#a8b0bc', head='morion', plate=1, arm='pike', hem=.62, beard=1, seed=3), dict(id='b', coat='#c8a044', coat2='#a83028', skin='#b07850', hair='#1c120e', trim='#b03428', legs='#8c3428', boot='#3c281c', steel='#98a0b0', head='morion', plate=1, arm='pike', hem=.62, seed=5)]

def giant(f, e, A):
    # the mountain itself, heaving out of the slope: slabs of red rock split by veins of bright silver, a mine mouth in its belly
    w = tau * f / N; br = .03 * math.sin(w); go, wd, hu = A.go, A.wind, A.hurt; r = random.Random(4); on = max(wd, go)
    R = [mat('rk%d' % i, c, .95) for i, c in enumerate(('#7c5046', '#643e3a', '#8e5e4c'))]; dark = mat('void', '#0c0808', 1); silv = mat('cryst', '#a4b4cc', .3, .3, emit=.15 + .5 * on); wood = mat('tim', '#8c6440', .85); woodd = mat('timd', '#5c402c', .9); iron = mat('rail', '#6c6c78', .5)
    vein = mat('vein', '#8cb4e8', .3, .2, emit=.45 + .15 * math.sin(w) + 1.2 * on); glint = mat('glint', '#58c0ff', .3, emit=1.6 + 1.6 * on)
    ln = V((-.16 * go + .10 * wd + .16 * hu, 0, br + .10 * wd - .10 * go)); I = 0
    def slab(c, q, sq=(1, 1, 1), k=0, veins=2):
        nonlocal I; I += 1; c = V(c); crag(c, q * 1.02, R[k % 3], e, I * 3 + 1, sq, 17); rr = random.Random(I * 7)
        for j in range(3 if q > .5 else 1): a = rr.uniform(-2.9, .1); b = rr.uniform(.5, 1.9); n = V((sq[0] * math.cos(a) * math.sin(b), sq[1] * math.sin(a) * math.sin(b), sq[2] * math.cos(b))); crag(c + n * q * .82, q * rr.uniform(.28, .44), R[(k + j + 1) % 3], e, I * 11 + j, (1.2, 1, .8), 11)      # smaller blocks wedged into it
        for j in range(veins):      # veins run over the side that faces us
            a = rr.uniform(-2.6, -.9); b = rr.uniform(.5, 1.1); p = []
            for s in range(6): p.append(c + V((sq[0] * math.cos(a) * math.sin(b), sq[1] * math.sin(a) * math.sin(b), sq[2] * math.cos(b))) * q * 1.08); a += rr.uniform(-.34, .34); b += rr.uniform(.16, .36)
            tube('vein', p, .030, vein, e, 4, 1, .014); q2 = p[2]; tube('vein', [q2, q2 + (p[3] - q2) * .4 + V((rr.uniform(-.2, .2), -.02, .10)) * q, q2 + V((rr.uniform(-.3, .3), .0, .30)) * q], .018, vein, e, 4, 1, .006); [shard(p[1 + j * 2], p[1 + j * 2] + (p[1 + j * 2] - c).normalized() * q * rr.uniform(.22, .40) + Z * .06, q * .07, silv, e, I + j, 'cryst') for j in range(2) if q > .4]
    # root of the hill it grows from
    for x, y, z, q, sq, k in ((1.3, .8, .4, 1.3, (1.2, 1, .8), 1), (1.9, -.3, .3, .9, (1.2, 1, .8), 0), (-.5, 1.0, .3, .8, (1.2, 1, .8), 1), (.9, -.9, .1, .6, (1.4, 1, .7), 2)): slab((x, y, z), q, sq, k, 1)
    slab(V((.35, .1, .95)) + ln * .3, 1.02, (1.05, .95, .95), 0, 1); slab(V((.25, .1, 1.95)) + ln, .98, (1.0, 1.25, .78), 2, 3); slab(V((.75, .5, 2.35)) + ln, .74, (1.1, 1.2, .8), 1, 1)
    sn, sf = V((-.12, -1.12, 2.28)) + ln, V((-.10, 1.18, 2.24)) + ln; slab(sn, .56, (1, .95, .95), 0, 2); slab(sf, .52, (1, 1, .9), 1, 1)
    # head: low between the shoulders, a heavy shelf of brow, two deep pits with a cold gleam, a jaw that grinds
    h = V((-.72 - .10 * go + .10 * wd, -.22, 2.62 + .10 * wd - .16 * go + .06 * hu)) + ln; slab(h, .50, (1, .95, .92), 2, 0); jw = .10 * wd + .26 * go + .10 * hu
    d = V((-.86, -.50, 0)).normalized(); s_ = V((-d.y, d.x, 0)); s_ = -s_ if s_.y > 0 else s_; H = lambda a, b, c_: h + d * a + s_ * b + Z * c_
    crag(H(.30, 0, .27), .40, R[1], e, 31, (1.0, 1.35, .46), 15); [shard(H(.10 + .10 * abs(b), b, .34), H(-.10, b * 1.25, .72 - .5 * abs(b)), .11, R[i % 3], e, i) for i, b in enumerate((-.42, -.22, .02, .24, .44))]; crag(H(.34, 0, -.38 - jw), .33, R[0], e, 33, (.95, 1.15, .60), 13); crag(H(.46, 0, -.04), .13, R[2], e, 35, (.7, .75, 1.4), 9)
    loft('mouth', [tuple(H(.20, 0, -.17 - jw * .4)) + (.02 + jw * .55, .24), tuple(H(.47, 0, -.17 - jw * .4)) + (.02 + jw * .55, .20)], dark, seg=8, n=1, parent=e)
    for b in (-.21, .21): loft('socket', [tuple(H(.36, b, .04)) + (.08, .14), tuple(H(.52, b * .95, .03)) + (.065, .12), tuple(H(.56, b * .95, .03)) + (.02, .02)], dark, seg=8, n=1, parent=e); loft('glint', [tuple(H(.52, b * .95, .02)) + (.018, .06), tuple(H(.60, b * .92, .015)) + (.030, .085), tuple(H(.64, b * .92, .01)) + (.008, .02)], glint, seg=6, n=1, parent=e)
    # arms. The near fist goes up over its head and comes down
    e1 = V((-.62, -1.52, 1.50)).lerp(V((.05, -1.60, 2.95)), wd).lerp(V((-1.05, -1.35, 1.45)), go) + ln; f1 = V((-1.20, -1.30, .52)).lerp(V((-.62, -1.35, 3.55)), wd).lerp(V((-1.95, -1.05, .50)), go) + V((0, 0, .3 * hu))
    slab(sn.lerp(e1, .62), .36, (1, 1, 1), 1, 1); slab(e1, .36, (1, 1, 1), 2, 1); slab(e1.lerp(f1, .52), .34, (1, 1, 1), 0, 1); slab(f1, .50, (1.05, 1, .86), 2, 2); [crag(f1 + V((-.38, (i - 1.5) * .23, -.08)), .19, R[i % 2], e, 50 + i, (1.1, .85, 1.25), 11) for i in range(4)]
    e2, f2 = V((-.75, 1.55, 1.40)) + ln, V((-1.25, 1.15, .50)); slab(sf.lerp(e2, .6), .34, (1, 1, 1), 0, 0); slab(e2.lerp(f2, .5), .36, (1, 1, 1), 1, 1); slab(f2, .44, (1.1, 1, .9), 0, 1)
    # the mine mouth, propped with timber, and rails running out of it
    m = V((-.42, -.72, 0)); a = math.atan2(-.80, -.60); d = V((math.cos(a), math.sin(a), 0)); s_ = V((-d.y, d.x, 0)); M = lambda u, b, c_: m + d * u + s_ * b + Z * c_
    loft('void', [tuple(M(-.3, 0, .52)) + (.52, .42), tuple(M(.10, 0, .52)) + (.52, .42)], dark, seg=8, n=1, parent=e); [tube('post', [M(.14, s * .44, -.05), M(.12, s * .40, 1.04)], .085, wood, e, 6, 1) for s in (-1, 1)]; tube('lint', [M(.14, -.60, 1.08), M(.14, .60, 1.10)], .10, wood, e, 6, 1); [tube('post', [M(-.12, s * .36, 0), M(-.12, s * .33, .95)], .06, woodd, e, 6, 1) for s in (-1, 1)]; tube('lint', [M(-.12, -.42, .92), M(-.12, .42, .92)], .07, woodd, e, 6, 1)
    # loose stone shaken off it
    for i in range(16): x, y = r.uniform(-1.9, 1.6), r.uniform(-1.9, -1.2); q = r.uniform(.06, .17); crag((x, y, q * .5 + .5 * go * r.random()), q, R[i % 3], e, 70 + i, (1, 1, .8), 9)
    for i in range(9): x = r.uniform(-.7, .9); boulder((x + ln.x, -1.0 - r.random() * .2, 3.0 - r.random() * 2.0 - .8 * go), .05 + .05 * r.random(), R[1], e, 90 + i, (1, 1, 1), 7) if on > .5 else None

def cart(f, e, A):
    # an iron-bound ore cart on its rails, heaped with silver rock. It rocks back, then bangs forward and the load jumps.
    w = tau * f / N; wood = mat('cw', '#8c5c38', .85); woodd = mat('cwd', '#64402a', .9); iron = mat('ci', '#5c6070', .45, .4); irond = mat('cid', '#34343e', .6); ore = mat('ore', '#747c90', .8); ore2 = mat('ore2', '#4c4a5c', .9); sil = mat('glint', '#b8d4f4', .3, .2, emit=.8 + .3 * math.sin(w) + .9 * A.go); r = random.Random(3); b = group(parent=e)
    for s in (-1, 1): box('rl', (0, s * .40, .10), (4.4, .07, .10), iron, e)
    [box('tie', (-2.0 + i * .50, 0, .03), (.18, 1.15, .08), woodd, e, (0, 0, r.uniform(-.06, .06))) for i in range(9)]
    for x in (-.48, .48):
        for s in (-1, 1): tube('whl', [V((x, s * .50, .36)), V((x, s * .40, .36))], .25, irond, b, 16, 1); tube('hub', [V((x, s * .54, .36)), V((x, s * .50, .36))], .09, iron, b, 8, 1); [tube('sp', [V((x, s * .515, .36)), V((x + .21 * math.cos(a), s * .515, .36 + .21 * math.sin(a)))], .025, iron, b, 4, 1) for a in [tau * i / 6 + f * tau / 48 + 2.2 * A.go for i in range(6)]]
    box('bed', (0, 0, .58), (1.55, .86, .12), woodd, b)
    for i in range(4): z = .70 + i * .17; q = .60 + i * .055; [box('sd', (0, s * q * .72, z), (1.32 + i * .10, .06, .155), (wood, woodd)[i % 2], b, (-s * .18, 0, 0)) for s in (-1, 1)]; [box('en', (s * (.66 + i * .05), 0, z), (.06, .84 + i * .08, .155), (woodd, wood)[i % 2], b, (0, s * .18, 0)) for s in (-1, 1)]
    for x in (-.52, 0, .52): [box('bnd', (x * 1.04, s * .525, .94), (.09, .04, .74), iron, b, (-s * .18, 0, 0)) for s in (-1, 1)]; [loft('stud', [(x * 1.04, -.54 - z * .1, .72 + z * .5, .03, .03), (x * 1.04, -.585 - z * .1, .72 + z * .5, .02, .02)], ore, seg=6, n=1, parent=b) for z in (0, .8)]
    [box('cnr', (s * .80, -.54, 1.02), (.10, .08, .72), iron, b, (.18, s * .18, 0)) for s in (-1, 1)]; box('lip', (0, -.605, 1.30), (1.72, .07, .07), iron, b); box('lip', (0, .605, 1.30), (1.72, .07, .07), iron, b)
    for i in range(34):
        x = r.uniform(-.70, .70); y = r.uniform(-.44, .44); z = 1.30 + .42 * (1 - (x / .85) ** 2) * (1 - (y / .6) ** 2) * r.uniform(.5, 1.05) + .34 * A.go * r.random() + .10 * A.kick * r.random(); crag((x, y, z), r.uniform(.12, .22), (ore, ore2, ore)[i % 3], b, i, (1, 1, .9), 10)
        if i % 2 == 0: tube('vein', [V((x - .09, y - .14, z + .05)), V((x + .02, y - .16, z + .10)), V((x + .10, y - .13, z + .04))], .026, sil, b, 4, 1)
    b.location = (.14 * A.wind - .34 * A.go + .10 * A.hurt, 0, .05 * A.go); b.rotation_euler = (0, -.05 * A.wind + .10 * A.go - .12 * A.hurt, 0)

def chests(f, e, A):
    # three strongboxes of coin and bars stamped for the crown, a bolt of silk and a blue-white jar on top. The lids fly up.
    w = tau * f / N; wood = mat('hw', '#74442c', .8); woodd = mat('hwd', '#54301f', .9); iron = mat('hi', '#b8903c', .45, .3); sil = mat('sil', '#98a8c0', .35, .3); sil2 = mat('sil2', '#6c7890', .4, .3); glint = mat('glint', '#d0e4fc', .3, emit=.5 + .3 * math.sin(w) + 1.4 * (A.wind + A.go)); silk = mat('silk', '#b83c50', .6); silk2 = mat('silk2', '#e0b04c', .6); por = mat('por', '#e8ecf0', .3); blue = mat('blue', '#3458a8', .4); r = random.Random(4)
    def chest(p, yaw, q, op, k):
        g = group(p, yaw, q, e); up = (.05 + .02 * math.sin(w + k)) * (op < .5) + op * (.75 + .45 * A.wind + .5 * A.go) + (1 - op) * (.35 * A.wind + 1.1 * A.go + .3 * A.hurt)
        for i in range(3): box('pl', (0, -.36, .12 + i * .17), (1.16, .05, .16), (wood, woodd)[i % 2], g); box('pl', (0, .36, .12 + i * .17), (1.16, .05, .16), woodd, g); [box('pe', (s * .57, 0, .12 + i * .17), (.05, .72, .16), (woodd, wood)[i % 2], g) for s in (-1, 1)]
        box('bt', (0, 0, .03), (1.14, .70, .06), woodd, g); [box('bnd', (x, -.39, .29), (.10, .03, .56), iron, g) for x in (-.42, 0, .42)]; [box('cor', (s * .57, -.37, .29), (.09, .09, .58), iron, g) for s in (-1, 1)]
        l = group((0, .36, .56), 0, 1, g); l.rotation_euler = (up, 0, 0)
        for i in range(6): a0, a1 = math.pi * i / 6, math.pi * (i + 1) / 6; P = lambda x, a: (x, -.36 - .37 * math.cos(math.pi - a) * -1, .26 * math.sin(a)); mesh('lid', [P(-.60, a0), P(.60, a0), P(.60, a1), P(-.60, a1)], [(0, 1, 2, 3)], (wood, woodd)[i % 2], False, l).modifiers.new('t', 'SOLIDIFY').thickness = .05
        for x in (-.42, 0, .42): tube('bnd', [V((x, -.36 - .39 * math.cos(math.pi - a) * -1, .285 * math.sin(a))) for a in [math.pi * i / 10 for i in range(11)]], .035, iron, l, 5, 1)
        for i in range(60): x, y = r.uniform(-.50, .50), r.uniform(-.29, .29); z = .50 + .16 * (1 - (x / .6) ** 2) + r.uniform(0, .05) + (r.random() ** 2 * .75 * A.go + .25 * A.kick * r.random()); t = V((r.uniform(-.5, .5), r.uniform(-.7, .2), 1)).normalized(); tube('coin', [V((x, y, z)), V((x, y, z)) + t * .03], .085, (sil, sil2, sil, glint)[i % 4], g, 8, 1)
        box('lock', (0, -.41, .50), (.16, .05, .18), iron, g)
    chest((-.30, -.12, 0), 8, 1.0, 1, 0); chest((1.02, .10, 0), -10, .92, 0, 2); chest((.45, .85, 0), 4, .95, 0, 1)
    for i in range(7): x = -1.30 + (i % 3) * .10 + (i // 3) * .05; box('bar', (x, -.62 + (i % 3) * .19, .06 + (i // 3) * .105), (.52, .17, .10), (sil, sil2)[i % 2], e, (0, 0, .15), .02)
    for i in range(2): loft('bolt', [(.62, -.42 - i * .10, .10 + i * .14, .02, .02), (.63, -.42 - i * .10, .10 + i * .14, .11, .11), (1.55, -.52 - i * .10, .10 + i * .14, .11, .11), (1.56, -.52 - i * .10, .10 + i * .14, .02, .02)], (silk, silk2)[i], seg=10, n=1, parent=e)
    J = lambda z, q: (1.85, -.10, z, q, q); loft('jar', [J(0, .13), J(.16, .24), J(.36, .27), J(.54, .16), J(.62, .10), J(.70, .13)], por, seg=14, n=3, parent=e); [tube('jb', [V((1.85 + q * math.cos(a), -.10 + q * math.sin(a), z)) for a in [i * tau / 14 for i in range(15)]], .028, blue, e, 5, 1) for z, q in ((.14, .235), (.34, .275), (.52, .18))]
    for i in range(22): x, y = r.uniform(-1.3, .9), r.uniform(-1.05, -.62); tube('coin', [V((x, y, .015)), V((x, y, .04))], .07, (sil, sil2)[i % 2], e, 8, 1)

def lights():
    world('#64748c', .85); sun((.78, .26, -.44), 5.4, '#fff0d8', .03); sun((-.5, .6, -.4), 1.1, '#88a0d0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#c0d0e8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1000, '#d8e8ff')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); earth = mat('earth', '#8c6450', .95); path = mat('path', '#a47c60', .95); rock = mat('rock', '#7c5444', .95); hill = mat('hill', '#9c5440', 1); hilld = mat('hilld', '#7c4438', 1); far = mat('farm', '#6c6484', 1); snow = mat('snow', '#e4e8f4', .9); wall = mat('adobe', '#b89474', .95); wh = mat('wh', '#dcd0bc', .95); tile = mat('tile', '#a4543c', .95); dk = mat('dk', '#281c1c', 1); wood = mat('wd', '#6c4c34', .9); gr = mat('grs', '#b8a060', 1); grd = mat('grsd', '#7c7444', 1); ln = mat('scl', '#a8a4b4', .8)
            h = lambda x, y: .05 * noise.noise(V((x * .7, y * .7, 0))) + .03 * noise.noise(V((x * 3, y * 3, 0))) + max(0, y - 16) * .03
            cloth('ground', lambda u, v: (lambda y, x: (x, y, h(x, y)))(3 + 95 * v ** 2, (u - .5) * (14 + (3 + 95 * v ** 2) * 1.6)), 260, 160, earth, None, .001)
            cloth('road', lambda u, v: (lambda y: ((u - .5) * (2.6 - .7 * v) - 3.4 + 4.2 * math.sin(v * 2.6) - 6 * v ** 2, y, h((u - .5) * 2.6, y) + .03))(4 + 40 * v ** 1.5), 20, 160, path, None, .001)
            for i in range(13): x = -128 + i * 21; q = 9 + 9 * abs(math.sin(i * 1.7)); loft('mtn', [(x, 140, -1, 20, 9), (x, 140, q * .5, 11, 5), (x, 140, q * 1.5, .6, .4)], far, seg=9, n=1, smooth=False); loft('sn', [(x, 139.6, q * 1.02, 5.9, 2.9), (x, 139.6, q * 1.52, .5, .4)], snow, seg=9, n=1, smooth=False)
            # the great red cone of Potosi, streaked and scarred with workings
            def cone(u, v): a = u * tau; R_ = 34 * (1 - v) ** 1.12 * (1 + .05 * math.sin(a * 5) + .04 * math.sin(a * 11 + v * 6)); n = noise.noise(V((math.cos(a) * 2, math.sin(a) * 2, v * 5))); return (-14 + R_ * math.cos(a) + n, 84 + R_ * .8 * math.sin(a), 27 * v + n * 1.2)
            cloth('cerro', cone, 90, 44, hill, None, .001)
            for i in range(15): a = r.uniform(-2.7, -.45); v0 = r.uniform(.10, .72); pts = [V(cone((a + .04 * math.sin(j * 1.4 + i)) / tau, v0 + j * .035)) + V((0, -.35, .1)) for j in range(6)]; tube('scar', pts, r.uniform(.16, .34), ln if i % 5 == 0 else hilld, None, 5, 1, .1)
            for i in range(16): a = r.uniform(-2.5, -.6); v = r.uniform(.08, .6); p = V(cone(a / tau, v)); box('adit', (p.x, p.y - .3, p.z + .3), (.9, .8, .9), dk); loft('heap', [(p.x + 1, p.y - 1, p.z - 1.2, 1.6, 1.0), (p.x + 1, p.y - 1, p.z - .2, .5, .3)], wall, seg=7, n=1, smooth=False)
            # the mining town, two white churches
            def house(x, y, w, d, ht, m): z = h(x, y); box('hs', (x, y, z + ht / 2), (w, d, ht), m); mesh('rf', [(x - w * .56, y - d * .6, z + ht), (x + w * .56, y - d * .6, z + ht), (x + w * .56, y, z + ht + d * .34), (x - w * .56, y, z + ht + d * .34), (x - w * .56, y + d * .6, z + ht), (x + w * .56, y + d * .6, z + ht)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], tile, False); box('dr', (x - w * .15, y - d * .51, z + ht * .32), (w * .16, .08, ht * .62), dk); box('dr', (x + w * .25, y - d * .51, z + ht * .55), (w * .12, .08, ht * .22), dk)
            for i in range(60): row = i % 3; house(-32 + (i // 3) * 3.3 + r.uniform(-.6, .6), 36 + row * 4.5 + r.uniform(-.5, .5), r.uniform(2.2, 3.4), 2.2, r.uniform(1.5, 2.5), (wall, wh, wall)[i % 3])
            for x, y in ((-20, 44), (6, 47)): z = h(x, y); box('ch', (x, y, z + 2), (4.4, 3, 4), wh); [box('tw', (x + s * 2.0, y - 1.2, z + 2.9), (1.2, 1.2, 5.8), wh) for s in (-1, 1)]; [box('bl', (x + s * 2.0, y - 1.82, z + 4.8), (.5, .06, .8), dk) for s in (-1, 1)]; [loft('dm', [(x + s * 2.0, y - 1.2, z + 5.8, .75, .75), (x + s * 2, y - 1.2, z + 6.5, .5, .5), (x + s * 2, y - 1.2, z + 7.0, .03, .03)], tile, seg=8, n=2) for s in (-1, 1)]; box('dr', (x, y - 1.55, z + 1), (1, .1, 2), dk)
            for m, cnt, ofs in ((gr, 800, 0), (grd, 500, 9)):      # stiff mountain grass in clumps
                vs, fs = [], []; rr = random.Random(ofs)
                for i in range(cnt // 7):
                    y = rr.uniform(4.2, 30); x = rr.uniform(-.75, .75) * (5 + y)
                    for j in range(9): q = .013 + y * .0012; hh = rr.uniform(.16, .36); xx = x + rr.uniform(-.10, .10); n = len(vs); z = h(x, y); vs += [(xx - q, y, z), (xx + q, y, z), (xx + rr.uniform(-.14, .14), y, z + hh)]; fs.append((n, n + 1, n + 2))
                mesh('grass', vs, fs, m, False)
            for i in range(44): x = r.uniform(-8, 7); y = r.uniform(4.6, 15); q = r.uniform(.05, .20); boulder((x, y, h(x, y) + q * .3), q, rock, None, i, (1.2, 1, .8), 7, 5, .22)
            for x, y in ((-5.6, 12.4), (-6.7, 13.2)): q = V((x, y, 0)); [tube('pk', [q + V((s * .5, 0, 0)), q + V((s * .05, 0, 1.5))], .05, wood, None, 6, 1) for s in (-1, 1)]; tube('pk', [q + V((-.5, .5, 0)), q + V((0, .05, 1.5))], .05, wood, None, 6, 1); loft('bkt', [(x, y, .55, .16, .16), (x, y, .85, .21, .21)], wood, seg=10, n=1)
        elif part == 'giant':
            stage(k, sm, .5, 1, 576); lights(); point((1.2, 7.4, 3.4), 130, '#fff0e0', .4); e = group((3.50, 11.4, 0), 8, .98); giant(f, e, A); catcher('#8c6450')
        elif part == 'cart':
            stage(k, sm, .3, .95); lights(); e = group((1.18, 9.6, 0), 24, .68); cart(f, e, A); catcher('#8c6450')
        elif part == 'chests':
            stage(k, sm, .55, 1); lights(); e = group((3.36, 9.0, 0), 14, .70); chests(f, e, A); catcher('#8c6450')
        else:
            stage(k, sm, .05, .7); lights(); point((-3, 7, 2.2), 60, '#fff0d8', .3); ranks(LOOKS, [((i + j) % 2, -1.90 + i * .56 + j * .26, 9.9 + j * .75) for j in (1, 0) for i in range(4)], f, N, A, 26, .74); catcher('#8c6450')
        shoot(f'{out}/{part}_{f}.png')
