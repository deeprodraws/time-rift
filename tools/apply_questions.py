#!/usr/bin/env python3
"""Apply the question fixes in tools/questions/chNN.json to the chapter json.

Why: wrong answers in the game used to be picked at random, so a person sat
next to three places and you could cross them out without knowing anything.
Each overlay file tags every vocab term with a kind (wrong answers come from the
same kind first, see src/data/choices.js) and gives every cause three wrong
effects that are true facts from the same chapter of the textbook.

The overlay only touches `vocab` and `causeEffect`. Every other part of the
chapter json stays byte for byte the same, so it merges cleanly with other
branches. If someone reruns a tools/build_chNN script, run this again after.

Overlay format (all text from D's textbook, in our own words):
{
  "file": "ch10-world-economy.json",
  "vocab": { "<term exactly as now>": {"kind": "person", "definition": "optional new text",
                                         "term": "optional new name", "drop": false} },
  "add":   [ {"term": "...", "definition": "...", "kind": "..."} ],
  "causes": [ {"cause": "<cause exactly as now>", "effect": "optional new text",
               "newCause": "optional new text", "wrong": ["...", "...", "..."], "drop": false} ],
  "addCauses": [ {"cause": "...", "effect": "...", "wrong": ["...", "...", "..."]} ]
}

Usage:
  python3 tools/apply_questions.py ch10          check and write one chapter
  python3 tools/apply_questions.py --check ch10  check only, write nothing
  python3 tools/apply_questions.py all           every overlay
  python3 tools/apply_questions.py --scaffold ch10   start an overlay with every term and cause
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QDIR = os.path.join(ROOT, 'tools', 'questions')
CDIR = os.path.join(ROOT, 'data', 'chapters')
KINDS = ('person', 'group', 'place', 'battle', 'event', 'idea', 'thing', 'work', 'title')
YEAR = re.compile(r'\b(1[0-9]{3}|20[0-9]{2}|[0-9]{3,4}\s*(BCE|BC|CE|AD))\b|\b[0-9]{1,2}(st|nd|rd|th) century\b')
BAD = re.compile('[—–;]')   # no em dashes, en dashes or semicolons anywhere
MAXLEN = 75


def stem(w):
    return w.lower()[:5] if len(w) >= 5 else None


def gives_away(term, text):
    """True when a word of the term (5+ letters) shows up in its definition."""
    t = text.lower()
    for w in re.findall(r"[A-Za-z']+", term):
        s = stem(w)
        if s and s in t:
            return w
    return None


def referenced(text, chapter_file):
    """Places outside this chapter's vocab and causes that quote the text exactly."""
    hits = []
    try:
        out = subprocess.run(['grep', '-rlF', '--include=*.js', '--include=*.json', '"' + text + '"', 'src', 'data'],
                             cwd=ROOT, capture_output=True, text=True).stdout.split()
        out += subprocess.run(['grep', '-rlF', '--include=*.js', "'" + text + "'", 'src'],
                              cwd=ROOT, capture_output=True, text=True).stdout.split()
    except Exception:
        return hits
    for f in out:
        if f.endswith(chapter_file):
            raw = open(os.path.join(ROOT, f)).read()
            if raw.count('"' + text + '"') > 1:   # used somewhere besides the vocab list
                hits.append(f + ' (twice)')
        else:
            hits.append(f)
    return sorted(set(hits))


def load(name):
    path = name if name.endswith('.json') and os.path.exists(name) else os.path.join(QDIR, name + '.json')
    return path, json.load(open(path))


