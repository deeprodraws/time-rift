"""Paints Chapter 2's art: the Monsoon Sea chart and its sprites.

    python tools/ch2/paint_ch2.py

Writes into assets/ch2/:
    sea.png          the whole sailing chart (1920 x 1120)
    sea.json         collision grid (8 px cells), ports and the start point
    sprites.png ...  dhow (8 headings), port landmarks and small props

Everything is drawn here in Python with a fixed random seed, so running it
again gives the same pictures. The game only loads the PNGs (no work for a
Chromebook at run time).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from seamap import W as TW, H as TH, SHAPES, PORTS, START  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'assets', 'ch2')
T = 16
PW, PH = TW * T, TH * T
rng = np.random.default_rng(1200)


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


# ---------- noise ----------

def value_noise(w, h, cell, seed):
    r = np.random.default_rng(seed)
    gw, gh = w // cell + 3, h // cell + 3
    g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8))
    g = g.resize((gw * cell, gh * cell), Image.BICUBIC)
    return np.asarray(g, dtype=np.float32)[:h, :w] / 255.0


def fbm(w, h, cell, octaves, seed):
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        out += value_noise(w, h, max(2, cell >> o), seed + o * 17) * amp
        tot += amp
        amp *= 0.5
    return out / tot


BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) + 0.5) / 16.0


def bayer(h, w):
    return np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]


def distance(mask, maxd):
    """Steps (in px, 8-neighbour) from every pixel outside `mask` to the mask, capped."""
    d = np.full(mask.shape, maxd, np.float32)
    cur = mask.copy()
    d[cur] = 0
    for i in range(1, maxd):
        grown = cur.copy()
        grown[1:, :] |= cur[:-1, :]; grown[:-1, :] |= cur[1:, :]
        grown[:, 1:] |= cur[:, :-1]; grown[:, :-1] |= cur[:, 1:]
        new = grown & ~cur
        if not new.any():
            break
        d[new] = i
        cur = grown
    return d


# ---------- the chart ----------

KIND = {'water': 0, 'green': 1, 'desert': 2, 'mount': 3, 'fog': 4}


def rasterize(scale):
    im = Image.new('L', (TW * scale, TH * scale), 0)
    dr = ImageDraw.Draw(im)
    for kind, pts in SHAPES:
        dr.polygon([(x * scale, y * scale) for x, y in pts], fill=KIND[kind])
    return np.asarray(im)


RIVERS = [   # decorative rivers, in tile coordinates (source first)
    [(46, 44), (47, 36), (49, 29), (50.5, 23)],                    # the Nile
    [(60, 14), (63, 18), (66, 22)],                                # the Tigris and Euphrates
    [(82, 18), (80, 24), (79, 30)],                                # the Indus
    [(86, 20), (90, 26), (93, 30)],                                # the Ganges
    [(94, 12), (100, 15), (106, 17), (109.5, 18)],                 # the Yangzi
    [(20, 40), (24, 36), (30, 38), (36, 44)],                      # the Niger
]


def paint_sea():
    lab = rasterize(T)                                   # exact labels at full size
    land0 = (lab == 1) | (lab == 2) | (lab == 3)
    blur = np.asarray(Image.fromarray((land0 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), np.float32) / 255
    n = fbm(PW, PH, 40, 4, 3) * 0.7 + fbm(PW, PH, 10, 2, 5) * 0.3
    land = (blur + (n - 0.5) * 0.75) > 0.5
    yy, xx = np.mgrid[0:PH, 0:PW]
    for p in PORTS:
        px_, py_ = p['at'][0] * T, p['at'][1] * T
        land &= (xx - px_) ** 2 + (yy - py_) ** 2 > 14 ** 2
    wx = (xx + (fbm(PW, PH, 64, 3, 9) - 0.5) * 80).clip(0, PW - 1).astype(int)
    wy = (yy + (fbm(PW, PH, 64, 3, 11) - 0.5) * 80).clip(0, PH - 1).astype(int)
    biome = lab[wy, wx].copy()
    biome = np.where(land & ((biome == 0) | (biome == 4)), 1, biome)
    fog = lab == 4

    water = ~land
    d_land = distance(land, 60)
    d_sea = distance(water, 24)
    img = np.zeros((PH, PW, 3), np.float32)

    # --- water: crisp depth bands with wobbly edges (no dithering: clean pixel-art shapes)
    t = d_land + (fbm(PW, PH, 28, 3, 21) - 0.5) * 22
    cols = [hexc('#6cd3c4'), hexc('#3aa6b4'), hexc('#2a7fa6'), hexc('#215f8f'), hexc('#1a4775')]
    edges = [4, 11, 22, 40]
    band = np.digitize(t, edges)
    pal = np.stack(cols)
    img[water] = pal[band[water]]
    # a lighter rim on the shallow side of each band edge
    for e, c in zip(edges[1:], cols[1:]):
        rim = water & (t > e - 1.2) & (t <= e)
        img[rim] = c * 1.13
    foam_n = fbm(PW, PH, 5, 2, 41)
    img[water & (d_land <= 1) & (foam_n > 0.32)] = hexc('#effaf6')
    img[water & (d_land == 3) & (foam_n > 0.58)] = hexc('#aee6dc')

    # --- land
    patch = fbm(PW, PH, 26, 3, 51)
    fine = fbm(PW, PH, 4, 1, 53)
    g = land & (biome == 1)
    img[g] = hexc('#4f9046')
    img[g & (patch > 0.58)] = hexc('#427d3d')
    img[g & (patch > 0.70)] = hexc('#386d36')
    img[g & (patch < 0.36)] = hexc('#5fa44f')
    img[g & (patch < 0.26)] = hexc('#73b75a')
    img[g & (fine > 0.93)] = hexc('#86c766')
    img[g & (fine < 0.06)] = hexc('#3a7236')
    d = land & (biome == 2)
    img[d] = hexc('#dcb873')
    img[d & (patch > 0.64)] = hexc('#cfa862')
    img[d & (patch < 0.32)] = hexc('#e8c988')
    ridge = np.sin(xx * 0.06 + yy * 0.13 + fbm(PW, PH, 48, 2, 71) * 10)
    img[d & (ridge > 0.93)] = hexc('#f4dca0')                     # sunlit dune crest
    img[d & (ridge > 0.80) & (ridge <= 0.93) & (np.roll(ridge, -2, 0) < ridge)] = hexc('#b98f52')   # its shaded side
    m = land & (biome == 3)
    img[m] = hexc('#8a7a66')
    img[m & (patch > 0.6)] = hexc('#7a6b5a')
    img[m & (patch < 0.35)] = hexc('#9c8c76')

    # rivers
    riv = Image.new('L', (PW, PH), 0)
    rd = ImageDraw.Draw(riv)
    wr = np.random.default_rng(5)
    for pts in RIVERS:
        q = [(x * T, y * T) for x, y in pts]
        for _ in range(4):            # midpoint wiggle so rivers meander
            nq = [q[0]]
            for a, b in zip(q, q[1:]):
                dx, dy = b[0] - a[0], b[1] - a[1]
                L = math.hypot(dx, dy) or 1
                o = wr.normal(0, L * 0.12)
                nq += [((a[0] + b[0]) / 2 - dy / L * o, (a[1] + b[1]) / 2 + dx / L * o), b]
            q = nq
        rd.line(q, fill=255, width=5, joint='curve')
    rm = (np.asarray(riv) > 0) & land
    bank = distance(rm, 3)
    img[land & (bank == 1) & (biome != 2)] = hexc('#3e7a3a')
    img[land & (bank == 1) & (biome == 2)] = hexc('#7fae5a')     # a green strip along desert rivers (the Nile!)
    img[land & (bank == 2) & (biome == 2)] = hexc('#93b968')
    img[rm] = hexc('#3a9ab0')
    img[rm & (fine > 0.7)] = hexc('#5cc2c8')

    # beaches and cliffs: depth at the shoreline
    beach = land & (d_sea <= 4) & (biome != 3)
    img[beach] = hexc('#ead49c')
    img[beach & (fine > 0.7)] = hexc('#f4e2b2')
    img[land & (d_sea == 5) & (biome == 1)] = hexc('#3f7a3a')     # darker grass edge above the sand
    img[land & (d_sea == 1)] = hexc('#cdb07a')                     # wet sand
    sh = np.zeros_like(land)
    sh[4:, 3:] = land[:-4, :-3]
    img[water & sh] *= 0.74                                         # the land's shadow on the water

    base = np.clip((5.5 * T - xx) / (5.5 * T), 0, 1)
    fogt = np.where(base > 0, base * 0.9 + (fbm(PW, PH, 18, 3, 81) - 0.5) * 0.5, 0)
    fa = np.clip(np.round(np.clip(fogt, 0, 1) * 4) / 4, 0, 1)[..., None]   # fog in four steps
    img = img * (1 - fa) + hexc('#d6dce8') * fa

    return np.clip(img, 0, 255).astype(np.uint8), land | fog, biome, d_sea, d_land, land


def mountain(dr, x, y, s):
    """A peak: lit west face, shaded east face, snow cap. Base centre at (x, y)."""
    h = s
    for i in range(h):
        w = int((h - i) * 1.3)
        dr.rectangle([x - w, y - i, x, y - i], fill=(176, 160, 138, 255))       # sunlit face
        dr.rectangle([x + 1, y - i, x + w, y - i], fill=(112, 98, 86, 255))     # shaded face
        if i > h * 0.62:
            dr.rectangle([x - w, y - i, x, y - i], fill=(246, 248, 252, 255))
            dr.rectangle([x + 1, y - i, x + w, y - i], fill=(190, 200, 222, 255))
    dr.line([(x, y - h), (x + 3, y - h + 4)], fill=(96, 84, 74, 255))


# ---------- sprites on the chart ----------

O = (20, 16, 31, 255)   # outline colour used everywhere


def px(dr, x, y, c, w=1, h=1):
    if w < 1 or h < 1:
        return
    dr.rectangle([x, y, x + w - 1, y + h - 1], fill=c)


def palm(dr, x, y, s=0):
    """A palm tree, base at (x, y)."""
    trunk = [(130, 92, 58, 255), (101, 70, 44, 255)]
    for i in range(9):
        px(dr, x + (i // 3) * (1 if s % 2 else -1) * 0, y - i, trunk[i % 2], 2, 1)
    top = (x + 1, y - 9)
    lc, ld = (84, 158, 74, 255), (46, 104, 52, 255)
    for dx, dy, c in [(-5, 1, ld), (-4, 0, lc), (-3, -1, lc), (-1, -2, lc), (1, -2, lc), (3, -1, lc), (4, 0, lc), (5, 1, ld),
                      (-2, 2, ld), (2, 2, ld), (0, -1, lc), (-6, 2, ld), (6, 2, ld)]:
        px(dr, top[0] + dx, top[1] + dy, c, 2, 1)
    px(dr, top[0], top[1], (160, 110, 60, 255), 2, 2)


def pine(dr, x, y):
    cols = [(38, 78, 52, 255), (52, 104, 64, 255), (70, 128, 76, 255)]
    for i in range(4):
        w = 7 - i * 2 + 2
        px(dr, x - w // 2, y - 3 - i * 3, cols[0], w, 2)
        px(dr, x - w // 2, y - 4 - i * 3, cols[1 + (i % 2)], max(1, w - 2), 1)
    px(dr, x, y - 2, (92, 64, 40, 255), 1, 2)


def soft_shadow(layer, x, y, w, h, a=90):
    sh = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([x - w // 2, y - h // 2, x + w // 2, y + h // 2], fill=(10, 20, 40, a))
    layer.alpha_composite(sh)


def building(dr, x, y, w, h, wall, roof, flat=True, win=(255, 214, 120, 255)):
    """A small house seen from the south: a lit wall face and a roof on top."""
    dark = tuple(int(c * 0.7) for c in wall[:3]) + (255,)
    px(dr, x, y - h, wall, w, h)                     # the front wall
    px(dr, x + w - 1, y - h, dark, 1, h)              # shaded east edge
    if flat:
        px(dr, x - 1, y - h - 2, roof, w + 2, 2)      # flat roof with a lip
        px(dr, x - 1, y - h - 2, tuple(min(255, int(c * 1.15)) for c in roof[:3]) + (255,), w + 2, 1)
    else:
        for i in range(3):
            px(dr, x - 1 + i, y - h - 1 - i, roof, w + 2 - i * 2, 1)
    for wx in range(x + 1, x + w - 1, 3):
        px(dr, wx, y - h + 2, win if (wx * 7 + y) % 5 else (60, 40, 40, 255), 1, 2)
    px(dr, x + w // 2, y - 2, (60, 40, 32, 255), 1, 2)   # door


def dome(dr, cx, y, r, col, light):
    for i in range(r):
        w = int(2 * math.sqrt(max(0, r * r - (r - i) ** 2)))
        px(dr, cx - w // 2, y - i - 1, col, w, 1)
        px(dr, cx - w // 2, y - i - 1, light, max(1, w // 3), 1)
    px(dr, cx, y - r - 3, (232, 184, 74, 255), 1, 3)


def landmark(kind):
    """A port town as a 64 x 48 sprite (its dock at the bottom middle)."""
    im = Image.new('RGBA', (64, 48), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    pier = (112, 78, 50, 255)
    px(dr, 28, 40, pier, 8, 8)
    for i in range(0, 8, 2):
        px(dr, 28, 40 + i, (88, 60, 40, 255), 8, 1)
    if kind == 'zenj':      # coral stone houses, flat roofs, a small mosque
        stone, roof = (233, 222, 196, 255), (196, 180, 150, 255)
        for i, (x, h) in enumerate([(6, 9), (14, 11), (40, 10), (49, 8)]):
            building(dr, x, 40 - (i % 2) * 3, 8, h, stone, roof)
        building(dr, 22, 34, 20, 12, stone, roof)
        dome(dr, 32, 22, 5, (236, 230, 214, 255), (255, 255, 255, 255))
        palm(dr, 4, 44); palm(dr, 58, 44)
    elif kind == 'hangzhou':  # tiled roofs and a pagoda
        wall, roof = (236, 226, 204, 255), (66, 84, 108, 255)
        for x in (4, 14, 42, 52):
            building(dr, x, 40, 9, 7, wall, roof, flat=False)
        for i in range(5):     # pagoda, five storeys
            w = 12 - i * 2
            px(dr, 32 - w // 2, 34 - i * 5, (196, 64, 46, 255), w, 3)
            px(dr, 32 - w // 2 - 2, 31 - i * 5, roof, w + 4, 2)
            px(dr, 32 - w // 2 - 2, 31 - i * 5, (98, 118, 144, 255), w + 4, 1)
        px(dr, 31, 4, (232, 184, 74, 255), 2, 4)
    elif kind == 'constantinople':  # walls, Hagia Sophia's dome
        wall = (176, 166, 150, 255)
        px(dr, 0, 30, wall, 64, 10)
        px(dr, 0, 30, (204, 196, 182, 255), 64, 1)
        for x in range(0, 64, 4):
            px(dr, x, 28, wall, 2, 2)
        for x in (2, 56):
            px(dr, x, 20, wall, 6, 20); px(dr, x, 18, (140, 130, 118, 255), 6, 2)
        px(dr, 20, 20, (214, 168, 120, 255), 24, 10)
        dome(dr, 32, 20, 9, (150, 160, 170, 255), (200, 210, 220, 255))
        for x in (18, 44):
            px(dr, x, 14, (214, 168, 120, 255), 2, 16)
    elif kind == 'baghdad':   # round walls, palms, a turquoise dome
        px(dr, 4, 30, (190, 160, 110, 255), 56, 10)
        px(dr, 4, 30, (214, 186, 136, 255), 56, 1)
        building(dr, 10, 30, 10, 7, (214, 188, 140, 255), (180, 150, 100, 255))
        building(dr, 44, 30, 10, 8, (214, 188, 140, 255), (180, 150, 100, 255))
        px(dr, 24, 18, (214, 188, 140, 255), 16, 12)
        dome(dr, 32, 18, 7, (47, 143, 184, 255), (143, 208, 238, 255))
        px(dr, 46, 8, (214, 188, 140, 255), 3, 20)
        palm(dr, 2, 44); palm(dr, 60, 44)
    elif kind == 'india':     # a temple tower and a domed tomb
        sand = (201, 112, 80, 255)
        for i in range(7):
            w = 14 - i * 2
            px(dr, 18 - w // 2, 38 - i * 4, sand, w, 4)
            px(dr, 18 - w // 2, 38 - i * 4, (222, 140, 104, 255), max(1, w // 3), 4)
        px(dr, 36, 26, (232, 222, 200, 255), 18, 12)
        dome(dr, 45, 26, 6, (240, 234, 220, 255), (255, 255, 255, 255))
        palm(dr, 58, 44); palm(dr, 4, 44)
    elif kind == 'caravan':   # tents, camels
        for x, c in ((10, (196, 120, 70, 255)), (24, (220, 200, 150, 255)), (44, (170, 80, 60, 255))):
            for i in range(6):
                px(dr, x - i, 34 + i, c, 1 + i * 2, 1)
        for x in (8, 30, 50):   # camels
            col = (176, 130, 80, 255)
            px(dr, x, 40, col, 6, 3); px(dr, x + 2, 38, col, 2, 2); px(dr, x + 6, 37, col, 2, 4)
            px(dr, x, 43, col, 1, 3); px(dr, x + 5, 43, col, 1, 3)
    elif kind == 'sign':
        px(dr, 31, 30, (112, 78, 50, 255), 2, 14)
        px(dr, 24, 24, (160, 120, 78, 255), 16, 8)
        px(dr, 24, 24, (190, 150, 100, 255), 16, 1)
    return outline(im)


def outline(im):
    """A dark 1 px outline around every shape: it keeps sprites readable on any ground."""
    a = np.asarray(im)[..., 3] > 0
    ring = np.zeros_like(a)
    ring[1:, :] |= a[:-1, :]; ring[:-1, :] |= a[1:, :]; ring[:, 1:] |= a[:, :-1]; ring[:, :-1] |= a[:, 1:]
    ring &= ~a
    arr = np.asarray(im).copy()
    arr[ring] = O
    return Image.fromarray(arr)


# ---------- the dhow ----------

DH = 48          # dhow cell size
DN = 16          # headings in the sheet


def hull2d(pts):
    """Convex hull of 2D points (monotone chain), in drawing order."""
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for q in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], q) <= 0:
            lo.pop()
        lo.append(q)
    for q in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], q) <= 0:
            hi.pop()
        hi.append(q)
    return lo[:-1] + hi[:-1]


def dhow_frame(heading, sail_side, scale=4):
    """A dhow in 3/4 view heading at `heading` radians (0 = east, pi/2 = south on screen).
    The hull sits IN the water: we only draw it down to the waterline, darken the wet planks,
    put a dark patch of displaced water around it and a line of foam where wood meets sea."""
    S = DH * scale
    big = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    dr = ImageDraw.Draw(big)
    cx, cy = S / 2, S / 2 + 10 * scale
    ca, sa = math.cos(heading), math.sin(heading)

    def P(fx, fy, z=0.0):     # forward, sideways, height (hull units) -> screen px
        X = fx * ca - fy * sa
        Y = fx * sa + fy * ca
        return (cx + X * scale, cy + (Y * 0.62 - z) * scale)

    outline_pts = [(13, 0), (9, 3.4), (2, 4.4), (-6, 4.2), (-10, 3.6), (-10, -3.6), (-6, -4.2), (2, -4.4), (9, -3.4)]
    DECK = 2.4
    deck = [P(fx, fy, DECK) for fx, fy in outline_pts]
    water = [P(fx, fy, 0) for fx, fy in outline_pts]       # the waterline: nothing below this is drawn
    wet = [P(fx, fy, 0.8) for fx, fy in outline_pts]
    n = len(outline_pts)
    quads = []
    for i in range(n):
        j = (i + 1) % n
        mid_y = (deck[i][1] + deck[j][1]) / 2
        quads.append((mid_y, i, j))
    for _, i, j in sorted(quads):
        fx, fy = outline_pts[i]
        nx = fx * ca - fy * sa
        lit = nx < 0.5            # light comes from the upper left
        dr.polygon([deck[i], deck[j], wet[j], wet[i]], fill=(122, 80, 48, 255) if lit else (86, 56, 36, 255))
        dr.polygon([wet[i], wet[j], water[j], water[i]], fill=(70, 52, 44, 255) if lit else (52, 40, 36, 255))
    dr.polygon(deck, fill=(190, 142, 92, 255))
    inner = [P(fx * 0.8, fy * 0.7, DECK) for fx, fy in outline_pts]
    dr.polygon(inner, fill=(168, 122, 78, 255))
    for k in (-6, -2, 2, 6):  # planks
        dr.line([P(k, -2.8, DECK), P(k, 2.8, DECK)], fill=(150, 106, 66, 255), width=max(1, scale // 2))
    dr.polygon([P(-10, 3.6, DECK), P(-10, -3.6, DECK), P(-10, -3.6, DECK + 3), P(-10, 3.6, DECK + 3)], fill=(110, 72, 44, 255))  # raised stern
    for bx, by, col in ((-4, 1.2, (196, 70, 60, 255)), (-5, -1.4, (70, 120, 170, 255))):
        dr.polygon([P(bx - 1.4, by - 1, DECK), P(bx + 1.4, by - 1, DECK), P(bx + 1.4, by + 1, DECK), P(bx - 1.4, by + 1, DECK)], fill=col)
    # mast and lateen sail, swung well out so it never shows edge-on as a thin stick
    sw = sail_side * 0.95
    ux, uy = math.cos(sw), math.sin(sw)

    def Q(f, z):              # along the swung sail line
        return P(f * ux, f * uy, z)
    tack, peak, clew = Q(11, DECK + 3), Q(-9, DECK + 24), Q(-6, DECK + 3)
    belly = Q(-1, DECK + 6)
    # The wind pushes the cloth out to the downwind side. Seen end-on that push is almost all
    # up and down the screen, so we always add some sideways billow to keep the sail wide.
    ox = sail_side * (-uy * ca - ux * sa)
    oy = sail_side * (-uy * sa + ux * ca) * 0.62
    if abs(ox) < 0.7:
        ox += (0.7 - abs(ox)) * (1 if ox >= 0 else -1) if ox else 0.7 * sail_side
    bx = belly[0] + ox * 7 * scale
    by = belly[1] + oy * 7 * scale
    peak = (peak[0] + ox * 4 * scale, peak[1] + oy * 4 * scale)
    sail = hull2d([tack, peak, clew, (bx, by)])   # convex outline, so the cloth never folds through itself
    mast_base, mast_top = P(1, 0, DECK), P(1, 0, DECK + 19)
    front = math.sin(heading) > 0   # sail is drawn in front of the mast when heading down-screen
    if not front:
        dr.line([mast_base, mast_top], fill=(70, 48, 30, 255), width=scale)
    dr.polygon(sail, fill=(242, 232, 208, 255))
    dr.polygon([tack, (bx, by), clew], fill=(214, 198, 166, 255))        # shaded belly
    dr.line([Q(9, DECK + 3.5), Q(-7, DECK + 21.5)], fill=(226, 212, 184, 255), width=max(1, scale // 2))   # a seam
    dr.line([Q(13, DECK + 1.5), peak], fill=(110, 76, 46, 255), width=scale)  # the long yard
    if front:
        dr.line([mast_base, mast_top], fill=(70, 48, 30, 255), width=scale)
    hull = outline(big.resize((DH, DH), Image.NEAREST))

    # Water around the hull, drawn at full size then shrunk: a dark ring of pushed-aside water
    # under the boat and a broken line of foam hugging the waterline in front.
    halo = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    hd.polygon([P(fx * 1.25 + 1.5, fy * 1.6, 0) for fx, fy in outline_pts], fill=(10, 40, 70, 120))
    hd.polygon([P(fx * 1.1 + 0.5, fy * 1.25, 0) for fx, fy in outline_pts], fill=(8, 30, 56, 150))
    foam = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    fd = ImageDraw.Draw(foam)
    ring = [P(fx * 1.06, fy * 1.12, 0) for fx, fy in outline_pts]
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        if (a[1] + b[1]) / 2 >= cy - 0.6 * scale:     # only the near side of the hull shows its foam
            fd.line([a, b], fill=(236, 248, 255, 235), width=scale)
    bow = P(13.6, 0, 0)
    fd.ellipse([bow[0] - 2 * scale, bow[1] - scale, bow[0] + 2 * scale, bow[1] + scale], fill=(236, 248, 255, 220))
    out = halo.resize((DH, DH), Image.BILINEAR)
    out.alpha_composite(hull)
    out.alpha_composite(foam.resize((DH, DH), Image.NEAREST))
    return out


def make_dhow_sheet():
    """DN headings x 2 sail sides. Row 0: sail swung to port, row 1: to starboard."""
    sheet = Image.new('RGBA', (DH * DN, DH * 2), (0, 0, 0, 0))
    for side_i, side in enumerate((-1, 1)):
        for i in range(DN):
            sheet.alpha_composite(dhow_frame(i * 2 * math.pi / DN, side), (i * DH, side_i * DH))
    return sheet


# ---------- write everything ----------

def main():
    os.makedirs(OUT, exist_ok=True)
    rgb, blocked, biome, d_sea, d_land, land = paint_sea()
    chart = Image.fromarray(rgb).convert('RGBA')

    # Mountain peaks, drawn back to front so nearer peaks overlap farther ones (depth).
    peaks = Image.new('RGBA', chart.size, (0, 0, 0, 0))
    pd = ImageDraw.Draw(peaks)
    rr = np.random.default_rng(3)
    spots = []
    for _ in range(5000):
        x, y = int(rr.integers(8, PW - 8)), int(rr.integers(20, PH - 4))
        if land[y, x] and biome[y, x] == 3 and d_sea[y, x] > 6:
            spots.append((y, x))
    spots.sort()
    taken = []
    for y, x in spots:
        if any(abs(x - a) < 11 and abs(y - b) < 7 for b, a in taken[-40:]):
            continue
        taken.append((y, x))
        mountain(pd, x, y, int(rr.integers(8, 15)))
    chart.alpha_composite(outline(peaks))

    # Trees along the coasts and in the green lands, with shadows (depth).
    deco = Image.new('RGBA', chart.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(deco)
    shadows = Image.new('RGBA', chart.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadows)
    r = np.random.default_rng(7)
    fbm_cache = fbm(PW, PH, 30, 3, 51)          # trees grow in clumps, on the darker grass patches
    pts = []
    for _ in range(7000):
        x, y = int(r.integers(4, PW - 8)), int(r.integers(14, PH - 4))
        if land[y, x] and biome[y, x] == 1 and d_sea[y, x] >= 6 and fbm_cache[y, x] > 0.52:
            pts.append((y, x))
    pts.sort()                                  # back to front
    for y, x in pts:
        if True:
            if x < 5 * T:
                continue
            tropical = y > 30 * T or (x > 76 * T and y > 22 * T)
            if tropical and d_sea[y, x] < 18:
                sd.ellipse([x - 4, y - 1, x + 6, y + 2], fill=(10, 30, 20, 80)); palm(dd, x, y)
            elif not tropical and d_sea[y, x] > 6 and r.random() < 0.6:
                sd.ellipse([x - 3, y - 1, x + 5, y + 2], fill=(10, 30, 20, 80)); pine(dd, x, y)
    chart.alpha_composite(shadows)
    chart.alpha_composite(outline(deco))

    marks = {}
    for p in PORTS:
        kind = p['id'] if p['kind'] == 'port' else p['kind']
        spr = landmark(kind)
        x, y = int(p['at'][0] * T), int(p['at'][1] * T)
        # The dock stays in the water at (x, y). The town stands on the nearest solid land.
        ys, xs = np.nonzero(land[max(0, y - 90):y + 90, max(0, x - 90):x + 90])
        ys = ys + max(0, y - 90); xs = xs + max(0, x - 90)
        dd2 = (xs - x) ** 2 + (ys - y) ** 2 - 400 * (d_sea[ys, xs] >= 10)    # prefer a spot a bit inland
        k = int(np.argmin(np.where(d_sea[ys, xs] >= 6, dd2, 1e9)))
        tx, ty = int(xs[k]), int(ys[k])
        if p['kind'] == 'port':    # a little pier from town to dock
            dr2 = ImageDraw.Draw(chart)
            dr2.line([(tx, ty), (x, y)], fill=(60, 40, 26, 255), width=5)
            dr2.line([(tx, ty), (x, y)], fill=(150, 108, 66, 255), width=3)
            dr2.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(150, 108, 66, 255), outline=(60, 40, 26, 255))
        soft_shadow(chart, tx + 4, ty - 4, 60, 12, 80)
        chart.alpha_composite(spr, (tx - 32, ty - 44))
        marks[p['id']] = {**{k: v for k, v in p.items() if k != 'at'}, 'x': x, 'y': y, 'town': [tx, ty]}

    q = chart.convert('RGB').quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(os.path.join(OUT, 'sea.png'), optimize=True)

    # collision grid at 8 px: 1 = land or fog
    C = 8
    gw, gh = PW // C, PH // C
    grid = blocked.reshape(gh, C, gw, C).mean(axis=(1, 3)) > 0.5
    rows = [''.join('1' if v else '0' for v in row) for row in grid]
    data = {'w': PW, 'h': PH, 'cell': C, 'grid': rows, 'ports': marks, 'start': [START[0] * T, START[1] * T]}
    json.dump(data, open(os.path.join(OUT, 'sea.json'), 'w'), separators=(',', ':'))

    make_dhow_sheet().save(os.path.join(OUT, 'dhow.png'))
    print('wrote', OUT)


if __name__ == '__main__':
    main()
