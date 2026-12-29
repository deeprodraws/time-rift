from pix import *
B = Chunky('ch26', sys.argv[1], 8)
# a still winter night, blue to soft mauve over the roofs
t = np.clip(yy / 112, 0, 1); st = [(0, '#1c2448'), (0.40, '#34406c'), (0.72, '#5c6490'), (1, '#8c88a8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 130, 12, 261) * .65 + fbm(W, H, 44, 8, 262) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#3c4874') * (1 - lit) + hexc('#7c80a8') * lit; sky = sky * (1 - den * .6) + cl * den * .6
B.more = dict(hat=1.6, riv=1.3, coil=1.4, wr=1.4, wire=1.4)
B.land(sky, (112, 120, 160), n=38)
B.big('wall', 1.04, 0.94, '#1c2038', colours=40)
B.big('tower', 1.08, 0.90, '#181c30', colours=44)
B.big('missile', 1.08, 0.90, '#1c2028', colours=40)
B.big('guards', 1.08, 0.88, '#241c20', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 36, seed=26)
B.done(['wall', 'tower', 'missile', 'guards'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
