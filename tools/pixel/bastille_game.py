# The moving pieces of Storm the Bastille: python tools/pixel/bastille_game.py SHEET.png (run in the repository folder)
# Uses the brushes of the still (bastille_still.py is read in, not copied). Writes assets/minigames/bastille.png, bastille-title.png and party/bastille-atlas.js.
import json, math, os, random, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = open(HERE + '/bastille_still.py', encoding='utf8').read(); OUT = {}
def part(a, b): i = SRC.index(a); return SRC[i:SRC.index(b, i + 1)]
def scene(w, h=270, wrap=False):
    n = {}; exec(part('import math', '# ---------- sky').replace('W, H = 480, 270', f'W, H = {w}, {h}').replace("Image.new('RGB'", "Image.new('RGBA'"), n)
    def dot(x, y, c):
        x, y = round(x), round(y)
        if wrap: x %= w
        if 0 <= x < w and 0 <= y < h: n['px'][x, y] = (*n['hx'](c), 255)
    n['dot'] = dot; n['mix'] = lambda x, y, c, a: None
    for a, b in (('def smoke', '# long flat'), ('def streak', 'for q in ('), ('def houses', 'houses(-6'), ('ST = (', "wall(FX + 30"), ('def guard', 'def shot'), ('HERO =', 'def shadow'), ('def heap', 'for i in range(84)')): exec(part(a, b), n)
    return n
# ---------- sky without the sun, the sun, the clouds
n = scene(480, 210); exec(part('SKY = [', 'for y in range(-SR'), n); OUT['sky'] = (n['im'], 0, 0)
n = scene(90, 90); n['SX'] = n['SY'] = 45; exec(part('for y in range(-SR', 'def smoke'), n); OUT['sun'] = (n['im'], 45, 45)
n = scene(520, 112); exec(part('for q in ((-30', '# ---------- the old city'), n); OUT['clouds'] = (n['im'], 0, 0)
# ---------- two rows of houses, each one round of 640
def row(hi, C, seed, win, h):
    n = scene(640, 210, True); q = {**n, 'SX': 9999}; r = random.Random(seed); x = 0; exec(part('def houses', 'houses(-6'), q); q['houses'](0, 612, 208, hi, C, seed, win); return n['im'].crop((0, 210 - h, 640, 210))
OUT['far'] = (row((30, 48), ('6e4246', '7c4a48', 'c8784a'), 4, False, 84), 0, 84); OUT['near'] = (row((48, 72), ('2c2230', '3a2a36', '8a4e40'), 9, True, 108), 0, 108)
# ---------- the fortress, long enough to fill the screen at the end; and its gate in four steps
n = scene(480); n['FX'] = 12; c = part('wall(FX + 30', '# ---------- the guards').replace('FX + 30, TOP + 4, 220, 3', 'FX + 30, TOP + 4, 400, 3').replace('tower(FX + 214, TOP, 46, 8)', 'tower(FX + 218, TOP, 44, 8); tower(FX + 282, TOP, 44, 9); tower(FX + 346, TOP, 44, 10); tower(FX + 410, TOP, 44, 11)')
i = c.index('for i in range(5): R('); exec(c[:i], n); n['R']('1a141e', 6, 209, 474, 5); im = n['im']; door = c[i:]
for y in range(34):                                               # what you see through the open gate: a torch-lit yard
    for x in range(int(n['GW'])): im.getpixel((n['GX'] + x, 174 + y))
OUT['fort'] = (im.crop((0, 48, 480, 216)), 12, 160)                # left tower's edge, ground row 208
GX = n['GX'] - 12; GW = 36
d = scene(480); d['GX'], d['GW'] = 100, 36; exec(door, d); src = d['im'].crop((96, 100, 140, 210)); OUT['door0'] = (src, 22, 108)
for f, (hh, ww) in enumerate(((44, 40), (30, 46), (15, 54)), 1):   # it comes down towards you: shorter, wider, brighter
    n = scene(80, 90); R, ln, dot, INK = n['R'], n['ln'], n['dot'], n['INK']; y0 = 74 - hh + (4, 8, 13)[f - 1]; y1 = 74 + (2, 6, 11)[f - 1]
    for y in range(int(y0), int(y1) + 1):
        t = (y - y0) / max(1, y1 - y0); w = GW + (ww - GW) * (1 - t if f < 3 else t) * 1.0; x0 = 40 - w / 2; R(INK, x0 - 1, y, w + 2); [R(('5c3e2e', '6a4834', '7c5638')[f - 1] if (i % 2) else ('4a3226', '5a3c2c', '6a4830')[f - 1], x0 + w * i / 6, y, w / 6 - 1) for i in range(6)]
    for t in (.12, .5, .88): y = y0 + (y1 - y0) * t; w = GW + (ww - GW) * (1 - t if f < 3 else t); R('241c22', 40 - w / 2, y, w, 2); R('9a7860', 40 - w / 2, y, w)
    R(INK, 40 - ww / 2, y0 - 1, ww); R('d08a50', 40 - ww / 2 + 1, y0, ww - 2)
    if f < 3: [ln('8a7468', 40 + s * 17, 24, 40 + s * ww / 2, y0, 1) for s in (-1, 1)]
    OUT[f'door{f}'] = (n['im'], 40, 74)
