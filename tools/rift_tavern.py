"""The Lost Hour tavern, drawn pixel by pixel for build_rift_island.py.

You walk down the front stairs and straight in, so the door is on the far side and what
you see is the back: the roof, with a gap in the ridge where the porch is, and lit windows.
back() is the house, 116 wide. The gap is at x 43 to 72, and is see-through, so whoever
walks in goes down behind the roof. arch() is the sign over the foot of the stairs, 97 wide.
The name on it is written by the game, so it stays sharp. Both stand on their bottom row.
"""
import numpy as np
from PIL import Image, ImageDraw

O = '#1b1226'


def start(w, h):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    return im, d, lambda x0, y0, x1, y1, c: d.rectangle((x0, y0, x1, y1), fill=c)


def back():
    im, d, R = start(116, 72); foot = 71
    dot = lambda x, y, c: im.putpixel((x, y), tuple(bytes.fromhex(c[1:])) + (255,))
    # chimney
    R(84, 2, 96, 30, O); R(85, 7, 95, 30, '#8a7488'); R(85, 7, 87, 30, '#a892a4'); R(93, 7, 95, 30, '#5f4d66')
    for y in range(11, 30, 5): R(85, y, 95, y, '#5f4d66')
    R(82, 2, 98, 7, O); R(83, 3, 97, 6, '#b7a3b8'); R(83, 6, 97, 6, '#7a6680')
    # the back wall: plaster, beams, three lit windows with flowers, a stone foot
    R(9, 44, 106, foot, O); R(10, 44, 105, foot, '#d8a670'); R(10, 44, 105, 51, '#a8744c'); R(10, 52, 105, 53, '#c08c5c')
    R(10, 67, 105, foot, '#6f5c74')
    for x in range(10, 105, 11): R(x, 67, min(105, x + 9), foot, ('#8d7896', '#806c8a', '#9a86a0')[x % 3]); R(x, 67, min(105, x + 9), 67, '#b09cb2')
    for x in (10, 37, 75, 102): R(x, 46, x + 3, 66, '#5a3222'); R(x, 46, x, 66, '#8a5433')
    for x in (17, 49, 82):
        R(x, 51, x + 17, 64, O); R(x + 1, 52, x + 16, 63, '#8a5433'); R(x + 2, 53, x + 15, 62, '#f7b24c'); R(x + 4, 54, x + 13, 62, '#ffd67a'); R(x + 6, 56, x + 11, 61, '#fff0b4')
        for k in range(5):                                        # curtains, drawn to the sides
            w = (4, 4, 3, 2, 2)[k]; R(x + 2, 53 + k, x + 1 + w, 53 + k, '#b8404a'); R(x + 16 - w, 53 + k, x + 15, 53 + k, '#b8404a')
        R(x + 8, 53, x + 9, 62, '#6b3d26'); R(x + 2, 57, x + 15, 57, '#6b3d26')
        R(x - 1, 64, x + 18, 68, O); R(x, 65, x + 17, 67, '#7a4a2c'); R(x, 65, x + 17, 65, '#a86c40')
        for i, fx in enumerate(range(x, x + 16, 3)):
            R(fx, 63 - i % 2, fx + 2, 65, '#3f6b3c' if i % 2 else '#568a46'); R(fx, 61 + i % 2, fx + 1, 62 + i % 2, ('#ff8ab8', '#ffd75e', '#f25f6c', '#ffe8f0')[i % 4])
    # the roof: rows of round shingles, warmer near the porch where the light comes out
    d.polygon([(18, 12), (97, 12), (114, 48), (1, 48)], fill=O)
    tones = ('#a8483c', '#983e38', '#b85442', '#8c3834'); lit = ('#d8703c', '#c86438', '#e68446', '#bc5a36')
    for y in range(13, 46):
        row, k = divmod(y - 13, 6); a = int(round(19 - (y - 13) * 16 / 33))
        for x in range(a, 116 - a):
            u = (x + (row % 2) * 4) % 8; n = (x + (row % 2) * 4) // 8
            near = max(abs(x - 57.5) - 15, 0) + max(y - 24, 0) < 9 - (n + row) % 2 * 3
            c = (lit if near else tones)[(n * 7 + row * 5 + n * row) % 4]
            if k == 0 or (k == 1 and u in (0, 1, 7)): c = '#7c3430' if near else '#5e2430'
            elif k == 5 and u in (2, 3, 4): c = '#ffb45c' if near else '#d8745a'
            elif u == 0: c = '#6e2c32'
            dot(x, y, c)
    R(16, 10, 99, 14, O); R(17, 11, 98, 13, '#d8745a'); R(17, 13, 98, 13, '#8c3834')          # ridge
    R(0, 45, 115, 50, O); R(1, 46, 114, 49, '#7a4a2c'); R(1, 46, 114, 46, '#b87a48')          # eaves board
    # the porch: a gap in the ridge with a gold lit frame, and a post with a lantern each side
    R(40, 8, 75, 27, O); R(41, 9, 74, 26, '#7a4a2c'); R(41, 25, 74, 26, '#e8b84a'); R(41, 25, 74, 25, '#fff0b4')
    for x, q in ((42, 41), (73, 74)): R(x, 9, x, 26, '#ffc85a'); R(q, 9, q, 26, '#b87a48')
    im.paste((0, 0, 0, 0), (43, 0, 73, 25))
    for x in (37, 74):
        R(x, 0, x + 4, 12, O); R(x + 1, 3, x + 3, 9, '#ffc85a'); R(x + 2, 4, x + 2, 8, '#fff3c4'); R(x + 1, 1, x + 3, 2, '#a8744c'); R(x + 1, 10, x + 3, 12, '#8a5433')
    # ivy up the left corner
    for i, (x, y) in enumerate(((8, 66), (10, 61), (7, 57), (10, 53), (8, 49), (12, 46), (9, 43), (14, 42))):
        R(x - 1, y - 1, x + 4, y + 4, '#2f5a38'); R(x, y, x + 2, y + 2, '#568a46'); dot(x + 1, y, '#7cb25c')
        if i % 3 == 1: R(x + 3, y + 1, x + 3, y + 2, '#ff8ab8')
    return np.asarray(im).copy()


