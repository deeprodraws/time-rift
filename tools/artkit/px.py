# Tiny pixel painting toolkit for the Time Rift art kit.
# Everything is deterministic: the same script always makes the same pixels.
import math
from PIL import Image


def hx(c, a=255):
    c = c.lstrip('#')
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)


def ramp(*cols):
    return [hx(c) for c in cols]


# ---------------------------------------------------------------- palette
# Every ramp runs dark to light. Darks lean cool and purple, lights lean warm.
P = {
    'grass':  ramp('#1f3b35', '#2a5a3c', '#3f7a3e', '#5d9c4b', '#7dbb62', '#a8d672'),
    'leaf':   ramp('#17302c', '#22472f', '#2f6434', '#46853a', '#6aa646', '#9ccc5c'),
    'pine':   ramp('#122a2c', '#1b3e36', '#26573e', '#357046', '#4f8f50', '#7cb46a'),
    'dirt':   ramp('#3e2630', '#5e3b35', '#81573f', '#a5784f', '#c79b68', '#e2c08a'),
    'sand':   ramp('#6e5446', '#9a7a5c', '#c0a072', '#dcc08c', '#ecd8a6', '#f8eccc'),
    'stone':  ramp('#24202e', '#3c3848', '#5a5766', '#7d7b88', '#a3a1a8', '#cfcbc4'),
    'cobble': ramp('#2e2430', '#4c3e46', '#6e5e5e', '#918174', '#b5a690', '#d9cdb2'),
    'wood':   ramp('#24141c', '#432520', '#673c2a', '#8c5a38', '#b37f4e', '#d8a96c'),
    'mud':    ramp('#4a2a2a', '#6e4234', '#935f42', '#b67f54', '#d2a06c', '#e8c48e'),
    'plaster': ramp('#5c5468', '#8a8290', '#b4aaa6', '#d6ccbc', '#ebe2cf', '#fbf5e6'),
    'terra':  ramp('#3e1824', '#68242a', '#943a34', '#bc5640', '#dc7c54', '#f2a878'),
    'slate':  ramp('#1c1c2e', '#2c3046', '#3e4862', '#56637e', '#76849c', '#a2aec0'),
    'thatch': ramp('#4a3424', '#6e5030', '#94723e', '#b8964e', '#d6b866', '#eed898'),
    'water':  ramp('#0f2240', '#16365e', '#1f4f82', '#2a6ca2', '#4790c0', '#78bcda', '#c8f0f2'),
    'metal':  ramp('#1a1824', '#2e2c3a', '#4a4858', '#6e6c7c', '#9896a2', '#d0ccd0'),
    # fabrics for awnings and goods
    'red':    ramp('#3e1020', '#6c1826', '#9a2230', '#c63a3a', '#e8644c', '#f8946a'),
    'cream':  ramp('#6a5a5a', '#968476', '#bcac96', '#dccfb4', '#f0e6cc', '#fffbea'),
    'blue':   ramp('#141a3a', '#1c3058', '#24507e', '#2e72a4', '#4c98c4', '#86c6e0'),
    'gold':   ramp('#4a2a1a', '#7a4a1c', '#a86a20', '#d08e2c', '#ecb848', '#fadc80'),
    'green':  ramp('#12302c', '#1a4a38', '#24684a', '#34885a', '#58aa70', '#90cc8e'),
    'purple': ramp('#1e1030', '#3a1e50', '#583076', '#7a4898', '#9e6cb8', '#c8a0d8'),
    'orange': ramp('#4a1a16', '#7e301c', '#b44c22', '#e06c2a', '#f69440', '#fcc070'),
}
LINE = hx('#120a18')
SHADOW = (24, 12, 48)          # same colour as the shadow pass in src/core/tiles.js
LIGHT = (-0.45, -0.55, 0.70)   # top left, a little toward the viewer
_l = math.sqrt(sum(v * v for v in LIGHT))
LIGHT = tuple(v / _l for v in LIGHT)


def H(x, y, s=0):
    """Repeatable noise in [0, 1)."""
    n = (x * 374761393 + y * 668265263 + s * 2147483647 + 0x9e3779b9) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    n = (n ^ (n >> 16)) & 0xffffffff
    return n / 4294967296.0


def vnoise(x, y, cell, period, s=0):
    """Smooth value noise that wraps every period cells (for seamless tiles)."""
    fx, fy = x / cell, y / cell
    ix, iy = int(math.floor(fx)), int(math.floor(fy))
    tx, ty = fx - ix, fy - iy
    tx = tx * tx * (3 - 2 * tx)
    ty = ty * ty * (3 - 2 * ty)
    g = lambda a, b: H(a % period, b % period, s)
    a = g(ix, iy) + (g(ix + 1, iy) - g(ix, iy)) * tx
    b = g(ix, iy + 1) + (g(ix + 1, iy + 1) - g(ix, iy + 1)) * tx
    return a + (b - a) * ty


def lit(n):
    """Lambert-ish light for a surface normal, -1..1."""
    return n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]


