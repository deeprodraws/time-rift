from pix import *
B = Chunky('ch10', sys.argv[1], 8)
# thin, cold mountain air: deep blue going pale over the snow peaks
t = np.clip(yy / 114, 0, 1); st = [(0, '#1c3c78'), (.42, '#4078b0'), (.74, '#8cb4cc'), (.92, '#d8dcc8'), (1, '#f0e0b8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 110, 10, 101) * .6 + fbm(W, H, 36, 6, 102) * .4; den = np.clip((f - .56) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -2, 0)) * 12 + .45, 0, 1)[..., None]; cl = hexc('#6c88b0') * (1 - lit) + hexc('#fcf8ec') * lit; sky = sky * (1 - den * .85) + cl * den * .85
B.land(sky, (150, 150, 176))
B.big('giant', 1.12, 0.82, '#1c1420', eyes=('glint', ['KKKK', 'KCCK', '.KK.'], dict(K='#1c0e14', C='#8ce8ff'), 4))
B.big('cart', 1.15, 0.82, '#1c1420')
B.big('chests', 1.08, 0.86, '#1c1420')
B.big('army', 1.06, 0.88, '#1c1420')
B.heart('#ffffff', '#dcecff', '#84a8e0', '#2c3c6c', 42, seed=10)
B.done(['giant', 'cart', 'chests', 'army'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['335,15', '150,60', '270,90'])])
