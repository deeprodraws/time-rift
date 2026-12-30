# A street in Havana by night, 1958, for Road to Havana: arcades, balconies, neon, big American cars and a gap to the sea.
#   blender -b -P havana_street.py -- OUT [scale=3] [samples=4] [street|car]   writes OUT_lit.png and OUT_id.png + OUT.json (which object is where)
# havana_street_pixels.py then redraws it as pixel art: a few flat colors per material, dark lines between things. Never just shrink the render.
# One unit is a meter, 18.5 game pixels. x to the right, y away from us, the house fronts stand at y = 0 on screen line 138. The sky stays clear.
import bpy, sys, math, random, json
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; K = int(a[1]) if len(a) > 1 else 3; SAMP = int(a[2]) if len(a) > 2 else 4; WHAT = a[3] if len(a) > 3 else 'street'; DX = 0; WIDE = 2000 if WHAT == 'street' else 480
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
for n, *v in [('teal', '4fa79c', .85, 0, 0, .45), ('coral', 'd9795f', .85, 0, 0, .4), ('yellow', 'dcb060', .85, 0, 0, .4), ('trim', 'e6dcc0', .8, 0, 0, .25), ('stone', '8f938c', .8, 0, 0, .3), ('dark', '10141c', .7), ('iron', '141a22', .5), ('shut', '2f6f66', .8), ('shutb', '35548a', .8), ('door', '5a3524', .7),
              ('warm', 'ffb45c', .6, 2.2), ('dim', 'c9803c', .6, .7), ('glass', '16303c', .08), ('chrome', 'cfd8dc', .15, 0, 1), ('tire', '0c0d10', .7), ('white', 'e8e6dc', .6), ('red', 'b8242c', .18), ('sky', '5cb8c4', .18), ('cream', 'f0e4c4', .2), ('tail', 'ff3020', .4, 3),
              ('pink', 'ff3c7c', .5, 9), ('cyan', '34e8e0', .5, 6), ('globe', 'ffe0a0', .5, 5), ('poster', 'c8b890', .9), ('roof', '40506a', .9), ('ink', 'a01020', .9), ('body', '20242c', .9), ('rose', 'd890a0', .9), ('blue', '6c94c0', .9), ('lime', 'dcd8c8', .9)]: mat(n, *v)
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

# a wall with round arches you can walk through; `spring` is where the curve starts
def arches(x0, x1, z1, bays, m, y0=0, y1=.5, pier=.55, spring=2.0):
    w = (x1 - x0) / bays; n = 14
    for b in range(bays):
        a, c = x0 + b * w, x0 + (b + 1) * w; l, r = a + pier / 2, c - pier / 2; h = (r - l) / 2; mid = (l + r) / 2
        box(a, l, y0, y1, 0, z1, m); box(r, c, y0, y1, 0, z1, m); top = min(z1 - .15, spring + h); P = [(mid - C(i / n * math.pi) * h, spring + SN(i / n * math.pi) * (top - spring)) for i in range(n + 1)]
        for (xa, za), (xb, zb) in zip(P, P[1:]): mesh([(xa, y0, za), (xb, y0, zb), (xb, y0, z1), (xa, y0, z1), (xa, y1, za), (xb, y1, zb)], [(0, 1, 2, 3), (1, 0, 4, 5)], m); q = 1.09; mesh([(mid + (u - mid) * s, y0 - .06, spring + (v - spring) * s) for s in (1, 1.16) for u, v in ((xa, za), (xb, zb))], [(0, 1, 3, 2)], 'trim')
        for e in (l, r): box(e - .1, e + .1, y0 - .08, y1, spring - .14, spring, 'trim'); box(e - .09, e + .09, y0 - .06, y1, 0, .3, 'stone')
def window(x, z, w, h, shut, lit, y=0):
    box(x - w / 2 - .13, x + w / 2 + .13, y - .07, y + .1, z - .1, z + h + .16, 'trim'); box(x - w / 2, x + w / 2, y - .09, y, z, z + h, lit); box(x - .035, x + .035, y - .13, y, z, z + h, shut); [box(x - w / 2, x + w / 2, y - .13, y, z + h * q, z + h * q + .06, shut) for q in (.33, .68)]; [box(x + e * w * .4 - w * .1, x + e * w * .4 + w * .1, y - .1, y - .02, z, z + h, 'dim') for e in (-1, 1) if lit == 'warm']; box(x - w / 2 - .22, x + w / 2 + .22, y - .22, y, z + h + .16, z + h + .27, 'trim')
    for s in (-1, 1):                                          # open shutters with slats
        e = x + s * (w / 2 + .3); box(e - .26, e + .26, y - .14, y - .06, z, z + h, shut)
        for i in range(int(h / .22)): box(e - .19, e + .19, y - .19, y - .12, z + .1 + i * .22, z + .17 + i * .22, shut)
