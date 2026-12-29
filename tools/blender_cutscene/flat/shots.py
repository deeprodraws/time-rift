import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sail import *
FPS = 24; CUTS = {'a': 84, 'b': 78, 'c': 96}; R = np.random.default_rng(4).random((400, 6)); INK = '#120e22'
def rain(p, f, n, col, a, ln=.9, w=.022, sl=-.38):
    q = R[:n]; g = np.random.default_rng(f).random((n, 2)); X = g[:, 0] * 22 - 11; Y = g[:, 1] * 12 - 6; l = ln * (.5 + q[:, 2])
    v = np.stack([np.stack([X, Y], 1), np.stack([X + w, Y], 1), np.stack([X + sl * l + w, Y - l], 1), np.stack([X + sl * l, Y - l], 1)], 1).reshape(-1, 2); p.put(p.w(v), [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)], rgb(col), a)
def bank(rs, x0, x1, y, n, r, up=.5, seed=0): g = np.random.default_rng(seed).random((n, 3)); X = lerp(x0, x1, (np.arange(n) + g[:, 0] * .8) / n); h = np.sin((X - x0) / (x1 - x0) * 3.1416) ** .7; return X, y + h * up * (.35 + .65 * g[:, 1]), r * (.45 + .75 * g[:, 2]) * (.55 + .6 * h)
def swell(x, t, y, a, l, s, q=0): return y + a * (np.sin(x / l + t * s + q) + .35 * np.sin(x / l * 2.3 - t * s * .8 + q * 2))
def sea(p, t, y, a, l, s, col, q=0, band=None, line=.045, foam=None):      # one strip of water, straight across the page, with a lighter lip
    X = np.linspace(-12, 12, 70); Y = swell(X, t, y, a, l, s, q); Y = Y + a * .5 * np.abs(np.sin(X / l * .5 + t * s * .5 + q)); A = np.vstack([np.stack([X, Y], 1), [[12, -14], [-12, -14]]]); p.fill(A, col, raw=True)
    if band:
        for i, (c, d) in enumerate(band): D = d * (1 + .5 * np.sin(X / l * 1.7 + q + i)); B = np.vstack([np.stack([X, Y - (D * .0 if i == 0 else band[i - 1][1])], 1), np.stack([X, Y - D - .001], 1)[::-1]]); p.fill(B, c, raw=True)
    if line: p.ink(np.stack([X, Y], 1), line, INK, world=True, taper=0)
    return X, Y
def foam(p, x0, x1, at, k, big, seed, drift=0, line=.035):      # broken heaps of foam, a few big lumps with small ones trailing off
    g = np.random.default_rng(seed); c = np.linspace(x0, x1, k) + g.uniform(-.3, .3, k); X = []; Y = []; Q = []
    for j, m in enumerate(c):
        n = 13; o = g.normal(0, .42, n) * big * 4; h = np.exp(-(o / (big * 3.2)) ** 2); s = g.uniform(.55, 1); X.append(m + o); Y.append(g.uniform(0, 1, n) * h * big * 1.1 * s); Q.append((.12 + .88 * h * g.uniform(.4, 1, n)) * big * s)
    X = np.concatenate(X) + drift; p.puff(X, at(X) + np.concatenate(Y), np.concatenate(Q), ('#8fd0dc', '#d9f6f2', '#ffffff'), line, INK)
def bolt(p, x, y0, y1, seed, w=.16):
    g = np.random.default_rng(seed); P = [(x, y0)]
    while P[-1][1] > y1: P.append((P[-1][0] + g.uniform(-.75, .6), P[-1][1] - g.uniform(.5, 1.0)))
    P = np.array(P); p.ink(P, w * 3.2, '#8fe3ff', world=True, a=.55, wob=0); p.ink(P, w, '#ffffff', world=True, wob=0); i = len(P) // 2; Q = P[i] + np.cumsum(np.r_[[[0, 0]], np.stack([g.uniform(.3, .8, 4), -g.uniform(.3, .7, 4)], 1)], 0); p.ink(Q, w * .6, '#ffffff', world=True, wob=0)
