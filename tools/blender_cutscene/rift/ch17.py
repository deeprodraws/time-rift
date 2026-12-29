# The Blender worlds of the chapter 17 opening. The close-up people and the heroes are drawn on top in src/cutscenes/ch17.js.
#   blender -b --factory-startup -P ch17.py -- garden|salon|america|revolt|mill|paris OUT first last [step]     (graphics card, 12 pictures a second)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from town import *
a_ = sys.argv[sys.argv.index('--') + 1:]; SHOT, OUT, F0, F1 = a_[0], a_[1], int(a_[2]), int(a_[3]); STEP = int(a_[4]) if len(a_) > 4 else 1
start(); bpy.context.scene.eevee.shadow_pool_size = '1024'; rnd = random.Random(17); TAU = math.tau; T_ = 3.0      # a loop is 3 seconds, 36 pictures
M = lambda n, a, b=None, s=6, bump=.4, r=.9: mat(n, a, r, col2=b, scale=s, bump=bump, bscale=16)
PAL = dict(navy='#24386c', blue='#4c6ca8', wine='#6d1a2c', brown='#5c4030', tan='#a08058', cream='#e0d4bc', grey='#6c6c78', green='#4a5a3c', rust='#a04c2c', plum='#5c3860', black='#1c1a24', red='#c8303a')
C_ = {k: mat('c_' + k, v, .9) for k, v in PAL.items()}; SK = [mat('sk%d' % i, c, .7) for i, c in enumerate(('#d8a080', '#c88c68', '#e4b494'))]; HR = mat('hr', '#3a241a', .8); WOOD = mat('wd', '#3a2418', .8); STEEL = mat('steel', '#aab4c4', .3, .6); FIRE = glow_mat('fire', '#ffb040', 5)
def folk(n, props=(None,), sc=1.0, seed=0, **k):      # n kinds of people
    r = random.Random(seed); out = []; ks = list(PAL)
    for i in range(n):
        sk = k.get('skirts', True) and i % 3 == 1; p = props[i % len(props)]
        out.append(Mini(sc * r.uniform(.93, 1.05), coat=C_[r.choice(ks[:-1])], legs=C_[r.choice(('cream', 'grey', 'brown', 'tan'))], skin=SK[i % 3], hat=('bonnet' if sk else r.choice(k.get('hats', ('tricorn', 'tricorn', 'brim', None)))), hatm=C_['cream'] if sk else C_[k.get('hatcol', 'black')], skirt=sk, prop=p, pm=WOOD, pm2=FIRE if p == 'torch' else STEEL, hair=HR))
    return out
beat = lambda t, n, ph=0: TAU * (n * t / T_ + ph)      # n whole swings in every loop

if SHOT in ('garden', 'salon'):
    LOW = SHOT == 'salon'; sd = (-.36, 1, .31) if LOW else (-.92, -.18, .34); air = Air('#d8b8a0' if LOW else '#c0b0b8', '#ffd890', sd, 330 if LOW else 620, 4, 1.0, .85)
    sky(air, '#4c84c0', '#a8b8c8', '#b08c90', '#fff0cc', cover=.42 if LOW else .56, scale=.5 if LOW else .8, disc=(.03, .045, '#ffffff') if LOW else None, height=.14); L = sun([-x for x in sd], 8 if LOW else 8, '#ffc074', .012); sun((.3, .9, -.5), .5, '#7f8fc8', .9)
    lawn = M('lawn', '#46682e', '#6a8a3a', 1.2); hedge = M('hedge', '#1f3f24', '#33582c', 5, .8); gravel = M('gravel', '#c0a078', '#dcc49a', 2); stone = M('stone', '#cbb090', '#e8d2ae', .8); roof = M('slate', '#4c5878', '#64708e', 3); dark = mat('dk', '#3a4460', .25); lit = glow_mat('lit', '#ffcf70', 1.6); gold = mat('gold', '#d8a040', .35, .6); pool = mat('pool', '#6aa0c0', .06)
    def gardens(P, y0, y1, half=60):
        P.quad(lawn, (-half * 3, y0 - 30, -.05), (half * 3, y0 - 30, -.05), (half * 3, y1 + 80, -.05), (-half * 3, y1 + 80, -.05)); P.quad(gravel, (-6, y0 - 30, 0), (6, y0 - 30, 0), (6, y1, 0), (-6, y1, 0)); P.quad(gravel, (-half, y1 - 13, .01), (half, y1 - 13, .01), (half, y1, .01), (-half, y1, .01))
    def cones(y0, y1, step, xs):
        vs, fs = [], []
        for y in np.arange(y0, y1, step):
            for x in xs:
                k = len(vs); n = 9; vs += [V((x + 1.15 * math.cos(q), y + 1.15 * math.sin(q), .35)) for q in np.linspace(0, TAU, n, False)] + [V((x, y, 4.3))]; fs += [(k + i, k + (i + 1) % n, k + n) for i in range(n)]
        mesh('cone', vs, fs, hedge, False)
    def palace(P, y, half, h, step=4.2):
        def wing(x0, x1, yy, h):
            P.box(stone, ((x0 + x1) / 2, yy + 8, h / 2), (x1 - x0, 16, h)); P.box(stone, ((x0 + x1) / 2, yy - .1, h + .2), (x1 - x0 + .8, 1.2, .7)); P.box(stone, ((x0 + x1) / 2, yy - .1, h * .46), (x1 - x0 + .3, .7, .4)); n = max(1, round((x1 - x0) / step))
            for i in range(n):
                x = x0 + (x1 - x0) * (i + .5) / n
                for z, k in ((h * .22, h * .30), (h * .70, h * .34)): on = rnd.random() < .22; P.box(stone, (x, yy - .12, z), (2.3, .5, k + .5)); P.box(lit if on else dark, (x, yy - .3, z), (1.7, .4, k))
                P.box(stone, (x + (x1 - x0) / n / 2, yy - .3, h / 2), (.5, .7, h))
            P.quad(roof, (x0, yy - .3, h + .5), (x1, yy - .3, h + .5), (x1 - 2, yy + 5, h + 5.5), (x0 + 2, yy + 5, h + 5.5)); P.quad(roof, (x0, yy - .3, h + .5), (x0 + 2, yy + 5, h + 5.5), (x0 + 2, yy + 12, h + 5.5), (x0, yy + 16, h + .5)); P.quad(roof, (x1, yy - .3, h + .5), (x1, yy + 16, h + .5), (x1 - 2, yy + 12, h + 5.5), (x1 - 2, yy + 5, h + 5.5)); P.quad(roof, (x0 + 2, yy + 5, h + 5.5), (x1 - 2, yy + 5, h + 5.5), (x1 - 2, yy + 12, h + 5.5), (x0 + 2, yy + 12, h + 5.5))
            for i in range(0, n, 2): x = x0 + (x1 - x0) * (i + .5) / n; P.box(stone, (x, yy + 1.4, h + 2.2), (1.6, 2, 2.2)); P.box(lit, (x, yy + .35, h + 2.2), (.9, .2, 1.3)); P.box(stone, (x + 1.5, yy + 8, h + 7), (1.2, 1.2, 3.2))
        wing(-half, -11, y, h); wing(11, half, y, h); wing(-half - 1, -half + 11, y - 9, h * 1.05); wing(half - 11, half + 1, y - 9, h * 1.05); wing(-11, 11, y - 3, h * 1.28)
        for x in (-7.5, -4.5, -1.5, 1.5, 4.5, 7.5): P.box(stone, (x, y - 4.6, h * .60), (.8, .8, h * 1.2))
        P.box(stone, (0, y - 4.4, h * 1.24), (18, 1.6, .9)); P.quad(stone, (-9.3, y - 5.3, h * 1.29), (9.3, y - 5.3, h * 1.29), (0, y - 5.3, h * 1.29 + 4.4)); P.quad(roof, (-9.3, y - 5.3, h * 1.29), (0, y - 5.3, h * 1.29 + 4.4), (0, y + 4, h * 1.29 + 4.4), (-9.3, y + 4, h * 1.29)); P.quad(roof, (9.3, y - 5.3, h * 1.29), (9.3, y + 4, h * 1.29), (0, y + 4, h * 1.29 + 4.4), (0, y - 5.3, h * 1.29 + 4.4)); P.box(gold, (0, y - 5.5, h * 1.29 + 1.5), (1.8, .3, 1.8))
    P = Pile()

