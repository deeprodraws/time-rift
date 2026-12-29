from pix import *
B = Chunky('ch9', sys.argv[1], 8)
# a sick yellow-green evening, low cloud over the harbour
t = np.clip(yy / 114, 0, 1); st = [(0, '#1c3034'), (.38, '#345450'), (.66, '#6c8468'), (.86, '#bcb878'), (1, '#e8d890')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 150, 92
d = np.hypot(xx - sx, (yy - sy) * 1.2); sky += np.exp(-d / 60)[..., None] * np.array([50, 46, 6]); dk = np.clip(12.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fcf4bc') * dk
f = fbm(W, H, 130, 15, 91) * .62 + fbm(W, H, 40, 9, 92) * .38; den = np.clip((f - .47 + (50 - yy) / 420) * 5, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, -2, 0)) * 11 + .35, 0, 1)[..., None]; cl = hexc('#28403e') * (1 - lit) + hexc('#d8cc88') * lit; sky = sky * (1 - den * .82) + cl * den * .82
B.land(sky, (104, 132, 108))
B.big('ship', 1.05, 0.86, '#101a1c', mist=smoke(16, wide=480, spots=[(236, 100, -52, 26, 9, 10, 24), (300, 98, -30, 24, 6, 8, 20)], cols=('#4c5c40', '#6c7c4c', '#94a45c'), k=.6))
B.big('rat', 1.2, 0.82, '#101a1c', eyes=('eye', ['....KK', '..KKYK', '.KYYPK', '..KKK.'], dict(K='#14100f', Y='#e8f868', P='#5c6c18'), 12))
B.big('road', 1.1, 0.86, '#101a1c', eyes=('eye', ['KK', 'KW'], dict(K='#1c1210', W='#f0e4b8'), 3))
B.big('famine', 1.35, 0.74, '#101a1c')
B.heart('#fdffe0', '#e0f070', '#8cb83c', '#2c4c28', 42, seed=9)
B.done(['ship', 'rat', 'road', 'famine'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['330,30', '140,60', '270,60'])])
