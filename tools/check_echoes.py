"""Checks every file in data/echoes: python tools/check_echoes.py [--book Textbook.pdf]
Every question needs the textbook "page" that says it: nothing in an echo may come from outside the book.
--book opens the PDF (never commit it) and checks that each number and name in a question is on its pages,
or at least somewhere in that chapter. Walking to the people is tested by tools/shots/echoes.mjs."""
import glob, json, os, re, sys, unicodedata
errs, people, asked = [], 0, 0
BOOK = sys.argv[sys.argv.index('--book') + 1] if '--book' in sys.argv else None
OWN = set('Masha Karim'.split())  # names of made-up friends
plain = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
squash = lambda s: re.sub(r'[^a-z0-9]', '', plain(s))
# words the PDF's scanned text garbles, read by eye on the page itself
SEEN = {108: 'west chamber dozens playwrights', 195: '120,000 mantles cotton tribute surrendered'}
pages = {}
if BOOK:
    import pymupdf
    raw = [p.get_text() for p in pymupdf.open(BOOK)]
    offset = 39
    for i, text in enumerate(raw):  # the printed number is in the running head
        head = re.sub(r'\s+', ' ', text)[:140]
        m = re.match(r'\s*(\d{1,3}) Part', head) or re.match(r'.{0,8}Chapter \d+:.{5,110}?(\d{1,3})\b', head)
        if m and 25 < i - int(m[1]) < 50: offset = i - int(m[1])
        pages.setdefault(i - offset, '')
        pages[i - offset] += squash(re.sub(r'[-\u00ad]\s*\n\s*', '', text))
for p, words in SEEN.items() if BOOK else []: pages[p] = pages.get(p, '') + squash(words)
def in_book(q, who, span, right):
    """Numbers must be on the cited pages (or the ones beside them), names anywhere from there to the chapter's ends."""
    cited = [int(x) for x in re.findall(r'\d+', q['page'])]
    near = ''.join(pages.get(p, '') for c in cited for p in (c - 1, c, c + 1))
    whole = ''.join(pages.get(p, '') for p in range(span[0], span[1] + 1))
    head = re.findall('[a-z]{4,}', plain(q.get('cause') or q['term'])) or re.findall('[a-z]{3,}', plain(q.get('cause') or q['term']))
    if q.get('term') == 'ANC': head = ['africannationalcongress']
    if not any((w if len(w) > 20 else w[:6]) in near for w in head): errs.append(f'{who}: "{q.get("cause") or q["term"]}" is not on page {q["page"]}')
    century = {'16': 'seventeenth', '17': 'eighteenth', '18': 'nineteenth', '19': 'twentieth', '20': 'twentyfirst'}
    for text in [q['lead'], q['said'], q['why'], right, *q.get('wrong', [])]:
        for n in re.findall(r'\d[\d,]*\d', text):
            if re.search(n + 's', text) and n.endswith('00') and century.get(n[:2], '?') in whole: continue
            if squash(n) not in (near if text in (q['why'], right) else whole): errs.append(f'{who}: {n} is not in the book near page {q["page"]}: {text[:60]}')
        for w in re.findall(r'(?<![.!?] )(?<!^)\b[A-Z][a-z\u00c0-\u017f]{3,}', text):
            if w not in OWN and squash(w)[:max(4, len(w) - 2)] not in whole: errs.append(f'{who}: "{w}" is not in this chapter of the book: {text[:60]}')
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '..', 'data', 'echoes', '*.json'))):
    name = os.path.basename(f)
    ch = json.load(open(os.path.join(os.path.dirname(f), '..', 'chapters', name), encoding='utf-8'))
    defs, effects = {v['term']: v['definition'] for v in ch['vocab']}, {c['cause']: c for c in ch['causeEffect']}
    data = json.load(open(f, encoding='utf-8'))
    cites = [int(x) for l in data.values() for e in l for q in e['questions'] for x in re.findall(r'\d+', q.get('page', ''))]
    span = (min(cites, default=0) - 12, max(cites, default=0) + 12)
    for area, echoes in data.items():
        if area not in ch['world']['areas']: errs.append(f'{name}: no area {area}'); continue
        for e in echoes:
            people += 1
            who = f'{name} {area} {e["id"]}'
            if not ('look' in e or 'sprite' in e): errs.append(f'{who}: has no look')
            if not 3 <= len(e['questions']) <= 4: errs.append(f'{who}: needs 3 or 4 questions')
            for q in e['questions']:
                asked += 1
                if not re.fullmatch(r'\d+(, \d+)*', q.get('page', '')): errs.append(f'{who}: no textbook page for {(q.get("cause") or q["term"])[:40]}'); continue
                for k in ('lead', 'said', 'why'):
                    if not q.get(k): errs.append(f'{who}: a question has no "{k}"')
                    elif len(q[k]) > 140: errs.append(f'{who}: {k} too long ({len(q[k])}): {q[k][:40]}')
                    elif re.search('[;\u2013\u2014]', q[k]): errs.append(f'{who}: dash or semicolon in: {q[k][:40]}')
                if 'cause' in q:
                    if q['cause'] not in effects: errs.append(f'{who}: no cause "{q["cause"]}"'); continue
                    answers = [effects[q['cause']]['effect'], *effects[q['cause']].get('wrong', [])]
                else:
                    if q['term'] not in defs: errs.append(f'{who}: no term "{q["term"]}"'); continue
                    answers = [defs[q['term']], *q['wrong']]
                    if any(len(w) > 60 for w in q['wrong']): errs.append(f'{who}: wrong answer too long at {q["term"]}')
                    if max(map(len, answers[1:])) < len(answers[0]) * 0.72: errs.append(f'{who}: the right answer to {q["term"]} is much the longest')
                if BOOK: in_book(q, who, span, answers[0])
                if len(set(answers)) != 4: errs.append(f'{who}: not four different answers')
print('\n'.join(errs) or f'OK: {people} echoes, {asked} questions')
raise SystemExit(bool(errs))
