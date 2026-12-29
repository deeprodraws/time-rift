# python pack_opening.py RAW OUT [shot] : storm, cape, deck and market renders -> 240x135 art pixels, one small set of colours each, one sheet each
import sys, glob, json, os, numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.cluster.vq import kmeans2; from concurrent.futures import ProcessPoolExecutor
W, H, C = 240, 135, 16; B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; BY = np.tile(B, (34, 60))[:H, :W]; wt = np.sqrt([.9, 1.5, .8])
#            intro, loop, melt, colours, black, white, gamma, saturation, glow
SHOTS = dict(storm=(38, 0, 0, 32, .07, .60, .98, 1.3, .4), cape=(57, 36, 6, 36, .04, .90, .88, 1.18, .34), deck=(0, 48, 8, 32, .01, .78, .82, 1.15, .4), market=(28, 84, 8, 40, .05, .90, .92, 1.22, .28))
def load(p, bl, wh, gm, sat, gl):
    a = np.asarray(Image.open(p).convert('RGB'), float) / 255; b = np.clip(a - .78, 0, 1) / .22; s = b.reshape(H, 4, W, 4, 3).mean((1, 3)); glow = nd.gaussian_filter(s, (1.6, 1.6, 0)) * .1 + nd.gaussian_filter(s, (8, 8, 0)) * gl
    x = a.reshape(H, 4, W, 4, 3).mean((1, 3)); x = 1 - (1 - x) * (1 - np.clip(glow, 0, 1)); x = np.clip((x - bl) / (wh - bl), 0, 1) ** gm; g = x.mean(-1, keepdims=True); x = g + (x - g) * sat; x = x + .55 * (x - nd.gaussian_filter(x, (.9, .9, 0))); return np.clip(x, 0, 1) * 255
def rain(x, f):
    for n, ln, sp, al in ((70, 5, 17, .30), (32, 9, 25, .45)):
        r = np.random.default_rng(n); X, Y, S = r.random(n) * 300, r.random(n) * 165, r.uniform(.85, 1.15, n)
        for i in range(n):
            y0 = (Y[i] + f * sp * S[i]) % 165 - 15; x0 = (X[i] - f * sp * .42 * S[i]) % 300 - 30
            for k in range(ln):
                p, q = int(y0 + k), int(x0 - k * .42)
                if 0 <= p < H and 0 <= q < W: x[p, q] = x[p, q] * (1 - al) + np.array([190, 215, 220]) * al
    return x
def pack(job):
    RAW, OUT, n = job; IN, LOOP, X, COL, *g = SHOTS[n]; F = [load(p, *g) for p in sorted(glob.glob(f'{RAW}/{n}_*.png'))]; assert len(F) == IN + LOOP + X, (n, len(F))
    for i in range(X): k = (i + 1) / (X + 1); F[IN + i] = F[IN + LOOP + i] * (1 - k) + F[IN + i] * k
    F = F[:IN + LOOP]; F = [rain(f, i) for i, f in enumerate(F)] if n == 'storm' else F
    pts = np.concatenate([f.reshape(-1, 3)[i % 11::11] for i, f in enumerate(F[::5])]) * wt; P = kmeans2(pts.astype('f'), COL, 25, minit='++', seed=3)[0]; P8 = np.clip(P / wt, 0, 255).round().astype('u1'); S = np.zeros((-(-len(F) // C) * H, C * W), 'u1'); Q = []
    for i, x in enumerate(F):
        a = ((((x + BY[..., None] * 9) * wt)[:, :, None] - P) ** 2).sum(-1).argmin(-1).astype('u1'); m = np.stack([np.roll(a, s, ax) for ax in (0, 1) for s in (1, -1)]); lone = (m != a).all(0) & (m[2] == m[3]) & (np.abs(P8[a].astype(int) - P8[m[2]]).sum(-1) < 90); a[lone] = m[2][lone]; S[i // C * H:i // C * H + H, i % C * W:i % C * W + W] = a; Q.append(P8[a].astype(int))
    im = Image.fromarray(S, 'P'); im.putpalette(P8.tobytes()); im.save(f'{OUT}/{n}.png', optimize=True); d = [np.abs(Q[i + 1] - Q[i]).mean() for i in range(IN, len(Q) - 1)]
    print(n, len(F), 'frames', im.size, os.path.getsize(f'{OUT}/{n}.png') // 1024, 'KB', 'loop change %.1f to %.1f, join %.1f' % (min(d), max(d), np.abs(Q[IN] - Q[-1]).mean()) if LOOP else ''); return n, dict(w=W, h=H, n=len(F), intro=IN)
if __name__ == '__main__':
    RAW, OUT = sys.argv[1:3]; want = sys.argv[3:] or list(SHOTS); J = f'{OUT}/opening.json'; info = json.load(open(J)) if os.path.exists(J) else {}
    with ProcessPoolExecutor(4) as ex: info.update(dict(ex.map(pack, [(RAW, OUT, n) for n in want])))
    json.dump(info, open(J, 'w'))
