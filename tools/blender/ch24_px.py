from pix import *
B = Chunky('ch24', sys.argv[1], 8)
# cold green-blue dawn with pale gold low over the sea
t = np.clip(yy / 112, 0, 1); st = [(0, '#4c5474'), (0.36, '#7c86a0'), (0.64, '#bcb4b0'), (0.84, '#ecd0a8'), (1, '#fce0a8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 176, 92
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([34, 24, 6]); dk = np.clip(11.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff4cc') * dk
f = fbm(W, H, 120, 12, 241) * .65 + fbm(W, H, 40, 8, 242) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#74809c') * (1 - lit) + hexc('#f4dcc0') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(hat=1.6, riv=1.3, gun=1.3)
B.land(sky, (204, 200, 188), n=38)
B.big('carrier', 1.04, 0.94, '#1c2c38')
B.big('fort', 1.08, 0.90, '#18222c', colours=44)
B.big('panzer', 1.08, 0.88, '#1c2428', colours=40)
B.big('empire', 1.08, 0.88, '#28201c', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 36, seed=24)
B.done(['carrier', 'fort', 'panzer', 'empire'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