if SHOT == 'garden':      # over the clipped gardens toward the palace, at the end of a golden day, while more and more people come up the walk
    gardens(P, 0, 92); palace(P, 92, 52, 13)
    for s in (-1, 1):
        for i in range(4):      # low hedges in squares, a gravel cross in each
            y = 14 + i * 17
            for x0, x1, w in ((9.5, 24, 0), (28, 44, 0)):
                P.quad(gravel, *(((s * x0, y, .01), (s * x1, y, .01), (s * x1, y + 13.5, .01), (s * x0, y + 13.5, .01))[::s])); xm = s * (x0 + x1) / 2; W_ = x1 - x0
                for q in (-1, 1): P.box(hedge, (xm, y + 6.75 + q * 6.2, .5), (W_, .8, 1.0)); P.box(hedge, (xm + q * (W_ / 2 - .4), y + 6.75, .5), (.8, 13, 1.0)); [P.box(lawn, (xm + q * W_ * .235, y + 6.75 + u * 3, .22), (W_ * .36, 4.4, .4)) for u in (-1, 1)]
                P.box(hedge, (xm, y + 6.75, .8), (2.2, 2.2, 1.6), .78)
    P.build(); cones(8, 78, 8.5, (-7.6, 7.6)); cones(14, 78, 17, (-26, 26)); lumps(M('tree', '#2a4a26', '#4c6c30', .5), [(s * (56 + rnd.uniform(0, 26)), y + rnd.uniform(-3, 3), rnd.uniform(5, 9), rnd.uniform(5, 8)) for s in (-1, 1) for y in np.arange(-6, 90, 6) for _ in 'ab'])
    loft('basin', [(0, 40, 0, 5.2, 5.2), (0, 40, .8, 5.4, 5.4), (0, 40, .85, 4.8, 4.8)], stone, seg=28, n=1); loft('pool', [(0, 40, .3, 4.8, 4.8), (0, 40, .72, 4.8, 4.8)], pool, seg=28, n=1); loft('stem', [(0, 40, .5, .7, .7), (0, 40, 2.2, .4, .4), (0, 40, 2.5, 1.6, 1.6), (0, 40, 2.8, 1.8, 1.8), (0, 40, 2.7, .3, .3)], stone, seg=14, n=2)
    jet = Bits(mat('jet', '#f4f8ff', emit=.7)); J = np.random.default_rng(3).random((150, 3)); K_ = folk(8, (None, None, 'torch', None), 1.25, 4); CR = []
    for i in range(150): sx = rnd.choice((-1, 1)); CR.append((K_[i % 8].one(), rnd.uniform(-4.8, 4.8) if i % 4 else sx * rnd.uniform(9, 40), rnd.uniform(6, 80) if i % 4 else 80 + rnd.uniform(1, 6), rnd.uniform(.9, 1.5), rnd.randrange(4)))
    fog_all(air); cam = camera((0, 0, 9), (0, 60, 5), 28)
    def update(f):
        t = f / 12; tick(t * .5); u = ease(f / 46); cam_set(cam, V((-17 + 14 * u, -20 + 17 * u, 27 - 13.5 * u)), V((-1 + u, 70, 1 + 5.5 * u)), 27)
        for p, x, y, sp, ph in CR:
            yy = y + sp * t; x_ = x + (math.copysign(max(0, 6.3 - abs(yy - 40)), x or 1) if abs(x) < 6 else 0); pose(p, x_, min(yy, 87), 0, math.pi / 2, t * 6 * sp + ph if yy < 87 else 1)
        k = (J[:, 0] + t * .9) % 1; a = J[:, 1] * TAU; r = .3 + 2.6 * J[:, 2] * k; jet.set(np.stack([r * np.cos(a), 40 + r * np.sin(a), 2.8 + 6.4 * k * (1 - k) * 2.2], 1), .10 + .12 * J[:, 2])

