#!/usr/bin/env python3
"""Checks the progression data (Codex entries and hidden discoveries).

Usage:  python3 tools/check_progress.py            (every file in data/progress/chapters)
        python3 tools/check_progress.py ch6-europe-mongol-era

It checks that every trigger points at something that really exists in the
chapter (a vocab term, a flag, an area, a scroll, a minigame), that secrets sit
on walkable tiles you can reach, and that the text follows the house style
(no em dashes, no semicolons, short entries).
"""
import json, os, re, sys
from collections import deque

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(ROOT, *a)

GROUNDS = set(".,:_vr=~zmsagdlf")
SOLID = set("~zTSPBMKoLbhWE#ID^AYUVX[]lFQCJHRijONty&%$|Z\"")
TYPES = {'person', 'event', 'concept', 'artifact', 'place'}
LOOKS = {'stranger', 'scholar', 'merchant', 'pilgrim'}
SPRITES = {'scroll', 'coin', 'book', 'box', 'icon', 'tool', 'jewel', 'map'}
TRIGGERS = {'term', 'flag', 'area', 'scroll', 'learn', 'secret', 'boss'}

def style(where, s, errs, limit=None):
    if not isinstance(s, str) or not s.strip():
        errs.append(f'{where}: empty text'); return
    if '—' in s or '–' in s: errs.append(f'{where}: has a dash (use a comma or a full stop)')
    if ';' in s: errs.append(f'{where}: has a semicolon')
    if limit and len(s) > limit: errs.append(f'{where}: {len(s)} chars, keep it under {limit}')

