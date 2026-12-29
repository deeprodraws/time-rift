# The Last Sparrows: every bird is set pixel by pixel (letters below), trees and houses by drawing rules. No 3D shapes, no soft shading.
#   python sparrows_sprites.py OUT_DIR      sparrows-birds.png (9 poses, 24x40 each; rows: level, climbing, sinking, diving), sparrows-props.png + .json
import sys, json, numpy as np
from PIL import Image
OUT = sys.argv[1]; hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)); LINE = '1a1030'
PAL = dict(o=LINE, c='a04830', C='e08444', b='70382c', B='94543a', k='3c2440', K='583450', w='ffe8c4', s='b88c84', S='e0bca4', e=LINE, y='4c4458', t='c89060', g='d88850')
BODY = ['...........oooo....', '..........ocCCCo...', '.......oooccCCCCo..', '....ooobBbwwwowwyyo', 'ooookbBbBbwwkwwkoo.', 'okKkkbbBbssSwwwo...', '.ooooosssSSwwwo....', '......oosSSwoo.....', '........oooo.......']
FOLD = {4: 'ooookBcBcBwwkwwkoo.', 5: 'okKkkkbKbKbSwwwo...', 6: '.oookkkkKbswwwo....'}
WINGS = {'up': (3, -7, ['..ooo......', '.okkko.....', '.okkKko....', '.okKkbbo...', '..okkbcbo..', '..okKbcBo..', '...okbtcBo.', '...okbctBo.', '....obcBbo.', '....obBcBb.']),
 'high': (1, -4, ['.oooo........', 'okkkkoo......', 'okKkbbboo....', '.okkKbcBcoo..', '..ookbctcBbo.', '....obbBtcBb.', '.....obbcBcb.']),
 'mid': (0, 0, ['.ooooo.......', 'okkkkkoooo...', 'okKkKbbbcBoo.', '.ookkkbtcBcBb', '...oobbBctcBb', '.....ookbbBo.']),
 'low': (3, 3, ['....bcBtcb', '...obBtcBo', '..okbcBcbo', '.okKkbBbo.', 'okkKkbbo..', 'okkkkoo...', '.oooo.....']),
 'down': (4, 3, ['...bcBtcb', '...bBtcBo', '...obcBco', '..okbtcBo', '..okKbcbo', '..okkbbo.', '..okKkbo.', '..okkko..', '...ooo...'])}
SIT = ['.......oooo...', '......ocCCCo..', '.....occCCCCo.', '.....owwwowwyo', '.....owwkwwko.', '....obBwwwwo..', '...obcBSwwwwo.', '..obBcBSSwwwo.', '..okbKbsSSwwo.', '.okKkbKbsSSo..', '.okkKkbosso...', '.okkkkooooo...', 'okKkoo.k.k....', 'okkoo..k.k....', '.oo...........']
def put(o, rows, x0, y0):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != '.': o[y0 + j, x0 + i] = (*hx(PAL[ch]), 255)
def bird(p):
    o = np.zeros((24, 24, 4), np.uint8)
    if p == 'sit': put(o, SIT, 5, 6); return o
    y = 8 + (p == 'dart2'); b = [FOLD.get(i, r) if p.startswith('dart') else r for i, r in enumerate(BODY)]
    if p in WINGS and p != 'mid': dx, dy, w = WINGS[p]; far = [r.translate(str.maketrans('bcBtCKk', 'kkkkkkk')) for r in w]; put(o, far, 3 + dx + 2, max(0, y + dy + (1 if dy < 0 else -1)))
    put(o, b, 3, y)
    if p in WINGS: dx, dy, w = WINGS[p]; put(o, w, 3 + dx, y + dy)
    return o
names = ['up', 'high', 'mid', 'low', 'down', 'low', 'dart', 'dart2', 'sit']; 
def pitch(a, k):   # climb or dive: whole columns slide up or down, so every pixel stays a clean square (turning a sprite smears it)
    o = np.zeros((40, 24, 4), np.uint8)
    for x in range(24): d = 8 + int(round((x - 12) * k)); lo, hi = max(0, d), min(40, d + 24); o[lo:hi, x] = a[lo - d:hi - d, x]
    return o
Image.fromarray(np.vstack([np.hstack([pitch(bird(n), k) for n in names]) for k in (0, -.4, .45, .95)]), 'RGBA').save(f'{OUT}/sparrows-birds.png')

