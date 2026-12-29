# The second picture of a frame: every loose part of every object in its own flat colour, so pixelart.py knows what each pixel belongs to.
# (The method of the boss fights: tools/blender/kit.py and pix.py on branch break-the-boss.)
import bpy, math, json, numpy as np
NEXT = [1]; WHO = {}; DONE = {}; MAT = [None]
def parts(me):      # number the loose parts of a mesh, one colour for each part and material
    n = len(me.vertices); e = np.zeros(len(me.edges) * 2, int); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); lab = np.arange(n)
    while len(e):
        m = np.minimum(lab[e[:, 0]], lab[e[:, 1]]); new = lab.copy(); np.minimum.at(new, e[:, 0], m); np.minimum.at(new, e[:, 1], m); new = new[new]
        if (new == lab).all(): break
        lab = new
    P = me.polygons; first = np.array([p.vertices[0] for p in P]); mi = np.array([p.material_index for p in P]); isl = lab[first]
    if len(np.unique(isl)) > 2500 or me.name.startswith(('tufts', 'leaf')): isl = isl * 0
    _, inv = np.unique(np.stack([isl, mi], 1), axis=0, return_inverse=True); return inv.ravel(), mi
def number(o):
    me = o.data; a = me.attributes.get('idc'); N = len(me.polygons)
    if me.name in DONE and a and DONE[me.name] == N: return
    inv, mi = parts(me); k = int(inv.max()) + 1; base = NEXT[0]; NEXT[0] += k; assert NEXT[0] < 65000, 'too many parts'
    c = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
    for j in range(k): f = int(np.argmax(inv == j)); m = me.materials[mi[f]] if me.materials and mi[f] < len(me.materials) else None; q = o.matrix_world @ me.vertices[me.polygons[f].vertices[0]].co; WHO[base + j] = [m.name if m else '-', (o.parent.parent or o.parent).name if o.parent else o.name, list(q)]
    if a: me.attributes.remove(a)
    a = me.attributes.new('idc', 'FLOAT_COLOR', 'FACE'); v = inv + base; a.data.foreach_set('color', np.stack([(v % 256) / 255, (v // 256) / 255, v * 0., v * 0. + 1], 1).ravel()); DONE[me.name] = N
def material():
    m = bpy.data.materials.new('idpass'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'idc'; s = t.nodes.new('ShaderNodeSeparateColor'); c = t.nodes.new('ShaderNodeCombineColor'); i = t.nodes.new('ShaderNodeObjectInfo'); d = t.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = 255
    e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial'); L = t.links.new; L(a.outputs['Color'], s.inputs[0]); L(s.outputs[0], c.inputs[0]); L(s.outputs[1], c.inputs[1]); L(i.outputs['Object Index'], d.inputs[0]); L(d.outputs[0], c.inputs[2]); L(c.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0]); return m
def render(path):
    sc = bpy.context.scene; bpy.context.view_layer.update(); users = {}
    for o in bpy.data.objects:
        if o.type == 'MESH' and not o.hide_render and len(o.data.polygons): number(o); k = users.get(o.data.name, 0); users[o.data.name] = k + 1; o.pass_index = o.pass_index or 1 + k % 254
    MAT[0] = MAT[0] or material(); ev, vs, r, vl = sc.eevee, sc.view_settings, sc.render, bpy.context.view_layer; keep = (ev.taa_render_samples, r.filter_size, vs.view_transform, vs.look, vs.exposure, vs.gamma, sc.use_nodes, sc.world, r.dither_intensity)
    w = bpy.data.worlds.get('idblack') or bpy.data.worlds.new('idblack'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    dof = sc.camera.data.dof.use_dof; sc.camera.data.dof.use_dof = False; ev.taa_render_samples = 1; r.filter_size = .01; vs.view_transform = 'Raw'; vs.look = 'None'; vs.exposure = 0; vs.gamma = 1; r.dither_intensity = 0; sc.world = w; vl.material_override = MAT[0]; r.filepath = path + '.png'; bpy.ops.render.render(write_still=True); vl.material_override = None
    ev.taa_render_samples, r.filter_size, vs.view_transform, vs.look, vs.exposure, vs.gamma, sc.use_nodes, sc.world, r.dither_intensity = keep; sc.camera.data.dof.use_dof = dof
    e = sc.camera.matrix_world.translation; json.dump({k: [m, n, round(math.dist(q, e), 1)] for k, (m, n, q) in WHO.items()}, open(path + '.json', 'w'))
