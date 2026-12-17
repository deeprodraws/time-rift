"""Turn D's Rift Island picture into the pieces the game needs.

The buildings, trees, cliff and sky come from the picture, with fewer colours and less
fine detail so they sit with the rest of the game. The paving, the round court with its
steps and the floor star are drawn here in the game's own flat style.

    python tools/build_rift_island.py            (needs Pillow, numpy, scipy, scikit-learn)

Reads  docs/rift-island/reference.webp
Writes assets/rift/island.png   the whole picture at game size, without people
       assets/rift/parts.png    everything that stands up or moves, packed in one sheet
       assets/rift/walk.png     white where you can walk
       assets/rift/rift.json    where each part goes
One game pixel is two pixels of the picture. All numbers below are game pixels.
"""
import json, os, sys
import numpy as np
from scipy import ndimage as nd
from sklearn.cluster import KMeans
from PIL import Image, ImageDraw, ImageFilter
import rift_tavern as inn

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'rift')
W, H = 836, 470
full = Image.open(os.path.join(ROOT, 'docs', 'rift-island', 'reference.webp')).convert('RGB').crop((0, 0, W * 2, H * 2))
half = full.resize((W, H), Image.BOX)
img = np.asarray(half).astype(np.int16).copy()

# ---------- the ten gates, clockwise from the left: middle x and foot. The game paints them (unitgate.js) ----------
GATES = [(268, 214), (326, 176), (418, 161), (508, 176), (567, 214), (565, 290), (492, 318), (418, 335), (344, 318), (271, 290)]

# ---------- paving: drawn here, and all of it can be walked on ----------
CX, CY, RX, RY, STEPS = 418, 246, 160, 84, 4     # the round court, with steps down all the way round
PAVED = [
    # round the court, the plaza, and up to the clock tower's stairs
    [(236, 184), (262, 176), (296, 170), (306, 160), (356, 112), (480, 112), (530, 160), (540, 170), (574, 176), (602, 188), (604, 236), (614, 262), (618, 296), (628, 306), (640, 316), (620, 326), (642, 336), (692, 340), (716, 332), (712, 344), (690, 352), (682, 362), (612, 366), (604, 384), (572, 384), (508, 391), (463, 396), (397, 396), (332, 398), (312, 388), (296, 368), (250, 366), (234, 380), (160, 374), (146, 340), (165, 314), (205, 303), (230, 290), (240, 262), (238, 232)],
    # west, to the bridge
    [(205, 200), (240, 200), (240, 236), (205, 236)], [(153, 228), (150, 216), (186, 205), (190, 198), (198, 184), (238, 184), (238, 203), (212, 210), (212, 228), (240, 232), (240, 262), (232, 286), (232, 303), (205, 303), (206, 292), (219, 284), (219, 262), (212, 246), (166, 238)],
    # east, a wide way to the arena's stairs
    [(590, 188), (600, 180), (616, 184), (622, 196), (672, 196), (668, 212), (656, 228), (646, 240), (654, 262), (654, 290), (642, 304), (628, 308), (596, 296)],
    # behind the bridge, up to the pagoda's door
    [(94, 181), (110, 178), (114, 160), (142, 157), (146, 151), (172, 151), (182, 155), (180, 166), (150, 163), (128, 170), (119, 183), (119, 197), (94, 197)],
]
WALK = PAVED + [
    [(398, 385), (463, 385), (463, 436), (398, 436)],                                                                  # front stairs
    [(356, 120), (356, 112), (372, 112), (392, 90), (398, 80), (438, 80), (444, 90), (464, 112), (480, 112), (480, 120)],   # the clock tower
    # the bridge and the pagoda's garden, one open space
    [(93, 180), (108, 172), (110, 156), (140, 154), (140, 144), (168, 144), (178, 149), (215, 148), (215, 161), (182, 167), (194, 172), (204, 180), (206, 201), (188, 198), (171, 189), (152, 186), (136, 189), (121, 199), (93, 199)],
    [(624, 202), (624, 162), (588, 162), (588, 148), (632, 150), (634, 138), (663, 138), (664, 150), (692, 148), (692, 162), (670, 162), (670, 202)],   # the arena
    [(688, 346), (710, 330), (722, 309), (684, 300), (684, 290), (700, 300), (770, 300), (786, 290), (790, 300), (772, 311), (757, 310), (754, 324), (732, 347)]]   # the memory tree
