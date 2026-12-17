"""Cut D's Rift Island picture into the pieces the game needs.

    python tools/build_rift_island.py            (needs Pillow and numpy)

Reads  docs/rift-island/reference.webp
Writes assets/rift/island.png   the whole picture at game size, people and sign text removed
       assets/rift/parts.png    everything that stands up or moves, packed in one sheet
       assets/rift/walk.png     white where you can walk
       assets/rift/rift.json    where each part goes
One game pixel is two pixels of the picture. All numbers below are game pixels.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'rift')
W, H = 836, 470
full = Image.open(os.path.join(ROOT, 'docs', 'rift-island', 'reference.webp')).convert('RGB').crop((0, 0, W * 2, H * 2))
half = full.resize((W, H), Image.BOX).filter(ImageFilter.UnsharpMask(1, 60, 0))
img = np.asarray(half).astype(np.int16).copy()

# ---------- the ten gates, clockwise from the left: middle x, top, foot, the sign's box, where the mouth ends ----------
GATES = [
    (268, 156, 222, (246, 175, 292, 194), 218), (326, 106, 176, (304, 125, 350, 144), 173), (418, 89, 161, (394, 107, 444, 126), 157),
    (508, 106, 176, (486, 125, 532, 144), 173), (567, 156, 222, (545, 175, 591, 194), 218), (565, 216, 282, (543, 233, 589, 252), 281),
    (503, 250, 318, (480, 268, 526, 287), 317), (420, 274, 335, (395, 293, 447, 311), 332), (340, 250, 318, (318, 268, 364, 287), 317),
    (271, 216, 282, (249, 233, 295, 252), 281)]
SWIRL = [(268, 209), (325, 158), (418, 143), (507, 158), (567, 209), (565, 266), (502, 301), (419, 326), (339, 301), (271, 266)]

# ---------- walking ----------
WALK = [
    # the court, and the steps down on either side of the south gate
    [(300, 205), (318, 188), (350, 176), (395, 172), (441, 172), (486, 176), (518, 188), (536, 205), (538, 230), (530, 262), (512, 282), (470, 300), (468, 330), (372, 330), (370, 300), (326, 282), (308, 262), (298, 230)],
    # the plaza
    [(205, 303), (228, 294), (262, 312), (298, 326), (300, 350), (545, 350), (545, 326), (578, 314), (606, 296), (626, 304), (640, 314), (620, 326), (642, 336), (692, 340), (716, 332), (712, 344), (690, 352), (682, 362), (612, 366), (604, 384), (572, 384), (508, 391), (463, 394), (397, 394), (332, 396), (312, 388), (296, 368), (250, 366), (234, 380), (232, 330), (165, 326), (180, 310)],
    # beside the gates, from the court to the plaza
    [(292, 262), (312, 262), (320, 290), (306, 300), (306, 352), (289, 352), (289, 290)],
    [(526, 262), (546, 262), (549, 290), (549, 352), (534, 352), (534, 300), (514, 290)],
    # front stairs and the path to the tavern
    [(398, 385), (463, 385), (463, 446), (478, 452), (478, 470), (382, 470), (382, 452), (398, 446)],
    # up to the clock tower, both sides of the north gate
    [(356, 180), (356, 112), (372, 112), (392, 90), (398, 80), (438, 80), (444, 90), (464, 112), (480, 112), (480, 180), (455, 180), (455, 122), (434, 102), (402, 102), (383, 122), (383, 180)],
    # west: round the ring and over the bridge to the pagoda
    [(205, 303), (206, 292), (219, 284), (219, 262), (212, 246), (166, 238), (153, 228), (150, 216), (186, 205), (190, 198), (196, 184), (236, 184), (236, 203), (212, 210), (212, 228), (240, 232), (240, 262), (232, 286), (232, 303)],
    [(200, 182), (200, 198), (188, 194), (172, 184), (150, 180), (132, 184), (118, 195), (95, 197), (95, 183), (112, 183), (130, 174), (155, 168), (180, 174)],
    [(98, 186), (118, 190), (124, 172), (166, 167), (174, 162), (214, 158), (214, 149), (174, 152), (166, 146), (142, 146), (142, 157), (112, 157), (112, 170)],
    # east: up to the arena
    [(578, 314), (604, 296), (602, 262), (602, 236), (616, 232), (610, 212), (602, 204), (612, 198), (631, 198), (636, 164), (590, 160), (590, 150), (635, 152), (637, 140), (660, 140), (661, 152), (690, 150), (690, 160), (658, 164), (658, 198), (656, 204), (640, 208), (626, 214), (632, 232), (630, 254), (618, 262), (616, 296), (630, 308)],
    # east: up to the memory tree
    [(690, 342), (716, 330), (730, 308), (684, 300), (684, 290), (700, 300), (770, 300), (786, 290), (790, 300), (772, 311), (751, 309), (750, 322), (726, 345)],
]
for cx, top, foot, _, _ in GATES: WALK.append([(cx - 17, top + 14), (cx + 17, top + 14), (cx + 17, foot + 13), (cx - 17, foot + 13)])
WALK += [   # the stairs in front of the lower gates
    [(255, 283), (290, 283), (296, 292), (262, 314), (230, 296)], [(546, 283), (582, 283), (606, 294), (576, 316), (542, 292)],
    [(322, 318), (358, 318), (352, 330), (340, 354), (298, 354), (304, 332)], [(486, 318), (521, 318), (540, 332), (546, 354), (504, 354), (492, 330)],
    [(398, 333), (443, 333), (447, 356), (392, 356)]]
NOWALK = [[(255, 337), (292, 337), (292, 349), (255, 349)], [(546, 337), (580, 337), (580, 349), (546, 349)],           # tree lawns
          [(160, 320), (234, 320), (234, 382), (160, 382)], [(204, 296), (211, 296), (211, 302), (204, 302)],           # notice board, lamp
          [(106, 191), (116, 191), (116, 198), (106, 198)], [(617, 148), (630, 148), (630, 158), (617, 158)], [(667, 148), (681, 148), (681, 158), (667, 158)],
          [(480, 390), (490, 390), (490, 400), (480, 400)]]
for cx, top, foot, _, _ in GATES: NOWALK += [[(cx + a, foot - 9), (cx + b, foot - 9), (cx + b, foot + 1), (cx + a, foot + 1)] for a, b in ((-31, -18), (18, 31))]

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
for i, (cx, top, foot, _, _) in enumerate(GATES):
    f = foot + (3 if i in (0, 1, 3, 4) else 0)
    STAND[f'gate{i + 1}'] = (foot, [(cx - 34, f), (cx - 33, foot - 10), (cx - 28, foot - 12), (cx - 30, top + 36), (cx - 33, top + 20), (cx - 24, top + 9), (cx - 12, top + 3), (cx, top),
                                    (cx + 12, top + 3), (cx + 24, top + 9), (cx + 33, top + 20), (cx + 30, top + 36), (cx + 28, foot - 12), (cx + 33, foot - 10), (cx + 34, f)])

# the painted people: box, feet. They become sprites that can talk.
PEOPLE = {'rift_ranger': ((282, 325, 303, 368), (292, 366)), 'rift_cat': ((305, 366, 331, 389), (319, 387)), 'rift_weaver': ((359, 353, 379, 391), (370, 389)),
          'rift_keeper': ((392, 351, 415, 391), (403, 389)), 'rift_monk': ((495, 346, 516, 387), (506, 385)), 'rift_explorer': ((583, 339, 610, 383), (601, 381))}

# last scraps of background round a person, in the small sprite's own pixels
TRIM = {'rift_ranger': [(0, 0, 2, 4), (2, 0, 4, 4), (0, 5, 3, 10)], 'rift_keeper': [(0, 2, 4, 9), (10, 0, 17, 7)], 'rift_explorer': [(17, 22, 22, 32)]}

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

# ---------- people: lift them out, then mend the paving with a matching piece from close by ----------
def is_paving(c):   # the plaza's mauve stones
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return (r > 50) & (g < r * 0.86) & (b > g) & (b > r * 0.78) & (b < r * 1.6)

taken = np.zeros((H, W), bool)
for (x0, y0, x1, y1), _ in PEOPLE.values(): taken[y0 - 2:y1 + 3, x0 - 3:x1 + 4] = True
clean = poly(WALK[1]) & ~taken
for p in NOWALK + [box(474, 366, 497, 402), box(560, 370, 640, 400)]: clean &= ~grow(poly(p), 2)
big = np.asarray(full).astype(np.int16)
for name, ((x0, y0, x1, y1), foot) in PEOPLE.items():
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
    for x0_, y0_, x1_, y1_ in TRIM.get(name, []): spr[y0_:y1_, x0_:x1_, 3] = 0
    parts[name] = (spr, *foot)
    # mend
    hole = np.zeros((H, W), bool)
    hole[y0:y1, x0:x1] = (~out)[:(y1 - y0) * 2, :(x1 - x0) * 2].reshape(y1 - y0, 2, x1 - x0, 2).any((1, 3))
    hole = grow(hole, 2); fx, fy = foot
    hole[fy - 5:fy + 3, fx - 13:fx + 14] = True   # and the shadow
    if name == 'rift_cat': hole[378:391, 326:338] = True
    if name == 'rift_ranger': hole[:350, :283] = False; hole[:, :280] = False
    if name == 'rift_explorer': hole[:, 608:] = False; hole[378:, 604:] = False
    top, bot = np.nonzero(hole.any(1))[0][[0, -1]]; todo = hole.copy()
    for y in range(top, bot + 1, 12):   # a strip at a time: each takes the paving that fits best round its edge
        strip = todo.copy(); strip[:y] = False; strip[y + 12:] = False
        ring = grow(strip, 3) & ~todo; hy, hx = np.nonzero(strip); ry, rx = np.nonzero(ring); best = None
        for dy in range(-45, 46):
            for dx in range(-250, 251):
                ny, nx = hy + dy, hx + dx
                if ny[0] < 0 or ny[-1] >= H or nx[0] < 0 or nx[-1] >= W or not (clean[ny[0], nx[0]] and clean[ny[-1], nx[-1]]) or not clean[ny, nx].all(): continue
                e = np.abs(img[ry, rx] - img[np.clip(ry + dy, 0, H - 1), np.clip(rx + dx, 0, W - 1)]).mean()
                if best is None or e < best[0]: best = (e, dy, dx)
        img[hy, hx] = img[hy + best[1], hx + best[2]]; todo &= ~strip
    print(name, parts[name][0].shape)

# the small mark in the corner goes under a soft piece of the cloud above it
soft = Image.new('L', (W, H)); ImageDraw.Draw(soft).ellipse((784, 434, 830, 468), fill=255)
soft = np.asarray(soft.filter(ImageFilter.GaussianBlur(3)))[..., None] / 255
img = (img * (1 - soft) + np.roll(img, (34, 6), (0, 1)) * soft).astype(np.int16)

# ---------- blank signs, the game writes on them ----------
for _, _, _, (x0, y0, x1, y1), _ in GATES:
    y0 += 2; y1 -= 1
    a = img[y0:y1, x0:x1].astype(float); lum = a.mean(2)
    frame = a[..., 0] > a[..., 2] + 14; letters = (a.min(2) > 60) & ~frame; known = ~grow(letters | (lum > 62), 1) & ~frame; k = known.astype(float)
    num, den = a * k[..., None], k.copy()
    for _ in range(60):   # spread the known navy into the letters
        for arr in (num, den):
            arr[1:-1] = (arr[:-2] + arr[1:-1] * 2 + arr[2:]) / 4; arr[:, 1:-1] = (arr[:, :-2] + arr[:, 1:-1] * 2 + arr[:, 2:]) / 4
        den = np.maximum(den, 1e-9)
    fill = num / den[..., None]
    bad = ~known & ~frame; a[bad] = fill[bad]; img[y0:y1, x0:x1] = np.clip(a, 0, 255)

# ---------- the golden rings over the arena float, so lift them off and paint sky behind ----------
r, g, b = img[..., 0], img[..., 1], img[..., 2]
gold = (r > b * 1.05) & (r > 60); area = np.zeros((H, W), bool); area[29:74, 619:681] = True
gold &= area; cut('orrery', gold, img)
hole = grow(gold, 2) & area
for y in range(29, 74): img[y, hole[y]] = np.median(img[y, 560:600], axis=0)

# ---------- moving pictures ----------
FR = 12
cx0, cy0, R = 502, 301, 14
for f in range(FR):
    a = np.zeros((R * 2 + 1, R * 2 + 1, 4), np.uint8); t = f / FR * 2 * np.pi
    for y in range(-R, R + 1):
        for x in range(-R, R + 1):
            if x * x + y * y > R * R + 4: continue
            sx, sy = x * np.cos(t) - y * np.sin(t), x * np.sin(t) + y * np.cos(t)
            a[y + R, x + R] = (*np.asarray(half)[min(315, round(cy0 + sy)), round(cx0 + sx)], 255)
    parts[f'swirl{f}'] = (a, 0, 0)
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

for name, (foot, pts) in STAND.items(): cut(name, poly(pts), img)

# ---------- write it all out ----------
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'island.png'), optimize=True)
walk = np.zeros((H, W), bool)
for p in WALK: walk |= poly(p)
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
