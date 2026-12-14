# Buildings (whole houses and their parts) and market stalls.
import math
from px import C, P, H, ball, cyl, outline, under, band, lit, hx, SHADOW, vnoise
import props

DARK = hx('#1c1424')
GLOW = hx('#f0b860')

STYLES = {
    # wall material, roof kind, door kind, window kind
    'mudbrick': ('mud', 'flat', 'curtain', 'lattice'),
    'stone':    ('stone', 'slate', 'arch', 'shutter'),
    'timber':   ('plaster', 'thatch', 'plank', 'cross'),
    'tile':     ('plaster', 'terra', 'arch', 'shutter'),
    'east':     ('plaster', 'east', 'noren', 'paper'),
}


# ---------------------------------------------------------------- walls

def wall_px(style, x, y, h):
    """Colour of a wall pixel at (x, y), y=0 at the top of the wall, h tall."""
    if style == 'mudbrick':
        m = P['mud']
        k = 3
        n = vnoise(x, y, 5, 64, 3)
        if n > 0.7:
            k = 4
        if y >= h - 4:
            k = 2                              # dust splashed up from the street
        # a chipped patch that shows the bricks under the plaster
        if 0.18 < vnoise(x, y, 6, 64, 7) < 0.24 and 3 < y < h - 5:
            k = 1 if (y % 3 == 0 or (x + (y // 3) * 2) % 5 == 0) else 2
        return m[k]
    if style == 'stone':
        rp = P['stone']
        row = y // 5
        yy = y % 5
        off = (row * 5) % 9
        bx = (x + off) // 9
        xx = (x + off) % 9
        tone = 3 + (1 if H(bx, row, 11) > 0.72 else 0) - (1 if H(bx, row, 12) > 0.75 else 0)
        if yy == 4 or xx == 8:
            return rp[1]
        if yy == 0 or xx == 0:
            return rp[min(5, tone + 1)]
        if yy == 3 or xx == 7:
            return rp[tone - 1]
        return rp[tone]
    # plaster walls (timber, tile, east)
    pl, w = P['plaster'], P['wood']
    k = 4 if vnoise(x, y, 4, 64, 5) > 0.25 else 3
    if style == 'timber':
        if y >= h - 4:                         # stone plinth
            return P['stone'][3 if (x // 4 + y) % 2 else 2] if y > h - 4 else P['stone'][4]
        xx = x % 16
        if xx in (0, 1) or y in (0, 1) or y in (h // 2, h // 2 + 1):
            return w[2] if (xx == 1 or y in (1, h // 2 + 1)) else w[3]
        lower = y > h // 2 + 1
        if lower and (abs((xx - 2) - (y - h // 2 - 2)) <= 0 or abs((15 - xx) - (y - h // 2 - 2)) <= 0):
            return w[2]
        return pl[k]
    if style == 'east':
        xx = x % 16
        if xx in (0, 1):
            return w[1] if xx == 1 else w[2]
        if y in (0, 1):
            return w[1]
        if y >= h - 2:
            return P['stone'][2]
        if y >= h - 11:                        # board panel along the bottom
            return w[3] if x % 3 else w[2]
        if y == h - 12:
            return w[1]
        return pl[min(5, k + 1)]
    # 'tile': warm plaster
    if y >= h - 3:
        return P['terra'][2] if y > h - 3 else P['terra'][3]
    return pl[k]


def paint_wall(o, style, x0, y0, w, h, tile_x=0):
    for y in range(h):
        for x in range(w):
            o.p(x0 + x, y0 + y, wall_px(style, x + tile_x, y, h))


# ---------------------------------------------------------------- doors and windows

def door(o, kind, x, y, w=10, h=18):
    wd, st = P['wood'], P['stone']
    if kind in ('arch', 'curtain'):
        frame = st if kind == 'arch' else P['mud']
        for yy in range(h):
            for xx in range(-1, w + 1):
                top = yy < w // 2
                if top:
                    dx = (xx + 0.5 - w / 2) / (w / 2 + 1)
                    dy = (w // 2 - yy) / (w / 2 + 1)
                    if dx * dx + dy * dy > 1:
                        continue
                edge = xx in (-1, w)
                if top:
                    dx2 = (xx + 0.5 - w / 2) / (w / 2)
                    dy2 = (w // 2 - yy) / (w / 2)
                    edge = edge or dx2 * dx2 + dy2 * dy2 > 0.82
                if edge:
                    o.p(x + xx, y + yy, frame[4] if xx < w / 2 else frame[2])
                elif kind == 'arch':
                    col = wd[3] if (xx % 3) else wd[2]
                    if xx == 0:
                        col = wd[4]
                    o.p(x + xx, y + yy, col)
                else:   # striped cloth hanging in a dark doorway
                    col = P['red'][3] if (xx // 2) % 2 else P['cream'][4]
                    if yy > h - 6 and (xx + yy) % 5 == 0:
                        col = DARK
                    o.p(x + xx, y + yy, col)
        if kind == 'arch':
            o.p(x + w - 3, y + h // 2 + 1, P['metal'][5])
        o.shade(x, y + 2, 2, h - 2, 0.35)             # recess: shadow on the left
    elif kind == 'plank':
        o.r(x - 1, y, w + 2, 2, wd[4]); o.r(x - 1, y, w + 2, 1, wd[5])   # lintel
        for xx in range(w):
            for yy in range(2, h):
                o.p(x + xx, y + yy, wd[2] if xx % 3 == 2 else wd[3])
        o.r(x, y + 5, w, 1, wd[1]); o.r(x, y + h - 5, w, 1, wd[1])
        o.r(x + w - 3, y + h // 2 + 1, 1, 1, P['metal'][5])
        o.shade(x, y + 2, w, 2, 0.4)
    elif kind == 'noren':   # dark doorway with a split blue curtain
        o.r(x - 1, y, w + 2, h, wd[1])
        o.r(x, y + 1, w, h - 1, DARK)
        o.r(x, y + 1, w, 8, P['blue'][3])
        o.r(x, y + 1, w, 1, P['blue'][4])
        o.r(x + w // 2, y + 3, 1, 6, P['blue'][1])
        o.r(x + 2, y + 4, 2, 2, P['cream'][5]); o.r(x + w - 4, y + 4, 2, 2, P['cream'][5])
        o.r(x, y + h - 1, w, 1, P['stone'][4])
    o.r(x - 2, y + h, w + 4, 2, P['stone'][4])          # step
    o.r(x - 2, y + h + 1, w + 4, 1, P['stone'][2])


def window(o, kind, x, y, w=6, h=7):
    wd = P['wood']
    if kind == 'paper':
        o.r(x - 1, y - 1, w + 2, h + 2, wd[1])
        for yy in range(h):
            for xx in range(w):
                o.p(x + xx, y + yy, wd[2] if (xx % 3 == 2 or yy % 3 == 2) else P['cream'][5])
        return
    o.r(x, y, w, h, DARK)                                 # the opening
    o.r(x + 1, y + h - 2, w - 2, 1, hx('#3a2a3a'))
    if kind == 'lattice':
        for yy in range(h):
            for xx in range(w):
                if (xx + yy) % 2 == 0:
                    o.p(x + xx, y + yy, wd[3])
    elif kind == 'cross':
        o.r(x + w // 2, y, 1, h, wd[2]); o.r(x, y + h // 2, w, 1, wd[2])
        o.p(x + 1, y + 1, P['blue'][5])
    else:   # shutters
        o.r(x - 3, y, 3, h, P['green'][3]); o.r(x - 3, y, 1, h, P['green'][4])
        o.r(x + w, y, 3, h, P['green'][2]); o.r(x + w + 2, y, 1, h, P['green'][1])
        for yy in range(1, h, 2):
            o.r(x - 3, y + yy, 3, 1, P['green'][2]); o.r(x + w, y + yy, 3, 1, P['green'][1])
    o.shade(x, y, w, 2, 0.45)                             # top of the recess
    o.r(x - 1, y + h, w + 2, 1, P['stone'][5] if kind != 'lattice' else P['mud'][5])   # sill
    o.shade(x - 1, y + h + 1, w + 2, 1, 0.3)


# ---------------------------------------------------------------- roofs

def roof_px(kind, x, y, rh):
    if kind == 'terra':
        rp = P['terra']
        row = y // 4
        xx = (x + (2 if row % 2 else 0)) % 4
        yy = y % 4
        if yy == 3:
            return rp[1] if xx in (0, 3) else rp[2]
        if xx == 0:
            return rp[2]
        if yy == 0:
            return rp[4]
        return rp[3]
    if kind == 'slate':
        rp = P['slate']
        row = y // 3
        xx = (x + (3 if row % 2 else 0)) % 6
        tone = 3 + (1 if H((x + (3 if row % 2 else 0)) // 6, row, 21) > 0.7 else 0)
        if y % 3 == 2:
            return rp[1]
        if xx == 0:
            return rp[2]
        return rp[tone] if y % 3 else rp[min(5, tone + 1)]
    if kind == 'thatch':
        rp = P['thatch']
        k = 2 + int(H(x, y // 3, 31) * 3)
        if y % 3 == 0 and H(x, y, 32) > 0.6:
            k -= 1
        return rp[k]
    if kind == 'east':
        rp = P['slate']
        xx = x % 3
        if y % 5 == 4:
            return rp[2]
        return rp[4] if xx == 0 else (rp[3] if xx == 1 else rp[1])
    return P['mud'][4]


def paint_roof(o, kind, x0, W, rh):
    """Hipped roof seen from the front and above: a trapezoid, ridge on top."""
    cut = min(10, rh // 2) if kind != 'thatch' else min(12, rh // 2 + 2)
    rp = {'terra': P['terra'], 'slate': P['slate'], 'thatch': P['thatch'], 'east': P['slate']}[kind]
    for y in range(rh):
        inset = round(cut * (1 - y / (rh - 1)))
        lo, hi = inset, W - inset
        if kind == 'east':   # eaves sweep up at the corners
            pass
        for x in range(lo, hi):
            col = roof_px(kind, x, y, rh)
            idx = rp.index(col) if col in rp else 3
            if x < lo + 2:
                idx = min(5, idx + 1)                 # lit left hip
            elif x >= hi - 2:
                idx = max(0, idx - 2)                 # shadowed right hip
            elif x > W * 0.72:
                idx = max(0, idx - 1)
            if y <= 1:
                idx = 5 if y == 0 else 4              # ridge cap catches the light
            if y >= rh - 2:
                idx = 1 if y == rh - 1 else max(1, idx - 1)   # eave edge
            o.p(x0 + x, y, rp[idx])
        if kind == 'thatch' and y >= rh - 3:          # ragged fringe
            for x in range(lo, hi):
                if H(x, y, 33) > 0.55 and y == rh - 1:
                    o.p(x0 + x, y + 1, rp[1])
    if kind == 'east':   # dark ridge beam with lifted ends, upturned eave tips
        wd = P['slate']
        o.r(x0 + cut - 2, 0, W - cut * 2 + 4, 2, wd[1])
        o.r(x0 + cut - 3, -1 if False else 0, 2, 2, wd[2])
        o.p(x0 + cut - 3, 0, wd[4]); o.p(x0 + W - cut + 2, 0, wd[4])
        for side in (0, 1):
            ex = x0 - 2 if side == 0 else x0 + W
            o.r(ex, rh - 4, 2, 2, wd[2]); o.p(ex + (0 if side == 0 else 1), rh - 5, wd[3])


# ---------------------------------------------------------------- houses

def house(style, tw, wall_h=30, roof_h=26, story=False):
    wall_mat, roof, dkind, wkind = STYLES[style]
    W = tw * 16
    flat = roof == 'flat'
    if flat:
        roof_h = 12
    extra = 14 if flat else 0                         # room for a rooftop room
    top = roof_h - (0 if flat else 3) + extra         # where the wall starts
    base = top + wall_h                               # ground line
    cw, ch = W + 10, base + 6
    o = C(cw, ch)
    x0 = 2 if not flat else 1
    ww = W - 4 if not flat else W - 2
    paint_wall(o, style, x0, top, ww, wall_h)
    # corners: lit left edge, dark right edge
    for y in range(top, base):
        o.p(x0, y, lighten(o.get(x0, y)))
        o.p(x0 + ww - 1, y, darken(o.get(x0 + ww - 1, y)))
    # door and windows
    dw = 10
    dx = x0 + (ww - dw) // 2 if tw % 2 else x0 + ww // 2 - dw - 1
    door(o, dkind, dx, base - 20, dw, 18)
    slots = []
    if tw >= 3:
        slots = [x0 + 5, x0 + ww - 11] if tw == 3 else [x0 + 5, x0 + ww - 11, dx + dw + 6]
    for wx in slots:
        if wx + 8 > dx and wx < dx + dw + 2:
            continue
        window(o, wkind, wx, top + 9 if not flat else top + 7)
    if flat:
        mp = P['mud']
        ry = extra
        # roof top face, a parapet rim, shadow cast by the rim inside
        o.r(x0, ry, ww, roof_h, mp[4])
        o.r(x0, ry, ww, 2, mp[5])
        o.r(x0, ry + 2, ww, 1, mp[2])
        o.r(x0, ry + 2, 2, roof_h - 2, mp[5])
        o.shade(x0 + 2, ry + 2, ww - 2, 2, 0.25)
        o.shade(x0 + 2, ry + 2, 2, roof_h - 2, 0.2)
        o.r(x0 + ww - 2, ry + 2, 2, roof_h - 2, mp[3])
        o.r(x0, ry + roof_h - 1, ww, 1, mp[5])       # roof edge catches light
        # a small rooftop room: its own wall, window, roof, and a shadow on the roof
        ux, uw = x0 + 3, max(18, int(ww * 0.45))
        ub = ry + roof_h - 3                          # where it stands on the roof
        o.shade(ux + uw, ry + 3, 5, ub - ry - 3, 0.3)
        o.shade(ux + 3, ub, uw, 2, 0.3)
        paint_wall(o, style, ux, ub - 11, uw, 11)
        o.r(ux, ub - 11, 1, 11, mp[5]); o.r(ux + uw - 1, ub - 11, 1, 11, mp[2])
        window(o, 'lattice', ux + uw - 8, ub - 8, 4, 5)
        o.r(ux, ub - 17, uw, 6, mp[4]); o.r(ux, ub - 17, uw, 1, mp[5]); o.r(ux + uw - 1, ub - 16, 1, 5, mp[3])
        o.shade(ux, ub - 11, uw, 2, 0.3)
        for vx in range(x0 + 3, x0 + ww - 3, 7):      # beam ends sticking out
            o.r(vx, ry + roof_h + 1, 2, 2, P['wood'][2]); o.p(vx, ry + roof_h + 1, P['wood'][4])
            o.shade(vx, ry + roof_h + 3, 2, 2, 0.3)
        o.p(x0 + ww - 6, ry + roof_h, P['wood'][3]); o.p(x0 + ww - 6, ry + roof_h + 1, P['wood'][2])   # spout
    else:
        paint_roof(o, roof, 0, W, roof_h)
        o.shade(x0, top + 0, ww, 3, 0.38, only_solid=True)   # under-eave shadow
        o.shade(x0, top + 3, ww, 2, 0.18, only_solid=True)
    o.shade(x0, base - 1, ww, 1, 0.3, only_solid=True)       # ambient occlusion at the base
    outline(o)
    s = C(cw, ch)
    # cast shadow: light from the top left, so it falls right and down
    s.r(W - 2 + (0 if not flat else 1), top + 4, 6, wall_h - 2, SHADOW + (64,))
    s.r(W + 4, top + 7, 2, wall_h - 5, SHADOW + (32,))
    s.r(5, base, W - 1, 3, SHADOW + (70,))
    s.r(8, base + 3, W - 2, 2, SHADOW + (34,))
    return under(s, o), ((W) // 2, base - 1)


def lighten(c):
    return tuple(min(255, int(v * 1.12 + 10)) for v in c[:3]) + (c[3],)


def darken(c):
    return tuple(int(v * 0.8) for v in c[:3]) + (c[3],)


# ---------------------------------------------------------------- parts (16px tiles)

def wall_tile(style, variant=0):
    o = C(16, 16)
    paint_wall(o, style, 0, 0, 16, 16, tile_x=variant * 16)
    return o


def window_tile(style):
    o = wall_tile(style)
    window(o, STYLES[style][3], 5, 3)
    return o


def door_tile(style):
    o = C(16, 24)
    paint_wall(o, style, 0, 0, 16, 24)
    door(o, STYLES[style][2], 3, 4, 10, 18)
    return o


def roof_tile(kind, edge=False):
    rp = {'terra': P['terra'], 'slate': P['slate'], 'thatch': P['thatch'], 'east': P['slate']}[kind]
    o = C(16, 16)
    for y in range(16):
        for x in range(16):
            o.p(x, y, roof_px(kind, x, y, 16))
    if edge:
        o.r(0, 13, 16, 2, rp[2]); o.r(0, 15, 16, 1, rp[1])
    return o


# ---------------------------------------------------------------- market stalls

def stall(fa, fb, tw=2, goods=('fruit', 'pots')):
    W = tw * 16
    cw, ch = W + 8, 46
    o = C(cw, ch)
    A, B = P[fa], P[fb]
    wd = P['wood']
    base = 43                                          # ground line
    # interior: the dark back of the stall, in the awning's shade
    o.r(2, 14, W - 4, 16, wd[1])
    for x in range(2, W - 2, 3):
        o.r(x, 14, 1, 16, wd[0])
    for i, x in enumerate(range(5, W - 5, 6)):         # strings of goods hanging at the back
        col = [P['cream'][4], P['red'][3], P['gold'][4], P['green'][3]][i % 4]
        o.r(x, 15, 1, 2, wd[2]); o.r(x - 1, 17, 3, 3, col); o.p(x - 1, 17, lighten(col)); o.p(x, 20, col)
    o.shade(2, 14, W - 4, 16, 0.25)
    # counter: lit top, plank front, dark right end
    o.r(1, 28, W - 2, 3, wd[4]); o.r(1, 28, W - 2, 1, wd[5])
    for y in range(31, base):
        for x in range(1, W - 1):
            o.p(x, y, wd[2] if (x % 5 == 0) else wd[3])
    o.r(1, 31, W - 2, 1, wd[1])                        # lip shadow
    o.r(1, 31, 1, base - 31, wd[4])
    o.r(W - 2, 31, 1, base - 31, wd[1])
    o.r(1, base - 1, W - 2, 1, wd[1])
    o.r(3, 36, W - 6, 1, wd[2])                        # a cross board
    # goods on the counter
    slot = (W - 2) // len(goods)
    for i, g in enumerate(goods):
        gi, _ = props.goods(g)
        gx = 1 + i * slot + (slot - 16) // 2
        o.paste(gi, gx, 30 - 12)
    o.shade(2, 16, W - 4, 5, 0.22, only_solid=True)    # awning shade falls over the goods
    # front posts
    for px in (1, W - 4):
        cyl(o, px, 14, 3, base - 14, wd)
    # awning top: stripes, lit at the back, a soft crease where stripes meet,
    # one step darker toward the front edge
    for y in range(0, 11):
        for x in range(0, W):
            r = A if (x // 4) % 2 == 0 else B
            k = 5 if y == 0 else (4 if y < 5 else 3)
            if x % 4 == 3 and 0 < y:
                k -= 1
            if x < 2:
                k = min(5, k + 1)
            if x >= W - 2:
                k -= 1
            o.p(x, y, r[k])
    # fold line catches light, then the front valance (a vertical face, darker)
    for x in range(W):
        r = A if (x // 4) % 2 == 0 else B
        o.p(x, 11, r[5] if x < W - 2 else r[4])
        for y in range(12, 15):
            o.p(x, y, r[2] if x < W - 2 else r[1])
        if x % 4 in (1, 2):                            # scalloped hem
            o.p(x, 15, r[2])
    outline(o)
    s = C(cw, ch)
    s.r(W - 2, 6, 5, 22, SHADOW + (60,))               # awning shadow to the right
    s.r(3, base, W, 2, SHADOW + (76,))
    s.r(6, base + 2, W, 1, SHADOW + (36,))
    s.r(W - 1, 28, 4, base - 26, SHADOW + (50,))
    return under(s, o), (W // 2, base - 1)


def stall_tile(fa, fb, good):
    """One-tile stall for maps that place a stall on a single 16x16 cell.
    The bottom 16 rows are the tile; the awning sticks up into the row above."""
    o = C(16, 30)
    A, B = P[fa], P[fb]
    wd = P['wood']
    base = 29
    o.r(1, 10, 14, 9, wd[1])
    o.shade(1, 10, 14, 9, 0.25)
    o.r(0, 18, 16, 2, wd[4]); o.r(0, 18, 16, 1, wd[5])
    for y in range(20, base):
        for x in range(16):
            o.p(x, y, wd[2] if x % 5 == 0 else wd[3])
    o.r(0, 20, 16, 1, wd[1]); o.r(15, 20, 1, base - 20, wd[1])
    gi, _ = props.goods(good)
    o.paste(gi, 0, 8)
    o.shade(1, 10, 14, 3, 0.2, only_solid=True)
    cyl(o, 0, 9, 2, base - 9, wd); cyl(o, 14, 9, 2, base - 9, wd)
    for y in range(0, 7):
        for x in range(16):
            r = A if (x // 4) % 2 == 0 else B
            o.p(x, y, r[5 if y == 0 else (4 if y < 3 else 3)])
    for x in range(16):
        r = A if (x // 4) % 2 == 0 else B
        o.p(x, 6, r[5])
        o.p(x, 7, r[2]); o.p(x, 8, r[2])
        if x % 4 in (1, 2):
            o.p(x, 9, r[2])
    s = C(16, 30)
    s.r(2, base, 14, 1, SHADOW + (70,))
    return under(s, o), (8, base - 1)


FABRICS = [('red', 'cream'), ('blue', 'cream'), ('gold', 'red'), ('green', 'gold'), ('purple', 'cream')]


def build():
    out = {}
    for st in STYLES:
        out[f'house_{st}_s'] = house(st, 3)
        out[f'house_{st}_m'] = house(st, 4)
        out[f'wall_{st}'] = (wall_tile(st), (8, 15))
        out[f'wall_{st}_b'] = (wall_tile(st, 1), (8, 15))
        out[f'window_{st}'] = (window_tile(st), (8, 15))
        out[f'door_{st}'] = (door_tile(st), (8, 23))
    for k in ('terra', 'slate', 'thatch', 'east'):
        out[f'roof_{k}'] = (roof_tile(k), (8, 15))
        out[f'roof_{k}_eave'] = (roof_tile(k, True), (8, 15))
    goods_sets = [('fruit', 'pots'), ('cloth', 'rug'), ('spice', 'grain'), ('fish', 'fruit'), ('pots', 'cloth')]
    for i, (a, b) in enumerate(FABRICS):
        out[f'stall_{a}_s'] = stall(a, b, 2, goods_sets[i])
        out[f'stall_{a}_l'] = stall(a, b, 3, goods_sets[i] + (goods_sets[(i + 2) % 5][0],))
        out[f'stall_tile_{a}'] = stall_tile(a, b, goods_sets[i][0])
    return out
