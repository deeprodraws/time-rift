# The Yellow Dragon, chapter 25: a dragon stacked out of steel shipping boxes, crouched on a night dock.
# blender -b -P tools/blender/dragonyard.py -- OUT part frames scale samples    parts: land | dragon | crane | dish | smog
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import overseer as ov
from architect import slab, taper
N = 8

def steel(name, c, size, m, m2, e, yaw=0, pitch=0, ends=None):      # one shipping box: ribbed sides, a frame, door bars on the end facing -X
    L, W, H = size; g = group(c, yaw, 1, e); g.rotation_euler.y = math.radians(pitch); box(name, (0, 0, 0), (L - .06, W - .08, H - .06), m, g); k = max(2, round(L / .40))
    for i in range(k): x = -L / 2 + L * (i + .5) / k; box('rib', (x, -W / 2 + .03, 0), (L / k * .36, .05, H * .72), m2, g); box('ribt', (x, 0, H / 2 - .02), (L / k * .36, W * .86, .03), m2, g)
    for s in (-1, 1):
        box('rail', (0, -W / 2 + .02, s * (H / 2 - .04)), (L, .08, .08), m, g); [box('post', (t * (L / 2 - .04), s * (W / 2 - .04), 0), (.09, .09, H), m, g) for t in (-1, 1)]
        box('bar', (-L / 2 - .02, s * W * .18, 0), (.04, .05, H * .84), m2, g)
    return g

