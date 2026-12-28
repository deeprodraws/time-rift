# blender -b -P tools/blender/steppe.py -- OUT part frames scale samples   (part: jurchen | seljuk | timur | land | storm | dust)
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import rider as rd
a = sys.argv[sys.argv.index('--') + 1:]; out, part, frames, k, sm = a[0], a[1], [int(x) for x in a[2].split(',')], int(a[3]), int(a[4])
#          x, distance, turned toward us, size, picture columns to bother with
PLACE = {'jurchen': (-.65, 10.2, 44, 1.0, .12, .64), 'seljuk': (2.1, 12.4, 34, 1.06, .42, .90), 'timur': (5.15, 14.2, 38, 1.22, .55, 1)}
SUN = V((.80, -.44, -.36))
def cloud(name, lo, hi, dens, scale, f, cover, soft, col='#c9a878', step=.5, squash=1.0):
    # a box of dust: thick at the ground, billowing at the top
    c = (V(lo) + V(hi)) / 2; h = (V(hi) - V(lo)) / 2; bpy.ops.mesh.primitive_cube_add(size=2, location=c); o = bpy.context.object; o.scale = h
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; L = t.links.new
    geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], sep.inputs[0])
    def math_(op, x, y, z=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, q in enumerate((x, y, z)):
            if q is None: continue
            if isinstance(q, (int, float)): n.inputs[i].default_value = q
            else: L(q, n.inputs[i])
        return n.outputs[0]
    ph = f / 6 * 2 * math.pi; mp = N('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.35 * math.cos(ph), .35 * math.sin(ph), -.30 * math.sin(ph)); mp.inputs['Scale'].default_value = (1, 1, squash); L(geo.outputs['Position'], mp.inputs[0])
    n1 = N('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 9; n1.inputs['Roughness'].default_value = .62; n1.inputs['Distortion'].default_value = .35; L(mp.outputs[0], n1.inputs['Vector'])
    v1 = N('ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value = scale * 1.5; v1.feature = 'SMOOTH_F1'; L(mp.outputs[0], v1.inputs['Vector'])
    bil = math_('SUBTRACT', math_('MULTIPLY', n1.outputs[0], 1.0), math_('MULTIPLY', v1.outputs['Distance'], .55))
    return o, m, t, N, L, math_, sep, bil, cover, soft, dens, col
def finish(o, m, t, N, L, M, shape, bil, cover, soft, dens, col):
    d = M('MULTIPLY', M('MAXIMUM', M('MINIMUM', M('DIVIDE', M('SUBTRACT', M('ADD', bil, shape), cover), soft), 1.0), 0.0), dens)
    vol = N('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (*lin(col), 1); vol.inputs['Anisotropy'].default_value = .25; L(d, vol.inputs['Density']); out_ = N('ShaderNodeOutputMaterial'); L(vol.outputs[0], out_.inputs['Volume']); o.data.materials.append(m)
for f in frames:
    s = reset(480 * k, 168 * k, sm); camera((0, 0, .9), (0, 10, .9), 35, (0, 28 / 480)); s.cycles.volume_step_rate = 1.0 if part == 'dust' else 1.6
    if part in PLACE:
        x, y, yaw, sc, x0, x1 = PLACE[part]; world('#5a6ea6', .75); s.render.use_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 0, 1
        e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); rd.rider(part, f / 6 + {'jurchen': 0, 'seljuk': .35, 'timur': .7}[part], e, act(f, 6))
        e.location = (x, y, 0); e.rotation_euler = (0, 0, math.radians(yaw)); e.scale = (sc,) * 3; bpy.context.view_layer.update(); A = act(f, 6); tilt(e, {'jurchen': -2 * A.wind + 3 * A.go, 'seljuk': 0, 'timur': 9 * A.wind - 3 * A.go}[part] + 6 * A.hurt, .75, .10 * A.hurt)
        g = mesh('g', [(-60, -5, 0), (60, -5, 0), (60, 90, 0), (-60, 90, 0)], [(0, 1, 2, 3)], mat('g', '#9a8450')); g.is_shadow_catcher = True
        sun(SUN, 11, '#ffbe6e', .015); sun((-.70, -.62, -.30), 2.6, '#7c9cff', .1); area('key', (x - 4.5, y - 5.5, 2.4), (x, y, 1.5), 1.6, 260, '#ffd9a8'); area('fill', (x + 3, y - 6, 1.2), (x, y, 1.2), 4, 60, '#7f92d8')
    elif part == 'land':
        world('#5a6ea6', .8); sun(SUN, 9, '#ffbe6e', .02); r = random.Random(4)
        vs = []; fs = []; nx, ny = 90, 70
        for j in range(ny + 1):
            y = 3 + 90 * (j / ny) ** 2.2
            for i in range(nx + 1): X = (i / nx - .5) * (10 + y * 1.6); vs.append((X, y, .10 * noise.noise(V((X * .35, y * .35, 0))) + (.5 * noise.noise(V((X * .05, y * .05, 3))) if y > 20 else 0)))
        for j in range(ny):
            for i in range(nx): q = j * (nx + 1) + i; fs.append((q, q + 1, q + nx + 2, q + nx + 1))
        mesh('ground', vs, fs, mat('ground', '#8c7238', 1, 0, '#4e4224', 1.2, .8, 9))
        for band, (y0, y1, n, hh, cols) in enumerate(((4.4, 8, 5200, .20, ('#c79a4a', '#7c6430')), (8, 16, 9000, .24, ('#b98f48', '#6c5a30')), (16, 40, 9000, .34, ('#a88a50', '#6a5c3a')))):
            for ci, c in enumerate(cols):
                vs = []; fs = []
                for i in range(n // 2):
                    y = y0 + (y1 - y0) * r.random(); X = r.uniform(-.56, .56) * y * 1.04
                    if noise.noise(V((X * .5, y * .4, 9))) < -.28 + .2 * r.random(): continue
                    h = hh * r.uniform(.5, 1.25); w = .008 * (1 + y * .11); lx = h * r.uniform(-.75, -.15); ly = r.uniform(-.05, .05); b = len(vs); vs += [(X - w, y, 0), (X + w, y, 0), (X + lx * .35 + w * .7, y + ly * .5, h * .62), (X + lx * .35 - w * .7, y + ly * .5, h * .62), (X + lx, y + ly, h)]; fs += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 4)]
                mesh('grass', vs, fs, mat('gr', c, .8), False)
        for d, hz, c in ((62, 5.2, '#4e4a6c'), (88, 9.5, '#7a6a84')):
            vs = []; fs = []; n = 160; m = 14
            for i in range(n + 1):
                X = (i / n - .5) * d * 1.3; top = hz * (.42 + .75 * abs(noise.noise(V((X * .05, d, 0)))) + .35 * noise.noise(V((X * .16, d, 1))))
                for j in range(m + 1): u = j / m; vs.append((X + .8 * noise.noise(V((X * .4, u * 5, d))), d + 9 * u + 2.4 * noise.noise(V((X * .22, u * 3, d))), top * u ** .8))
            for i in range(n):
                for j in range(m): q = i * (m + 1) + j; fs.append((q, q + m + 1, q + m + 2, q + 1))
            mesh('range', vs, fs, mat('range', c, 1), False)
    elif part == 'storm':
        s.cycles.volume_bounces = 3; world('#6f78b8', 1.0); sun(V((.80, .10, -.42)), 13, '#ffbe78', .04); sun((.25, .9, -.35), 3.0, '#b98aa0', .2)
        o, m, t, N, L, M, sep, bil, cover, soft, dens, col = cloud('storm', (-3, 17.5, -.2), (24, 33, 15), 5.0, .42, f, .27, .05, '#d6b48c')
        # the wall leans away to the right and thins out at the top
        edge = M('MULTIPLY', M('SUBTRACT', M('ADD', sep.outputs[0], M('MULTIPLY', sep.outputs[2], -.34)), 1.6), .20); front = M('MULTIPLY', M('SUBTRACT', M('ADD', sep.outputs[1], M('MULTIPLY', sep.outputs[2], -.28)), 19.6), .085); top = M('MULTIPLY', M('SUBTRACT', 10.5, sep.outputs[2]), .13)
        finish(o, m, t, N, L, M, M('MINIMUM', M('MINIMUM', M('MINIMUM', edge, top), front), .42), bil, cover, soft, dens, col)
    else:
        world('#8a86a8', .9); sun(SUN, 10, '#ffc27a', .05)
        o, m, t, N, L, M, sep, bil, cover, soft, dens, col = cloud('dust', (-3.4, 6.2, -.1), (8, 9.4, 1.5), 1.6, 1.15, f, .34, .35, '#d8b684')
        low = M('MULTIPLY', M('SUBTRACT', .42, sep.outputs[2]), .62); side = M('MULTIPLY', M('SUBTRACT', M('ADD', sep.outputs[0], 2.1), 0), .3); finish(o, m, t, N, L, M, M('MINIMUM', M('MINIMUM', low, side), .22), bil, cover, soft, dens, col)
    shoot(f'{out}/{part}_{f}.png')
