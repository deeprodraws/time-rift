from pix import *
B = Chunky('ch22', sys.argv[1], 8)
# a muddy evening: grey-violet cloud above, a band of amber low down
t = np.clip(yy / 112, 0, 1); st = [(0, '#4c4860'), (0.36, '#7c6c7c'), (0.64, '#b4948c'), (0.84, '#e4b48c'), (1, '#f8d4a0')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 150, 92
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([30, 18, 4])
f = fbm(W, H, 120, 12, 221) * .65 + fbm(W, H, 40, 8, 222) * .35; den = np.clip((f - .46) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#6c6078') * (1 - lit) + hexc('#ecc4a4') * lit; sky = sky * (1 - den * .75) + cl * den * .75
B.more = dict(hat=1.6, hatgold=2, riv=1.4, treaty=2)
B.land(sky, (204, 176, 156), n=38)
B.big('peace', 1.04, 0.92, '#28202c')
B.big('tank', 1.10, 0.88, '#1c1820', colours=44)
B.big('trench', 1.08, 0.88, '#241c24', colours=40)
B.big('allies', 1.08, 0.88, '#201c28', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 38, seed=22)
B.done(['peace', 'tank', 'trench', 'allies'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
