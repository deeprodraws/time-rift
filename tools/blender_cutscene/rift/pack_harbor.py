# python pack_harbor.py RAW OUT [frames...] : the lit harbour -> 240x135 art pixels (each fills 2x2 screen pixels) in one small set of colours
import sys, glob, json, numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd; from scipy.cluster.vq import kmeans2
RAW, OUT = sys.argv[1:3]; W, H, COL = 240, 135, 36; IN, LOOP, X = 52, 24, 6
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; BY = np.tile(B, (34, 60))[:H, :W]; wt = np.sqrt([.9, 1.5, .8])
def load(p):
    a = np.asarray(Image.open(p).convert('RGB'), float) / 255; b = np.clip(a - .78, 0, 1) / .22; s = b.reshape(H, 4, W, 4, 3).mean((1, 3)); glow = nd.gaussian_filter(s, (1.6, 1.6, 0)) * .10 + nd.gaussian_filter(s, (8, 8, 0)) * .34
    x = a.reshape(H, 4, W, 4, 3).mean((1, 3)); x = 1 - (1 - x) * (1 - np.clip(glow, 0, 1)); x = np.clip((x - .045) / .86, 0, 1) ** .92; g = x.mean(-1, keepdims=True); x = g + (x - g) * 1.14
    x = x + .55 * (x - nd.gaussian_filter(x, (.9, .9, 0))); return np.clip(x, 0, 1) * 255
F = [load(p) for p in sorted(glob.glob(f'{RAW}/bg_*.png'))]; assert len(F) == IN + LOOP + X, len(F)
for i in range(X): k = (i + 1) / (X + 1); F[IN + i] = F[IN + LOOP + i] * (1 - k) + F[IN + i] * k      # the end melts into the start of the loop
F = F[:IN + LOOP]; pts = np.concatenate([f.reshape(-1, 3)[i % 7::7] for i, f in enumerate(F[::4])]) * wt; P = kmeans2(pts.astype('f'), COL, 25, minit='++', seed=3)[0]; P8 = np.clip(P / wt, 0, 255).round().astype('u1')
def snap(x): d = ((((x + BY[..., None] * 9) * wt)[:, :, None] - P) ** 2).sum(-1); return d.argmin(-1).astype('u1')
Q = [snap(f) for f in F]
for a in Q:      # a lone pixel with no neighbour of its own colour is noise: give it the colour around it
    m = np.stack([np.roll(a, s, ax) for ax in (0, 1) for s in (1, -1)]); lone = (m != a).all(0) & (m[2] == m[3]) & (np.abs(P8[a].astype(int) - P8[m[2]]).sum(-1) < 90); a[lone] = m[2][lone]
C = 16; S = np.zeros((-(-len(Q) // C) * H, C * W), 'u1')
for i, a in enumerate(Q): S[i // C * H:i // C * H + H, i % C * W:i % C * W + W] = a
im = Image.fromarray(S, 'P'); im.putpalette(P8.tobytes()); im.save(f'{OUT}/harbor.png', optimize=True); print('harbor', len(Q), 'frames', im.size)
# the falling lights and sparks, in the same big pixels
V = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in '#6a34b0 #9048e0 #b070ff #d890f8 #e8c0ff #fffaff'.split()], float); K = []
for p in sorted(glob.glob(f'{RAW}/comet_*.png')):
    a = np.asarray(Image.open(p).convert('RGBA'), float); a[..., :3] *= a[..., 3:] / 255; a = a.reshape(H, 4, W, 4, 4).mean((1, 3)); al = a[..., 3] / 255; c = a[..., :3] / np.maximum(al, .01)[..., None]; o = np.zeros((H, W, 4), 'u1')
    g = nd.gaussian_filter(al, 2.2) * 1.5; o[g > .16] = (200, 130, 255, 60); o[g > .42] = (220, 160, 255, 110); on = al > .30; o[on] = np.concatenate([V[((c[on][:, None] - V) ** 2).sum(-1).argmin(-1)], np.full((on.sum(), 1), 255)], 1); K.append(o[:116])
S = np.zeros((-(-len(K) // C) * 116, C * W, 4), 'u1')
for i, a in enumerate(K): S[i // C * 116:i // C * 116 + 116, i % C * W:i % C * W + W] = a
Image.fromarray(S).save(f'{OUT}/sparks.png', optimize=True); json.dump(dict(harbor=dict(w=W, h=H, n=len(Q), intro=IN), sparks=dict(w=W, h=116, n=len(K), first=17)), open(f'{OUT}/harbor.json', 'w'))