def dragon(f, e, A):
    w = tau * f / N; on = max(A.go, A.wind * .6); br = .025 * math.sin(w)
    yl = mat('dy1', '#e0a83c', .7); yl2 = mat('dy2', '#b47c2c', .7); yl3 = mat('dy3', '#f4cc64', .7); rd = mat('dr1', '#b85038', .75); rd2 = mat('dr2', '#8c3830', .75); tl = mat('dt1', '#3c8c88', .75); tl2 = mat('dt2', '#2c6468', .75); st = mat('dst', '#54606c', .55, .3); st2 = mat('dst2', '#343c4c', .6, .3); st3 = mat('dst3', '#94a0a8', .5, .3); dk = mat('ddk', '#201c2c', .9); wh = mat('dwh', '#ece4d0', .7); lamp = mat('dlm', '#fff0b0', .4, emit=2.5 + 2 * on)
    hot = mat('hot', '#ff7a28', .4, emit=1.0 + .3 * math.sin(w) + 2.4 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.6 + .5 * math.sin(w) + 2.6 * on); maw = mat('maw', '#ff8c30', .4, emit=.5 + 3 * on)
    # four thick legs with hooked steel claws, planted on the dock
    for x, y, q in ((-1.25, -.62, 0), (1.25, -.62, 1), (-.95, .62, 0), (1.55, .62, 1)):
        steel('leg', (x + .10 * q, y, .70), (.62, .52, .72), yl if y < 0 else yl2, yl2, e, 0, -12 if q else 10); box('shin', (x - .02, y, .28), (.40, .40, .46), st, e); box('foot', (x - .14, y, .10), (.78, .58, .18), st2, e, bevel=.03)
        for s in (-1, 0, 1): loft('claw', [(x - .48, y + s * .20, .12, .09, .09), (x - .68, y + s * .22, .11, .06, .06), (x - .84, y + s * .23, .03, .015, .015)], wh, seg=6, n=1, parent=e, smooth=False)
    b = group((0, 0, br - .05 * A.kick), 0, 1, e)
    # body: a long box, a second row on top, and smaller boxes for the tail
    steel('belly', (.55, 0, 1.38), (2.9, 1.30, .92), yl, yl2, b, 0, -2); steel('back', (1.15, 0, 2.14), (1.7, 1.15, .66), rd, rd2, b, 0, 3); steel('bk2', (-.35, 0, 2.18), (1.25, 1.18, .74), tl, tl2, b, 0, -4)
    t = group((1.95, 0, 1.40), 0, 1, b); t.rotation_euler.z = .10 * math.sin(w) - .25 * A.go; steel('t1', (.65, 0, -.06), (1.2, .95, .74), yl, yl2, t, 0, 8); steel('t2', (1.70, 0, -.34), (1.0, .70, .56), rd, rd2, t, 0, 18); steel('t3', (2.55, 0, -.72), (.9, .48, .40), yl, yl2, t, 0, 26); taper('t4', (3.15, 0, -1.22), (.30, .26), (.10, .10), .5, st3, t)
    # plates and little chimneys down the spine
    for i, (x, z, h) in enumerate(((-.70, 2.50, .34), (-.20, 2.54, .42), (.55, 2.46, .44), (1.75, 2.44, .36), (2.45, 1.70, .30))): slab('fin', [(x - .20, z), (x + .20, z), (x + .24, z + h)], -.05, .05, st3, b)
    for x in (.98, 1.36): loft('pipe', [(x, 0, 2.4, .13, .13), (x, 0, 2.98, .11, .11)], st2, seg=8, n=1, parent=b, smooth=False); loft('lip', [(x, 0, 2.92, .15, .15), (x, 0, 3.02, .15, .15)], st, seg=8, n=1, parent=b, smooth=False)
    # the chest with its round furnace
    steel('chest', (-1.02, 0, 1.52), (1.15, 1.46, 1.34), yl, yl2, b); c = (-.98, -.80, 1.66); ov.disc(b, c, .40, .56, -.10, .10, st2, 14); ov.disc(b, c, .001, .42, -.02, .06, hot, 14); ov.disc(b, c, .001, .22, -.05, .06, hot2, 12); [box('riv', (c[0] + .48 * math.cos(a), c[1] - .11, c[2] + .48 * math.sin(a)), (.07, .05, .07), st3, b) for a in [i * tau / 8 + .2 for i in range(8)]]; [box('gr', (c[0], c[1] - .07, c[2] + q), (2 * math.sqrt(.40 ** 2 - q * q), .04, .05), st2, b) for q in (-.15, .15)]
    # neck: three boxes, rearing back and then striking forward and down
    n1 = group((-1.38, 0, 2.05), 0, 1, b); n1.rotation_euler.y = math.radians(2 * math.sin(w) + 14 * A.wind - 24 * A.go + 8 * A.hurt - 14); steel('n1', (-.14, 0, .28), (.86, .92, .62), rd, rd2, n1, 0, 24)
    n2 = group((-.34, 0, .58), 0, 1, n1); n2.rotation_euler.y = math.radians(1.5 * math.sin(w + 1) + 6 * A.wind - 12 * A.go - 4); steel('n2', (-.10, 0, .20), (.78, .80, .52), yl, yl2, n2, 0, 14)
    h = group((-.38, 0, .50), 0, 1, n2); h.rotation_euler.y = math.radians(10 + 2 * math.sin(w + 2) - 12 * A.wind + 26 * A.go + 10 * A.hurt)
    steel('skull', (-.10, 0, .16), (.92, .92, .56), yl, yl2, h); jaw = .06 + .03 * math.sin(w) + .34 * on + .12 * A.hurt
    taper('snout', (-.92, 0, .02), (.95, .74), (.80, .60), .32, yl3, h); box('nose', (-1.36, 0, .24), (.14, .50, .18), st, h, bevel=.02); [box('nos', (-1.44, s * .14, .26), (.03, .10, .08), dk, h) for s in (-1, 1)]
    j = group((-.40, 0, -.02), 0, 1, h); j.rotation_euler.y = -jaw; box('jaw', (-.46, 0, -.12), (.98, .62, .16), yl2, j, bevel=.02); box('thr', (-.30, 0, -.02), (.70, .46, .06), maw, j)
    for i in range(4): x = -1.28 + i * .24; [loft('th', [(x, s * .31, .04, .055, .05), (x, s * .31, -.13, .008, .008)], wh, seg=5, n=1, parent=h, smooth=False) for s in (-1, 1)]
    for i in range(3): x = -.82 + i * .24; [loft('th', [(x, s * .25, -.05, .05, .045), (x, s * .25, .10, .008, .008)], wh, seg=5, n=1, parent=j, smooth=False) for s in (-1, 1)]
    # a cab window with a lamp behind it instead of an eye, and crane-hook horns
    slab('vis', [(-.60, .28), (-.10, .36), (-.10, .20), (-.52, .16)], -.50, -.44, dk, h); box('slt', (-.36, -.51, .245), (.34, .03, .055), lamp, h, (0, -.14, 0)); slab('brow', [(-.70, .34), (.02, .50), (.02, .38), (-.66, .24)], -.56, .56, st2, h)
    for s in (-1, 1): tube('horn', [V((.12, s * .34, .42)), V((.46, s * .42, .66)), V((.86, s * .46, .74)), V((1.16, s * .46, .60))], .085, st3, h, 6, 3, .025)

