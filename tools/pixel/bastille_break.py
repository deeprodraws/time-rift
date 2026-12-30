# One still: the great doors break. Same brushes, colours, people and side view as the game itself (tools/pixel/bastille_still.py). python tools/pixel/bastille_break.py OUT.png [SCALE]
import os, sys; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bastille_still.py'), encoding='utf8').read()
cut = lambda a, b: src[src.index(a):src.index(b)]
exec(cut('import math', '# ---------- sky')); SX, SY, SR = 92, 128, 42
exec(cut('# ---------- sky', '# ---------- the old city').replace("(286, 26, 130, 4, 'A', 5), ", '').replace("(400, 44, 110, 3, 'A', 9)", '')); exec(cut('# ---------- the old city', 'houses(-6'))
houses(-6, 250, GY, (32, 48), ('6e4246', '7c4a48', 'c8784a'), 4, False); houses(-14, 40, GY, (56, 74), ('2c2230', '3a2a36', '8a4e40'), 9, True)
exec(cut('# ---------- the fortress', 'FX = 244')); exec(cut('def guard', 'for x, f in ((FX')); exec(cut('# ---------- the square', "R('1a141e', FX - 6")); exec(cut('# ---------- people', '# the back row'))
# ---------- the gatehouse cut open from the side: heavy stone above, the passage below, the yard beyond
CEIL, PX0, PX1 = 118, 232, 352
R(INK, PX1, 0, W - PX1, GY + 2); stones(PX1, 0, W - PX1, GY, lambda u: 1 if u < .5 else 0, 21)      # the yard's far wall, in shade
for x in (384, 440): R(INK, x - 1, 60, 20, 34); R('100c16', x, 61, 18, 33); [R(ST[3], x + i, 60 - (3 if 4 < i < 14 else 0), 1, 2) for i in range(18)]; R('d8924a', x + 2, 66, 14, 26); [R(INK, x + 2, y, 14) for y in (74, 83)]; R(INK, x + 8, 66, 2, 26)
R(INK, PX0, CEIL, PX1 - PX0, GY - CEIL + 1); stones(PX0, CEIL, PX1 - PX0, GY - CEIL, lambda u: 2 if u < .3 else 1, 22)      # the passage's side wall
for y in range(CEIL, GY):                                         # evening light falls in from the left
    for x in range(PX0, PX1): (y - CEIL) > (x - PX0) * .62 + 8 and mix(x, y, 'c87846', .30 if (y - CEIL) > (x - PX0) * .62 + 14 or (x + y) % 2 else .12)
R(INK, PX0 - 2, -2, PX1 - PX0 + 4, CEIL + 4); stones(PX0, 0, PX1 - PX0, CEIL, lambda u: 5 if u < .02 else 3 if u < .5 else 2, 23)
for i in range(0, PX1 - PX0, 13): R(INK, PX0 + i, CEIL - 13, 13, 15); R(ST[4] if i < 60 else ST[3], PX0 + i + 1, CEIL - 12, 11, 12); R(ST[5], PX0 + i + 1, CEIL - 1, 11, 1)
tower(182, 10, 62, 25); R(INK, 183, CEIL + 0, 0, 0)
R('1a141e', 178, GY + 1, W - 178, 4)
for y in range(GY + 5, H):                                        # the light on the floor goes on through the broken doors
    for x in range(200, W):
        k = (x - 330) / 150; a, b = 222 - 6 * max(0, k), 252 + 8 * max(0, k)
        if x < 440 and a < y < b: mix(x, y, 'e08c4c', .26 if x < 400 or (x + y) % 2 else .1)
        elif x > PX1: mix(x, y, '17131f', .35)
# ---------- the doors, seen from the side: top still hangs, the middle is gone
DX = 326
def plank(x, y, L, a, w=7, c='7a4e32', lit='c07c48'):
    ca, sa = math.cos(a), math.sin(a)
    for pas, col in ((1, INK), (0, c)):
        for i in range(-pas * 2, int(L * 2) + pas * 2):
            for j in range(-pas * 2, w * 2 + pas * 2): u, v = i / 2, j / 2; n = (3 if (int(v) * 3) % 5 < 2 else 0) if u > L - 4 else 0; u <= L - n + pas and dot(x + ca * u - sa * v, y + sa * u + ca * v, col if pas else lit if v < 1.2 else '56362a' if v > w - 2 else c)
    for u in (L * .3, L * .7): dot(x + ca * u - sa * w / 2, y + sa * u + ca * w / 2, '241c22')
def slab(y0, y1, lean):
    for y in range(y0, y1): x = DX + (y - y0) * lean; R(INK, x - 1, y, 13, 1); R('5a3c2e', x, y, 11); R('c07c48', x, y, 2); R('7a4e32', x + 2, y, 4); R('3c2a26', x + 9, y, 2)
