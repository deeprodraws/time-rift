# Redraws the Berlin house as pixel art, the boss-fight way (see havana_street_pixels.py): a few flat colors per material picked by hand, dark lines
# between things, no stray pixels. The cobbles, the bare bricks and the long evening light on the street are painted here.
#   python berlin_pixels.py IN OUT.png            the still
#   python berlin_pixels.py IN OUT_DIR game       berlin-base.png (all windows shut, no wall), berlin-parts.png (open window, open window with a
#                                                 gable, bricks), berlin-wall.png (the wall alone, so that it can fall)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; H = 270; W = Image.open(IN + '_id.png').width * H // Image.open(IN + '_id.png').height; hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float); RP = lambda s: np.array([hx(h) for h in s.split()])
RAMP = dict(plaster=RP('3c2850 60406c 94587c c47c80'), base=RP('2c2044 4c3860 74506c a06c70'), trim=RP('50406c 84688c c49c9c f4d0ac'), brick=RP('44203c 64303f 844048 a45850'), mortar=RP('4c3454 74546c'), frame=RP('5c5080 a494ac f8e4cc'), glass=RP('2c2c58 4c4c80 f09870'), warm=RP('ffd070 ffe49c'), dim=RP('b8603c d88448'),
            dark=RP('1c1434 2c2044'), iron=RP('180f2c 3c2c4c 8c5c64'), door=RP('30203c 5c3848 8c5450'), leaf=RP('2c4048 4c6c50 88944c'), flower=RP('c03c4c f87858'), concrete=RP('443c60 6c5c7c 9c8090 e0a88c'), dirt=RP('6c4464 94586c c4746c'), sign=RP('e8c890 f8e0ac'), ink=RP('6c2438'), globe=RP('ffe8a8 fffce0'), roof=RP('2c2044 5c3854 a0605c'))
LINE = {'warm': None, 'globe': None, 'ink': None}; KEEP = dict(iron=2.4, globe=3, frame=1.6, brick=1.5, ink=3, flower=2, leaf=1.4)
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

al = on & (mat != ''); rg = np.random.default_rng(6); GAME = len(sys.argv) > 3; WX = [33, 101, 170, 238, 307]; SY = [162, 122, 81]; cell = lambda c, w: (slice(SY[w] - (40 if w == 1 else 37), SY[w] + 5), slice(WX[c] - 31, WX[c] + 31))
if GAME:
    keep = {n: (out[cell(*p)].copy(), mat[cell(*p)].copy()) for n, p in (('open0', (3, 0)), ('open1', (2, 1)), ('shut0', (1, 0)), ('shut1', (3, 1)), ('brick', (4, 0)))}
    for w in range(3):
        for c in range(5): o_, m_ = keep['shut1' if w == 1 else 'shut0']; out[cell(c, w)] = o_; mat[cell(c, w)] = m_
wall = (mat == 'plaster') & (np.arange(W) < 352) & (np.arange(H)[:, None] < 168)
# where the plaster has fallen off: bare bricks with a pale broken edge
for cx, cy, a, b in ((62, 112, 15, 9), (196, 66, 11, 8), (338, 140, 13, 12), (268, 166, 12, 6), (128, 60, 8, 5), (20, 150, 10, 8)):
    n = rg.random(40)
    for y in range(max(1, cy - 2 * b), min(H, cy + 2 * b)):
        for x in range(max(1, cx - 2 * a), min(W, cx + 2 * a)):
            if not wall[y, x]: continue
            t = np.arctan2(y - cy, x - cx); d = np.hypot((x - cx) / a, (y - cy) / b) - .72 - .45 * n[int((t + 3.15) * 3.1) % 20]
            if d < 0: r = y // 3; j = y % 3 == 2 or (x + r % 2 * 3) % 6 == 5; v = (x + r % 2 * 3) // 6 * 7 + r * 3; out[y, x] = hx('5c3450') if j else (hx('8c3c44'), hx('a44c48'), hx('743448'))[v % 3]
            elif d < .16: out[y, x] = hx('d89c90') if y > cy else hx('4c3058')
