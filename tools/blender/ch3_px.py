from pix import *
B = Chunky('ch3', sys.argv[1], 8); N = 8
have = lambda n, f: n + f'_{f}' if os.path.exists(f'{B.raw}/{n}_{f}.png') else n + '_0'
# night sky, a great pale moon low behind the houses, torn cloud
t = np.clip(yy / 126, 0, 1); st = [(0, '#0a1420'), (.4, '#12303a'), (.75, '#2c5a56'), (1, '#7aa07c')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); mx, my, mr = 338, 54, 33
d = np.hypot(xx - mx, yy - my); sky += np.exp(-d / 46)[..., None] * np.array([70, 96, 66]); f = fbm(W, H, 110, 13, 15) * .7 + fbm(W, H, 36, 6, 16) * .3; den = np.clip((f - .50) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 3, 0)) * 8 + .3, 0, 1)[..., None] * np.exp(-d / 110)[..., None]
cl = hexc('#10222c') * (1 - lit) + hexc('#a8d4a4') * lit; sky = sky * (1 - den * .8) + cl * den * .8; crater = fbm(W, H, 14, 12, 8)[..., None]; moon = np.where(crater > .55, hexc('#d2e6b4'), hexc('#eef8d0')); m = np.clip(mr - d + .5, 0, 1)[..., None]; sky = sky * (1 - m) + (moon * (1 - .35 * den) + 0) * m
r = np.random.default_rng(5)
for _ in range(50): i, j = r.integers(18, 70), r.integers(60, 470); sky[i, j] += (d[i, j] > 44) * 90 * (1 - den[i, j])
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    a = B.load('town_0')[1]; c = grade(np.minimum(c, 245), 1.0, 1.0, 1.0); lum = c @ [.3, .59, .11]; warm = np.clip((c[..., 0] - c[..., 2] - 70) / 60, 0, 1)[..., None]
    far = np.clip(1 - np.abs(yy - 122) / 60, 0, 1)[..., None] * np.clip(1 - np.abs(xx - 270) / 190, 0, 1)[..., None] * .55; street = (yy > 128)[..., None]
    c = c * (.70 + .3 * warm); c = np.where(street, c * .92, c * (1 - far * (1 - warm)) + np.array([70, 116, 100]) * far * (1 - warm)); back = sky * (1 - a[..., None]) + c * a[..., None]
    hz = np.exp(-((yy - 124) / 9.) ** 2)[..., None] * .55; back = back * (1 - hz) + np.array([116, 160, 126]) * hz; return back
B.land(sky, mist=0, far=0, n=40, after=B.full(over), name='town_0')
for n, lift, gm in (('rider', 1.35, .76), ('horse', 1.18, .84), ('bell', 1.45, .74), ('rats', 1.35, .84)): B.big(n, lift, gm, '#0b1218', fade=9 if n in ('rider', 'rats') else 20, eyes={'horse': ('eye', ['.KKK', 'KGLK', '.KK.'], dict(K='#06100e', G='#8cf060', L='#f0ffc0'), 6), 'rider': ('socket', ['KK', 'GK'], dict(K='#0a1210', G='#a8ff70'), 24), 'rats': ('eye', ['R'], dict(R='#ff6a48'), 2)}.get(n))
# a low sick mist that creeps along the stones and loops
A = np.tile(fbm(240, H, 60, 15, 31), (1, 4)); C = np.tile(fbm(240, H, 60, 15, 32), (1, 4)); F = []
for f in range(N): w = f / N; n1 = np.roll(A, f * 2, 1)[:, :W] * (1 - w) + np.roll(A, (f - N) * 2, 1)[:, :W] * w; n2 = np.roll(C, -f * 2, 1)[:, :W] * (1 - w) + np.roll(C, (N - f) * 2, 1)[:, :W] * w; g = np.clip((n1 * .6 + n2 * .4 - .40) * 2.6, 0, 1) * np.clip((yy - 134) / 14, 0, 1) * np.clip((xx - 40) / 160 + .25, 0, 1); F.append((np.broadcast_to(np.array([150, 190, 140.]), (H, W, 3)) * (.75 + .35 * n1[..., None]), g * .46))
B.strip('mist', F, None, 6, 0, alpha=True)
B.blocky('mist')
B.heart('#fbffe0', '#c8f078', '#5ca848', '#16402c', 46)
B.done(['rider', 'heart', 'horse', 'bell', 'rats', 'mist'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['285,18', '240,50', '200,98'])], (340, 74))
