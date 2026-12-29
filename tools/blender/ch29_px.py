from pix import *
B = Chunky('ch29', sys.argv[1], 8)
# a still, misty morning: soft jade down to cream, long low clouds
t = np.clip(yy / 112, 0, 1); st = [(0, '#6ca0a0'), (0.45, '#98c0b4'), (0.78, '#d0dcbc'), (1, '#f4ecc8')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1)
f = fbm(W, H, 140, 8, 291) * .62 + fbm(W, H, 44, 7, 292) * .38; den = np.clip((f - .55) * 7, 0, 1)[..., None]; lit = np.clip((np.roll(f, -2, 0) - f) * 11 + .55, 0, 1)[..., None]; cl = hexc('#a8c8c0') * (1 - lit) + hexc('#f4f0dc') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(wr=1.4, riv=1.2, spk=1.2, wfr=1.2)
B.land(sky, (196, 216, 196), n=38)
B.big('cars', 1.04, 0.94, '#28303c', colours=44)
B.big('engine', 1.08, 0.90, '#1c2430', colours=46)
B.big('furnace', 1.08, 0.90, '#2c1c24', colours=44)
B.big('fort', 1.08, 0.90, '#24241c', colours=40)
B.heart('#fff4d0', '#ffb860', '#f06830', '#642028', 36, seed=29)
B.done(['cars', 'engine', 'furnace', 'fort'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['230,20', '160,60', '380,80'])])