NOWALK = [[(264, 339), (282, 339), (282, 348), (264, 348)], [(554, 340), (573, 340), (573, 349), (554, 349)],           # tree trunks
          [(160, 338), (226, 346), (228, 357), (160, 350)], [(204, 297), (210, 297), (210, 301), (204, 301)],           # notice board, lamp
          [(617, 148), (630, 148), (630, 158), (617, 158)], [(667, 148), (681, 148), (681, 158), (667, 158)],
          [(480, 392), (502, 392), (502, 402), (480, 402)], [(360, 390), (391, 390), (391, 400), (360, 400)]]          # the tavern's sign and barrels

# ---------- things you can walk behind: an outline and where its feet are ----------
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
STAND = {
    'oak1': (257, [(195, 216), (207, 220), (209, 228), (216, 233), (216, 243), (208, 248), (200, 247), (200, 257), (192, 257), (190, 246), (178, 245), (174, 238), (182, 230), (183, 221)]),
    'oak2': (286, [(205, 250), (216, 247), (226, 251), (234, 262), (233, 268), (222, 271), (218, 272), (217, 286), (213, 286), (213, 271), (203, 264)]),
    'lampW': (300, [(207, 261), (212, 266), (213, 278), (209, 280), (209, 294), (212, 297), (212, 301), (202, 301), (202, 297), (205, 294), (205, 280), (201, 278), (202, 266)]),
    'board': (378, [(168, 315), (200, 314), (214, 320), (232, 330), (231, 340), (229, 340), (230, 366), (234, 378), (216, 378), (214, 369), (182, 362), (164, 366), (163, 358), (169, 354), (170, 324), (167, 322)]),
    'treeL': (347, [(262, 308), (275, 306), (286, 312), (292, 322), (288, 331), (277, 331), (277, 347), (269, 347), (269, 332), (256, 329), (253, 321)]),
    'treeR': (349, [(552, 313), (562, 306), (574, 311), (583, 320), (581, 331), (567, 331), (567, 349), (560, 349), (559, 331), (549, 331), (545, 322), (549, 316)]),
    'bushL': (395, [(250, 378), (262, 368), (274, 368), (290, 372), (305, 386), (312, 396), (250, 396)]),
    'bushR': (405, [(512, 394), (520, 383), (532, 380), (545, 385), (560, 390), (567, 402), (540, 408), (515, 405)]),
    'bushP': (378, [(616, 358), (625, 350), (636, 349), (650, 360), (652, 370), (640, 378), (622, 377), (615, 370)]),
    'treeS': (378, [(652, 340), (664, 335), (676, 340), (685, 352), (682, 360), (668, 362), (667, 378), (658, 378), (658, 362), (646, 358), (645, 348)]),
    'shrine': (331, [(656, 286), (664, 291), (672, 297), (672, 303), (668, 305), (668, 330), (643, 328), (646, 324), (646, 300), (641, 296), (648, 291)]),
    'shrub1': (322, [(637, 309), (642, 308), (645, 320), (642, 323), (636, 323), (633, 316)]),
    'shrub2': (330, [(684, 296), (695, 300), (700, 308), (712, 306), (722, 312), (726, 318), (718, 324), (690, 330), (670, 328), (668, 312), (672, 304)]),
    'bushE': (324, [(752, 318), (752, 310), (764, 303), (776, 312), (778, 320), (766, 327), (754, 326)]),
    'lampN1': (108, [(344, 76), (349, 81), (348, 90), (345, 92), (345, 104), (347, 108), (341, 108), (343, 104), (343, 92), (340, 90), (339, 81)]),
    'lampN2': (108, [(492, 76), (497, 81), (496, 90), (493, 92), (493, 104), (495, 108), (489, 108), (491, 104), (491, 92), (488, 90), (487, 81)]),
    'lampS1': (446, [(375, 391), (382, 398), (381, 414), (377, 416), (377, 438), (381, 442), (381, 448), (369, 448), (370, 442), (373, 438), (373, 416), (369, 414), (369, 398)]),
    'lampS2': (446, [(487, 398), (493, 402), (492, 416), (488, 418), (488, 438), (493, 442), (493, 448), (480, 448), (481, 442), (485, 438), (485, 418), (481, 416), (481, 402)]),
    'lampP': (197, [(111, 160), (117, 166), (115, 177), (112, 178), (112, 192), (115, 197), (106, 197), (109, 192), (109, 178), (106, 177), (104, 166)]),
    'rail': (200, [(117, 188), (122, 182), (140, 176), (160, 175), (178, 179), (190, 187), (190, 197), (184, 196), (176, 190), (160, 185), (140, 186), (128, 194), (118, 197)]),
    'willow': (181, [(212, 160), (224, 152), (236, 158), (237, 170), (228, 174), (228, 181), (221, 181), (221, 174), (210, 168)]),
    'treeE3': (264, [(630, 244), (640, 236), (650, 230), (664, 232), (668, 248), (656, 262), (646, 252), (632, 250)]),
}
# the painted people: box, feet. Only the cat stays, the others are painted over.
PEOPLE = {'rift_ranger': ((282, 325, 303, 368), (292, 366)), 'rift_cat': ((305, 366, 331, 389), (319, 387)), 'rift_weaver': ((359, 353, 379, 391), (370, 389)),
          'rift_keeper': ((392, 351, 415, 391), (403, 389)), 'rift_monk': ((495, 346, 516, 387), (506, 385)), 'rift_explorer': ((583, 339, 610, 383), (601, 381))}

