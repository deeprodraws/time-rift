# Ground tiles (16x16, seamless), grass edges, water and shoreline.
import math
from px import C, P, H, vnoise, tiled, SHADOW, hx

T = 16


def grass(v):
    g = P['grass']
    c = C(T, T)
    for y in range(T):
        for x in range(T):
            n = vnoise(x, y, 4, 4, 10 + v)
            c.p(x, y, g[2] if n < 0.2 else g[3])
    # blade tufts: a lit tip, a mid body, a dark root
    for i in range(4 + v):
        x, y = int(H(i, v, 1) * T), int(H(i, v, 2) * T)
        c.p(x, y + 2, g[1])
        c.p(x, y + 1, g[3])
        c.p((x + 1) % T, (y + 1) % T, g[4])
        c.p(x, y % T, g[4])
        c.p((x - 1) % T, (y + 1) % T, g[3])
        if H(i, v, 3) > 0.5:
            c.p(x, (y - 1) % T, g[5])
    if v == 2:   # a few flowers
        for i, col in enumerate([hx('#f4ead0'), hx('#f2c84a'), hx('#e88aa0')]):
            x, y = 3 + int(H(i, 9, 4) * 10), 3 + int(H(i, 9, 5) * 10)
            c.p(x, y, col)
            c.p(x, y + 1, g[1])
    return c


def dirt(v):
    d = P['dirt']
    c = C(T, T)
    for y in range(T):
        for x in range(T):
            n = vnoise(x, y, 4, 4, 20 + v)
            c.p(x, y, d[2] if n < 0.16 else (d[4] if n > 0.86 else d[3]))
    for i in range(5 + v):   # pebbles: lit top, dark under
        x, y = int(H(i, v, 6) * T), int(H(i, v, 7) * T)
        w = 1 + int(H(i, v, 8) * 2)
        for k in range(w):
            c.p((x + k) % T, y, d[4])
            c.p((x + k) % T, (y + 1) % T, d[1])
    if v == 1:   # one cart rut
        for x in range(3, 11):
            c.p(x, 11, d[2])
            c.p(x, 12, d[1] if x % 5 else d[2])
    return c


def _stones(rp, rows, seed, round_=True):
    def fn(big, ox, oy):
        y = 0
        for ri, rh in enumerate(rows):
            x = int(H(ri, seed, 1) * 5)
            while x < T + 6:
                w = 5 + int(H(x, ri, seed) * 3)
                tone = 3 + (1 if H(x, ri, seed + 1) > 0.8 else 0) - (1 if H(x, ri, seed + 2) > 0.85 else 0)
                sx, sy = ox + x - 3, oy + y
                for yy in range(rh - 1):
                    for xx in range(w - 1):
                        corner = (xx in (0, w - 2)) and (yy in (0, rh - 2))
                        if corner and round_:
                            continue
                        col = rp[tone]
                        if yy == 0:
                            col = rp[min(5, tone + 1)]
                        elif yy == rh - 2:
                            col = rp[tone - 1]
                        big.p(sx + xx, sy + yy, col)
                    big.p(sx + w - 1, sy + yy, rp[2])         # side gap, soft
                x += w
            y += rh
    base = C(T, T)
    base.r(0, 0, T, T, rp[1])                              # gap under each row
    t = tiled(fn)
    base.paste(t, 0, 0)
    return base


def cobble(v):
    return _stones(P['cobble'], [5, 6, 5], 30 + v)


def flagstone(v):
    rp = P['stone']
    def fn(big, ox, oy):
        for (x, y, w, h, k) in [(0, 0, 9, 8, 0), (9, 0, 7, 8, 1), (0, 8, 6, 8, 2), (6, 8, 10, 8, 3)]:
            tone = 4 if H(k, v, 40) > 0.6 else 3
            for yy in range(h - 1):
                for xx in range(w - 1):
                    col = rp[tone]
                    if yy == 0:
                        col = rp[min(5, tone + 1)]
                    if yy == h - 2:
                        col = rp[tone - 1]
                    big.p(ox + x + xx, oy + y + yy, col)
            if H(k, v, 42) > 0.5:   # a crack
                cx, cy = ox + x + 2 + int(H(k, v, 43) * (w - 5)), oy + y + 2
                for i in range(4):
                    big.p(cx + (i % 2), cy + i, rp[tone - 2])
    base = C(T, T)
    base.r(0, 0, T, T, rp[2])
    base.paste(tiled(fn), 0, 0)
    return base


def sand(v):
    s = P['sand']
    c = C(T, T)
    c.r(0, 0, T, T, s[3])
    for k in range(3):
        y0 = 2 + k * 5 + v
        ph = H(k, v, 50) * 6.28
        for x in range(T):
            if H(x, k, 51 + v) < 0.25:
                continue
            y = (y0 + round(1.2 * math.sin(x / T * 6.283 + ph))) % T
            c.p(x, y, s[4])
            c.p(x, (y + 1) % T, s[2])
    for i in range(3):
        c.p(int(H(i, v, 52) * T), int(H(i, v, 53) * T), s[5])
    return c