slab(CEIL + 2, 170, .16); [R(INK, DX + (y - CEIL - 2) * .16 - 3, y - 1, 17, 7) or R('6a5450', DX + (y - CEIL - 2) * .16 - 2, y, 15, 5) or R('a08878', DX + (y - CEIL - 2) * .16 - 2, y, 15) for y in (128, 156)]
for i, (a, h) in enumerate(((0, 9), (3, 15), (6, 6), (9, 12))): x = DX + 8 + a; [R(INK, x - 1, 170 + j, 4) for j in range(h + 1)]; [R(('c07c48', '7a4e32', '5a3c2e', '3c2a26')[i], x, 169 + j, 2 if j < h - 3 else 1) for j in range(h)]
# ---------- everybody. Two rows with the ram between them; you are at the front
def crowd(rows):
    for x, f, hd, arm, legs, it, c in rows:
        shadow(x, f - 1, 16); y = person(x, f, hd, arm, legs, **c)
        if it: (torch if it == 't' else pike)(x + 14, y + 13)
crowd(((-6, 229, 'hat', RAISE, LEGS, 'p', dict(w='7c6c5c', c='54483c')), (24, 227, 'bonnet', RAISE, SKIRT, 't', dict(t='6c4c50', T='84605c')), (54, 230, 'cap', RAISE, LEGS, 'p', dict(w='6c7480', c='4c5460')), (84, 227, 'hair', RAISE, LEGS, 'p', dict(w='8c6c4c', c='644c38')), (114, 229, 'bonnet', RAISE, SKIRT, 't', dict(t='54607c', T='6c7898')), (146, 227, 'cap', RAISE, LEGS, 'p', dict(w='7c5c4c', c='583c34'))))
crowd(((186, 236, 'hair', PUSH, LEGS, 0, dict(w='6c7480', c='4c5460')), (222, 236, 'hat', PUSH, LEGS, 0, dict(w='7c6c5c', c='54483c')), (258, 236, 'cap', PUSH, LEGS, 0, dict(w='8c6c4c', c='644c38'))))
x0, x1, ry = 164, 338, 225                                        # the ram: one tree trunk with an iron head
R(INK, x0 - 1, ry - 1, x1 - x0 + 2, 15); [R(c, x0, ry + j, x1 - x0) for j, c in enumerate(('c07c48', 'a4683e', '8a5636', '7a4a30', '7a4a30', '6a402c', '6a402c', '5a3628', '5a3628', '4a2c24', '4a2c24', '3a2420', '2e1c1c'))]
rr = random.Random(4); [R('4a2c24' if j % 2 else 'b07444', rr.randint(x0, x1 - 30), ry + 2 + j % 10, rr.randint(6, 18)) for j in range(26)]
R(INK, x1 - 21, ry - 4, 26, 21); [R(c, x1 - 20, ry - 3 + j, 24, h) for j, c, h in ((0, 'c8b8b0', 2), (2, '8a7c84', 5), (7, '685c68', 6), (13, '443c4a', 6))]; [R('241c22', x1 - 20 + i, ry - 3, 1, 19) for i in (5, 18)]
for x in (206, 278): R(INK, x - 1, ry - 1, 8, 15); [R('c0a070' if j % 3 else '7c5a36', x, ry + j, 6) for j in range(13)]
# the crash: a hard flash, planks and splinters thrown into the yard
for k in range(15): a = -1.35 + k * .19; L = (30, 17, 24)[k % 3]; [R('fff0c0' if q < L * .45 else 'f6b860' if q < L * .8 else 'd87838', 346 + math.cos(a) * (8 + q), 231 + math.sin(a) * (8 + q) * .9, max(1, 4 - q * 4 / L), max(1, 4 - q * 4 / L)) for q in range(L)]
for x, y, L, a, w in ((372, 172, 34, -.55, 8), (398, 214, 30, .35, 8), (360, 140, 22, -1.1, 7), (418, 158, 26, .9, 7), (430, 206, 18, -.3, 6), (376, 250, 28, .08, 8)): plank(x, y, L, a, w)
rr = random.Random(12)
for n in range(58): a = rr.uniform(-1.4, .45); d = 26 + rr.random() ** .7 * 112; x = 346 + math.cos(a) * d; y = 230 + math.sin(a) * d; q = rr.uniform(3, 8); b = a + rr.uniform(-.7, .7); ln(('f0c078', 'c07c48', '8a5636')[n % 3], x, y, x + math.cos(b) * q, y + math.sin(b) * q, 1 + (n % 5 == 0))
smoke([(334, 250, 7), (350, 253, 9), (368, 256, 7), (318, 254, 5)], ('6a4a44', '94684e', 'b88860', 'e0b078'), 6)
crowd(((168, 256, 'cap', PUSH, LEGS, 0, dict(w='c8b8a0', c='8c7c70')), (204, 256, 'bonnet', PUSH, SKIRT, 0, dict(t='8c5048', T='a86858')), (240, 256, 'hair', PUSH, LEGS, 0, dict(w='9c7850', c='6c5038')), (132, 254, 'hat', RAISE, LEGS, 't', dict(w='a08468', c='6c5848')), (96, 256, 'cap', RAISE, LEGS, 'p', dict(w='8894a8', c='5c6478')), (60, 254, 'hair', RAISE, LEGS, 'p', dict(w='b08c64', c='7c6044')), (22, 257, 'hat', RAISE, LEGS, 't', dict(w='7c6c5c', c='54483c'))))
shadow(276, 255, 22); put(HERO, 272, 226)
im = im.resize((W * int(sys.argv[2]), H * int(sys.argv[2])), 0) if len(sys.argv) > 2 else im; im.save(sys.argv[1])
