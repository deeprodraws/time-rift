from pix import *
B = Chunky('ch1', sys.argv[1], 8); N = 8
have = lambda n, f: n + f'_{f}' if os.path.exists(f'{B.raw}/{n}_{f}.png') else n + '_0'
def over(c):      # this chapter's own light and weather, laid over the big-pixel land
    raw, a = B.load('cave_0'); c = c * .35 + raw * .65; c = grade(np.minimum(c, 235), 1.12, .95, 1.12); glow = np.exp(-(np.hypot(xx - 14, (yy - 140) * 1.2) / 120) ** 1.3)[..., None]; c = c * (.62 + .75 * glow); c = c * (1 - .25 * np.clip((40 - yy) / 40, 0, 1))[..., None] + glow * np.array([26, 8, -6])
    # old paintings on the back wall: red and soot-black, soaked into the stone
    pic = np.zeros((H, W)); blk = np.zeros((H, W))
    def beast(x, y, s, t):
        P = [(0, 0), (4, -5), (9, -6), (14, -9), (22, -9), (34, -7), (40, -5), (42, 2), (41, 14), (38, 14), (37, 5), (34, 4), (34, 14), (31, 14), (30, 5), (18, 5), (17, 14), (14, 14), (13, 4), (11, 14), (8, 14), (9, 2), (4, 3)]
        from PIL import ImageDraw; im = Image.new('L', (W * 3, H * 3)); d = ImageDraw.Draw(im); d.polygon([((x + p * s) * 3, (y + q * s) * 3) for p, q in P], fill=255); d.line([((x + 3 * s) * 3, (y - 5 * s) * 3), ((x - 1 * s) * 3, (y - 12 * s) * 3), ((x + 2 * s) * 3, (y - 15 * s) * 3)], fill=255, width=4); d.line([((x + 41 * s) * 3, (y - 4 * s) * 3), ((x + 46 * s) * 3, (y + 5 * s) * 3)], fill=255, width=3); t += np.asarray(im.resize((W, H), Image.BOX), float) / 255
    beast(52, 60, 1.35, pic); beast(128, 58, 1.0, blk); beast(48, 98, .7, blk); beast(186, 46, .75, pic); beast(176, 82, .6, blk)
    from PIL import ImageDraw
    im = Image.new('L', (W * 3, H * 3)); d = ImageDraw.Draw(im)
    for x, y in ((112, 104), (122, 106), (132, 103), (144, 105)): x *= 3; y *= 3; d.ellipse((x - 4, y - 26, x + 4, y - 18), fill=255); d.line((x, y - 18, x, y - 6), fill=255, width=5); d.line((x, y - 6, x - 6, y + 6), fill=255, width=4); d.line((x, y - 6, x + 6, y + 6), fill=255, width=4); d.line((x - 8, y - 8, x, y - 15, x + 9, y - 17), fill=255, width=3); d.line((x + 9, y - 30, x + 9, y + 6), fill=255, width=2)
    blk += np.asarray(im.resize((W, H), Image.BOX), float) / 255
    wear = np.clip(fbm(W, H, 9, 9, 4) * 2.6 - .10, 0, 1); p = np.clip(pic, 0, 1)[..., None] * (wear * .9)[..., None]; q = np.clip(blk, 0, 1)[..., None] * (wear * .9)[..., None]
    c = c * (1 - p) + c * np.array([1.25, .42, .26]) * p; c = c * (1 - q) + c * np.array([.20, .14, .14]) * q
    return c
B.land(np.zeros((H, W, 3)), mist=0, far=0, n=40, after=B.full(over), name='cave_0')
for n, lift, hi in (('bull', 1.32, .92), ('horns', 1.1, 1.0), ('field', 1.55, .95), ('village', 1.35, .95)): B.big(n, lift, .82 if n == 'bull' else .76, '#1a0e14', eyes=('eye', ['.KKK.', 'KFWFK', '.KKK.'], dict(K='#140a0c', F='#ffa830', W='#fff0b0'), 8) if n == 'bull' else None, hi=hi, tint=(1.03, 1.0, .74) if n == 'bull' else (1, 1, 1))
# the fire: tongues of flame that rise, thin and break off
F = []; cx, by = 11, 152; ramp = [hexc(h) for h in ('#6a1c14', '#c43a14', '#ff7a1e', '#ffb83c', '#fff0a8')]
nz = np.tile(fbm(64, 160, 13, 22, 21), (2, 8))[:, :W]
for f in range(N):
    y = by - yy; n1 = np.roll(nz, -int(f * 20), 0)[:H] if True else 0; w_ = 17 * (1 - np.clip(y / 46, 0, 1)) ** .75; dx = np.abs(xx - cx - 3.0 * np.sin(y / 9 - f * 2 * np.pi / N) * np.clip(y / 30, 0, 1)); g = np.clip(1 - dx / np.maximum(w_, .1), 0, 1) * 1.25 + (n1 - .55) * 1.25 - y / 90; g[(y < 0) | (y > 46) | (np.abs(xx - cx) > 22)] = 0; k = np.clip((g - .12) * 6.2, 0, 4.99).astype(int); F.append((np.array(ramp)[k], np.where(g > .12, 1., 0)))
B.strip('fire', F, None, 5, 0, speck=2)
B.blocky('fire')
B.heart('#fffbe0', '#ffd36a', '#ff8a2a', '#7a2a14', 44)
B.done(['bull', 'field', 'village', 'horns', 'fire'], [tuple(map(int, z.split(','))) for z in (sys.argv[2:] or ['225,20', '290,10', '350,20'])])
