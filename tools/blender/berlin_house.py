# The house on the border for Jump to Freedom: Berlin, 1961. An old apartment house, its lower windows already bricked up, the new wall beside it.
#   blender -b -P berlin_house.py -- OUT [scale=3] [samples=4]   writes OUT_lit.png, OUT_id.png, OUT.json. berlin_pixels.py redraws it as pixel art.
# One unit is a meter, 18.5 game pixels. The house front stands at y = 0 on screen line 212. The sky stays clear.
import bpy, sys, math, random, json
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; K = int(a[1]) if len(a) > 1 else 3; SAMP = int(a[2]) if len(a) > 2 else 4; DX = 0; WIDE = 480
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rnd = random.Random(4); C, SN = math.cos, math.sin
rgb = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
M = {}
def mat(name, col, rough=.8, glow=0, metal=0, worn=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if glow: b.inputs['Emission Color'].default_value = (*rgb(col), 1); b.inputs['Emission Strength'].default_value = glow
    b.inputs['Roughness'].default_value = .9; b.inputs['Metallic'].default_value = 0; worn = 0   # flat paint only: the pixel step does the looks
    if worn:                                                   # old paint: big soft stains
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .9; n.inputs['Detail'].default_value = 5; r = t.nodes.new('ShaderNodeValToRGB'); c = rgb(col); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .56
        r.color_ramp.elements[0].color = (*[v * (1 - worn) for v in c], 1); r.color_ramp.elements[1].color = (*c, 1); g = t.nodes.new('ShaderNodeNewGeometry'); t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    M[name] = m; return m
for n in 'plaster base trim brick mortar frame glass warm dim dark iron door leaf flower concrete dirt sign ink globe roof'.split(): mat(n, 'c8c8c8')
def mesh(V, F, m, smooth=False):
    me = bpy.data.meshes.new('m'); me.from_pydata([(v[0] + DX, v[1], v[2]) for v in V], [], F); me.update(); o = bpy.data.objects.new('m', me); S.collection.objects.link(o); me.materials.append(M[m]); o['m'] = m
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
BOX = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)]
def box(x0, x1, y0, y1, z0, z1, m): return mesh([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], BOX, m)
def rod(p, q, r, m, n=8):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); V = [c + u * C(i / n * 6.2832) * r + w * SN(i / n * 6.2832) * r for c in (p, q) for i in range(n)]
    return mesh(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, True)
def ball(x, y, z, r, m, sz=1): n, k = 16, 10; return mesh([(x + C(i / n * 6.2832) * SN(j / k * 3.1416) * r, y + SN(i / n * 6.2832) * SN(j / k * 3.1416) * r, z + C(j / k * 3.1416) * r * sz) for j in range(k + 1) for i in range(n)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)], m, True)

