# Big structures: city walls, towers, gates, bridges, docks, sea walls.
from px import C, P, H, cyl, outline, under, hx, SHADOW
from buildings import wall_px, lighten

DARK = hx('#1c1424')


def ashlar(o, x0, y0, w, h, tx=0, rp=None, row=6, blk=10):
    rp = rp or P['stone']
    for y in range(h):
        r = y // row
        yy = y % row
        for x in range(w):
            off = (r * 5) % blk
            bx = (x + tx + off) // blk
            xx = (x + tx + off) % blk
            tone = 3 + (1 if H(bx, r, 61) > 0.72 else 0) - (1 if H(bx, r, 62) > 0.72 else 0)
            # walls get darker toward the ground (ambient occlusion)
            if y > h * 0.7:
                tone -= 1
            tone = max(1, tone)
            if yy == row - 1 or xx == blk - 1:
                col = rp[0 if y > h * 0.7 else 1]
            elif yy == 0 or xx == 0:
                col = rp[min(5, tone + 1)]
            elif yy == row - 2 or xx == blk - 2:
                col = rp[tone - 1]
            else:
                col = rp[tone]
            o.p(x0 + x, y0 + y, col)


def crenels(o, x0, y0, w, tx=0, rp=None):
    """Merlons along the top, each lit on top and left, dark on the right."""
    rp = rp or P['stone']
    for x in range(w):
        m = (x + tx) % 8
        if m < 5:
            o.p(x0 + x, y0, rp[5])
            for y in range(1, 5):
                o.p(x0 + x, y0 + y, rp[4] if m == 0 else (rp[2] if m == 4 else rp[3]))
        else:
            o.p(x0 + x, y0 + 4, rp[2])   # gap: you see the walkway behind


def city_wall(tx=0):
    rp = P['stone']
    o = C(16, 42)
    crenels(o, 0, 0, 16, tx)
    o.r(0, 5, 16, 6, rp[4]); o.r(0, 5, 16, 1, rp[5])        # walkway top, lit
    o.shade(0, 5, 16, 2, 0.3)                                 # merlons shade the walkway
    o.r(0, 10, 16, 1, rp[5])                                  # front edge of the walkway
    ashlar(o, 0, 11, 16, 27, tx)
    o.r(0, 38, 16, 1, rp[0])
    s = C(16, 42)
    s.r(0, 39, 16, 3, SHADOW + (70,))
    return under(s, o), (8, 38)


