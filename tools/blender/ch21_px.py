from pix import *
B = Chunky('ch21', sys.argv[1], 8)
# a cold bright morning: blue overhead, pink low down
t = np.clip(yy / 112, 0, 1); st = [(0, '#3c5490'), (0.36, '#7494c4'), (0.64, '#b8bcdc'), (0.84, '#f0c8cc'), (1, '#ffe0cc')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 168, 88
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([34, 20, 10]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff8dc') * dk
f = fbm(W, H, 110, 12, 211) * .65 + fbm(W, H, 40, 8, 212) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#94a4cc') * (1 - lit) + hexc('#fff0ec') * lit; sky = sky * (1 - den * .75) + cl * den * .75
B.more = dict(hat=1.8, hatgold=2, blade=2, star=2, riv=1.2)
B.land(sky, (196, 204, 228), n=38)
coal = ('#5c5c78', '#7c7c94', '#a4a4b8', '#d0ccd8')
B.big('fleet', 1.04, 0.94, '#24243c')
B.big('engine', 1.10, 0.88, '#141830', colours=48, mist=smoke(16, wide=600, spots=[(262, 14, 60, 14, 8, 8, 18), (318, 14, 60, 14, 8, 8, 18)], cols=coal, k=.7, seed=5))
B.big('samurai', 1.08, 0.88, '#181830', colours=40)
B.big('tsar', 1.08, 0.88, '#181830', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 38, seed=21)
B.done(['fleet', 'engine', 'samurai', 'tsar'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
