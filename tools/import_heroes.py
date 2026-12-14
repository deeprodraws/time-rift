"""Turn PixelLab character exports into the game's hero sprites.

    python tools/import_heroes.py <folder with one unzipped export per hero>

Each export has Idle/rotations/south.png and north.png (32x32). For every hero
this writes, under assets/people/:
    hero_<cls>.png      facing the camera      hero_<cls>_w.png    same, mid-step
    hero_<cls>_u.png    facing away            hero_<cls>_uw.png   same, mid-step
    <cls>.png           a 16x16 portrait for the menu, lobby and battle panels
and lists them in assets/manifest.json. The mid-step frames are made here by
lifting one foot a pixel, so no animation has to be generated.
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# export folder prefix -> class, and where the 16x16 portrait is cut from (left, top)
HEROES = {'Heroic': ('knight', (7, 4)), 'Young_ranger': ('archer', (7, 2)), 'Young_wizard': ('mage', (9, 7)), 'Kind': ('healer', (7, 2))}


def step(im):
    """A second walking frame: the left foot comes up one pixel."""
    w, h = im.size
    box = im.getbbox()
    cx, bottom = (box[0] + box[2]) // 2, box[3]
    out = im.copy()
    leg = im.crop((box[0], bottom - 5, cx, bottom))
    out.paste((0, 0, 0, 0), (box[0], bottom - 5, cx, bottom))
    out.alpha_composite(leg, (box[0], bottom - 6))
    return out


def main(src):
    manifest_path = os.path.join(ROOT, 'assets', 'manifest.json')
    manifest = json.load(open(manifest_path, encoding='utf-8'))
    images = manifest.setdefault('images', {})
    out_dir = os.path.join(ROOT, 'assets', 'people')
    os.makedirs(out_dir, exist_ok=True)
    for folder in sorted(os.listdir(src)):
        hit = [k for k in HEROES if folder.startswith(k)]
        if not hit:
            continue
        cls, (px, py) = HEROES[hit[0]]
        rot = os.path.join(src, folder, 'Idle', 'rotations')
        south = Image.open(os.path.join(rot, 'south.png')).convert('RGBA')
        north = Image.open(os.path.join(rot, 'north.png')).convert('RGBA')
        bottom = max(south.getbbox()[3], north.getbbox()[3])
        for suffix, im in (('', south), ('_w', step(south)), ('_u', north), ('_uw', step(north))):
            # feet on the bottom edge, like the code-drawn people
            dy = bottom - im.getbbox()[3] if suffix in ('', '_u') else bottom - (south if 'u' not in suffix else north).getbbox()[3]
            frame = Image.new('RGBA', (im.width, bottom), (0, 0, 0, 0))
            frame.alpha_composite(im.crop((0, 0, im.width, bottom - dy)), (0, dy))
            name = f'hero_{cls}{suffix}'
            frame.save(os.path.join(out_dir, name + '.png'))
            images[name] = f'people/{name}.png'
        south.crop((px, py, px + 16, py + 16)).save(os.path.join(out_dir, cls + '.png'))
        images[cls] = f'people/{cls}.png'
        print('imported', cls)
    json.dump(manifest, open(manifest_path, 'w', encoding='utf-8', newline='\n'), indent=2)


if __name__ == '__main__':
    main(sys.argv[1])