def text(s, x, y, z, size, m, ex=.05, align='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.extrude = ex; cu.offset = size * .022; cu.align_x = align; cu.materials.append(M[m]); o = bpy.data.objects.new('t', cu); o['m'] = m; S.collection.objects.link(o); o.location = (x + DX, y, z); o.rotation_euler = (math.pi / 2, 0, 0); return o


def bricks(x0, x1, z0, z1, y=-.03, top=None):                    # courses of single bricks with light joints
    box(x0, x1, y, y + .1, z0, z1, 'mortar'); r = 0; z = z0 + .02
    while z < z1 - .05:
        x = x0 - (.17 if r % 2 else 0)
        while x < x1:
            a, b = max(x + .02, x0), min(x + .32, x1)
            if b - a > .06 and (top is None or z < z1 - top or rnd.random() < .55): box(a, b, y - .05, y, z, z + .13, 'brick')
            x += .34
        z += .17; r += 1
def window(x, z, state, w=1.3, h=1.65, fancy=0):
    box(x - w / 2 - .16, x + w / 2 + .16, -.12, .05, z - .02, z + h + .16, 'trim'); box(x - w / 2, x + w / 2, -.14, -.1, z, z + h, {'open': 'warm', 'dim': 'dim', 'shut': 'glass', 'half': 'dark', 'brick': 'dark'}[state])
    box(x - w / 2 - .3, x + w / 2 + .3, -.34, 0, z - .16, z - .02, 'trim')
    if fancy == 1: mesh([(x - w / 2 - .32, y, z + h + .16) for y in (-.3, 0)] + [(x + w / 2 + .32, y, z + h + .16) for y in (-.3, 0)] + [(x, y, z + h + .52) for y in (-.3, 0)], [(0, 2, 4), (1, 5, 3), (0, 4, 5, 1), (2, 3, 5, 4), (0, 1, 3, 2)], 'trim')
    else: box(x - w / 2 - .3, x + w / 2 + .3, -.3, 0, z + h + .16, z + h + .28, 'trim')
    if state in ('open', 'dim'):                                # both wings stand open to the outside
        for s in (-1, 1):
            e = x + s * (w / 2 + .3); box(e - .27, e + .27, -.2, -.14, z + .02, z + h, 'frame'); [box(e - .19, e + .19, -.22, -.2, z + .1 + q * h * .48, z + h * .46 + q * h * .48, 'glass') for q in (0, 1)]
        [box(x + s * (w / 2 - .11) - .1, x + s * (w / 2 - .11) + .1, -.18, -.14, z, z + h, 'leaf' if state == 'dim' else 'trim') for s in (-1, 1)]
    if state == 'shut': box(x - .05, x + .05, -.2, -.14, z, z + h, 'frame'); box(x - w / 2, x + w / 2, -.2, -.14, z + h * .62, z + h * .62 + .09, 'frame'); [box(x + s * (w / 2 - .04) - .05, x + s * (w / 2 - .04) + .05, -.2, -.14, z, z + h, 'frame') for s in (-1, 1)]
    if state == 'half': bricks(x - w / 2, x + w / 2, z, z + h * .58, -.2, .2)
    if state == 'brick': bricks(x - w / 2, x + w / 2, z, z + h, -.2)
def flowers(x, z, w=1.3): box(x - w / 2, x + w / 2, -.55, -.3, z - .14, z + .08, 'door'); [ball(x - w / 2 + .12 + i * .15, -.45, z + .16 + rnd.random() * .1, .1, 'flower' if i % 2 else 'leaf') for i in range(int(w / .15))]
X = [-11.2, -7.5, -3.8, -.1, 3.6]; END = 6.3
box(-14, END, 0, 6, 0, 13, 'plaster')
for i in range(6): box(-14, END + .06, -.14, 0, .06 + i * .4, .4 + i * .4, 'base')           # heavy stone courses below
box(-14, END + .16, -.3, 0, 2.44, 2.62, 'trim'); box(-14, END + .1, -.2, 0, 5.02, 5.1, 'trim'); box(-14, END + .1, -.2, 0, 7.42, 7.5, 'trim'); box(-14, END + .3, -.5, 0, 9.95, 10.3, 'trim')
for i in range(17): box(END - (.62 if i % 2 else .4), END + .06, -.08, 0, 2.7 + i * .42, 3.05 + i * .42, 'trim')
G = [['open', 'shut', 'half', 'open', 'brick'], ['dim', 'open', 'open', 'shut', 'open'], ['shut', 'open', 'dim', 'open', 'open']]
for r, z in enumerate((2.95, 5.35, 7.75)):
    for c, x in enumerate(X): window(x, z, G[r][c], fancy=(r == 1))
flowers(X[1], 5.35); flowers(X[4], 7.75)
for x in (X[0], X[2] - .2, X[4]): box(x - .95, x + .95, -.24, -.1, .3, 2.2, 'trim'); bricks(x - .75, x + .75, .5, 2.05, -.3)
box(X[1] - .3, X[1] + 1.7, -.24, -.1, 0, 2.3, 'trim'); bricks(X[1] - .1, X[1] + 1.5, 0, 2.12, -.3)          # the front door, gone
box(X[3] - 1.55, X[3] + 1.55, -.3, -.12, 1.8, 2.4, 'sign'); text('BROT', X[3], -.32, 1.88, .6, 'ink', .02); box(X[3] - 1.3, X[3] + 1.3, -.2, -.1, .3, 1.75, 'trim'); bricks(X[3] - 1.15, X[3] + 1.15, .45, 1.72, -.26)
rod((5.55, -.2, 0), (5.55, -.2, 13), .09, 'iron')
for z in (1.6, 4.4, 7.1): box(5.4, 5.7, -.32, 0, z, z + .1, 'iron')
# the wall: big rough blocks, posts that lean toward the east, five strands of wire; a watchtower behind
for r in range(4):
    x = END + .1 - (.45 if r % 2 else 0)
    while x < 15: a = max(x, END + .1); box(a, x + .86, .6 + rnd.random() * .05, 1.1, r * .52, r * .52 + .48, 'concrete'); x += .9
    box(END + .1, 15, .7, 1, r * .52 + .46, r * .52 + .54, 'dark')
for x in (6.9, 8.9, 10.9, 12.9): rod((x, .85, 2), (x, .85, 2.75), .05, 'iron'); rod((x, .85, 2.75), (x - .1, .3, 3.15), .05, 'iron')
box(6, 16, 1.1, 11, -.2, 0, 'dirt')
for x, y in ((10.2, 6), (11.9, 6), (10.2, 7.6), (11.9, 7.6)): rod((x, y, 0), (x + (.2 if x < 11 else -.2), y, 3.4), .1, 'iron')
rod((10.25, 6, .2), (11.8, 6, 3.2), .05, 'iron'); rod((11.85, 6, .2), (10.3, 6, 3.2), .05, 'iron'); box(9.9, 12.2, 5.7, 7.9, 3.4, 4.3, 'door'); box(10, 12.1, 5.8, 7.8, 4.3, 5.1, 'dark')
for x in (9.95, 11.02, 12.08): box(x - .07, x + .07, 5.7, 5.8, 4.3, 5.1, 'door')
box(9.6, 12.5, 5.4, 8.2, 5.1, 5.3, 'roof'); mesh([(9.6, 5.4, 5.3), (12.5, 5.4, 5.3), (12.5, 8.2, 5.3), (9.6, 8.2, 5.3), (11.05, 6.8, 6.1)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], 'roof')
box(-20, 20, -12, -.05, -.3, 0, 'dark')                          # the street is painted in the pixel step

tilt = math.radians(24); cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; cd.type = 'ORTHO'; cd.ortho_scale = WIDE / 18.5; cd.clip_end = 200; cam.rotation_euler = (math.radians(66), 0, 0); cam.location = (0, -60 * C(tilt), 60 * SN(tilt) + 77 / 18.5 / C(tilt))
R = S.render; R.resolution_x, R.resolution_y = WIDE * K, 270 * K; R.film_transparent = True; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; R.engine = 'CYCLES'; S.cycles.device = 'CPU'; R.threads_mode = 'FIXED'; R.threads = 4; S.cycles.samples = SAMP; S.cycles.max_bounces = 2; S.cycles.use_denoising = True
R.use_border = True; R.use_crop_to_border = False; R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = 0, 1, .17, 1    # below that there is only street
def sun(to, e, col, ang): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(to).to_track_quat('-Z', 'Y')
sun((-1, .5, -.42), 3.4, (1, 1, 1), .02); sun((.5, 1, -.9), .6, (1, 1, 1), .3)   # the low sun from the right, and a weak sky
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .28
R.filepath = OUT + '_lit.png'; bpy.ops.render.render(write_still=True)
# the same picture again, every object in a color of its own
m = bpy.data.materials.new('id'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); q = t.nodes.new('ShaderNodeObjectInfo'); t.links.new(q.outputs['Color'], e.inputs[0]); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); who = {}
for n, o in enumerate([o for o in S.objects if o.type in ('MESH', 'FONT')], 1): o.color = (n % 50 * 5 / 255, n // 50 % 50 * 5 / 255, n // 2500 * 5 / 255, 1); o.data.materials.clear(); o.data.materials.append(m); who[n] = o['m']
json.dump(who, open(OUT + '.json', 'w')); S.view_settings.view_transform = 'Raw'; S.cycles.samples = 1; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01
R.filepath = OUT + '_id.png'; bpy.ops.render.render(write_still=True)
