"""Turn D's Rift Island picture into the pieces the game needs.

The buildings, trees, cliff and sky come from the picture, with fewer colours and less
fine detail so they sit with the rest of the game. The paving, the round court with its
steps, the floor star and the ten gates are drawn here in the game's own flat style.

    python tools/build_rift_island.py            (needs Pillow, numpy, scipy, scikit-learn)

Reads  docs/rift-island/reference.webp
Writes assets/rift/island.png   the whole picture at game size, without people or gates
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

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'rift')
W, H = 836, 470
full = Image.open(os.path.join(ROOT, 'docs', 'rift-island', 'reference.webp')).convert('RGB').crop((0, 0, W * 2, H * 2))
half = full.resize((W, H), Image.BOX)
img = np.asarray(half).astype(np.int16).copy()

# ---------- the ten gates, clockwise from the left: middle x, top, foot, the sign's box, where the mouth ends ----------
GATES = [
    (268, 156, 222, (246, 175, 292, 194), 218), (326, 106, 176, (304, 125, 350, 144), 173), (418, 89, 161, (394, 107, 444, 126), 157),
    (508, 106, 176, (486, 125, 532, 144), 173), (567, 156, 222, (545, 175, 591, 194), 218), (565, 216, 282, (543, 233, 589, 252), 281),
    (492, 250, 318, (469, 268, 515, 287), 317), (418, 274, 335, (392, 293, 444, 311), 332), (344, 250, 318, (321, 268, 367, 287), 317),
    (271, 216, 282, (249, 233, 295, 252), 281)]

# ---------- paving: drawn here, and all of it can be walked on ----------
CX, CY, RX, RY, STEPS = 418, 246, 160, 84, 4     # the round court, with steps down all the way round
PAVED = [
    # round the court, the plaza, and up to the clock tower's stairs
    [(236, 184), (262, 176), (296, 170), (306, 160), (356, 112), (480, 112), (530, 160), (540, 170), (574, 176), (602, 188), (604, 236), (614, 262), (618, 296), (628, 306), (640, 316), (620, 326), (642, 336), (692, 340), (716, 332), (712, 344), (690, 352), (682, 362), (612, 366), (604, 384), (572, 384), (508, 391), (463, 396), (397, 396), (332, 398), (312, 388), (296, 368), (250, 366), (234, 380), (160, 374), (146, 340), (165, 314), (205, 303), (230, 290), (240, 262), (238, 232)],
    # west, to the bridge
    [(153, 228), (150, 216), (186, 205), (190, 198), (198, 184), (238, 184), (238, 203), (212, 210), (212, 228), (240, 232), (240, 262), (232, 286), (232, 303), (205, 303), (206, 292), (219, 284), (219, 262), (212, 246), (166, 238)],
    # east, to the arena's stairs
    [(600, 188), (612, 198), (658, 198), (656, 204), (640, 208), (626, 214), (632, 232), (630, 254), (618, 262), (616, 296), (600, 296)],
    # the foot of the front stairs
    [(398, 446), (463, 446), (478, 452), (482, 470), (378, 470), (382, 452)],
]
WALK = PAVED + [
    [(398, 385), (463, 385), (463, 450), (398, 450)],                                                                  # front stairs
    [(356, 120), (356, 112), (372, 112), (392, 90), (398, 80), (438, 80), (444, 90), (464, 112), (480, 112), (480, 120)],   # the clock tower
    [(200, 182), (200, 198), (188, 194), (172, 184), (150, 180), (132, 184), (118, 195), (95, 197), (95, 183), (112, 183), (130, 174), (155, 168), (180, 174)],   # the bridge
    [(98, 186), (118, 190), (124, 172), (166, 167), (174, 162), (214, 158), (214, 149), (174, 152), (166, 146), (142, 146), (142, 157), (112, 157), (112, 170)],  # the pagoda
    [(626, 200), (631, 190), (636, 164), (590, 160), (590, 150), (635, 152), (637, 140), (660, 140), (661, 152), (690, 150), (690, 160), (658, 164), (658, 200)],   # the arena
    [(688, 346), (710, 330), (722, 309), (684, 300), (684, 290), (700, 300), (770, 300), (786, 290), (790, 300), (772, 311), (757, 310), (754, 324), (732, 347)]]   # the memory tree
NOWALK = [[(264, 339), (282, 339), (282, 348), (264, 348)], [(554, 340), (573, 340), (573, 349), (554, 349)],           # tree trunks
          [(140, 310), (234, 310), (234, 385), (140, 385)], [(204, 296), (211, 296), (211, 302), (204, 302)],           # notice board, lamp
          [(603, 190), (613, 190), (613, 198), (603, 198)], [(598, 212), (616, 212), (616, 236), (598, 236)], [(212, 206), (236, 206), (236, 229), (212, 229)],
          [(106, 191), (116, 191), (116, 198), (106, 198)], [(617, 148), (630, 148), (630, 158), (617, 158)], [(667, 148), (681, 148), (681, 158), (667, 158)],
          [(480, 390), (490, 390), (490, 400), (480, 400)]]
for cx, top, foot, _, _ in GATES: NOWALK += [[(cx + a, foot - 5), (cx + b, foot - 5), (cx + b, foot + 1), (cx + a, foot + 1)] for a, b in ((-27, -19), (19, 27))]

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
    'lampS3': (400, [(485, 369), (493, 379), (491, 394), (486, 396), (487, 400), (482, 400), (483, 396), (479, 394), (476, 379)]),
    'lampP': (197, [(111, 160), (117, 166), (115, 177), (112, 178), (112, 192), (115, 197), (106, 197), (109, 192), (109, 178), (106, 177), (104, 166)]),
    'rail': (200, [(117, 188), (122, 182), (140, 176), (160, 175), (178, 179), (190, 187), (190, 197), (184, 196), (176, 190), (160, 185), (140, 186), (128, 194), (118, 197)]),
    'willow': (181, [(212, 160), (224, 152), (236, 158), (237, 170), (228, 174), (228, 181), (221, 181), (221, 174), (210, 168)]),
    'appleE': (197, [(600, 176), (608, 167), (618, 172), (624, 180), (618, 188), (611, 188), (611, 197), (605, 197), (605, 186), (599, 184)]),
    'treeE1': (236, [(641, 203), (648, 201), (656, 208), (658, 222), (650, 227), (648, 234), (643, 234), (644, 226), (630, 224), (628, 216), (636, 212)]),
    'hedgeE': (236, [(604, 214), (608, 212), (611, 222), (616, 233), (608, 238), (601, 236), (602, 226)]),
    'treeE2': (298, [(620, 262), (632, 254), (645, 256), (652, 270), (648, 280), (637, 282), (637, 298), (629, 297), (630, 280), (616, 277), (616, 270)]),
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

# the front stairs and the arena's, as plain steps between low walls
for top, bot, l0, l1, r0, r1, n, wall in ((394, 446, 397, 397, 464, 464, 8, 12), (164, 197, 637, 632, 658, 658, 7, 5)):
    for y in range(top, bot):
        t = (y - top) / (bot - top); a, b = round(l0 + (l1 - l0) * t), round(r0 + (r1 - r0) * t); k = (y - top) * n / (bot - top) % 1 * (bot - top) / n
        img[y, a:b] = hexa('#b9a6c8' if k < 1 else '#9280a8' if k < (bot - top) / n - 2 else '#57436f')
        for x0 in (a - wall, b): img[y, x0:x0 + wall] = hexa('#9a87ae' if y > top + 1 else '#c9b8d6'); img[y, x0] = img[y, x0 + wall - 1] = hexa('#45325e')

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

# ---------- one gate, drawn ten times, and the turning rift in it ----------
O, LIT, MID, DIM, GOLD, GOLD2 = [hexa(h) for h in ('#1b1226', '#b7a3b8', '#8d7896', '#65527a', '#e8b84a', '#9a6a2c')]
def gate(cx, top, foot, sign, mouth):
    a = np.zeros((foot - top + 4, 69, 4), np.uint8); h = a.shape[0] - 1; m = 34
    def R(c, x0, y0, x1, y1): a[max(0, y0):y1, max(0, x0):x1] = (*c, 255)
    g, f = np.mgrid[0:a.shape[0], 0:69]; e = ((f - m) / 31.5) ** 2 + ((g - 24) / 23.0) ** 2
    arch = (e <= 1) & (g <= 24); a[arch] = (*O, 255)
    body = (((f - m) / 30.2) ** 2 + ((g - 24) / 21.8) ** 2 <= 1) & (g <= 24)
    turn = np.arctan2(g - 24, f - m); block = np.floor((turn + np.pi) * 11 / np.pi).astype(int)
    for q, c in ((block % 2 == 0, MID), (block % 2 == 1, LIT * 0.5 + MID * 0.5)): a[body & q] = (*c.astype(int), 255)
    a[body & (((f - m) / 28.2) ** 2 + ((g - 24) / 19.8) ** 2 > 1) & (f < m + 12)] = (*LIT, 255)
    a[body & (f > m + 17)] = (*DIM, 255)
    a[(((f - m) / 21.5) ** 2 + ((g - 24) / 13.5) ** 2 <= 1) & (g <= 24)] = (*O, 255)
    for x0, light in ((4, 1), (52, 0)):                     # pillars, their caps and feet
        R(O, x0, 22, x0 + 13, h); R(MID if light else DIM, x0 + 1, 22, x0 + 12, h - 1); R(LIT if light else MID, x0 + 1, 22, x0 + 4, h - 1)
        for y in range(30, h - 10, 9): R(O * 0.5 + DIM * 0.5, x0 + 1, y, x0 + 12, y + 1)
        R(O, x0 - 2, h - 10, x0 + 15, h + 1); R(MID, x0 - 1, h - 9, x0 + 14, h); R(LIT, x0 - 1, h - 9, x0 + 14, h - 7); R(DIM, x0 - 1, h - 3, x0 + 14, h)
    s0, s1 = sign[1] - top, sign[3] - top
    R(O, 17, s1, 52, mouth - top + 1); R(hexa('#2a1a66'), 18, s1 + 1, 51, mouth - top + 1)
    R(hexa('#8f7bd0'), 17, mouth - top + 1, 52, h); R(hexa('#6a58b0'), 17, h - 1, 52, h)
    x0, x1 = sign[0] - cx + m, sign[2] - cx + m
    R(O, x0 - 1, s0 - 1, x1 + 1, s1 + 1); R(GOLD2, x0, s0, x1, s1); R(GOLD, x0, s0, x1, s0 + 1); R(hexa('#17143a'), x0 + 1, s0 + 1, x1 - 1, s1 - 1)
    R(O, m - 5, 0, m + 6, 13); R(GOLD2, m - 4, 1, m + 5, 12); R(GOLD, m - 4, 1, m + 3, 10); R(hexa('#9a6aff'), m - 2, 4, m + 3, 9); R(hexa('#e8d6ff'), m - 1, 4, m + 1, 6)
    return a
SWIRL = []
for i, (cx, top, foot, sign, mouth) in enumerate(GATES):
    parts[f'gate{i + 1}'] = (gate(cx, top, foot, sign, mouth), cx - 34, top); STAND[f'gate{i + 1}'] = (foot, None)
    SWIRL.append((cx, (sign[3] + mouth + 1) // 2 + (2 if mouth - sign[3] < 24 else 0)))

# ---------- the golden rings over the arena float, so lift them off and paint sky behind ----------
r, g, b = raw[..., 0], raw[..., 1], raw[..., 2]
gold = (r > b * 1.05) & (r > 60); area = np.zeros((H, W), bool); area[29:74, 619:681] = True
gold &= area; cut('orrery', gold, img)
hole = grow(gold, 2) & area
for y in range(29, 74): img[y, hole[y]] = np.median(img[y, 560:600], axis=0)

# ---------- moving pictures ----------
FR = 12
R = 14
for f in range(FR):
    a = np.zeros((R * 2 + 1, R * 2 + 1, 4), np.uint8); g, h = np.mgrid[-R:R + 1, -R:R + 1]; q = np.hypot(g, h) / R
    w = np.sin(np.arctan2(g, h) * 2 - np.log(q + 0.1) * 4.5 - f / FR * 2 * np.pi)
    c = np.where((w > 0.55)[..., None], hexa('#b8b4ff'), np.where((w > -0.2)[..., None], hexa('#6f62f0'), hexa('#4432b8')))
    c[q > 0.86] = hexa('#4432b8'); c[q < 0.24] = hexa('#dff2ff')
    a[..., :3] = c; a[..., 3] = (q <= 1.02) * 255; parts[f'swirl{f}'] = (a, 0, 0)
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
ON_PAVING = {'oak1', 'oak2', 'lampW', 'board', 'treeL', 'treeR', 'bushL', 'bushR', 'bushP', 'treeS', 'appleE', 'treeE1', 'treeE2', 'treeE3', 'hedgeE', 'lampS3', 'willow'}
for name, (foot, pts) in STAND.items():
    if not pts: continue
    m = poly(pts)
    if name in ON_PAVING:
        old = is_paving(raw) & m; seed = m & ~nd.binary_erosion(m, iterations=2) & old
        m &= ~nd.binary_propagation(seed, mask=old)
        m = nd.binary_opening(m, iterations=1) if name[:4] != 'lamp' else m
        lab, k = nd.label(m); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, k + 1)))
        line = nd.binary_dilation(m) & ~m; keep = calm.copy(); keep[line] = O; m |= line
        cut(name, m, keep)
    else: cut(name, m, calm if name[:4] != 'gate' else img)

# ---------- write it all out ----------
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'island.png'), optimize=True)
walk = np.zeros((H, W), bool)
for p in WALK: walk |= poly(p)
walk |= disc(RX + 20, RY + 12, CY + 8)
for p in NOWALK: walk &= ~poly(p)
Image.fromarray((walk * 255).astype(np.uint8)).convert('1').save(os.path.join(OUT, 'walk.png'), optimize=True)
sheet = Image.new('RGBA', (512, 1024)); X = Y = rowh = 0; info = {}
for name, (a, x, y) in sorted(parts.items(), key=lambda q: -q[1][0].shape[0]):
    h, w = a.shape[:2]
    if X + w > 512: X, Y, rowh = 0, Y + rowh + 1, 0
    sheet.paste(Image.fromarray(a, 'RGBA'), (X, Y))
    info[name] = {'s': [X, Y, w, h], 'x': x, 'y': y}
    if name in STAND: info[name]['foot'] = STAND[name][0]
    X += w + 1; rowh = max(rowh, h)
sheet.crop((0, 0, 512, Y + rowh)).save(os.path.join(OUT, 'parts.png'), optimize=True)
gates = [{'cx': c, 'top': t, 'base': f, 'sign': [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2], 'width': s[2] - s[0], 'swirl': list(sw), 'clip': [s[3] + 1, m]} for (c, t, f, s, m), sw in zip(GATES, SWIRL)]
json.dump({'w': W, 'h': H, 'swirls': FR, 'gates': gates, 'parts': info}, open(os.path.join(OUT, 'rift.json'), 'w'), separators=(',', ':'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
