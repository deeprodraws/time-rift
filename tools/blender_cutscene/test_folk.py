import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from folk3d import *
start(rt=False); air = Air('#8a7a70', '#ffd9a0', (.3, 1, .4), 400); sky(air, '#5a7a9a', '#a7a898', '#b08a70', '#fff0c8'); sun((.6, -.75, -.6), 5, '#ffd9a8', .03); mesh('g', [(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [(0, 1, 2, 3)], mat('gr', '#8a6242')); sp = mat('sp', '#d89a1c')
F = [Folk('rust', hat='turban', hatcol='white', sash='ochre', seed=1), Folk('teal', dress='wrap', legs='white', hat='bun', skin=1, beard=0, shawl='madder', seed=2), Folk('cream', dress='tunic', legs='brown', hat='turban', hatcol='madder', sash='madder', skin=2, beard=2, stoop=.5, seed=3), Folk('plum', hat='veil', hatcol='ochre', beard=0, skin=1, seed=4, arms=('load', 'swing'), load=sp, size=.94), Folk('wine', dress='port', legs='grey', hat='cap', hatcol='black', skin='fair', seed=5, arms=('hip', 'swing')), Folk('ochre', dress='wrap', legs='indigo', hat='turban', hatcol='rust', skin=3, seed=6, arms='fold', girth=1.15)]
cam = camera((0, -9, 1.5), (0, 0, 1.0), 48); w = ids_on()
def update(t, f):
    for i, p in enumerate(F): v = (1.0, 1.1, .7, .9, 0, 0)[i]; x = -3.6 + i * 1.25 + (v * t if i < 4 else 0) * .6 ; a = (0, -.5, -1.0, -1.57, -1.2, -1.9)[i]; p.frame(t, -3.4 + i * 1.35, 0, 0, a, v * t, v)
run('w', update)