n = scene(36, 60)                                                  # light in the yard behind the gate
for y in range(60):
    for x in range(36): k = 1 - math.hypot((x - 18) / 24, (y - 46) / 40); n['dot'](x, y, ('1c121a', '3c2024', '6c3426', 'a4562c', 'd8843c')[int(max(0, min(4, k * 5)))])
for x in (6, 28): n['R']('5a3c2c', x, 26, 2, 12); n['R']('f0a040', x - 1, 20, 4, 6); n['R']('fff0b0', x, 21, 2, 4)
OUT['yard'] = (n['im'], 18, 60)
# ---------- guards: resting, aiming down, firing, and the smoke
for f in range(2):
    n = scene(30, 34); ox, oy = 18, 24; n['guard'](ox, oy); p = n['px']
    if f == 0:
        n = scene(30, 34); B = part("B = ['.KKKK..', 'KkkkkK.'", ' for j, q'); ln, dot, INK = n['ln'], n['dot'], n['INK']; ln(INK, ox + 3, oy - 1, ox + 5, oy - 17, 3); ln('8a7060', ox + 4, oy - 1, ox + 6, oy - 17); q = {'INK': INK}; exec(B[:-0 or None].rstrip(), q); [dot(ox - 3 + i, oy - 8 + j, q['C'][k]) for j, z in enumerate(q['B']) for i, k in enumerate(z) if k != '.']
    OUT[f'guard{f}'] = (n['im'], ox, oy)
for f in range(3):
    n = scene(56, 30); 
    if f == 0: n['R']('ffe8a8', 44, 19, 7, 5); n['R']('fffbe0', 45, 20, 4, 3); [n['dot'](44 + a, 21 + b, 'f0a850') for a, b in ((-4, 1), (-2, -4), (-2, 5), (-7, 3), (-6, -1))]
    if f < 2: n['smoke']([(42 - f * 5, 17 - f * 3, 4), (35 - f * 5, 14 - f * 3, 5 + f), (26 - f * 4, 11 - f * 2, 4 + f), (18 - f * 3, 8 - f, 3 + f)], ('5c4a50', '6e565a', '84685f', 'c89870'), 3)
    else: n['smoke']([(34, 9, 4), (24, 7, 4), (13, 7, 3)], ('4c3e48', '5a4850', '6a544f', '8a6c58'), 3)
    OUT[f'puff{f}'] = (n['im'], 50, 22)
# ---------- the ground: one round of 512, and the sun's streaks that stay where the sun is
n = scene(512, 270, True); c = part('for y in range(GY, H):\n    d = y - GY', "R('1a141e', FX - 6").replace('for x in range(W)]\n', 'for x in range(W)]\n', 1).replace('lit = abs(x - SX) < 90 + (y - GY) * .9', 'lit = False')
c = c.replace('w = 7 + (y - GY) // 4; x = -(row % 2) * w / 2 - r.randint(0, 3)', 'w = 512 / round(512 / (7 + (y - GY) // 4)); x = (row % 2) * w / 2').replace('while x < W:', 'for _ in range(round(512 / w)):'); exec(c, n); OUT['ground'] = (n['im'].crop((0, 208, 512, 270)), 0, 0)
n = scene(480); r = random.Random(4)
for y in range(209, 270, 3):
    d = y - 208
    for _ in range(9): x = 158 + r.gauss(0, 40 + d * .7); w = r.randint(5, 9) + d // 6; n['R'](r.choice(('b06c48', '8a5442', '6a4840')) if abs(x - 158) < 70 else '5c4040', x, y, w)
