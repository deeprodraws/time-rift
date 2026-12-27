import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import horse as h
out = sys.argv[-1]; s = reset(900, 640, 32); world('#5a6a90', .6)
for i, t in enumerate((.1, .6)):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); h.horse(t, mat('coat', '#6a4430', .45, 0, '#573626', 3), mat('dk', '#15101a', .4), mat('hair', '#1c1518', .6), e)
    e.location = (-1.1 + i * 2.6, i * .5, 0); e.rotation_euler = (0, 0, math.radians((0, 48)[i]))
mesh('g', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 1, 2, 3)], mat('g', '#8a7a58'))
sun((.8, -.7, -.55), 4, '#ffe0b0'); area('r', (3, 5, 4), (0, 0, 1), 3, 400, '#ffd0a0')
camera((-.2, -7, 1.0), (.1, 0, 1.0), 50); shoot(out)