def band(L, n=6, lo=0):
    """Turn a light value into a ramp index. No dithering."""
    cuts = [-0.25, 0.15, 0.45, 0.72, 0.9]
    i = 0
    for c in cuts:
        if L > c:
            i += 1
    return max(lo, min(n - 1, i))


class C:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.px = s.im.load()

    def get(s, x, y):
        if 0 <= x < s.w and 0 <= y < s.h:
            return s.px[x, y]
        return (0, 0, 0, 0)

    def p(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if not (0 <= x < s.w and 0 <= y < s.h):
            return
        if len(c) == 4 and c[3] < 255:
            s.blend(x, y, c[:3], c[3] / 255)
        else:
            s.px[x, y] = c if len(c) == 4 else c + (255,)

    def blend(s, x, y, rgb, a):
        if not (0 <= x < s.w and 0 <= y < s.h):
            return
        d = s.px[x, y]
        if d[3] == 0:
            s.px[x, y] = (rgb[0], rgb[1], rgb[2], int(round(a * 255)))
            return
        da = d[3] / 255
        oa = a + da * (1 - a)
        mix = lambda i: int(round((rgb[i] * a + d[i] * da * (1 - a)) / oa))
        s.px[x, y] = (mix(0), mix(1), mix(2), int(round(oa * 255)))

    def r(s, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                s.p(xx, yy, c)

    def shade(s, x, y, w, h, a, only_solid=False):
        """Darken with the shared shadow colour."""
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                if only_solid and s.get(xx, yy)[3] < 200:
                    continue
                s.blend(xx, yy, SHADOW, a)

    def tint(s, x, y, w, h, rgb, a):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                if s.get(xx, yy)[3] > 0:
                    s.blend(xx, yy, rgb, a)

    def ell(s, cx, cy, rx, ry, c):
        for y in range(int(math.floor(cy - ry)), int(math.ceil(cy + ry)) + 1):
            for x in range(int(math.floor(cx - rx)), int(math.ceil(cx + rx)) + 1):
                dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if dx * dx + dy * dy <= 1:
                    s.p(x, y, c)

    def ell_shade(s, cx, cy, rx, ry, a):
        for y in range(int(math.floor(cy - ry)), int(math.ceil(cy + ry)) + 1):
            for x in range(int(math.floor(cx - rx)), int(math.ceil(cx + rx)) + 1):
                dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if dx * dx + dy * dy <= 1:
                    s.blend(x, y, SHADOW, a)

    def paste(s, other, x, y):
        s.im.alpha_composite(other.im if isinstance(other, C) else other, (int(x), int(y)))
        s.px = s.im.load()

    def line(s, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n):
            t = i / max(1, n - 1)
            s.p(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), c)


def outline(cv, col=LINE, thresh=200):
    """Dark rim on the outside of solid pixels, like the heroes have."""
    w, h, px = cv.w, cv.h, cv.px
    solid = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] >= thresh
    pts = []
    for y in range(h):
        for x in range(w):
            if solid(x, y):
                continue
            if solid(x - 1, y) or solid(x + 1, y) or solid(x, y - 1) or solid(x, y + 1):
                pts.append((x, y))
    for x, y in pts:
        px[x, y] = col
    return cv


def ball(cv, cx, cy, r, rp, ry=None, hi=True, lo=0):
    """A shaded blob lit from the top left: fruit, leaf clusters, stones."""
    ry = ry or r
    for y in range(int(math.floor(cy - ry)), int(math.ceil(cy + ry)) + 1):
        for x in range(int(math.floor(cx - r)), int(math.ceil(cx + r)) + 1):
            dx, dy = (x + 0.5 - cx) / r, (y + 0.5 - cy) / ry
            d = dx * dx + dy * dy
            if d > 1:
                continue
            nz = math.sqrt(max(0, 1 - d))
            cv.p(x, y, rp[band(lit((dx, dy, nz)), len(rp), lo)])
    if hi and r >= 2:
        cv.p(cx - r * 0.45, cy - ry * 0.5, rp[-1])


def cyl(cv, x, y, w, h, rp, lo=1):
    """Vertical cylinder shading (barrels, posts, pots): lit on the left."""
    for xx in range(w):
        nx = (xx + 0.5) / w * 2 - 1
        nz = math.sqrt(max(0, 1 - nx * nx))
        i = band(lit((nx, -0.15, nz)), len(rp), lo)
        for yy in range(h):
            cv.p(x + xx, y + yy, rp[i])


def tiled(fn, size=16):
    """Draw on a 3x3 block and keep the middle, so the tile wraps cleanly."""
    big = C(size * 3, size * 3)
    for oy in (0, size, size * 2):
        for ox in (0, size, size * 2):
            fn(big, ox, oy)
    out = C(size, size)
    out.im = big.im.crop((size, size, size * 2, size * 2))
    out.px = out.im.load()
    return out


def under(shadow, obj):
    """Put a shadow layer under an object layer."""
    out = C(obj.w, obj.h)
    out.paste(shadow, 0, 0)
    out.paste(obj, 0, 0)
    return out
