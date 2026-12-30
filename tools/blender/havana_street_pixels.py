# Redraws the street render as pixel art, the way the boss fights do (their pix.py): every material has a few flat colors picked by hand,
# dark lines part one thing from the next, small things win their pixel, no stray pixels. The wet road is painted here, with no render at all.
#   python havana_street_pixels.py IN OUT.png [night|day|cars]          reads IN_lit.png, IN_id.png, IN.json
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; MODE = sys.argv[3] if len(sys.argv) > 3 else 'night'; H = 270; W = Image.open(IN + '_id.png').width * H // Image.open(IN + '_id.png').height; GAPS = [375, 922, 1619]; hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float); RP = lambda s: np.array([hx(h) for h in s.split()])
RAMP = dict(teal=RP('12324a 1c5464 2c8480 58b498'), coral=RP('3c2044 78304c b85050 e4845c'), yellow=RP('40304c 805450 bc8850 e8bc64'), trim=RP('44486c 7c84a0 bcc0b8 f4ecd0'), stone=RP('1c2c48 30486050 48687c 6c9094'.replace('30486050', '304860')), dark=RP('0a1220 121e30'), iron=RP('0c1424 1c2c44 4c6c84'),
            shut=RP('10303c 1c5450 388870'), shutb=RP('18264c 28447c 4c78b0'), door=RP('241828 4c2c30 7c4838'), warm=RP('ffc860 ffe08c'), dim=RP('b8603c e08c48'), glass=RP('102840 1c4c68 64a8b8'), chrome=RP('34486c 7c9cb4 d0e4e4 ffffff'), tire=RP('080c18 182438'), white=RP('8090a8 f0f0e4'), red=RP('541434 9c1c3c c82c38 c82c38 ec4c48'),
            sky=RP('1c4470 2c78a4 4cacc8 4cacc8 a8ecec'), cream=RP('74748c b8b4a8 f4e8c4 fffce4'), tail=RP('ff5040'), pink=RP('ff4c8c ffb4cc'), cyan=RP('3ce8e0 c0fff4'), globe=RP('ffd880 fff8d8'), poster=RP('c8b890'), roof=RP('1c2c48 2c4460 486884'), ink=RP('b01c38'), body=RP('202430'), rose=RP('3c2450 704070 b06488 e49ca4'), blue=RP('1c2450 304c84 4c7cb0 8cb8d4'), lime=RP('3c4468 6c7898 a4acb4 dcdcc8'))
for m, q in (('teal', .34), ('coral', .32), ('yellow', .38), ('trim', .36), ('rose', .36), ('blue', .3), ('lime', .34), ('shut', .2), ('shutb', .2), ('stone', .2)): RAMP[m] = RAMP[m] * (1 - q) + hx('1c3458') * q      # it is night
if MODE == 'day': RAMP.update(teal=RP('2c7c78 3ca08c 54b89c 78d0b0'), coral=RP('a8484c cc5c50 e47c5c f49868'), yellow=RP('b07848 d89848 ecb858 f8d078'), rose=RP('b06088 d0789c e898ac f4b0b8'), blue=RP('4c70b0 6490cc 7cace0 98c4ec'), lime=RP('b8a898 dccdb4 f4e8cc fffcec'), trim=RP('a89c98 d8ccb4 f8ecd0 fffce8'),
    stone=RP('7c7880 a89c98 ccbcac e8dcc8'), glass=RP('487c98 84c0d0 d0f0f0'), warm=RP('e8d0a0 f8ecc8'), dim=RP('a87c64 c89c78'), roof=RP('98605c b87c68 d8a080'), dark=RP('3c3444 544858'), body=RP('54403c'), shut=RP('2c7064 48988c 78c4b0'), shutb=RP('3c5c98 5c84c0 90b4e0'), iron=RP('2c3044 4c5468 8890a0'), door=RP('60403c 8c5c48 b88464'), globe=RP('e8dcc8 fff8e8'))
LINE = {'warm': None, 'globe': None, 'pink': None, 'cyan': None, 'tail': None, 'ink': None}; KEEP = dict(iron=2.4, pink=4, cyan=3, globe=2.5, tail=4, red=1.5, chrome=2.2, white=1.6, shut=1.3, shutb=1.3)
L = np.asarray(Image.open(IN + '_lit.png').convert('RGBA'), float); I = np.asarray(Image.open(IN + '_id.png').convert('RGBA'), float); who = {int(k): v for k, v in json.load(open(IN + '.json')).items()}; k = L.shape[0] // H
ids = (np.rint(I[..., 0] / 5) + 50 * np.rint(I[..., 1] / 5) + 2500 * np.rint(I[..., 2] / 5)).astype(int); ids[I[..., 3] < 128] = 0; cut = lambda z: z.reshape(H, k, W, k).swapaxes(1, 2).reshape(H, W, k * k)
B = cut(ids); G = cut(L[..., :3] @ np.array([.35, .5, .15])); top = max(who) + 1; size = np.bincount(ids.ravel(), minlength=top).astype(float); kw = np.array([KEEP.get(who.get(i), 1) for i in range(top)])
votes = (B[..., None] == B[..., None, :]).sum(-1) * kw[B] * (1 + 60 / (60 + size[B] / k / k)); win = votes.argmax(-1); T = np.take_along_axis(B, win[..., None], 2)[..., 0]; same = B == T[..., None]; lum = (G * same).sum(2) / same.sum(2); mat = np.array([who.get(i, '') for i in range(top)])[T]
# flat patches instead of fades
q = []
for oy in (-1, 1):
    for ox in (-1, 1): u = lambda z: nd.uniform_filter(z, 3, origin=(oy, ox)); q.append((u(lum), u(lum * lum) - u(lum) ** 2))
