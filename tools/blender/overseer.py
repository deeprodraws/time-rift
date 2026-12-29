# The Iron Overseer, chapter 17. blender -b -P tools/blender/overseer.py -- OUT part frames scale samples
# parts: land | engine | barricade | loom | train
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp
N = 8; RAIL = 14.0
def disc(p, c, q0, q1, y0, y1, m, n=24, name='disc'):      # a flat ring facing us
    c = V(c); C = lambda a, q, y: c + V((q * math.cos(a), y, q * math.sin(a))); vs = [C(i * tau / n, q, y) for q, y in ((q0, y0), (q1, y0), (q1, y1), (q0, y1)) for i in range(n)]; return mesh(name, vs, [(k * n + i, k * n + (i + 1) % n, ((k + 1) % 4) * n + (i + 1) % n, ((k + 1) % 4) * n + i) for k in range(4) for i in range(n)], m, False, p)
def spoked(p, c, q, a0, m, m2, n=8, t=.10):
    c = V(c); disc(p, c, q - .13 * q - .04, q, -t, t, m); disc(p, c, .001, q * .18 + .03, -t * 1.4, t * 1.4, m2, 10); [tube('spoke', [c, c + V((q * .9 * math.cos(a), 0, q * .9 * math.sin(a)))], .035 + q * .02, m2, p, 6, 1) for a in [a0 + i * tau / n for i in range(n)]]