OUT['glow'] = (n['im'].crop((0, 208, 480, 270)), 0, 0)
# ---------- the cart without its wheels, a wheel in four turns, the bar
n = scene(110, 90); n['CX'], n['CY'] = 10, 80; exec(part('for i in range(84): h = heap', 'for n in range(16): x = CX').replace('for n in', 'for nn in').replace('(n / 520)', '(nn / 520)'), n); exec(part('for x in (CX + 10, CX + 40', 'for wx in (CX + 16'), n); OUT['cart'] = (n['im'], 10, 80)
for f in range(4):
    n = scene(34, 34); dot, ln, R, INK = n['dot'], n['ln'], n['R'], n['INK']; c = 17
    for a in range(0, 628, 2): u = a / 100; [dot(c + math.cos(u) * q, c + math.sin(u) * q, INK if q in (11, 15) else '5c3e2e' if math.cos(u) + math.sin(u) > -.6 else 'c07c48') for q in (11, 12, 13, 14, 15)]
    for k in range(8): u = k * .785 + f * .196; ln('6a4834', c, c, c + math.cos(u) * 10, c + math.sin(u) * 10)
    R(INK, c - 3, c - 3, 7, 7); R('8a5c3c', c - 2, c - 2, 5, 5); R('c07c48', c - 2, c - 2, 5); OUT[f'wheel{f}'] = (n['im'], 17, 17)
n = scene(110, 16); INK = n['INK']; n['ln'](INK, 2, 10, 98, 2, 5); n['ln']('5c3e2e', 3, 11, 98, 3, 3); n['ln']('c07c48', 3, 11, 98, 3); OUT['bar'] = (n['im'], 94, 6)     # its right end meets the cart
# ---------- people: six of them. push0/1 walking, duck, run0/1 with an arm up
KIND = [('cap', 0, dict(w='b89c74', c='846c50', t='4c4456', T='665c70')), ('bonnet', 1, dict(w='58708c', c='3c4c64', t='8c4c44', T='a8645a', r='d8ccb8')), ('hat', 0, dict(w='6c4c3c', c='48342c', r='c8b8a4')), ('hair', 0, dict(w='8c6c4c', c='644c38')), ('bonnet', 1, dict(w='a08c74', c='746454', t='4c5c54', T='64786c', h='8c8078', H='b0a498')), ('cap', 0, dict(w='6c7480', c='4c5460', r='58708c', R='3c4c64'))]
for v, (hd, sk, col) in enumerate(KIND):
    for f, name in enumerate(('push0', 'push1', 'duck', 'run0', 'run1')):
        n = scene(24, 40); LEGS2 = ['...KtttttTTK........', '...KtttttTTK........', '....KttTTTK.........', '....KttTTTK.........', '....KBbbBbK.........', '....KKKKKKK.........']; SK2 = n['SKIRT'][:-1] + ['....KBBKBBK.........']
        legs = (n['SKIRT'], SK2)[f % 2] if sk else (n['LEGS'], LEGS2)[f % 2]; arm = n['PUSH'] if f < 3 else n['RAISE']
        if f == 2: legs = ['..KtttttttTTTK......', '..KtttttttTTTK......', '..KKBBKKKKBBKK......']; arm = arm[:5]
        n['person'](2, 38, hd, arm, legs, **col); OUT[f'p{v}{name}'] = (n['im'], 10, 38)
for k, y in (('pike', 58), ('torch0', 26), ('torch1', 26)):        # held in the raised hand
    n = scene(20, 76); exec(part('def pike', 'def shadow'), n)
    if k == 'pike': n['pike'](6, y)
    else:
        n['torch'](7, 40)
        if k == 'torch1': n['dot'](9, 16, 'f0a040'); n['dot'](12, 14, 'd86c2c'); n['R']('fff0b0', 9, 24, 3, 3)
    OUT[k] = (n['im'], 6, y if k == 'pike' else 40)
# ---------- pack
W = 1100; x = y = sh = 0; at = {}; sheet = Image.new('RGBA', (W, 2048))
for k in sorted(OUT, key=lambda k: -OUT[k][0].height):
    q, ax, ay = OUT[k]
    if x + q.width > W: x, y, sh = 0, y + sh + 1, 0
    sheet.paste(q, (x, y)); at[k] = [x, y, q.width, q.height, ax, ay]; x += q.width + 1; sh = max(sh, q.height)
sheet = sheet.crop((0, 0, W, y + sh)); sheet.save('assets/minigames/bastille.png', optimize=True); Image.open('tools/stills/bastille.png').resize((480, 270), 0).save('assets/minigames/bastille-title.png', optimize=True)
open('src/minigames/party/bastille-atlas.js', 'w', encoding='utf8').write(f'// Made by tools/pixel/bastille_game.py. name: [x, y, w, h, middle, ground row]\nexport const GATE = {GX + 18};\nexport const AT = ' + json.dumps(at, separators=(',', ':')) + ';\n'); print(sheet.size, os.path.getsize('assets/minigames/bastille.png') // 1024, 'KB')
b = Image.new('RGB', sheet.size, (96, 104, 112)); b.paste(sheet, (0, 0), sheet); b.save(sys.argv[1])
