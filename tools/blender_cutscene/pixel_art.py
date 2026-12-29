# python pixel_art.py RAW OUT.mp4 [cuts] [every] : Blender frames in, pictures that behave like drawn pixel art out.
# A shrunk video gives itself away by smooth motion, soft in-between shades, dither fuzz and pixels that flicker. So here:
#  - a new drawing only every 2nd frame (7.5 a second), like hand animation   - no soft glow, vignette or dither
#  - each patch is flattened to one color with a clean edge                   - about 24 colors a shot, small accents kept
#  - a dark line where a shape stands in front of something lighter            - a pixel keeps its color until it really changes
import os, sys; import pixel_film as F; from pixel_film import *
STEP = int(os.environ.get('STEP', 2)); NC = int(os.environ.get('NC', 24)); HOLD = float(os.environ.get('HOLD', 13)); STEPS = np.log(1.36); WT = np.array([.9, 1.15, .8]) ** .5
def flat(x, r):      # Kuwahara: every pixel takes the average of its calmest neighbouring corner, which leaves flat patches and hard edges
    n = r + 1; m = nd.uniform_filter(x, (n, n, 1), mode='nearest'); q = nd.uniform_filter(x ** 2, (n, n, 1), mode='nearest'); v = (q - m ** 2).sum(-1); lo, hi = n // 2, n - 1 - n // 2; best = np.full(v.shape, 1e18); o = x.copy()
    for dy in (hi - r, lo):
        for dx in (hi - r, lo):
            a = nd.shift(v, (-dy, -dx), order=0, mode='nearest') if dy or dx else v; b = nd.shift(m, (-dy, -dx, 0), order=0, mode='nearest') if dy or dx else m; k = a < best - 1e-6; best = np.where(k, a, best); o[k] = b[k]
    return o
def sharp(raw, s, f):      # one art pixel belongs to one thing: whatever owns most of its 3x3 block (thin ropes count extra) gives it its color
    a = np.asarray(Image.open(f'{raw}/{s}_{f:04d}.png').convert('RGB'), float) / 255; cut_ = lambda z: z.reshape(H, K, W, K, *z.shape[2:]).swapaxes(1, 2).reshape(H, W, K * K, *z.shape[2:]); q = np.asarray(Image.open(f'{raw}/{s}_{f:04d}_id.png').convert('RGB'), float) / 255 * 63; B = cut_((np.round(q[..., 0]) + 64 * np.round(q[..., 1])).astype(int)); C = cut_(a); w = np.where((B >= 3800) & (B < 4000), 2.1, np.where(B >= 4093, 1.0, 1.05)); v = ((B[..., None] == B[..., None, :]) * w[..., None, :]).sum(-1).argmax(-1); I = np.take_along_axis(B, v[..., None], 2)[..., 0]; k = (B == I[..., None])[..., None]; return (C * k).sum(2) / k.sum(2), I
def spread(x, m):      # carry the colors inside a mask outward, so smoothing near an edge does not pull in what is on the other side
    if m.all() or not m.any(): return x
    j = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); return x[j[0], j[1]]
def calm(x, m, n):
    y = spread(x, m)
    for k in n: y = np.stack([nd.median_filter(y[..., c], k, mode='nearest') for c in range(3)], -1)
    return y
def within(x, I):      # average with the neighbours that belong to the same thing
    t, c = x.copy(), np.ones(I.shape)
    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)): k = np.roll(I, (a, b), (0, 1)) == I; t += np.roll(x, (a, b), (0, 1)) * k[..., None]; c += k
    return t / c[..., None]
