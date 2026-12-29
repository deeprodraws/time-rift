from pix import *
B = Chunky('ch12', sys.argv[1], 8)
# the sun going down into the Pacific: violet overhead, rose and gold at the sea
t = np.clip(yy / 114, 0, 1); st = [(0, '#2c2454'), (.34, '#5c3c7c'), (.62, '#b05c84'), (.84, '#f49474'), (1, '#ffd084')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 74, 100
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 56)[..., None] * np.array([60, 50, 10]); dk = np.clip(15.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff0b0') * dk
f = fbm(W, H, 130, 9, 121) * .65 + fbm(W, H, 42, 6, 122) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .4, 0, 1)[..., None]; cl = hexc('#54386c') * (1 - lit) + hexc('#ffb894') * lit; sky = sky * (1 - den * .75) + cl * den * .75
def glitter(im):      # the sun's path on the water
    y, x = np.mgrid[0:84, 0:240] * 2.; sh = (np.exp(-((x - sx) / (8 + np.clip(y - 112, 0, 60) * 1.1)) ** 2) > .35) & (y > 112) & (y < 136) & (np.mgrid[0:84, 0:240][0] % 2 == 0); im = im.copy(); im[sh] = im[sh] * .4 + np.array([255, 220, 150]) * .6; return im
B.land(sky, (190, 130, 150), after=glitter)
B.big('fleet', 1.06, 0.86, '#1c1230', shift=-56)
B.big('disk', 1.02, 0.92, '#1c1230')
B.big('pox', 1.06, 0.88, '#1c1230', mist=smoke(16, wide=480, spots=[(302, 140, -62, 10, 14, 10, 28), (304, 122, -46, -16, 8, 8, 24), (348, 66, 6, -34, 7, 6, 18)], cols=('#4c5444', '#6c7450', '#98a064', '#c0c480'), k=.72))
B.big('riders', 1.1, 0.84, '#1c1230')
B.heart('#ffffe8', '#ffe070', '#f0a030', '#7c3420', 42, seed=12)
B.done(['fleet', 'disk', 'pox', 'riders'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['350,20', '140,60', '260,60'])])