def poly(points, w=W, h=H):
    m = Image.new('1', (w, h)); ImageDraw.Draw(m).polygon(points, fill=1); return np.asarray(m).copy()

def grow(m, n=1):
    for _ in range(n):
        g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g
    return m

os.makedirs(OUT, exist_ok=True)
parts = {}   # name: (RGBA array, x, y)
def cut(name, mask, src):
    ys, xs = np.nonzero(mask); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    a = np.dstack([src[y0:y1, x0:x1], np.where(mask[y0:y1, x0:x1], 255, 0)]).astype(np.uint8)
    parts[name] = (a, int(x0), int(y0))

# ---------- the cat: lift it out (new paving covers the place) ----------
def is_paving(c):   # the plaza's mauve stones
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return (r > 50) & (g < r * 0.86) & (b > g) & (b > r * 0.78) & (b < r * 1.6)

big = np.asarray(full).astype(np.int16)
for name, ((x0, y0, x1, y1), foot) in PEOPLE.items():
    if name != 'rift_cat': continue
    # flood in from the box's edge over anything that looks like paving; what is left is the person
    b = big[y0 * 2:y1 * 2, x0 * 2:x1 * 2]; pav = is_paving(b); R_, G_, B_ = b[..., 0], b[..., 1], b[..., 2]
    if name != 'rift_keeper': pav |= ((G_ >= R_) & (B_ >= R_ * 0.85) & (G_ > 28) & (G_ < 140)) | ((B_ > R_ * 1.25) & (R_ < 110) & (B_ > 50))   # leaves and shadows
    out = np.zeros_like(pav)
    out[0], out[-1], out[:, 0], out[:, -1] = pav[0], pav[-1], pav[:, 0], pav[:, -1]
    while True:
        g = grow(out) & pav
        if (g == out).all(): break
        out = g
    person = ~out
    person = grow(~grow(~person)) & person   # drop the thin cracks between stones that cling to the outline
    # keep only the biggest piece
    lab = np.zeros(person.shape, int); n = 0; best = (0, 0)
    for sy, sx in zip(*np.nonzero(person)):
        if lab[sy, sx]: continue
        n += 1; stack = [(sy, sx)]; lab[sy, sx] = n; size = 0
        while stack:
            yy, xx = stack.pop(); size += 1
            for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                q, r = yy + dy, xx + dx
                if 0 <= q < person.shape[0] and 0 <= r < person.shape[1] and person[q, r] and not lab[q, r]: lab[q, r] = n; stack.append((q, r))
        best = max(best, (size, n))
    person = lab == best[1]
    # the heroes are 29 pixels tall, so bring these people down to match
    sc = 0.5 if name == 'rift_cat' else 0.415
    if name == 'rift_cat': sc = 0.4
    w2, h2 = round(b.shape[1] * sc), round(b.shape[0] * sc)
    al = np.asarray(Image.fromarray((person * 255).astype(np.uint8)).resize((w2, h2), Image.BOX)) > 118
    pre = Image.fromarray(np.where(person[..., None], b, np.median(b[person], axis=0)).astype(np.uint8)).resize((w2, h2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 70, 0))
    al = al.copy()
    rgb = np.asarray(pre); ys, xs = np.nonzero(al)
    spr = np.dstack([rgb, al * 255]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    parts[name] = (spr, *foot)

# the small mark in the corner goes under a soft piece of the cloud above it
soft = Image.new('L', (W, H)); ImageDraw.Draw(soft).ellipse((784, 434, 830, 468), fill=255)
soft = np.asarray(soft.filter(ImageFilter.GaussianBlur(3)))[..., None] / 255
img = (img * (1 - soft) + np.roll(img, (34, 6), (0, 1)) * soft).astype(np.int16)

# ---------- calm the picture: flatten small speckle, then use few colours ----------
raw = img.copy()
def calmest(a):   # every pixel takes the colour of the flattest 2x2 block it belongs to
    a = a.astype(float); L = a.mean(2); m, v = [], []
    for oy in (0, -1):
        for ox in (0, -1):
            f = lambda q: nd.uniform_filter(q, 2, origin=(oy, ox), mode='nearest')
            mu = f(L); v.append(f(L * L) - mu * mu); m.append(np.dstack([f(a[..., c]) for c in range(3)]))
    return np.take_along_axis(np.array(m), np.argmin(np.array(v), 0)[None, ..., None], 0)[0]
soft3 = np.dstack([nd.median_filter(img[..., c], 3) for c in range(3)]).astype(float)
fine = np.zeros((H, W), bool)   # buildings and other things with thin lines keep them
for p in (box(55, 33, 196, 162), box(368, 0, 482, 112), box(574, 25, 732, 200), box(655, 155, 836, 305), box(96, 158, 200, 232), box(160, 312, 236, 382), box(640, 284, 674, 332), box(163, 10, 215, 62),
          box(222, 372, 256, 440), box(344, 390, 400, 462), box(462, 366, 522, 462), box(608, 380, 652, 452), box(200, 260, 214, 302), box(338, 76, 350, 110), box(486, 76, 498, 110), box(274, 112, 292, 152), box(544, 112, 560, 152), box(396, 392, 466, 448)): fine |= poly(p)
img = np.where(fine[..., None], calmest(img), soft3)
few = KMeans(72, random_state=2, n_init=2).fit(img.reshape(-1, 3)[::7])
img = few.cluster_centers_[few.predict(img.reshape(-1, 3))].reshape(img.shape).astype(np.int16)

calm = img.copy()   # what stands on the paving is cut from this, before the paving goes down

# ---------- the paving ----------
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])
O = hexa('#1b1226')   # the game's outline colour
yy, xx = np.mgrid[0:H, 0:W]
noise = lambda a, b, k=0: np.abs(np.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453) % 1
floor = np.zeros((H, W), bool)
for p in PAVED: floor |= poly(p)
# let the edge follow the picture's own paving, then smooth it
near = grow(floor, 5) & is_paving(np.dstack([nd.median_filter(raw[..., c], 5) for c in range(3)])) & (yy > 180)
floor = nd.uniform_filter((floor | near).astype(float), 5) > 0.5
for cx, cy in ((273, 345), (563, 346)): floor &= ((xx - cx) / 25) ** 2 + ((yy - cy) / 10) ** 2 > 1      # lawns under the two trees
STONE = [hexa(h) for h in ('#8a6b92', '#8f7097', '#846690', '#95769b')]
row = yy // 7; col = (xx + (row % 2) * 6 + (noise(row, 3) * 5).astype(int)) // 12
joint = (yy % 7 == 6) | ((xx + (row % 2) * 6 + (noise(row, 3) * 5).astype(int)) % 12 == 11)
pick = (noise(col, row) * 4).astype(int)
slab = np.array(STONE)[pick]; slab[joint] = hexa('#745781')
for cx, cy in ((273, 345), (563, 346)):
    lawn = ((xx - cx) / 25) ** 2 + ((yy - cy) / 10) ** 2 <= 1
    img[lawn] = hexa('#33513f'); img[lawn & (noise(xx // 2, yy) > 0.86)] = hexa('#48694a')
img[floor] = slab[floor]
edge = floor & ~nd.binary_erosion(floor, iterations=1, border_value=1); img[edge] = hexa('#5a4169')
img[nd.binary_erosion(floor, iterations=1, border_value=1) & ~nd.binary_erosion(floor, iterations=2, border_value=1)] = hexa('#a487a8')

# stairs: slabs with a lit lip and a shadow under it, between block walls with a post at each corner
def stairs(top, bot, left, right, flare, step, wall, runner=0):
    def post(x, y, w, h):
        img[y - h - 1:y + 2, x - 1:x + w + 1] = O
        img[y - h:y + 1, x:x + w] = hexa('#8d7896'); img[y - h:y + 1, x:x + 3] = hexa('#b7a3b8'); img[y - h:y + 1, x + w - 3:x + w] = hexa('#65527a')
        img[y - h - 4:y - h + 1, x - 2:x + w + 2] = O; img[y - h - 3:y - h, x - 1:x + w + 1] = hexa('#c9b8d6'); img[y - h - 1, x - 1:x + w + 1] = hexa('#8d7896')
        m = x + w // 2; img[y - h - 9:y - h - 3, m - 3:m + 4] = O; img[y - h - 8:y - h - 3, m - 2:m + 3] = hexa('#e8b84a'); img[y - h - 8:y - h - 6, m - 2:m + 1] = hexa('#fff0c0')
    for y in range(top, bot):
        out = round(flare * ((y - top) / (bot - top)) ** 2); a, b = left - out, right + out; n, k = divmod(y - top, step)
        base = hexa('#c4b2d2') if k == 0 else hexa('#45325e') if k == step - 1 else hexa('#6b5682') if k == step - 2 else hexa('#a794ba')
        img[y, a:b] = base
        if 0 < k < step - 2:
            for x in range(a, b):
                g = (x + n * 9) // 17
                if (x + n * 9) % 17 == 0: img[y, x] = hexa('#85729b')
                elif noise(g, n, 4) > 0.6: img[y, x] = hexa('#9c88b1')
                if x - a < 7 - k: img[y, x] = hexa('#75628c')                 # the wall's shadow
        if runner:
            m = (left + right) // 2; q = runner // 2; tone = ('#8c3a5c', '#6e2848', '#38122a', '#521c38')[0 if k == 0 else 2 if k == step - 1 else 3 if k == step - 2 else 1]
            img[y, m - q:m + q] = hexa(tone)
            for x in (m - q + 1, m + q - 3): img[y, x:x + 2] = hexa('#d8b060' if k == 0 else '#6e4a24' if k >= step - 2 else '#b0823c')
            if n % 2 and 1 <= k <= 3: img[y, m - (2 - abs(k - 2)) - 1:m + (2 - abs(k - 2)) + 1] = hexa('#a0703a')
        for x0, light in ((a - wall, True), (b, False)):
            img[y, x0:x0 + wall] = hexa('#9c88a8' if light else '#85718f'); img[y, x0:x0 + 2] = hexa('#c9b8d6' if light else '#a08cae'); img[y, x0 + wall - 2:x0 + wall] = hexa('#65527a')
            if (y - top) % 10 == 9: img[y, x0:x0 + wall] = hexa('#5a476e')
            elif (y - top) % 10 == 0: img[y, x0 + 1:x0 + wall - 1] = hexa('#b7a3b8')
            img[y, x0 - 1] = img[y, x0 + wall] = O
    for x0 in (left - wall, right): post(x0, top + 3, wall, 7)
    for x0 in (left - flare - wall, right + flare): post(x0, bot, wall, 10)
stairs(392, 434, 399, 463, 4, 7, 9, 30)
stairs(163, 198, 630, 666, 2, 5, 5)

# the tavern (rift_tavern.py) stands below the stairs with its door to them: a stone landing at the foot of the stairs,
# then the porch. It gets darker on the way down, and the light from the door falls out over the landing
DOWN = 80                                        # the picture is this much taller than the one it comes from
img = np.concatenate([img, np.zeros((DOWN, W, 3), np.int16)])
for y in range(DOWN):                            # more cliff: the clean rows at the foot, there and back, darker and darker
    n, k = divmod(y, 20); row = img[(469 - k) if n % 2 == 0 else (450 + k)].copy(); row[352:512] = row[520:680]
    for side in (np.s_[:225], np.s_[645:]): row[side] = img[469 - y if y < 45 else 380 + y][side]   # clouds and the cliff's edges: there once
    img[H + y] = row * (1 - 0.6 * y / DOWN)
Y2, X2 = np.mgrid[0:H + DOWN, 0:W]
LAND = poly([(399, 434), (462, 434), (477, 441), (483, 452), (483, 484), (379, 484), (379, 452), (385, 441)], W, H + DOWN)
row = Y2 // 7; off = X2 + (row % 2) * 6 + (noise(row, 3) * 5).astype(int); pave = np.array(STONE)[(noise(off // 12, row) * 4).astype(int)]
pave[(Y2 % 7 == 6) | (off % 12 == 11)] = hexa('#745781'); steps = img.copy(); img[LAND] = pave[LAND]
img[LAND & ~nd.binary_erosion(LAND)] = hexa('#5a4169'); img[433:436, 399:463] = hexa('#45325e')
for y in range(434, 500):                        # the runner goes on to the door
    img[y, 416:446] = hexa('#6e2848' if y % 4 else '#652343')
    for x in (417, 443): img[y, x:x + 2] = hexa('#b0823c')
shade = np.clip((Y2 - 396) / 78, 0, 1) * 0.38 * ((LAND | ((Y2 < 434) & (X2 >= 386) & (X2 <= 476) & (Y2 > 396) & (np.abs(X2 - 430.5) < 34))))
img = img * (1 - np.ceil(shade * 16)[..., None] / 16)
lit = np.clip(1 - np.sqrt(((X2 - 430.5) / 50) ** 2 + ((Y2 - 478) / 62) ** 2), 0, 1) * (LAND | ((Y2 >= 418) & (Y2 < 436) & (np.abs(X2 - 430.5) < 34)))
img = img + np.ceil(lit * 7)[..., None] / 7 * np.array([150, 88, 18])
door = (Y2 >= 464) & (Y2 < 502) & (X2 >= 414) & (X2 <= 447)                                     # what you see through the arch
for lim, c in ((9, '#e08a34'), (1.0, '#f0a448'), (0.74, '#f9c068'), (0.48, '#ffdc90'), (0.26, '#fff2c4')): img[door & (((X2 - 430.5) / 17) ** 2 + ((Y2 - 492) / 27) ** 2 < lim)] = hexa(c)
for y in range(491, 500):                        # and the mat
    img[y, 419:443] = hexa('#f0cf7a' if y in (492, 498) else '#a83a4c'); img[y, 419] = img[y, 442] = hexa('#f0cf7a')
img = np.clip(img, 0, 255).astype(np.int16)
FEET = {}
for name, a, x, foot in (('tavern', inn.back(), 373, H + DOWN), ('tavsign', inn.sign(), 481, 399), ('barrelL', inn.barrel(), 361, 397), ('menu', inn.board(), 375, 399),
                         ('barrelR', inn.barrel(), 488, 402), ('potL', inn.pot(), 381, 463), ('potR', inn.pot(), 466, 463), ('lantern', inn.lantern(), 427, 478)):
    parts[name] = (a, x, foot - a.shape[0])
    if name != 'lantern': FEET[name] = foot      # the lantern swings, so the game places it
whole, img = img, img[:H].copy()

# the round court: rings of stone, steps all the way round it
def disc(rx, ry, cy=CY): return ((xx - CX) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
for i in range(STEPS, 0, -1):
    img[disc(RX + i * 5, RY + i * 2 + 2, CY + i * 3)] = hexa('#45325e')                       # riser
    img[disc(RX + i * 5, RY + i * 2, CY + i * 3 - 1)] = hexa(['#b9a6c8', '#b09dc1', '#a592b8', '#9a87ae'][i - 1])   # tread
    inner = disc(RX + i * 5 - 1.5, RY + i * 2 - 1.5, CY + i * 3 - 1); img[inner & (yy > CY)] = hexa(['#9a87b0', '#907da7', '#86739d', '#7c6994'][i - 1])
img[disc(RX + 1, RY + 2, CY + 1)] = hexa('#4d3a66')
d = np.sqrt(((xx - CX) / RX) ** 2 + ((yy - CY) / RY) ** 2); ang = (np.arctan2((yy - CY) / RY, (xx - CX) / RX) / (2 * np.pi) + 0.5)
ring = np.floor(d * 11).astype(int); n = np.maximum(6, ring * 6); a2 = ang * n + (ring % 2) * 0.5
court = np.array([hexa(h) for h in ('#9280a8', '#9785ad', '#8c7aa3', '#9c8bb1')])[(noise(np.floor(a2), ring, 2) * 4).astype(int)]
seam = (d * 11 % 1 < 0.10) | ((a2 % 1) * d * 2 * np.pi * RX * 0.72 / n < 0.9)
court[seam] = hexa('#7b6995'); court[d > 0.965] = hexa('#b9a9c8')
img[d <= 1] = court[d <= 1]
# a plain star set in the middle
D = np.sqrt(((xx - CX) / 52) ** 2 + ((yy - 239) / 27) ** 2); A = np.arctan2((yy - 239) / 27, (xx - CX) / 52)
for lim, c in ((1.0, '#4d3a66'), (0.97, '#d2a24c'), (0.91, '#3b3f86'), (0.62, '#4a52a0')): img[D <= lim] = hexa(c)
def star(points, turn, long, short, light, dark):
    t = ((A + turn) * points / (2 * np.pi)) % 1; t2 = np.abs(t - 0.5) * 2          # 1 at a point, 0 between two
    reach = short * long / np.maximum(1e-6, long * np.sin((1 - t2) * np.pi / points) + short * np.sin(t2 * np.pi / points)) * np.sin(np.pi / points)
    on = D <= reach; img[on & (t < 0.5)] = hexa(light); img[on & (t >= 0.5)] = hexa(dark)
star(4, np.pi / 4, 0.62, 0.22, '#8f9be0', '#6a74c4'); star(4, 0, 0.88, 0.2, '#f0cf7a', '#c8923e')
img[D <= 0.12] = hexa('#fff0c0')

# ---------- the golden rings over the arena float, so lift them off and paint sky behind ----------
r, g, b = raw[..., 0], raw[..., 1], raw[..., 2]
gold = (r > b * 1.05) & (r > 60); area = np.zeros((H, W), bool); area[29:74, 619:681] = True
gold &= area; cut('orrery', gold, img)
hole = grow(gold, 2) & area
for y in range(29, 74): img[y, hole[y]] = np.median(img[y, 560:600], axis=0)

# ---------- moving pictures ----------
fall = np.zeros((H, W), bool); fall[242:296, 92:121] = True
fall &= (img[..., 2] > 110) & (img[..., 2] > img[..., 0] * 1.5)
for f in range(6):
    src = img.copy(); seg = img[242:296]; src[242:296] = np.roll(seg, f * 9, axis=0)
    ok = fall & np.roll(fall, f * 9, axis=0); src[fall & ~ok] = img[fall & ~ok]
    cut(f'fall{f}', fall, src)
water = np.zeros((H, W), bool)
for p in ([(96, 214), (140, 196), (172, 186), (178, 196), (160, 214), (120, 218)], [(180, 163), (208, 160), (212, 172), (185, 178)], [(205, 146), (240, 144), (242, 154), (215, 152)]): water |= poly(p)
water &= img[..., 2] > img[..., 0] * 1.35
src = img.copy(); src[::2] = np.roll(img[::2], 1, axis=1); src[1::2] = np.roll(img[1::2], -1, axis=1); cut('ripple', water, src)

# things standing on new paving must not bring the old paving with them
ON_PAVING = {'oak1', 'oak2', 'lampW', 'board', 'treeL', 'treeR', 'bushL', 'bushR', 'bushP', 'treeS', 'appleE', 'treeE1', 'treeE2', 'treeE3', 'hedgeE', 'willow'}
MOVE = {'board': (-3, -21)}   # the board steps back, so you can stand in front of it
for name, (foot, pts) in STAND.items():
    m = poly(pts)
    if name in ON_PAVING:
        old = is_paving(raw) & m; seed = m & ~nd.binary_erosion(m, iterations=2) & old
        m &= ~nd.binary_propagation(seed, mask=old)
        m = nd.binary_opening(m, iterations=1) if name[:4] != 'lamp' else m
        lab, k = nd.label(m); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, k + 1)))
        line = nd.binary_dilation(m) & ~m; keep = calm.copy(); keep[line] = O; m |= line
        cut(name, m, keep)
    else: cut(name, m, calm)
    if name in MOVE:
        (a, x, y), (dx, dy) = parts[name], MOVE[name]; parts[name] = (a, x + dx, y + dy); STAND[name] = (foot + dy, pts)

# bushes round the tavern, where the ground of the picture ends
for name, bx, by in (('bushR', 331, 470), ('bushL', 476, 470), ('bushR', 345, 484), ('bushL', 470, 486)):
    a = parts[name][0]; h, w = a.shape[:2]; on = a[..., 3] > 0
    if bx < 400: a, on = a[:, ::-1], on[:, ::-1]
    for t in (img, whole):
        n = max(0, min(h, t.shape[0] - by)); t[by:by + n, bx:bx + w][on[:n]] = a[:n, :, :3][on[:n]]

# ---------- write it all out ----------
Image.fromarray(np.clip(np.concatenate([img, whole[H:]]), 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'island.png'), optimize=True)
walk = np.zeros((H, W), bool)
for p in WALK: walk |= poly(p)
walk |= disc(RX + 20, RY + 12, CY + 8)
for p in NOWALK: walk &= ~poly(p)
walk = np.concatenate([walk, np.zeros((DOWN, W), bool)]); walk |= poly([(398, 434), (463, 434), (474, 446), (474, 458), (448, 478), (447, 504), (415, 504), (414, 478), (388, 458), (388, 446)], W, H + DOWN)   # the landing, slanting in to the porch
walk[454:464, 381:396] = walk[454:464, 466:481] = False
Image.fromarray((walk * 255).astype(np.uint8)).convert('1').save(os.path.join(OUT, 'walk.png'), optimize=True)
sheet = Image.new('RGBA', (512, 1024)); X = Y = rowh = 0; info = {}
for name, (a, x, y) in sorted(parts.items(), key=lambda q: -q[1][0].shape[0]):
    h, w = a.shape[:2]
    if X + w > 512: X, Y, rowh = 0, Y + rowh + 1, 0
    sheet.paste(Image.fromarray(a, 'RGBA'), (X, Y))
    info[name] = {'s': [X, Y, w, h], 'x': x, 'y': y}
    if name in STAND: info[name]['foot'] = STAND[name][0]
    if name in FEET: info[name]['foot'] = FEET[name]
    X += w + 1; rowh = max(rowh, h)
sheet.crop((0, 0, 512, Y + rowh)).save(os.path.join(OUT, 'parts.png'), optimize=True)
gates = [{'cx': c, 'base': f} for c, f in GATES]
json.dump({'w': W, 'h': H + DOWN, 'court': {'x': CX, 'y': CY, 'rx': RX}, 'gates': gates, 'parts': info}, open(os.path.join(OUT, 'rift.json'), 'w'), separators=(',', ':'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
