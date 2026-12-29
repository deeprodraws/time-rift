from pix import *
B = Chunky('ch14', sys.argv[1], 8)
# a clear winter evening: deep blue overhead, pink frost over the roofs
t = np.clip(yy / 112, 0, 1); st = [(0, '#1c2c5c'), (.34, '#3c5490'), (.62, '#8078b0'), (.84, '#e09ca8'), (1, '#ffd0b0')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 60, 92
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 56)[..., None] * np.array([50, 40, 10]); dk = np.clip(11.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff4d8') * dk
f = fbm(W, H, 120, 9, 141) * .65 + fbm(W, H, 40, 6, 142) * .35; den = np.clip((f - .52) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .4, 0, 1)[..., None]; cl = hexc('#5c5c98') * (1 - lit) + hexc('#ffc0b4') * lit; sky = sky * (1 - den * .7) + cl * den * .7
B.more = dict(hat=1.8, shear=2.5, crown=2, furb=1.6, browh=2, star=3, furhat=1.6, furtop=1.6)
B.land(sky, (140, 140, 184), n=36)
B.big('boyars', 1.06, 0.90, '#1c1838', colours=40)
B.big('tsar', 1.08, 0.90, '#181430', colours=44, eyes=('iris', ['WK'], dict(K='#181020', W='#fff4e8'), 4))
B.big('cossacks', 1.12, 0.84, '#1c1838', colours=40)
B.big('police', 1.14, 0.84, '#141030', colours=40)
B.heart('#fffbe0', '#ffd860', '#f0a040', '#6c3040', 40, seed=14)
B.done(['boyars', 'tsar', 'cossacks', 'police'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['350,10', '190,20', '270,70'])])
