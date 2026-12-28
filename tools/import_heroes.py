"""Turn PixelLab character exports into the game's hero sprites.

    python tools/import_heroes.py <folder with one unzipped export per hero>

Each export has Idle/rotations/<direction>.png for all 8 directions (32x32).
For every hero this writes, under assets/people:

    hero_<cls>_8.png    a sheet: 8 rows (east, south-east, south, south-west,
                        west, north-west, north, north-east) by 5 columns
                        (standing, then 4 walking frames)
    hero_<cls>.png      facing the camera      hero_<cls>_w.png    mid-step
    hero_<cls>_u.png    facing away            hero_<cls>_uw.png   mid-step
    <cls>.png           a 16x16 portrait for the menu, lobby and battle panels

and lists them in assets/manifest.json ("sheets" holds the 8-direction sheets).
The four single pictures stay for cutscenes and other players.

The exports have no walk animation, so the walk is made here from each
standing pose: the feet step one at a time and the body rises a pixel as a
leg passes under it. If an export has Walk/<direction>/*.png (a PixelLab
walk animation), those frames are used instead.
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# export folder prefix -> class, and where the 16x16 portrait is cut from (left, top)
HEROES = {'Heroic': ('knight', (7, 4)), 'Young_ranger': ('archer', (7, 2)), 'Young_wizard': ('mage', (9, 7)), 'Kind': ('healer', (7, 2)),
          # the Deep Archive's own heroes, from art/heroes (their portrait is hero_<cls>_face)
          'captain': ('captain', (6, 3)), 'blacksmith': ('blacksmith', (8, 1)), 'miner': ('miner', (7, 3)),
          'scribe': ('scribe', (6, 4)), 'explorer': ('explorer', (8, 2)), 'inventor': ('inventor', (6, 3))}
ARENA = ('captain', 'blacksmith', 'miner', 'scribe', 'explorer', 'inventor')
DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']
SIDE = {'east': 1, 'west': -1}   # side views take strides instead of lifting feet
LEG = 4                          # rows at the bottom that count as legs and feet


def shift(im, box, dx, dy):
    """Move the pixels inside box by (dx, dy), leaving clear space behind."""
    part = im.crop(box)
    out = im.copy()
    out.paste((0, 0, 0, 0), box)
    out.alpha_composite(part, (box[0] + dx, box[1] + dy))
    return out


def rise(im, bottom):
    """The body goes up a pixel while the feet stay put (the hip row stretches)."""
    hip = bottom - LEG
    out = shift(im, (0, 0, im.width, hip), 0, -1)
    out.alpha_composite(im.crop((0, hip, im.width, hip + 1)), (0, hip - 1))
    return out


def walk(im, d):
    """Four walking frames from one standing pose."""
    bottom = im.getbbox()[3]
    xs = [x for y in range(bottom - 3, bottom) for x in range(im.width) if im.getpixel((x, y))[3] > 128]
    cx = round(sum(xs) / len(xs)) if xs else im.width // 2
    left = (0, bottom - LEG, cx, bottom)
    right = (cx, bottom - LEG, im.width, bottom)
    if d in SIDE:
        f = SIDE[d]
        front, back = (right, left) if f > 0 else (left, right)
        stride = shift(shift(im, front, f, 0), back, -f, 0)   # legs apart
        passing = rise(shift(im, back, 0, -1), bottom)        # legs together, back foot up
        return [stride, passing, stride, passing]
    # facing the camera, away from it, or at an angle: one foot lifts, then the other
    return [im, rise(shift(im, right, 0, -2), bottom), im, rise(shift(im, left, 0, -2), bottom)]


def load_walk(folder, d):
    path = os.path.join(folder, 'Walk', d)
    if not os.path.isdir(path):
        return None
    names = sorted(n for n in os.listdir(path) if n.endswith('.png'))
    if len(names) < 4:
        return None
    frames = [Image.open(os.path.join(path, n)).convert('RGBA') for n in names]
    return [frames[int(i * len(frames) / 4)] for i in range(4)]


def main(src):
    manifest_path = os.path.join(ROOT, 'assets', 'manifest.json')
    manifest = json.load(open(manifest_path, encoding='utf-8'))
    images = manifest.setdefault('images', {})
    sheets = manifest.setdefault('sheets', {})
    out_dir = os.path.join(ROOT, 'assets', 'people')
    os.makedirs(out_dir, exist_ok=True)
    for folder in sorted(os.listdir(src)):
        hit = [k for k in HEROES if folder.startswith(k)]
        if not hit:
            continue
        cls, (px, py) = HEROES[hit[0]]
        base = os.path.join(src, folder)
        rot = {d: Image.open(os.path.join(base, 'Idle', 'rotations', d + '.png')).convert('RGBA') for d in DIRS}
        W = 32
        # every frame has its feet on the bottom edge, and a spare row on top for the bob
        bottom = max(im.getbbox()[3] for im in rot.values())
        H = bottom + 1
        rows = []
        for d in DIRS:
            frames = [rot[d]] + (load_walk(base, d) or walk(rot[d], d))
            row = []
            for im in frames:
                frame = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                frame.alpha_composite(im.crop((0, 0, W, bottom)), (0, 1))
                row.append(frame)
            rows.append(row)
        sheet = Image.new('RGBA', (W * 5, H * 8), (0, 0, 0, 0))
        for r, row in enumerate(rows):
            for c, frame in enumerate(row):
                sheet.alpha_composite(frame, (c * W, r * H))
        name = f'hero_{cls}_8'
        sheet.save(os.path.join(out_dir, name + '.png'))
        sheets[name] = {'file': f'people/{name}.png', 'w': W, 'h': H}
        # the single pictures, for cutscenes, battles and other players
        south, north = rows[DIRS.index('south')], rows[DIRS.index('north')]
        for suffix, im in (('', south[0]), ('_w', south[2]), ('_u', north[0]), ('_uw', north[2])):
            key = f'hero_{cls}{suffix}'
            im.save(os.path.join(out_dir, key + '.png'))
            images[key] = f'people/{key}.png'
        face = f'hero_{cls}_face' if cls in ARENA else cls
        rot['south'].crop((px, py, px + 16, py + 16)).save(os.path.join(out_dir, face + '.png'))
        images[face] = f'people/{face}.png'
        print('imported', cls, f'{W}x{H} frames')
    json.dump(manifest, open(manifest_path, 'w', encoding='utf-8', newline='\n'), indent=2)


if __name__ == '__main__':
    main(sys.argv[1])
