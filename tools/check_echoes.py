"""Checks every file in data/echoes: python tools/check_echoes.py (walking to them is tested by tools/shots/echoes.mjs)."""
import glob, json, os, re
errs, people, asked = [], 0, 0
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '..', 'data', 'echoes', '*.json'))):
    name = os.path.basename(f)
    ch = json.load(open(os.path.join(os.path.dirname(f), '..', 'chapters', name), encoding='utf-8'))
    defs, effects = {v['term']: v['definition'] for v in ch['vocab']}, {c['cause']: c for c in ch['causeEffect']}
    for area, echoes in json.load(open(f, encoding='utf-8')).items():
        if area not in ch['world']['areas']: errs.append(f'{name}: no area {area}'); continue
        for e in echoes:
            people += 1
            who = f'{name} {area} {e["id"]}'
            if not ('look' in e or 'sprite' in e): errs.append(f'{who}: has no look')
            if not 3 <= len(e['questions']) <= 4: errs.append(f'{who}: needs 3 or 4 questions')
            for q in e['questions']:
                asked += 1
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
                if len(set(answers)) != 4: errs.append(f'{who}: not four different answers')
print('\n'.join(errs) or f'OK: {people} echoes, {asked} questions')
raise SystemExit(bool(errs))
