# Props: crates, barrels, sacks, pots, rocks, bushes, trees, fences, walls,
# market goods. Each returns (canvas, anchor) where anchor is the pixel that
# sits on the ground (centre of the base).
import math
from px import C, P, H, ball, cyl, outline, under, band, lit, hx, SHADOW


def ground_shadow(w, h, cx, base, rx, ry=2.5, dx=2, strength=1.0):
    """Contact shadow plus a softer cast shadow to the lower right."""
    s = C(w, h)
    s.ell_shade(cx + dx + 1, base + 0.5, rx * 1.15, ry + 0.8, 0.16 * strength)
    s.ell_shade(cx + dx * 0.5, base, rx, ry, 0.30 * strength)
    return s


def finish(obj, shadow, anchor, line=True):
    if line:
        outline(obj)
    return under(shadow, obj), anchor


# ---------------------------------------------------------------- crates, barrels

def crate(stack=False):
    w = P['wood']
    W, Hh = 18, 24 if stack else 17
    o = C(W, Hh)
    def box(x, y, s):
        top = 5
        o.r(x, y, s, top, w[4])                    # lid, lit from above
        o.r(x, y + 2, s, 1, w[3])
        o.r(x, y, s, 1, w[5])
        o.r(x, y + top, s, s - top, w[3])          # front face
        for k in range(1, 3):
            o.r(x, y + top + k * (s - top) // 3, s, 1, w[2])   # plank gaps
        o.r(x, y + top, 1, s - top, w[4])          # lit left edge
        o.r(x + s - 1, y + top, 1, s - top, w[2])  # dark right edge
        o.r(x, y + s - 1, s, 1, w[1])              # base
        o.line(x + 1, y + top + 1, x + s - 2, y + s - 2, w[2])   # cross brace
        o.p(x + 1, y + top + 1, w[5]); o.p(x + s - 2, y + top + 1, w[5])
        o.shade(x, y + top, s, 1, 0.35)            # lid lip shadow
    if stack:
        box(1, 9, 14)
        box(3, 0, 11)
        o.shade(3, 9, 11, 2, 0.35)
    else:
        box(1, 2, 14)
    return finish(o, ground_shadow(W, Hh, 8, Hh - 2, 7), (8, Hh - 2))


def barrel():
    w, m = P['wood'], P['metal']
    W, Hh = 14, 17
    o = C(W, Hh)
    cyl(o, 1, 3, 11, 12, w)
    for x in range(1, 12, 3):
        for y in range(4, 15):
            o.p(x, y, w[max(1, band(lit(((x + 0.5 - 6.5) / 5.5, -0.1, 0.8)), 6) - 1)])
    for y in (5, 11):
        cyl(o, 1, y, 11, 1, m, lo=1)
    o.ell(6.5, 3.5, 5.5, 2.5, w[4])                # lid
    o.ell(6.5, 3.8, 4.2, 1.6, w[3])
    o.r(3, 3, 7, 1, w[5])
    return finish(o, ground_shadow(W, Hh, 6, Hh - 2, 6), (6, Hh - 2))


def sack(col='cream'):
    r = P[col]
    W, Hh = 14, 14
    o = C(W, Hh)
    ball(o, 6.5, 8.5, 5.5, r, ry=4.5, lo=1)
    ball(o, 6.5, 3.5, 2.2, r, ry=2, lo=1, hi=False)
    o.r(5, 5, 3, 1, P['wood'][2])                  # tie
    return finish(o, ground_shadow(W, Hh, 6, Hh - 2, 6), (6, Hh - 2))


def pot(col='terra', tall=False):
    r = P[col]
    W, Hh = 12, 18 if tall else 14
    o = C(W, Hh)
    prof = ([2, 3, 2, 3, 4, 5, 5, 5, 5, 4, 4, 3, 3, 2, 2, 2] if tall else [3, 2, 3, 4, 5, 5, 5, 5, 4, 3, 2])
    top = Hh - 2 - len(prof)
    for i, half in enumerate(prof):
        y = top + i
        for xx in range(-half, half):
            nx = (xx + 0.5) / half
            ny = -0.3 if i < len(prof) / 2 else 0.3
            o.p(6 + xx, y, r[band(lit((nx * 0.95, ny, math.sqrt(max(0, 1 - nx * nx)))), 6, 1)])
    o.r(6 - prof[0], top, prof[0] * 2, 1, r[1])     # dark mouth
    o.r(6 - prof[0] + 1, top + 4 if not tall else top + 6, 2, 1, r[5])
    if col == 'terra':   # a painted band
        y = top + len(prof) // 2
        for xx in range(-5, 5):
            if o.get(6 + xx, y)[3]:
                o.p(6 + xx, y, P['wood'][1] if xx % 3 else P['cream'][4])
    return finish(o, ground_shadow(W, Hh, 6, Hh - 2, 5), (6, Hh - 2))


# ---------------------------------------------------------------- rocks

def rock(size, seed=0, moss=False):
    rp = P['stone']
    W, Hh = {'s': (12, 10), 'm': (16, 14), 'l': (28, 22)}[size]
    o = C(W, Hh)
    cx, cy = W / 2 - 0.5, Hh / 2
    rx, ry = W / 2 - 1.5, Hh / 2 - 1.5
    # facets: a few seed points, each with its own tilted normal
    seeds = []
    for k in range(5 if size != 'l' else 9):
        sx = cx + (H(k, seed, 1) - 0.5) * rx * 1.6
        sy = cy + (H(k, seed, 2) - 0.5) * ry * 1.6
        dx, dy = (sx - cx) / rx, (sy - cy) / ry
        nz = math.sqrt(max(0.05, 1 - min(0.95, dx * dx + dy * dy)))
        tilt = (H(k, seed, 3) - 0.5) * 0.5
        seeds.append((sx, sy, (dx + tilt, dy - abs(tilt), nz)))
    for y in range(Hh):
        for x in range(W):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            wob = (H(int(math.atan2(dy, dx) * 3), seed, 4) - 0.5) * 0.25
            if dx * dx + (dy * 1.1) ** 2 > 1 + wob or y > Hh - 2:
                continue
            best = min(seeds, key=lambda s: (s[0] - x) ** 2 + (s[1] - y) ** 2)
            k = band(lit(best[2]) - 0.3 - max(0, dy) * 0.35, 6, 1)
            o.p(x, y, rp[k])
    if moss:
        g = P['grass']
        for x in range(W):
            for y in range(Hh):
                if o.get(x, y)[3] and not o.get(x, y - 1)[3] and H(x, seed, 9) > 0.35:
                    o.p(x, y, g[4]); o.p(x, y + 1, g[3])
    return finish(o, ground_shadow(W + 3, Hh + 1, cx, Hh - 2, rx * 0.95, 2.2), (int(cx), Hh - 2))


# ---------------------------------------------------------------- plants

def clusters(o, blobs, rp):
    """Leaf canopy: draw dark backs first, then each blob lit from the top left."""
    for (x, y, r) in blobs:
        o.ell(x + 0.5, y + 1, r + 0.5, r + 0.5, rp[1])
    for (x, y, r) in sorted(blobs, key=lambda b: b[1]):
        ball(o, x, y, r, rp, lo=1, hi=False)
        o.p(x - r * 0.4, y - r * 0.55, rp[5])


def bush(kind=0):
    W, Hh = 18, 15
    o = C(W, Hh)
    blobs = [(5, 9, 4), (12, 9, 4), (8.5, 6, 4.5), (9, 10, 4)]
    clusters(o, blobs, P['leaf'])
    if kind == 1:   # flowering
        for i in range(6):
            x, y = 3 + int(H(i, 7, 1) * 12), 4 + int(H(i, 7, 2) * 8)
            if o.get(x, y)[3]:
                o.p(x, y, hx('#f2a0b8')); o.p(x, y + 1, hx('#a84a6a'))
    return finish(o, ground_shadow(W + 2, Hh + 1, 9, Hh - 2, 7), (9, Hh - 2))


def tree_round():
    W, Hh = 36, 44
    o = C(W, Hh)
    w = P['wood']
    cyl(o, 14, 24, 6, 18, w)                       # trunk
    o.r(12, 40, 3, 2, w[2]); o.r(19, 40, 3, 2, w[1])   # roots
    for y in range(26, 41, 4):
        o.p(16, y, w[1]); o.p(18, y + 2, w[1])     # bark
    blobs = [(9, 20, 6), (26, 20, 6), (17, 22, 7), (12, 12, 7), (23, 12, 7), (17, 7, 6), (17, 16, 7)]
    clusters(o, blobs, P['leaf'])
    o.shade(13, 27, 8, 3, 0.4, only_solid=True)    # canopy shadow on the trunk
    return finish(o, ground_shadow(W + 4, Hh, 18, Hh - 2, 11, 3.5, dx=4), (17, Hh - 2))


def tree_pine():
    W, Hh = 26, 46
    o = C(W, Hh)
    cyl(o, 11, 36, 4, 8, P['wood'])
    rp = P['pine']
    tiers = [(36, 11), (28, 9), (20, 7), (12, 5)]
    for (base, half) in tiers:
        hgt = 12
        for i in range(hgt):
            y = base - hgt + i
            hw = max(1, round(half * (i + 1) / hgt))
            for xx in range(-hw, hw + 1):
                nx = xx / (half + 0.5)
                L = lit((nx, -0.2 + 0.6 * (i / hgt), 0.75))
                k = band(L, 6, 1)
                if i == hgt - 1:
                    k = max(1, k - 1)              # dark underside of each tier
                if (xx + i) % 4 == 0 and k > 2:
                    k -= 1                         # needle texture
                o.p(13 + xx, y, rp[k])
        for xx in range(-half, 0, 3):
            o.p(13 + xx, base - 2, rp[5])
    return finish(o, ground_shadow(W + 4, Hh, 13, Hh - 2, 8, 3, dx=4), (13, Hh - 2))


def tree_cypress():
    W, Hh = 14, 38
    o = C(W, Hh)
    cyl(o, 5, 31, 3, 5, P['wood'])
    blobs = [(7, 26, 4), (6.5, 20, 4.2), (7, 14, 3.8), (6.5, 8, 3.2), (6.5, 4, 2.2)]
    clusters(o, blobs, P['pine'])
    return finish(o, ground_shadow(W + 4, Hh, 6, Hh - 2, 5, 2.5, dx=3), (6, Hh - 2))


def tree_palm():
    W, Hh = 38, 44
    o = C(W, Hh)
    w = P['wood']
    # trunk leans right with ring segments
    for i in range(30):
        y = 41 - i
        x = 17 + round(math.sin(i / 30 * 1.6) * 4)
        cyl(o, x, y, 4, 1, w)
        if i % 3 == 0:
            o.r(x, y, 4, 1, w[1])
    cx, cy = 21, 12
    rp = P['leaf']
    for k, ang in enumerate([-2.9, -2.3, -1.6, -0.8, -0.2, 0.4, 2.6]):
        ln = 14 if k not in (2, 3) else 10
        for t in range(ln):
            x = cx + math.cos(ang) * t
            y = cy + math.sin(ang) * t * 0.7 + (t * t) / 28
            top = rp[4] if ang < -1.3 else rp[3]
            o.p(x, y, top)
            o.p(x, y + 1, rp[2])
            if t > 2 and t % 2 == 0:
                o.p(x, y + 2, rp[1])
    ball(o, cx - 1, cy + 2, 2, P['wood'], lo=1)   # coconuts
    ball(o, cx + 2, cy + 2, 2, P['wood'], lo=1)
    return finish(o, ground_shadow(W + 4, Hh, 19, Hh - 2, 8, 2.5, dx=5), (19, Hh - 2))


# ---------------------------------------------------------------- fences and walls

def fence(kind):
    """kind: h (runs left-right across one tile), v (runs up-down), post, gate."""
    w = P['wood']
    o = C(16, 18)
    sh = C(16, 18)
    def post(x, top=3):
        o.r(x, top, 3, 14 - top, w[3])
        o.r(x, top, 1, 14 - top, w[4])
        o.r(x + 2, top, 1, 14 - top, w[2])
        o.r(x, top, 3, 1, w[5])                  # cut top
        sh.r(x + 1, 16, 4, 1, SHADOW + (80,))
    def rail(y):
        o.r(0, y, 16, 2, w[3])
        o.r(0, y, 16, 1, w[4])
        o.shade(0, y + 2, 16, 1, 0.3)
        sh.r(0, y + 7, 16, 1, SHADOW + (55,))
    if kind == 'h':
        rail(6); rail(11); post(2); post(11)
    elif kind == 'gate':
        post(0); post(13)
        for x in range(3, 13, 3):
            o.r(x, 5, 2, 10, w[3]); o.r(x, 5, 1, 10, w[4])
        o.r(3, 7, 10, 1, w[2]); o.r(3, 12, 10, 1, w[2])
        o.line(3, 12, 12, 7, w[4])
    elif kind == 'v':
        o.r(6, 0, 4, 16, w[3]); o.r(6, 0, 1, 16, w[4]); o.r(9, 0, 1, 16, w[2])
        post(6, 4)
        sh.r(10, 0, 2, 16, SHADOW + (60,))
    else:
        post(6)
    outline(o)
    out = under(sh, o)
    return out, (8, 15)


def low_wall(kind):
    """Knee-high fieldstone wall. kind: h, v, end."""
    rp = P['stone']
    o = C(16, 18)
    sh = C(16, 18)
    if kind == 'v':
        o.r(4, 0, 8, 16, rp[3])
        for y in range(0, 16, 4):
            o.r(4, y, 8, 1, rp[4]); o.r(4 + (y // 4 % 2) * 4, y, 1, 4, rp[2])
        o.r(11, 0, 1, 16, rp[2])
        sh.r(12, 0, 3, 16, SHADOW + (70,))
        return under(sh, outline(o)), (8, 15)
    x0, x1 = (0, 16) if kind == 'h' else (2, 14)
    o.r(x0, 4, x1 - x0, 4, rp[4])                  # cap, lit
    o.r(x0, 4, x1 - x0, 1, rp[5])
    o.r(x0, 8, x1 - x0, 7, rp[3])                  # face
    for yy, off in ((8, 0), (11, 3)):
        for x in range(x0 + off, x1, 6):
            o.r(x, yy, 5, 3, rp[3]); o.r(x, yy, 5, 1, rp[4]); o.p(x + 4, yy + 2, rp[2])
            o.r(x + 5, yy, 1, 3, rp[1])
    o.r(x0, 14, x1 - x0, 1, rp[1])
    o.shade(x0, 8, x1 - x0, 1, 0.35)               # cap overhang
    for x in range(x0, x1, 5):                     # moss on the cap
        if H(x, 3, 5) > 0.5:
            o.p(x, 4, P['grass'][4]); o.p(x + 1, 4, P['grass'][3])
    sh.r(x0 + 2, 15, x1 - x0, 2, SHADOW + (70,))
    return under(sh, outline(o)), (8, 15)


def well():
    rp, w = P['stone'], P['wood']
    W, Hh = 26, 30
    o = C(W, Hh)
    o.ell(12, 18, 10, 4, rp[4])                    # rim top
    o.ell(12, 18, 7.5, 2.6, P['water'][1])         # dark water hole
    o.ell(11, 17.5, 3, 1, P['water'][3])
    o.r(2, 18, 21, 8, rp[3])                       # round wall face
    cyl(o, 2, 18, 21, 8, rp)
    for y in (20, 23):
        for x in range(3 + (y % 2) * 2, 22, 5):
            o.r(x, y, 1, 3, rp[1])
        o.r(2, y, 21, 1, rp[2])
    cyl(o, 3, 5, 2, 14, w); cyl(o, 19, 5, 2, 14, w)   # posts
    o.r(2, 4, 21, 2, w[4]); o.r(2, 4, 21, 1, w[5]); o.r(2, 6, 21, 1, w[1])
    o.r(11, 6, 1, 8, P['cream'][2])                 # rope
    cyl(o, 9, 13, 6, 4, w)                          # bucket
    o.r(9, 13, 6, 1, P['metal'][3])
    return finish(o, ground_shadow(W + 2, Hh, 12, Hh - 4, 11, 3.5, dx=3), (12, Hh - 4))


# ---------------------------------------------------------------- market goods

def goods(kind):
    W, Hh = 16, 12
    o = C(W, Hh)
    w = P['wood']
    if kind in ('fruit', 'fish', 'grain'):
        # a shallow basket: woven rim and body
        for y in range(6, 11):
            for x in range(1, 15):
                o.p(x, y, w[4] if (x + y) % 2 else w[3])
        o.r(1, 10, 14, 1, w[2])
        o.r(1, 6, 14, 1, w[5])
        if kind == 'fruit':
            cols = ['orange', 'red', 'gold', 'orange', 'red', 'green']
            spots = [(3, 5), (6, 4), (9, 5), (12, 4), (5, 2), (10, 2)]
            for (x, y), col in zip(spots, cols):
                ball(o, x + 0.5, y + 0.5, 2, P[col], lo=1)
        elif kind == 'fish':
            for i, y in enumerate((3, 5)):
                for x in range(2, 14):
                    o.p(x, y, P['metal'][4] if (x + i) % 3 else P['metal'][5])
                    o.p(x, y + 1, P['blue'][2])
                o.p(2 + i * 3, y, LINE_EYE)
        else:
            ball(o, 8, 6, 6, P['gold'], ry=3.2, lo=1)
    elif kind == 'spice':
        for x0, col in ((1, 'orange'), (6, 'red'), (11, 'gold')):
            ball(o, x0 + 2, 7, 3, P[col], ry=2.4, lo=1)
            o.r(x0, 8, 5, 3, P['cream'][3]); o.r(x0, 8, 5, 1, P['cream'][4]); o.r(x0 + 4, 8, 1, 3, P['cream'][1])
    elif kind == 'cloth':
        for i, col in enumerate(('red', 'blue', 'purple')):
            y = 8 - i * 3
            o.r(1 + i, y, 14 - i * 2, 3, P[col][3])
            o.r(1 + i, y, 14 - i * 2, 1, P[col][4])
            o.r(1 + i, y + 2, 14 - i * 2, 1, P[col][1])
            o.r(14 - i, y, 1, 3, P[col][2])
    elif kind == 'pots':
        for x0, col, hgt in ((1, 'terra', 7), (6, 'cream', 9), (11, 'terra', 6)):
            for y in range(Hh - hgt - 1, Hh - 1):
                cyl(o, x0, y, 4, 1, P[col], lo=1)
            o.r(x0 + 1, Hh - hgt - 1, 2, 1, P[col][0])
    elif kind == 'rug':
        o.r(1, 4, 14, 7, P['red'][2])
        o.r(1, 4, 14, 1, P['red'][4])
        o.r(3, 6, 10, 3, P['gold'][3]); o.r(5, 7, 6, 1, P['blue'][3])
        o.r(1, 10, 14, 1, P['red'][1])
    outline(o)
    return o, (8, Hh - 1)


LINE_EYE = hx('#120a18')


def shadows():
    out = {}
    for w in (8, 12, 16, 24, 32, 48):
        h = max(4, w // 4)
        c = C(w + 2, h + 2)
        c.ell_shade(w / 2 + 1, h / 2 + 1, w / 2, h / 2, 0.16)
        c.ell_shade(w / 2 + 0.5, h / 2 + 1, w / 2 * 0.72, h / 2 * 0.7, 0.24)
        out[f'shadow_ell_{w}'] = (c, (w // 2 + 1, h // 2 + 1))
    # strips that match the shadow pass in src/core/tiles.js
    s = C(16, 6); s.r(0, 0, 16, 3, SHADOW + (66,)); s.r(0, 3, 16, 3, SHADOW + (33,))
    out['shadow_wall_s'] = (s, (0, 0))
    e = C(6, 16); e.r(0, 3, 3, 13, SHADOW + (51,)); e.r(3, 6, 2, 10, SHADOW + (26,))
    out['shadow_wall_e'] = (e, (0, 0))
    a = C(16, 3); a.r(0, 0, 16, 1, SHADOW + (90,)); a.r(0, 1, 16, 1, SHADOW + (45,))
    out['shadow_ao_s'] = (a, (0, 0))
    return out


def build():
    out = {}
    out['crate'] = crate()
    out['crate_stack'] = crate(True)
    out['barrel'] = barrel()
    out['sack'] = sack('cream')
    out['sack_grain'] = sack('gold')
    out['pot'] = pot('terra')
    out['amphora'] = pot('terra', True)
    out['jar_cream'] = pot('cream')
    for k in ('s', 'm', 'l'):
        out[f'rock_{k}'] = rock(k, {'s': 1, 'm': 4, 'l': 7}[k])
    out['rock_m_moss'] = rock('m', 5, True)
    out['bush'] = bush(0)
    out['bush_flower'] = bush(1)
    out['tree_round'] = tree_round()
    out['tree_pine'] = tree_pine()
    out['tree_cypress'] = tree_cypress()
    out['tree_palm'] = tree_palm()
    for k in ('h', 'v', 'post', 'gate'):
        out[f'fence_{k}'] = fence(k)
    for k in ('h', 'v', 'end'):
        out[f'wall_low_{k}'] = low_wall(k)
    out['well'] = well()
    for k in ('fruit', 'fish', 'grain', 'spice', 'cloth', 'pots', 'rug'):
        out[f'goods_{k}'] = goods(k)
    out.update(shadows())
    return out