def engine(f, e, A):
    # a steam engine as big as a house: a riveted boiler on brick, a fire door, a flywheel that never stops, a clock, and a steam hammer in front
    w = tau * f / N; go, wd, hu = A.go, A.wind, A.hurt; on = max(go, wd * .6); iron = mat('iron', '#4c5878', .5, .3); iron2 = mat('iron2', '#566684', .4, .3); dark = mat('dark', '#2c3048', .6); brass = mat('brass', '#e0a048', .4, .4); brick = [mat('bk%d' % i, c, .95) for i, c in enumerate(('#74444a', '#623a44', '#845054'))]; hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); red = mat('red', '#c04038', .6); white = mat('dial', '#f4ecd8', .7, emit=.25); steel = mat('steel', '#c0d0e4', .3, .4); r = random.Random(4); sh = .03 * hu
    for j in range(3):
        for i in range(8 + (j % 2)): box('brk', (-1.55 + i * .50 - .25 * (j % 2), -.55, .13 + j * .25), (.48, .5, .235), brick[r.randrange(3)], e, bevel=.02)
    box('bed', (.2, .35, .38), (4.0, 1.7, .74), brick[1], e)
    # boiler, lying left to right
    B = lambda x, q: (x, .05, 1.72, q, q); loft('boil', [B(-1.55, .55), B(-1.45, .78), B(-1.2, .84), B(1.25, .84), B(1.5, .78), B(1.6, .55)], iron, seg=16, n=1, parent=e, smooth=False)
    for x in (-1.15, -.35, .45, 1.22): loft('band', [(x - .07, .05, 1.72, .87, .87), (x + .07, .05, 1.72, .87, .87)], iron2, seg=16, n=1, parent=e, smooth=False); [box('rivet', (x, .05 - .89 * math.cos(a), 1.72 + .89 * math.sin(a)), (.07, .06, .07), brass, e, (-a, 0, 0)) for a in (-.7, -.25, .2, .65, 1.05)]
    # the fire door: the heart of the machine, in a brass ring, with bars across it
    c = (.05, -.86, 1.62); disc(e, c, .44, .58, -.10, .12, brass, 16); disc(e, c, .001, .45, -.03, .05, hot, 14); disc(e, c, .001, .24, -.07, -.02, hot2, 10); [box('bar', (c[0] + q, -.96, c[2]), (.055, .05, 2 * math.sqrt(.42 ** 2 - q * q)), dark, e) for q in (-.24, 0, .24)]; [box('leg', (x, -.3, .92), (.24, .8, .34), dark, e) for x in (-1.1, 1.1)]
    # chimney, dome, whistle, pipes
    loft('stack', [(1.05, .25, 2.4, .30, .30), (1.05, .25, 4.2, .26, .26)], iron, seg=12, n=1, parent=e); loft('stackb', [(1.05, .25, 2.95, .34, .34), (1.05, .25, 3.10, .34, .34)], brass, seg=12, n=1, parent=e); loft('dome', [(.30, .05, 2.45, .30, .30), (.30, .05, 2.72, .28, .28), (.30, .05, 2.88, .10, .10)], brass, seg=10, n=1, parent=e)
    tube('pipe', [V((-.9, -.2, 2.4)), V((-.9, -.3, 2.95)), V((-.2, -.3, 3.05)), V((.30, -.1, 2.95))], .075, brass, e, 8, 3); tube('pipe', [V((1.5, -.45, 1.4)), V((1.85, -.55, 1.35)), V((1.9, -.55, .7)), V((1.6, -.6, .5))], .075, red, e, 8, 3)
    # a clock on top: the machine's only face is the time
    box('ckp', (-.38, -.25, 2.70), (.16, .16, .5), iron, e); k = (-.38, -.42, 3.22); disc(e, k, .001, .40, -.02, .14, white, 16); disc(e, k, .37, .48, -.08, .16, brass, 16); [box('tick', (k[0] + .31 * math.cos(a), k[1] - .05, k[2] + .31 * math.sin(a)), (.05, .03, .05), dark, e) for a in [i * tau / 8 for i in range(8)]]; a1 = -w - go * 3; a2 = 1.1 + wd * .5; [tube('handc', [V(k) + Y * -.09, V(k) + V((q * math.cos(a), -.09, q * math.sin(a)))], .028, dark, e, 5, 1) for a, q in ((a1, .29), (a2, .20))]
    # the flywheel and its rod
    fw = V((1.95, -.62, 1.42)); an = f / N * tau / 6 + go * 1.2; spoked(e, fw, 1.12, an, red, iron2, 6, .09); pin = fw + V((.42 * math.cos(an * 6), -.18, .42 * math.sin(an * 6))); tube('rod', [pin, V((.80 + .25 * math.cos(an * 6), -.92, 1.10))], .055, steel, e, 6, 1); box('cyl', (.62, -.86, 1.02), (.55, .28, .30), brass, e, bevel=.03)
    # the steam hammer: two legs, a beam, and a head that lifts and slams
    hx = -2.30; drop = max(0, min(1, .32 + .10 * math.sin(w) + .68 * wd - 1.0 * go)) if A.on else .42 + .14 * math.sin(w); drop = .02 if go > .8 else drop
    for s in (-1, 1): tube('hleg', [V((hx + s * .62, -.35, 0)), V((hx + s * .40, -.35, 1.6)), V((hx + s * .34, -.35, 2.75))], .13, iron, e, 6, 1, .10); box('foot', (hx + s * .64, -.35, .08), (.42, .55, .16), dark, e)
    box('beam', (hx, -.35, 2.80), (1.10, .55, .28), iron2, e, bevel=.03); loft('hcyl', [(hx, -.35, 2.9, .27, .27), (hx, -.35, 3.45, .27, .27)], iron, seg=12, n=1, parent=e); loft('hcap', [(hx, -.35, 3.42, .32, .32), (hx, -.35, 3.56, .30, .30)], brass, seg=12, n=1, parent=e); tube('piston', [V((hx, -.35, 2.8)), V((hx, -.35, 1.25 + 1.15 * drop))], .075, steel, e, 8, 1); box('hammer', (hx, -.35, .98 + 1.15 * drop), (.56, .56, .60), iron2, e, bevel=.04); box('hface', (hx, -.35, .66 + 1.15 * drop), (.64, .62, .12), steel, e); box('anvil', (hx, -.35, .28), (.80, .70, .52), dark, e, bevel=.05); box('ingot', (hx, -.36, .58), (.46, .34, .10), hot, e); tube('pipe', [V((hx + .1, -.2, 3.5)), V((hx + .6, .0, 3.62)), V((-1.15, .05, 2.5))], .07, brass, e, 8, 3)