def balcony(x0, x1, z, d=.95):
    box(x0, x1, -d, 0, z - .16, z, 'trim'); box(x0 - .04, x1 + .04, -d - .05, 0, z - .24, z - .16, 'stone')
    for x in (x0 + .2, x1 - .2): mesh([(x + s, y, q) for s in (-.08, .08) for y, q in ((0, z - .75), (0, z - .24), (-d * .75, z - .24))], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3)], 'trim')
    for y0, y1, xa, xb in ((-d, -d + .04, x0, x1),): box(xa, xb, y0, y1, z + .86, z + .93, 'iron'); box(xa, xb, y0, y1, z + .1, z + .14, 'iron')
    n = int((x1 - x0) / .2)
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; box(x - .02, x + .02, -d, -d + .04, z, z + .9, 'iron')
    for x in (x0, x1): box(x - .03, x + .03, -d, 0, z + .86, z + .93, 'iron')
def cornice(x0, x1, z, top=True):
    box(x0 - .1, x1 + .1, -.1, 6, z + .4, z + .42, 'roof')
    box(x0 - .06, x1 + .06, -.16, 6, z, z + .14, 'trim'); box(x0 - .16, x1 + .16, -.34, 6, z + .22, z + .4, 'trim')
    for i in range(int((x1 - x0) / .34)): x = x0 + .17 + i * .34; box(x - .07, x + .07, -.27, 0, z + .1, z + .23, 'trim')
    if top:
        box(x0, x1, -.05, .2, z + .4, z + .5, 'stone'); box(x0, x1, -.05, .2, z + .92, z + 1.02, 'trim')
        for i in range(int((x1 - x0) / .3)): x = x0 + .15 + i * .3; rod((x, .07, z + .5), (x, .07, z + .92), .07, 'trim')
        for x in (x0 + .15, x1 - .15): box(x - .2, x + .2, -.1, .28, z + .4, z + 1.12, 'trim'); ball(x, .08, z + 1.28, .2, 'trim')
def house(x0, x1, paint, bays, h, shut, lits, base=3.5):
    arches(x0, x1, base, bays, paint); box(x0, x1, 0, 6, base, h, paint); box(x0, x1, 2.7, 3, 0, base, paint); box(x0 - .02, x1 + .02, -.12, 0, base - .02, base + .16, 'trim'); w = (x1 - x0) / bays
    for b in range(bays): x = x0 + (b + .5) * w; window(x, base + .42, .95, 2.05, shut, lits[b]); box(x - .55, x + .55, 2.6, 2.75, 0, 2.3, ['door', 'dim', 'warm'][(b + bays) % 3]); box(x - .05, x + .05, 2.5, 2.75, 0, 2.3, 'door'); box(x - .6, x + .6, 2.52, 2.75, 0, .75, 'door'); box(x - .6, x + .6, 2.52, 2.75, 1.62, 1.72, 'door'); box(x - .66, x + .66, 2.5, 2.75, 2.3, 2.42, 'trim')
    box(x0 - .02, x0 + .3, -.05, 0, base, h, 'trim'); box(x1 - .3, x1 + .02, -.05, 0, base, h, 'trim'); cornice(x0, x1, h)
