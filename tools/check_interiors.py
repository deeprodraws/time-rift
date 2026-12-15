"""Checks data/interiors/*.json.  python tools/check_interiors.py [chapter numbers]"""
import json, glob, re, sys

ROOMS = {'home', 'shop', 'hall', 'temple', 'school', 'workshop', 'guard', 'store'}
STYLES = {'timber', 'stone', 'earth', 'brick', 'cloth', 'japan', 'ottoman', 'persian', 'mughal', 'taj'}
sprites = json.load(open('data/interiors/_sprites.json', encoding='utf-8'))
want = set(sys.argv[1:])
bad = total = 0
for f in glob.glob('data/interiors/ch*.json'):
    num = re.search(r'ch(\d+)-', f).group(1)
    if want and num not in want:
        continue
    for area, rooms in json.load(open(f, encoding='utf-8')).items():
        for r in rooms:
            total += 1
            errs = []
            if not r.get('name') or len(r['name']) > 34: errs.append('name empty or over 34 letters')
            if r.get('room') not in ROOMS: errs.append('room')
            if r.get('style') not in STYLES: errs.append('style')
            people = r.get('people') or []
            if not 1 <= len(people) <= 2: errs.append('needs 1 or 2 people')
            for p in people:
                if p.get('sprite') not in sprites.get(num, []) and p.get('sprite') != 'healer': errs.append('unknown sprite %s' % p.get('sprite'))
                if not p.get('name') or len(p['name']) > 26: errs.append('person name empty or over 26')
                lines = p.get('lines') or []
                if not 1 <= len(lines) <= 3: errs.append('needs 1 to 3 lines')
                for s in lines:
                    if len(s) > 150: errs.append('line over 150 letters')
                    if '—' in s or '–' in s or ';' in s: errs.append('dash or semicolon: ' + s[:40])
            if errs:
                bad += 1
                print(num, area, r.get('at'), '; '.join(sorted(set(errs))))
print('%d rooms, %d with problems' % (total, bad))