def arch():
    im, d, R0 = start(97, 68); R = lambda x0, y0, x1, y1, c: R0(x0, y0 + 8, x1, y1 + 8, c)
    for x in (4, 87):                                            # posts, standing on the stair posts
        R(x, 16, x + 5, 46, O); R(x + 1, 16, x + 4, 45, '#7a4a2c'); R(x + 1, 16, x + 1, 45, '#b87a48')
        for y in (28, 40): R(x, y, x + 5, y + 1, '#e8b84a')
    R(0, 13, 96, 31, O); R(1, 14, 95, 30, '#8a5433'); R(1, 14, 95, 14, '#c98a50')               # the board
    R(3, 15, 93, 29, '#e8b84a'); R(4, 16, 92, 28, '#43241c'); R(4, 16, 92, 16, '#5e3526')
    for x in (4, 92):
        for y in (16, 28): R(x, y, x, y, '#fff3b8')
    d.ellipse((37, 0, 59, 22), fill=O); d.ellipse((38, 1, 58, 21), fill='#e8b84a'); d.ellipse((40, 3, 56, 19), fill='#43241c')   # a mug on a round shield
    for x0, y0, x1, y1, c in ((44, 8, 51, 16, '#e0973a'), (44, 8, 45, 16, '#f7c060'), (43, 6, 52, 8, '#fff6dc'), (45, 5, 49, 5, '#fff6dc'),
                              (52, 10, 54, 10, '#e0973a'), (54, 10, 54, 14, '#e0973a'), (52, 14, 54, 14, '#e0973a')): R0(x0, y0, x1, y1, c)
    for x in (13, 83):                                           # lanterns under the board
        R(x, 31, x, 33, O); R(x - 3, 33, x + 3, 43, O); R(x - 2, 35, x + 2, 41, '#ffc85a'); R(x - 1, 36, x + 1, 40, '#fff3c4'); R(x - 2, 34, x + 2, 34, '#a8744c'); R(x - 2, 42, x + 2, 42, '#a8744c')
    return np.asarray(im).copy()


if __name__ == '__main__':
    v = Image.new('RGBA', (220, 72), '#75628c')
    for a, x in ((back(), 0), (arch(), 120)): p = Image.fromarray(a); v.paste(p, (x, 0), p)
    v.resize((1760, 576), 0).save(__import__('sys').argv[1])
