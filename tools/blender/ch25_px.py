from pix import *
B = Chunky('ch25', sys.argv[1], 8)
# a blue-green evening with a dull yellow haze lying over the city
t = np.clip(yy / 112, 0, 1); st = [(0, '#1c3450'), (0.34, '#2c5068'), (0.62, '#50787c'), (0.84, '#98a07c'), (1, '#c8b478')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 150, 10, 251) * .65 + fbm(W, H, 46, 7, 252) * .35; den = np.clip((f - .51) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#3c6070') * (1 - lit) + hexc('#b8b080') * lit; sky = sky * (1 - den * .55) + cl * den * .55
B.more = dict(hat=1.6, riv=1.3, th=1.4, claw=1.3, lmp=1.5)
B.land(sky, (128, 148, 132), n=38)
B.big('crane', 1.04, 0.94, '#1c2434', colours=36)
B.big('dragon', 1.08, 0.90, '#241c28', colours=44)
B.big('dish', 1.06, 0.90, '#1c2434', colours=36)
hz = ['#6c6444', '#a08c54', '#d0b468']
B.big('smog', 1.08, 0.90, '#241c28', colours=40, mist=smoke(16, [(404, 50, -40, -40, 9, 7, 17), (443, 62, -40, -48, 9, 7, 17)], hz, .8, 5))
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 36, seed=25)
B.done(['crane', 'dragon', 'dish', 'smog'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
