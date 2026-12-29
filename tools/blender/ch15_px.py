from pix import *
B = Chunky('ch15', sys.argv[1], 8); N = 8
have = lambda n, f: n + f'_{f}' if os.path.exists(f'{B.raw}/{n}_{f}.png') else n + '_0'
# late sun through gun smoke: deep blue overhead, gold along the walls
t = np.clip(yy / 112, 0, 1); st = [(0, '#1d3354'), (.3, '#34527a'), (.6, '#8a8492'), (.82, '#e8a868'), (1, '#ffd890')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 30, 78
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([90, 60, 10]); f = fbm(W, H, 130, 12, 35) * .7 + fbm(W, H, 44, 6, 36) * .3; den = np.clip((f - .52) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -2, 0)) * 9 + .4, 0, 1)[..., None]; cl = hexc('#4a5a7c') * (1 - lit) + hexc('#ffd49a') * lit; sky = sky * (1 - den * .75) + cl * den * .75
m = np.clip(12 - d + .5, 0, 1)[..., None]; sky = sky * (1 - m) + hexc('#fff6d0') * m
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('land_0')[1]; c = grade(np.minimum(c, 248), 1.02, 1.0, 1.0); far = np.clip((124 - yy) / 22, 0, 1)[..., None] * .30; c = c * (1 - far) + np.array([214, 158, 116]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    for x0, y0, w0, k in ((104, 104, 6, .75), (262, 102, 5, .6)):      # smoke leaning away from the breaches
        up = np.clip((y0 - yy) / y0, 0, 1); cx = x0 + 74 * up ** 1.3 + 7 * np.sin(yy / 9); sm = np.clip(1.15 - np.abs(xx - cx) / (w0 + 46 * up), 0, 1) * (fbm(W, H, 26, 18, x0) * 1.5 - .15) * (yy < y0) * np.clip(1.15 - up, 0, 1); g = np.clip(sm * 1.4, 0, 1)[..., None] * k; col = hexc('#4a3c44') + (hexc('#e8a070') - hexc('#4a3c44')) * np.clip((fbm(W, H, 20, 14, x0 + 1) - .35) * 1.8 - (xx - cx)[...] / 60, 0, 1)[..., None]; back = back * (1 - g) + col * g
    hz = np.exp(-((yy - 119) / 3.6) ** 2)[..., None] * .85; back = back * (1 - hz) + np.array([176, 126, 92]) * hz
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('gun', 1.25, .82), ('barrel', 1.05, .90), ('crew', 1.15, .86), ('elephant', 1.12, .90)): B.big(n, lift, gm, '#181018', eyes=('eye', ['.KKK.', 'KAWAK', '.KKK.'], dict(K='#140c10', A='#c87830', W='#fff0c8'), 12) if n == 'elephant' else None)
B.heart('#fffbe0', '#ffd060', '#ff7a24', '#7a1c14', 46)
B.done(['elephant', 'gun', 'barrel', 'crew'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['170,50', '220,90', '385,20'])])
