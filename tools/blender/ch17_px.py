from pix import *
B = Chunky('ch17', sys.argv[1], 8)
# sunset through factory smoke: plum overhead, orange behind the chimneys
t = np.clip(yy / 112, 0, 1); st = [(0, '#34284c'), (.34, '#643c5c'), (.62, '#b05c58'), (.84, '#f0945c'), (1, '#ffc880')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 60, 90
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([50, 30, 0]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b8') * dk
f = fbm(W, H, 90, 18, 171) * .65 + fbm(W, H, 34, 10, 172) * .35; den = np.clip((f - .48) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .4, 0, 1)[..., None]; cl = hexc('#4c3450') * (1 - lit) + hexc('#e89470') * lit; sky = sky * (1 - den * .8) + cl * den * .8
B.more = dict(hat=1.8, thr=1.6, bar=2)
B.land(sky, (190, 120, 110), n=38)
steam = ('#8c7c90', '#b8a4ac', '#e0ccc4', '#fff0e0')
B.big('train', 1.08, 0.88, '#1c1428', colours=44, mist=smoke(16, wide=480, spots=[(150, 58, 66, -34, 9, 7, 22)], cols=steam, k=.8, seed=5))
B.big('engine', 1.12, 0.86, '#181428', colours=44)
B.big('loom', 1.08, 0.88, '#181428', colours=40)
B.big('barricade', 1.08, 0.88, '#1c1428', colours=44)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 40, seed=17)
B.done(['train', 'engine', 'barricade', 'loom'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['350,30', '180,80', '270,80'])])
