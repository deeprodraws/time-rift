"""Add PixelLab characters to the game.

    python tools/import_npcs.py <unzipped download from PixelLab, the folder with metadata.json>

Every character lives in one picture, assets/people/npcs.png, one row each:
standing, mid-step, facing away, facing away mid-step. assets/people/npcs.json
says which sprite key each row is. Running this again keeps the rows already
there and adds or replaces the ones in the folder, so characters can be added
a few at a time. A character with no row is drawn by its chapter as before.

To add one, put a word from the start of its PixelLab description in NAMES below.
"""
import hashlib, json, os, sys
from PIL import Image
from import_heroes import walk, ROOT, DIRS

NAMES = {
    'vasco': 'c16_dagama', 'ricci': 'c16_ricci', 'magistrate': 'c16_magistrate',
    'bismarck': 'c17_bismarck', 'pankhurst': 'c17_pankhurst', 'robespierre': 'c17_robespierre',
    'clive': 'c18_clive', 'zulu': 'c18_induna',
    'hidalgo': 'c19_hidalgo', 'juarez': 'c19_juarez', 'martin': 'c19_sanmartin',
    'zexu': 'c20_lin', 'mahmud': 'c20_mahmud', 'fukuzawa': 'c21_fukuzawa', 'gandhi': 'c22_gandhi',
}
CW, CH = 32, 33          # a cell: feet on the bottom edge, a spare row on top for the bob
OUT = os.path.join(ROOT, 'assets', 'people')


def exports(src):
    """(description, folder) for every character in an unzipped download."""
    meta = json.load(open(os.path.join(src, 'metadata.json'), encoding='utf-8'))
    for group in meta['groups']:
        for state in group['states']:
            folder = os.path.normpath(os.path.join(src, group['folder']))
            if folder.startswith(os.path.normpath(src) + os.sep):   # never read outside the download
                yield state['character']['prompt'], folder


def key_of(prompt):
    """The sprite key, from the name at the start of the description."""
    name = prompt.split(',')[0].lower()
    hits = [k for word, k in NAMES.items() if word in name]
    return hits[0] if hits else None


def cells(path):
    rot = {d: Image.open(os.path.join(path, 'Idle', 'rotations', d + '.png')).convert('RGBA') for d in DIRS}
    south, north = rot['south'], rot['north']
    bottom = max(south.getbbox()[3], north.getbbox()[3])
    out = []
    for im, d in ((south, 'south'), (walk(south, 'south')[1], 'south'), (north, 'north'), (walk(north, 'north')[1], 'north')):
        cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        part = im.crop((0, 0, im.width, bottom))
        cell.paste(part, ((CW - im.width) // 2, CH - bottom))
        out.append(cell)
    return out


def main(src):
    png, meta = os.path.join(OUT, 'npcs.png'), os.path.join(OUT, 'npcs.json')
    rows = {}
    if os.path.exists(png) and os.path.exists(meta):
        old = Image.open(png).convert('RGBA')
        for r, key in enumerate(json.load(open(meta, encoding='utf-8'))['keys']):
            rows[key] = [old.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH)) for c in range(4)]
    for prompt, path in exports(src):
        key = key_of(prompt)
        if not key:
            print('skipped (no name matches):', prompt[:40])
            continue
        rows[key] = cells(path)
        print('added', key)
    if not rows:
        return print('nothing to add')
    sheet = Image.new('RGBA', (CW * 4, CH * len(rows)), (0, 0, 0, 0))
    for r, key in enumerate(rows):
        for c, cell in enumerate(rows[key]):
            sheet.paste(cell, (c * CW, r * CH))
    sheet.save(png)
    version = hashlib.md5(open(png, 'rb').read()).hexdigest()[:8]
    json.dump({'v': version, 'w': CW, 'h': CH, 'keys': list(rows)}, open(meta, 'w', encoding='utf-8', newline='\n'))
    print(len(rows), 'characters in npcs.png')


if __name__ == '__main__':
    main(sys.argv[1])
