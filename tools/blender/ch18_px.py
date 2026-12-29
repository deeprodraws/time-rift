from pix import *
B = Chunky('ch18', sys.argv[1], 8)
# early morning at sea: slate blue overhead, warm haze on the water
t = np.clip(yy / 112, 0, 1); st = [(0, '#2c4468'), (.36, '#54809c'), (.64, '#a0b4b0'), (.84, '#f0c898'), (1, '#ffe0b0')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 36, 76
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([44, 30, 6]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff8dc') * dk
f = fbm(W, H, 110, 12, 181) * .65 + fbm(W, H, 40, 8, 182) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#7c8ca4') * (1 - lit) + hexc('#ffe8cc') * lit; sky = sky * (1 - den * .75) + cl * den * .75
B.more = dict(hat=1.8, win=1.4, port=1.3)
B.land(sky, (190, 190, 180), n=38)
coal = ('#4c4c60', '#6c6c7c', '#94909c', '#bcb4b8')
B.big('fort', 1.02, 0.94, '#2c2430')
B.big('hulk', 1.10, 0.88, '#141828', colours=44, mist=smoke(16, wide=600, spots=[(372, 14, 70, -16, 8, 8, 20)], cols=coal, k=.8, seed=5))
B.big('boats', 1.06, 0.90, '#1c1c2c', colours=40)
B.big('gun', 1.08, 0.88, '#1c1420', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 38, seed=18)
B.done(['fort', 'hulk', 'boats', 'gun'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['290,40', '330,80', '180,80'])])
