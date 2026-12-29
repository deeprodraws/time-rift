from pix import *
B = Chunky('ch23', sys.argv[1], 8)
# a grey-blue city morning with a little warmth behind the towers
t = np.clip(yy / 112, 0, 1); st = [(0, '#48586c'), (0.36, '#6c8090'), (0.64, '#a0acac'), (0.84, '#d8ccb4'), (1, '#f0dcb8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 180, 90
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([28, 18, 6])
f = fbm(W, H, 120, 12, 231) * .65 + fbm(W, H, 40, 8, 232) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#74848c') * (1 - lit) + hexc('#e4dcc8') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(hat=1.6, hatgold=2, btn=1.4)
B.land(sky, (180, 188, 188), n=38)
B.big('bank', 1.04, 0.92, '#28242c')
B.big('giant', 1.08, 0.90, '#1c1c28', colours=44)
B.big('truck', 1.08, 0.88, '#1c1c28', colours=40)
B.big('guards', 1.08, 0.88, '#201c28', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 34, seed=23)
B.done(['bank', 'giant', 'truck', 'guards'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