def barricade(f, e, A):
    # paving stones, planks, barrels, a cart wheel, chairs; two rebels with muskets, a small cannon and a flag
    w = tau * f / N; wood = mat('bw', '#a87044', .9); wood2 = mat('bw2', '#74482c', .95); wood3 = mat('bw3', '#c89460', .9); st = [mat('cob%d' % i, c, .95) for i, c in enumerate(('#7c7c90', '#646478', '#9494a4'))]; keg = mat('kg', '#8c5434', .9); hoop = mat('hp', '#4c4c5c', .5); iron = mat('gun', '#3c4460', .4, .3); lit = mat('muz', '#ffc050', .5, emit=3 * A.go); r = random.Random(8); j = .05 * A.kick
    for i in range(26): x = -1.5 + 3.0 * r.random(); y = r.uniform(-.35, .4); box('cob', (x, y, .10 + r.random() * .42 * (1 - abs(x) / 1.9)), (r.uniform(.20, .32), .26, r.uniform(.16, .24)), st[r.randrange(3)], e, (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(-1, 1)), .02)
    for i in range(9): x = -1.25 + i * .31; a = r.uniform(-.5, .5); c = V((x, r.uniform(-.1, .3), .62 + r.uniform(-.1, .12) + j)); d = V((math.cos(a) * (1 if i % 2 else -1), r.uniform(-.15, .15), math.sin(a) + .25)).normalized(); box('plank', tuple(c), (r.uniform(.9, 1.3), .07, .16), (wood, wood2, wood3)[i % 3], e, (0, -a - .2, r.uniform(-.2, .2)))
    barrel((1.05, -.40, 0), .25, .62, keg, hoop, e); barrel((.52, -.50, .24), .22, .52, keg, hoop, e, 1); barrel((-1.30, .05, .1), .25, .62, keg, hoop, e); spoked(e, (-.88, -.55, .44), .44, .3, wood2, wood3, 8, .05)
    g = group((.55, .0, .86 + j), 25, 1, e); g.rotation_euler.x = .5; box('seat', (0, 0, 0), (.42, .40, .06), wood3, g); [tube('cl', [V((q * .18, s * .17, 0)), V((q * .20, s * .19, -.40))], .028, wood3, g, 5, 1) for q in (-1, 1) for s in (-1, 1)]; [tube('cb', [V((.19, s * .17, 0)), V((.24, s * .17, .50))], .028, wood3, g, 5, 1) for s in (-1, 1)]; box('cb', (.23, 0, .42), (.05, .40, .12), wood3, g)
    b = V((-.10 + .22 * A.kick, -.42, .62)); d = V((-1, -.12, .16)).normalized(); tube('gun', [b - d * .45, b + d * .2, b + d * .72], .15, iron, e, 8, 1, .105); loft('gunlip', [tuple(b + d * .66) + (.135, .135), tuple(b + d * .76) + (.135, .135)], iron, seg=8, n=1, parent=e); spoked(e, (.02 + .22 * A.kick, -.62, .42), .36, .1 + A.kick, wood2, wood, 8, .05)
    if A.go > .8: loft('fl', [tuple(b + d * .76) + (.09, .09), tuple(b + d * 1.05) + (.26, .26), tuple(b + d * 1.55) + (.01, .01)], lit, seg=8, n=2, parent=e)
    L = [dict(id='a', coat='#4c74a8', coat2='#c83c40', trim='#f0e8dc', head='cap', arm='musket', hem=.78, legs='#e0d0b8', hair='#4c2c20'), dict(id='b', coat='#b08c5c', coat2='#c83c40', trim='#f0e8dc', head='cap', arm='musket', hem=.78, legs='#5c5c7c', hair='#7c4c2c', beard=1, seed=3)]
    for (x, y, z), o in zip(((-.45, .55, .42), (1.0, .60, .46)), L): m = pp.man(o, w + x, A); m.location = (x, y, z); m.rotation_euler = (0, 0, math.radians(28)); m.parent = e; tilt(m, 9 * A.hurt - 4 * A.go, 0, .06 * A.wind - .10 * A.go)
    p = V((.32, .62, .3)); top = p + V((.12, 0, 2.55)); tube('pole', [p, top], .035, wood2, e, 6, 1); [cloth('flag', lambda u, v, i=i: top + V(((i + u) * .36, .10 * math.sin((i + u) * 2.2 - w), -.03 - .68 * v - .05 * (i + u))), 4, 4, mat('fl%d' % i, c_, .9), e) for i, c_ in enumerate(('#3c5cb0', '#f4f0e8', '#d03c40'))]

