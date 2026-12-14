# Builds a sample market street from the packed kit, at game size (480x270),
# then scales it up 3x. Reads only the packed atlases and kit.json, the same
# files the game will load.
#   python3 -I preview.py <repo> <out.png>
import json, os, sys
from PIL import Image

repo, out = sys.argv[1], sys.argv[2]
kdir = os.path.join(repo, 'assets', 'kit')
kit = json.load(open(os.path.join(kdir, 'kit.json')))
sheets = {n: Image.open(os.path.join(kdir, n + '.png')).convert('RGBA') for n in kit['sheets']}
atl = {n: json.load(open(os.path.join(kdir, n + '.json')))['frames'] for n in kit['sheets']}


def frame(name):
    f = kit['frames'][name]
    r = atl[f['sheet']][name]['frame']
    return sheets[f['sheet']].crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])), f['foot']


def tile(img, name, tx, ty):
    fr, _ = frame(name)
    img.alpha_composite(fr, (tx * 16, ty * 16))


sprites = []


def put(name, x, y):
    """x, y: where the foot of the sprite stands, in pixels."""
    sprites.append((y, x, name))


def hero(cls, x, y, col=0, row=2):
    sprites.append((y, x, ('hero', cls, col, row)))


def draw_sprites(img):
    for y, x, name in sorted(sprites, key=lambda s: (s[0], s[1])):
        if isinstance(name, tuple):
            _, cls, col, row = name
            sh = Image.open(os.path.join(repo, 'assets', 'people', f'hero_{cls}_8.png')).convert('RGBA')
            fh = 31 if cls == 'mage' else 32
            fr = sh.crop((col * 32, row * fh, col * 32 + 32, row * fh + fh))
            shadow, _ = frame('shadow_ell_12')
            img.alpha_composite(shadow, (x - 6, y - 4))
            img.alpha_composite(fr, (x - 16, y - fh + 1))
            continue
        fr, (ax, ay) = frame(name)
        img.alpha_composite(fr, (x - ax, y - ay))
    sprites.clear()


def ground(img, w, h, fn):
    for ty in range(h):
        for tx in range(w):
            tile(img, fn(tx, ty), tx, ty)


def edges(img, w, h, is_path):
    """Grass lips on path tiles that touch grass."""
    for ty in range(h):
        for tx in range(w):
            if not is_path(tx, ty):
                continue
            n = lambda dx, dy: (0 <= tx + dx < w and 0 <= ty + dy < h) and not is_path(tx + dx, ty + dy)
            for s, (dx, dy) in (('n', (0, -1)), ('s', (0, 1)), ('w', (-1, 0)), ('e', (1, 0))):
                if n(dx, dy):
                    tile(img, f'edge_grass_{s}', tx, ty)


# ------------------------------------------------------------ main street
W, H = 30, 17
img = Image.new('RGBA', (W * 16, H * 16), (0, 0, 0, 255))

street = lambda tx, ty: 7 <= ty <= 10
lane = lambda tx, ty: 13 <= tx <= 14 and 11 <= ty <= 13
water = lambda tx, ty: ty >= 14
plaza = lambda tx, ty: 21 <= tx <= 26 and 4 <= ty <= 6


def g(tx, ty):
    v = (tx * 7 + ty * 3) % 3
    if water(tx, ty):
        return 'water_0'
    if street(tx, ty):
        return f'cobble_{v}'
    if lane(tx, ty):
        return f'dirt_{v}'
    if plaza(tx, ty):
        return f'flagstone_{(tx + ty) % 2}'
    return f'grass_{v}'


ground(img, W, H, g)
edges(img, W, H, lambda tx, ty: (street(tx, ty) or lane(tx, ty) or plaza(tx, ty)) and not water(tx, ty))
for tx in range(W):
    tile(img, 'shore_n_0', tx, 14)
# pier on the right
for tx in (23, 24):
    tile(img, 'planks_0', tx, 14)
    tile(img, 'planks_1', tx, 15)

# houses along the north side of the street
put('house_timber_m', 34, 110)
put('house_tile_s', 104, 110)
put('house_stone_m', 176, 110)
put('house_tile_m', 262, 110)
put('house_timber_s', 438, 110)
put('tree_round', 142, 112)
put('tree_cypress', 222, 106)
put('bush_flower', 320, 112)
put('bush', 74, 112)
put('well', 382, 98)
put('barrel', 404, 100)
# stalls in a row down the middle of the street
put('stall_red_l', 52, 150)
put('stall_blue_s', 120, 150)
put('stall_gold_l', 268, 150)
put('stall_green_s', 340, 150)
put('stall_purple_s', 408, 150)
put('crate_stack', 86, 152)
put('crate', 152, 154)
put('barrel', 162, 156)
put('sack_grain', 230, 152)
put('sack', 240, 156)
put('amphora', 306, 152)
put('jar_cream', 314, 155)
put('pot', 374, 154)
# heroes walking the street
hero('knight', 190, 168, 1, 2)
hero('healer', 214, 172, 0, 1)
hero('archer', 120, 172, 2, 0)
hero('mage', 360, 170, 0, 3)
# south side: fence, lane down to the water, rocks, pier
for x in range(0, 13 * 16, 16):
    put('fence_h', x + 8, 191)
for x in range(15 * 16, 21 * 16, 16):
    put('wall_low_h', x + 8, 191)
put('wall_low_end', 21 * 16 + 8, 191)
put('rock_l', 60, 212)
put('rock_m_moss', 96, 214)
put('rock_s', 120, 208)
put('bush', 300, 212)
put('tree_pine', 410, 214)
put('crate', 372, 214)
put('barrel', 388, 216)
put('bridge_v', 14 * 16, 270)
for tx in (23, 24):
    put('dock_edge', tx * 16 + 8, 16 * 16 + 0)
put('dock_post', 25 * 16 + 4, 15 * 16 + 14)
draw_sprites(img)

# ------------------------------------------------------------ other styles strip
H2 = 8
img2 = Image.new('RGBA', (W * 16, H2 * 16), (0, 0, 0, 255))
ground(img2, W, H2, lambda tx, ty: f'sand_{(tx + ty) % 3}' if tx < 11 else (f'dirt_{(tx * 7 + ty * 3) % 3}' if tx < 19 else f'grass_{(tx * 7 + ty * 3) % 3}'))
put('house_mudbrick_m', 40, 92)
put('house_mudbrick_s', 120, 92)
put('tree_palm', 162, 96)
put('stall_tile_gold', 24, 118)
put('stall_tile_red', 40, 118)
put('goods_spice', 70, 118)
put('pot', 92, 120)
put('amphora', 104, 121)
put('city_tower', 196, 100)
put('city_gate', 248, 100)
for x in (282, 298):
    put('city_wall', x, 98)
put('house_east_s', 360, 92)
put('house_east_m', 436, 92)
put('tree_pine', 394, 120)
put('rock_m', 330, 120)
put('stall_tile_blue', 456, 122)
hero('knight', 236, 122, 0, 1)
draw_sprites(img2)

full = Image.new('RGBA', (W * 16, H * 16 + 4 + H2 * 16), (18, 10, 24, 255))
full.alpha_composite(img, (0, 0))
full.alpha_composite(img2, (0, H * 16 + 4))
full = full.resize((full.width * 3, full.height * 3), Image.NEAREST)
full.convert('RGB').save(out, optimize=True)
print(out, full.size)
