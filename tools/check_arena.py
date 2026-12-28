# Knowledge Arena: proves every answer is on its textbook page and writes the
# review sheet (docs/arena-review.md) and each answer's chapter
# (data/arena/chapters.json, for the links after a dive). The textbook is never committed, so pass
# its path:  python tools/check_arena.py path/to/Textbook.pdf
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
entries = json.loads((ROOT / 'data/arena/entries.json').read_text(encoding='utf-8'))
prompts = json.loads((ROOT / 'data/arena/prompts.json').read_text(encoding='utf-8'))
RARITY = ['common', 'uncommon', 'deep']


def plain(text):
    # Join words split over two lines. The scan also reads some capital I as l.
    text = re.sub(r'(\w)-\s+(?=[a-z])', r'\1', text).replace('lvan', 'Ivan')
    text = unicodedata.normalize('NFKD', text)
    text = ''.join(c for c in text if not unicodedata.combining(c)).lower()
    text = re.sub(r"['\u2019.]", '', text)
    return re.sub(r'[^a-z0-9]+', ' ', text).strip()


def answers(q):
    return [i for r in RARITY for i in q['answers'][r]]


# The PDF page each chapter starts on, and the last page of chapter 30.
STARTS = [47, 81, 123, 143, 163, 187, 205, 227, 253, 291, 315, 339, 371, 399, 417, 447, 485, 527,
          557, 589, 615, 667, 699, 739, 771, 793, 829, 855, 887, 919]
END = 947


def chapter_at(page):
    return sum(page >= s for s in STARTS)


# An answer's chapter: where its page is, if the question is about that chapter.
# If not, the question's chapter that names it most. If none does, where its page is.
def write_chapters(book):
    text = {c: ' ' + ' '.join(plain(book[p - 1].get_text()) for p in range(STARTS[c - 1], STARTS[c] if c < 30 else END + 1)) + ' '
            for c in range(1, 31)}
    out = {}
    for q in prompts:
        homes = {}
        for i in answers(q):
            page = q.get('pages', {}).get(i, entries[i]['page'])
            home = chapter_at(page)
            if home not in q['chapters'] or page > END:
                names = {plain(n) for n in [entries[i]['name'], *entries[i]['aliases']]} - {''}
                count = {c: sum(text[c].count(f' {n}{end} ') for n in names for end in ('', 's', 'es')) for c in q['chapters']}
                best = max(q['chapters'], key=count.get)
                if count[best] or not 1 <= home <= 30 or page > END:
                    home = best
            homes[i] = home
        usual = max(sorted(set(homes.values())), key=list(homes.values()).count)
        out[q['id']] = [usual, {i: c for i, c in homes.items() if c != usual}]
    rows = [f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()]
    (ROOT / 'data/arena/chapters.json').write_text('{\n' + ',\n'.join(rows) + '\n}\n', encoding='utf-8', newline='\n')
    print('wrote data/arena/chapters.json')


bad = []
if len(sys.argv) > 1:
    import pymupdf
    book = pymupdf.open(sys.argv[1])
    cache = {}
    for q in prompts:
        for i in answers(q):
            e, n = entries[i], q.get('pages', {}).get(i, entries[i]['page'])
            if n not in cache:
                cache[n] = plain(book[n - 1].get_text())
            names = [e['name'], *e['aliases'], *[s for s, k in q.get('also', {}).items() if k == i]]
            # Whole words, give or take an ending: "Sikh" proves "Sikhism".
            found = False
            for x in map(plain, names):
                stems = [x, re.sub(r'(ism|s|y)$', '', x) if len(x) > 5 else x]
                for stem in stems:
                    found = found or re.search(r'\b' + re.escape(stem) + r'(s|es|n|ns|an|ism|ist|istic|i|ic|y)?\b', cache[n])
            if not found:
                bad.append((q['id'], e['name'], n))
    print(f'{len(bad)} answers not found on their page')
    for row in bad:
        print('  %s: %s, page %d' % row)
    write_chapters(book)

out = ['# Knowledge Arena questions', '',
       f'{len(prompts)} questions. Page numbers are pages of the textbook PDF.', '']
for q in prompts:
    out += [f"## {q['text']}", '']
    for r in RARITY:
        row = ', '.join(f"{entries[i]['name']} (p{q.get('pages', {}).get(i, entries[i]['page'])})" for i in q['answers'][r])
        out.append(f'**{r.title()}:** {row}')
        out.append('')
(ROOT / 'docs/arena-review.md').write_text('\n'.join(out), encoding='utf-8', newline='\n')
print('wrote docs/arena-review.md')
