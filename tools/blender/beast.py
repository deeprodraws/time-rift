# The Painted Beast, chapter 1. blender -b -P tools/blender/beast.py -- OUT part frames scale samples
# parts: cave | bull | horns | field | village
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *
N = 8

def bull(t, e, want):
    w = 2 * math.pi * t / N; br = .016 * math.sin(w); A = act(t, N); nod = .035 * math.sin(w - .7) * (1 - A.on) - .26 * A.wind + .26 * A.go + .16 * A.hurt; r = random.Random(2)
    hide = mat('hide', '#a3552a', .75, 0, '#7a3a1e', 2.6, .5, 26); t_ = hide.node_tree; L = t_.links.new; bs = t_.nodes['Principled BSDF']; base = bs.inputs['Base Color'].links[0].from_socket
    # painted like the cave walls: soot rubbed into the legs, the muzzle and patches of the back
    N_ = t_.nodes.new; co = N_('ShaderNodeTexCoord'); sp = N_('ShaderNodeSeparateXYZ'); L(co.outputs['Object'], sp.inputs[0])
    def over(prev, fac, col): m = N_('ShaderNodeMix'); m.data_type = 'RGBA'; L(fac, m.inputs[0]); L(prev, m.inputs[6]); m.inputs[7].default_value = (*lin(col), 1); return m.outputs[2]
    def span(src, a, b): m = N_('ShaderNodeMapRange'); m.inputs[1].default_value = a; m.inputs[2].default_value = b; L(src, m.inputs[0]); return m.outputs[0]
    nz = N_('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .7; L(co.outputs['Object'], nz.inputs['Vector']); ds = N_('ShaderNodeVectorMath'); ds.operation = 'DISTANCE'; ds.inputs[1].default_value = (-1.58, 0, .80); L(co.outputs['Object'], ds.inputs[0])
    c = over(base, span(nz.outputs[0], .53, .60), '#4a2018'); c = over(c, span(sp.outputs[2], 1.0, .50), '#2a1414'); c = over(c, span(ds.outputs['Value'], .30, .17), '#1e1014'); L(c, bs.inputs['Base Color'])
    dark = mat('dark', '#1c1010', .5); hair = mat('hair', '#3a1c14', .7, 0, '#22100e', 6); horn = mat('horn', '#e8d6a8', .35, 0, '#b89a62', 5, .25, 14, (1, 1, 1)); tip = mat('tip', '#2c2018', .3); eye = mat('eye', '#ffae30', .2, emit=1.4)
    B = []
    P = lambda x, y, z, h, s: (x, y, z + br * (1 if z > .8 else 0), h, s)
    B.append(loft('trunk', [P(-.86, 0, 1.18, .16, .13), P(-.72, 0, 1.24, .36, .24), P(-.46, 0, 1.31, .52, .33), P(-.16, 0, 1.22, .50, .37 + br), P(.18, 0, 1.12, .44, .39 + br), P(.50, 0, 1.15, .42, .36), P(.80, 0, 1.20, .40, .31), P(1.02, 0, 1.17, .28, .22), P(1.10, 0, 1.15, .12, .10)], seg=30, pw=2.35))
    B.append(loft('neck', [P(-.40, 0, 1.46, .36, .26), (-.72, 0, 1.44 + nod * .3, .36, .24), (-.98, 0, 1.33 + nod * .7, .30, .20), (-1.16, 0, 1.24 + nod, .22, .16)], seg=24, pw=2.2))
    B.append(loft('dewlap', [P(-.62, 0, .98, .20, .06), (-.86, 0, .98 + nod * .4, .20, .045), (-1.04, 0, 1.03 + nod * .8, .12, .04)], seg=12))
    c = V((-1.10, 0, 1.34 + nod)); d = V((-.66 + .24 * A.wind - .10 * A.go, 0, -.75 - .20 * A.wind + .42 * A.go + .15 * A.hurt)).normalized(); up = V((-d.z, 0, d.x)); up = -up if up.z < 0 else up; H = lambda f, s, u: c + d * f + V((0, s, 0)) + up * u
    B.append(loft('head', [tuple(H(-.10, 0, -.02)) + (.13, .13), tuple(H(.02, 0, 0)) + (.185, .185), tuple(H(.18, 0, 0)) + (.18, .180), tuple(H(.34, 0, -.015)) + (.145, .130), tuple(H(.50, 0, -.02)) + (.118, .108), tuple(H(.62, 0, -.02)) + (.118, .120), tuple(H(.69, 0, -.03)) + (.07, .08)], seg=26, pw=2.5))
    for s in (-1, 1):
        B.append(loft('brow', [tuple(H(.05, s * .13, .11)) + (.045, .05), tuple(H(.15, s * .165, .085)) + (.05, .045), tuple(H(.27, s * .13, .06)) + (.03, .03)], seg=10)); B.append(loft('jaw', [tuple(H(.05, s * .12, -.12)) + (.08, .05), tuple(H(.20, s * .12, -.10)) + (.085, .045), tuple(H(.38, s * .085, -.07)) + (.045, .03)], seg=10))
        B.append(loft('shoulder', [P(-.40, s * .20, 1.62, .09, .06), P(-.50, s * .31, 1.36, .20, .09), P(-.60, s * .31, 1.10, .20, .10), P(-.58, s * .27, .90, .10, .07)], seg=16)); B.append(loft('haunch', [P(.70, s * .20, 1.48, .08, .05), P(.80, s * .30, 1.28, .22, .10), P(.88, s * .30, 1.04, .20, .11), P(.86, s * .25, .84, .10, .07)], seg=16))
        for i in range(5): B.append(loft('rib', [P(-.06 + i * .11, s * .335, 1.40, .014, .012), P(-.03 + i * .11, s * .385, 1.16, .02, .018), P(.02 + i * .11, s * .355, .92, .012, .012)], seg=8))
        q = 1 if s < 0 else 0; fx = -.60 - .10 * q; hx = .90 + .14 * (1 - q)
        B.append(loft('fl', [P(-.56, s * .25, 1.10, .20, .12), P(-.57, s * .26, .88, .145, .105), (fx + .02, s * .26, .64, .105, .085), (fx, s * .26, .50, .10, .088), (fx + .01, s * .26, .36, .064, .058), (fx + .01, s * .26, .20, .06, .055), (fx, s * .26, .12, .078, .07), (fx - .03, s * .26, .07, .07, .066)], seg=18, n=5, pw=2.5))
        B.append(loft('hl', [P(.86, s * .24, 1.08, .24, .13), P(.84, s * .26, .86, .20, .115), (hx - .06, s * .26, .68, .12, .08), (hx + .07, s * .26, .54, .088, .068), (hx + .05, s * .26, .42, .066, .055), (hx, s * .26, .22, .06, .052), (hx - .03, s * .26, .12, .078, .068), (hx - .06, s * .26, .07, .068, .064)], seg=18, n=5, pw=2.5))
        for x in (fx - .03, hx - .06):
            for g in (-.034, .034): loft('hoof', [(x + .01, s * .26 + g, .10, .055, .036), (x - .02, s * .26 + g, .05, .072, .040), (x - .04, s * .26 + g, .0, .085, .042)], dark, seg=10, n=2, parent=e)
    skin = weld(B, 'skin', hide, .016, 2, e)
    for s in (-1, 1):
        a = H(.02, s * .17, .03); loft('ear', [tuple(a) + (.03, .03), tuple(a + V((.02, s * .10, -.01))) + (.06, .025), tuple(a + V((.05, s * .21, -.05))) + (.008, .006)], hide, seg=10, parent=e)
        a = H(.185, s * .172, .045); loft('eye', [tuple(a + d * -.03) + (.008, .008), tuple(a) + (.024, .018), tuple(a + d * .03) + (.008, .008)], eye, seg=10, parent=e); a = H(.655, s * .075, .050); loft('nos', [tuple(a - d * .04) + (.012, .012), tuple(a) + (.040, .030), tuple(a + d * .035) + (.012, .012)], mat('pink', '#7a3a30', .3), seg=8, parent=e)
    def lock(a, v, ln, wd, k, grav=.16):
        g = [V(a)]; v = V(v).normalized()
        for i in range(4): v = (v + V((.03 * math.sin(w + k), r.uniform(-.12, .12), -grav))).normalized(); g.append(g[-1] + v * ln / 4)
        loft('lock', [tuple(p) + (wd * (1 - i / 4.3), wd * .5 * (1 - i / 4.3)) for i, p in enumerate(g)], hair, seg=6, n=2, parent=e)
    for i in range(46): a = H(r.uniform(-.10, .12), r.uniform(-.12, .12), r.uniform(.12, .17)); lock(a, tuple(d * .8 + V((0, r.uniform(-.4, .4), .1))), r.uniform(.12, .22), .026, i)
    for i in range(230):
        x = r.uniform(-1.02, -.30); q = r.uniform(-1, 1) * 1.9; cz = 1.38 + (x + .7) * .10 + nod * max(0, (-x - .4)); hh, ss = (.36, .27) if x < -.55 else (.45, .335); a = (x, math.sin(q) * ss * .97, cz + math.cos(q) * hh * .95)
        lock(a, (.5, math.sin(q) * .55, .1 - abs(q) * .3), r.uniform(.14, .26), .032, i, .30)
    for i in range(50): x = r.uniform(-1.06, -.60); lock((x, r.uniform(-.04, .04), .90 + (-.6 - x) * .28 + nod * .5), (.2, r.uniform(-.3, .3), -1), r.uniform(.14, .28), .03, i, .1)
    fur = mat('fur', '#b8642f', .8, 0, '#6a2e1a', 5)
    for i in range(620):      # a rough coat over the barrel and the thighs
        x = r.uniform(-.30, 1.02); q = r.uniform(.15, 2.15) * r.choice((-1, 1)); hh, ss = (.46 - .05 * abs(x - .2), .385 - .10 * max(0, x - .5)); z0 = 1.18 + br; p = V((x, math.sin(q) * ss, z0 + math.cos(q) * hh)); n = V((0, math.sin(q), math.cos(q))); v = V((.8, 0, -.45)); v = (v - n * v.dot(n)).normalized(); ln = r.uniform(.05, .11)
        loft('coat', [tuple(p - n * .01) + (.014, .008), tuple(p + v * ln * .6 + n * .018) + (.010, .006), tuple(p + v * ln + n * .010) + (.001, .001)], fur, seg=5, n=1, parent=e)
    sw = .14 * math.sin(w + 1) + .30 * (A.go + A.hurt - A.wind); tl = [(1.06, 0, 1.40), (1.20, sw * .2, 1.34), (1.27, sw * .5, 1.05), (1.26, sw, .72), (1.25, sw * 1.5, .60)]; tube('tail', [V(p) for p in tl], .036, hide, e, 8, 4, .02)
    for i in range(26): lock((1.255 + r.uniform(-.02, .02), sw * 1.3 + r.uniform(-.02, .02), .68 - r.random() * .06), (.05, r.uniform(-.25, .25) + sw, -1), r.uniform(.2, .34), .03, i, .1)
    # the horns are their own part
    h = group(parent=e)
    for s in (-1, 1):
        g = [H(-.02, s * .13, .10), H(-.05, s * .30, .15), H(.02, s * .50, .20), H(.12, s * .62, .36), H(.12, s * .60, .60), H(.02, s * .48, .80)]; wd = (.088, .084, .074, .058, .036, .006)
        loft('horn', [tuple(p) + (q, q) for p, q in zip(g, wd)], horn, seg=14, n=7, parent=h); R = spline([tuple(p) + (q, q) for p, q in zip(g, wd)], 7)
        for i in range(2, 17, 2): a, b = V(R[i][:3]), V(R[i + 1][:3]); q = R[i][3]; loft('ring', [tuple(a) + (q * 1.02,) * 2, tuple(a.lerp(b, .3)) + (q * 1.13,) * 2, tuple(a.lerp(b, .7)) + (q * 1.0,) * 2], horn, seg=14, n=1, parent=h)
        loft('tip', [tuple(R[-9][:3]) + (R[-9][3] * 1.05,) * 2, tuple(R[-5][:3]) + (R[-5][3] * 1.08,) * 2, tuple(R[-1][:3]) + (.004, .004)], tip, seg=12, parent=h)
    loft('poll', [tuple(H(-.05, -.15, .12)) + (.07, .06), tuple(H(-.06, 0, .15)) + (.075, .075), tuple(H(-.05, .15, .12)) + (.07, .06)], hide, seg=12, side=(1, 0, 0), parent=h)
    top = lambda x: float(np_interp(x, (-.5, -.16, .18, .5, .8, 1.02), (1.83, 1.72, 1.56, 1.57, 1.60, 1.45))) + br
    f = group(parent=e); soil = mat('soil', '#4a2c1c', 1, 0, '#2c1a14', 9, 1, 30)
    def bed(x0, x1, wd, parent, lift=.05):
        n, m = 26, 16; vs = []
        for i in range(n + 1):
            for j in range(m + 1):
                x = x0 + (x1 - x0) * i / n; y = (j / m - .5) * 2 * wd; ed = min(1, i / 3, (n - i) / 3, j / 2, (m - j) / 2); vs.append((x, y, top(x) - 1.05 * y * y - .06 + (lift + .06) * ed + .025 * noise.noise(V((x * 14, y * 14, 0)))))
        return mesh('bed', vs, [(i * (m + 1) + j, (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(n) for j in range(m)], soil, True, parent)
    if want in ('field',):
        bed(-.34, .36, .27, f); st = (mat('st1', '#e0b04a', .7), mat('st2', '#b9822e', .7), mat('st3', '#f3d27a', .6)); vs = [[], [], []]; fs = [[], [], []]
        for i in range(900):
            x = r.uniform(-.31, .33); y = r.uniform(-.24, .24); z = top(x) - 1.05 * y * y; hgt = r.uniform(.24, .36); wv = .045 * math.sin(w + x * 7) + r.uniform(-.03, .03) + .03 - .10 * A.wind + .22 * A.go - .14 * A.hurt; k = i % 3; b = len(vs[k]); g = .0055
            vs[k] += [V((x - g, y - g, z)), V((x + g, y - g, z)), V((x + g, y + g, z)), V((x - g, y + g, z)), V((x + wv * .6 - g, y - g, z + hgt * .7)), V((x + wv * .6 + g, y - g, z + hgt * .7)), V((x + wv * .6 + g, y + g, z + hgt * .7)), V((x + wv * .6 - g, y + g, z + hgt * .7))]; fs[k] += [(b, b + 1, b + 5, b + 4), (b + 1, b + 2, b + 6, b + 5), (b + 2, b + 3, b + 7, b + 6), (b + 3, b, b + 4, b + 7)]
            c0 = len(vs[k]); q = V((x + wv * .6, y, z + hgt * .68)); dr = V((wv * 1.4 + .015, 0, hgt * .3)); g2 = .017
            for u, gg in ((0, .3), (.3, 1), (.7, .8), (1.1, .05)): vs[k] += [q + dr * u + V((a * g2 * gg, bb * g2 * gg, 0)) for a, bb in ((-1, 0), (0, -1), (1, 0), (0, 1))]
            fs[k] += [(c0 + l * 4 + j, c0 + l * 4 + (j + 1) % 4, c0 + l * 4 + 4 + (j + 1) % 4, c0 + l * 4 + 4 + j) for l in range(3) for j in range(4)]
        for k in range(3): mesh('wheat', vs[k], fs[k], st[k], False, f)
    vil = group(parent=e)
    if want in ('village',):
        bed(.40, 1.02, .29, vil); wall = mat('mud', '#b58656', .95, 0, '#8a5f3c', 12, .8, 40); th = mat('thatch', '#c29a52', 1, 0, '#7d5a2c', 20, .9, 60); wood = mat('wood', '#5a3a22', .8); glow = mat('door', '#ffa030', .5, emit=1.6)
        for i, (x, y, s) in enumerate(((.52, -.15, 1.0), (.72, .02, 1.25), (.90, -.17, .95), (.60, .20, 1.0), (.90, .19, .9))):
            z = top(x) - 1.05 * y * y + .02; q = .092 * s; loft('hut', [(x, y, z - .05, q * 1.05, q * 1.05), (x, y, z + .03, q, q), (x, y, z + .13 * s, q * .94, q * .94)], wall, seg=16, n=2, parent=vil)
            for k in range(3): loft('roof', [(x, y, z + (.115 + k * .055) * s, q * (1.38 - k * .40), q * (1.38 - k * .40)), (x, y, z + (.150 + k * .055) * s, q * (1.12 - k * .36), q * (1.12 - k * .36)), (x, y, z + (.20 + k * .06) * s, q * (.72 - k * .30), q * (.72 - k * .30))], th, seg=18, n=1, parent=vil, smooth=False)
            for k in range(30): a = 2 * math.pi * k / 30 + r.uniform(-.1, .1); p = V((x + math.cos(a) * q * 1.3, y + math.sin(a) * q * 1.3, z + .125 * s)); tube('straw', [p, p + V((math.cos(a) * .012, math.sin(a) * .012, -.035))], .007, th, vil, 4, 1)
            box('doorframe', (x - q * .45, y - q * .92, z + .05 * s), (.062 * s, .02, .10 * s), wood, vil, (0, 0, -.45)); box('door', (x - q * .46, y - q * .97, z + .045 * s), (.042 * s, .02, .08 * s), glow, vil, (0, 0, -.45)); tube('pole', [V((x, y, z + .30 * s)), V((x + .01, y, z + .37 * s))], .008, wood, vil, 5, 1)
        for i in range(20): x = .42 + i * .031; y = -.275; z = top(x) - 1.05 * y * y; tube('post', [V((x, y, z - .03)), V((x + r.uniform(-.008, .008), y, z + .075 + r.uniform(-.01, .015)))], .009, wood, vil, 5, 1)
        for h_ in (.02, .055): tube('rail', [V((.42 + k * .1, -.278, top(.42 + k * .1) - 1.05 * .0756 + h_)) for k in range(7)], .006, wood, vil, 5, 2)
    return skin, h, f, vil

def np_interp(x, xs, ys):
    if x <= xs[0]: return ys[0]
    for i in range(len(xs) - 1):
        if x <= xs[i + 1]: u = (x - xs[i]) / (xs[i + 1] - xs[i]); u = u * u * (3 - 2 * u); return ys[i] + (ys[i + 1] - ys[i]) * u
    return ys[-1]

FIRE = V((-4.55, 8.7, .55))
def lights(t=0):
    fl = 1; world('#3c4a7c', .8); point(FIRE + V((.5, -1.2, .7)), 1500 * fl, '#ff9440', .35); point((-1.6, 5.0, .5), 210, '#ff9a50', .8); point((1.5, 15.2, 4.0), 800, '#5f7ce0', .8); area('moon', (5.5, 17, 8), (2, 10, 1.6), 2.5, 3600, '#7fa4ff'); area('fill', (4, 4, 3.5), (2, 10, 1.4), 4, 130, '#8a80b8')

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        if part == 'cave':
            s = stage(k, sm); lights(); s.cycles.max_bounces = 5; rock = mat('rock', '#8a5e44', .95, 0, '#5c3c34', .9, .9, 5); r = random.Random(1)
            rocky(lambda u, v: ((u - .5) * 34, 16.5 + 3.5 * math.sin(u * 5), v * 11 - .6), 210, 80, rock, 1.3, .38, 3)            # back wall
            rocky(lambda u, v: (-7.6 + 1.6 * v * v * v + u * 1.2 - 1, 5 + u * 15, v * 9 - .5), 80, 70, rock, 1.3, .6, 8)            # near wall on the left
            rocky(lambda u, v: ((u - .5) * 30, 6 + v * 14, 5.9 + 1.2 * math.sin(u * 7) + v * 1.4), 160, 60, rock, 1.0, .55, 12)     # roof
            rocky(lambda u, v: ((u - .5) * 34, 3 + v * 16, .02 + .25 * v ** 4), 170, 90, mat('floor', '#7a5038', .95, 0, '#4a2f28', 1.4, .8, 7), .10, .9, 5)
            for i in range(26):
                x = r.uniform(-8, 9); y = r.uniform(8.5, 15); ln = r.uniform(.5, 1.9); z = 6.2 + r.uniform(-.2, .3); loft('stal', [(x, y, z + .4, .30, .30), (x + .03, y, z - ln * .3, .17, .17), (x, y, z - ln * .7, .08, .08), (x, y, z - ln, .01, .01)], rock, seg=8, n=3, parent=None, smooth=False)
            for i in range(70):
                x = r.uniform(-7, 8); y = r.uniform(4.6, 14); q = r.uniform(.05, .22) * (1.6 if y > 11 else 1); rocky(lambda u, v: (x + q * math.cos(u * 6.283) * math.sin(v * 1.6), y + q * math.sin(u * 6.283) * math.sin(v * 1.6), q * .9 * math.cos(v * 1.6)), 9, 5, rock, q * .5, 3, i)
            log = mat('log', '#4a2c1c', .9, 0, '#1c1210', 8, .8, 30); ash = mat('ember', '#ff6a1c', .8, emit=5)
            for i in range(9): a = i * .7; c = V((FIRE.x, FIRE.y, .10)); q = V((math.cos(a), math.sin(a) * .8, 0)); tube('log', [c + q * .50, c + q * .1 + V((0, 0, .22))], .065, log, None, 8, 2)
            loft('ember', [(FIRE.x, FIRE.y, .02, .38, .38), (FIRE.x, FIRE.y, .09, .26, .26), (FIRE.x, FIRE.y, .13, .02, .02)], ash, seg=14)
            for i in range(15): a = i * 6.283 / 15; x, y, q = FIRE.x + math.cos(a) * .66, FIRE.y + math.sin(a) * .55, r.uniform(.10, .15); rocky(lambda u, v: (x + q * math.cos(u * 6.283) * math.sin(v * 1.6), y + q * math.sin(u * 6.283) * math.sin(v * 1.6), q * math.cos(v * 1.6)), 9, 5, rock, q * .4, 4, i + 90)
        else:
            stage(k, sm, .30, 1); lights(); e = group((2.0, 9.7, 0), 32, 1.30); skin, h, fi, vi = bull(f, e, part); A = act(f, N); tilt(e, -3 * A.wind + 9 * A.go - 2 * A.kick + 4 * A.hurt, .90, .08 * A.wind + .12 * A.hurt); catcher(); own = {'bull': None, 'horns': h, 'field': fi, 'village': vi}[part]
            if part == 'bull': [unseen(x) for x in (h, fi, vi)]; [setattr(o, 'hide_render', True) for x in (h, fi, vi) for o in kids(x)]
            else:
                mine = set(kids(own))
                for o in kids(e):
                    if o not in mine: o.is_holdout = True
                for o in list(bpy.data.objects):
                    if o.name.startswith('g') and o.is_shadow_catcher: bpy.data.objects.remove(o)
        shoot(f'{out}/{part}_{f}.png')