# ------------------------------------------------ A: the wave
W0 = [(-13, -2.6), (-6, -2.7), (-2.2, -2.7), (.8, -2.1), (2.6, -1.1), (3.4, -.1), (3.3, .7), (2.8, .95), (2.1, .7, 1), (2.7, 1.6), (3.9, 2.1), (5.6, 2.2), (8, 1.9), (13, 1.3), (13, -9, 1), (-13, -9, 1)]
W1 = [(-13, -3.4), (-6, -3.6), (-2.4, -3.2), (.6, -2.0), (2.3, -.2), (2.7, 1.5), (1.9, 2.7), (.3, 3.0), (-1.5, 2.0, 1), (-1.1, 3.7), (1.0, 4.8), (3.9, 5.0), (7.2, 4.1), (13, 3.3), (13, -9, 1), (-13, -9, 1)]
def shot_a(p, f):
    t = f / FPS; d = (f // 2 * 2) / FPS; fl = max(max(0, 1 - (f - a) / 5) for a in (46, 53) if f >= a) if f >= 46 else 0; k = ease(d / 3.3); p.sky([(0, '#2a7f8a'), (.42, '#1d5a78'), (.75, '#173a63'), (1, '#0f2147')])
    if fl > .3: p.sky([(0, '#c8fff0'), (1, '#5fb4d8')]); bolt(p, -4.6 if f < 53 else -5.6, 5, -2.2, 3 if f < 53 else 8)
    for i, (y, c, r, s) in enumerate(((3.1, ('#123058', '#1a4270', '#245484'), 1.6, .25), (4.2, ('#0b1c42', '#112a57', '#183a6c'), 1.9, .45))): X, Y, Q = bank(R, -12, 12, y, 15, r, .5, i + 3); p.puff((X + s * t * 1.6 + 12) % 24 - 12, Y, Q, c, .05, '#0a1433', (.25, -.28))
    rain(p, f // 2, 70, '#9fe0e8', .35, .8)
    sea(p, d, -1.9, .30, 1.3, 1.6, '#1b5c7c', 1, (('#3f97a6', .10),)); W = mix(W0, W1, k); W = [(x + .06 * math.sin(d * 6 + i), y + .06 * math.cos(d * 5 + i * 2), *c) for i, (x, y, *c) in enumerate(W)]; A = p.fill(W, '#123f74')
    for dx, dy, c in ((3.6, -.9, '#164b82'), (2.5, -.7, '#1b5f98'), (1.6, -.45, '#2580ae'), (.85, -.25, '#3aa5bd'), (.34, -.10, '#7fd6d2')): p.shade(A, dx, dy, c)
    F = curve(W)[:7 * 8 + 1]
    for j in range(4): o = .55 + j * .62; q = F[4:-2 - j * 2] * np.array([1, 1]) + np.stack([o * (1 + .35 * np.sin(np.linspace(0, 5, len(F) - 6 - j * 2) - d * 5 + j)), -o * .30 * np.ones(len(F) - 6 - j * 2)], 1); p.ink(q[(j * 3) % 9:], .055, '#0c2a58' if j % 2 else '#bdf3ea', world=True, clip=A, a=.9)
    p.ink(A, .085, INK, closed=True, world=True)
    C = curve(W); lip = C[7 * 6:7 * 13]; p.ink(lip[16:], .30, '#8fd0dc', world=True, taper=.3); p.ink(lip[16:] + [0, .05], .20, '#ffffff', world=True, taper=.3); p.ink(lip[14:] + [0, .16], .06, INK, world=True, taper=.1); g = np.random.default_rng(7).random((90, 4)); i = (4 + 30 * np.linspace(0, 1, 90) ** 1.15).astype(int); h = np.exp(-((i - 14) / 15) ** 2); r = (.13 + .33 * g[:, 0]) * (.5 + .8 * h) * (.55 + .6 * k); p.puff(lip[i, 0] + (g[:, 1] - .6) * .7 * h, lip[i, 1] + (g[:, 2] - .45) * .55 * (.3 + h), r, ('#8fd0dc', '#d9f6f2', '#ffffff'), .05, INK, (.18, .30))
    tip = lip[14]; u = (d * .9 + g[:, 3]) % 1; n = 60; p.dots(tip[0] - .2 - 3.4 * u[:n] * g[:n, 0] + 1.6 * g[:n, 1], tip[1] + .6 * g[:n, 2] - 4.2 * u[:n] ** 2 * (.4 + g[:n, 1]), (.03 + .10 * g[:n, 2] ** 2) * k * (1 - u[:n] * .5) + .001, '#ffffff')
    y = -2.35 + 1.15 * ease((d - .3) / 2.6) + .10 * math.sin(d * 3); rt = .10 + .34 * ease((d - .5) / 2.3) + .05 * math.sin(d * 3.4)
    with p.push(-3.9 + .75 * k, y, rt, .62): ship(p, d, 1.1, .34 * (1 - fl), glow=True)
    X, Y = sea(p, d * 1.2, -2.75 + .25 * k, .34, 1.15, 2.2, '#17598a', 2.2, (('#8fe0da', .11), ('#2f8fb0', .42))); foam(p, -7.0, .6, lambda x: np.interp(x, np.linspace(-12, 12, 70), Y), 5, .24, 5, -.25 * d)
    sea(p, d * 1.5, -3.65, .38, 1.5, 2.6, '#0f3a6c', 4, (('#5fc3cc', .12), ('#1a5c90', .55)), .07); rain(p, f // 2 + 900, 46, '#d8ffff', .7, 1.5, .035)
    if fl > .75: p.tone = None; p.put([(-20, -20), (20, -20), (20, 20), (-20, 20)], [(0, 1, 2, 3)], rgb('#eaffff'), .45)
    s = .05 + .10 * fl; return (.15 * math.sin(f // 2 * 2.1) * s * 3 - .6 + .5 * k, .25 * k + math.cos(f // 2 * 3.3) * s * .6, 1.12 - .08 * k, -.03 + .05 * k)
# ------------------------------------------------ B: the captain
def eye(p, x, y, w, h, op, look, pup, side):
    P = [(x - w, y - .02 * side, 1), (x - w * .45, y + h * op * .85), (x + w * .25, y + h * op), (x + w, y + .06, 1), (x + w * .45, y - h * .62 * op), (x - w * .4, y - h * .55 * op)]; E = p.fill(P, '#fff8ec'); p.shade(E, 0, -.10, '#c9b8c0'); ix, iy = x + look[0] * w, y + look[1] * h + .02; r = h * .82
    p.dot(ix, iy, r, '#5b3217', clip=E, line=0); p.dot(ix, iy - r * .25, r * .72, '#a4642a', clip=E); p.dot(ix, iy, r * pup, '#140a14', clip=E); p.dot(ix - r * .34, iy + r * .38, r * .25, '#ffffff', clip=E)
    p.ink(P[:4], .115, INK, taper=.25, wob=.3); p.ink([P[3], P[4], P[5], P[0]], .035, '#4a2030', wob=.3); p.ink([(x - w * .85, y + h * op * .75 + .12), (x + w * .1, y + h * op + .17), (x + w * .8, y + h * op * .5 + .15)], .03, '#7a3f34')
def lock(p, x, y, a, l, w, t, q, col, line=.05):      # one lock of hair blowing in the wind
    N = 6; c = []
    for i in range(N + 1): s = i / N; an = a + .30 * math.sin(t * 8 - s * 3.2 + q) * s; c.append((x + math.cos(an) * l * s, y + math.sin(an) * l * s - .18 * l * s * s))
    c = np.array(c); d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.stack([-d[:, 1], d[:, 0]], 1); k = w * (1 - np.linspace(0, 1, N + 1) ** 1.6); up = c + n * k[:, None]; lo = c - n * k[:, None]; p.fill([tuple(v) for v in up[:-1]] + [(*c[-1], 1)] + [tuple(v) for v in lo[:-1][::-1]], col, line=line)
def shot_b(p, f):
    t = f / FPS; d = (f // 2 * 2) / FPS; HIT = 26; fl = f - HIT; on = 0 <= fl < 3 or 6 <= fl < 8; sh = ease((d - 1.05) / .10); gr = ease((d - 1.75) / .30); wide = sh * (1 - gr)
    if on: p.tone = lambda q: np.where((q.mean(-1, keepdims=True) > .36), rgb('#e9fffb'), rgb('#123a66'))
    p.sky([(0, '#112b58'), (1, '#112b58')] if on else [(0, '#2c7d8c'), (.5, '#1c527a'), (1, '#112b58')]); X, Y, Q = bank(R, -12, 12, 2.7, 13, 2.1, .9, 9); p.puff(X + d * .7 - .5, Y, Q, ('#0f2850', '#173b69', '#215084'), .05, '#0a1433', (.25, -.28)); sea(p, d, -2.3, .55, 1.6, 1.8, '#17598a', 1, (('#8fe0da', .13), ('#2f8fb0', .5)), .06); rain(p, f // 2, 60, '#bdf0f0', .45, 1.4, .03, -.9)
    bob = .07 * math.sin(d * 3.2) - .16 * wide; br = .03 * math.sin(d * 2.4)
    with p.push(.35, -.15 + bob, -.03 + .05 * wide - .03 * gr, 1.12):
        # cloak, whipping away behind him
        for j, c in enumerate(('#4e1024', '#7a1a30')): P = [(1.6, -2.6), (-1.4, -2.0 + j * -.35)] + [(-2.6 - i * 1.15, -1.75 - j * .55 + (.30 + .10 * i) * math.sin(d * 8 - i * 1.25 + j)) for i in range(5)] + [(-7.2, -4.6 - j), (-2, -6), (1.6, -6)]; C = p.fill(P, c, line=.07); p.shade(C, .18, .40, '#3a0a1c' if j == 0 else '#5a1026')
        for i, (y, a, l, w) in enumerate(((1.0, 3.25, 2.1, .30), (.55, 3.35, 2.5, .34), (.05, 3.5, 2.2, .32), (-.4, 3.7, 1.7, .28))): lock(p, -1.25, y, a, l, w, d, i * .8, '#3a1c1a')
        N = p.fill([(-1.1, -1.0, 1), (.7, -1.0, 1), (1.0, -3.0), (1.9, -3.6, 1), (-2.6, -3.6, 1), (-1.3, -2.8)], '#c97f55', line=.06); p.fill([(-2.3, -4.6), (-1.75, -2.75), (-.6, -3.1), (.35, -3.45, 1), (1.1, -2.95), (2.1, -2.8), (3.0, -4.6), (0, -6)], '#f3e6cd', line=.07)
        B = p.fill([(-4.4, -6), (-3.7, -3.6), (-2.1, -2.6), (-1.1, -3.3), (.2, -4.6, 1), (1.6, -3.25), (2.5, -2.75), (3.7, -3.7), (4.2, -6)], '#96263a', line=.08); p.shade(B, .35, .35, '#6b1730'); p.dot(-1.95, -3.25, .2, '#ffd35c', line=.05)
        FC = [(-1.45, 1.6), (-1.62, .7), (-1.5, -.4), (-1.05, -1.45), (-.1, -2.1), (.62, -2.12), (1.12, -1.4), (1.42, -.45), (1.36, .3), (1.52, .85), (1.35, 1.7), (0, 2.2)]; p.fill([(-1.5, .55), (-1.95, .62), (-2.0, .05), (-1.72, -.45), (-1.45, -.3)], '#dd9566', line=.06); p.ink([(-1.62, .4), (-1.85, .25), (-1.65, -.1)], .035, '#7a3f34')
        A = p.fill(FC, '#efb183'); p.shade(A, .42, .10, '#cf8259'); p.fill([(.55, .5), (.92, .1), (.98, -.22), (.62, -.38), (.42, -.1)], '#cf8259', clip=A); p.fill([(.95, -.1), (1.15, .05), (1.3, -.2), (1.12, -.4)], '#e58a6a', .6, clip=A); p.fill([(-.75, -.15), (-.35, -.05), (-.15, -.25), (-.5, -.42)], '#e58a6a', .6, clip=A); p.ink(A, .075, INK, closed=True, world=True)
        op = lerp(.50 + .06 * math.sin(d * 9), 1.0, wide) if d < 1.75 else lerp(1.0, .62, gr); bl = 1 if not 38 <= f < 0 else 0; look = (lerp(-.05, .20, sh), lerp(-.18, .10, sh)); pu = lerp(.52, .26, wide)
        eye(p, -.36, .40, .47, .36, op, look, pu, 1); eye(p, 1.02, .42, .30, .35, op, look, pu, -1); r = .24 * wide - .10 * gr - .04 * (1 - sh); an = .13 * gr + .10 * (1 - sh) - .05 * wide
        p.fill([(-1.05, .88 + r + an), (-.55, 1.12 + r), (.12, .92 + r - an * 1.5, 1), (.10, .74 + r - an * 1.5, 1), (-.5, .90 + r)], '#3a1c1a', line=.04); p.fill([(.72, .90 + r - an * 1.5, 1), (1.05, 1.10 + r), (1.46, .95 + r + an), (1.08, .90 + r), (.74, .74 + r - an * 1.5, 1)], '#3a1c1a', line=.04)
        if gr > .4 or sh < .5: p.ink([(.36, .92 + r), (.42, .72 + r)], .035, '#7a3f34'); p.ink([(.52, .94 + r), (.48, .74 + r)], .03, '#7a3f34')
        p.ink([(.58, .62), (.72, .30), (1.0, -.16), (.94, -.34), (.60, -.40)], .06, INK, taper=.3)
        BD = p.fill([(-1.62, .45, 1), (-1.66, -.6), (-1.32, -1.65), (-.55, -2.45), (.25 - .1 * math.sin(d * 7), -2.95 + .05 * math.sin(d * 9)), (.85, -2.35), (1.26, -1.4), (1.42, -.42, 1), (1.18, -.86), (1.0, -.66), (.62, -.54), (.12, -.62), (-.35, -.98), (-.85, -.98), (-1.28, -.35)], '#4a2420'); p.shade(BD, .34, .30, '#331517')
        for i, (x, y) in enumerate(((-1.2, -1.2), (-.7, -1.75), (-.1, -2.1), (.45, -2.2), (.85, -1.8))): p.ink([(x, y), (x + .08, y - .3), (x + .22, y - .55)], .03, '#7d4636')
        p.ink(BD, .065, INK, closed=True, world=True); m = lerp(.05, .34, wide); g = gr; mw = lerp(.40, .33, wide) + .10 * g; MP = [(.52 - mw, -1.08 + .05 * g, 1), (.52, -.96), (.52 + mw * .85, -1.04 + .12 * g, 1), (.52 + mw * .6, -1.12 - m - .16 * g), (.50, -1.16 - m * 1.2 - .16 * g), (.52 - mw * .7, -1.12 - m - .14 * g)]; M = p.fill(MP, '#571425')
        if g > .3: p.fill([(.0, -.9, 1), (1.1, -.9, 1), (1.1, -1.24, 1), (0, -1.24, 1)], '#fff8ec', clip=M); p.ink([(0, -1.12), (1.1, -1.10)], .025, '#7a5a5a', clip=M)
        elif wide > .3: p.fill([(.1, -.9, 1), (1, -.9, 1), (1, -1.07, 1), (.1, -1.07, 1)], '#fff8ec', clip=M); p.dot(.52, -1.12 - m * 1.3, .2, '#c0485a', clip=M)
        p.ink(M, .05, INK, closed=True, world=True)
        p.fill([(-1.62, .55, 1), (-1.72, 1.5), (-1.2, 2.0), (-.85, 1.7), (-1.15, 1.35), (-1.3, .95)], '#4a2420', line=.05); [lock(p, -1.05 + i * .42, 1.72, 3.9 + i * .10, .75 + .12 * (i % 2), .15, d, i, '#4a2420', .045) for i in range(3)]
        for i in range(3): lock(p, -1.7 + i * .12, 2.55, 2.70 + i * .16, 2.6 - .35 * i, .22, d * 1.1, i * .7, ('#f6ead0', '#fffaf0', '#e4cfa8')[i], .05)
        CP = p.fill([(-2.35, 1.75), (-1.2, 1.55), (.3, 1.72), (1.62, 1.55, 1), (1.85, 2.0), (1.55, 2.75), (.3, 3.25), (-1.5, 3.15), (-2.75, 2.55)], '#96263a'); p.shade(CP, .15, .50, '#651530'); p.ink([(-2.3, 1.98), (-1.1, 1.82), (.4, 1.98), (1.78, 1.86)], .20, '#d9a441', clip=CP, wob=0); p.ink(CP, .085, INK, closed=True, world=True)
        g = R[60:72]; u = (d * 1.3 + g[:, 3]) % 1; [p.fill([(a, b + .22, 1), (a + .035, b), (a, b - .04), (a - .035, b)], '#d8ffff', .9) for a, b in zip((-1.1 + 2.2 * g[:, 0])[:6], (1.1 - 3.2 * u)[:6])]
    rain(p, f // 2 + 700, 34, '#e8ffff', .75, 2.0, .045, -.9)
    if 6 <= fl < 30: a = ease((fl - 6) / 4) * (1 - ease((fl - 22) / 8)); [p.fill([(9.5 * math.cos(q), 5.6 * math.sin(q), 1), (9.5 * math.cos(q + w), 5.6 * math.sin(q + w), 1), (lerp(9, 5.0, l) * math.cos(q + w / 2), lerp(5.2, 3.1, l) * math.sin(q + w / 2), 1)], '#eafffb', .8 * a) for q, w, l in ((i / 34 * 6.283 + .1 * math.sin(i * 7 + f // 2), .03 + .05 * R[i, 0], R[(i + f // 2) % 300, 1]) for i in range(34))]
    s = .09 * max(0, 1 - max(0, fl) / 14) if fl >= 0 else .015; z = 1.0 + .06 * t / 3 + .16 * sh + .10 * gr; return (.35 + s * math.sin(f * 2.4) + .1 * sh, -.05 + s * math.cos(f * 3.1) + .15 * sh, z, -.05 + .04 * sh)
# ------------------------------------------------ C: sunrise past the cape
def shot_c(p, f):
    t = f / FPS; d = (f // 2 * 2) / FPS; k = ease(t / 3.6); p.sky([(0, '#ffd98a'), (.30, '#ffb27a'), (.48, '#f7a59a'), (.66, '#8fb6dc'), (1, '#3f7fc4')], -2, 9); SX, SY = 2.6, .9
    p.glow(SX, SY, 8.5, '#fff0b0', .85)
    for i in range(14): q = i / 14 * 6.2832 + t * .06; p.put(p.w([(SX, SY), (SX + 16 * math.cos(q), SY + 16 * math.sin(q)), (SX + 16 * math.cos(q + .13), SY + 16 * math.sin(q + .13))]), [(0, 1, 2)], rgb('#fff6cc'), np.array([.5, 0, 0]))
    p.dot(SX, SY, 1.55, '#fffbe2', n=60)
    for i, (x, y, w, u, r, s) in enumerate(((-5.5, 2.6, 7, 2.2, 1.05, .10), (6.6, 3.0, 6.5, 2.6, 1.1, .14), (.5, 6.2, 8, 1.2, .85, .2))): X, Y, Q = bank(R, x - w / 2, x + w / 2, y, 17, r, u, i + 20); p.puff(X - s * t, Y, Q, ('#c98fa8', '#f4b9a4', '#ffe3bd', '#fffaf0'), .0, INK, (-.30 if x < SX else .30, -.05)); 
    H = -.55
    cl = p.fill([(-13, -1.2, 1), (-13, 4.4), (-10.4, 4.1), (-8.7, 3.3), (-7.6, 2.0), (-6.2, 1.5), (-5.2, .4), (-4.0, -.1), (-3.4, -1.2, 1)], '#5f6fa0'); p.shade(cl, -.45, -.35, '#9a86ac'); p.shade(cl, -.14, -.12, '#ffd2a0'); [p.ink([(x, y), (x + .5, y - .9), (x + .4, y - 1.9)], .05, '#45507f', clip=cl) for x, y in ((-9.4, 2.8), (-8.0, 1.6), (-6.8, .9), (-5.6, .2))]; p.ink(cl, .05, INK, closed=True, world=True)
    p.fill([(-13, H, 1), (13, H, 1), (13, -14, 1), (-13, -14, 1)], '#3f8fb4', grad=('#ffc98e', -3.2, H)); n = 60; g = R[:n]; y = H - .08 - 2.6 * g[:, 1] ** 1.5; w = (.10 + .75 * (H - y)) * (.4 + g[:, 2]) * (.6 + .4 * np.sin(d * 5 + g[:, 3] * 6)); x = SX + (g[:, 0] - .5) * (1.6 + 2.0 * (H - y)); [p.fill([(a - b, c, 1), (a, c + .035 + .02 * b, 1), (a + b, c, 1), (a, c - .035 - .02 * b, 1)], '#fffbe0', .9) for a, b, c in zip(x, w, y)]
    for x, y, s, q in ((-1.7, -.55, .10, 1), (5.9, -.72, .15, 2)):
        with p.push(x + .10 * t, y + .02 * math.sin(d * 2 + q), .03 * math.sin(d * 2 + q), s): ship(p, d + q, .9, .35, '#b77f8c', .07)
    sea(p, d * .5, -1.45, .08, 1.0, 1.5, '#3f97b6', 0, (('#ffe2b0', .05),), .03)
    with p.push(-3.6 + .16 * t, -1.15 + .04 * math.sin(d * 2), .03 * math.sin(d * 1.8 + 2), .27): ship(p, d + 3, 1, .18, '#b77f8c', .06)
    sea(p, d * .6, -2.0, .14, 1.2, 1.7, '#2f86ae', 2, (('#ffd9a0', .07), ('#5fb8c4', .26)), .04)
    x = .2 + .30 * t; y = -2.25 + .08 * math.sin(d * 2.1); rt = .045 * math.sin(d * 1.9)
    with p.push(x, y, rt, .95):
        ship(p, d, 1.05, 0)
        # low sun behind: a warm edge of light down the front of the sails
    foam(p, x - 2.8, x + 2.6, lambda X: -2.98 + 0 * X, 5, .26, 11, 0)
    g = R[80:125]; u = (d * 1.1 + g[:, 0]) % 1; p.dots(x + 2.9 - 1.8 * u * g[:, 1] + .9 * u * g[:, 5], -2.9 + (2.2 * u - 2.4 * u * u) * (.4 + g[:, 2]), .02 + .07 * g[:, 3] ** 2, '#ffffff')
    X, Y = sea(p, d * .9, -3.05, .22, 1.4, 1.9, '#1f6f9e', 4, (('#ffe9c4', .10), ('#49a9bd', .42)), .055); sea(p, d * 1.1, -4.7, .28, 1.7, 2.1, '#165684', 1, (('#bfeee6', .11), ('#2a83ac', .5)), .07)
    for i in range(6):
        gx = -5.5 + 2.1 * i + 1.5 * t + .5 * math.sin(i * 5); gy = 2.4 + 1.3 * math.sin(i * 2.4) + .3 * math.sin(d * 1.5 + i) + .35 * t; s = .55 + .35 * (i % 3) / 2; fl = math.sin(d * 9 + i * 2) * .30
        with p.push(gx, gy, .08, s): p.fill([(0, .06), (.45, .32 + fl), (1.05, .10 + fl * 1.7, 1), (.45, .14 + fl * .8), (.10, -.10), (-.10, -.10), (-.45, .14 + fl * .8), (-1.05, .10 + fl * 1.7, 1), (-.45, .32 + fl)], '#ffffff', line=.05); p.fill([(-.10, -.02), (.02, .13), (.28, .05), (.36, .0, 1), (.2, -.10), (-.2, -.12)], '#ffffff', line=.04)
    return (.2 + .9 * k, lerp(-2.0, .75, k), lerp(1.55, 1.0, k), 0)
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; o, want, st = a[0], a[1], int(a[2]); of = int(a[3]) if len(a) > 3 else 0; os.makedirs(o, exist_ok=True); S = stage()
    for n, N in CUTS.items():
        if want != 'all' and n not in want.split(','): continue
        for f in range(of, N, st):
            q = f'{o}/{n}_{f:04d}.png'
            if os.path.exists(q): continue
            p = Page(f // 2); c = globals()['shot_' + n](p, f); shoot(S, p, q, c)