def text(s, x, y, z, size, m, ex=.05, align='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.extrude = ex; cu.offset = size * .022; cu.align_x = align; cu.materials.append(M[m]); o = bpy.data.objects.new('t', cu); o['m'] = m; S.collection.objects.link(o); o.location = (x + DX, y, z); o.rotation_euler = (math.pi / 2, 0, 0); return o

def cinema():                                                    # drawn around x -6.9 to 1.5, moved with DX
    arches(-6.9, 1.5, 3.3, 3, 'coral', spring=1.9); box(-6.9, 1.5, 0, 6, 3.3, 7.2, 'coral'); box(-6.9, 1.5, 2.7, 3, 0, 3.3, 'coral'); cornice(-6.9, 1.5, 7.2, False)
    for i, x in enumerate((-5.5, -2.7, .1)): box(x - .9, x + .9, 2.6, 2.75, 0, 2.4, 'warm'); [box(x + q - .04, x + q + .04, 2.5, 2.7, 0, 2.4, 'door') for q in (-.9, -.3, .3, .9)]; box(x - .9, x + .9, 2.5, 2.75, 0, .6, 'door'); box(x - .9, x + .9, 2.5, 2.75, 1.7, 1.8, 'door')
    for x in (-6.2, -4.9, .8): box(x - .16, x + .16, -.12, 0, 3.6, 7.2, 'trim')
    window(-5.55, 4.1, .8, 2, 'shutb', 'dim')
    box(-4.4, .9, -1.5, 0, 3.35, 4.25, 'cream'); box(-4.5, 1, -1.58, 0, 3.26, 3.36, 'dark'); box(-4.5, 1, -1.58, 0, 4.25, 4.35, 'dark'); text('CINE CUBA', -1.75, -1.55, 3.5, .92, 'ink', .02)
    for i in range(18): ball(-4.4 + i * .31, -1.6, 3.3, .06, 'globe')
    box(-3.1, -1.5, -.5, 0, 4.4, 8.6, 'iron')
    for e in (-3.12, -1.48): rod((e, -.54, 4.45), (e, -.54, 8.55), .05, 'cyan')
    for i, c in enumerate('CINE'): text(c, -2.3, -.56, 7.52 - i * .98, 1.05, 'pink')
def sign(s, x, z, w, size, m='cyan'): box(x - w / 2, x + w / 2, -.35, -.25, z, z + size * .8, 'iron'); text(s, x, -.37, z + .08, size, m, .03)
def blade(word, x, m, edge, step=.98):                         # an upright neon sign
    n = len(word); lo = 8.5 - n * step; box(x - .72, x + .72, -.5, 0, lo - .1, 8.6, 'iron'); [text(c, x, -.56, 7.55 - i * step, .95, m) for i, c in enumerate(word)]
    for e in (x - .74, x + .74): rod((e, -.54, lo - .05), (e, -.54, 8.55), .05, edge)
def awning(x0, x1, z=3.2):
    n = int((x1 - x0) / .42); w = (x1 - x0) / n
    for i in range(n): a = x0 + i * w; mesh([(a, 0, z), (a + w, 0, z), (a + w, -1.25, z - .62), (a, -1.25, z - .62), (a, -1.27, z - .86), (a + w, -1.27, z - .86)], [(0, 1, 2, 3), (3, 2, 5, 4)], 'red' if i % 2 else 'trim')
def church(x0, x1):
    c = (x0 + x1) / 2; box(x0 + 1.7, x1 - 1.7, 0, 6, 0, 6.2, 'lime'); mesh([(x0 + 1.7, 0, 6.2), (x1 - 1.7, 0, 6.2), (c + .7, 0, 7.6), (c - .7, 0, 7.6)], [(0, 1, 2, 3)], 'lime'); box(x0 + 1.5, x1 - 1.5, -.2, 0, 4.05, 4.3, 'trim')
    for a in (x0, x1 - 1.9): box(a, a + 1.9, -.35, 5, 0, 5.6, 'lime'); box(a - .1, a + 2, -.5, 5, 5.6, 5.85, 'trim'); box(a - .1, a + 2, -.5, 5, 3.3, 3.5, 'trim'); box(a + .5, a + 1.4, -.4, -.3, 3.9, 5.2, 'dark'); ball(a + .95, -.45, 4.7, .3, 'yellow', 1.1); box(a + .1, a + 1.8, -.3, 4, 5.85, 7.4, 'lime'); box(a + .5, a + 1.4, -.35, -.25, 6.1, 7.1, 'dark')
    for r, y, m in ((.95, -.1, 'trim'), (.72, -.16, 'warm')): rod((c, 0, 5.3), (c, y, 5.3), r, m, 24)
    for q in range(4): a = q * math.pi / 4; box(c - .04 if q == 0 else c - .7, c + .04 if q == 0 else c + .7, -.2, -.1, 4.62 if q == 0 else 5.26, 5.98 if q == 0 else 5.34, 'trim') if q in (0, 2) else None
    box(c - 1.3, c + 1.3, -.2, 0, 0, 3.4, 'trim'); box(c - 1, c + 1, -.24, 0, 0, 3.0, 'door'); box(c - .03, c + .03, -.28, 0, 0, 3.0, 'dark')
    for q in (-.75, -.28, .28, .75): [box(c + q - .17, c + q + .17, -.28, 0, z, z + .75, 'trim' if 0 else 'body') for z in (.3, 1.2, 2.1)]
    for i in range(3): box(c - 2 - i * .3 + .6, c + 2 + i * .3 - .6, -.4 - i * .3, 0, 0, .36 - i * .12, 'stone')
def gap(x0, x1):                                               # the sea wall, open to the moon
    n = int((x1 - x0) / .62); [rod((x0 + (i + .5) * (x1 - x0) / n, 3.4, 0), (x0 + (i + .5) * (x1 - x0) / n, 3.4, .62), .12, 'trim') for i in range(n)]; box(x0 - .4, x1 + .4, 3.2, 3.6, .6, .78, 'trim'); box(x0 - .4, x1 + .4, 3.2, 3.6, -.1, .12, 'stone')
def lamp(x, y):
    rod((x, y, 0), (x, y, 3.3), .055, 'iron'); rod((x, y, 0), (x, y, .5), .12, 'iron'); box(x - .5, x + .5, y - .03, y + .03, 3.05, 3.11, 'iron')
    for s in (-.5, 0, .5): ball(x + s, y, 3.32 + (.22 if s == 0 else 0), .19, 'globe')
    pass
# a big American car, 1950s: round loft body, two colors, chrome, whitewall tires, tail fins. It looks to +x or -x
def car(cx, cy, paint, roof, d=1):
    def loft(sec, m, n=20):                                    # each section: x, half width, low, high, squareness
        V = []
        for x, w, lo, hi, e in sec:
            for i in range(n): q = (i + .5) / n * 6.2832; c, s = C(q), SN(q); V.append((cx + d * x, cy + math.copysign(abs(c) ** e, c) * w, (lo + hi) / 2 + math.copysign(abs(s) ** e, s) * (hi - lo) / 2))
        k = len(sec); mesh(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)] + [tuple(range(n)), tuple(range((k - 1) * n, k * n))], m, True)
    loft([(-2.65, .78, .5, .86, .5), (-2.5, .9, .44, .98, .42), (-1.7, .96, .42, 1.02, .4), (-.6, .97, .4, .99, .4), (.6, .97, .4, 1.0, .4), (1.6, .96, .42, 1.02, .42), (2.35, .9, .44, .96, .45), (2.6, .78, .5, .84, .55)], paint)
    loft([(-1.62, .7, .9, 1.0, .6), (-1.15, .76, .9, 1.42, .5), (-.6, .78, .9, 1.55, .45), (.25, .78, .9, 1.55, .45), (.75, .74, .9, 1.38, .5), (1.2, .7, .9, 1.0, .6)], 'glass')
    loft([(-1.3, .68, 1.32, 1.42, .6), (-.85, .79, 1.42, 1.58, .5), (-.1, .8, 1.44, 1.64, .5), (.45, .76, 1.42, 1.56, .5), (.62, .68, 1.38, 1.47, .6)], roof)
    for x in (-.35, .02): box(cx + d * x - .03, cx + d * x + .03, cy - .77, cy + .77, 1.04, 1.5, roof)
    for s in (-1, 1):
        mesh([(cx + d * x, cy + s * (.86 + q), z) for q in (-.05, .06) for x, z in ((-1.2, .98), (-2.72, .9), (-2.78, 1.3), (-2.2, 1.12))], [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7), (1, 0, 4, 5), (2, 1, 5, 6)], paint); ball(cx - d * 2.74, cy + s * .87, .98, .11, 'tail')
        rod((cx - d * 2.4, cy + s * .975, .72), (cx + d * 2.3, cy + s * .965, .72), .035, 'chrome'); ball(cx + d * 2.5, cy + s * .66, .74, .17, 'chrome'); ball(cx + d * 2.56, cy + s * .66, .74, .13, 'cream')
        for x in (-1.65, 1.6):
            for r, w, m, e in ((.42, .13, 'tire', .86), (.25, .02, 'white', 1.0), (.13, .03, 'chrome', 1.01)): rod((cx + d * x, cy + s * (e - w), .3), (cx + d * x, cy + s * (e + .02), .3), r, m, 22)
    for x in (2.68, -2.74): rod((cx + d * x, cy - .85, .42), (cx + d * x, cy + .85, .42), .09, 'chrome', 10)
    box(cx + d * 2.52 - .06, cx + d * 2.52 + .1, cy - .5, cy + .5, .5, .72, 'chrome')