TINT = {'s1': (1.18, (.96, 1.0, 1.06)), 's2': (1.12, (1.03, 1, .98)), 's3': (1.15, (1, 1, 1)), 's4': (1.10, (1.02, 1, .97)), 's5': (1.12, (1, 1, 1))}
def base(raw, s, f):
    n, gam, bl, wh, sat, bf, bs, sh, hi, fi, fo = SHOTS[s[:2]]; gam, bl, wh = {'s1a': (.84, .12, .68), 's1b': (.80, .03, .78)}.get(s, (gam, bl, wh)); a, I = sharp(raw, s, f)
    x = np.clip((a - bl) / (wh - bl), 0, 1) ** gam; g = x.mean(-1, keepdims=True); x = g + (x - g) * sat * TINT[s[:2]][0]; x = x + (rgb(sh) / 255 - .1) * .22 * (1 - g) ** 3; x = np.clip(x * (1 + (rgb(hi) / 255 - 1) * g) * TINT[s[:2]][1], 0, 1) * 255
    sky, sea, folk = I == 0, I == 4095, (I > 0) & (I < 2048); thing = (I >= 2048) & (I < 3800); y = np.where(thing[..., None], within(x, I), x)
    if sky.any(): y[sky] = calm(x, sky, (7, 9))[sky]
    if sea.any(): y[sea] = calm(x, sea, (3, 5))[sea]
    l = y.mean(-1) + 6; q = np.exp(np.round(np.log(l) / STEPS) * STEPS); k = thing | folk; y[k] = (y * (q / l)[..., None])[k]      # few flat shades on every solid thing
    e = np.zeros((H, W), bool); g = y.mean(-1); cnt = np.bincount(I.ravel(), minlength=4096); big = cnt[I] > 40
    for ax in (0, 1):
        for d in (1, -1): J = np.roll(I, d, ax); G = np.roll(g, d, ax); e |= thing & big & (J != I) & ((J == 0) | (J >= 4095) | ((G - g > 22) & (cnt[J] > 40)))
    y[e] = y[e] * .52 + rgb(sh) * .10
    if folk.any(): y = np.where(folk[..., None], F.crisp(y, np.where(folk, I, 0)), y)
    return np.clip(y, 0, 255), k | (I >= 3800) & (I < 4095), I