def planks(v):
    w = P['wood']
    c = C(T, T)
    for y in range(T):
        row = y // 4
        for x in range(T):
            yy = y % 4
            col = w[3]
            if yy == 0:
                col = w[4]
            elif yy == 3:
                col = w[1]
            elif vnoise(x + row * 7, yy, 3, 6, 60 + v) > 0.7:
                col = w[2]
            c.p(x, y, col)
        joint = (row * 7 + v * 3) % T
        for yy in range(3):
            c.p(joint, row * 4 + yy, w[1])
        c.p((joint + 2) % T, row * 4 + 1, w[5])   # nail
    return c


# ---------------------------------------------------------------- grass edges
# Overlays drawn on top of any path tile where the neighbour is grass.
# A ragged lip of grass hangs over the path, and the path gets a thin shadow
# under lips on the top and left (light comes from the top left).

def _lip_depth(i, side):
    return 2 + (1 if H(i, side, 70) > 0.5 else 0) + (1 if H(i, side, 71) > 0.8 else 0)


def edge(side):
    g = P['grass']
    c = C(T, T)
    for i in range(T):
        d = _lip_depth(i, ord(side))
        for k in range(d):
            if side == 'n':
                x, y = i, k
            elif side == 's':
                x, y = i, T - 1 - k
            elif side == 'w':
                x, y = k, i
            else:
                x, y = T - 1 - k, i
            col = g[3]
            if k == d - 1:   # the very edge of the lip
                col = g[4] if side in ('s', 'e') else g[2]
            c.p(x, y, col)
        # shadow on the path just past the lip
        if side == 'n':
            c.p(i, d, SHADOW + (90,)); c.p(i, d + 1, SHADOW + (40,))
        if side == 'w':
            c.p(d, i, SHADOW + (80,)); c.p(d + 1, i, SHADOW + (35,))
    return c


def corner(which):
    """Rounds an outer corner (or fills an inner one) with a grass nub."""
    g = P['grass']
    c = C(T, T)
    cx = 0 if 'w' in which else T
    cy = 0 if 'n' in which else T
    for y in range(T):
        for x in range(T):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d < 4.6:
                c.p(x, y, g[3])
            elif d < 5.6 and ('n' in which or 'w' in which):
                c.p(x, y, SHADOW + (70,))
    return c


# ---------------------------------------------------------------- water

def water(f):
    """Two frames. Short lit wave dashes drift right between frames."""
    w = P['water']
    c = C(T, T)
    for y in range(T):
        for x in range(T):
            n = vnoise(x, y, 4, 4, 80)
            c.p(x, y, w[2] if n < 0.14 else w[3])
    waves = [(1, 2, 4), (9, 5, 3), (4, 9, 4), (12, 12, 3), (0, 14, 2)]
    for i, (x, y, ln) in enumerate(waves):
        x = (x + f * 2) % T
        for k in range(ln):
            c.p((x + k) % T, y, w[4])
            c.p((x + k) % T, y + 1, w[2])
        c.p((x + 1) % T, y, w[5])
    sx, sy = [(6, 3), (13, 9)][f]
    c.p(sx, sy, w[6])
    return c


def shore(side, f):
    """Overlay for a water tile whose neighbour on `side` is land."""
    w, d = P['water'], P['dirt']
    c = C(T, T)
    for i in range(T):
        wob = 1 if H(i // 3, f, 90) > 0.5 else 0
        if side == 'n':     # bank face and its shadow on the water
            c.p(i, 0, d[1]); c.p(i, 1, d[0])
            c.p(i, 2, SHADOW + (120,)); c.p(i, 3, SHADOW + (60,))
            c.p(i, 4 + wob, w[5] if (i + f) % 4 else w[6])
        elif side == 'w':
            c.p(0, i, d[1]); c.p(1, i, SHADOW + (110,)); c.p(2, i, SHADOW + (50,))
            c.p(3 + wob, i, w[5] if (i + f) % 4 else w[6])
        elif side == 's':   # shallow, sunny water then foam at the sand
            c.p(i, T - 1, w[6]); c.p(i, T - 2 - wob, w[6] if (i + f) % 3 else w[5])
            c.p(i, T - 3 - wob, w[4]); c.p(i, T - 4 - wob, w[4])
        else:
            c.p(T - 1, i, w[6]); c.p(T - 2 - wob, i, w[6] if (i + f) % 3 else w[5])
            c.p(T - 3 - wob, i, w[4])
    return c


def build():
    out = {}
    for v in range(3):
        out[f'grass_{v}'] = grass(v)
        out[f'dirt_{v}'] = dirt(v)
        out[f'cobble_{v}'] = cobble(v)
        out[f'sand_{v}'] = sand(v)
    for v in range(2):
        out[f'flagstone_{v}'] = flagstone(v)
        out[f'planks_{v}'] = planks(v)
    for s in 'nswe':
        out[f'edge_grass_{s}'] = edge(s)
    for k in ('nw', 'ne', 'sw', 'se'):
        out[f'edge_grass_{k}'] = corner(k)
    for f in range(2):
        out[f'water_{f}'] = water(f)
        for s in 'nswe':
            out[f'shore_{s}_{f}'] = shore(s, f)
    return out
