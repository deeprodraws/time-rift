from pix import *
B = Chunky('ch7', sys.argv[1], 8)
# the last red light over the grassland, dust in the air
t = np.clip(yy / 114, 0, 1); st = [(0, '#3a1c3c'), (.35, '#7c2c40'), (.62, '#c8523c'), (.84, '#f49048'), (1, '#ffcc70')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 200, 92
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([70, 60, 20]); dk = np.clip(17.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#ffeaa8') * dk
f = fbm(W, H, 130, 9, 71) * .65 + fbm(W, H, 44, 6, 72) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -2, 0)) * 11 + .4, 0, 1)[..., None]; cl = hexc('#5c2440') * (1 - lit) + hexc('#ffb068') * lit; sky = sky * (1 - den * .75) + cl * den * .75
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('land_0')[1]; c = grade(np.minimum(c, 248), 1.06, 1.05, .95); far = np.clip((128 - yy) / 26, 0, 1)[..., None] * .30; c = c * (1 - far) + np.array([214, 116, 84]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('horse', 1.18, .80), ('sumaworo', 1.22, .76), ('army', 1.10, .84), ('ash', 1.05, .9)): B.big(n, lift, gm, '#1c0e18' if n != 'ash' else '#6a1c18', eyes={'horse': ('eye', ['KK', 'KW'], dict(K='#140e14', W='#f4e8d0'), 6), 'sumaworo': ('eye', ['K'], dict(K='#140a10'), 2)}.get(n))
B.heart('#fffbe0', '#ffd070', '#f07028', '#5a1c1c', 42, seed=7)
B.done(['horse', 'sumaworo', 'army', 'ash'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['340,10', '150,60', '270,96'])])
