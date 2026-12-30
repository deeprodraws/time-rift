# Turns the cannon renders into real pixel art: every pixel gets one material and one step of that material's short ramp,
# then a dark outline. Nothing is blended, so no soft 3D look is left.   python cannon_pixels.py INDIR OUT.png
import sys, glob, json, numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; UP = 4; LINE = (18, 10, 24)
hexs = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
RAMP = {0: hexs('2c1c34 57343c 8e5844 c27c4c eeb068 ffe6ac'), 1: hexs('26162a 432436 64343e 8a4c44 e09860'), 2: hexs('1a1430 302a4c 4c4670 8078a4 e8b498')}
CUT = {0: [.15, .30, .48, .67, .85], 1: [.17, .38, .62, .88], 2: [.18, .42, .68, .9]}
def one(f):
    lit = np.asarray(Image.open(f).convert('RGBA')).astype(float) / 255; mk = np.asarray(Image.open(f.replace('lit', 'mark')).convert('RGBA')).astype(float) / 255
    h, w = lit.shape[0] // UP, lit.shape[1] // UP; b = lambda a: a.reshape(h, UP, w, UP, 4).transpose(0, 2, 1, 3, 4).reshape(h, w, UP * UP, 4)
    L, M = b(lit), b(mk); cover = M[..., 3].mean(2); on = cover >= .45; KEY = np.array([(1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0), (1, 0, 1)]); near = ((M[..., None, :3] - KEY) ** 2).sum(4).argmin(3); cnt = np.stack([((near == k) & (M[..., 3] > .5)).sum(2) for k in range(5)], 2); part = cnt.argmax(2); mat = np.array([0, 1, 2, 0, 0])[part]
    lum = (L[..., :3] * [.35, .5, .15]).sum(3); own = (near == part[..., None]) & (M[..., 3] > .5); return on, mat, part, (lum * own).sum(2) / np.maximum(1, own.sum(2))
fs = sorted(glob.glob(D + '/lit*.png'), key=lambda f: float(f[-8:-4])); got = [one(f) for f in fs]
span = {k: np.percentile(np.concatenate([v[on & (m == k)] for on, m, _, v in got]), [3, 98]) for k in range(3)}; print(span)
ims = []
for on, mat, part, v in got:
    h, w = on.shape; px = np.zeros((h, w, 4), np.uint8)
    for k in range(3):
        q = np.clip((v - span[k][0]) / (span[k][1] - span[k][0]), 0, 1); step = np.digitize(q, CUT[k]); step = np.where((part == 3) & (step < 5), step + 1, step)
        for _ in range(1):                                      # lone specks take the color of what surrounds them
            s2 = step.copy()
            for y in range(1, h - 1):
                for x in range(1, w - 1):
                    if on[y, x] and mat[y, x] == k:
                        n = [step[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if on[y + b, x + a] and mat[y + b, x + a] == k]
                        if len(n) > 2 and step[y, x] not in n: s2[y, x] = sorted(n)[len(n) // 2]
            step = s2
        sel = on & (mat == k); px[sel, :3] = np.array(RAMP[k])[step[sel]]; px[sel, 3] = 255
    P = np.pad(on, 1); near = P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]; edge = near & ~on; px[edge] = (*LINE, 255)
    B = np.pad(on & (mat == 0), 1); nb = B[:-2, 1:-1] | B[2:, 1:-1] | B[1:-1, :-2] | B[1:-1, 2:]; px[nb & on & (mat != 0)] = (*LINE, 255)      # a line where the barrel meets the wood
    K = np.pad(on & (part == 4), 1); ring = (K[:-2, 1:-1] | K[2:, 1:-1] | K[1:-1, :-2] | K[1:-1, 2:]) & on & (part != 4); px[ring] = (*RAMP[0][0], 255)
    for y in range(1, h):                                       # and a dark edge on the near side of every ring
        for x in range(w):
            if on[y, x] and part[y, x] == 0 and part[y - 1, x] == 3 and on[y - 1, x]: px[y, x, :3] = RAMP[0][1]
    ims.append(Image.fromarray(px))
sheet = Image.new('RGBA', (ims[0].width * len(ims), ims[0].height)); [sheet.paste(i, (n * i.width, 0)) for n, i in enumerate(ims)]; sheet.save(OUT)
