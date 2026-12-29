from pix import *
B = Chunky('ch6', sys.argv[1], 8)
# a pale windy afternoon with rain far off
t = np.clip(yy / 114, 0, 1); st = [(0, '#3c5a84'), (.4, '#6c8cb0'), (.72, '#b0bcc0'), (.9, '#ecd8a8'), (1, '#ffe4a4')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx = 110
d = np.hypot(xx - sx, (yy - 96) * 1.3); sky += np.exp(-d / 70)[..., None] * np.array([40, 30, 0]); f = fbm(W, H, 100, 24, 61) * .6 + fbm(W, H, 34, 11, 62) * .4; den = np.clip((f - .44 + (40 - yy) / 300) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -3, 0)) * 11 + .35, 0, 1)[..., None]; cl = hexc('#47587c') * (1 - lit) + hexc('#fbe6c0') * lit; sky = sky * (1 - den * .85) + cl * den * .85
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('land_0')[1]; c = grade(np.minimum(c, 248), 1.05, 1.08, .92); far = np.clip((125 - yy) / 24, 0, 1)[..., None] * .34; c = c * (1 - far) + np.array([186, 190, 180]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('home', .86, 1.05), ('war', 1.10, .84), ('gun', 1.12, .84), ('men', 1.10, .86)): B.big(n, lift, gm, '#161a2a')
B.heart('#fffbe0', '#ffe070', '#f0a030', '#6a2c1c', 42, seed=6)
B.done(['home', 'war', 'gun', 'men'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['330,10', '150,60', '390,40'])])
