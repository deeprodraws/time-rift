from pix import *
B = Chunky('ch8', sys.argv[1], 8)
# clear gold morning over the lake
t = np.clip(yy / 114, 0, 1); st = [(0, '#1c5078'), (.4, '#4490a8'), (.72, '#a8ccb0'), (.9, '#fce0a0'), (1, '#ffd080')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx = 130
d = np.hypot(xx - sx, (yy - 104) * 1.3); sky += np.exp(-d / 70)[..., None] * np.array([60, 40, 0]); f = fbm(W, H, 110, 15, 81) * .6 + fbm(W, H, 36, 9, 82) * .4; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -3, 0)) * 11 + .45, 0, 1)[..., None]; cl = hexc('#6c90a4') * (1 - lit) + hexc('#fff0cc') * lit; sky = sky * (1 - den * .8) + cl * den * .8
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('land_0')[1]; c = grade(np.minimum(c, 248), 1.03, 1.08, 1.0); far = np.clip((124 - yy) / 40, 0, 1)[..., None] * .36; c = c * (1 - far) + np.array([170, 200, 196]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('calendar', .98, 1.0), ('ring', .98, 1.0), ('sun', 1.0, .98), ('war', 1.02, .92)): B.big(n, lift, gm, '#1a1820')
B.heart('#fffbe0', '#ffd850', '#f09028', '#6a2c14', 42, seed=8)
B.done(['calendar', 'ring', 'sun', 'war'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['330,40', '150,80', '290,30'])])