def apply(ov, write):
    errs, warns = [], []
    cfile = ov['file']
    cpath = os.path.join(CDIR, cfile)
    raw = open(cpath).read()
    ch = json.loads(raw)
    vocab, causes = ch.get('vocab', []), ch.get('causeEffect', [])
    if vocab and all(v.get('kind') for v in vocab) and causes and all(len(c.get('wrong', [])) == 3 for c in causes):
        warns.append('already applied (every term has a kind and every cause has 3 wrong effects), skipped')
        return errs, warns, False

    def text_ok(where, s):
        if BAD.search(s):
            errs.append(f'{where}: no dashes or semicolons: {s}')
        if s != s.strip() or '  ' in s:
            errs.append(f'{where}: extra spaces: {s!r}')

    # ---- vocab
    ovv = ov.get('vocab', {})
    names = [v['term'] for v in vocab]
    for t in ovv:
        if t not in names:
            errs.append(f'vocab overlay names a term that is not in the chapter: {t}')
    new_vocab = []
    for v in vocab:
        o = ovv.get(v['term'])
        if o is None:
            errs.append(f'term has no overlay entry (give it a kind): {v["term"]}')
            new_vocab.append(dict(v))
            continue
        if o.get('drop'):
            refs = referenced(v['term'], cfile)
            if refs:
                errs.append(f'cannot drop {v["term"]}: quoted in {refs}')
            continue
        term = o.get('term', v['term'])
        if term != v['term']:
            refs = referenced(v['term'], cfile)
            if refs:
                errs.append(f'cannot rename {v["term"]}: quoted in {refs}')
        e = {'term': term, 'definition': o.get('definition', v['definition']), 'kind': o.get('kind')}
        new_vocab.append(e)
    for a in ov.get('add', []):
        new_vocab.append({'term': a['term'], 'definition': a['definition'], 'kind': a.get('kind')})
    seen = set()
    for e in new_vocab:
        where = f'vocab {e["term"]}'
        if e['kind'] not in KINDS:
            errs.append(f'{where}: kind must be one of {KINDS}, got {e["kind"]}')
        if e['term'].lower() in seen:
            errs.append(f'{where}: term listed twice')
        seen.add(e['term'].lower())
        text_ok(where, e['term']); text_ok(where, e['definition'])
        if YEAR.search(e['definition']):
            errs.append(f'{where}: take the year out of the definition: {e["definition"]}')
        g = gives_away(e['term'], e['definition'])
        if g:
            errs.append(f'{where}: the definition gives the term away ("{g}"): {e["definition"]}')
        if len(e['definition']) > MAXLEN:
            errs.append(f'{where}: definition over {MAXLEN} letters ({len(e["definition"])})')
    from collections import Counter
    kc = Counter(e['kind'] for e in new_vocab)
    for k, n in kc.items():
        if n < 4:
            warns.append(f'only {n} term(s) of kind {k}: wrong options will come from other kinds')
    # definitions much longer than the rest of their kind stand out
    for k in kc:
        ls = sorted(len(e['definition']) for e in new_vocab if e['kind'] == k)
        if len(ls) >= 4:
            med = ls[len(ls) // 2]
            for e in new_vocab:
                if e['kind'] == k and len(e['definition']) > med * 1.6 and len(e['definition']) - med > 18:
                    warns.append(f'vocab {e["term"]}: definition much longer than others of its kind ({len(e["definition"])} vs {med})')

    # ---- causes
    ovc = ov.get('causes', [])
    byc = {c['cause']: c for c in ovc}
    for c in ovc:
        if c['cause'] not in [x['cause'] for x in causes]:
            errs.append(f'cause overlay names a cause that is not in the chapter: {c["cause"]}')
    new_causes = []
    for c in causes:
        o = byc.get(c['cause'])
        if o is None:
            errs.append(f'cause has no overlay entry (give it 3 wrong effects): {c["cause"]}')
            new_causes.append(dict(c))
            continue
        if o.get('drop'):
            continue
        new_causes.append({'cause': o.get('newCause', c['cause']), 'effect': o.get('effect', c['effect']),
                           'wrong': o.get('wrong', [])})
    for a in ov.get('addCauses', []):
        new_causes.append({'cause': a['cause'], 'effect': a['effect'], 'wrong': a.get('wrong', [])})
    all_effects = {c['effect'].lower() for c in new_causes}
    for c in new_causes:
        where = f'cause "{c["cause"]}"'
        text_ok(where, c['cause']); text_ok(where, c['effect'])
        w = c['wrong']
        if len(w) != 3:
            errs.append(f'{where}: needs exactly 3 wrong effects, has {len(w)}')
        if len({x.lower() for x in w} | {c['effect'].lower()}) != len(w) + 1:
            errs.append(f'{where}: a wrong effect repeats or matches the right one')
        for x in w:
            text_ok(where, x)
            if len(x) > MAXLEN:
                errs.append(f'{where}: wrong effect over {MAXLEN} letters: {x}')
        if len(c['effect']) > MAXLEN:
            errs.append(f'{where}: effect over {MAXLEN} letters: {c["effect"]}')
        if w and len(c['effect']) > max(len(x) for x in w) + 15:
            warns.append(f'{where}: right effect is much longer than every wrong one')
        if YEAR.search(c['effect']) or any(YEAR.search(x) for x in w):
            errs.append(f'{where}: no years in effects')
        for x in w:
            if x.lower() in all_effects:
                warns.append(f'{where}: wrong effect "{x}" is the right effect of another cause (fine only if it truly does not follow from this cause)')

    if errs:
        return errs, warns, False
    ch['vocab'] = new_vocab
    ch['causeEffect'] = new_causes
    out = json.dumps(ch, indent=1, ensure_ascii=False) + ('\n' if raw.endswith('\n') else '')
    if write and out != raw:
        open(cpath, 'w').write(out)
    return errs, warns, out != raw


def scaffold(n):
    """Write a starting overlay for chapter n (like ch10) with every term and cause listed."""
    idx = json.load(open(os.path.join(CDIR, 'index.json')))['chapters']
    num = int(n[2:])
    f = next(c['file'] for c in idx if c.get('number') == num or c['file'].startswith(n + '-'))
    ch = json.load(open(os.path.join(CDIR, f)))
    ov = {'file': f,
          'vocab': {v['term']: {'kind': v.get('kind', ''), 'definition': v['definition']} for v in ch['vocab']},
          'add': [],
          'causes': [{'cause': c['cause'], 'effect': c['effect'], 'wrong': c.get('wrong', [])} for c in ch['causeEffect']],
          'addCauses': []}
    os.makedirs(QDIR, exist_ok=True)
    path = os.path.join(QDIR, n + '.json')
    if os.path.exists(path):
        print('exists, not overwritten:', path); return
    open(path, 'w').write(json.dumps(ov, indent=1, ensure_ascii=False) + '\n')
    print('wrote', path)


def main(argv):
    if argv and argv[0] == '--scaffold':
        for n in argv[1:]:
            scaffold(n)
        return 0
    write = '--check' not in argv
    names = [a for a in argv if not a.startswith('--')]
    if names == ['all']:
        names = sorted(f[:-5] for f in os.listdir(QDIR) if f.endswith('.json'))
    bad = 0
    for n in names:
        path, ov = load(n)
        errs, warns, changed = apply(ov, write)
        for w in warns:
            print(f'  warn {n}: {w}')
        for e in errs:
            print(f'  ERROR {n}: {e}')
        if errs:
            bad += 1
            print(f'FAIL {n}: {len(errs)} error(s), nothing written')
        else:
            print(f'OK {n}: {"would change" if not write else "wrote"} {ov["file"]}' if changed else f'OK {n}: no change')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