def crane(e, f, A):
    # a dock crane: four legs, a long arm out over the ground and one steel box on its ropes
    w = tau * f / N; rd = mat('cr1', '#b45848', .7); rd2 = mat('cr2', '#843c3c', .75); dk = mat('crd', '#2c2c3c', .9); wh = mat('crw', '#dcd4c0', .8); bl = mat('cb1', '#4878a0', .75); bl2 = mat('cb2', '#345878', .75); lm = mat('crl', '#ffe8a8', .4, emit=2)
    for x in (-1.1, 1.0):
        for y in (-.7, .7): box('leg', (x, y, 1.45), (.20, .20, 2.9), rd, e); box('bog', (x, y, .10), (.46, .30, .20), dk, e)
        box('crs', (x, 0, 1.15), (.16, 1.5, .16), rd2, e); box('crs', (x, 0, 2.8), (.16, 1.5, .16), rd2, e)
    box('sil', (-.05, -.7, 1.15), (2.2, .14, .16), rd, e)
    for a, b_ in (((-1.1, 1.2), (1.0, 2.7)), ((1.0, 1.2), (-1.1, 2.7))): tube('dia', [V((a[0], -.72, a[1])), V((b_[0], -.72, b_[1]))], .045, rd2, e, 4, 1)
    [box('gir', (.35, s * .34, 3.02), (6.4, .16, .26), rd, e) for s in (-1, 1)]; [box('tie', (-2.7 + i * .62, 0, 3.10), (.07, .8, .07), rd2, e) for i in range(11)]; box('hse', (-1.6, 0, 3.36), (1.1, .74, .46), wh, e); box('hsw', (-1.6, -.38, 3.38), (.7, .03, .16), dk, e)
    tube('mst', [V((.55, 0, 3.1)), V((.55, 0, 4.0))], .08, rd, e, 4, 1); [tube('sty', [V((.55, 0, 3.95)), V((x, 0, 3.15))], .028, dk, e, 4, 1) for x in (3.4, 2.0, -2.4)]; box('lt', (.55, 0, 4.04), (.13, .13, .10), lm, e)
    # trolley, ropes and the load; the load swings back and then toward us
    x0 = 2.05 + .25 * A.wind - .75 * A.go + .08 * math.sin(w); t = group((x0, 0, 2.95), 0, 1, e); t.rotation_euler.y = math.radians(3 * math.sin(w) - 16 * A.wind + 26 * A.go + 9 * A.hurt); box('trl', (0, 0, -.08), (.46, .80, .16), dk, t); box('cab', (.42, -.1, -.24), (.32, .36, .32), wh, t); box('cbw', (.42, -.29, -.22), (.24, .03, .16), dk, t)
    [tube('rop', [V((x, y, -.1)), V((x * 1.5, y, -1.05))], .022, dk, t, 4, 1) for x in (-.18, .18) for y in (-.25, .25)]; box('spr', (0, 0, -1.08), (1.1, .56, .10), mat('cry', '#e0b04c', .7), t); steel('load', (0, 0, -1.40), (1.35, .66, .60), bl, bl2, t)