def loom(f, e, A):
    # an iron power loom: threads coming down, striped cloth rolling up, a beater that swings and a shuttle flying across
    w = tau * f / N; iron = mat('li', '#4c6c70', .5, .3); iron2 = mat('li2', '#80a4a0', .4, .3); wood = mat('lw', '#a86c3c', .9); red = mat('cl1', '#d04c48', .9); cream = mat('cl2', '#f4e4c0', .9); blue = mat('cl3', '#4c7cb8', .9); brass = mat('lb', '#e8b050', .4); th = mat('th', '#f0e4cc', .9); go, wd = A.go, A.wind; sw = .10 * math.sin(w) + .22 * wd - .30 * go
    for s in (-1, 1): x = s * 1.12; [box('post', (x, y, .95), (.16, .16, 1.9), iron, e) for y in (-.45, .45)]; box('side', (x, 0, 1.86), (.20, 1.1, .16), iron2, e); box('side', (x, 0, .55), (.14, 1.0, .12), iron2, e); box('foot', (x, 0, .06), (.30, 1.25, .12), iron, e)
    box('top', (0, -.45, 1.90), (2.40, .16, .18), iron2, e); box('top', (0, .45, 1.90), (2.40, .16, .18), iron2, e); tube('wbeam', [V((-1.05, .45, 1.55)), V((1.05, .45, 1.55))], .16, cream, e, 10, 1)
    for i in range(16): x = -.90 + i * .12; tube('thr', [V((x, .40, 1.62)), V((x, -.30 + sw * .3, 1.08))], .020, th, e, 4, 1)
    cloth('web', lambda u, v: (-.93 + 1.86 * v, -.30 - .25 * u, 1.08 - .16 * u), 4, 2, cream, e, .02)
    for i in range(6): cloth('cl', lambda u, v, i=i: (-.93 + 1.86 * v, -.56 - .02 * math.sin(u * 3), .98 - (i + u) * .085 - .02), 2, 2, (red, cream, blue)[i % 3], e, .02)
    tube('roll', [V((-1.05, -.52, .40)), V((1.05, -.52, .40))], .20, red, e, 10, 1); [tube('rolls', [V((x, -.52, .40)), V((x + .08, -.52, .40))], .215, (cream, blue)[i % 2], e, 10, 1) for i, x in enumerate((-.80, -.40, 0, .40, .75))]
    box('batten', (0, -.42 + sw, 1.30), (2.05, .12, .20), wood, e, (sw, 0, 0), .02); [tube('sword', [V((s * 1.0, -.35, .5)), V((s * 1.0, -.42 + sw, 1.32))], .05, iron2, e, 6, 1) for s in (-1, 1)]
    sx = .80 * math.cos(w) if not A.on else .8 - 1.6 * go; loft('shut', [(sx - .24, -.56 + sw, 1.43, .02, .02), (sx - .10, -.56 + sw, 1.43, .07, .07), (sx + .10, -.56 + sw, 1.43, .07, .07), (sx + .24, -.56 + sw, 1.43, .02, .02)], brass, seg=6, n=1, parent=e)
    an = -f / N * tau / 6 - go * 1.5; spoked(e, (1.38, -.30, .95), .52, an, red, iron2, 6, .06); spoked(e, (1.38, -.36, 1.62), .24, -an * 2, brass, iron, 6, .05); tube('belt', [V((1.38 + .50 * math.cos(a), -.18, .95 + .5 * math.sin(a))) for a in (0, .8)] + [V((1.9, .3, 2.2))], .04, wood, e, 5, 2)