if WHAT == 'car': car(0, 0, 'red', 'cream', 1)
else:
    W4 = ['warm', 'glass', 'dim', 'warm']
    house(0, 8.1, 'teal', 4, 6.75, 'shut', ['dim', 'warm', 'glass', 'warm']); balcony(2.3, 5.9, 3.86)
    DX = 15.2; cinema(); DX = 0; gap(16.7, 23.8)
    house(23.8, 31.9, 'yellow', 4, 6.5, 'shutb', W4); balcony(24.3, 27, 3.86); sign('B A R', 25.7, 2.72, 2.4, .72)
    house(32.1, 38.3, 'rose', 3, 5.9, 'shut', ['dim', 'warm', 'glass'], 3.2); awning(32.4, 38); sign('CAFE', 35.2, 3.22, 2.3, .62, 'pink')
    church(38.6, 46.6); gap(46.7, 53)
    house(53, 61, 'blue', 4, 6.9, 'shut', ['warm', 'dim', 'warm', 'glass']); balcony(55.1, 58.9, 3.86); sign('FARMACIA', 57, 2.74, 4.4, .66, 'pink')
    house(61.2, 69.4, 'coral', 4, 6.4, 'shutb', ['glass', 'warm', 'dim', 'warm']); blade('HOTEL', 65.3, 'cyan', 'pink')
    house(69.6, 75.6, 'lime', 3, 6.6, 'shut', ['warm', 'glass', 'warm']); balcony(69.9, 75.3, 3.86); house(75.8, 81, 'yellow', 3, 5.8, 'shutb', ['dim', 'glass', 'warm'], 3.2); awning(76, 80.8); gap(81, 94)
    house(94, 100.8, 'rose', 3, 6.8, 'shutb', ['warm', 'dim', 'glass']); balcony(96.3, 98.5, 3.86); house(101, 108.1, 'blue', 3, 6.3, 'shut', ['dim', 'warm', 'warm']); sign('RADIO', 104.5, 2.74, 2.9, .68)
    for x in (17.2, 31.95, 46.9, 60.9, 81.5, 93.4): lamp(x, -1.3)
    box(-5, 115, -1.7, 3.2, -.3, 0, 'stone'); box(-5, 115, -1.85, -1.7, -.3, .01, 'trim')

