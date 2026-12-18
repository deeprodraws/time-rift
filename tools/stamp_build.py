"""Write src/build.js before putting the game on the test site.
   python tools/stamp_build.py tools/build_notes.json"""
import json, subprocess, sys

git = lambda *a: subprocess.check_output(['git', *a], text=True).strip()
notes = json.load(open(sys.argv[1], encoding='utf-8'))
info = {'commit': git('rev-parse', '--short', 'HEAD'),
        'date': git('log', '-1', '--format=%cd', '--date=format:%b %d %H:%M'),
        'has': notes['has'], 'missing': notes['missing']}
with open('src/build.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Written by tools/stamp_build.py.\nexport default ' + json.dumps(info, indent=1) + ';\n')
print(info['commit'], info['date'])
