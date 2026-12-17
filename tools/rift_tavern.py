"""The Lost Hour tavern, drawn pixel by pixel for build_rift_island.py.

You walk down the front stairs and straight in, so the door is on the far side and you see
the house from behind. Over the door is a porch with a pitched roof, taller than the house's
ridge. Its arch is open (see-through), so you see whoever walks in, standing in the light.
back() is the house with the porch, 116 wide. sign() is the board on an iron bracket at the
top of the stairs; the name on it is written by the game, so it stays sharp. barrel(),
board(), pot() and lantern() are small things around it. All stand on their bottom row.
"""
import numpy as np
from PIL import Image, ImageDraw

O = '#1b1226'


def start(w, h):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    return im, d, lambda x0, y0, x1, y1, c: d.rectangle((x0, y0, x1, y1), fill=c)


def back():
    im, d, R0 = start(116, 104); foot = 71; DY = 32
    R = lambda x0, y0, x1, y1, c: R0(x0, y0 + DY, x1, y1 + DY, c)
    dot = lambda x, y, c: im.putpixel((x, y + DY), tuple(bytes.fromhex(c[1:])) + (255,))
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
    d.polygon([(18, 44), (97, 44), (114, 80), (1, 80)], fill=O)
    tones = ('#a8483c', '#983e38', '#b85442', '#8c3834'); lit = ('#d8703c', '#c86438', '#e68446', '#bc5a36')
    for y in range(13, 46):
        row, k = divmod(y - 13, 6); a = int(round(19 - (y - 13) * 16 / 33))
        for x in range(a, 116 - a):
            u = (x + (row % 2) * 4) % 8; n = (x + (row % 2) * 4) // 8
            near = max(abs(x - 57.5) - 20, 0) + max(y - 21, 0) < 7 - (n + row) % 2 * 3
            c = (lit if near else tones)[(n * 7 + row * 5 + n * row) % 4]
            if k == 0 or (k == 1 and u in (0, 1, 7)): c = '#7c3430' if near else '#5e2430'
            elif k == 5 and u in (2, 3, 4): c = '#ffb45c' if near else '#d8745a'
            elif u == 0: c = '#6e2c32'
            dot(x, y, c)
    R(16, 10, 99, 14, O); R(17, 11, 98, 13, '#d8745a'); R(17, 13, 98, 13, '#8c3834')          # ridge
    R(0, 45, 115, 50, O); R(1, 46, 114, 49, '#7a4a2c'); R(1, 46, 114, 46, '#b87a48')          # eaves board
    # the porch: walls of plaster and oak, a pitched roof with its gable to you, an arch right through it
    R0(33, 22, 82, 53, O); R0(34, 22, 81, 52, '#c8955f'); R0(34, 22, 81, 28, '#94623e')
    for x in (34, 78): R0(x, 22, x + 3, 52, '#4a2a1c'); R0(x, 22, x, 52, '#7a4a2c')
    R0(34, 48, 81, 52, '#6f5c74'); R0(34, 48, 81, 48, '#b09cb2')
    d.polygon([(57, 3), (58, 3), (86, 27), (29, 27)], fill=O); d.polygon([(57, 9), (58, 9), (78, 26), (37, 26)], fill='#d8a670'); d.polygon([(57, 9), (58, 9), (66, 16), (49, 16)], fill='#a8744c')
    for t in range(31):                                          # its two roof slopes, shingled edge and oak board
        for x, side in ((57 - t, 0), (58 + t, 1)):
            for q in range(7):
                c = ('#1b1226', '#e88a64', '#b85442' if side == 0 else '#983e38', '#5e2430' if t % 5 == 0 else '#a8483c' if side == 0 else '#8c3834', '#7a4a2c', '#5a3222', '#1b1226')[q]
                im.putpixel((x, int(t * 0.84) + q), tuple(bytes.fromhex(c[1:])) + (255,))
    R0(55, 0, 60, 4, O); R0(56, 1, 59, 3, '#e8b84a'); R0(56, 1, 57, 1, '#fff3b8')
    R0(39, 34, 76, 53, O); d.ellipse((39, 17, 76, 51), fill=O)                                    # the oak frame
    R0(40, 34, 75, 52, '#5a3222'); d.ellipse((40, 18, 75, 50), fill='#5a3222')
    R0(40, 34, 40, 52, '#8a5433'); d.arc((40, 18, 75, 50), 180, 300, fill='#a86c40')
    R0(42, 34, 73, 53, O); d.ellipse((42, 20, 73, 48), fill=O)
    for x in (39, 73): R0(x, 49, x + 3, 53, '#8d7896'); R0(x, 49, x + 3, 49, '#c9b8d6')
    hole = Image.new('1', im.size); h = ImageDraw.Draw(hole); h.ellipse((43, 21, 72, 47), fill=1); h.rectangle((43, 34, 72, 53), fill=1)
    im.paste((0, 0, 0, 0), (0, 0), hole)
    for x, hinge in ((43, 43), (69, 71)):                        # the two leaves of the door, folded back
        for y in range(26, 54):
            for q in range(4):
                if hole.getpixel((x + q, y)): im.putpixel((x + q, y), tuple(bytes.fromhex(('#7a3f28', '#93502f', '#7a3f28', '#5a2c20')[q][1:])) + (255,))
        for y in (33, 46): R0(x, y, x + 3, y, '#e8b84a')
    R0(55, 16, 60, 21, O); R0(56, 17, 59, 20, '#c9b8d6'); R0(58, 18, 59, 20, '#8d7896')            # keystone
    for x in (36, 79):                                           # a small lamp on each side
        R0(x - 2, 32, x + 2, 41, O); R0(x - 1, 34, x + 1, 39, '#ffc85a'); R0(x, 35, x, 38, '#fff3c4')
    # ivy up the left corner
    for i, (x, y) in enumerate(((8, 66), (10, 61), (7, 57), (10, 53), (8, 49), (12, 46), (9, 43), (14, 42))):
        R(x - 1, y - 1, x + 4, y + 4, '#2f5a38'); R(x, y, x + 2, y + 2, '#568a46'); dot(x + 1, y, '#7cb25c')
        if i % 3 == 1: R(x + 3, y + 1, x + 3, y + 2, '#ff8ab8')
    return np.asarray(im).copy()


