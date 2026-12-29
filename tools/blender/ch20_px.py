from pix import *
B = Chunky('ch20', sys.argv[1], 8)
# dusk in the palace garden: deep teal overhead, amber behind the hills
t = np.clip(yy / 112, 0, 1); st = [(0, '#1c3c5c'), (0.36, '#3c7c88'), (0.62, '#8cb498'), (0.84, '#f0cc88'), (1, '#ffdc9c')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 40, 80
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([44, 32, 4]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff8dc') * dk
f = fbm(W, H, 110, 12, 201) * .65 + fbm(W, H, 40, 8, 202) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#5c8c98') * (1 - lit) + hexc('#ffe4b0') * lit; sky = sky * (1 - den * .75) + cl * den * .75
B.more = dict(hat=1.8, hatgold=1.6, blade=2, deye=2, horn=1.4, bat=1.6)
B.land(sky, (160, 190, 170), n=40)
B.big('junk', 1.06, 0.90, '#281c2c', colours=36)
B.big('boat', 1.02, 0.96, '#28283c', colours=44)
B.big('guns', 1.08, 0.88, '#1c1828', colours=40)
B.big('guard', 1.08, 0.88, '#1c1828', colours=40)
B.heart('#f0fff4', '#8cf0c0', '#3cb090', '#1c4c54', 38, seed=20)
B.done(['junk', 'boat', 'guns', 'guard'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['225,20', '165,80', '380,80'])])
