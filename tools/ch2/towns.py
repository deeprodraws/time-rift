"""Paints Chapter 2's six towns, each as one picture the player walks around in.

    python tools/ch2/towns.py

For every town this writes into assets/ch2/:
    <key>.png        the ground, walls and everything below a character's head
    <key>_top.png    roofs, domes and tree tops, drawn OVER the characters
and assets/ch2/towns.json with each town's collision map (16 px tiles):
    '.' walk   'X' blocked   '~' water   plus the marks the chapter JSON uses
    (digits = people, letters e p q u x = items, + - = exits, G = rift gate).

Depth comes from four things used everywhere: light from the upper left,
cast shadows to the lower right, a dark contact shadow where things meet the
ground, and roofs on a separate layer so you can walk behind buildings.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from paint_ch2 import fbm, hexc, dhow_frame, outline, OUT  # noqa: E402

T = 16
LIGHT = np.array([1.0, 0.0])


def C(h):
    return hexc(h) if isinstance(h, str) else np.array(h, np.float32)


def shade(c, k):
    return np.clip(C(c) * k, 0, 255)


class Town:
    def __init__(self, key, cols, rows, seed):
        self.key, self.cols, self.rows = key, cols, rows
        self.W, self.H = cols * T, rows * T
        self.g = np.zeros((self.H, self.W, 3), np.float32)
        self.t = np.zeros((self.H, self.W, 4), np.float32)
        self.grid = [['.'] * cols for _ in range(rows)]
        self.yy, self.xx = np.mgrid[0:self.H, 0:self.W]
        self.seed = seed
        self.n_big = fbm(self.W, self.H, 64, 4, seed)
        self.n_mid = fbm(self.W, self.H, 16, 3, seed + 5)
        self.n_fine = fbm(self.W, self.H, 4, 2, seed + 9)
        self.rng = np.random.default_rng(seed)
        self.water_m = np.zeros((self.H, self.W), bool)
        self.solid_m = np.zeros((self.H, self.W), bool)    # pixels covered by buildings (no grass, no shadow on top)
        self.tops = []       # things drawn on the top layer later, sorted by base y

    # ---------- masks ----------
    def rect(self, x0, y0, x1, y1):
        m = np.zeros((self.H, self.W), bool)
        m[max(0, int(y0)):max(0, int(y1)), max(0, int(x0)):max(0, int(x1))] = True
        return m

    def poly(self, pts):
        im = Image.new('L', (self.W, self.H), 0)
        ImageDraw.Draw(im).polygon([tuple(map(float, p)) for p in pts], fill=255)
        return np.asarray(im) > 0

    def ellipse(self, cx, cy, rx, ry):
        return ((self.xx - cx) / max(rx, 0.5)) ** 2 + ((self.yy - cy) / max(ry, 0.5)) ** 2 <= 1.0

    # ---------- painting ----------
    def put(self, m, col, a=1.0, top=False):
        col = C(col) if not isinstance(col, np.ndarray) or col.ndim == 1 else col
        if top:
            src = col[m] if col.ndim == 3 else col
            self.t[m, :3] = self.t[m, :3] * (1 - a) + src * a
            self.t[m, 3] = np.maximum(self.t[m, 3], 255 * a)
        else:
            src = col[m] if col.ndim == 3 else col
            self.g[m] = self.g[m] * (1 - a) + src * a

    def darken(self, m, k, top=False):
        if top:
            self.t[m, :3] *= k
        else:
            self.g[m] *= k

    def tex(self, col, amp=0.08, fine=0.05):
        """A colour field with gentle noise, for walls, roofs and ground."""
        c = C(col)
        k = 1 + amp * (self.n_mid - 0.5) * 2 + fine * (self.n_fine - 0.5) * 2
        return np.clip(c[None, None, :] * k[..., None], 0, 255)

    # ---------- collision ----------
    def block(self, tx0, ty0, tx1, ty1, ch='X'):
        for ty in range(max(0, ty0), min(self.rows, ty1)):
            for tx in range(max(0, tx0), min(self.cols, tx1)):
                self.grid[ty][tx] = ch

    def mark(self, ch, tx, ty):
        self.grid[ty][tx] = ch

    # ---------- ground ----------
    def ground(self, a, b, grass=None, grass_amt=0.0):
        """Base ground: colour a in the light patches, b in the darker ones."""
        n = self.n_big * 0.7 + self.n_mid * 0.3
        k = np.clip((n - 0.35) / 0.3, 0, 1)
        k = np.floor(k * 4) / 4                    # a few flat steps, not a smooth gradient
        base = C(a)[None, None] * (1 - k[..., None]) + C(b)[None, None] * k[..., None]
        base *= (1 + 0.06 * (self.n_fine[..., None] - 0.5))
        self.g[:] = base
        # pebbles and specks
        r = self.rng
        for _ in range(self.W * self.H // 180):
            x, y = r.integers(0, self.W - 2), r.integers(0, self.H - 2)
            self.g[y, x] *= 0.82
            self.g[y, x + 1] *= 0.9
            if r.random() < 0.3:
                self.g[y - 1 if y else 0, x] = np.minimum(255, self.g[y, x] * 1.35)
        if grass is not None:
            gm = (self.n_big > 1 - grass_amt) & (self.n_fine > 0.35)
            self.put(gm, self.tex(grass, 0.12, 0.1))
            # tufts
            for _ in range(self.W * self.H // 900):
                x, y = r.integers(2, self.W - 2), r.integers(4, self.H - 2)
                if self.n_big[y, x] > 1 - grass_amt - 0.05:
                    gc = shade(grass, 1.25)
                    self.g[y - 2:y, x] = gc
                    self.g[y - 1, x - 1] = gc
                    self.g[y - 1, x + 1] = gc
                    self.g[y, x - 1:x + 2] = shade(grass, 0.7)

    def paving(self, m, col, size=8, stagger=True):
        """Stone paving: slabs with dark joints and a lit top-left edge."""
        x, y = self.xx, self.yy
        row = y // size
        off = (row % 2) * (size // 2) if stagger else 0
        jx = (x + off) % size == 0
        jy = y % size == 0
        slab = self.tex(col, 0.06, 0.04)
        # each slab a slightly different tone
        sid = ((x + off) // size * 7 + row * 13) % 5
        slab *= (0.94 + sid[..., None] * 0.03)
        self.put(m, slab)
        self.put(m & (jx | jy), shade(col, 0.66))
        self.put(m & (((x + off) % size == 1) | (y % size == 1)) & ~(jx | jy), shade(col, 1.08))

    def path(self, pts, w, col, edge=None):
        im = Image.new('L', (self.W, self.H), 0)
        dr = ImageDraw.Draw(im)
        for p, q in zip(pts, pts[1:]):
            dr.line([p, q], fill=255, width=w)
        for p in pts:
            dr.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=255)
        m = np.asarray(im) > 0
        # ragged edge
        m = m & ~((self.n_fine > 0.72) & ~self.erode(m, 2))
        self.put(m, self.tex(col, 0.07, 0.08))
        if edge is not None:
            self.put(m & ~self.erode(m, 1), shade(col, 0.82))
        return m

    def erode(self, m, r):
        out = m.copy()
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                out &= np.roll(np.roll(m, dy, 0), dx, 1)
        return out

    def dilate(self, m, r):
        out = m.copy()
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                out |= np.roll(np.roll(m, dy, 0), dx, 1)
        return out

    # ---------- water ----------
    def water(self, m, deep='#1d4f7a', shallow='#3f8fb0', sand='#e8d39a', river=False):
        """Water with depth bands (crisp), foam at the shore and a wet sand rim."""
        self.water_m |= m
        dist = np.zeros((self.H, self.W), np.float32)
        cur = m.copy()
        for i in range(1, 26):
            cur = self.erode(cur, 1)
            dist += cur
        band = np.clip(dist / 25.0, 0, 1)
        band = np.floor(band * 4) / 4
        col = C(shallow)[None, None] * (1 - band[..., None]) + C(deep)[None, None] * band[..., None]
        ripple = ((np.sin(self.xx * 0.35 + self.n_mid * 9) + np.sin(self.yy * 0.9 + self.xx * 0.05)) > 1.55)
        col = col * (1 + 0.05 * (self.n_mid[..., None] - 0.5))
        self.put(m, col)
        self.put(m & ripple, shade(shallow, 1.25), 0.6)
        rim = self.dilate(m, 3) & ~m
        self.put(rim & ~self.solid_m, self.tex(sand, 0.05, 0.08))
        wet = self.dilate(m, 1) & ~m
        self.put(wet & ~self.solid_m, shade(sand, 0.78))
        foam = m & ~self.erode(m, 1)
        self.put(foam, (236, 246, 250))
        foam2 = m & ~self.erode(m, 3) & self.erode(m, 2) & (self.n_fine > 0.55)
        self.put(foam2, (214, 236, 244))
        for ty in range(self.rows):
            for tx in range(self.cols):
                if m[ty * T + 8, tx * T + 8]:
                    self.grid[ty][tx] = '~'

    def shadow(self, m, k=0.62):
        """Cast shadow on the ground, never on water foam or on walls."""
        self.darken(m & ~self.solid_m, k)

    def contact(self, x0, x1, y, depth=4, k=0.55):
        """A dark line where a wall meets the ground, fading downward."""
        for i in range(depth):
            m = self.rect(x0 - 1, y + i, x1 + 1, y + i + 1)
            self.darken(m & ~self.solid_m, k + (1 - k) * i / depth)

    # ---------- buildings ----------
    def cast(self, X0, Y0, X1, Y1, sx=10, sy=6, k=0.6):
        pts = [(X1, Y0 + 2), (X1 + sx, Y0 + 2 + sy), (X1 + sx, Y1 + sy), (X0 + sx, Y1 + sy), (X0, Y1)]
        self.shadow(self.poly(pts + [(X0, Y1 - 1), (X1, Y1 - 1)]), k)

    def blocks(self, m, col, bh=6, bw=12, mortar=0.78, top=False):
        """Masonry: courses of stones with dark joints and a lit upper edge per course."""
        y, x = self.yy, self.xx
        off = ((y // bh) % 2) * (bw // 2)
        jy = (y % bh) == 0
        jx = ((x + off) % bw) == 0
        base = self.tex(col, 0.06, 0.06)
        sid = (((x + off) // bw) * 5 + (y // bh) * 3) % 4
        base *= (0.95 + 0.035 * sid[..., None])
        self.put(m, base, top=top)
        self.put(m & (jy | jx), shade(col, mortar), top=top)
        self.put(m & ((y % bh) == 1) & ~jx, shade(col, 1.07), top=top)

    def plaster(self, m, col, top=False, stain=True):
        base = self.tex(col, 0.05, 0.05)
        self.put(m, base, top=top)
        if stain:   # rain streaks from the roof line
            st = m & (np.sin(self.xx * 1.7 + self.n_mid * 14) > 0.93)
            self.darken(st, 0.93, top=top)

    def facade_shade(self, X0, X1, Ytop, Ybot, band=4, k=0.72):
        """Dark band under the roof edge and a darker foot of the wall."""
        self.darken(self.rect(X0, Ytop, X1, Ytop + band), k)
        self.darken(self.rect(X0, Ytop + band, X1, Ytop + band + 1), (1 + k) / 2)
        self.darken(self.rect(X0, Ybot - 3, X1, Ybot), 0.86)

    def outline_mask(self, m, top=False, col=(28, 20, 30)):
        edge = self.dilate(m, 1) & ~m
        if top:
            self.put(edge & (self.t[..., 3] == 0), col, top=True)
        else:
            self.put(edge & ~self.solid_m, col)

    def door(self, cx, Ybot, w=8, h=12, arch=True, col='#5a3a24'):
        X0, X1 = cx - w // 2, cx + w // 2
        m = self.rect(X0, Ybot - h, X1, Ybot)
        if arch:
            m &= ~((self.yy < Ybot - h + w // 2) & (((self.xx - cx + 0.5) ** 2 + (self.yy - (Ybot - h + w // 2)) ** 2) > (w / 2) ** 2))
        recess = self.dilate(m, 1) & ~m & (self.yy < Ybot)
        self.put(recess, (40, 30, 34))
        self.put(m, self.tex(col, 0.1, 0.1))
        self.put(m & ((self.xx - X0) % 3 == 0), shade(col, 0.75))
        self.put(m & (self.xx == X0) , (30, 22, 24))
        self.put(m & (self.yy < Ybot - h + 3), shade(col, 0.6))
        self.put(self.rect(cx + w // 2 - 3, Ybot - h // 2, cx + w // 2 - 2, Ybot - h // 2 + 1), (230, 200, 110))

    def window(self, x, y, w=4, h=5, lit=False, frame='#3a2a26', arch=False):
        m = self.rect(x, y, x + w, y + h)
        if arch:
            m &= ~((self.yy == y) & ((self.xx == x) | (self.xx == x + w - 1)))
        self.put(m, (255, 206, 120) if lit else (36, 30, 44))
        if not lit:
            self.put(self.rect(x, y, x + w, y + 1), (20, 16, 26))
        self.put(self.rect(x - 1, y + h, x + w + 1, y + h + 1), (236, 228, 206))      # lit sill
        self.put(self.rect(x - 1, y + h + 1, x + w + 1, y + h + 2), (0, 0, 0), 0.25)  # its shadow

    def house(self, tx, ty, tw, th, wall, roof=None, F=None, style='flat', doors=1, windows=True, lit=0.25,
              stones=False, parapet=True, extras=None):
        """A box building in 3/4 view. Bottom F px are the wall face (ground layer);
        everything above is the roof seen from above (top layer)."""
        X0, Y0, X1, Y1 = tx * T, ty * T, (tx + tw) * T, (ty + th) * T
        F = F or min(34, (th * T) // 2 + 4)
        Ywall = Y1 - F
        roof = roof if roof is not None else shade(wall, 0.9)
        self.cast(X0, Y0, X1, Y1)
        wallm = self.rect(X0, Ywall, X1, Y1)
        if stones:
            self.blocks(wallm, wall)
        else:
            self.plaster(wallm, wall)
        self.solid_m |= wallm
        # the east end of the wall face catches less light
        self.darken(self.rect(X1 - 3, Ywall, X1, Y1), 0.86)
        self.facade_shade(X0, X1, Ywall, Y1, band=3 if style == 'flat' else 6)
        # doors and windows
        if doors:
            for i in range(doors):
                cx = X0 + (i + 1) * (X1 - X0) // (doors + 1)
                self.door(cx, Y1, w=8 if F < 30 else 10, h=min(F - 8, 16))
        if windows:
            n = max(1, (X1 - X0) // 22)
            for i in range(n):
                wx = X0 + 6 + i * ((X1 - X0 - 12) // n) + ((X1 - X0 - 12) // n) // 2 - 2
                if doors and any(abs(wx + 2 - (X0 + (k + 1) * (X1 - X0) // (doors + 1))) < 9 for k in range(doors)):
                    continue
                self.window(wx, Ywall + 6, lit=self.rng.random() < lit, arch=style == 'flat')
        self.contact(X0, X1, Y1)
        self.outline_mask(wallm)
        # roof
        rm = self.rect(X0, Y0, X1, Ywall)
        if style == 'flat':
            self.plaster(rm, roof, top=True, stain=False)
            if parapet:
                lip = rm & ~self.erode(rm, 2)
                self.put(lip, shade(roof, 1.1), top=True)
                self.put(rm & (self.yy == Y0) | rm & (self.xx == X0), shade(roof, 1.2), top=True)
                inner = self.erode(rm, 2) & ~self.erode(rm, 3)
                self.put(inner & ((self.yy == Y0 + 2) | (self.xx == X0 + 2)), shade(roof, 0.78), top=True)
                self.put(self.rect(X0, Ywall - 3, X1, Ywall), shade(roof, 0.92), top=True)   # front parapet face
                self.put(self.rect(X0, Ywall - 1, X1, Ywall), shade(roof, 0.75), top=True)
        if style == 'flat' and (X1 - X0) >= 64 and (Ywall - Y0) >= 30 and not extras:
            self.hatch(X0 + 8, Y0 + 7)
        if extras:
            extras(self, X0, Y0, X1, Y1, Ywall)
        self.outline_mask(rm, top=True)
        self.block(tx, ty + 1, tx + tw, ty + th)
        return X0, Y0, X1, Y1, Ywall

    def hatch(self, x, y):
        """A stair hatch in a flat roof: a dark hole with a lit far edge and two steps."""
        self.put(self.rect(x - 1, y - 1, x + 11, y + 9), (0, 0, 0), 0.25, top=True)
        self.put(self.rect(x, y, x + 10, y + 8), (46, 36, 40), top=True)
        self.put(self.rect(x, y + 8, x + 10, y + 9), (240, 232, 214), top=True)
        for k in (3, 6):
            self.put(self.rect(x + 1, y + k, x + 9, y + k + 1), (96, 78, 70), top=True)

    def cloth(self, x, y, w=18, col=(190, 60, 60)):
        """Washing drying on a line across a roof, with its shadow."""
        self.put(self.rect(x, y, x + w, y + 1), (70, 56, 46), top=True)
        for i in range(0, w - 4, 6):
            m = self.rect(x + i + 1, y + 1, x + i + 5, y + 7)
            self.put(self.rect(x + i + 3, y + 3, x + i + 7, y + 9), (0, 0, 0), 0.22, top=True)
            self.put(m, col if (i // 6) % 2 == 0 else (230, 220, 190), top=True)

    def roof_jars(self, X0, Y0, X1, Y1, Ywall):
        self.hatch(X0 + 7, Y0 + 6)
        if X1 - X0 > 70:
            self.cloth(X0 + 26, Y0 + 8, 24, tuple(int(v) for v in self.rng.choice([(190, 60, 60), (60, 110, 170), (200, 150, 50)])))
        for i in range(2):
            x = X0 + 6 + int(self.rng.integers(0, max(1, X1 - X0 - 14)))
            y = Y0 + 6 + int(self.rng.integers(0, max(1, Ywall - Y0 - 12)))
            x = max(x, X0 + 24) if i == 0 else x
            self.put(self.ellipse(x + 3, y + 3, 5, 2.5), (0, 0, 0), 0.25, top=True)
            m = self.ellipse(x, y, 4, 4)
            self.put(m, (164, 92, 56), top=True)
            self.put(m & (self.xx < x) & (self.yy < y), (210, 136, 88), top=True)
            self.put(self.ellipse(x, y - 1, 1.5, 1.5), (60, 34, 24), top=True)
            self.outline_mask(m, top=True)

    def dome(self, cx, base_y, r, col, top=True, ry=None, finial=True):
        """A dome lit from the upper left, banded into a few tones."""
        ry = ry or r
        m = self.ellipse(cx, base_y, r, ry) & (self.yy <= base_y)
        dx = (self.xx - cx) / r
        dy = (self.yy - base_y) / ry
        lightv = np.clip(0.55 - 0.6 * dx - 0.55 * dy * 0.3 + 0.25 * (-dy), 0, 1)
        lightv = np.floor(lightv * 4) / 4
        colm = C(col)[None, None] * (0.62 + 0.55 * lightv[..., None])
        self.put(m, np.clip(colm, 0, 255), top=top)
        # ribs
        for k in (-0.5, 0, 0.5):
            rib = m & (np.abs(dx - k * np.sqrt(np.clip(1 - dy ** 2, 0, 1))) < 0.04)
            self.darken(rib, 0.85, top=top)
        hl = m & (((self.xx - (cx - r * 0.4)) ** 2 / (r * 0.18) ** 2 + (self.yy - (base_y - ry * 0.65)) ** 2 / (ry * 0.12) ** 2) <= 1)
        self.put(hl, shade(col, 1.35), top=top)
        self.outline_mask(m, top=top)
        if finial:
            self.put(self.rect(cx, base_y - ry - 5, cx + 1, base_y - ry), (230, 196, 90), top=top)
            self.put(self.rect(cx - 1, base_y - ry - 6, cx + 2, base_y - ry - 5), (250, 220, 120), top=top)
        return m

    def tower(self, cx, base_y, w, h, col, cap='dome', capcol=None, top_from=None, bands=None):
        """A round tower or minaret: a cylinder lit on the left. Part below top_from y is ground."""
        X0, X1 = cx - w // 2, cx + w // 2
        dx = (self.xx - cx) / (w / 2)
        lightv = np.clip(0.75 - 0.7 * dx, 0, 1)
        lightv = np.floor(lightv * 3) / 3
        colm = C(col)[None, None] * (0.6 + 0.55 * lightv[..., None])
        split = top_from if top_from is not None else base_y - 20
        lower = self.rect(X0, split, X1, base_y)
        upper = self.rect(X0, base_y - h, X1, split)
        self.put(lower, np.clip(colm, 0, 255))
        self.solid_m |= lower
        self.put(upper, np.clip(colm, 0, 255), top=True)
        for by in (bands or []):
            bm = self.rect(X0, by, X1, by + 2)
            self.put(bm & lower, shade(col, 0.7))
            self.put(bm & upper, shade(col, 0.7), top=True)
        if cap == 'dome':
            self.dome(cx, base_y - h, w // 2 + 1, capcol or col, ry=w // 2 + 2)
        elif cap == 'cone':
            m = self.poly([(X0 - 1, base_y - h), (X1 + 1, base_y - h), (cx, base_y - h - w * 1.4)])
            self.put(m, capcol or shade(col, 0.8), top=True)
            self.put(m & (self.xx < cx), shade(capcol or col, 1.15), top=True)
            self.outline_mask(m, top=True)
        elif cap == 'crenel':
            for x in range(X0 - 1, X1 + 1, 4):
                self.put(self.rect(x, base_y - h - 3, x + 2, base_y - h), shade(col, 1.05), top=True)
        self.outline_mask(lower)
        self.outline_mask(upper, top=True)
        self.cast(X0, base_y - h, X1, base_y, sx=8, sy=5)
        self.contact(X0, X1, base_y, 3)

    # ---------- small things ----------
    def palm(self, x, y, h=30, lean=0):
        """A palm: trunk on the ground layer, fronds on top."""
        self.shadow(self.ellipse(x + 12, y + 1, 12, 4), 0.7)
        for i in range(h):
            bend = lean * (i / h) ** 2 * 8
            xx = int(round(x + bend))
            seg = self.rect(xx - 1, y - i - 1, xx + 2, y - i)
            col = (138, 98, 62) if (i // 2) % 2 else (110, 78, 50)
            self.put(seg, col, top=i > 14)
            self.put(self.rect(xx + 1, y - i - 1, xx + 2, y - i), (80, 56, 38), top=i > 14)
        tx, ty = int(round(x + lean * 8)), y - h
        for ang in np.linspace(0, 2 * math.pi, 9, endpoint=False) + self.rng.random() * 0.5:
            L = 13 + self.rng.random() * 4
            ex, ey = tx + math.cos(ang) * L, ty + math.sin(ang) * L * 0.55 + 3
            mx, my = (tx + ex) / 2, (ty + ey) / 2 - 4
            pts = [(tx, ty), (mx, my - 1.5), (ex, ey), (mx, my + 2)]
            m = self.poly(pts)
            lit = math.cos(ang) < 0.2 and math.sin(ang) < 0.5
            self.put(m, (92, 168, 80) if lit else (52, 116, 60), top=True)
            self.put(self.poly([(tx, ty), (mx, my - 1.5), (ex, ey)]) & m, (120, 192, 96) if lit else (68, 136, 70), top=True)
        self.put(self.ellipse(tx, ty + 1, 3, 2), (150, 104, 56), top=True)
        self.grid[y // T][x // T] = 'X'

    def tree(self, x, y, r=14, col='#3f7a46', kind='round'):
        """A leafy tree: trunk on the ground, a clumpy crown on top, lit upper left."""
        self.shadow(self.ellipse(x + r * 0.7, y + 2, r * 1.1, r * 0.45), 0.66)
        trunk = self.rect(x - 2, y - 10, x + 2, y)
        self.put(trunk, (104, 72, 48))
        self.put(self.rect(x + 1, y - 10, x + 2, y), (72, 50, 34))
        self.contact(x - 2, x + 2, y, 2)
        cy = y - 10 - r * 0.7
        m = np.zeros((self.H, self.W), bool)
        blobs = [(0, 0, r)] + [(math.cos(a) * r * 0.55, math.sin(a) * r * 0.4, r * 0.6) for a in np.linspace(0, 6.28, 6, endpoint=False)]
        for bx, by, br in blobs:
            m |= self.ellipse(x + bx, cy + by, br, br * 0.85)
        dx, dy = (self.xx - x) / r, (self.yy - cy) / r
        lv = np.clip(0.6 - 0.5 * dx - 0.5 * dy + 0.25 * (self.n_mid - 0.5) * 2, 0, 1)
        lv = np.floor(lv * 4) / 4
        colm = C(col)[None, None] * (0.6 + 0.6 * lv[..., None])
        self.put(m, np.clip(colm, 0, 255), top=True)
        self.outline_mask(m, top=True, col=(22, 34, 26))
        self.grid[y // T][x // T] = 'X'

    def willow(self, x, y):
        self.tree(x, y, 13, '#6a9a4e')
        for i in range(-10, 11, 3):
            h = 10 + (i * 7) % 6
            self.put(self.rect(x + i, y - 20, x + i + 1, y - 20 + h), (96, 140, 70), top=True)

    def cypress(self, x, y, h=34):
        self.shadow(self.ellipse(x + 10, y + 1, 10, 3), 0.68)
        m = self.ellipse(x, y - h / 2, 5, h / 2) & (self.yy < y - 2)
        lv = np.clip(0.6 - 0.8 * (self.xx - x) / 5, 0, 1)
        lv = np.floor(lv * 3) / 3
        colm = C('#2f5a3a')[None, None] * (0.6 + 0.6 * lv[..., None])
        self.put(m & (self.yy > y - 14), np.clip(colm, 0, 255))
        self.put(m & (self.yy <= y - 14), np.clip(colm, 0, 255), top=True)
        self.outline_mask(m & (self.yy <= y - 14), top=True, col=(20, 34, 24))
        self.grid[y // T][x // T] = 'X'

    def baobab(self, x, y):
        self.shadow(self.ellipse(x + 16, y + 2, 20, 6), 0.66)
        trunk = self.poly([(x - 7, y), (x + 7, y), (x + 5, y - 26), (x - 5, y - 26)])
        dx = (self.xx - x) / 7
        lv = np.floor(np.clip(0.7 - 0.7 * dx, 0, 1) * 3) / 3
        colm = C('#9a7a62')[None, None] * (0.65 + 0.5 * lv[..., None])
        self.put(trunk & (self.yy > y - 14), np.clip(colm, 0, 255))
        self.put(trunk & (self.yy <= y - 14), np.clip(colm, 0, 255), top=True)
        self.contact(x - 7, x + 7, y, 3)
        for bx, by, br in ((-12, -30, 8), (0, -34, 10), (12, -30, 8), (-6, -38, 7), (7, -39, 7)):
            m = self.ellipse(x + bx, y + by, br, br * 0.6)
            lv2 = np.floor(np.clip(0.6 - 0.5 * (self.xx - x - bx) / br - 0.5 * (self.yy - y - by) / br, 0, 1) * 3) / 3
            self.put(m, np.clip(C('#5f8a3e')[None, None] * (0.6 + 0.6 * lv2[..., None]), 0, 255), top=True)
        for bx in (-10, 10):
            self.put(self.rect(x + bx // 2 - 1, y - 32, x + bx // 2 + 1, y - 24), (120, 96, 76), top=True)
        self.grid[y // T][x // T] = 'X'

    def crate(self, x, y, w=10, h=8, col='#a8784a', solid=True):
        top = self.rect(x, y - h - 4, x + w, y - h)
        face = self.rect(x, y - h, x + w, y)
        self.shadow(self.rect(x + 2, y, x + w + 4, y + 3), 0.62)
        self.put(face, self.tex(col, 0.08, 0.08))
        self.put(face & ((self.xx - x) % 4 == 0), shade(col, 0.75))
        self.put(top, shade(col, 1.18))
        self.outline_mask(face | top)
        self.solid_m |= face | top
        if solid:
            self.grid[(y - 1) // T][x // T] = 'X'

    def jar(self, x, y, col='#b8693e', r=4):
        self.shadow(self.ellipse(x + 3, y + 1, r + 2, 2), 0.6)
        m = self.ellipse(x, y - r, r, r + 1) | self.rect(x - r // 2, y - 2 * r - 3, x + r // 2 + 1, y - 2 * r)
        lv = np.floor(np.clip(0.7 - 0.8 * (self.xx - x) / r, 0, 1) * 3) / 3
        self.put(m, np.clip(C(col)[None, None] * (0.6 + 0.55 * lv[..., None]), 0, 255))
        self.outline_mask(m)
        self.solid_m |= m

    def bale(self, x, y, col='#d8cfb6', w=12, h=8):
        m = self.ellipse(x + w / 2, y - h / 2, w / 2, h / 2) | self.rect(x + 1, y - h + 1, x + w - 1, y - 1)
        self.shadow(self.ellipse(x + w / 2 + 3, y + 1, w / 2 + 1, 2), 0.62)
        lv = np.floor(np.clip(0.7 - 0.7 * (self.yy - (y - h)) / h, 0, 1) * 3) / 3
        self.put(m, np.clip(C(col)[None, None] * (0.7 + 0.45 * lv[..., None]), 0, 255))
        self.put(m & ((self.xx - x) % 5 == 2), shade(col, 0.72))
        self.outline_mask(m)
        self.solid_m |= m

    def stall(self, tx, ty, tw=3, cloth=('#c0392b', '#f1e3c0'), goods=None):
        """A market stall: posts, a striped awning on the top layer, goods on the counter."""
        X0, X1 = tx * T + 2, (tx + tw) * T - 2
        Yc = ty * T + 14                     # counter front
        self.shadow(self.rect(X0 + 6, Yc - 2, X1 + 8, Yc + 5), 0.62)
        counter = self.rect(X0, Yc - 8, X1, Yc)
        self.put(counter, self.tex('#8a5a36', 0.1, 0.1))
        self.put(self.rect(X0, Yc - 8, X1, Yc - 6), (176, 126, 80))
        self.outline_mask(counter)
        self.solid_m |= counter
        for px_ in (X0, X1 - 2):
            self.put(self.rect(px_, Yc - 30, px_ + 2, Yc - 8), (92, 62, 40), top=True)
        aw = self.poly([(X0 - 3, Yc - 26), (X1 + 3, Yc - 26), (X1 + 6, Yc - 16), (X0 - 6, Yc - 16)])
        stripe = ((self.xx - X0) // 5) % 2 == 0
        self.put(aw & stripe, C(cloth[0]), top=True)
        self.put(aw & ~stripe, C(cloth[1]), top=True)
        self.darken(aw & (self.yy > Yc - 19), 0.8, top=True)
        scal = aw & (self.yy > Yc - 17) & (((self.xx - X0) % 5) == 2)
        self.put(scal, C(cloth[0]), top=True)
        self.outline_mask(aw, top=True)
        self.shadow(self.rect(X0 - 4, Yc - 7, X1 + 6, Yc - 4) & ~counter, 0.85)
        if goods:
            goods(self, X0, X1, Yc - 8)
        self.block(tx, ty, tx + tw, ty + 1)

    def rugline(self, tx, ty, n=3, cols=('#9b2c2c', '#2d5d8a', '#c8902a')):
        """Rugs hung on a line between two posts (Baghdad's textile makers)."""
        X0, X1 = tx * T + 3, tx * T + 3 + n * 18
        y = ty * T + 14
        for px_ in (X0, X1):
            self.put(self.rect(px_, y - 30, px_ + 2, y), (92, 62, 40))
            self.contact(px_, px_ + 2, y, 2)
        self.put(self.rect(X0, y - 30, X1 + 2, y - 29), (60, 44, 32))
        for i in range(n):
            x = X0 + 3 + i * 18
            m = self.rect(x, y - 29, x + 14, y - 8)
            col = cols[i % len(cols)]
            self.put(m, C(col))
            self.put(self.rect(x + 2, y - 27, x + 12, y - 10) & ~self.rect(x + 3, y - 26, x + 11, y - 11), (236, 214, 160))
            self.put(self.ellipse(x + 7, y - 18, 3, 4), (236, 214, 160))
            self.put(self.rect(x + 6, y - 19, x + 8, y - 17), C(cols[(i + 1) % len(cols)]))
            for fx in range(x, x + 14, 2):
                self.put(self.rect(fx, y - 8, fx + 1, y - 6), (226, 206, 150))
            self.darken(self.rect(x + 11, y - 29, x + 14, y - 8), 0.82)
            self.shadow(self.poly([(x, y - 2), (x + 14, y - 2), (x + 20, y + 3), (x + 6, y + 3)]), 0.7)
        self.block(tx, ty, tx + (n * 18 + 8) // T + 1, ty + 1)

    def pier(self, x0, y0, x1, y1):
        """Wooden planks over the water on posts. Walkable."""
        m = self.rect(x0, y0, x1, y1)
        horiz = (x1 - x0) > (y1 - y0)
        planks = ((self.xx // 4) if horiz else (self.yy // 4)) % 2 == 0
        self.shadow(self.rect(x0 + 3, y1, x1 + 3, y1 + 4) & self.water_m, 0.55)
        self.shadow(self.rect(x1, y0 + 3, x1 + 3, y1 + 4) & self.water_m, 0.55)
        self.put(m, self.tex('#9a6c42', 0.08, 0.1))
        self.put(m & planks, (168, 120, 78))
        self.put(m & (((self.xx if horiz else self.yy) % 4) == 0), (110, 76, 48))
        self.outline_mask(m)
        for (px_, py_) in ((x0, y1), (x1 - 3, y1), (x0, y0 + (y1 - y0) // 2), (x1 - 3, y0 + (y1 - y0) // 2)):
            self.put(self.rect(px_, py_ - 1, px_ + 3, py_ + 4), (84, 58, 36))
        for ty in range(y0 // T, (y1 - 1) // T + 1):
            for tx in range(x0 // T, (x1 - 1) // T + 1):
                if self.grid[ty][tx] == '~':
                    self.grid[ty][tx] = '.'

    def boat(self, x, y, heading=0.0, side=1):
        """A moored dhow, painted from the same model as the sailing one."""
        im = dhow_frame(heading, side, scale=4).resize((96, 96), Image.NEAREST)
        a = np.asarray(im).astype(np.float32)
        x0, y0 = int(x - 48), int(y - 72)
        sub = a[:, :, 3] > 0
        ys, xs = np.nonzero(sub)
        for yy_, xx_ in zip(ys, xs):
            X, Y = x0 + xx_, y0 + yy_
            if 0 <= X < self.W and 0 <= Y < self.H:
                upper = yy_ < 60
                if upper:
                    self.t[Y, X, :3] = a[yy_, xx_, :3]
                    self.t[Y, X, 3] = 255
                else:
                    self.g[Y, X] = a[yy_, xx_, :3]
        self.shadow(self.ellipse(x + 8, y + 4, 30, 7) & self.water_m, 0.65)

    def lantern(self, x, y):
        self.put(self.rect(x, y - 22, x + 1, y), (60, 44, 34))
        m = self.ellipse(x, y - 24, 3, 4)
        self.put(m, (226, 70, 50), top=True)
        self.put(m & (self.xx < x), (250, 140, 90), top=True)
        glow = self.ellipse(x, y - 24, 10, 8) & ~m
        self.put(glow & (self.t[..., 3] == 0), (255, 200, 120), 0.18, top=True)

    def sign_text(self, *a):
        pass

    # ---------- write ----------
    def save(self):
        g = Image.fromarray(np.clip(self.g, 0, 255).astype(np.uint8), 'RGB')
        g = g.quantize(128, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
        g.save(os.path.join(OUT, self.key + '.png'), optimize=True)
        t = np.clip(self.t, 0, 255).astype(np.uint8)
        t[..., 3] = np.where(t[..., 3] > 40, t[..., 3], 0)
        ti = Image.fromarray(t, 'RGBA')
        ti.save(os.path.join(OUT, self.key + '_top.png'), optimize=True)
        return [''.join(r) for r in self.grid]

    def preview(self, path, marks=True):
        g = Image.fromarray(np.clip(self.g, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
        t = Image.fromarray(np.clip(self.t, 0, 255).astype(np.uint8), 'RGBA')
        g.alpha_composite(t)
        if marks:
            dr = ImageDraw.Draw(g)
            for ty, row in enumerate(self.grid):
                for tx, ch in enumerate(row):
                    if ch not in '.X~':
                        dr.rectangle([tx * T + 4, ty * T + 2, tx * T + 12, ty * T + 14], outline=(255, 0, 255, 255))
                        dr.text((tx * T + 5, ty * T + 2), ch, fill=(255, 255, 0, 255))
        g.save(path)


# ======================================================================
#  The six towns. Marks: digits = people, e p q u x = items, + = back to the sea.
# ======================================================================

def zenj():
    """A Swahili trading town on the Zenj coast. Stone houses, a big mosque built on
    Islamic models (p.54), a market with gold, ivory and precious stones, a pier for dhows,
    and a track inland where traders bring goods from the Bantu peoples of the interior."""
    t = Town('ch2_zenj', 40, 26, 21)
    t.ground('#e6cf98', '#d4b67c', grass='#8aa050', grass_amt=0.28)
    t.path([(330, 0), (322, 120), (318, 230), (330, 330)], 26, '#cfae78')          # the track inland
    t.path([(40, 250), (200, 246), (330, 252), (520, 250), (630, 244)], 22, '#cfae78')  # the shore street
    plaza = t.rect(200, 150, 470, 230)
    t.paving(plaza, '#d8c6a0', 10)
    sea = t.poly([(0, 330), (120, 322), (260, 334), (420, 326), (640, 318), (640, 416), (0, 416)])
    t.water(sea, '#1d5a86', '#3fa0b8', '#ecd8a0')
    t.pier(304, 300, 336, 392)
    t.pier(336, 368, 400, 384)
    t.boat(470, 404, heading=math.pi, side=1)
    t.boat(150, 392, heading=0.3, side=-1)
    # the mosque, built on Islamic models
    def mosque_top(tt, X0, Y0, X1, Y1, Yw):
        tt.dome((X0 + X1) // 2, Yw - 6, 34, '#f4efe4', ry=34)
        for k in range(5):
            x = X0 + 10 + k * ((X1 - X0 - 20) // 4)
            tt.dome(x, Y0 + 14, 6, '#f4efe4', finial=False) if k not in (2,) else None
    t.house(14, 2, 12, 7, '#e4dac2', '#bfae8a', F=40, doors=3, windows=True, lit=0, stones=True, extras=mosque_top)
    t.tower(432, 140, 12, 82, '#e4dac2', cap='dome', capcol='#efe7d4', bands=[96, 110])
    t.mark('1', 22, 10)      # the town official, at the mosque steps
    # stone houses with flat roofs
    for tx, ty, tw, th, col in ((2, 3, 7, 5, '#d9c9a6'), (2, 10, 6, 5, '#e2d4b4'), (29, 3, 8, 5, '#d7c6a2'),
                                (31, 10, 7, 5, '#e0cfac'), (9, 9, 5, 4, '#d2bf98')):
        t.house(tx, ty, tw, th, col, F=30, doors=1, stones=True, extras=Town.roof_jars)
    # market stalls: gold, ivory, precious stones
    def ivory(tt, X0, X1, Y):
        for i in range(3):
            x = X0 + 4 + i * 12
            m = tt.poly([(x, Y), (x + 2, Y), (x + 9, Y - 9), (x + 8, Y - 10)])
            tt.put(m, (244, 236, 214))
            tt.put(m & (tt.xx > x + 4), (206, 196, 172))
    def gold(tt, X0, X1, Y):
        for i in range(4):
            x = X0 + 5 + i * 9
            m = tt.ellipse(x, Y - 2, 4, 2)
            tt.put(m, (230, 186, 60))
            tt.put(m & (tt.yy < Y - 2), (255, 226, 120))
    def gems(tt, X0, X1, Y):
        for i, col in enumerate(((60, 150, 220), (220, 60, 80), (90, 200, 120), (180, 90, 220))):
            x = X0 + 6 + i * 9
            m = tt.poly([(x, Y - 5), (x + 3, Y - 2), (x, Y + 1), (x - 3, Y - 2)])
            tt.put(m, col)
            tt.put(m & (tt.xx < x) & (tt.yy < Y - 2), (255, 255, 255))
    t.stall(14, 11, 3, ('#2a7f9e', '#f2e8d0'), ivory)
    t.stall(19, 11, 3, ('#c0392b', '#f2e8d0'), gold)
    t.stall(25, 11, 3, ('#7a4fa0', '#f2e8d0'), gems)
    t.mark('2', 16, 12)      # the ivory merchant (quest)
    t.mark('3', 26, 12)      # gem seller
    for x, y in ((470, 300), (560, 296), (90, 300), (40, 130), (600, 140), (250, 300)):
        t.palm(x, y, 28 + (x % 9), lean=0.6 if x > 300 else -0.6)
    for (x, y) in ((520, 236), (528, 236), (536, 238)):
        t.bale(x, y, '#d8cfb6')
    t.crate(470, 238, col='#9a6a40')
    t.crate(484, 238, col='#8a5e3a')
    t.jar(276, 300)
    t.jar(286, 302, '#a85a32')
    t.mark('4', 20, 23)      # the dock captain
    t.mark('5', 20, 1)       # a trader from the Bantu interior, on the track
    t.mark('6', 6, 16)       # a grandmother (family customs)
    t.mark('7', 33, 16)      # a kid who mixes Arabic and Bantu words
    t.mark('e', 12, 17)      # a scroll
    t.mark('@', 20, 15)
    for tx in range(19, 22):
        t.mark('+', tx, 24)  # back to the dhow
    return t


def hangzhou():
    """The Southern Song capital: curved-roof halls, the exam hall of the scholar-gentry,
    a market of inventions, a pagoda, willows by the water."""
    t = Town('ch2_hangzhou', 40, 26, 33)
    t.ground('#9fae78', '#8a9a68', grass='#6f9a52', grass_amt=0.45)
    t.path([(0, 250), (640, 250)], 30, '#b6a888')
    t.path([(320, 0), (320, 260)], 26, '#b6a888')
    t.paving(t.rect(150, 120, 500, 230), '#b9b2a2', 8)
    lake = t.poly([(0, 316), (640, 300), (640, 416), (0, 416)])
    t.water(lake, '#2a5a6e', '#5c96a0', '#c9c0a0')
    t.pier(296, 290, 344, 392)
    t.boat(410, 404, heading=math.pi * 1.05, side=-1)

    def hall(tt, tx, ty, tw, th, wall='#ece2cc', roof='#4a5a66', pillar='#a8322c'):
        X0, Y0, X1, Y1 = tx * T, ty * T, (tx + tw) * T, (ty + th) * T
        F = 30
        Yw = Y1 - F
        tt.cast(X0 - 6, Y0 + 6, X1 + 6, Y1, sx=12, sy=7)
        wm = tt.rect(X0, Yw, X1, Y1)
        tt.plaster(wm, wall)
        tt.solid_m |= wm
        for x in range(X0, X1, 16):
            tt.put(tt.rect(x, Yw, x + 3, Y1), C(pillar))
            tt.put(tt.rect(x + 2, Yw, x + 3, Y1), shade(pillar, 0.7))
        for x in range(X0 + 6, X1 - 6, 16):       # lattice windows
            m = tt.rect(x, Yw + 8, x + 7, Yw + 18)
            tt.put(m, (64, 44, 36))
            tt.put(m & (((tt.xx - x) % 3 == 1) | ((tt.yy - Yw) % 3 == 0)), (190, 150, 90))
        tt.door((X0 + X1) // 2, Y1, 12, 18, arch=False, col='#8a2a22')
        tt.facade_shade(X0, X1, Yw, Y1, band=7, k=0.6)
        tt.contact(X0, X1, Y1)
        tt.put(tt.rect(X0 - 2, Y1 - 3, X1 + 2, Y1), (150, 146, 136))     # stone base
        tt.outline_mask(wm)
        # the curved roof: wider than the walls, tiles in rows, eaves tipped up
        ox = 8
        pts = [(X0 - ox, Yw + 2), (X0 - ox - 4, Yw - 6), (X0 + 6, Y0 + 2), (X1 - 6, Y0 + 2), (X1 + ox + 4, Yw - 6), (X1 + ox, Yw + 2)]
        rm = tt.poly(pts)
        rows_ = ((tt.yy - Y0) % 4)
        lvx = np.clip(0.75 - 0.5 * (tt.xx - X0) / max(1, X1 - X0), 0, 1)
        lvx = np.floor(lvx * 3) / 3
        colm = C(roof)[None, None] * (0.7 + 0.5 * lvx[..., None])
        tt.put(rm, np.clip(colm, 0, 255), top=True)
        tt.put(rm & (rows_ == 0), shade(roof, 0.7), top=True)
        tt.put(rm & (rows_ == 1), shade(roof, 1.15), top=True)
        tt.put(rm & (((tt.xx - X0) % 6) == 0) & (tt.yy < Yw - 2), shade(roof, 0.85), top=True)
        ridge = tt.rect(X0 + 2, Y0, X1 - 2, Y0 + 4)
        tt.put(ridge, shade(roof, 0.6), top=True)
        tt.put(tt.rect(X0 + 2, Y0, X1 - 2, Y0 + 1), shade(roof, 1.3), top=True)
        for ex, d in ((X0 + 2, -1), (X1 - 3, 1)):
            tt.put(tt.rect(ex + d * 2, Y0 - 4, ex + d * 2 + 3, Y0 + 1), shade(roof, 0.6), top=True)
        tt.put(tt.rect(X0 - ox, Yw, X1 + ox, Yw + 3) & rm, shade(roof, 0.55), top=True)   # eave edge
        tt.outline_mask(rm, top=True)
        tt.block(tx, ty + 1, tx + tw, ty + th)

    hall(t, 13, 1, 14, 7)             # the examination hall
    hall(t, 1, 3, 8, 5, roof='#5a4a44')
    hall(t, 31, 3, 8, 5, roof='#3f5f56')
    # pagoda (Buddhism)
    px_, py_ = 70, 300
    for i in range(5):
        w = 30 - i * 4
        y = py_ - i * 16
        m = t.rect(px_ - w // 2, y - 12, px_ + w // 2, y)
        t.plaster(m, '#d9cbb0', top=i > 0, stain=False)
        if i == 0:
            t.solid_m |= m
            t.outline_mask(m)
        rm = t.poly([(px_ - w // 2 - 6, y - 10), (px_ + w // 2 + 6, y - 10), (px_ + w // 2, y - 16), (px_ - w // 2, y - 16)])
        t.put(rm, (70, 60, 56), top=True)
        t.put(rm & (t.xx < px_), (100, 88, 80), top=True)
        t.outline_mask(rm, top=True)
    t.cast(px_ - 15, py_ - 82, px_ + 15, py_, sx=14, sy=8)
    t.put(t.rect(px_, py_ - 90, px_ + 1, py_ - 78), (210, 180, 90), top=True)
    t.block(3, 17, 6, 19)
    # inventions market: compasses, paper and printing, porcelain, kites
    def porcelain(tt, X0, X1, Y):
        for i in range(3):
            x = X0 + 7 + i * 12
            m = tt.ellipse(x, Y - 4, 4, 5)
            tt.put(m, (238, 240, 244))
            tt.put(m & (np.abs(tt.yy - (Y - 4)) < 1), (50, 90, 170))
            tt.put(m & (tt.xx > x + 1), (196, 200, 210))
    def books(tt, X0, X1, Y):
        for i in range(4):
            x = X0 + 4 + i * 9
            tt.put(tt.rect(x, Y - 5, x + 7, Y), (236, 226, 196))
            tt.put(tt.rect(x, Y - 5, x + 7, Y - 4), (160, 60, 50))
    def compass(tt, X0, X1, Y):
        for i in range(3):
            x = X0 + 8 + i * 12
            m = tt.ellipse(x, Y - 3, 4, 3)
            tt.put(m, (140, 100, 60))
            tt.put(tt.rect(x - 2, Y - 3, x + 3, Y - 2), (200, 40, 40))
    def tea(tt, X0, X1, Y):
        for i in range(3):
            x = X0 + 6 + i * 12
            m = tt.rect(x, Y - 6, x + 8, Y)
            tt.put(m, (90, 120, 70))
            tt.put(tt.rect(x, Y - 6, x + 8, Y - 5), (140, 170, 100))
    t.stall(11, 10, 3, ('#2c5a9a', '#f0e6d0'), porcelain)
    t.stall(16, 10, 3, ('#a8322c', '#f0e6d0'), books)
    t.stall(22, 10, 3, ('#3a6a3a', '#f0e6d0'), compass)
    t.stall(27, 10, 3, ('#8a6a2a', '#f0e6d0'), tea)
    for x, y in ((140, 300), (210, 296), (430, 296), (520, 300), (600, 296)):
        t.willow(x, y)
    for x in (180, 460, 250, 400):
        t.lantern(x, 226)
    t.mark('1', 20, 9)       # the chief examiner
    t.mark('2', 12, 11)      # porcelain merchant (buys ivory)
    t.mark('3', 17, 11)      # printer (moveable type)
    t.mark('4', 23, 11)      # compass seller
    t.mark('5', 28, 11)      # tea seller
    t.mark('6', 5, 13)       # a Confucian scholar-gentry official
    t.mark('7', 34, 13)      # a worried guard (Jurchens)
    t.mark('8', 9, 19)       # a Buddhist monk by the pagoda
    t.mark('e', 36, 18)
    t.mark('@', 20, 16)
    for tx in range(19, 22):
        t.mark('+', tx, 24)
    return t


def baghdad():
    """The Abbasid capital: the caliph's palace (a turquoise dome), a hospital, rug and
    textile makers of three faiths, a scholars' house, the Tigris with a landing."""
    t = Town('ch2_baghdad', 40, 26, 45)
    t.ground('#dcc28e', '#c8aa74', grass='#8a9a54', grass_amt=0.2)
    t.path([(0, 240), (640, 236)], 28, '#c9ad7a')
    t.path([(330, 0), (326, 330)], 24, '#c9ad7a')
    t.paving(t.rect(190, 116, 470, 222), '#d7c3a0', 10)
    river = t.poly([(0, 330), (640, 312), (640, 416), (0, 416)])
    t.water(river, '#3a5a5a', '#6a9a8a', '#cdb486')
    t.pier(304, 300, 340, 392)
    t.boat(410, 404, heading=math.pi, side=1)

    def palace_top(tt, X0, Y0, X1, Y1, Yw):
        tt.dome((X0 + X1) // 2, Yw - 4, 30, '#3fa8b0', ry=30)
        for x in (X0 + 14, X1 - 14):
            tt.dome(x, Yw - 2, 9, '#3fa8b0')
        for x in range(X0 + 4, X1 - 4, 8):     # tile frieze
            tt.put(tt.rect(x, Yw - 2, x + 4, Yw), (60, 150, 190), top=True)
    t.house(14, 1, 12, 7, '#e8d8b0', '#efe1bf', F=42, doors=1, windows=True, lit=0.4, stones=True, extras=palace_top)
    t.tower(206, 112, 10, 76, '#e8d8b0', cap='dome', capcol='#3fa8b0', bands=[70, 82])
    t.tower(434, 112, 10, 76, '#e8d8b0', cap='dome', capcol='#3fa8b0', bands=[70, 82])
    # hospital and scholars' house
    t.house(1, 3, 9, 5, '#e3cfa6', F=30, doors=2, stones=True, extras=Town.roof_jars)
    t.house(30, 3, 9, 5, '#dcc69c', F=30, doors=1, stones=True, extras=lambda tt, a, b, c, d, e: tt.dome((a + c) // 2, e - 6, 14, '#5aa0a0'))
    t.house(1, 10, 7, 4, '#d8c49a', F=28, doors=1, stones=True, extras=Town.roof_jars)
    t.house(32, 10, 7, 4, '#e0caa0', F=28, doors=1, stones=True, extras=Town.roof_jars)
    t.rugline(11, 9, 3)
    t.rugline(24, 9, 3, ('#2d5d8a', '#7a2c5c', '#c8902a'))
    for x, y in ((120, 296), (200, 292), (470, 290), (560, 296), (40, 296), (600, 140)):
        t.palm(x, y, 28 + (x % 7), lean=0.5)
    t.jar(250, 296)
    t.jar(262, 298, '#9a6a40')
    t.mark('1', 18, 9)       # the caliph (a puppet)
    t.mark('2', 21, 9)       # the Seljuk sultan who really rules
    t.mark('3', 5, 8)        # hospital doctor
    t.mark('4', 34, 8)       # the scholar (wants the numbering system)
    t.mark('5', 13, 10)      # Muslim rug maker
    t.mark('6', 26, 10)      # Jewish tapestry merchant
    t.mark('7', 29, 13)      # Christian textile trader
    t.mark('8', 8, 17)       # a translator (Greek to Arabic to Latin)
    t.mark('G', 34, 17)      # the rift gate
    t.mark('e', 15, 17)
    t.mark('@', 20, 15)
    for tx in range(19, 22):
        t.mark('+', tx, 24)
    return t


def sind():
    """A town of Sind in the Delhi sultanate: a Hindu temple and a Sufi shrine side by
    side, houses, the Indus with a landing."""
    t = Town('ch2_sind', 40, 26, 57)
    t.ground('#d6bc86', '#c4a670', grass='#7c9a4a', grass_amt=0.4)
    t.path([(0, 246), (640, 240)], 26, '#c4a676')
    t.path([(320, 0), (320, 330)], 22, '#c4a676')
    river = t.poly([(0, 326), (640, 316), (640, 416), (0, 416)])
    t.water(river, '#3a5a6a', '#6a9a9a', '#cdb486')
    t.pier(300, 296, 340, 392)
    t.boat(410, 406, heading=math.pi * 0.95, side=-1)
    # Hindu temple with a curved tower
    X0, X1, Yb = 64, 192, 128
    base = t.rect(X0, Yb - 26, X1, Yb)
    t.cast(X0, 20, X1, Yb, sx=14, sy=8)
    t.blocks(base, '#c9895a', 5, 10)
    t.solid_m |= base
    t.facade_shade(X0, X1, Yb - 26, Yb, band=3)
    t.door((X0 + X1) // 2, Yb, 12, 18, arch=False, col='#5a3a2a')
    t.contact(X0, X1, Yb)
    t.outline_mask(base)
    plat = t.rect(X0, Yb - 40, X1, Yb - 26)
    t.blocks(plat, '#d49a68', 5, 10, top=True)
    cx = (X0 + X1) // 2
    for i in range(9):
        w = 56 - i * 5
        y = Yb - 40 - i * 9
        m = t.rect(cx - w // 2, y - 9, cx + w // 2, y)
        lv = np.floor(np.clip(0.8 - 0.8 * (t.xx - cx) / (w / 2), 0, 1) * 3) / 3
        t.put(m, np.clip(C('#d4955e')[None, None] * (0.6 + 0.5 * lv[..., None]), 0, 255), top=True)
        t.put(t.rect(cx - w // 2, y - 1, cx + w // 2, y), (120, 70, 44), top=True)
    cap = t.ellipse(cx, Yb - 124, 8, 5)
    t.put(cap, (220, 170, 90), top=True)
    t.outline_mask(t.rect(cx - 28, Yb - 125, cx + 28, Yb - 26) & (t.t[..., 3] > 0), top=True)
    t.block(4, 3, 12, 8)
    # Sufi shrine with a white dome
    def shrine(tt, X0, Y0, X1, Y1, Yw):
        tt.dome((X0 + X1) // 2, Yw - 2, 22, '#f0ece2', ry=24)
    t.house(28, 3, 8, 5, '#e6dcc8', F=30, doors=1, stones=True, extras=shrine)
    for tx, ty, tw, th, col in ((13, 2, 6, 4, '#d8b88a'), (21, 2, 6, 4, '#ccae80'), (2, 10, 6, 4, '#d4b486'), (32, 10, 6, 4, '#d8bc8e')):
        t.house(tx, ty, tw, th, col, F=28, doors=1, extras=Town.roof_jars)
    def cotton(tt, X0, X1, Y):
        for i in range(3):
            tt.bale(X0 + 3 + i * 12, Y + 1, '#f2eee2', 10, 7)
    def spice(tt, X0, X1, Y):
        for i, col in enumerate(((200, 80, 40), (230, 180, 50), (120, 70, 40))):
            m = tt.ellipse(X0 + 8 + i * 12, Y - 2, 5, 3)
            tt.put(m, col)
            tt.put(m & (tt.yy < Y - 3), shade(col, 1.2))
    t.stall(13, 9, 3, ('#d08a2a', '#f2e6cc'), cotton)
    t.stall(23, 9, 3, ('#8a3a6a', '#f2e6cc'), spice)
    for x, y in ((60, 296), (150, 292), (480, 290), (580, 296), (250, 300)):
        t.tree(x, y, 15, '#4a8044')
    t.palm(420, 296, 30, 0.5)
    t.mark('1', 8, 9)        # Hindu holy man
    t.mark('2', 31, 9)       # Sufi saint
    t.mark('3', 18, 12)      # a Turkish official of the sultanate
    t.mark('4', 14, 10)      # cotton seller
    t.mark('5', 24, 10)      # mathematician with the numbering system
    t.mark('6', 6, 18)       # villager who heard the songs
    t.mark('e', 34, 17)
    t.mark('@', 20, 15)
    for tx in range(19, 22):
        t.mark('+', tx, 24)
    return t


def constantinople():
    """The Byzantine capital: the triple land walls, Hagia Sophia with its great dome,
    the offices of the bureaucracy, an icon painter, a harbour with a fire ship."""
    t = Town('ch2_constantinople', 42, 26, 69)
    t.ground('#b8b08a', '#a49c78', grass='#7a8e52', grass_amt=0.35)
    t.path([(60, 250), (672, 246)], 28, '#b0a488')
    t.path([(360, 0), (356, 320)], 24, '#b0a488')
    t.paving(t.rect(230, 128, 520, 226), '#c4bcaa', 8)
    harbor = t.poly([(80, 330), (672, 316), (672, 416), (80, 416)])
    t.water(harbor, '#22506a', '#4a8aa0', '#c8bc98')
    t.pier(336, 296, 372, 392)
    t.boat(450, 404, heading=math.pi, side=1)
    # the triple walls on the west side: three walls, each one higher than the one in
    # front of it, seen from above with their walkways, battlements and square towers
    t.put(t.rect(0, 0, 80, 416), t.tex('#9c9274', 0.08, 0.1))         # the terraces between the walls
    for i, (x, w, h, col) in enumerate(((6, 10, 10, '#b3a284'), (28, 12, 16, '#bfac8c'), (52, 16, 24, '#cdb896'))):
        t.shadow(t.rect(x + w, 0, x + w + h // 2 + 2, 416), 0.55)        # taller walls throw wider shadows
        top_ = t.rect(x, 0, x + w, 416)
        t.blocks(top_, col, 6, 12, top=True)
        t.put(t.rect(x, 0, x + 2, 416), shade(col, 1.18), top=True)        # lit west edge
        t.put(t.rect(x + w - 2, 0, x + w, 416), shade(col, 0.7), top=True)  # shaded east edge
        for yy in range(0, 416, 6):                                        # battlements on both edges
            t.put(t.rect(x - 1, yy, x + 1, yy + 3), shade(col, 1.1), top=True)
            t.put(t.rect(x + w - 1, yy, x + w + 1, yy + 3), shade(col, 0.8), top=True)
        for ty_ in range(20 + i * 22, 416, 96):                             # square towers, staggered
            tw_ = w + 10
            X0_, Y0_ = x - 5, ty_
            roof_ = t.rect(X0_, Y0_, X0_ + tw_, Y0_ + tw_)
            face_ = t.rect(X0_, Y0_ + tw_, X0_ + tw_, Y0_ + tw_ + 8 + h // 2)
            t.shadow(t.rect(X0_ + tw_, Y0_ + 4, X0_ + tw_ + h // 2 + 6, Y0_ + tw_ + 10 + h // 2), 0.6)
            t.blocks(face_, shade(col, 0.95), 5, 10, top=True)
            for by in range(Y0_ + tw_ + 3, Y0_ + tw_ + 8 + h // 2, 6):
                t.put(t.rect(X0_, by, X0_ + tw_, by + 1), (150, 80, 60), top=True)   # brick bands
            t.put(t.rect(X0_ + tw_ // 2 - 1, Y0_ + tw_ + 3, X0_ + tw_ // 2 + 1, Y0_ + tw_ + 7), (40, 32, 40), top=True)
            t.blocks(roof_, shade(col, 1.08), 6, 12, top=True)
            for cx_ in range(X0_, X0_ + tw_, 4):
                t.put(t.rect(cx_, Y0_, cx_ + 2, Y0_ + 2), shade(col, 1.25), top=True)
            t.outline_mask(roof_ | face_, top=True)
        t.outline_mask(top_, top=True)
    t.block(0, 0, 5, 26)
    # Hagia Sophia: the great dome with half domes and four strong buttresses
    def sophia(tt, X0, Y0, X1, Y1, Yw):
        cx = (X0 + X1) // 2
        tt.dome(cx - 34, Yw - 6, 20, '#a89a8a', ry=16, finial=False)
        tt.dome(cx + 34, Yw - 6, 20, '#a89a8a', ry=16, finial=False)
        drum = tt.rect(cx - 30, Yw - 30, cx + 30, Yw - 14)
        tt.blocks(drum, '#d6a88a', 4, 8, top=True)
        for wx in range(cx - 26, cx + 26, 6):
            tt.put(tt.rect(wx, Yw - 26, wx + 2, Yw - 20), (60, 50, 60), top=True)
        tt.dome(cx, Yw - 30, 32, '#9a9a9a', ry=26)
    t.house(16, 1, 15, 7, '#d9aa8a', '#d4b8a0', F=40, doors=3, windows=True, lit=0.2, stones=True, extras=sophia)
    for x in (268, 492):
        t.tower(x, 112, 8, 70, '#d9aa8a', cap='cone', capcol='#8a7a70', bands=[60])
    # offices of the bureaucracy, and the icon painter's workshop
    t.house(33, 3, 8, 5, '#d8cbb0', F=30, doors=3, stones=True, extras=Town.roof_jars)
    t.house(6, 10, 7, 4, '#d2c4a6', F=28, doors=1, stones=True)
    t.house(33, 10, 8, 4, '#d6c8aa', F=28, doors=2, stones=True)
    def carpets(tt, X0, X1, Y):
        for i, col in enumerate(((150, 40, 50), (40, 80, 140), (170, 130, 40))):
            tt.put(tt.rect(X0 + 3 + i * 12, Y - 4, X0 + 13 + i * 12, Y), col)
    def amphora(tt, X0, X1, Y):
        for i in range(3):
            tt.jar(X0 + 8 + i * 11, Y + 1, '#b0603a', 3)
    def silk(tt, X0, X1, Y):
        for i, col in enumerate(((200, 60, 120), (220, 200, 80), (80, 160, 200))):
            m = tt.rect(X0 + 4 + i * 12, Y - 6, X0 + 13 + i * 12, Y)
            tt.put(m, col)
            tt.put(m & (tt.yy == Y - 6), shade(col, 1.3))
    t.stall(17, 10, 3, ('#7a2a5a', '#efe4cc'), carpets)
    t.stall(22, 10, 3, ('#2a5a7a', '#efe4cc'), amphora)
    t.stall(27, 10, 3, ('#b88a2a', '#efe4cc'), silk)
    for x, y in ((140, 300), (210, 296), (500, 296), (600, 300), (110, 140), (640, 140)):
        t.cypress(x, y)
    t.mark('1', 36, 9)       # Chief of the Office of Stamps
    t.mark('2', 34, 9)       # clerk one
    t.mark('3', 38, 9)       # clerk two
    t.mark('4', 9, 15)       # the icon painter
    t.mark('5', 23, 9)       # a sailor of the Greek fire ships
    t.mark('6', 28, 11)      # a Venetian merchant (rival)
    t.mark('7', 18, 11)      # carpet seller
    t.mark('8', 37, 15)      # a Rus' visitor from Kiev
    t.mark('9', 5, 20)       # a wall guard
    t.mark('e', 15, 17)
    t.mark('@', 22, 15)
    for tx in range(21, 24):
        t.mark('+', tx, 24)
    return t


def mali():
    """A market city of Mali on the savanna: mud-brick walls with wooden beams sticking
    out, a big mud-brick mosque, the salt and gold market, a blacksmith, baobab trees."""
    t = Town('ch2_mali', 40, 26, 81)
    t.ground('#d8a86a', '#c4925a', grass='#a6a05a', grass_amt=0.35)
    t.path([(0, 250), (640, 246)], 28, '#c99a62')
    t.path([(320, 0), (320, 416)], 24, '#c99a62')

    def mud(tt, tx, ty, tw, th, col='#b9774a', big=False):
        X0, Y0, X1, Y1 = tx * T, ty * T, (tx + tw) * T, (ty + th) * T
        F = 44 if big else 30
        Yw = Y1 - F
        tt.cast(X0, Y0, X1, Y1, sx=12, sy=7)
        wm = tt.rect(X0, Yw, X1, Y1)
        base = tt.tex(col, 0.1, 0.12)
        tt.put(wm, base)
        tt.solid_m |= wm
        rm = tt.rect(X0, Y0, X1, Yw)
        tt.put(rm, tt.tex(shade(col, 1.08), 0.1, 0.14), top=True)
        tt.put(rm & ~tt.erode(rm, 2), shade(col, 1.2), top=True)
        tt.put(tt.rect(X0, Yw - 3, X1, Yw), shade(col, 0.88), top=True)
        tt.outline_mask(rm, top=True)
        tt.hatch(X0 + 8, Y0 + 8)
        # buttresses that rise above the roof as pointed pinnacles
        step = 16 if big else 20
        if big:
            for cx in (X0 + (X1 - X0) // 4, (X0 + X1) // 2, X0 + 3 * (X1 - X0) // 4):
                tw_, top_y = 18, Y0 - 6
                b = tt.rect(cx - tw_ // 2, top_y, cx + tw_ // 2, Y1)
                lv = np.floor(np.clip(0.8 - 0.9 * (tt.xx - cx) / (tw_ / 2), 0, 1) * 3) / 3
                colm = np.clip(C(col)[None, None] * (0.72 + 0.42 * lv[..., None]), 0, 255)
                tt.put(b & (tt.yy >= Yw), colm)
                tt.put(b & (tt.yy < Yw), colm, top=True)
                for py in range(top_y + 6, Y1 - 4, 9):
                    for pxx in (cx - 5, cx + 2):
                        m1 = tt.rect(pxx, py, pxx + 3, py + 1)
                        tt.put(m1 & (tt.yy >= Yw), (88, 60, 36)); tt.put(m1 & (tt.yy < Yw), (88, 60, 36), top=True)
                for k, (w2, h2) in enumerate(((10, 8), (6, 8))):
                    tip = tt.rect(cx - w2 // 2, top_y - h2 * (k + 1), cx + w2 // 2, top_y - h2 * k)
                    tt.put(tip, shade(col, 1.05 - 0.05 * k), top=True)
                egg = tt.ellipse(cx, top_y - 18, 2.5, 3)
                tt.put(egg, (244, 238, 222), top=True)
                tt.outline_mask(b & (tt.yy < Yw) | tt.rect(cx - 5, top_y - 16, cx + 5, top_y) | egg, top=True)
                tt.cast(cx - tw_ // 2, top_y, cx + tw_ // 2, Y1, sx=8, sy=5, k=0.75)
        for x in range(X0 + 2, X1 - 4, step):
            b = tt.rect(x, Yw - (14 if big else 8), x + 6, Y1)
            lv = np.floor(np.clip(0.8 - 0.9 * (tt.xx - x - 3) / 3, 0, 1) * 3) / 3
            colm = np.clip(C(col)[None, None] * (0.7 + 0.45 * lv[..., None]), 0, 255)
            tt.put(b & (tt.yy >= Yw), colm)
            tt.put(b & (tt.yy < Yw), colm, top=True)
            tip = tt.poly([(x, Yw - (14 if big else 8)), (x + 6, Yw - (14 if big else 8)), (x + 3, Yw - (22 if big else 13))])
            tt.put(tip, shade(col, 1.05), top=True)
            tt.outline_mask(b & (tt.yy < Yw) | tip, top=True)
            tt.cast(x, Yw - 14, x + 6, Y1, sx=4, sy=2, k=0.8)
        # wooden beams (sticking out of the wall) with their little shadows
        for y in range(Yw + 6, Y1 - 6, 9):
            for x in range(X0 + 8, X1 - 6, 10):
                tt.put(tt.rect(x, y, x + 3, y + 1), (88, 60, 36))
                tt.put(tt.rect(x + 1, y + 1, x + 4, y + 3), (0, 0, 0), 0.25)
        tt.door((X0 + X1) // 2, Y1, 10, 16, arch=False, col='#6a4428')
        tt.facade_shade(X0, X1, Yw, Y1, band=3, k=0.8)
        tt.contact(X0, X1, Y1)
        tt.outline_mask(wm)
        tt.block(tx, ty + 1, tx + tw, ty + th)

    mud(t, 13, 2, 14, 7, '#b77548', big=True)   # the great mosque
    mud(t, 1, 3, 8, 5, '#bd7d50')
    mud(t, 31, 3, 8, 5, '#b4744a')
    mud(t, 2, 12, 6, 4, '#c08254')
    mud(t, 32, 12, 6, 4, '#b87a4e')
    # the salt and gold market
    def salt(tt, X0, X1, Y):
        for i in range(3):
            m = tt.rect(X0 + 3 + i * 12, Y - 5, X0 + 13 + i * 12, Y)
            tt.put(m, (236, 232, 224))
            tt.put(m & (tt.xx > X0 + 10 + i * 12), (200, 196, 190))
            tt.put(tt.rect(X0 + 3 + i * 12, Y - 3, X0 + 13 + i * 12, Y - 2), (170, 150, 120))
    def gold(tt, X0, X1, Y):
        for i in range(4):
            m = tt.ellipse(X0 + 6 + i * 9, Y - 2, 4, 2)
            tt.put(m, (230, 186, 60))
            tt.put(m & (tt.yy < Y - 2), (255, 226, 120))
    def dates(tt, X0, X1, Y):
        for i in range(3):
            m = tt.ellipse(X0 + 8 + i * 12, Y - 3, 5, 3)
            tt.put(m, (110, 50, 30))
            tt.put(m & (tt.yy < Y - 3), (150, 80, 50))
    t.stall(12, 10, 3, ('#2a6a8a', '#efe0c0'), salt)
    t.stall(18, 10, 3, ('#c0392b', '#efe0c0'), gold)
    t.stall(24, 10, 3, ('#3a7a3a', '#efe0c0'), dates)
    # the blacksmith's forge, glowing
    fx, fy = 112, 300
    forge = t.rect(fx, fy - 16, fx + 28, fy)
    t.cast(fx, fy - 16, fx + 28, fy, 8, 5)
    t.put(forge, t.tex('#8a5a3a', 0.1, 0.1))
    t.solid_m |= forge
    t.put(t.ellipse(fx + 14, fy - 10, 6, 3), (255, 140, 40))
    t.put(t.ellipse(fx + 14, fy - 10, 3, 1.5), (255, 230, 140))
    t.put(t.ellipse(fx + 14, fy - 14, 20, 12) & ~forge, (255, 170, 80), 0.25, top=True)
    t.outline_mask(forge)
    t.block(fx // T, (fy - 1) // T, (fx + 27) // T + 1, (fy - 1) // T + 1)
    for x, y in ((470, 310), (580, 300), (60, 380), (250, 380), (520, 390)):
        t.baobab(x, y)
    for x, y in ((380, 392), (396, 394)):
        t.bale(x, y, '#ece6da', 12, 8)
    t.mark('1', 20, 9)       # an imam at the mosque
    t.mark('2', 19, 11)      # gold trader (wants salt)
    t.mark('3', 13, 11)      # salt trader from the desert
    t.mark('4', 9, 19)       # the blacksmith
    t.mark('5', 30, 19)      # the griot under the baobab
    t.mark('6', 25, 11)      # dates seller
    t.mark('7', 36, 18)      # a young traveller who wants to see the world
    t.mark('e', 4, 22)
    t.mark('@', 20, 15)
    for tx in range(19, 22):
        t.mark('+', tx, 25)  # the caravan road back north to the Maghrib coast
    return t


def main():
    out = {}
    prev = os.environ.get('PREVIEW')
    for fn in (zenj, hangzhou, baghdad, sind, constantinople, mali):
        t = fn()
        rows = t.save()
        out[t.key] = {'map': rows, 'w': t.W, 'h': t.H}
        if prev:
            t.preview(os.path.join(prev, t.key + '_preview.png'))
        print(t.key, t.cols, 'x', t.rows)
    with open(os.path.join(OUT, 'towns.json'), 'w') as f:
        json.dump(out, f, indent=0)


if __name__ == '__main__':
    main()
