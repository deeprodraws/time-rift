# python flat/finish.py RAW NAME : drawn frames -> film/NAME.mp4 (smooth) and film/NAME-pixel.mp4 (320x180 pixels), with captions and sound
import sys, os, glob, subprocess, shutil; H = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.dirname(H)); raw, name = sys.argv[1:3]
import json, io, base64, numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
FPS = 24; CUTS = (('a', 84), ('b', 78), ('c', 96)); T = json.load(open('text.json')); W = 1280
def mask(k): return np.asarray(Image.open(io.BytesIO(base64.b64decode(T[k]))).convert('L'), float) / 255
def put(x, m, y, col, a=1, x0=None):
    m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize((round(m.shape[1] * 4 / 3), round(m.shape[0] * 4 / 3)), Image.LANCZOS), float) / 255 * a; h, w = m.shape; q = (W - w) // 2 if x0 is None else x0
    for dx, dy in ((3, 3), (-2, 0), (2, 0), (0, 2), (0, -2)): x[y + dy:y + dy + h, q + dx:q + dx + w] = x[y + dy:y + dy + h, q + dx:q + dx + w] * (1 - .85 * m[..., None]) + np.array([18, 14, 34]) * .85 * m[..., None]
    x[y:y + h, q:q + w] = x[y:y + h, q:q + w] * (1 - m[..., None]) + np.array(col) * m[..., None]
def one(a):
    s, f, n = a; x = np.asarray(Image.open(f'{raw}/{s}_{f:04d}.png').convert('RGB'), float).copy()
    if s == 'a': k = min(1, max(0, (f - 6) / 8), max(0, (40 - f) / 6)); k > 0 and (put(x, mask('Ts1'), 60, (255, 226, 140), k), put(x, mask('Ss1'), 150, (240, 246, 255), k))
    c, st = {'b': ('c1', 4), 'c': ('c2', 8)}.get(s, (None, 0))
    if c and f >= st:
        m = mask(c); L = m.shape[0] // 40; left = (f - st + 1) / FPS * 700
        for l in range(L): r = m[l * 40:l * 40 + 40]; q = np.where(r.max(0) > 0)[0]; a0, a1 = q.min(), q.max() + 1; v = r[:, a0:a1].copy(); v[:, int(max(0, left)):] = 0; left -= a1 - a0; put(x, v, 655 - 46 * (L - 1 - l), (255, 248, 230), 1, (W - round(v.shape[1] * 4 / 3)) // 2)
    k = min(1, (f + 1) / 8) if s == 'a' else min(1, (96 - f) / 10) if s == 'c' else 1; Image.fromarray((x * k).clip(0, 255).astype('uint8')).save(f'{raw}/out/{n:05d}.png', compress_level=1)
shutil.rmtree(raw + '/out', ignore_errors=True); os.makedirs(raw + '/out'); J = []; [J.append((s, f, len(J))) for s, N in CUTS for f in range(N)]
with ThreadPoolExecutor(8) as ex: list(ex.map(one, J))
A, C = 84 / FPS, 162 / FPS; N = len(J) / FPS; src = open('mix.py').read().split('m = rd(')[0].split('A, B_, C, E =')[0] + 'mix = np.zeros((int(N * SR), 2)); t = np.arange(len(mix)) / SR\n' + 'def bed(' + open('mix.py').read().split('def bed(')[1].split('m = rd(')[0]; sys.argv = ['', 'x', 'y']; exec(src)
m = rd('Music/TR Ch16 Cutscene')[int((15.1 - C) * SR):][:len(mix)]; g = np.interp(t, [0, 1, C - .4, C + .5, N - 1, N], [.6, .9, .9, 1.05, 1, 0]); mix[:len(m)] += m * g[:, None]
bed('gale', 0, C + .4, 1.0, .5, .8); bed('sea', 0, C + .3, 1.0); bed('rain', 0, C + .2, .7, .4, .6); bed('sea', C, N, .6, .5, .8, 5); [hit('gull', C + a, k) for a, k in ((.9, .25), (2.4, .3))]; hit('sail', C + .3, .4, .8)
for a, k, r in ((1.92, .8, .85), (A + 26 / FPS, 1, .8)): hit('thunder', a, k, r)
for a, k, r in ((.5, .5, .6), (2.7, .8, .65), (A + 1.9, .5, .8)): hit('splash', a, k, r)
[hit('creak', a, .35, r) for a, r in ((1.1, .7), (2.4, .8))]; mix *= .9 / max(.9, np.percentile(np.abs(mix), 99.95)); mix = np.tanh(mix * 1.05) * .92; open(raw + '/s.f32', 'wb').write(mix.astype('f4').tobytes())
for o, vf in ((name, []), (name + '-pixel', ['-vf', 'scale=320:180:flags=area,scale=960:540:flags=neighbor'])):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', raw + '/out/%05d.png', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw + '/s.f32', *vf, '-c:v', 'libx264', '-profile:v', 'main', '-crf', '24', '-preset', 'slow', '-tune', 'animation', '-g', '72', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-shortest', '-movflags', '+faststart', f'film/{o}.mp4'], check=True); print(o, os.path.getsize(f'film/{o}.mp4') // 1024, 'KB')