elif SHOT == 'salon':     # inside, low sun through tall windows; people with torches gather in the garden, and a pane cracks
    gardens(P, 14, 100); palace(P, 104, 46, 12); P.build(); cones(20, 86, 9, (-8, 8, -22, 22)); R = Pile(); EYE = V((.2, -1.5, 1.75)); WX = (-4.3, 0, 4.3); hw, zb, zs, TOP, YW = 1.22, .55, 4.1, 7.2, 10
    wall = M('wall', '#a8988c', '#b8a898', 1); trim = mat('trim', '#e8dccc', .6); drape = M('drape', '#8c1c34', '#b43048', 2, .2); wood = mat('table', '#6a3420', .35); shine = mat('gild', '#e0a848', .3, .7)
    floor = bpy.data.materials.new('floor'); floor.use_nodes = True; t = floor.node_tree; p = t.nodes['Principled BSDF']; co = t.nodes.new('ShaderNodeTexCoord'); x, y, z = sep(t, co.outputs['Object']); k = new(t, 'ShaderNodeTexChecker'); put(t, comb(t, x + y, x - y, .3), k.inputs['Vector']); k.inputs['Scale'].default_value = .62; put(t, mix(t, '#6a3c34', '#c8a07c', S(t, k.outputs[1])), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .24; mesh('floor', [(-14, -8, 0), (14, -8, 0), (14, YW + .3, 0), (-14, YW + .3, 0)], [(0, 1, 2, 3)], floor, False)
    vs, fs = [], []
    def q4(*p): k = len(vs); vs.extend(p); fs.append((k, k + 1, k + 2, k + 3))
    edges = [-14] + [e for x in WX for e in (x - hw, x + hw)] + [14]
    for a, b in zip(edges[::2], edges[1::2]): q4((a, YW, 0), (b, YW, 0), (b, YW, TOP), (a, YW, TOP))
    for x in WX:
        q4((x - hw, YW, 0), (x + hw, YW, 0), (x + hw, YW, zb), (x - hw, YW, zb)); arc = [(x + hw * math.cos(q), zs + hw * math.sin(q)) for q in np.linspace(math.pi, 0, 15)]
        for (a, za), (b, zc) in zip(arc, arc[1:]): q4((a, YW, za), (b, YW, zc), (b, YW, TOP), (a, YW, TOP))
        tube('arch', [(x - hw, YW - .1, zb)] + [(a, YW - .1, z) for a, z in arc] + [(x + hw, YW - .1, zb)], .10, shine, None, 6, 1); R.box(trim, (x, YW - .15, zb), (2 * hw + .5, .5, .16))
        R.box(trim, (x, YW + .1, (zb + zs + hw) / 2), (.10, .12, zs + hw - zb)); [R.box(trim, (x, YW + .1, z), (2 * hw, .12, .09)) for z in (1.75, 2.95, zs)]; [R.box(trim, (x + q * hw * .5, YW + .1, (zb + zs + 1) / 2), (.06, .1, zs + 1 - zb)) for q in (-1, 1)]
    mesh('wall', vs, fs, wall, False).modifiers.new('s', 'SOLIDIFY').thickness = -.4
    for a, b in ((-3.0, -1.3), (1.3, 3.0), (5.6, 7.6), (-7.6, -5.6)):      # gilded panels, a mirror candle on each
        m = (a + b) / 2; w = b - a - .34
        for z0, z1 in ((.4, 1.2), (1.45, 5.3)): [R.box(shine, (m, YW - .05, z), (w, .1, .07)) for z in (z0, z1)]; [R.box(shine, (m + q * w / 2, YW - .05, (z0 + z1) / 2), (.07, .1, z1 - z0)) for q in (-1, 1)]
        for q in (-.24, .24): tube('arm', [(m, YW - .1, 2.9), (m + q * .7, YW - .4, 2.8), (m + q, YW - .4, 3.05)], .03, shine, None, 5, 2); R.box(trim, (m + q, YW - .4, 3.18), (.07, .07, .26)); R.box(FIRE, (m + q, YW - .4, 3.40), (.08, .08, .16), top=.2)
        point((m, YW - .7, 3.4), 14, '#ffb060', .2)
    R.box(shine, (0, YW - .1, 5.95), (28, .35, .22)); R.box(trim, (0, YW - .2, 6.9), (28, .6, .5)); R.box(trim, (0, YW - .05, .16), (28, .16, .32)); R.box(wall, (0, 2, TOP + .1), (28, 18, .2)); R.box(wall, (-9, 2, 3.6), (.3, 17, 7.4)); R.box(wall, (9, 2, 3.6), (.3, 17, 7.4))
    for x in WX:      # drapes, tied back on both sides of each window
        for q in (-1, 1): cloth('dr', lambda u, v: (x + q * (hw + .42 - (.95 * (abs(v - .62) ** 1.2 * 1.6) + .15) * (1 - u) ** 1.0 * (1 if v < .62 else .55)), YW - .42 + .09 * math.sin(u * 22) - .04 * math.cos(u * 9), 5.75 - 5.6 * v), 26, 18, drape, None); R.box(shine, (x + q * (hw + .30), YW - .55, 5.75 - 5.6 * .62), (.42, .2, .12))
        cloth('pel', lambda u, v: (x + (u - .5) * (2 * hw + 1.3), YW - .55 + .05 * math.sin(u * 40), 5.85 - v * (.45 + .30 * abs(math.sin(u * TAU * 1.5)))), 40, 5, drape, None)
    for i in range(1): cloth('near', lambda u, v: (-3.62 + (.95 - .75 * ease(1 - abs(v - .66) / .66)) * u, 2.6 + .10 * math.sin(u * 21), 5.4 - 5.4 * v), 30, 20, drape, None)
    c0 = V((-1.55, 6.6, 4.55)); tube('rod', [c0 + V((0, 0, .3)), c0 + V((0, 0, 3))], .03, shine, None, 5, 1); loft('hub', [(*(c0 + V((0, 0, z))), r, r) for z, r in ((-.45, .02), (-.3, .13), (0, .08), (.2, .16), (.5, .04))], shine, seg=10, n=2)      # chandelier
    for i in range(10): q = i / 10 * TAU; d = V((math.cos(q), math.sin(q), 0)); tube('arm', [c0 + V((0, 0, -.1)), c0 + d * .45 + V((0, 0, -.28)), c0 + d * .85 + V((0, 0, .02))], .028, shine, None, 5, 3); e = c0 + d * .85; R.box(trim, e + V((0, 0, .16)), (.07, .07, .26)); R.box(FIRE, e + V((0, 0, .38)), (.09, .09, .18), top=.2)
    cl = point(c0, 60, '#ffb868', .6); ty = 3.9; R.box(wood, (-1.75, ty, .98), (2.3, 1.0, .09)); [R.box(wood, (-1.75 + a * 1.05, ty + b * .4, .48), (.1, .1, .94), top=1) for a in (-1, 1) for b in (-1, 1)]; R.box(shine, (-1.75, ty - .5, .93), (2.3, .04, .05))      # what trade has brought: a globe, a tea chest, a blue and white jar
    sea_ = bpy.data.materials.new('globe'); sea_.use_nodes = True; t = sea_.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .4; co = t.nodes.new('ShaderNodeTexCoord'); put(t, mix(t, '#3a74a8', '#c8b060', noi(t, S(t, co.outputs['Object']), 2.6, 3).smooth(.50, .54)), p.inputs['Base Color']); g0 = group((-2.25, ty, 1.50)); loft('globe', [(0, 0, .34 * math.sin(q), .34 * math.cos(q) + .001, .34 * math.cos(q) + .001) for q in np.linspace(-1.55, 1.55, 11)], sea_, seg=20, n=2, parent=g0); tube('ring', [(-2.25 + .39 * math.cos(q), ty - .02, 1.50 + .39 * math.sin(q)) for q in np.linspace(.9, 5.4, 16)], .025, shine, None, 6, 1); loft('foot', [(-2.25, ty, 1.03, .24, .24), (-2.25, ty, 1.07, .20, .20), (-2.25, ty, 1.13, .04, .04)], shine, seg=12, n=1)
    R.box(mat('chest', '#8a4c28', .7), (-1.52, ty, 1.24), (.50, .4, .42)); R.box(mat('lid', '#b87840', .7), (-1.52, ty, 1.47), (.54, .44, .06)); R.box(trim, (-1.52, ty - .21, 1.24), (.2, .02, .16)); jar = bpy.data.materials.new('jar'); jar.use_nodes = True; t = jar.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .2; co = t.nodes.new('ShaderNodeTexCoord'); z = sep(t, co.outputs['Object'])[2]; put(t, mix(t, '#eef0fc', '#3058b0', ((z * 42).m('SINE') * (noi(t, S(t, co.outputs['Object']), 14, 2) + .3)).smooth(.45, .5)), p.inputs['Base Color']); loft('jar', [(-.92, ty, 1.03, .09, .09), (-.92, ty, 1.14, .15, .15), (-.92, ty, 1.32, .19, .19), (-.92, ty, 1.48, .09, .09), (-.92, ty, 1.55, .10, .10)], jar, seg=16, n=3)
    ray = bpy.data.materials.new('ray'); ray['nofog'] = 1; ray.use_nodes = True; ray.surface_render_method = 'BLENDED'; t = ray.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin('#ffd898'), 1); e.inputs[1].default_value = .9; tr = t.nodes.new('ShaderNodeBsdfTransparent'); mx = t.nodes.new('ShaderNodeMixShader'); at = new(t, 'ShaderNodeAttribute', attribute_name='fade'); put(t, S(t, at.outputs['Fac']) * .13, mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(e.outputs[0], mx.inputs[2]); o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(mx.outputs[0], o.inputs[0]); D = V([-x for x in sd])      # light you can see in the air
    for x in WX:
        for q in (-.8, -.3, .3, .8):
            a = V((x + q * hw, YW - .1, zb + .1)); b = V((x + q * hw, YW - .1, zs + hw * math.sqrt(1 - q * q) - .1)); o = mesh('ray', [a, b, b + D * 9, a + D * 9 * .2], [(0, 1, 2, 3)], ray, False); at = o.data.attributes.new('fade', 'FLOAT', 'POINT'); at.data.foreach_set('value', [1, 1, 0, .8]); o.visible_shadow = False
    area('fill', (0, -3, 5), (0, 8, 1), 6, 170, '#c0a8c8'); R.build(); K_ = folk(7, ('torch', None, 'torch'), 1.2, 8); CR = [(K_[i % 7].one(), rnd.uniform(-19, 19), rnd.uniform(22, 60), rnd.randrange(4), rnd.randint(1, 3)) for i in range(120)]
    cm = glow_mat('crackg', '#ffffff', 2.2); hit = V((.30, YW - .02, 2.75)); CK = []; r = random.Random(31)
    for i in range(17):
        a = i / 11 * TAU + r.uniform(-.2, .2); p = hit.copy() if i < 11 else r.choice(CK[8:])[2].copy(); d = 0 if i < 11 else 3; a0 = a
        for j in range(9 if i < 11 else 3):
            a = a0 + (-1) ** j * r.uniform(.15, .75); n_ = p + V((math.cos(a), 0, math.sin(a))) * r.uniform(.18, .42)
            if abs(n_.x) > hw - .05 or not zb + .05 < n_.z < zs + math.sqrt(max(0, hw ** 2 - n_.x ** 2)) - .05: break
            d += 1; CK.append((tube('ck', [p, n_], .021 - .001 * j, cm, None, 4, 1), d + r.uniform(0, .8), n_)); p = n_
    fog_all(air); cam = camera((0, 0, 2), (0, 9, 2), 28)
    def update(f):
        t = f / 12; tick(0); u = ease(f / 40); level(cam, EYE + V((-1.5, -1.3, .35)) * (1 - u), 28, 162 + 10 * (1 - u)); k = max(0, f - 14); reach = 0 if f < 14 else 1.6 + 9 * ease(max(0, f - 20) / 24) if f >= 20 else 1.6
        for o, d, _ in CK: o.hide_render = d > reach
        cl.data.energy = 60 * (1 + .08 * math.sin(beat(t, 7)) + .05 * math.sin(beat(t, 11)))
        for p, x, y, ph, n in CR: pose(p, x, y, 0, -math.pi / 2 + x * .02, ph + (int(t * 4) % 2) * 2, .10 * max(0, math.sin(beat(t, n * 2, ph / 4))))

elif SHOT == 'america':   # a cold dawn: a line of soldiers comes over the ridge, the striped flag over their camp
    sd = (.20, 1, .085); air = Air('#6c86a0', '#ffd8a0', sd, 230, 9, 1.0, .95); sky(air, '#20406c', '#6c8cac', '#4a5c80', '#ffd0a8', cover=.52, scale=.5, height=.12, disc=(.028, .04, '#fffbe8')); L = sun([-x for x in sd], 5.5, '#ffc890', .02); sun((-.3, .9, -.7), .8, '#8aa4d8', .9)
    def gz(x, y): return 3.1 * math.exp(-((y - 27 - 3 * math.sin(x * .05)) / 8) ** 2) * (.85 + .15 * math.sin(x * .09 + 1)) + .22 * mnoise.fractal(V((x * .15, y * .15, 0)), 1, 2, 4) + 9 * ease((y - 60) / 90) * (.5 + .5 * math.sin(x * .03 + 2))
    grass = M('grass', '#3c4c2c', '#7a7c40', 1.4, .8); nx, ny = 130, 130; mesh('land', [(-70 + 140 * i / nx, 1 + 150 * (j / ny) ** 1.8, gz(-70 + 140 * i / nx, 1 + 150 * (j / ny) ** 1.8)) for i in range(nx + 1) for j in range(ny + 1)], [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], grass)
    bark = mat('bark', '#3a2820', .9); LV = [M('l1', '#8c2c1c', '#c0502c', 3), M('l2', '#b8601c', '#e89838', 3)]; PT = ([], [])
    for i, (x, y, h) in enumerate(((-13, 25, 8), (-9.5, 30, 6.5), (-17, 34, 9), (11.8, 17, 8.5), (15, 24, 8), (20, 30, 9), (-24, 30, 9), (27, 38, 10), (-31, 40, 10), (9.5, 40, 6))):
        z = gz(x, y); tube('tr', [(x, y, z - .3), (x + .2, y, z + h * .4), (x - .1, y, z + h * .8)], .26, bark, None, 7, 2, .10); [tube('br', [(x + .1, y, z + h * q), (x + math.cos(a) * 1.8, y + math.sin(a) * 1.8, z + h * (q + .22))], .09, bark, None, 5, 1, .03) for q, a in ((.4, i), (.5, i + 2.3), (.55, i + 4.4))]; PT[i % 2].extend([(x + rnd.gauss(0, 1.2), y + rnd.gauss(0, 1.2), z + h * rnd.uniform(.55, 1.08), rnd.uniform(.6, 1.15)) for _ in range(13)])
    [lumps(m, p, i * 9) for i, (m, p) in enumerate(zip(LV, PT))]; P = Pile(); canvas = mat('canvas', '#c8bca4', .9)
    for x, y in ((6.2, 21), (9.4, 23.5), (-5.5, 19.5)): z = gz(x, y) - .1; a, b = 1.7, 2.6; P.quad(canvas, (x - a, y, z), (x, y, z + 2.2), (x, y + b, z + 2.2), (x - a, y + b, z)); P.quad(canvas, (x + a, y, z), (x + a, y + b, z), (x, y + b, z + 2.2), (x, y, z + 2.2)); P.quad(canvas, (x - a, y + .02, z), (x + a, y + .02, z), (x, y + .02, z + 2.2)); P.quad(C_['black'], (x - .45, y - .02, z), (x + .45, y - .02, z), (x, y - .02, z + 1.7))
    for i in range(15):      # a split-rail fence along the foot of the slope
        x = -21 + i * 2.8; y = 14.5 + .8 * math.sin(i); x1 = x + 2.8; y1 = 14.5 + .8 * math.sin(i + 1)
        if 5 < i < 9: continue
        z = gz(x, y); P.box(bark, (x, y, z + .6), (.16, .16, 1.5)); [tube('rail', [(x, y, z + q), (x1, y1, gz(x1, y1) + q + .05)], .06, bark, None, 5, 1) for q in (.5, .95)]
    P.build(); fx, fy = 1.7, 17.5; fz = gz(fx, fy); [tube('log', [(fx + .6 * math.cos(q), fy + .6 * math.sin(q), fz + .05), (fx - .1 * math.cos(q), fy - .1 * math.sin(q), fz + .55)], .09, bark, None, 5, 1) for q in (0, 1.3, 2.5, 3.8, 5)]; fire = [tube('fl', [(fx + q, fy, fz + .1), (fx + q * .7, fy, fz + .7), (fx, fy, fz + 1.2)], .2, FIRE, None, 6, 2, .02) for q in (-.2, .05, .25)]; fl = point((fx, fy - .5, fz + 1), 0, '#ff9040', .3)
    sm = Smoke(mat('smk', '#c8c4cc', 1, emit=.10), 18, 6, T_, 3); B = Mini(1.12, coat=C_['navy'], legs=C_['cream'], skin=SK[0], hat='tricorn', hatm=C_['black'], prop='musket', pm=WOOD, pm2=STEEL, belt=C_['cream'], hair=HR); B2 = Mini(1.08, coat=C_['brown'], legs=C_['tan'], skin=SK[1], hat='brim', hatm=C_['black'], prop='musket', pm=WOOD, pm2=STEEL, hair=HR); LN = [((B if i % 4 else B2).one(), i) for i in range(26)]; CP = [(m.one(), x, y, a) for m, x, y, a in ((B, 3.1, 17.2, 2.9), (B2, .3, 18.3, -.4), (B, 6.6, 19.2, 3.4), (B2, -3.7, 18.8, 0))]
    px, py = 4.3, 12.6; pz = gz(px, py); tube('pole', [(px, py, pz - .2), (px, py, 7.9)], .07, bark, None, 7, 1, .05); loft('knob', [(px, py, 7.85, .02, .02), (px, py, 7.97, .11, .11), (px, py, 8.1, .02, .02)], mat('kn', '#e0a840', .3, .6), seg=8, n=1); red, wht, blu = mat('fr', '#c02c38', .8), mat('fw', '#f0e6d4', .8), mat('fb', '#22366c', .8); FL = Flag(4.4, 2.6, [red if i % 2 == 0 else wht for i in range(13)], canton=blu, star=wht); area('fk', (1, 5, 5), (px + 2, py, 6.6), 3, 260, '#a8bce8'); fog_all(air); cam = camera((0, 0, 2), (0, 30, 4), 30)
    def update(f):
        t = f / 12; tick(t); u = f / 44; cam_set(cam, V((-2.0 + 2.6 * u, -1.2 + .8 * u, 1.45 + .5 * u)), V((1.6 + .5 * u, 30, 6.2)), 29); FL.frame((px + .05, py, 7.75), t, TAU * 1.0, .12)
        for p, i in LN: x = -23 + i * 1.75 + 1.25 * t + (i % 3) * .12; y = 26.5 + 3 * math.sin(x * .05); pose(p, x, y, gz(x, y) - .03, 0, t * 6 + i % 2 * 2)
        for p, x, y, a in CP: pose(p, x, y, gz(x, y) - .02, a, 1)
        sm.frame(t, (fx, fy, fz + 1.4), lambda k: (k * 2.8 + .3 * math.sin(k * 7), 0, 5 * k), .14, .62); fl.data.energy = 300 * (1 + .2 * math.sin(t * 17) + .1 * math.sin(t * 29))
        for i, o in enumerate(fire): o.scale = (1, 1, 1 + .0 * i); o.location = (.05 * math.sin(t * 19 + i * 2), 0, .06 * math.sin(t * 23 + i))

elif SHOT == 'revolt':    # Paris at red dusk: a square full of people, pikes and torches, the guillotine standing dark against the sky
    sd = (-.16, 1, .03); air = Air('#5c2440', '#ff9a50', sd, 330, 4, 1.0, .95); sky(air, '#241038', '#8c2c48', '#3a1838', '#ff8a58', cover=.58, scale=.45, height=.11, lit_k=4); sun([-x for x in sd], 3.2, '#ff8a4c', .04).data.specular_factor = .4; sun((.3, .8, -.8), .55, '#7a60b8', .9); G = cobble('cob', '#5a3440', '#7c4c50', '#24121e', 2.2, .5); mesh('sq', [(-70, -6, 0), (70, -6, 0), (70, 90, 0), (-70, 90, 0)], [(0, 1, 2, 3)], G, False)
    wall = [M('w%d' % i, a, b, .8) for i, (a, b) in enumerate((('#5c3444', '#7c4a50'), ('#4c2c40', '#6a4048'), ('#6c4048', '#8a5854')))]; roof = M('rf', '#241a34', '#38284a', 3); frame = mat('frm', '#8a6060', .8); dark = mat('dkw', '#1a0e1e', .3); lit = glow_mat('litw', '#ffc060', 2.2); P = Pile()
    x = -46       # the row of houses across the far side, their fronts toward us
    while x < 48:
        if -17 < x < 3: x = 3.4; continue
        w = rnd.uniform(7, 10); h = rnd.uniform(11, 16.5); y = 47 + rnd.uniform(0, 1.5) + abs(x) * -.12; m = wall[rnd.randrange(3)]; P.box(m, (x + w / 2, y + 4, h / 2), (w - .1, 8, h)); P.quad(roof, (x - .2, y - .3, h), (x + w + .2, y - .3, h), (x + w - 1, y + 2.4, h + 3.4), (x + 1, y + 2.4, h + 3.4)); P.quad(roof, (x + 1, y + 2.4, h + 3.4), (x + w - 1, y + 2.4, h + 3.4), (x + w - 1, y + 8, h + 3.4), (x + 1, y + 8, h + 3.4)); P.quad(roof, (x - .2, y - .3, h), (x + 1, y + 2.4, h + 3.4), (x + 1, y + 8, h + 3.4), (x - .2, y + 8, h)); P.quad(roof, (x + w + .2, y - .3, h), (x + w + .2, y + 8, h), (x + w - 1, y + 8, h + 3.4), (x + w - 1, y + 2.4, h + 3.4)); n = round(w / 2.4); P.box(frame, (x + w / 2, y - .1, h - .1), (w, .4, .3))
        for i in range(n):
            for j in range(5): xx, zz = x + w * (i + .5) / n, h * (j + .5) / 5; P.box(frame, (xx, y - .02, zz), (1.35, .14, h / 5 * .68)); P.box(lit if rnd.random() < .45 else dark, (xx, y - .08, zz), (1.0, .14, h / 5 * .56))
        for q in (.2, .8): P.box(m, (x + w * q, y + 4, h + 4.2), (1.0, 1.4, 2.6)); [P.box(dark, (x + w * q - .25 + .5 * u, y + 4, h + 5.8), (.24, .24, .6)) for u in (0, 1)]
        for q in ((x + w * .5),): P.box(m, (q, y + .7, h + 1.3), (1.4, 1.4, 1.7)); P.box(lit if rnd.random() < .6 else dark, (q, y - .05, h + 1.3), (.8, .1, 1.1))
        x += w
    for q in range(5): w = 4.6; xx = -16 + q * 4.6; h = (6, 8, 5.5, 7, 6)[q]; P.box(wall[1], (xx, 84, h / 2), (w, 6, h)); P.quad(roof, (xx - 2.4, 80.7, h), (xx + 2.4, 80.7, h), (xx + 1.6, 84, h + 2.4), (xx - 1.6, 84, h + 2.4)); P.box(lit, (xx - 1, 80.9, h * .6), (.8, .1, 1.2))      # low far houses, so the sky stands open behind the scaffold
    bk = mat('gl', '#140a18', .9); bk['nofog'] = 1; gx, gy, K = -4.7, 25, 1.25; pz = 2.5 * K; P.box(bk, (gx, gy, pz - .15), (7 * K, 4 * K, .3)); [P.box(bk, (gx + a * 3.2 * K, gy + b * 1.8 * K, pz / 2), (.3, .3, pz)) for a in (-1, -.33, .33, 1) for b in (-1, 1)]; [P.box(bk, (gx + a * 3.4 * K, gy - 1.9 * K, pz + .5 * K), (.12, .12, 1.0 * K)) for a in (-1, -.6, .6, 1)]; [P.box(bk, (gx + a * 2.75 * K, gy - 1.9 * K, pz + .95 * K), (1.4 * K, .1, .1)) for a in (-1, 1)]; [P.box(bk, (gx + (4.0 + .45 * i) * K, gy, pz * (1 - (i + 1) / 7)), (.5 * K, 1.8 * K, .14)) for i in range(6)]
    [P.box(bk, (gx + a * .52 * K, gy, pz + 2.5 * K), (.24 * K, .3 * K, 5.0 * K)) for a in (-1, 1)]; P.box(bk, (gx, gy, pz + 5.0 * K), (1.75 * K, .36 * K, .34 * K)); [P.box(bk, (gx + a * .95 * K, gy, pz + .7 * K), (.14 * K, .14 * K, 1.8 * K), 0) for a in (-1, 1)]; P.quad(STEEL, (gx - .41 * K, gy - .05, pz + 4.55 * K), (gx + .41 * K, gy - .05, pz + 4.55 * K), (gx + .41 * K, gy - .05, pz + 3.65 * K), (gx - .41 * K, gy - .05, pz + 4.1 * K)); P.box(bk, (gx, gy, pz + 4.6 * K), (.86 * K, .2 * K, .22 * K)); P.build()
    kw = dict(hats=('liberty', 'liberty', 'tricorn', 'brim', None)); K1 = folk(12, ('pike', None, 'torch', 'pike', None, 'fist'), 1.05, 21, hatcol='red', **kw); CR = []; r = random.Random(5)
    for row in range(11):
        y = 8.2 + row * 1.45; n = int(9 + row * 2.0)
        for i in range(n):
            x = (i + .5 + r.uniform(-.28, .28)) / n * 2 - 1; x *= y * .72 + 1
            if gx - 5.2 < x < gx + 8.2 and y > 21.5: continue
            CR.append((K1[r.randrange(12)].one(), x, y + r.uniform(-.5, .5), r.uniform(-.3, .3), r.randint(3, 6), r.random()))
    tri = [mat('t%d' % i, c, .8) for i, c in enumerate(('#2c4a9a', '#f0e8dc', '#c8303a'))]; [m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].__setattr__('default_value', (*lin(c), 1)) or m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .35) for m, c in zip(tri, ('#2c4a9a', '#f0e8dc', '#c8303a'))]
    FS = [(Flag(2.6, 1.7, tri, True), x, y, h, ph) for x, y, h, ph in ((1.9, 12.5, 6.0, 0), (-7.8, 15.5, 6.3, 2), (8.8, 19, 7.4, 1))]; [tube('pole', [(x, y, 1), (x, y, h + .1)], .05, WOOD, None, 6, 1) for _, x, y, h, _ in FS]; LT = [point((x, y, 3.2), 0, '#ff9040', .4) for x, y in ((-5, 11), (4, 13), (-1, 18), (10, 17), (-12, 18), (-4, 22))]; sp = Bits(glow_mat('spk', '#ffc050', 4)); Z = np.random.default_rng(6).random((70, 5)); fog_all(air); cam = camera((0, 0, 3), (0, 30, 6), 28)
    def update(f):
        t = f / 12; tick(0); u = ease(f / 22); level(cam, V((-.4 - 1.1 * (1 - u), -1.0 + 1.2 * u, 2.0 + 1.2 * u)), 28, 178 + 4 * (1 - u))
        for p, x, y, a, n, ph in CR: pose(p, x, y, 0, math.pi / 2 + a, 1 if n % 2 else int(t * 4 + ph * 4), .16 * max(0, math.sin(beat(t, n, ph))) ** 2)
        for q, x, y, h, ph in FS: q.frame((x, y, h), t + ph, TAU * 4 / 3, .1 * ph)
        for i, l in enumerate(LT): l.data.energy = 330 * (1 + .18 * math.sin(beat(t, 13 + i, i * .3)) + .1 * math.sin(beat(t, 23, i * .7)))
        k = (Z[:, 3] + t / T_ * np.where(Z[:, 4] > .5, 1, 2)) % 1; sp.set(np.stack([(Z[:, 0] - .5) * 26 + 1.0 * np.sin(k * 9 + Z[:, 1] * 6), 9 + Z[:, 1] * 16, 2.4 + 8 * k], 1), (.035 + .035 * Z[:, 2]) * (1 - k))

