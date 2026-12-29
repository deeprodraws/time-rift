from pix import *
B = Chunky('ch13', sys.argv[1], 8)
# a heavy evening over the coast: deep teal overhead, amber along the sea
t = np.clip(yy / 114, 0, 1); st = [(0, '#142c40'), (.34, '#28505c'), (.62, '#6c8470'), (.84, '#d8a868'), (1, '#ffd488')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 40, 98
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 56)[..., None] * np.array([60, 40, 0]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b0') * dk
f = fbm(W, H, 120, 11, 131) * .65 + fbm(W, H, 40, 7, 132) * .35; den = np.clip((f - .50) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .4, 0, 1)[..., None]; cl = hexc('#24424c') * (1 - lit) + hexc('#f0b880') * lit; sky = sky * (1 - den * .75) + cl * den * .75
def glitter(im):      # the sun's path on the water
    y, x = np.mgrid[0:84, 0:240] * 2.; sh = (np.exp(-((x - sx) / (8 + np.clip(y - 112, 0, 60) * 1.1)) ** 2) > .35) & (y > 112) & (y < 136) & (np.mgrid[0:84, 0:240][0] % 2 == 0); im = im.copy(); im[sh] = im[sh] * .4 + np.array([255, 224, 150]) * .6; return im
B.more = dict(hat=1.8)
B.land(sky, (150, 160, 130), after=glitter)
B.big('ship', 1.06, 0.88, '#14141e')
B.big('fort', 1.02, 0.92, '#181820')
B.big('wheel', 1.10, 0.86, '#14101c', colours=40)
B.big('guns', 1.10, 0.86, '#14101c', colours=40)
B.heart('#fff8d8', '#ffc860', '#f07c30', '#6c2820', 42, seed=13)
B.done(['ship', 'fort', 'wheel', 'guns'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['345,20', '205,85', '40,50'])])
