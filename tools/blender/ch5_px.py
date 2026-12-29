from pix import *
B = Chunky('ch5', sys.argv[1], 8)
# a cold blue dawn with the city burning along the horizon
t = np.clip(yy / 114, 0, 1); st = [(0, '#101c38'), (.35, '#24406a'), (.62, '#5a7898'), (.84, '#d09a80'), (1, '#ffb870')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 120, 108
d = np.hypot(xx - sx, (yy - sy) * 1.2); sky += np.exp(-d / 70)[..., None] * np.array([80, 40, 0]); f = fbm(W, H, 120, 14, 51) * .65 + fbm(W, H, 40, 8, 52) * .35; den = np.clip((f - .50) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -2, 0)) * 10 + .3, 0, 1)[..., None]; cl = hexc('#22385c') * (1 - lit) + hexc('#e8a888') * lit; sky = sky * (1 - den * .7) + cl * den * .7
for x0, y0, w0, k in ((86, 92, 5, .9), (150, 96, 4, .8), (212, 94, 5, .85), (330, 94, 6, .7)):      # smoke columns over the roofs
    up = np.clip((y0 - yy) / y0, 0, 1); cx = x0 + 60 * up ** 1.4 + 6 * np.sin(yy / 8 + x0); sm = np.clip(1.15 - np.abs(xx - cx) / (w0 + 26 * up), 0, 1) * (yy < y0) * np.clip(1.3 - up, 0, 1) * np.clip(fbm(W, H, 22, 14, x0) * 2 - .3, 0, 1); g = np.clip(sm * 1.5, 0, 1)[..., None] * k; col = hexc('#1e2438') + (hexc('#d87850') - hexc('#1e2438')) * (np.clip(1 - up * 2.6, 0, 1) * .8)[..., None]; sky = sky * (1 - g) + col * g
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('land_0')[1]; c = grade(np.minimum(c, 248), 1.08, 1.02, 1.0); far = np.clip((125 - yy) / 26, 0, 1)[..., None] * .30; c = c * (1 - far) + np.array([190, 140, 130]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    hz = np.exp(-((yy - 120) / 3.8) ** 2)[..., None] * .5; back = back * (1 - hz) + np.array([196, 140, 112]) * hz
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('siege', 1.15, .84), ('flag', 1.15, .84), ('hulegu', 1.12, .82), ('raid', 1.12, .82)): B.big(n, lift, gm, '#10142a', eyes=('eye', ['KK', 'KW'], dict(K='#140e14', W='#f4e8d0'), 2) if n in ('hulegu', 'raid') else None)
B.heart('#fffbe0', '#ffd070', '#f07828', '#6a1c24', 42, seed=5)
B.done(['siege', 'flag', 'hulegu', 'raid'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['330,20', '180,60', '400,10'])])
