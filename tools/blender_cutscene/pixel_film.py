# python pixel_film.py RAW_FOLDER OUT.mp4 [--sheet] : Blender frames in, finished pixel cutscene out.
# Shrinks to 320x180 chunky art pixels (PX=3), adds bloom, grade, rain, heroes and captions, holds each shot to
# one small palette with an ordered dither, then enlarges with hard pixels.
import sys, os, re, glob, json, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); K = int(os.environ.get('PX', 3)); COL = int(os.environ.get('COL', 48)); W, H, FPS = 960 // K, 540 // K, 15; Z = W / 480; yy, xx = np.mgrid[0:H, 0:W].astype(float)
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32; bay = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]; rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
#        frames, gamma, black, white, saturation, bloom from, bloom strength, shadow tint, light tint, fade in, fade out (frames)
SHOTS = {'s1': (137, .84, .05, .76, 1.10, .70, .55, '#0a2230', '#e8fff4', 14, 0), 's2': (110, .88, .06, .93, 1.22, .80, .60, '#1a2050', '#fff0d0', 0, 5), 's3': (112, .80, .02, .90, 1.12, .72, .60, '#120a38', '#ffe8c8', 5, 5), 's4': (130, .92, .09, .92, 1.12, .82, .45, '#2a1230', '#fff2d0', 5, 5), 's5': (160, .82, .03, .92, 1.10, .74, .60, '#140a3a', '#fff0ff', 5, 20)}
T = json.load(open(f'{HERE}/text.json')) if os.path.exists(f'{HERE}/text.json') else {}
def mask(k): import io, base64; return np.asarray(Image.open(io.BytesIO(base64.b64decode(T[k]))).convert('L'), float) / 255
CAP = {'s1': [('c1', 60, 137)], 's2': [('c2', 6, 110)], 's3': [('c3', 4, 50), ('c3b', 52, 112)], 's4': [('c4', 42, 130)], 's5': [('c5', 6, 76), ('c6', 110, 152)]}; TITLE = {'s1': ('t1', 's1', 10, 48), 's4': ('t2', 's2', 4, 38)}
CUTS = dict(s1a=50, s1b=42, s1c=45, s2a=38, s2b=72, s3a=48, s3b=64, s4a=40, s4b=44, s4c=46, s5a=44, s5b=32, s5c=84)
def load(raw, s, f):
    # people are pixelled part by part: the part that owns most of a pixel gives it its colour, so nothing melts together
    p = f'{raw}/{s}_{f:04d}'; a = np.asarray(Image.open(p + '.png').convert('RGB'), float) / 255; m = a.reshape(H, K, W, K, 3).mean((1, 3))
    if not os.path.exists(p + '_id.png'): return m, None
    q = np.asarray(Image.open(p + '_id.png').convert('RGB'), float) / 255 * 63; ID = (np.round(q[..., 0]) + 64 * np.round(q[..., 1])).astype(int); cut = lambda z: z.reshape(H, K, W, K, *z.shape[2:]).swapaxes(1, 2).reshape(H, W, K * K, *z.shape[2:]); B = cut(ID); C = cut(a); v = (B[..., None] == B[..., None, :]).sum(-1).argmax(-1); I = np.take_along_axis(B, v[..., None], 2)[..., 0]; w = (B == I[..., None])[..., None]; c = (C * w).sum(2) / w.sum(2); on = I > 0; m = np.where(on[..., None], c, m); return m, I