elif SHOT == 'mill':      # from inside the engine house: the great engine turning by firelight, and through the open front the mill street at sunset
    sd = (.16, 1, .10); air = Air('#a8606c', '#ffdc90', sd, 520, 3, 1.0, .95); sky(air, '#4a3468', '#d87c60', '#6a4058', '#ffc080', cover=.40, scale=.5, height=.12, lit_k=4, disc=(.03, .04, '#fff6d0')); sun([-x for x in sd], 4.6, '#ffa860', .02); sun((-.2, .8, -.8), .5, '#8878c0', .9)
    BR = [bricks('br%d' % i, a, b, '#3a2028') for i, (a, b) in enumerate((('#8a3c30', '#a8543c'), ('#74342e', '#94483a')))]; roof = M('rf', '#3a2838', '#544050', 3); frame = mat('frm', '#b89a84', .8); dark = mat('dkw', '#22141f', .3); lit = glow_mat('litw', '#ffc458', 2.4); G = cobble('cob', '#64444c', '#8a6460', '#2c1a24', 2.4, .42); z0 = -1.3; mesh('st', [(-60, 5.4, z0), (60, 5.4, z0), (60, 140, z0), (-60, 140, z0)], [(0, 1, 2, 3)], G, False); P = Pile(); my = 66
    for s in (-1, 1):      # rows of workers' houses, all alike
        for i in range(9): house(P, s, s * 7.6, 9 + i * 6, 6, 6.6, BR[1], roof, frame, dark, lit, rnd, floors=2, cols=2, litp=.65, dormers=False, z0=z0)
    P.box(BR[0], (0, my + 8, z0 + 8), (44, 16, 16)); P.box(BR[0], (0, my - .6, z0 + 9.6), (10, 4, 19.2)); P.box(frame, (0, my - .3, z0 + 15.8), (45, 1.4, .5)); P.quad(roof, (-22.5, my - .6, z0 + 16), (22.5, my - .6, z0 + 16), (20, my + 8, z0 + 20.5), (-20, my + 8, z0 + 20.5)); P.quad(roof, (-6, my - 3, z0 + 19.2), (6, my - 3, z0 + 19.2), (0, my - 3, z0 + 23.6)); P.quad(roof, (-6, my - 3, z0 + 19.2), (0, my - 3, z0 + 23.6), (0, my + 6, z0 + 23.6), (-6, my + 6, z0 + 19.2)); P.quad(roof, (6, my - 3, z0 + 19.2), (6, my + 6, z0 + 19.2), (0, my + 6, z0 + 23.6), (0, my - 3, z0 + 23.6)); loft('clock', [(0, my - 2.7, z0 + 17.4, 1.3, 1.3), (0, my - 2.95, z0 + 17.4, 1.3, 1.3)], glow_mat('clk', '#fff0c8', 1.4), seg=18, n=1, side=(1, 0, 0)); [P.box(dark, (dx, my - 3.0, z0 + 17.4 + dz), (w, .1, h)) for dx, dz, w, h in ((0, .4, .2, .9), (.3, 0, .7, .2))]
    for j in range(4):
        for i in range(16):
            x = -20.6 + i * 2.75
            if abs(x) > 5.4: P.box(frame, (x, my - .05, z0 + 3 + j * 3.4), (1.7, .2, 2.4)); P.box(lit, (x, my - .12, z0 + 3 + j * 3.4), (1.35, .2, 2.05)); P.box(frame, (x, my - .2, z0 + 3 + j * 3.4), (.12, .2, 2.05))
        if j: [P.box(lit, (x, my - 2.65, z0 + 3.4 + j * 3.4), (1.4, .2, 2.0)) for x in (-3, 0, 3)]
    P.box(dark, (0, my - 2.7, z0 + 2.2), (4.4, .3, 4.4)); P.box(frame, (0, my - 2.72, z0 + 4.6), (5.2, .4, .4)); CH = [(-13.5, my + 3, 27, 1.5), (9.5, my + 5, 31, 1.7), (17.5, my + 1, 24, 1.3), (-27, 84, 24, 1.4), (33, 92, 29, 1.6), (-40, 100, 27, 1.5), (-9, 112, 30, 1.6), (24, 118, 33, 1.7)]
    for x, y, h, r in CH: loft('stack', [(x, y, z0, r, r), (x, y, h * .94, r * .66, r * .66), (x, y, h * .95, r * .86, r * .86), (x, y, h, r * .86, r * .86)], BR[1], seg=12, n=1)
    for x in np.arange(-75, 76, 7.5): h = rnd.uniform(5, 9); y = 88 + rnd.uniform(0, 14); P.box(BR[1], (x, y, h / 2), (7.4, 8, h)); P.quad(roof, (x - 3.9, y - 4.2, h), (x + 3.9, y - 4.2, h), (x + 3.9, y, h + 3), (x - 3.9, y, h + 3)); P.box(BR[1], (x + 2, y, h + 3), (1, 1, 2.5))
    # the engine house: a dark brick arch open to the street, a plank floor, a boiler with its fire
    IN = bricks('inb', '#5c2c28', '#743c30', '#2a1620'); fl_ = planks('fl', '#3a2418', '#5c3c28', .32, 0); P.box(IN, (-6.2, 5.0, 3), (4.0, .9, 9)); P.box(IN, (6.9, 5.0, 3), (3.4, .9, 9)); vs, fs = [], []; cx, hw = .5, 4.75
    arc = [(cx + hw * math.cos(q), 5.0 + 1.6 * math.sin(q)) for q in np.linspace(math.pi, 0, 19)]
    for (a, za), (b, zc) in zip(arc, arc[1:]): k = len(vs); vs += [(a, 4.55, za), (b, 4.55, zc), (b, 4.55, 9), (a, 4.55, 9)]; fs.append((k, k + 1, k + 2, k + 3)); P.quad(IN, (a, 4.55, za), (a, 5.45, za), (b, 5.45, zc), (b, 4.55, zc))
    mesh('arch', vs, fs, IN, False); mesh('floor', [(-9, -7, 0), (9, -7, 0), (9, 5.6, 0), (-9, 5.6, 0)], [(0, 1, 2, 3)], fl_, False); P.box(IN, (0, 5.5, z0 / 2), (18, .3, -z0)); iron = mat('iron', '#3a4660', .42, .5); lite = mat('iron2', '#7c8cac', .3, .6); brass = mat('brass', '#e0a040', .28, .7); beam_ = mat('bm', '#3a2820', .8)
    P.box(IN, (-4.2, 3.4, 1.0), (2.4, 1.7, 2.0)); loft('boiler', [(-4.2, 3.4, 1.9, 1.15, .8), (-4.2, 3.4, 2.5, 1.1, .78), (-4.2, 3.4, 3.0, .6, .45), (-4.2, 3.4, 3.15, .1, .1)], iron, seg=16, n=3); P.box(FIRE, (-3.75, 2.52, .85), (.8, .06, .6)); P.box(iron, (-3.75, 2.50, .5), (1.0, .1, .1)); [P.box(iron, (-4.1 + .22 * i, 2.47, .85), (.05, .06, .6)) for i in range(4)]
    WX, WY, WZ, R0 = -2.75, 1.3, 1.62, 1.42; PIV = V((-2.2, 1.75, 4.05)); ARM = 1.55; P.box(beam_, (PIV.x, 1.95, 1.9), (.5, .5, 4.2)); P.box(IN, (-2.6, 1.55, .2), (4.2, 1.0, .5)); P.build()
    wh = group((WX, WY, WZ)); q = np.linspace(0, TAU, 33); [tube('rim', [(r * math.cos(a), dy, r * math.sin(a)) for a in q], w, m, wh, 7, 1) for r, w, m, dy in ((R0, .125, iron, 0), (R0 - .12, .05, lite, -.10))]; [tube('spk', [(0, 0, 0), (R0 * math.cos(a), 0, R0 * math.sin(a))], .06, iron, wh, 6, 1, .045) for a in np.linspace(0, TAU, 6, False)]; loft('hub', [(0, -.2, 0, .02, .02), (0, -.2, 0, .24, .24), (0, .2, 0, .24, .24)], brass, seg=14, n=1, side=(1, 0, 0), parent=wh); CR_ = .52
    pin = loft('pin', [(0, -.32, 0, .09, .09), (0, -.1, 0, .09, .09)], brass, seg=8, n=1, side=(1, 0, 0)); bm = group(PIV); loft('beam', [(-ARM - .1, 0, 0, .10, .10), (0, 0, 0, .24, .12), (ARM + .1, 0, 0, .10, .10)], iron, seg=8, n=2, parent=bm); [tube('edge', [(-ARM, -.12, .08 * q_), (0, -.13, .22 * q_), (ARM, -.12, .08 * q_)], .03, lite, bm, 5, 2) for q_ in (-1, 1)]; loft('piv', [(0, -.22, 0, .13, .13), (0, .1, 0, .13, .13)], brass, seg=12, n=1, side=(1, 0, 0), parent=bm); rod = [tube('rod', [(0, 0, 0), (0, 0, 1)], w, m, None, 6, 1) for w, m in ((.065, lite), (.055, brass))]; loft('cyl', [(PIV.x + ARM, 1.75, .3, .36, .36), (PIV.x + ARM, 1.75, 1.75, .36, .36), (PIV.x + ARM, 1.75, 1.78, .43, .43), (PIV.x + ARM, 1.75, 1.9, .43, .43), (PIV.x + ARM, 1.75, 1.92, .1, .1)], iron, seg=16, n=1); [tube('band', [(PIV.x + ARM + .385 * math.cos(a), 1.75 + .385 * math.sin(a), z) for a in q], .035, brass, None, 5, 1) for z in (.5, 1.1, 1.68)]
    tube('pipe', [(-3.6, 3.2, 2.7), (-3.0, 2.9, 3.0), (PIV.x + ARM, 2.5, 2.6), (PIV.x + ARM, 2.15, 1.5)], .10, brass, None, 8, 5); fire = point((-3.4, 1.7, .9), 0, '#ff8038', .35); fire2 = point((-1.2, -1.4, 2.6), 0, '#ffa050', .8); warm = point((-2.6, -.9, 3.2), 34, '#ffb878', .5)
    SM = [Smoke(mat('sm%d' % i, c, 1), 24, 6, T_, 2 + i) for i, c in enumerate(('#33243a', '#37273c', '#3b2a3e', '#523a4c', '#523a4c', '#5c4252', '#5c4252', '#5c4252'))]; ST = Smoke(mat('stm', '#d8c4c0', 1, emit=.12), 18, 6, T_, 40)
    K_ = folk(10, (None,), 1.0, 33, hats=('cap', 'cap', 'brim')); NP, SAME = 60, 10; WK = [(K_[i % 10].one(), i) for i in range(NP * 2)]; r = random.Random(8); LANE = [(r.uniform(-4.6, 4.6), r.uniform(0, 1), r.choice((2, 2, 3))) for _ in range(20)]; fog_all(air); cam = camera((0, 0, 2), (0, 30, 3), 28)
    def update(f):
        t = f / 12; tick(0); u = ease(f / 34); level(cam, V((-2.1 + 2.25 * u, -2.3 - 2.5 * u, 1.75 + .15 * u)), 36 - 9 * u, 158 - 6 * u, cx=240 + 22 * (1 - u)); a = -TAU * t / T_; wh.rotation_euler = (0, a, 0); pp = V((WX + CR_ * math.cos(a), 0, WZ - CR_ * math.sin(a))); pin.location = (pp.x, WY, pp.z)
        lo, hi = -.5, .5; ROD = 2.45      # tilt the beam until the rod reaches the crank pin
        for _ in range(24): m_ = (lo + hi) / 2; e = V((PIV.x - ARM * math.cos(m_), 0, PIV.z + ARM * math.sin(m_))); lo, hi = (lo, m_) if (e - pp).length > ROD else (m_, hi)
        bm.rotation_euler = (0, m_, 0); e2 = V((PIV.x + ARM * math.cos(m_), 1.62, PIV.z - ARM * math.sin(m_)))
        for o, p, q_ in ((rod[0], V((e.x, 1.55, e.z)), V((pp.x, 1.02, pp.z))), (rod[1], e2, V((PIV.x + ARM, 1.75, e2.z - 2.85)))): d = q_ - p; o.location = p; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.scale = (1, 1, d.length)
        fk = 1 + .16 * math.sin(beat(t, 11)) + .10 * math.sin(beat(t, 19, .3)); fire.data.energy = 150 * fk; fire2.data.energy = 60 * fk
        for i, (s_, (x, y, h, r_)) in enumerate(zip(SM, CH)): s_.frame(t, (x, y, h - .3), lambda k: (-(9 + i % 3 * 2) * k ** 1.5 * 1.6, 0, 13 * k ** .8), r_ * .7, r_ * 3.3)
        ST.frame(t, (PIV.x + ARM + .3, 1.6, 1.9), lambda k: (.45 * k, .4 * k, 1.1 * k), .05, .17)
        for p, i in WK: x, ph, st = LANE[i % 20]; y = 8 + ((i % NP + ph + t * 2.4 / 3 * 0 + t / T_ * 20 / 20 * 4 + (i // NP) * .5) % NP) / NP * 54; k = (y - 8) / 54; pose(p, x * (1 - .62 * k), y, z0, math.pi / 2, t * 4 * st / 2 * 1.0 + i % 4)

else:                     # paris: a street at blue dusk, seen from low down, and the rift tearing the sky open above it
    EYE, LENS, HOR = V((0, -7, .95)), 28, 165; sd = (.5, 1, .04); air = Air('#5a4488', '#ffa880', sd, 300, 3, 1.0, .95); C = screen(EYE, LENS, HOR, 240, 80, 62); sky(air, '#0c1034', '#343070', '#2a2050', '#d8809a', cover=.52, soft=.15, scale=.5, stars=.7, height=.12, lit_k=4.5, rift=(C - EYE, '#a04cf0', 34)); sun((-.5, -1, -.14), 1.5, '#ff9a78', .05).data.specular_factor = .2; sun((.3, .8, -.6), .55, '#7a7ad0', .8).data.specular_factor = .1
    wall = [M('w%d' % i, a, b, .7) for i, (a, b) in enumerate((('#8a6470', '#b08a84'), ('#74566c', '#94707a'), ('#a07c78', '#c49c8c')))]; roof = M('rf', '#2c2c4c', '#40406a', 3); frame = mat('frm', '#c8a89c', .8); dark = mat('dkw', '#1c1834', .25); lit = glow_mat('litw', '#ffc458', 2.4); shut = mat('shut', '#4c5c78', .8); shut2 = mat('shut2', '#7c4450', .8); G = cobble('cob', '#5a4c68', '#80708c', '#1c1630', 3.0, .34); mesh('st', [(-60, -9, 0), (60, -9, 0), (60, 120, 0), (-60, 120, 0)], [(0, 1, 2, 3)], G, False); P = Pile()
    for s, seq in ((-1, ((3.6, 6.5, 11.5), (10.1, 5.6, 9.6), (15.7, 7, 12), (22.7, 6, 10.2), (28.7, 7, 11), (35.7, 6, 9.4))), (1, ((2.4, 6, 10), (8.4, 7, 12.2), (15.4, 5.6, 9.8), (21, 7, 11.6), (28, 6, 9.6), (34, 7, 10.8)))):
        for i, (y, d, h) in enumerate(seq): house(P, s, s * (7.4 + .35 * (i % 2)), y, d, h, wall[(i * 2 + (s > 0)) % 3], roof, frame, dark, lit, rnd, 4 if h > 10 else 3, 3 if d > 5.8 else 2, .42, shutters=(shut, shut2, None)[(i + (s > 0)) % 3])
        for x in range(9): w = rnd.uniform(7, 9); h = rnd.uniform(6, 9.5); xx = s * (5 + x * 8.4); y = 58 + rnd.uniform(0, 5); P.box(wall[1], (xx, y, h / 2), (w, 8, h)); P.quad(roof, (xx - w / 2, y - 4.2, h), (xx + w / 2, y - 4.2, h), (xx + w / 2 - 1, y, h + 3), (xx - w / 2 + 1, y, h + 3)); P.box(wall[1], (xx + 1, y, h + 3), (1, 1, 2.4)); [P.box(lit, (xx + q, y - 4.05, h * .6), (1, .1, 1.5)) for q in (-2, 1.5) if rnd.random() < .6]
    ST_ = M('cath', '#54426e', '#6a5686', .5); ST_['nofog'] = 1; cy = 84      # the cathedral: two square towers and a round window between them
    for q in (-1, 1): P.box(ST_, (q * 8.4, cy, 13.5), (7.4, 8, 27)); P.box(ST_, (q * 8.4, cy, 27.2), (8.2, 8.8, .8)); [P.box(ST_, (q * 8.4 + a * 3.5, cy - 4.2, 13.5), (.8, .8, 27)) for a in (-1, 1)]; [P.box(dark, (q * 8.4 + a * 1.55, cy - 4.1, 21.6), (1.5, .4, 7.6)) for a in (-1, 1)]; P.box(dark, (q * 8.4, cy - 4.1, 12), (2, .4, 4.6)); P.box(dark, (q * 8.4, cy - 4.1, 3), (3, .4, 6))
    P.box(ST_, (0, cy + 1, 9), (10, 8, 18)); P.box(ST_, (0, cy - 3.4, 17.6), (10, .6, 1)); P.box(ST_, (0, cy - 3.4, 8), (24, .6, 1)); loft('rose', [(0, cy - 3.1, 12.6, 2.9, 2.9), (0, cy - 3.3, 12.6, 2.9, 2.9)], glow_mat('rose', '#ffa860', 1.6), seg=20, n=1, side=(1, 0, 0)); [P.box(ST_, (0, cy - 3.45, 12.6), (.4, .2, 6)) , P.box(ST_, (0, cy - 3.45, 12.6), (6, .2, .4))]; P.box(dark, (0, cy - 3.1, 3), (3.4, .4, 6)); P.build(); tube('spire', [(0, cy + 12, 18), (0, cy + 12, 38)], .9, ST_, None, 6, 1, .05)
    IR = mat('ir', '#1a1428', .6); LMP = glow_mat('lmp', '#ffd070', 5); PL = []
    for s, y in ((-1, 6.4), (1, 8.8), (-1, 19), (1, 25)): x = s * 7.4; z = 3.7; tube('brk', [(x, y, z + .5), (x - s * .9, y, z + .55), (x - s * .9, y, z + .3)], .05, IR, None, 5, 3); Q = Pile(); Q.box(LMP, (x - s * .9, y, z), (.34, .34, .46), top=1.25); Q.box(IR, (x - s * .9, y, z + .29), (.52, .52, .1), top=.6); Q.box(IR, (x - s * .9, y, z - .27), (.30, .30, .08)); Q.build(); PL.append(point((x - s * 1.2, y - .2, z - .1), 55, '#ffb060', .2))
    tri = [mat('t%d' % i, c, .8, emit=.10) for i, c in enumerate(('#4668c8', '#f0e8dc', '#d83c4c'))]; RP = [(V((-7.3, 11.5, 6.6)), V((7.5, 11.5, 6.6)), 1.5, 22), (V((-7.5, 24, 7.4)), V((7.6, 24, 7.4)), 1.4, 20)]; BN = []
    for k, (a, b, sag, n) in enumerate(RP): BN.append((mesh('rope', [(0, 0, 0)] * 62, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(30)], IR, False), [mesh('bn', [(0, 0, 0)] * 3, [(0, 1, 2)], tri[i % 3], False) for i in range(n)]))
    pg = mat('page', '#f4e8d8', .9, emit=.15); PG = [mesh('pg', [(-.16, 0, -.21), (.16, 0, -.21), (.16, .03, .21), (-.16, .03, .21)], [(0, 1, 2, 3)], pg, False) for _ in range(26)]; RF = Rift(C, 62 / 210); g1 = point(C + V((0, -5, -3)), 0, '#b26aff', 2.6); g2 = point((0, 6, 10), 0, '#b26aff', 2.5); g1.data.specular_factor = .35; g2.data.specular_factor = .15; SPOT = [ground_at(EYE, LENS, HOR, px, 214) for px in (136, 208, 304, 376)]; LAND = [n / 12 - .25 for n in (33, 31, 29, 35)]; HL = [point((0, 0, 0), 0, '#e0b0ff', .3) for _ in SPOT]; fog_all(air); cam = camera((0, 0, 1), (0, 10, 1), 28)
    def update(f):      # picture 5 is the first beat of the tear, as in chapter 16
        t = f / 12; o = (f - 5) / 12 - .25; tick(t); u = ease(f / 20); level(cam, EYE + V((-1.6, 3.2, .0)) * (1 - u) + V((0, 0, .5 * (1 - u))), LENS, HOR + 14 * (1 - u)); w = RF.frame(o, t); K = (62 / 210) ** 2; g1.data.energy = 1.3e6 * K * w * .48; g2.data.energy = 6000 * w; bpy.context.scene.world.node_tree.nodes['rift'].outputs[0].default_value = .8 * w; pull = ease(o / 1.2)
        for k, ((a, b, sag, n), (rope, bs)) in enumerate(zip(RP, BN)):
            at = lambda s: a.lerp(b, s) + V((0, .5 * pull * math.sin(math.pi * s), -sag * math.sin(math.pi * s) + .08 * math.sin(t * TAU * 1.0 + s * 9 + k) * (1 + pull))); rope.data.vertices.foreach_set('co', np.array([c for i in range(31) for c in (tuple(at(i / 30)), tuple(at(i / 30) + V((0, 0, .05))))], 'f').ravel()); rope.data.update()
            for i, m in enumerate(bs): s0 = (i + .25) / n; p, q = at(s0), at(s0 + .55 / n); d = V((.22 * math.sin(t * TAU * 1.5 + i * 1.3) - .35 * pull * (1 if p.x > 0 else -1), .45 * pull + .1 * math.sin(t * TAU + i), -.55 + .22 * pull)); m.data.vertices.foreach_set('co', np.array([p, q, (p + q) / 2 + d], 'f').ravel()); m.data.update()
        for i, m in enumerate(PG):      # loose pages pulled up into it
            k = (i * .381 + max(0, o) / 4.0) % 1; a = i * 2.4 + k * 5; R = (1 - k) ** 1.3 * (6 + i % 4 * 1.6); y = 6 + (C.y - 10) * k ** 1.6; m.location = (R * math.cos(a) + C.x * k, y + R * .5 * math.sin(a), 1.2 + (C.z - 1.2) * k ** 1.1 + R * .15 * math.sin(a * 2)); m.rotation_euler = (a * 2, i, a * 1.3); m.hide_render = o < .4 or k > .93; m.scale = (.8 + 1.2 * k,) * 3
        for l, (x, y, z), t1 in zip(HL, SPOT, LAND):
            q = 1 - (t1 - o) / .95; p = C.lerp(V((x, y, .9)), max(0, min(1, q)) ** 1.25); l.location = p + V((0, -.4, 0)); l.data.energy = (500 + 5000 * (1 - q)) * (0 < q < 1) + 700 * math.exp(-(o - t1) * 3.2) * (o >= t1)

bpy.context.scene.render.image_settings.compression = 15; os.makedirs(OUT, exist_ok=True)
for f in range(F0, F1 + 1, STEP): update(f); bpy.context.scene.render.filepath = f'{OUT}/{SHOT}_{f:03d}.png'; bpy.ops.render.render(write_still=True)