def train(f, e, A):
    # an early locomotive facing left, with a tall funnel, a brass dome and a wagon of coal
    w = tau * f / N; g = mat('tg', '#2c8c5c', .6); g2 = mat('tg2', '#1c5c48', .7); iron = mat('ti', '#3c4058', .5, .3); brass = mat('tb', '#f0b850', .4, .3); red = mat('tr', '#d04840', .6); steel = mat('ts', '#c8d4e4', .3, .3); coal = mat('coal', '#2c2838', .9); wood = mat('tw', '#94603c', .9); lamp = mat('lamp', '#ffe8a0', .4, emit=1.6 + 2.5 * max(A.go, A.wind * .7)); r = random.Random(5); an = f / N * tau / 8 + 2.2 * A.go; bob = .02 * math.sin(w * 2) + .04 * A.wind
    B = lambda x, q, z=1.18: (x, 0, z + bob, q, q); loft('tboil', [B(-1.75, .40), B(-1.70, .47), B(.45, .47)], g, seg=14, n=1, parent=e, smooth=False); disc(e, (0, 0, 0), .001, .01, 0, .01, iron); loft('tface', [B(-1.80, .36), B(-1.74, .42)], iron, seg=14, n=1, parent=e, smooth=False); [loft('tband', [B(x - .05, .50), B(x + .05, .50)], brass, seg=14, n=1, parent=e, smooth=False) for x in (-1.62, -.95, -.28, .36)]
    F = lambda z, q: (-1.38, 0, z + bob, q, q); loft('funnel', [F(1.5, .17), F(2.45, .15), F(2.48, .20), F(2.72, .27), F(2.76, .24)], iron, seg=10, n=1, parent=e); loft('funb', [F(1.72, .20), F(1.80, .20)], brass, seg=10, n=1, parent=e); loft('tdome', [(-.55, 0, 1.6 + bob, .22, .22), (-.55, 0, 1.82 + bob, .21, .21), (-.55, 0, 1.94 + bob, .08, .08)], brass, seg=10, n=1, parent=e)
    loft('lamp', [(-1.88, -.05, 1.70 + bob, .13, .13), (-1.70, -.05, 1.70 + bob, .13, .13)], lamp, seg=8, n=1, parent=e); box('cab', (.80, .10, 1.55 + bob), (.72, .85, 1.35), g2, e, bevel=.03); box('cabw', (.80, -.35, 1.85 + bob), (.42, .05, .42), iron, e); box('roof', (.80, 0, 2.28 + bob), (1.0, 1.15, .10), red, e, bevel=.03); box('frame', (-.35, 0, .72), (3.0, .75, .16), red, e); box('buf', (-1.90, 0, .72), (.12, 1.1, .24), red, e)
    for s in (-1, 1): tube('bufr', [V((-1.95, s * .38, .72)), V((-2.12, s * .38, .72))], .09, steel, e, 8, 1)
    for x, q in ((-1.35, .30), (-.55, .46), (.42, .46)): spoked(e, (x, -.46, q), q, an * (.46 / q), red, brass, 8, .06); disc(e, (x, .46, q), .001, q, -.06, .06, iron, 14)
    P = V((.22 * math.cos(an * 2), -.58, .22 * math.sin(an * 2))); tube('rod', [V((-.55, 0, .46)) + P, V((.42, 0, .46)) + P], .045, steel, e, 6, 1); tube('rod', [V((-.55, 0, .46)) + P, V((-1.25, -.58, .62))], .04, steel, e, 6, 1); box('tcyl', (-1.35, -.52, .66), (.44, .22, .24), brass, e, bevel=.02)
    # the coal wagon behind
    box('wag', (2.15, 0, .95), (1.60, .95, .62), g2, e, bevel=.03); box('wagt', (2.15, -.49, 1.24), (1.66, .06, .10), brass, e); box('frame', (2.15, 0, .60), (1.75, .75, .14), red, e); [spoked(e, (x, -.46, .32), .32, an * 1.4, red, brass, 8, .06) for x in (1.62, 2.68)]; [crag((2.15 + r.uniform(-.65, .65), r.uniform(-.35, .35), 1.28 + r.uniform(0, .16)), r.uniform(.12, .2), coal, e, i, (1, 1, 1), 8, 'coal_') for i in range(20)]; tube('hook', [V((1.15, 0, .65)), V((1.40, 0, .65))], .05, iron, e, 6, 1)

