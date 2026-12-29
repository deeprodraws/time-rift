from pix import *
B = Chunky('ch27', sys.argv[1], 8)
# a clear tropical morning: soft teal down to pale gold, with a few flat white clouds
t = np.clip(yy / 112, 0, 1); st = [(0, '#4c94a0'), (0.45, '#80bcb8'), (0.78, '#c4dcc0'), (1, '#f0e4b8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 110, 11, 271) * .62 + fbm(W, H, 36, 8, 272) * .38; den = np.clip((f - .55) * 7, 0, 1)[..., None]; lit = np.clip((np.roll(f, -2, 0) - f) * 11 + .55, 0, 1)[..., None]; cl = hexc('#b4d0cc') * (1 - lit) + hexc('#f8f4e0') * lit; sky = sky * (1 - den * .8) + cl * den * .8
B.more = dict(hat=1.6, riv=1.3, bna=1.2, btn=1.4, bls=1.2)
B.land(sky, (176, 212, 196), n=38)
B.big('mural', 1.04, 0.94, '#4c2c30', colours=44)
B.big('palace', 1.06, 0.92, '#241c28', colours=46)
B.big('train', 1.08, 0.90, '#241c28', colours=44)
B.big('junta', 1.08, 0.88, '#24201c', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 36, seed=27)
B.done(['mural', 'palace', 'train', 'junta'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
