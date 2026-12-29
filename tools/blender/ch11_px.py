from pix import *
B = Chunky('ch11', sys.argv[1], 8)
# iron-grey cloud with the town's fires glowing under it
t = np.clip(yy / 114, 0, 1); st = [(0, '#26242e'), (.36, '#444250'), (.64, '#786468'), (.85, '#c07c58'), (1, '#f4a45c')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 170, 106
d = np.hypot(xx - sx, (yy - sy) * 1.4); sky += np.exp(-d / 80)[..., None] * np.array([66, 24, 0]); f = fbm(W, H, 120, 20, 111) * .6 + fbm(W, H, 36, 11, 112) * .4; den = np.clip((f - .42 + (46 - yy) / 300) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .30, 0, 1)[..., None]; cl = hexc('#33303c') * (1 - lit) + hexc('#c88468') * lit; sky = sky * (1 - den * .82) + cl * den * .82
for x0, y0, w0, k in ((96, 96, 6, .85), (208, 98, 5, .8), (285, 98, 6, .7)):      # smoke columns over the town
    up = np.clip((y0 - yy) / y0, 0, 1); cx = x0 + 54 * up ** 1.4 + 6 * np.sin(yy / 8 + x0); sm = np.clip(1.15 - np.abs(xx - cx) / (w0 + 26 * up), 0, 1) * (yy < y0) * np.clip(1.3 - up, 0, 1) * np.clip(fbm(W, H, 22, 14, x0) * 2 - .3, 0, 1); g = np.clip(sm * 1.5, 0, 1)[..., None] * k; col = hexc('#221e26') + (hexc('#c86038') - hexc('#221e26')) * (np.clip(1 - up * 2.8, 0, 1) * .8)[..., None]; sky = sky * (1 - g) + col * g
B.land(sky, (150, 112, 104))
B.big('eagle', 1.15, 0.84, '#14121c', steps=3, pop=1.2, eyes=('eye', ['KKK', 'KRK'], dict(K='#14101c', R='#ff6a30'), 3))
B.big('princes', 1.15, 0.8, '#14121c')
B.big('allies', 1.06, 0.86, '#14121c')
B.big('ruin', 1.08, 0.86, '#14121c', mist=smoke(16, wide=576, spots=[(424, 104, 44, -88, 16, 10, 34), (440, 96, 34, -80, 10, 8, 28)], cols=('#2c2428', '#40363a', '#5c4c4c', '#8c6450'), k=.8))
B.heart('#fff8e0', '#ffc860', '#e86028', '#5c1c24', 42, seed=11)
B.done(['princes', 'eagle', 'ruin', 'allies'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['340,20', '150,60', '270,60'])])