def tower():
    rp = P['stone']
    W = 32
    o = C(W + 6, 56)
    crenels(o, 0, 0, W, 2)
    o.r(0, 5, W, 7, rp[4]); o.r(0, 5, W, 1, rp[5]); o.shade(0, 5, W, 2, 0.3)
    o.r(0, 11, W, 1, rp[5])
    ashlar(o, 0, 12, W, 40, 3)
    o.r(0, 12, 1, 40, rp[5]); o.r(W - 1, 12, 1, 40, rp[1])
    for y in (20, 34):                                        # arrow slits
        o.r(W // 2 - 1, y, 2, 7, DARK); o.p(W // 2 - 1, y, rp[1]); o.r(W // 2 - 2, y + 7, 4, 1, rp[5])
    o.r(0, 52, W, 1, rp[0])
    outline(o)
    s = C(W + 6, 56)
    s.r(W, 8, 4, 44, SHADOW + (64,))
    s.r(3, 53, W, 3, SHADOW + (70,))
    return under(s, o), (W // 2, 52)


def gate():
    rp, wd, m = P['stone'], P['wood'], P['metal']
    W = 48
    o = C(W + 6, 56)
    crenels(o, 0, 0, W, 1)
    o.r(0, 5, W, 7, rp[4]); o.r(0, 5, W, 1, rp[5]); o.shade(0, 5, W, 2, 0.3)
    o.r(0, 11, W, 1, rp[5])
    ashlar(o, 0, 12, W, 40, 1)
    # the arch: dark tunnel, doors set back, light voussoir stones around it
    cx, aw, top = W // 2, 20, 22
    for y in range(top, 52):
        for x in range(cx - aw // 2, cx + aw // 2):
            dx = (x + 0.5 - cx) / (aw / 2)
            dy = (y - (top + aw / 2)) / (aw / 2)
            if y < top + aw / 2 and dx * dx + dy * dy > 1:
                continue
            o.p(x, y, DARK)
            if y > top + 4 and abs(x + 0.5 - cx) < aw / 2 - 2:
                k = 2 if (x - cx) % 3 else 1
                o.p(x, y, wd[k + (1 if x < cx else 0)])
    for x in range(cx - aw // 2 + 2, cx + aw // 2 - 2):
        for y in (30, 40):
            o.p(x, y, m[2])
        if x % 3 == 0:
            o.p(x, 30, m[4]); o.p(x, 40, m[4])
    o.r(cx, top + 6, 1, 52 - top - 6, DARK)
    o.shade(cx - aw // 2, top, aw, 6, 0.5, only_solid=True)
    o.shade(cx - aw // 2, top, 3, 52 - top, 0.35, only_solid=True)
    for k in range(-aw // 2 - 2, aw // 2 + 2):               # voussoirs
        x = cx + k
        dx = (x + 0.5 - cx) / (aw / 2 + 1.5)
        if abs(dx) < 1:
            y = int(top + aw / 2 - (aw / 2 + 1.5) * (1 - dx * dx) ** 0.5)
            o.p(x, y, rp[5] if k % 3 else rp[2]); o.p(x, y - 1, rp[4] if k % 3 else rp[2])
    # two banners
    for bx, col in ((8, 'red'), (W - 13, 'red')):
        o.r(bx, 14, 5, 14, P[col][3]); o.r(bx, 14, 1, 14, P[col][4]); o.r(bx + 4, 14, 1, 14, P[col][1])
        o.r(bx, 13, 5, 1, P['gold'][4]); o.p(bx + 2, 19, P['gold'][5]); o.p(bx + 2, 20, P['gold'][3])
        o.p(bx + 1, 28, P[col][2]); o.p(bx + 3, 28, P[col][2])
    o.r(0, 52, W, 1, rp[0])
    outline(o)
    s = C(W + 6, 56)
    s.r(W, 8, 4, 44, SHADOW + (64,))
    s.r(3, 53, W, 3, SHADOW + (70,))
    return under(s, o), (W // 2, 52)


def bridge_h():
    wd = P['wood']
    W, Hh = 48, 28
    o = C(W, Hh)
    # back rail (seen over the deck)
    o.r(0, 3, W, 2, wd[3]); o.r(0, 3, W, 1, wd[4])
    for x in range(2, W, 10):
        cyl(o, x, 1, 3, 7, wd)
    # deck: boards across the walking direction
    for y in range(7, 19):
        for x in range(W):
            k = 2 if x % 4 == 3 else (4 if y == 7 else 3)
            if (x // 4 + y) % 7 == 0 and x % 4 == 1:
                k = 2
            o.p(x, y, wd[k])
    o.shade(0, 7, W, 2, 0.3)                       # back rail shadow on the deck
    # front beam (the side face of the bridge)
    o.r(0, 19, W, 3, wd[2]); o.r(0, 19, W, 1, wd[3]); o.r(0, 21, W, 1, wd[1])
    # front rail and posts
    o.r(0, 17, W, 2, wd[3]); o.r(0, 17, W, 1, wd[4])
    for x in range(2, W, 10):
        cyl(o, x, 15, 3, 6, wd)
        o.p(x, 15, wd[5])
    s = C(W, Hh)
    s.r(0, 22, W, 3, SHADOW + (90,))               # shadow on the water
    s.r(2, 25, W, 2, SHADOW + (45,))
    return under(s, o), (W // 2, 21)


def bridge_v():
    wd = P['wood']
    W, Hh = 28, 48
    o = C(W, Hh)
    for y in range(Hh):
        for x in range(4, 22):
            k = 2 if y % 4 == 3 else 3
            if y % 4 == 0:
                k = 4
            o.p(x, y, wd[k])
    for side, x in ((0, 1), (1, 21)):              # side rails: left lit, right in shade
        o.r(x, 0, 3, Hh, wd[4] if side == 0 else wd[2])
        o.r(x + (0 if side == 0 else 2), 0, 1, Hh, wd[5] if side == 0 else wd[1])
        for y in range(2, Hh, 10):
            o.r(x, y, 3, 3, wd[3]); o.r(x, y, 3, 1, wd[5])
    o.shade(4, 0, 2, Hh, 0.3)
    s = C(W, Hh)
    s.r(24, 0, 3, Hh, SHADOW + (90,))
    return under(s, o), (W // 2, Hh - 1)


def dock_edge():
    """Bottom row of a pier: planks, a front beam, pilings into the water."""
    wd, w = P['wood'], P['water']
    o = C(16, 26)
    for y in range(14):
        for x in range(16):
            k = 4 if y % 4 == 0 else (1 if y % 4 == 3 else 3)
            o.p(x, y, wd[k])
    o.r(0, 14, 16, 3, wd[2]); o.r(0, 14, 16, 1, wd[3]); o.r(0, 16, 16, 1, wd[1])
    for px in (2, 11):
        cyl(o, px, 17, 3, 6, wd)
        o.r(px, 19, 3, 1, P['green'][2])           # weed line at the water
        o.r(px - 1, 23, 5, 1, w[5]); o.p(px + 1, 23, w[6])
    s = C(16, 26)
    s.r(0, 17, 16, 4, SHADOW + (100,))
    s.r(0, 21, 16, 3, SHADOW + (50,))
    return under(s, o), (8, 16)


def dock_post():
    wd, w = P['wood'], P['water']
    o = C(10, 22)
    cyl(o, 2, 2, 5, 16, wd)
    o.r(2, 2, 5, 1, wd[5])
    o.r(1, 7, 7, 2, P['cream'][3]); o.r(1, 7, 7, 1, P['cream'][4])   # rope
    o.r(2, 14, 5, 1, P['green'][2])
    o.r(1, 18, 7, 1, w[5]); o.p(3, 18, w[6])
    s = C(10, 22)
    s.r(5, 18, 5, 3, SHADOW + (80,))
    return under(s, outline(o)), (4, 17)


def sea_wall(tx=0):
    """Stone quay face where land meets deep water ('E' in core tiles)."""
    rp, w = P['stone'], P['water']
    o = C(16, 24)
    o.r(0, 0, 16, 4, rp[4]); o.r(0, 0, 16, 1, rp[5]); o.r(0, 3, 16, 1, rp[2])   # coping
    ashlar(o, 0, 4, 16, 16, tx, row=5, blk=8)
    for x in range(16):                            # wet, darker stone near the water
        for y in range(16, 20):
            c = o.get(x, y)
            o.p(x, y, (int(c[0] * 0.7), int(c[1] * 0.78), int(c[2] * 0.85), 255))
        if H(x, tx, 70) > 0.6:
            o.p(x, 18, P['green'][2])
    o.r(0, 20, 16, 1, w[5])
    s = C(16, 24)
    s.r(0, 21, 16, 3, SHADOW + (90,))
    return under(s, o), (8, 19)


def build():
    out = {}
    out['city_wall'] = city_wall(0)
    out['city_wall_b'] = city_wall(16)
    out['city_tower'] = tower()
    out['city_gate'] = gate()
    out['bridge_h'] = bridge_h()
    out['bridge_v'] = bridge_v()
    out['dock_edge'] = dock_edge()
    out['dock_post'] = dock_post()
    out['sea_wall'] = sea_wall(0)
    out['sea_wall_b'] = sea_wall(16)
    return out
