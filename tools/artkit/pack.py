# Packs every kit frame into PNG atlases (Phaser JSON hash format) and writes
# assets/kit/kit.json, the index of every frame.
#   python3 -I pack.py <repo>/assets/kit
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import terrain, props, buildings, structures

PAD = 2
SHEET_W = 512


def norm(v):
    if isinstance(v, tuple):
        c, a = v
    else:
        c, a = v, None
    img = c.im
    if a is None:
        a = (img.width // 2, img.height - 1)
    return img, a


def pack(name, items, out_dir, kinds):
    frames = sorted(items.items(), key=lambda kv: (-kv[1][0].height, kv[0]))
    x = y = PAD
    row_h = 0
    pos = {}
    for n, (img, a) in frames:
        if x + img.width + PAD > SHEET_W:
            x = PAD
            y += row_h + PAD
            row_h = 0
        pos[n] = (x, y)
        x += img.width + PAD
        row_h = max(row_h, img.height)
    H = y + row_h + PAD
    H = 1 << (H - 1).bit_length()
    sheet = Image.new('RGBA', (SHEET_W, H), (0, 0, 0, 0))
    atlas = {'frames': {}, 'meta': {'image': f'{name}.png', 'size': {'w': SHEET_W, 'h': H}, 'scale': '1',
                                    'app': 'Time Rift art kit (tools/artkit)'}}
    index = {}
    for n in sorted(items):
        img, a = items[n]
        px, py = pos[n]
        sheet.alpha_composite(img, (px, py))
        w, h = img.width, img.height
        atlas['frames'][n] = {
            'frame': {'x': px, 'y': py, 'w': w, 'h': h},
            'rotated': False, 'trimmed': False,
            'spriteSourceSize': {'x': 0, 'y': 0, 'w': w, 'h': h},
            'sourceSize': {'w': w, 'h': h},
            # Phaser reads this as the frame's origin, so images stand on their feet
            'anchor': {'x': round((a[0] + 0.5) / w, 4), 'y': round((a[1] + 1) / h, 4)},
        }
        index[n] = {'sheet': name, 'w': w, 'h': h, 'foot': [a[0], a[1]], 'kind': kinds(n)}
    sheet.save(os.path.join(out_dir, f'{name}.png'), optimize=True)
    with open(os.path.join(out_dir, f'{name}.json'), 'w') as f:
        json.dump(atlas, f, indent=1)
    return index


def kind_of(n):
    if n.startswith(('grass_', 'dirt_', 'cobble_', 'sand_', 'flagstone_', 'planks_', 'water_', 'roof_', 'wall_')) and not n.startswith('wall_low'):
        return 'tile'
    if n.startswith(('edge_', 'shore_', 'shadow_')):
        return 'overlay'
    return 'sprite'


def main(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    groups = {
        'kit_terrain': {**{k: norm(v) for k, v in terrain.build().items()}},
        'kit_props': {k: norm(v) for k, v in props.build().items()},
        'kit_buildings': {**{k: norm(v) for k, v in buildings.build().items()},
                          **{k: norm(v) for k, v in structures.build().items()}},
    }
    index = {}
    for name, items in groups.items():
        index.update(pack(name, items, out_dir, kind_of))
    kit = {
        'about': 'Time Rift art kit. 16px tiles, light from the top left. See docs/ART-STYLE.md.',
        'tile': 16,
        'sheets': {n: {'image': f'kit/{n}.png', 'json': f'kit/{n}.json'} for n in groups},
        'anims': {
            'water': {'frames': ['water_0', 'water_1'], 'ms': 600},
            **{f'shore_{s}': {'frames': [f'shore_{s}_0', f'shore_{s}_1'], 'ms': 600} for s in 'nswe'},
        },
        'frames': index,
    }
    with open(os.path.join(out_dir, 'kit.json'), 'w') as f:
        json.dump(kit, f, indent=1)
    return groups


if __name__ == '__main__':
    g = main(sys.argv[1])
    print({k: len(v) for k, v in g.items()})