def check(cid):
    errs = []
    data = json.load(open(P('data', 'progress', 'chapters', cid + '.json'), encoding='utf-8'))
    index = json.load(open(P('data', 'chapters', 'index.json'), encoding='utf-8'))['chapters']
    meta = next((m for m in index if m['id'] == cid), None)
    if not meta: return [f'{cid} is not in data/chapters/index.json']
    ch = json.load(open(P('data', 'chapters', meta['file']), encoding='utf-8'))
    world = ch.get('world') or {}
    areas = world.get('areas') or {}
    terms = {v['term'] for v in ch.get('vocab', [])}
    scrolls = [s for a in areas.values() for s in a.get('scrolls', [])]
    # Flags: any word that appears in the chapter JSON or its code folder.
    blob = open(P('data', 'chapters', meta['file']), encoding='utf-8').read()
    mod = (world.get('module') or world.get('mod') or '')
    if mod:
        d = os.path.dirname(P('src', mod))
        for f in os.listdir(d):
            if f.endswith('.js'): blob += open(os.path.join(d, f), encoding='utf-8').read()
    learn_keys = set()
    num = data.get('number')
    lf = P('src', 'minigames', 'learn', f'ch{num}.js')
    if os.path.exists(lf):
        learn_keys = set(re.findall(r'^  ([A-Za-z_]\w*): \{', open(lf, encoding='utf-8').read(), re.M))

    codex = data.get('codex', [])
    secrets = data.get('secrets', [])
    ids = [e.get('id') for e in codex]
    sids = [s.get('id') for s in secrets]
    for i in set(x for x in ids + sids if (ids + sids).count(x) > 1): errs.append(f'duplicate id {i}')
    if data.get('chapter') != cid: errs.append('"chapter" must be ' + cid)

    for e in codex:
        w = e.get('id', '?')
        if not str(w).startswith(f'c{num}-'): errs.append(f'{w}: id must start with c{num}-')
        if e.get('type') not in TYPES: errs.append(f'{w}: type must be one of {sorted(TYPES)}')
        style(f'{w}.name', e.get('name'), errs, 40)
        style(f'{w}.text', e.get('text'), errs, 300)
        style(f'{w}.why', e.get('why'), errs, 170)
        style(f'{w}.hint', e.get('hint'), errs, 70)
        if not re.match(r'^p-\d\d', str(e.get('src', ''))): errs.append(f'{w}: src must name the scan page, like "p-07"')
        for l in e.get('links', []):
            if l not in ids: errs.append(f'{w}: link {l} is not an entry in this chapter')
        finds = e.get('find') or []
        if not finds: errs.append(f'{w}: needs at least one way to find it')
        for f in finds:
            if len(f) != 1 or next(iter(f)) not in TRIGGERS: errs.append(f'{w}: bad trigger {f}'); continue
            k, v = next(iter(f.items()))
            if k == 'term' and v not in terms: errs.append(f'{w}: term "{v}" is not in the chapter vocab')
            if k == 'area' and v not in areas: errs.append(f'{w}: area "{v}" does not exist')
            if k == 'flag' and not re.search(r'\b' + re.escape(v) + r'\b', blob): errs.append(f'{w}: flag "{v}" never appears in the chapter data or code')
            if k == 'scroll' and not any(v.lower() in s.lower() for s in scrolls): errs.append(f'{w}: no scroll contains "{v}"')
            if k == 'learn' and v not in learn_keys: errs.append(f'{w}: minigame "{v}" is not in {os.path.basename(lf)}')
            if k == 'secret' and v not in sids: errs.append(f'{w}: secret "{v}" does not exist')
            if k == 'boss' and v is not True: errs.append(f'{w}: boss must be true')

    def tile(area, x, y):
        rows = areas[area]['map']
        return rows[y][x] if 0 <= y < len(rows) and 0 <= x < len(rows[y]) else None

    def reach(area):
        rows = areas[area]['map']
        a = areas[area]
        ent = set((a.get('npcs') or {}).keys()) | {k for k, v in (a.get('props') or {}).items() if v.get('solid')}
        ok = lambda ch: ch is not None and ch not in SOLID and ch not in ent
        start = [(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == '@' or c in (areas[area].get('exits') or {})]
        seen, q = set(start), deque(start)
        while q:
            x, y = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (x + dx, y + dy)
                if n not in seen and ok(tile(area, *n)): seen.add(n); q.append(n)
        return seen

    used = {}
    def spot(w, area, at):
        if area not in areas: errs.append(f'{w}: area "{area}" does not exist'); return
        x, y = at
        c = tile(area, x, y)
        if c not in GROUNDS or c in SOLID: errs.append(f'{w}: tile {at} in {area} is "{c}", not open ground'); return
        if (x, y) not in reach(area): errs.append(f'{w}: tile {at} in {area} cannot be reached on foot')
        if (area, x, y) in used: errs.append(f'{w}: tile {at} in {area} is already used by {used[(area, x, y)]}')
        used[(area, x, y)] = w

    for s in secrets:
        w = s.get('id', '?')
        if not str(w).startswith(f'c{num}-s-'): errs.append(f'{w}: secret id must start with c{num}-s-')
        k = s.get('kind')
        style(f'{w}.name', s.get('name'), errs, 40)
        if s.get('codex') and s['codex'] not in ids: errs.append(f'{w}: codex {s["codex"]} does not exist')
        if k == 'artifact':
            spot(w, s.get('area'), s.get('at', [0, 0]))
            style(f'{w}.text', s.get('text'), errs, 300)
            if s.get('sprite') not in SPRITES: errs.append(f'{w}: sprite must be one of {sorted(SPRITES)}')
        elif k == 'npc':
            spot(w, s.get('area'), s.get('at', [0, 0]))
            if s.get('look') not in LOOKS: errs.append(f'{w}: look must be one of {sorted(LOOKS)}')
            for i, l in enumerate(s.get('lines', [])): style(f'{w}.lines[{i}]', l, errs, 220)
            q = s.get('quest')
            if q:
                if q.get('needs') not in sids: errs.append(f'{w}: quest needs {q.get("needs")}, not a secret here')
                for part in ('before', 'after'):
                    for i, l in enumerate(q.get(part, [])): style(f'{w}.quest.{part}[{i}]', l, errs, 220)
                if q.get('codex') and q['codex'] not in ids: errs.append(f'{w}: quest codex {q["codex"]} does not exist')
        elif k == 'duo':
            ats = s.get('at') or []
            if len(ats) != 2: errs.append(f'{w}: a duo secret needs two tiles')
            for a in ats: spot(w, s.get('area'), a)
            if len(ats) == 2 and abs(ats[0][0] - ats[1][0]) + abs(ats[0][1] - ats[1][1]) < 4: errs.append(f'{w}: the two stones should be at least 4 tiles apart')
            style(f'{w}.text', s.get('text'), errs, 300)
        elif k == 'room':
            spot(w, s.get('area'), s.get('at', [0, 0]))
            n = (s.get('needs') or {}).get('codex')
            if not isinstance(n, int) or not 1 <= n <= len(codex): errs.append(f'{w}: needs.codex must be a number of entries, 1 to {len(codex)}')
            style(f'{w}.intro', s.get('intro'), errs, 220)
            items = s.get('items') or []
            if not 1 <= len(items) <= 3: errs.append(f'{w}: a room holds 1 to 3 things')
            for i, it in enumerate(items):
                style(f'{w}.items[{i}].name', it.get('name'), errs, 40)
                style(f'{w}.items[{i}].text', it.get('text'), errs, 300)
                if it.get('sprite') not in SPRITES: errs.append(f'{w}.items[{i}]: sprite must be one of {sorted(SPRITES)}')
                if it.get('codex') and it['codex'] not in ids: errs.append(f'{w}.items[{i}]: codex {it["codex"]} does not exist')
        else:
            errs.append(f'{w}: kind must be artifact, npc, duo or room')
    return errs

def main():
    files = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(P('data', 'progress', 'chapters')) if f.endswith('.json'))
    bad = 0
    for cid in files:
        errs = check(cid)
        print(('OK   ' if not errs else 'FAIL ') + cid)
        for e in errs: print('     ' + e)
        bad += len(errs)
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