def crisp(x, I):
    # few flat shades per part and a dark line where one shape passes in front of another
    on = I > 0; n = np.bincount(I.ravel(), minlength=4096); who = I // 32; body = np.bincount(who.ravel(), minlength=256); L = x.mean(-1) + 6; step = np.log(1.30); Q = np.exp(np.round(np.log(L) / step) * step); y = np.where(on[..., None], x * (Q / L)[..., None], x); e = np.zeros_like(on); g = y.mean(-1)
    for ax in (0, 1):
        for d in (1, -1):
            J = np.roll(I, d, ax); G = np.roll(g, d, ax); e |= on & (J != I) & (J > 0) & (n[I] > 14) & (n[J] > 14) & ((g < G) | ((g == G) & (d > 0))) & (body[who] > 160); e |= on & (J // 32 != who) & (body[who] > 160)
    y[e] = y[e] * .50 + np.array([10, 5, 14]) * .5; return y
def load_old(raw, s, f): a = np.asarray(Image.open(f'{raw}/{s}_{f:04d}.png').convert('RGB'), float) / 255; k = a.shape[0] // H; return a.reshape(H, k, W, k, 3).mean((1, 3))
def look(raw, s, f):
    n, gam, bl, wh, sat, bf, bs, sh, hi, fi, fo = SHOTS[s[:2]]; gam, bl, wh = {'s1a': (.84, .12, .68), 's1b': (.80, .03, .78)}.get(s, (gam, bl, wh)); a, I = load(raw, s, f); S0, s = s, s[:2]; b = np.clip(a - bf, 0, 1) / (1 - bf); glow = sum(nd.gaussian_filter(b, (r * Z, r * Z, 0)) * w for r, w in ((2, .5), (7, .6), (20, .7))); a = 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(glow * bs, 0, 1))
    if S0 in ('s2b', 's4a'):       # light shafts: smear the brightest part away from the sun
        l = a.mean(-1); m = np.clip(l - .74, 0, 1) * 3; j = np.unravel_index((nd.gaussian_filter(m, 6 * Z) - np.abs(yy - 60 * Z) * 1e-5).argmax(), m.shape); r = np.zeros_like(m)
        for q in np.linspace(0, .55, 24): r += nd.map_coordinates(m, [yy + (j[0] - yy) * q, xx + (j[1] - xx) * q], order=1)
        a = a + (r / 24)[..., None] * np.array([.30, .20, .09])
    x = np.clip((a - bl) / (wh - bl), 0, 1) ** gam; g = x.mean(-1, keepdims=True); x = g + (x - g) * (sat * (.55 + .45 * np.clip(g * 2.6, 0, 1))); x = x + (rgb(sh) / 255 - .1) * .16 * (1 - g) ** 3; x = x * (1 + (rgb(hi) / 255 - 1) * g); x = x * 255; x = x + .95 * (x - nd.gaussian_filter(x, (.8, .8, 0)))
    v = 1 - .42 * np.clip(np.hypot((xx - W / 2) / W * 1.7, (yy - H / 2) / H * 1.6) - .45, 0, 1) ** 1.4; x = np.clip(x * v[..., None], 0, 255); return x if I is None or not (I > 0).any() else np.clip(crisp(x, I), 0, 255)
def rain(x, f):
    for lay, (n, ln, sp, al) in enumerate(((110, 4, 11, .20), (50, 8, 18, .30), (14, 15, 29, .36))):
        r = np.random.default_rng(40 + lay); X, Y, S = r.random(n) * 400, r.random(n) * 220, r.uniform(.85, 1.15, n)
        for i in range(n):
            y0 = (Y[i] + f * sp * S[i]) % 220 - 20; x0 = (X[i] - f * sp * .42 * S[i]) % 400 - 30
            for k in range(ln): p, q = int(y0 + k), int(x0 - k * .42); (0 <= p < H and 0 <= q < W) and x.__setitem__((p, q), x[p, q] * (1 - al) + np.array([190, 215, 220]) * al)
    return x
def heroes(x, raw, f):
    F = feet(raw); land = [31, 26, 29, 33]
    if f not in F: return x
    for i in (0, 3, 2, 1):
        a = f - land[i]
        if a < 0: continue
        im = np.asarray(Image.open(f'{HERE}/../../assets/people/hero_{("mage", "knight", "archer", "healer")[i]}_u.png').convert('RGBA'), float); al = im[..., 3] > 90; h, w = al.shape; c = im[..., :3].copy(); fx, fy = F[f][i]; mid = sum(p[0] for p in F[f]) / 4; fx = (mid + (fx - mid) * 1.12) * Z; fy = fy * Z + 3; ox = int(round(fx - w / 2)); oy = int(round(fy - h + 1)) + (3 if a < 2 else 1 if a < 5 else 0)
        # relight: dusk on the near side, violet along the edges that face the rift
        c = (c * .62 + c.mean(-1, keepdims=True) * .10) * np.array([.86, .72, 1.05]); up = al & ~np.roll(al, 1, 0); sd = al & ~np.roll(al, -1 if i < 2 else 1, 1); up[0] |= al[0]; c[up] = c[up] * .3 + np.array([225, 160, 255]) * .75; c[sd] = c[sd] * .5 + np.array([190, 110, 245]) * .5; k = max(0, 1 - a / 9); c = c * (1 - k) + np.array([250, 225, 255]) * k
        for q in range(9):      # soft shadow running toward the camera
            yq = int(fy) + q; w2 = 8 + q // 3; 0 <= yq < H and x.__setitem__((yq, slice(max(0, int(fx) - w2), int(fx) + w2)), x[yq, max(0, int(fx) - w2):int(fx) + w2] * (.45 + .055 * q))
        ys, xs = np.where(al); ok = (ys + oy < H) & (xs + ox >= 0) & (xs + ox < W); x[ys[ok] + oy, xs[ok] + ox] = c[ys[ok], xs[ok]]
    return np.clip(x, 0, 255)
_F = {}
def feet(raw):
    if not _F:
        for p in glob.glob(f'{raw}/s5_rift_*.log'):
            for l in open(p, errors='ignore'):
                m = re.match(r'FEET (\d+) (.*)', l)
                if m: _F[int(m[1])] = eval(m[2])
    return _F
