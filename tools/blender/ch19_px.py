from pix import *
B = Chunky('ch19', sys.argv[1], 8)
# late afternoon over the square: violet overhead, peach behind the snow peaks
t = np.clip(yy / 112, 0, 1); st = [(0, '#3c3c74'), (.34, '#6c60a0'), (.62, '#b888ac'), (.84, '#f4b094'), (1, '#ffd8a0')]; sky = np.stack([np.interp(t, [q[0] for q in st], [hexc(q[1])[i] for q in st]) for i in range(3)], -1); sx, sy = 44, 86
d = np.hypot(xx - sx, yy - sy); sky += np.exp(-d / 60)[..., None] * np.array([40, 30, 0]); dk = np.clip(13.5 - d, 0, 1)[..., None]; sky = sky * (1 - dk) + hexc('#fff4c8') * dk
f = fbm(W, H, 110, 11, 191) * .65 + fbm(W, H, 40, 7, 192) * .35; den = np.clip((f - .53) * 6, 0, 1)[..., None]; lit = np.clip((f - np.roll(f, 2, 0)) * 11 + .5, 0, 1)[..., None]; cl = hexc('#9478ac') * (1 - lit) + hexc('#ffd0b8') * lit; sky = sky * (1 - den * .75) + cl * den * .75
B.more = dict(hat=1.8, hatgold=1.6, plume=1.5, sabre=2, star=2, hats=1.5)
B.land(sky, (190, 150, 170), n=40)
B.big('boat', 1.04, 0.94, '#24243c')
B.big('statue', 1.10, 0.86, '#14202c', colours=40)
B.big('riders', 1.10, 0.86, '#24182c', colours=40)
B.big('king', 1.10, 0.86, '#181830', colours=40)
B.heart('#fffbe0', '#ffd860', '#f0a040', '#6c3040', 40, seed=19)
B.done(['boat', 'statue', 'riders', 'king'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['370,5', '260,40', '170,70'])])