def sign():
    im, d, R = start(74, 66); iron, shine = '#3a3348', '#75698e'
    R(1, 4, 6, 65, O); R(2, 5, 5, 65, iron); R(2, 5, 2, 65, shine); R(0, 61, 7, 65, O); R(1, 62, 6, 65, iron); R(1, 62, 6, 62, shine)
    R(1, 0, 6, 5, O); R(2, 1, 5, 4, '#e8b84a'); R(2, 1, 3, 1, '#fff3b8')
    R(6, 7, 72, 10, O); R(6, 8, 71, 9, iron); R(6, 8, 71, 8, shine)                              # the arm, with a curl under it
    R(70, 5, 73, 12, O); R(71, 6, 72, 11, shine)
    d.arc((-6, 8, 14, 24), 0, 90, fill=O, width=3); d.arc((-5, 9, 13, 23), 0, 90, fill=shine)
    for x in (18, 64): R(x, 11, x + 1, 15, '#a79cba')
    R(9, 16, 73, 45, O); R(10, 17, 72, 44, '#e8b84a'); R(11, 18, 71, 43, '#6a3f28'); R(10, 44, 72, 44, '#a87630')
    for y, x0, n in ((20, 14, 20), (23, 40, 26), (27, 12, 12), (30, 30, 30), (34, 13, 16), (37, 46, 22), (41, 20, 28)): R(x0, y, x0 + n, y, '#59331f')   # grain
    R(11, 18, 71, 18, '#8a5433'); R(11, 26, 71, 26, '#4a2a1c'); R(11, 35, 71, 35, '#4a2a1c')
    for x in (12, 70):
        for y in (19, 42): R(x, y, x, y, '#fff3b8')
    R(14, 25, 24, 38, O); R(24, 28, 28, 36, O); R(24, 30, 26, 34, '#6a3f28'); R(25, 29, 27, 29, '#e0973a'); R(27, 29, 27, 35, '#e0973a'); R(25, 35, 27, 35, '#e0973a')   # a mug
    R(15, 27, 23, 37, '#e0973a'); R(15, 27, 16, 37, '#f7c060'); R(20, 30, 20, 36, '#b5702a'); R(13, 23, 25, 28, O); R(14, 24, 24, 27, '#fff6dc'); R(16, 22, 21, 24, '#fff6dc'); R(15, 27, 24, 27, '#d8c8b0')
    return np.asarray(im).copy()