# the street: rows of small round-topped cobbles, warm where the evening sun reaches past the house
y0 = 213; X_ = np.arange(W)
for y in range(y0, H):
    walk = y < 232; row = (y - y0) // (4 if not walk else 9); hgt = 4 if not walk else 9; wd = 7 if not walk else 26; off = (row % 2) * wd // 2; edge = 318 - (y - y0) * 1.9
    for x in range(W):
        c0 = (x + off) // wd; q = np.random.default_rng(row * 613 + c0 + (999 if walk else 0)).random(); inn = (x + off) % wd; dy = (y - y0) % hgt; sun_ = x > edge + (q - .5) * (6 if walk else 14)
        C_ = (RP('74405c a05c68 b46c6c d8907c') if not walk else RP('7c4860 b87470 c48078 e8a484')) if sun_ else (RP('281c40 34264c 3c2c54 4c3864') if not walk else RP('241a3c 40305c 48365f 5c4874'))
        c = C_[0] if inn == 0 or dy == hgt - 1 else C_[3] if dy == 0 and q > .55 and 1 < inn < wd - 1 else C_[1] if q < .5 else C_[2]
        if y in (231, 230): c = C_[3] if y == 230 else C_[0]
        out[y, x] = c; al[y, x] = True
# rolled barbed wire in front of the wall: loops you can count, with barbs
for cx in range(366, W + 8, 9):
    for q in range(40):
        a = q / 40 * 6.283; x, y = int(round(cx + np.cos(a) * 6.4)), int(round(205 + np.sin(a) * 6.6))
        if 360 <= x < W: out[y, x] = hx('ffd0a0') if -2.6 < a - 6.283 < -.6 or a < .3 else hx('241438'); al[y, x] = True
    for dx, dy in ((-6, -2), (0, -7), (6, 1), (1, 6)):
        if 361 <= cx + dx < W: out[205 + dy, cx + dx] = hx('241438'); out[204 + dy, cx + dx - 1] = hx('241438')
for k, yy in enumerate((153, 157, 162, 168)):                    # strands on the posts
    for x in range(360, W): y = yy + int(np.sin((x - 360) / 37 * np.pi) ** 2 * 2); out[y, x] = hx('2c1838'); al[y, x] = True; al[y - 1, x] |= x % 9 == 0; out[y - 1, x] = hx('2c1838') if x % 9 == 0 else out[y - 1, x]
if GAME:
    yy, xx = np.mgrid[0:H, 0:W]; w = (xx >= 359) & (yy < 213) & (((mat == 'concrete') | ((mat == 'dark') & (yy > 168)) | ((mat == 'iron') & (yy > 146) & (yy < 180) & (T > 0) & (area[T] < 60))) | ((yy >= 197)) | ((yy > 148) & (yy < 172) & (np.abs(out - hx('2c1838')).sum(2) < 1) & al)); save = np.dstack([out * al[..., None], (w & al) * 255])
    Image.fromarray(save[140:214, 356:].clip(0, 255).astype(np.uint8), 'RGBA').save(OUT + '/berlin-wall.png', optimize=True); d = RAMP['dirt']; q = rg.random((H, W)); g = np.where((q < .05)[..., None], d[0], np.where((q > .93)[..., None], d[2], d[1] * .9 + d[2] * .1)); out[w] = g[w]; al |= w
    parts = np.zeros((45, 62 * 3, 4))
    for i, n in enumerate(('open0', 'open1', 'brick')): o_, m_ = keep[n]; h = o_.shape[0]; a_ = (m_ != 'plaster') if n != 'brick' else np.isin(m_, ['brick', 'mortar']); parts[45 - h:, i * 62:i * 62 + 62] = np.dstack([o_ * a_[..., None], a_ * 255])
    Image.fromarray(parts.clip(0, 255).astype(np.uint8), 'RGBA').save(OUT + '/berlin-parts.png', optimize=True); OUT += '/berlin-base.png'
out[~al] = 0; o = np.dstack([out.clip(0, 255), al * 255]).astype(np.uint8); Image.fromarray(o, 'RGBA').save(OUT, optimize=True); print('colors', len(np.unique(o.reshape(-1, 4), axis=0)))