class Pic:
    def __init__(s, w, h): s.o = np.zeros((h, w, 4), np.uint8); s.w, s.h = w, h
    def R(s, c, x, y, w=1, h=1): x, y = int(x), int(y); s.o[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (*hx(c), 255)
    def line(s):
        on = s.o[..., 3] > 0; e = np.zeros_like(on); e[1:] |= on[:-1]; e[:-1] |= on[1:]; e[:, 1:] |= on[:, :-1]; e[:, :-1] |= on[:, 1:]; s.o[e & ~on] = (*hx(LINE), 255); return s.o
def tree():   # a wind-bent pine: flat plates of needles, dark below, a bright rim on the sun side
    p = Pic(58, 74); R = p.R; x = 27
    for y in range(72, 17, -1):
        x += {60: -1, 55: -1, 50: 1, 46: 1, 42: 1, 38: 1, 33: -1, 28: -1, 23: -1}.get(y, 0); w = 5 if y > 64 else 4 if y > 40 else 3; R('4c2444', x, y, w); R('80405a' if w < 5 else '80405a', x + 1, y, w - 1); R('d8785c' if y % 5 else '80405a', x + w - 1, y)
        if y % 6 == 0: R('341838', x, y, 2)
    R('4c2444', 23, 71, 11, 2); R('d8785c', 32, 71, 2)
    for (x0, y0), (x1, y1) in (((26, 47), (12, 40)), ((29, 38), (45, 31)), ((27, 53), (43, 47))):
        for k in range(17): u = k / 16; R('4c2444', x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 2, 2)
    for cx, cy, w, h in ((43, 47, 11, 6), (12, 39, 11, 7), (44, 30, 12, 7), (15, 24, 12, 7), (29, 15, 14, 9)):
        for d in range(-w, w + 1):
            u = d / w; b = (d * 5 + cx) % 7; t = int(h * (1 - u * u) ** .5) + (1 if b in (0, 1, 2) else 0); low = 2 if b % 3 == 0 else 1
            if t < 1: continue
            R('1c2848', cx + d, cy - t, 1, t + low); R('2c4c50', cx + d, cy - t, 1, max(1, t - 1))
            if u > -.5 and t > 3: R('5c7848', cx + d, cy - t, 1, 2 if b % 2 else 3)
            if u > -.1: R('e0b050' if u > .25 else '98983c', cx + d, cy - t)
            if (d * 3 + cy) % 8 == 0 and t > 4: R('1c2848', cx + d, cy - t + 3, 2)
    return p.line()
def house(w, seed):   # a farmhouse: gray tiles in rows, a lattice window with a lamp behind it, red paper on the door
    p = Pic(w, 40); R = p.R; L, Q = 6, w - 7
    R('7c4c6c', L, 20, Q - L, 17); R('a8687c', L + 12, 20, Q - L - 12, 17); R('ecA070'.lower(), Q - 3, 20, 3, 17); R('4c2c54', L, 20, Q - L, 2); R('5c3454', L, 34, Q - L, 3)
    for x in range(L + 2, Q - 4, 7): R('8c5470', x, 27 + x % 3 * 2, 3); R('c8848c', x + 9 if x + 12 < Q - 3 else x, 24 + x % 4, 2)
    d = L + int((Q - L) * .4); R(LINE, d - 1, 24, 9, 13); R('5c2c40', d, 25, 7, 12); R('84404c', d + 4, 25, 3, 12); R('c83c40', d + 1, 27, 2, 5); R('c83c40', d + 4, 27, 2, 5); R('f08c58', d + 4, 27, 1, 5)
    for x in [q for q in (d - 11, d + 12) if q + 10 < Q - 2]: R(LINE, x - 1, 24, 10, 8); R('ffd070', x, 25, 8, 6); R('fff0b0', x + 2, 26, 3, 3); [R('6c3040', x + k, 25, 1, 6) for k in (2, 5)]; R('6c3040', x, 28, 8)
    for y in range(6, 22):
        k = (y - 6) / 15; a, b = 7 - k * 5, w - 8 + k * 5
        for x in range(int(a), int(b) + 1): t = (x - (0 if y % 5 else 1)) % 4; c = ('2c2450', '443868', '443868', '6c5884')[t]; c = '1c1840' if y % 5 == 0 else ('a07c98' if t == 3 and x > w * .6 else c); R(c, x, y)
    R('2c2450', 5, 4, w - 11, 3); R('8c7498', 5, 4, w - 11); R('f0a878', w // 2, 4, w - 6 - w // 2); R('6c5884', 3, 3, 3, 3); R('f0a878', w - 7, 3, 3, 2); R('6c5884', 0 + 1, 19, 3, 2); R('f0a878', w - 4, 19, 3, 2); return p.line()
def furnace():   # a backyard steel furnace of brick, wider at the foot
    p = Pic(30, 44); R = p.R
    for y in range(9, 42):
        half = 5 + (y - 9) // 7; row = y // 3; a, b = 15 - half, 15 + half
        for x in range(a, b): u = (x - a) / (b - a); c = '4c2448' if u < .35 else '84404c' if u < .75 else 'd87858'; c = '341838' if y % 3 == 0 or (x + row % 2 * 3) % 6 == 0 else c; R(c, x, y)
        if y % 3: R('ffb070', b - 1, y)
    R('6c3450', 8, 7, 14, 3); R('b86058', 13, 7, 8, 3); R('ffb070', 14, 7, 8); R(LINE, 10, 30, 10, 12); R('c84830', 11, 32, 8, 10); R('ff9840', 12, 34, 6, 8); R('fff0a0', 13, 37, 4, 5); return p.line()
P = {'tree': tree(), 'house0': house(58, 1), 'house1': house(48, 2), 'furnace': furnace()}; W = sum(p.shape[1] for p in P.values()); o = np.zeros((74, W, 4), np.uint8); J = {}; x = 0
for k, p in P.items(): h, w = p.shape[:2]; o[:h, x:x + w] = p; J[k] = [x, 0, w, h]; x += w
Image.fromarray(o, 'RGBA').save(f'{OUT}/sparrows-props.png'); json.dump(J, open(f'{OUT}/sparrows-props.json', 'w'))
