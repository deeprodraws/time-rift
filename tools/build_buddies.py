"""Builds assets/people/buddies.png from the PixelLab sheets in art/buddies.
One column per buddy (the order of src/arena/buddies.js), four rows: calm, cheering,
and both again in gold. The gold is made here.   python tools/build_buddies.py"""
import numpy as np
from PIL import Image
S = 64
sets, moles = (Image.open(f'art/buddies/{n}.png').convert('RGBA') for n in ('set', 'moles'))
cut = lambda im, c, r: im.crop((c * S, r * S, c * S + S, r * S + S))
pairs = [(cut(moles, 1, 3), cut(moles, 3, 3))] + [(cut(sets, i % 4, i // 4), cut(sets, i % 4 + 1, i // 4)) for i in range(0, 14, 2)]
# Polished gold: every buddy gets the same bright metal whatever its own colours are.
# The light comes from the body's round shape, and only the drawn details (feathers,
# armour, faces) are kept from the original, never how dark its paint was.
GOLD = [(176, 84, 8), (218, 122, 12), (243, 160, 22), (255, 192, 40), (255, 214, 74), (255, 234, 128), (255, 250, 214)]
LINE, SEAM = (92, 40, 6), (150, 68, 6)

def blur(a, n):
    for _ in range(n):
        p = np.pad(a, 1, mode='edge')
        a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + p[1:-1, 1:-1] * 2) / 6
    return a

def gold(im):
    px = np.asarray(im).astype(float)
    solid = px[..., 3] > 0
    lum = px[..., 0] * .35 + px[..., 1] * .5 + px[..., 2] * .15
    line = solid & (lum <= 26)
    body = solid & ~line
    # how the paint differs from the paint around it, so a dark red reads like a pale tan
    w = blur(body.astype(float), 5)
    detail = np.where(body, lum - blur(np.where(body, lum, 0.), 5) / np.maximum(w, .01), 0)
    detail = np.clip(detail / 70, -.42, .34)
    # a rounded body, lit from the top left
    inside, h = body.copy(), np.zeros((S, S))
    for _ in range(9):
        h += inside
        p = np.pad(inside, 1)
        inside = inside & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    gy, gx = np.gradient(blur(h, 3))
    light = np.clip((gx + gy * 1.2) * .28, -.3, .34)
    v = np.clip(.54 + light + detail, 0, 1)
    out = np.zeros((S, S, 4), np.uint8)
    out[body] = np.c_[np.array(GOLD)[np.rint(v[body] * (len(GOLD) - 1)).astype(int)], np.full(body.sum(), 255)]
    edge = ~np.pad(solid, 1)
    edge = edge[:-2, 1:-1] | edge[2:, 1:-1] | edge[1:-1, :-2] | edge[1:-1, 2:]
    eyes = line & ~edge                             # dark lines inside: warm seams, but eyes stay dark
    out[line] = (*LINE, 255)
    p = np.pad(line, 1)
    crowd = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
    out[eyes & (crowd < 3)] = (*SEAM, 255)
    return Image.fromarray(out)

sheet = Image.new('RGBA', (S * len(pairs), S * 4))
for i, pair in enumerate(pairs):
    for r, im in enumerate(pair):
        sheet.paste(im, (i * S, r * S)); sheet.paste(gold(im), (i * S, (r + 2) * S))
sheet.save('assets/people/buddies.png', optimize=True)
print(sheet.size)
