# python pack_ch18.py RAW OUT [shot...]          the chapter 18 renders -> picture sheets (same pixels and colours as chapter 16)
# python pack_ch18.py RAW OUT.png look [shot...]  a contact sheet of whatever frames are there, in the final pixels, to check before a full render
import pack_opening as K, sys, glob, os, json, re, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
#            intro, loop, melt, colours, black, white, gamma, saturation, glow
K.SHOTS = dict(zulu=(40, 36, 0, 34, .03, 1.10, .92, 1.12, .16), london=(28, 36, 0, 30, .02, .86, .84, 1.14, .34), trade=(44, 36, 0, 34, .02, .90, .86, 1.16, .34), plassey=(38, 36, 0, 32, .03, .88, .86, 1.16, .30), rails=(46, 36, 6, 34, .02, .88, .86, 1.16, .34), batavia=(34, 36, 0, 34, .04, 1.02, .92, 1.16, .26), batrift=(52, 24, 6, 32, .03, .90, .88, 1.14, .34), zoo=(1, 0, 0, 40, .03, .92, .92, 1.1, .2))
HOLD = 3.4      # a pixel keeps its last colour unless the new one is clearly nearer: a third smaller, and still parts stop shimmering
def pack(job):
    RAW, OUT, n = job; W, H, C = K.W, K.H, K.C; IN, LOOP, X, COL, *g = K.SHOTS[n]; F = [K.load(p, *g) for p in sorted(glob.glob(f'{RAW}/{n}_*.png'))]; assert len(F) == IN + LOOP + X, (n, len(F))
    for i in range(X): k = (i + 1) / (X + 1); F[IN + i] = F[IN + LOOP + i] * (1 - k) + F[IN + i] * k
    F = F[:IN + LOOP]; pts = np.concatenate([f.reshape(-1, 3)[i % 11::11] for i, f in enumerate(F[::5])]) * K.wt; P = K.kmeans2(pts.astype('f'), COL, 25, minit='++', seed=3)[0]; P8 = np.clip(P / K.wt, 0, 255).round().astype('u1'); S = np.zeros((-(-len(F) // C) * H, C * W), 'u1'); was = None
    for i, x in enumerate(F):
        d = np.sqrt((((x + K.BY[..., None] * 6) * K.wt)[:, :, None] - P) ** 2 @ np.ones(3)); a = d.argmin(-1)
        if was is not None: keep = np.take_along_axis(d, was[..., None], -1)[..., 0] < d.min(-1) * 1.25 + HOLD * 3; a = np.where(keep, was, a)
        m = np.stack([np.roll(a, s, ax) for ax in (0, 1) for s in (1, -1)]); lone = (m != a).all(0) & (m[2] == m[3]) & (np.abs(P8[a].astype(int) - P8[m[2]]).sum(-1) < 90); a = np.where(lone, m[2], a); was = a; S[i // C * H:i // C * H + H, i % C * W:i % C * W + W] = a
    im = Image.fromarray(S, 'P'); im.putpalette(P8.tobytes()); im.save(f'{OUT}/{n}.png', optimize=True); print(n, len(F), 'frames', im.size, os.path.getsize(f'{OUT}/{n}.png') // 1024, 'KB'); return n, dict(w=W, h=H, n=len(F), intro=IN)
def look(p):
    n = re.match(r'([a-z]+)_', os.path.basename(p))[1]; x = K.load(p, *K.SHOTS[n][4:]); P = K.kmeans2((x.reshape(-1, 3)[::7] * K.wt).astype('f'), K.SHOTS[n][3], 20, minit='++', seed=3)[0]; a = ((((x + K.BY[..., None] * 9) * K.wt)[:, :, None] - P) ** 2).sum(-1).argmin(-1); return Image.fromarray(np.clip(P / K.wt, 0, 255).astype('u1')[a]).resize((480, 270), 0)
if __name__ == '__main__':
    RAW, OUT = sys.argv[1:3]
    if len(sys.argv) > 3 and sys.argv[3] == 'look':
        want = sys.argv[4:] or list(K.SHOTS); F = [p for n in want for p in sorted(glob.glob(f'{RAW}/{n}_*.png'))]; T = [look(p) for p in F]; C = 3; S = Image.new('RGB', (C * 484, -(-len(T) // C) * 274)); [S.paste(t, (i % C * 484, i // C * 274)) for i, t in enumerate(T)]; S.save(OUT); print([os.path.basename(p)[:-4] for p in F])
    else:
        want = sys.argv[3:] or list(K.SHOTS); J = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ch18.json'); info = json.load(open(J)) if os.path.exists(J) else {}; 
        with ProcessPoolExecutor(3) as ex: info.update(dict(ex.map(pack, [(RAW, OUT, n) for n in want])))
        json.dump(info, open(J, 'w'))