def lights():
    world('#7c6480', .85); sun((.80, .22, -.34), 4.8, '#ffb880', .03); sun((-.5, .6, -.4), 1.2, '#7c8cd0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#e0c0c0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffb080')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); cob = [mat('cb%d' % i, c, .95) for i, c in enumerate(('#7c6c78', '#6c5c6c', '#8c7c84'))]; dirt = mat('dirt', '#5c4c58', 1); rail = mat('rail', '#a8a8bc', .4, .3); tie = mat('tie', '#5c4034', .95); br = [mat('br%d' % i, c, .95) for i, c in enumerate(('#a0503c', '#8c4438', '#b46448'))]; trim = mat('trim', '#dcb898', .95); dk = mat('dkw', '#3c2838', 1); lit = mat('litw', '#ffc058', .5, emit=1.4); roof = mat('roof', '#5c4c64', .95); iron = mat('fence', '#3c3448', .6); far = mat('farc', '#8c6880', 1); grav = mat('grav', '#8c7c7c', 1)
            cloth('ground', lambda u, v: (lambda y: ((u - .5) * (12 + y * 1.8), y, .03 * noise.noise(V(((u - .5) * (12 + y * 1.8), y, 0)))))(3 + 70 * v ** 1.6), 120, 90, dirt, None, .001)
            y = 4.0
            while y < 11.8:      # round-shouldered paving stones
                x = -8 + r.uniform(0, .4)
                while x < 8: q = r.uniform(.34, .60); box('cbl', (x, y, .0 + r.uniform(-.015, .015)), (q * .94, .33, .10), cob[r.randrange(3)], bevel=.03); x += q
                y += .36
            cloth('bed', lambda u, v: ((u - .5) * 60, RAIL - 1.2 + 2.4 * v, .05), 4, 4, grav, None, .01); [box('tie', (-14 + i * .75, RAIL - .1, .08), (.28, 1.7, .10), tie) for i in range(40)]; [box('rail', (0, RAIL + q, .16), (60, .09, .10), rail) for q in (-.55, .38)]
            for i in range(34): x = -16 + i; tube('fnc', [V((x, 18, 0)), V((x, 18, 1.35))], .05, iron, None, 5, 1)
            [box('fncb', (0, 18, z), (40, .07, .08), iron) for z in (.3, 1.15)]
            def mill(x, y, w_, h, s, chim=()):
                box('ml', (x, y, h / 2), (w_, 6, h), br[s]); box('mc', (x, y - 3.05, h), (w_ * 1.02, .3, .30), trim); box('mc', (x, y - 3.05, h * .5), (w_, .15, .16), trim); n = max(2, int(w_ / 1.6)); m = max(2, int(h / 1.9))
                for i in range(n):
                    for j in range(m): box('wn', (x - w_ / 2 + (i + .5) * w_ / n, y - 3.05, (j + .55) * h / m), (w_ / n * .52, .1, h / m * .52), lit if r.random() < .55 else dk); box('ws', (x - w_ / 2 + (i + .5) * w_ / n, y - 3.12, (j + .25) * h / m), (w_ / n * .62, .1, .12), trim)
                for i in range(n // 2): q = w_ / (n // 2); x0 = x - w_ / 2 + i * q; mesh('saw', [(x0, y - 3, h), (x0 + q, y - 3, h), (x0 + q, y - 3, h + 1.1), (x0, y + 3, h), (x0 + q, y + 3, h), (x0 + q, y + 3, h + 1.1)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], roof, False)
                for dx, ch in chim: loft('chm', [(x + dx, y, h - .2, .62, .62), (x + dx, y, ch, .40, .40)], br[(s + 1) % 3], seg=8, n=1, smooth=False); loft('chm', [(x + dx, y, ch - .2, .56, .56), (x + dx, y, ch + .35, .56, .56)], trim, seg=8, n=1, smooth=False)
            mill(-13.5, 36, 9.0, 5.4, 0, ((-2, 8.2), (2.6, 7.4))); mill(-2.8, 40, 8.6, 6.0, 1, ((2.6, 9.2),)); mill(8, 38, 9.5, 5.8, 2, ((-3, 8.0), (3, 8.8))); mill(20, 36, 10, 5.8, 0, ((0, 8.8),))
            for i in range(26): x = -46 + i * 4.2; h = r.uniform(4, 9); box('fb', (x, 85, h / 2), (3.8, 3, h), far); r.random() < .5 and box('fb', (x + r.uniform(-1, 1), 85, h * .9), (.9, 1, h * 1.6), far)
            for x, y in ((-6.9, 11.2), (-6.3, 11.6), (-7.4, 11.7)): barrel((x, y, 0), .28, .70, tie, rail, None)
            [crag((-5.5 + r.uniform(-.5, .5), 11.7 + r.uniform(-.3, .3), .08 + r.random() * .2), r.uniform(.10, .2), iron, None, i, (1, 1, .9), 8) for i in range(16)]
        elif part == 'engine':
            stage(k, sm, .3, 1, 600); lights(); point((1.2, 7.0, 3.0), 120, '#ffe0b0', .4); e = group((4.10, 11.2, 0), -12, .94); engine(f, e, A); e.rotation_euler.y += .025 * A.hurt; point((3.3, 9.3, 1.5), 14 + 130 * max(A.wind * .6, A.go), '#ff9040', .2); catcher('#7c6c78')
        elif part == 'barricade':
            stage(k, sm, .1, .9); lights(); e = group((-.95, 10.0, 0), -4, .74); barricade(f, e, A); point((-2.6, 8.8, 1.3), 120 * A.go, '#ffc060', .2); catcher('#7c6c78')
        elif part == 'loom':
            stage(k, sm, .2, 1); lights(); e = group((.68, 9.6, 0), -20, .60); loom(f, e, A); tilt(e, 3 * A.hurt, 0, .05 * A.kick); catcher('#7c6c78')
        else:
            stage(k, sm, 0, .95); lights(); e = group((-3.0, RAIL, .16), 0, 1.0); train(f, e, A); tilt(e, 2 * A.wind + 3 * A.hurt, 0, .12 * A.wind); catcher('#8c7c7c')
        shoot(f'{out}/{part}_{f}.png')