def colors(X):      # palette: k-means where rare colors count for more than their area, so a red cross or a lantern keeps its own color
    q = (X.reshape(-1, 3) // 8).astype(int); k, c = np.unique(q[:, 0] * 1024 + q[:, 1] * 32 + q[:, 2], return_counts=True); P = np.stack([k // 1024, k // 32 % 32, k % 32], 1) * 8. + 4; ok = c > len(q) * 2e-5; P, w = P[ok] * WT, c[ok] ** .42; r = np.random.default_rng(1); C = [P[w.argmax()]]
    for _ in range(NC - 1): d = np.min([((P - z) ** 2).sum(1) for z in C], 0); C.append(P[(d * w).argmax()])
    C = np.array(C)
    for _ in range(30): j = ((P[:, None] - C) ** 2).sum(-1).argmin(1); C = np.array([np.average(P[j == i], 0, w[j == i]) if (j == i).any() else C[i] for i in range(len(C))])
    return C / WT
def tidy(ix, on, pal):      # no lonely pixels, except bright sparks
    L = pal.mean(-1)
    for _ in range(2):
        N = np.stack([np.roll(ix, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]); same = (N == ix).sum(0); cnt = (N[:, None] == N[None]).sum(1); m = np.take_along_axis(N, cnt.argmax(0)[None], 0)[0]; ix = np.where((same <= 1) & ~on & (L[ix] - L[m] < 70), m, ix)
    return ix
def agree(ix, m, n):      # inside the sky, take the color most of the patch around it has, so nothing that passed by leaves a trail
    if m.sum() < 400: return ix
    best = np.zeros(ix.shape); o = ix.copy()
    for c in np.unique(ix[m]): v = nd.uniform_filter(((ix == c) & m).astype('f4'), n, mode='nearest'); k = v > best + 1e-6; best = np.where(k, v, best); o[k] = c
    return np.where(m, o, ix)
def near(x, pal): return (((x[..., None, :] - pal) * WT) ** 2).sum(-1)
def cut(args):
    raw, s, out, n0, every = args; N = CUTS[s]; fs = [f for f in range(0, N, STEP) if os.path.exists(f'{raw}/{s}_{f:04d}.png')]; pick = sorted(set(fs[i] for i in np.linspace(0, len(fs) - 1, 9).astype(int)) | ({f for f in fs if 26 <= f <= 32} if s == 's1c' else set())); pal = colors(np.concatenate([base(raw, s, f)[0][20:-20] for f in pick])); prev = was = None; o = []
    for f in fs[::every] if every > 1 else fs:
        x, on, I = base(raw, s, f); d = np.sqrt(near(x, pal)); ix = d.argmin(-1)
        if prev is not None: dp = np.take_along_axis(d, prev[..., None], 2)[..., 0]; ix = np.where((dp < d.min(-1) + HOLD) & (I == was), prev, ix)      # let go at once when something else covers the pixel
        ix = agree(ix, I == 0, 7); prev, was = ix, I; ix = tidy(ix, on, pal); y = pal[ix]
        if s[:2] == 's1': y = pal[near(F.rain(y.copy(), f + 60 * (s == 's1b')), pal).argmin(-1)]
        if s == 's5c': y = F.heroes(y, raw, f)
        for h in range(STEP if every == 1 else 1):
            if f + h < N: finish(y, s, f + h, f'{out}/{n0 + f + h:05d}.png'); o.append(n0 + f + h)
    return o
def words(x, m, y, col, x0=None):      # letters with a solid dark edge all round
    h, w = m.shape; q = (960 - w) // 2 if x0 is None else x0; p = np.pad(m, 4); d = nd.maximum_filter(p, 5) if p.any() else p; d[2:] = np.maximum(d[2:], d[:-2]); d = (d > .4)[..., None]; r = slice(y - 4, y + h + 4), slice(q - 4, q + w + 4); x[r] = np.where(d, np.array([14, 9, 24.]), x[r]); x[y:y + h, q:q + w] = x[y:y + h, q:q + w] * (1 - m[..., None]) + rgb(col) * m[..., None]
def finish(x, S0, f, out):      # fades in a few hard steps, black bars, words
    f += sum(v for c, v in CUTS.items() if c[:2] == S0[:2] and c < S0); s = S0[:2]; n, fi, fo = SHOTS[s][0], *SHOTS[s][-2:]; k = min(1, (f // STEP * STEP + STEP) / fi if fi else 1, (n - f // STEP * STEP) / fo if fo else 1); x = x * np.ceil(k * 4) / 4; b = 20; x[:b] = 0; x[H - b:] = 0; t = x.repeat(K, 0).repeat(K, 1).copy()
    if s in TITLE:
        _, u, a_, b_ = TITLE[s]
        if a_ <= f < b_: m = mask('T' + u); words(t, m, 176, '#ffe2a0'); y = 176 + m.shape[0]; m = mask('S' + u); words(t, m, y, '#f4ecff')
    for c, a_, b_ in CAP[s]:
        if a_ <= f < b_:
            m = mask(c); L = m.shape[0] // 40; tot = (f - a_ + 1) / FPS * 700; y = 488 if c == 'c6' else 474 - 38 * L
            for l in range(L): r = m[l * 40:l * 40 + 40]; c0 = np.where(r.max(0) > 0)[0]; w0, w1 = c0.min(), c0.max() + 1; v = r[:, w0:w1].copy(); v[:, int(max(0, tot)):] = 0; tot -= w1 - w0; words(t, v, y + l * 38, '#fff6e0', (960 - v.shape[1]) // 2)
    Image.fromarray(t.clip(0, 255).astype('uint8')).save(out, compress_level=2)
if __name__ == '__main__':
    raw, out = sys.argv[1:3]; tmp = out + '_px'; os.makedirs(tmp, exist_ok=True); [os.remove(p) for p in glob.glob(tmp + '/*.png')]; only = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != 'all' else list(CUTS); every = int(sys.argv[4]) if len(sys.argv) > 4 else 1; J = []; n = 0
    for c in only: J.append((raw, c, tmp, n, every)); n += CUTS[c]
    with ProcessPoolExecutor(6) as ex: print(sum(map(len, ex.map(cut, J))), 'frames')
    if out.endswith('.mp4'): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png', '-vf', 'scale=1920:1080:flags=neighbor', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-tune', 'animation', '-pix_fmt', 'yuv420p', out], check=True)
