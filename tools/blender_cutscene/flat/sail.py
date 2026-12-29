from ink import *
WD = dict(hull='#7a4326', dk='#4c2719', trim='#d9a441', sail='#fbf0d6', shade='#d9b98f', red='#c8302c', rope='#2a1a1c')
def tint(c, k, to): return '#%02x%02x%02x' % tuple(int(255 * v) for v in np.clip(rgb(c) * (1 - k) + rgb(to) * k, 0, 1))
def cross(p, x, y, r, col, clip, skew=0):
    a, b, c = r, r * .42, r * .13; P = [(c, c), (a, b), (a, -b), (c, -c), (b, -a), (-b, -a), (-c, -c), (-a, -b), (-a, b), (-c, c), (-b, a), (b, a)]; p.fill([(x + q[0] * .86 + skew * (1 - (q[1] / r) ** 2) * .5, y + q[1], 1) for q in P], col, clip=clip)
def ship(p, t, wind=1.0, dark=0, to='#1c2c4c', w=.055, light='#ffd35c', glow=False):
    k = {a: tint(b, dark, to) for a, b in WD.items()}; L = '#160f22'; fl = lambda f, q=0: math.sin(t * f + q)
    for a, b in (((-2.9, 1.5), (-1.9, 3.9)), ((.2, 5.6), (3.1, 1.2)), ((.2, 5.6), (-2.6, 1.5)), ((1.9, 4.5), (4.8, 2.15)), ((.2, 5.2), (1.9, 4.3))): p.ink([a, b], w * .45, k['rope'], wob=0)
    for x, h, r in ((-1.9, 4.1, .07), (.2, 5.9, .10), (1.95, 4.7, .08)): p.fill([(x - r, .5, 1), (x + r, .5, 1), (x + r * .6, h, 1), (x - r * .6, h, 1)], k['hull'], line=w * .6)
    p.fill([(3.0, 1.0, 1), (4.95, 2.15, 1), (4.9, 2.27, 1), (2.9, 1.25, 1)], k['hull'], line=w * .6)
    for x, h, s, q in ((.2, 5.9, 1.25, 0), (1.95, 4.7, .9, 1), (-1.9, 4.1, .7, 2)):      # flags
        N = 6; up = [(x - i / N * s, h - .02 + .10 * math.sin(t * 9 - i * 1.15 + q) * i / N) for i in range(N + 1)]; lo = [(a, b - .36 * (1 - .55 * i / N)) for i, (a, b) in enumerate(up)]; p.fill([(*up[0], 1)] + up[1:] + lo[::-1][:-1] + [(*lo[0], 1)], k['red'], line=w * .6)
    lat = p.fill([(-3.25, 1.75, 1), (-2.4, 3.1), (-1.15, 4.1, 1), (-1.0 + .22 * wind, 2.9), (-1.05, 1.65, 1), (-2.1, 1.55)], k['sail'], line=w); p.shade(lat, .30, .12, k['shade'])
    def sail(x, y0, y1, a, b, bl, cr=True):
        bl *= wind * (1 + .07 * fl(4, x)); m = (y0 + y1) / 2; P = [(x - a, y1, 1), (x + a, y1, 1), (x + (a + b) / 2 + bl, m), (x + b * 1.0 + bl * .25, y0, 1), (x + bl * .55, y0 + .22), (x - b + bl * .25, y0, 1), (x - (a + b) / 2 + bl * .80, m)]; A = p.fill(P, k['sail']); p.shade(A, .26, .16, k['shade']); cr and cross(p, x + bl * .55, m + .04, (y1 - y0) * .36, k['red'], A, bl * .3)
        for q in (-.38, .36): p.ink([(x + a * q, y1), (x + (a + b) / 2 * q + bl * .85, m), (x + b * q + bl * .3, y0 + .15)], w * .35, tint(WD['shade'], dark, to), clip=A)
        p.ink(A, w, L, closed=True, world=True); p.fill([(x - a * 1.12, y1 - .05, 1), (x + a * 1.12, y1 - .05, 1), (x + a * 1.12, y1 + .07, 1), (x - a * 1.12, y1 + .07, 1)], k['dk'], line=w * .5)
    sail(1.95, 3.35, 4.15, .55, .72, .30, False); sail(1.95, 1.45, 3.15, .80, .95, .55); sail(.2, 4.05, 5.15, .68, .95, .35, False); sail(.2, 1.35, 3.85, 1.12, 1.30, .72)
    H = p.fill([(-3.15, 2.0, 1), (-2.95, .3), (-2.35, -.75), (-.5, -1.12), (1.8, -1.0), (2.85, -.25), (3.45, 1.35, 1), (1.95, 1.15, 1), (1.85, .62, 1), (-.95, .5, 1), (-1.05, 1.15, 1), (-1.95, 1.2, 1), (-2.05, 1.85, 1)], k['hull']); p.shade(H, .10, .62, k['dk'])
    for y in (.18, -.18, -.52): p.ink([(-3, y + .22), (-1, y - .04), (1.4, y - .02), (3.4, y + .42)], w * .5, L, clip=H, wob=.5)
    p.ink([(-3.1, .72), (-1, .36), (1.6, .42), (3.4, 1.0)], .11, k['trim'], clip=H, wob=0)
    p.ink(H, w * 1.2, L, closed=True, world=True)
    for x in (-2.72, -2.36): p.fill([(x, 1.05, 1), (x + .22, 1.03, 1), (x + .22, 1.38, 1), (x, 1.40, 1)], light, line=w * .5)
    p.ink([(-3.1, 1.95), (-3.12, 2.35)], w * 1.2, k['rope']); p.fill([(-3.24, 2.25, 1), (-3.0, 2.25, 1), (-2.98, 2.52, 1), (-3.12, 2.66, 1), (-3.26, 2.52, 1)], light, line=w * .6)
    if glow: p.glow(-3.12, 2.4, 1.2, light, .5)
