from pix import *
B = Chunky('ch4', sys.argv[1], 8); N = 8
have = lambda n, f: n + f'_{f}' if os.path.exists(f'{B.raw}/{n}_{f}.png') else n + '_0'
# a heavy evening sky with a storm building over the sea
t = np.clip(yy / 114, 0, 1); st = [(0, '#1c1738'), (.35, '#3a2656'), (.62, '#74416c'), (.84, '#c8686a'), (1, '#f6a874')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 96, 104
d = np.hypot(xx - sx, (yy - sy) * 1.3); sky += np.exp(-d / 60)[..., None] * np.array([90, 60, 20]); f = fbm(W, H, 90, 26, 25) * .6 + fbm(W, H, 34, 12, 26) * .4; den = np.clip((f - .44 + (40 - yy) / 260) * 4.5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -3, 0)) * 10 + .30, 0, 1)[..., None] * np.clip(.35 + np.exp(-d / 170), 0, 1)[..., None]
cl = hexc('#251c42') * (1 - lit) + hexc('#e88a78') * lit; sky = sky * (1 - den * .88) + cl * den * .88
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    raw, a = B.load('land_0'); c = c * .3 + raw * .7; c = grade(np.minimum(c, 248), 1.08, 1.05, .95); far = np.clip((126 - yy) / 40, 0, 1)[..., None] * .36; c = c * (1 - far) + np.array([150, 92, 118]) * far; back = sky * (1 - a[..., None]) + c * a[..., None]
    sea = (a > .5) & (yy > 112) & (xx < 270) & (c[..., 2] > c[..., 0] * .9); gl = np.exp(-((xx - sx) / (14 + (yy - 112) * 1.1)) ** 2) * sea; back += (gl * (.35 + .65 * (fbm(W, H, 16, 2.2, 7) > .5)))[..., None] * np.array([120, 66, 30]); hz = np.exp(-((yy - 113) / 4.) ** 2)[..., None] * .4 * (xx < 275)[..., None]; back = back * (1 - hz) + np.array([246, 170, 130]) * hz
    rail = (np.abs(xx - 274) < 20) & (np.abs(yy - 110) < 18) & (back[..., 2] > 100); back = np.where(rail[..., None], back * [.62, .62, .74], back)      # the stone railing sits back in the dusk
    return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='land_0')
for n, lift, gm in (('khan', 1.12, .88), ('throne', 1.15, .85), ('army', 1.02, .90), ('fleet', 1.3, .84)): B.big(n, lift, gm, '#1a0e22', pop=1.15 if n == 'khan' else 1.4, eyes=('iris', ['KKK', 'WKW'], dict(K='#1c1018', W='#fff0dc'), 4) if n == 'khan' else None)
B.heart('#fffbe0', '#ffd878', '#e88a3c', '#6a2434', 40)
B.done(['throne', 'khan', 'fleet', 'army'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['350,14', '150,70', '270,98'])])
