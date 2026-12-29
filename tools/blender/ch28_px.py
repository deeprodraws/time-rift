from pix import *
B = Chunky('ch28', sys.argv[1], 8)
# late afternoon over dry land: dusty lavender down to apricot, long flat clouds
t = np.clip(yy / 112, 0, 1); st = [(0, '#7c78a0'), (0.45, '#b494a4'), (0.78, '#e0b498'), (1, '#f4d4a4')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 130, 9, 281) * .62 + fbm(W, H, 40, 7, 282) * .38; den = np.clip((f - .56) * 7, 0, 1)[..., None]; lit = np.clip((np.roll(f, -2, 0) - f) * 11 + .55, 0, 1)[..., None]; cl = hexc('#a488a0') * (1 - lit) + hexc('#f0ccac') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(tk=1.3, riv=1.2, wr=1.4, rib=1.2, dh=1.2)
B.land(sky, (208, 164, 156), n=38)
B.big('gate', 1.06, 0.92, '#3c2430', colours=42)
B.big('chest', 1.08, 0.90, '#2c1c24', colours=46)
B.big('pump', 1.08, 0.90, '#241c28', colours=44)
B.big('truck', 1.06, 0.92, '#2c2024', colours=40)
B.heart('#fff0d0', '#ffa468', '#e04838', '#601c30', 36, seed=28)
B.done(['gate', 'chest', 'pump', 'truck'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
