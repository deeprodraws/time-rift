from pix import *
B = Chunky('ch16', sys.argv[1], 8)
# late gold over the harbour: warm blue overhead, honey along the water
t = np.clip(yy / 112, 0, 1); st = [(0, '#2c5c8c'), (.36, '#6c94a8'), (.64, '#d0b498'), (.84, '#ffcc88'), (1, '#ffe4a8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 20, 84
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([40, 34, 10]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fffce0') * dk
f = fbm(W, H, 110, 14, 161) * .65 + fbm(W, H, 40, 9, 162) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#a08c9c') * (1 - lit) + hexc('#fff0d0') * lit; sky = sky * (1 - den * .8) + cl * den * .8
B.more = dict(hat=1.8, plate=1.2, blade=2)
B.land(sky, (210, 180, 150), n=38)
B.big('dutch', 1.04, 0.92, '#1c2434')
B.big('fort', 1.02, 0.94, '#2c2430')
B.big('hulk', 1.12, 0.86, '#141828', colours=44)
B.big('caravel', 1.06, 0.88, '#1c1820', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 38, seed=16)
B.done(['dutch', 'fort', 'hulk', 'caravel'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['265,30', '330,70', '170,70'])])
