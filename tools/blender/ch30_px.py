from pix import *
B = Chunky('ch30', sys.argv[1], 8)
# the last storm: deep violet down to a pale rose edge, with heavy cloud banks
t = np.clip(yy / 112, 0, 1); st = [(0, '#3c3864'), (0.45, '#645c90'), (0.78, '#a088ac'), (1, '#e0b4b4')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 140, 8, 301) * .62 + fbm(W, H, 44, 7, 302) * .38; den = np.clip((f - .46) * 6, 0, 1)[..., None]; lit = np.clip((np.roll(f, -2, 0) - f) * 11 + .55, 0, 1)[..., None]; cl = hexc('#443c68') * (1 - lit) + hexc('#8c80ac') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(crk=1.4, arm=1.2, rop=1.5, srm=1.2, gn=1.5)
B.land(sky, (148, 136, 180), n=38)
B.big('ice', 1.04, 0.94, '#2c3454', colours=40)
B.big('globe', 1.08, 0.90, '#241c3c', colours=48, mist=smoke(16, wide=600, spots=[(300, 40, -56, -14, 8, 6, 17), (374, 34, 50, -16, 8, 6, 17)], cols=['#4c3c78', '#6c5898', '#9078b8'], k=.7, seed=5))
B.big('star', 1.08, 0.90, '#2c1c34', colours=42)
B.big('heli', 1.10, 0.88, '#1c1c2c', colours=42)
B.heart('#fbf0ff', '#d0a0ff', '#8c50e0', '#341c5c', 40, seed=30)
B.done(['ice', 'globe', 'star', 'heli'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