def dish(e, f, A):
    # a ground station: hut, pedestal, and a wide white bowl with its horn on three struts, turned toward us
    w = tau * f / N; on = max(A.go, A.wind * .5); wh = mat('sd1', '#dcdcd4', .75); wh2 = mat('sd2', '#a4b0b8', .75); wh3 = mat('sd3', '#c4ccd0', .75); gr = mat('sd4', '#5c6c7c', .7, .2); dk = mat('sdd', '#28303c', .9); br = mat('sdb', '#8c7464', .95); br2 = mat('sdb2', '#6c584c', .95); gl = mat('sdg', '#80e0d0', .4, emit=.8 + 3 * on)
    box('hut', (.62, .15, .38), (1.15, .95, .76), br, e); box('hrf', (.62, .10, .80), (1.32, 1.15, .10), gr, e); box('hdr', (.86, -.34, .30), (.28, .04, .56), dk, e); box('hwn', (.40, -.34, .46), (.34, .04, .20), gl, e); box('stp', (.86, -.44, .04), (.44, .24, .08), br2, e)
    taper('pad', (-.55, .25, 0), (1.05, .95), (.90, .80), .22, br2, e); loft('ped', [(-.55, .30, .2, .32, .32), (-.55, .40, .9, .20, .20)], gr, seg=8, n=1, parent=e, smooth=False); box('yok', (-.55, .42, 1.02), (.46, .52, .30), gr, e, bevel=.03)
    d = group((-.55, -.12, 1.38), 0, 1, e); d.rotation_euler = (math.radians(-10 + 2 * math.sin(w) - 8 * A.wind + 6 * A.kick + 12 * A.hurt), 0, math.radians(-34 + 5 * math.sin(w) - 8 * A.go + 24 * A.wind))
    n = 16; R = [(.001, .30), (.34, .26), (.66, .12), (.96, -.10)]; vs = [(q * math.cos(a), y, q * math.sin(a)) for q, y in R for a in [i * tau / n for i in range(n)]]; fs = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)]
    for q, m in enumerate((wh, wh3)): o = mesh('bowl%d' % q, vs, fs[:n] + fs[2 * n:] if q else fs[n:2 * n], m, False, d); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    ov.disc(d, (0, -.10, 0), .93, 1.01, -.04, .06, wh2, n); [tube('str', [V((.80 * math.cos(a), -.02, .80 * math.sin(a))), V((0, -.74, 0))], .025, gr, d, 4, 1) for a in (.5, 2.6, 4.7)]; loft('horn', [(0, -.60, 0, .10, .10), (0, -.66, 0, .12, .12), (0, -.80, 0, .10, .10)], gr, seg=8, n=1, side=(1, 0, 0), parent=d, smooth=False); ov.disc(d, (0, -.83, 0), .001, .09, -.03, .03, gl, 8); box('bk', (0, .46, 0), (.40, .30, .40), gr, d)

def smog(e, f, A):
    # a small coal power house: two striped chimneys, a sloping coal belt and a heap of coal
    w = tau * f / N; bk = mat('sm1', '#94685c', .95); bk2 = mat('sm2', '#74504c', .95); wh = mat('sm3', '#d8ccb8', .9); rd = mat('sm4', '#a84840', .9); dk = mat('smd', '#28242c', .95); st = mat('sms', '#5c6470', .7, .2); fire = mat('smf', '#ffa040', .4, emit=1.2 + .4 * math.sin(w) + 2 * A.on); coal = mat('coal', '#343440', .8); r = random.Random(4)
    taper('hs', (0, 0, 0), (1.75, 1.15), (1.75, 1.15), .86, bk, e, .02); slab('rf', [(-.95, .84), (.95, .84), (.60, 1.14), (-.60, 1.14)], -.62, .62, st, e); [box('win', (x, -.59, .56), (.24, .04, .26), fire, e) for x in (-.55, -.12)]; box('dr', (.48, -.59, .36), (.44, .04, .62), dk, e); [box('crs', (0, -.585, z), (1.78, .03, .04), bk2, e) for z in (.22, .78)]
    for i, (x, h) in enumerate(((-.48, 2.35), (.42, 2.05))):
        q = 1 + .10 * A.wind - .06 * A.kick; k = 6; P = [(z, .27 - .09 * z / h) for z in [.8 + (h - .8) * a / k for a in range(k + 1)]]
        for a in range(k): loft('ch', [(x, .15, P[a][0], P[a][1] * q, P[a][1] * q), (x, .15, P[a + 1][0], P[a + 1][1] * q, P[a + 1][1] * q)], (wh if a % 2 else rd) if a > 1 else bk, seg=9, n=1, parent=e, smooth=False)
        loft('lip', [(x, .15, h - .06, .23, .23), (x, .15, h + .05, .23, .23)], dk, seg=9, n=1, parent=e, smooth=False)
    for i in range(16): crag((-1.25 + r.uniform(-.38, .38), -.45 + r.uniform(-.3, .3), .04 + r.random() * .22), r.uniform(.09, .17), coal, e, i, (1, 1, .8), 8)
def on_(A): return max(A.go, A.wind * .5)