def barrel():
    im, d, R = start(14, 22)
    R(1, 7, 12, 21, O); R(0, 9, 13, 19, O); R(2, 8, 11, 20, '#9a5c34'); R(1, 10, 12, 18, '#9a5c34'); R(2, 8, 4, 20, '#c07c48'); R(9, 8, 11, 20, '#6b3d26'); R(2, 8, 11, 8, '#dca068')
    for y in (11, 17): R(1, y, 12, y, '#5f5570'); R(2, y, 4, y, '#b7a3b8')
    R(4, 0, 9, 7, O); R(5, 2, 8, 6, '#e0973a'); R(5, 2, 5, 6, '#f7c060'); R(5, 1, 8, 2, '#fff6dc')      # somebody's mug
    return np.asarray(im).copy()


def board():
    im, d, R = start(17, 23)
    d.polygon([(3, 0), (13, 0), (16, 22), (0, 22)], fill=O); d.polygon([(4, 1), (12, 1), (15, 21), (1, 21)], fill='#a86c40')
    d.polygon([(5, 3), (11, 3), (13, 17), (3, 17)], fill='#2c3a3c'); R(6, 5, 10, 5, '#f4ecd8'); R(5, 8, 9, 8, '#ffd75e'); R(5, 11, 11, 11, '#f4ecd8'); R(5, 14, 8, 14, '#ff8ab8'); R(10, 14, 11, 14, '#7df0c0')
    R(5, 20, 11, 22, (0, 0, 0, 0))
    return np.asarray(im).copy()


def pot():
    im, d, R = start(15, 22)
    d.ellipse((0, 0, 14, 15), fill=O); d.ellipse((1, 1, 13, 14), fill='#2f5a38'); d.ellipse((2, 1, 10, 9), fill='#568a46'); R(4, 3, 6, 4, '#7cb25c')
    for x, y, c in ((3, 8, '#ff8ab8'), (9, 4, '#ffe8f0'), (11, 9, '#ffd75e'), (6, 11, '#ff8ab8'), (7, 7, '#f25f6c')): R(x, y, x + 1, y + 1, c)
    R(2, 13, 12, 17, O); R(3, 14, 11, 16, '#c8744c'); R(3, 14, 11, 14, '#e89a6a'); R(3, 17, 11, 21, O); R(4, 17, 10, 20, '#a85a3c'); R(4, 17, 5, 20, '#c8744c')
    return np.asarray(im).copy()


def lantern():
    im, d, R = start(7, 12)
    R(3, 0, 3, 3, O); R(1, 2, 5, 3, O); R(0, 4, 6, 10, O); R(1, 5, 5, 9, '#ffc85a'); R(2, 6, 4, 9, '#fff3c4'); R(2, 11, 4, 11, O); R(2, 3, 4, 3, '#a8744c')
    return np.asarray(im).copy()


if __name__ == '__main__':
    v = Image.new('RGBA', (250, 106), '#75628c')
    for a, x in ((back(), 0), (sign(), 120), (barrel(), 198), (board(), 214), (pot(), 233), (lantern(), 200)): p = Image.fromarray(a); v.paste(p, (x, 0 if a.shape[0] < 13 else 105 - a.shape[0]), p)
    v.resize((1750, 742), 0).save(__import__('sys').argv[1])