# the eye: straight from the side, 24 degrees down. y = 0, z = 0 lands on screen line 138
tilt = math.radians(24); cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; cd.type = 'ORTHO'; cd.ortho_scale = WIDE / 18.5; cd.clip_end = 200; cam.rotation_euler = (math.radians(66), 0, 0); cam.location = (WIDE / 37 if WHAT == 'street' else 0, -60 * C(tilt), 60 * SN(tilt) + 3 / 18.5 / C(tilt))
R = S.render; R.resolution_x, R.resolution_y = WIDE * K, 270 * K; R.film_transparent = True; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; R.engine = 'CYCLES'; S.cycles.device = 'CPU'; R.threads_mode = 'FIXED'; R.threads = 4; S.cycles.samples = SAMP; S.cycles.max_bounces = 2; S.cycles.use_denoising = True
R.use_border = True; R.use_crop_to_border = False; R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = 0, 1, .33, 1    # below that there is only road
def sun(to, e, col, ang): l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(to).to_track_quat('-Z', 'Y')
sun((-.55, -1, -.52), 2, (1, 1, 1), .03); sun((-.75, 1, -.8), 2.6, (1, 1, 1), .03)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .28
R.filepath = OUT + '_lit.png'; bpy.ops.render.render(write_still=True)
# the same picture again, every object in a color of its own
m = bpy.data.materials.new('id'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); q = t.nodes.new('ShaderNodeObjectInfo'); t.links.new(q.outputs['Color'], e.inputs[0]); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); who = {}
for n, o in enumerate([o for o in S.objects if o.type in ('MESH', 'FONT')], 1): o.color = (n % 50 * 5 / 255, n // 50 % 50 * 5 / 255, n // 2500 * 5 / 255, 1); o.data.materials.clear(); o.data.materials.append(m); who[n] = o['m']
json.dump(who, open(OUT + '.json', 'w')); S.view_settings.view_transform = 'Raw'; S.cycles.samples = 1; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01
R.filepath = OUT + '_id.png'; bpy.ops.render.render(write_still=True)