def scene(raw, s, f): x = look(raw, s, f); x = rain(x, f + 60 * (s == 's1b')) if s[:2] == 's1' else x; return heroes(x, raw, f) if s == 's5c' else x
def dim(x): return x * (1 - .5 * np.clip((yy - H * .67) / (H * .18), 0, 1))[..., None]
def palette(args):
    raw, s = args; n = CUTS[s]; fs = [f for f in list(np.linspace(0, n - 1, 13).astype(int)) + ([28, 31, 33, 35] if s == 's5c' else []) if os.path.exists(f'{raw}/{s}_{f:04d}.png')] or [int(p[-8:-4]) for p in glob.glob(f'{raw}/{s}_????.png')]; a = [scene(raw, s, f) for f in fs]; a = np.concatenate([q[::2, ::2].reshape(-1, 3) for q in a] + [dim(q)[int(H * .7)::2, ::2].reshape(-1, 3) for q in a]); return s, np.array(Image.fromarray(a.clip(0, 255).astype('uint8').reshape(1, -1, 3)).quantize(COL, method=Image.MEDIANCUT, kmeans=3).getpalette()[:COL * 3], float).reshape(-1, 3)
def text(x, m, y, col, shade=.55, x0=None):
    h, w = m.shape; q = (960 - w) // 2 if x0 is None else x0
    for dy, dx in ((2, 2), (2, 0), (0, 2), (-2, 0), (0, -2), (3, 3)): x[y + dy:y + dy + h, q + dx:q + dx + w] *= (1 - shade * m)[..., None]
    x[y:y + h, q:q + w] = x[y:y + h, q:q + w] * (1 - m[..., None]) + rgb(col) * m[..., None]
def frame(a):
    raw, s, f, pal, out = a; x = scene(raw, s, f); f += sum(v for c_, v in CUTS.items() if c_[:2] == s[:2] and c_ < s); s = s[:2]; cap = any(a_ <= f < b_ for _, a_, b_ in CAP[s])
    if cap and T: x = dim(x)
    n, fi, fo = SHOTS[s][0], *SHOTS[s][-2:]; k = min(1, (f + 1) / fi if fi else 1, (n - f) / fo if fo else 1); x = x * np.floor(k * 6 + .5) / 6
    q = x + (bay[..., None] - .5) * 7; d = ((q[..., None, :] - pal) ** 2 * [.9, 1.2, .8]).sum(-1); x = pal[d.argmin(-1)]; b = round(20 * Z); x[:b] = 0; x[H - b:] = 0
    t = x = x.repeat(K, 0).repeat(K, 1).copy(); g4 = np.tile(BAY.repeat(2, 0).repeat(2, 1), (68, 120))[:540, :960]      # words are twice as fine as the game's 480x270 grid, as its font needs
    if T:
        if s in TITLE:
            _, u, a_, b_ = TITLE[s]; k = min(1, (f - a_) / 8, (b_ - f) / 8)
            if k > 0: g = g4 < k; m = mask('T' + u); text(t, m * g[:m.shape[0], :m.shape[1]], 176, '#ffe2a0', .8 * k); y = 176 + m.shape[0]; m = mask('S' + u); text(t, m * g[:m.shape[0], :m.shape[1]], y, '#f4ecff', .8 * k)
        for c, a_, b_ in CAP[s]:
            if a_ <= f < b_:
                m = mask(c); L = m.shape[0] // 40; tot = (f - a_ + 1) / FPS * 700; y = 494 - 38 * L
                for l in range(L): r = m[l * 40:l * 40 + 40]; c0 = np.where(r.max(0) > 0)[0]; w0, w1 = c0.min(), c0.max() + 1; v = r[:, w0:w1].copy(); v[:, int(max(0, tot)):] = 0; tot -= w1 - w0; text(t, v, y + l * 38, '#fff6e0', .9, (960 - v.shape[1]) // 2)
    Image.fromarray(x.clip(0, 255).astype('uint8')).save(out); return out
if __name__ == '__main__':
    raw, out = sys.argv[1:3]; tmp = out + '_px'; os.makedirs(tmp, exist_ok=True); only = sys.argv[3].split(',') if len(sys.argv) > 3 else [c for c in CUTS if glob.glob(f'{raw}/{c}_????.png')]; J = []; n = 0
    with ProcessPoolExecutor(8) as ex:
        P = dict(ex.map(palette, [(raw, s) for s in only]))
        for s in only:
            for f in range(CUTS[s]):
                if os.path.exists(f'{raw}/{s}_{f:04d}.png'): J.append((raw, s, f, P[s], f'{tmp}/{n:05d}.png')); n += 1
        list(ex.map(frame, J, chunksize=8))
    print(n, 'frames')
    if out.endswith('.mp4'): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png', '-vf', 'scale=1920:1080:flags=neighbor', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], check=True)