def lights():
    world('#4c6478', .85); sun((.75, .30, -.42), 3.4, '#ffdca0', .05); sun((-.5, .6, -.4), 1.5, '#6c9cc0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 240, '#b8ccdc'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1200, '#a0c8e0')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(8); T = tau * f / N
        if part == 'land':
            stage(k, sm); lights(); pv = [mat('pv%d' % i, c, .95) for i, c in enumerate(('#6c7078', '#5c6470', '#7c7c80'))]; ln = mat('ln', '#d0b060', .95); edge = mat('edg', '#4c5464', .95); far = [mat('cf%d' % i, c, 1) for i, c in enumerate(('#3c586c', '#486878', '#304c60'))]; win = mat('cw', '#f0d898', .9, emit=.7)
            for j in range(16):
                y = 3 + j * 1.05; o = r.random() * 3
                for i in range(-9, 10): box('slab', (i * 3.0 + o, y + .5, -.05 + r.uniform(-.004, .004)), (2.96, 1.01, .1), pv[0] if r.random() < .6 else pv[r.randrange(1, 3)])
            box('line', (0, 8.6, .004), (60, .10, .012), ln); box('quay', (0, 19.95, .08), (70, .30, .26), edge); [box('bol', (x, 19.6, .28), (.30, .30, .46), edge) for x in (-9, -4.5, 0, 4.5, 9)]
            def sea(u, v): y = 20.2 + 150 * v ** 2; x = (u - .5) * (30 + y * 1.8); return (x, y, -.45 + .06 * noise.noise(V((x * .5, y * .9, 0))))
            cloth('sea', sea, 200, 110, mat('sea', '#2c5468', .16), None, .001)
            # a hazy city across the water
            for row, (y, m, lo, hi) in enumerate(((150, far[1], 12, 30), (125, far[0], 7, 20))):
                x = -y * .6
                while x < y * .6:
                    q = r.uniform(5, 10); h = r.uniform(lo, hi) * (.55 if abs(x - 20) < 24 else 1); box('twr', (x, y, h / 2), (q, 4, h), m); r.random() < .35 and box('top', (x, y, h + 1.4), (q * .45, 3, 2.8), m); r.random() < .3 and box('ant', (x, y, h + 3), (.5, .5, 6), m)
                    if row: [box('wn', (x - q * .36 + a * q * .24, y - 2.1, 1.6 + b * 2.2), (q * .10, .1, .8), win) for a in range(4) for b in range(int(h / 2.2) - 1) if r.random() < .28]
                    x += q + r.uniform(.6, 3)
            # box stacks at the back of the dock
            C = [('#8c4c44', '#6c3838'), ('#3c6c78', '#2c5460'), ('#88784c', '#685c3c'), ('#4c5c80', '#3c4864')]; M = [(mat('k%da' % i, a, .8), mat('k%db' % i, b, .8)) for i, (a, b) in enumerate(C)]
            for x, n in ((-9.6, 2), (-2.6, 1), (.4, 1), (9.4, 3)):
                for q in range(n): a, b = M[r.randrange(4)]; steel('stk', (x + r.uniform(-.15, .15), 18.3, .45 + q * .9), (2.5, 1.0, .9), a, b, None)
        elif part == 'dragon':
            stage(k, sm, .2, 1, 600); lights(); point((1.2, 8.8, 3.0), 170, '#ffe8c0', .5); e = group((2.75 + .10 * A.hurt - .10 * A.go, 13.8, 0), 14, .97); dragon(f, e, A); tilt(e, 1.6 * A.hurt, 1); point((1.2, 11.0, 1.7), 14 + 130 * on_(A), '#ff9850', .2); catcher('#6c7078')
        elif part == 'crane':
            stage(k, sm, 0, .6); lights(); e = group((-6.15, 16.6, 0), 8, .92); crane(e, f, A); tilt(e, -1.6 * A.hurt, 0); catcher('#6c7078')
        elif part == 'dish':
            stage(k, sm, .1, .65); lights(); e = group((-.85 + .06 * A.hurt, 11.0, 0), 14, .80); dish(e, f, A); tilt(e, 2 * A.hurt, .8); point((-2.4, 9.4, 1.6), 60 * A.go, '#80e0d0', .2); catcher('#6c7078')
        else:
            stage(k, sm, .4, 1); lights(); point((3.4, 8.6, 1.6), 60, '#ffe0b0', .4); e = group((4.05, 10.2, 0), -10, .95); smog(e, f, A); tilt(e, 1.6 * A.hurt, 0); catcher('#6c7078')
        shoot(f'{out}/{part}_{f}.png')
