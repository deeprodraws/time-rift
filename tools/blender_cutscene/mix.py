# python mix.py VIDEO.mp4 OUT.mp4 : lays the chapter 16 cutscene music and the game's own sounds under the film.
import sys, subprocess
import numpy as np
SR = 44100; D = 'C:/Users/mikic/Downloads/Time Rift'; v, out = sys.argv[1:3]
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}/{p}.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
A, B_, C, E = 137 / 15, 247 / 15, 359 / 15, 489 / 15; N = 649 / 15; mix = np.zeros((int(N * SR), 2)); t = np.arange(len(mix)) / SR
def bed(name, a, b, g, fi=.6, fo=.8, start=0):
    s = rd(f'SFX/game {name}'); s = s / (np.sqrt((s ** 2).mean()) + 1e-6) * .1; n = int((b - a) * SR); x = SR // 2; w = np.linspace(0, 1, x)[:, None]; o = s.copy()
    while len(o) < n + int(start * SR): o = np.concatenate([o[:-x], o[-x:] * (1 - w) + s[:x] * w, s[x:]])
    o = o[int(start * SR):][:n]; q = np.arange(n) / SR; o *= (np.clip(q / fi, 0, 1) * np.clip((b - a - q) / fo, 0, 1) * g)[:, None]; i = int(a * SR); mix[i:i + n] += o[:len(mix) - i]
def hit(name, a, g, rate=1.0):
    s = rd(f'SFX/game {name}')
    if rate != 1: q = np.arange(0, len(s) - 1, rate); s = np.stack([np.interp(q, np.arange(len(s)), s[:, c]) for c in (0, 1)], 1)
    i = int(a * SR); s = s[:len(mix) - i]; mix[i:i + len(s)] += s * g
m = rd('Music/TR Ch16 Cutscene')[int(6.0 * SR):][:len(mix)]; g = np.interp(t, [0, 2, A - .5, A + .8, E + 2.6, E + 3.1, E + 3.6, E + 5, N - 2, N], [.5, .9, .9, 1.05, 1.0, .12, .55, .9, .8, 0]); mix[:len(m)] += m * g[:, None]
bed('gale', 0, A + .8, 1.1, .8, 1.4); bed('sea', 0, A + .5, 1.1); bed('rain', 0, A + .3, .7, .5, .9)
for a, k, r in ((1.15, .8, .85), (2.7, .5, .7), (4.25, .55, .9), (7.75, .95, .8)): hit('thunder', a, k, r)
for a, k, r in ((.6, .4, .6), (3.8, .75, .75), (4.75, .7, .85), (7.45, .9, .6), (7.65, .6, .8)): hit('splash', a, k, r)
for a, r in ((1.6, .7), (3.4, .75), (5.2, .65), (6.5, .6)): hit('creak', a, .35, r)
bed('sea', A, B_ + .3, .6, .6, .8, 5); [hit('gull', A + a, k) for a, k in ((1.2, .22), (4.4, .30), (5.6, .16))]; hit('sail', A + .6, .35, .8)
bed('sea', B_, C + .2, .42, .5, .6, 9); hit('creak', B_ + 1.2, .22, .7); hit('creak', B_ + 4.9, .18, .75)
bed('crowd', C, E + .1, .75, .5, .7); hit('coins', C + 2.4, .30)
bed('sea', E, N, .5, .5, 1.6, 2); hit('sail', E + .7, .5, .8); hit('sail', E + 1.7, .35, .9); hit('riftStirs', E + .9, .30, .8); hit('crack', E + 2.95, .9, .7); hit('rift', E + 3.2, .75, .85); hit('boom', E + 3.22, .6, .7); hit('portalOpen', E + 3.5, .35, .9); bed('riftBed', E + 3.2, N, .45, .8, 1.5)
[(hit('whoosh', E + a - .55, .30, .7 + .06 * i), hit('boom', E + a, .30, 1.1 + .1 * i)) for i, a in enumerate((6.8, 7.0, 7.13, 7.27))]
mix *= .9 / max(.9, np.percentile(np.abs(mix), 99.95)); mix = np.tanh(mix * 1.05) * .92
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', v, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-shortest', '-movflags', '+faststart', out], input=mix.astype('f4').tobytes(), check=True); print(round(N, 2), 'seconds')