flat = np.take_along_axis(np.stack([a for a, _ in q]), np.stack([b for _, b in q]).argmin(0)[None], 0)[0]; area = np.bincount(T.ravel(), minlength=top); lum = np.where(area[T] > 120, flat, lum)
out = np.zeros((H, W, 3)); step = np.zeros((H, W), int)
for m, R in RAMP.items():
    s = mat == m
    if not s.any(): continue
    lo, hi = np.percentile(lum[s], (4, 96)); step[s] = np.clip((lum[s] - lo) / max(hi - lo, 12) * len(R), 0, len(R) - 1).astype(int)
for _ in range(2):                                              # a lone pixel joins its neighbours
    n = np.stack([np.roll(step, a, x) for x in (0, 1) for a in (1, -1)]); nt = np.stack([np.roll(T, a, x) for x in (0, 1) for a in (1, -1)]); lone = ((n != step) | (nt != T)).all(0) & ((nt == T).sum(0) >= 2); step = np.where(lone, np.roll(step, 1, 0) * (np.roll(T, 1, 0) == T) + step * (np.roll(T, 1, 0) != T), step)
for m, R in RAMP.items(): s = mat == m; out[s] = R[step[s]]
big = area[T] > 26; glow = np.isin(mat, list(LINE)); on = T > 0; e = np.zeros((H, W), bool); Y = out.mean(-1)
for ax in (0, 1):
    for g in (1, -1): r = lambda z: np.roll(z, g, ax); e |= on & r(on) & big & r(big) & ~glow & (T != r(T)) & ((Y < r(Y)) | ((Y == r(Y)) & (g > 0)))
out[e] = out[e] * .5 + np.array([5, 4, 14]); al = on.copy()
if MODE == 'cars':                                              # one car, four paints, side by side; a dark outline, no road
    ys, xs = np.where(on); a, b, c, d = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; sh = []
    for R in ('541434 9c1c3c c82c38 c82c38 ec4c48', '1c4470 2c78a4 4cacc8 4cacc8 a8ecec', '684030 a87838 dcac4c dcac4c fce48c', '1c4c44 2c7c60 50b080 50b080 a8e4b0'):
        p = out.copy(); s = mat == 'red'; p[s] = RP(R)[step[s]]; p[e] = p[e] * .5 + np.array([5, 4, 14]); r = nd.binary_dilation(on) & ~on; p[r] = (8, 18, 28); sh.append(np.dstack([p, (on | r) * 255])[c:d, a:b])
    o = np.concatenate(sh, 1).clip(0, 255).astype(np.uint8); Image.fromarray(o, 'RGBA').save(OUT, optimize=True); print('car', b - a, d - c); sys.exit()
# the road: dark wet stones. Lights above stand in it upside down, broken into short level dashes
y0, y1 = 154, 251; rg = np.random.default_rng(3); road = RP('8c7c84 a08c8c b09c94 c8b4a4') if MODE == 'day' else RP('101c34 142440 1a2e4c 243c5c'); src = out.copy(); srcg = on.copy()
for y in range(y0, y1):
    v = (y - y0) / (y1 - y0); row = (y - y0) // 6; off = (row * 7) % 16
    for x in range(W):
        if mat[y, x]: continue
        st = np.random.default_rng(row * 997 + (x + off) // 16).random(); c = road[1 if st < .55 else 2 if st < .9 else 0]; j = (y - y0) % 6 == 5 or (x + off) % 16 == 0; c = road[0] if j else road[3] if (y - y0) % 6 == 0 and st > .7 else c
        # dashes: each is 4 to 12 wide, on lines two apart, thinner with distance
        cell = np.random.default_rng(y * 31 + (x + y * 5) // 8).random(); wob = int(np.sin(y * .9) * 2); sy = int(y0 - 3 - (y - y0) * 1.5)
        if MODE == 'night' and (y - y0) % 3 != 2 and cell > .2 + v * .55:
            if 0 <= sy and on[sy, (x + wob) % W]:
                p = src[sy, (x + wob) % W]; w = p.max()
                if w > 205: c = road[1] * .42 + p * .58
                elif w > 120: c = road[1] * .74 + p * .26
            dm = min(abs(x + wob - g) / ((44 if g > 1500 else 28) + v * 16) for g in GAPS)
            if dm < 1 and cell > .15 + dm * .75: c = hx('fff4cc') if dm < .35 and cell > .62 else hx('a8d8c0') if dm < .7 else hx('5490a0')
        out[y, x] = c; al[y, x] = True
NEAR = RP('fff0d8 d8c4b0 6c5c68 a89490 c0aca0 b8a49c') if MODE == 'day' else RP('8ca8ac 4c6c80 0c1830 16283c 24405a 1c344c')
for y in range(y1, H):                                         # the near walk: a pale kerb and big slabs, in our own shadow
    for x in range(W): out[y, x] = NEAR[0 if y == y1 else 1 if y < y1 + 3 else 2 if y == y1 + 3 else 3 if (x + (y - y1) // 2) % 40 == 0 else 4 if (x + (y - y1) // 2) % 40 == 1 else 5]; al[y, x] = True
for y in range(120, y0):                                        # paving slabs in the walk, only a shade darker
    s = (mat[y] == 'stone') & on[y] & ((np.arange(W) + y // 2) % 19 == 0) & (area[T[y]] > 3000); out[y, s] = out[y, s] * .8
out[~al] = 0; al = al & True; o = np.dstack([out.clip(0, 255), al * 255]).astype(np.uint8); Image.fromarray(o, 'RGBA').save(OUT, optimize=True); print('colors', len(np.unique(o.reshape(-1, 4), axis=0)))
