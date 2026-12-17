"""Download every game file from a test site and compare it with this folder.
   python tools/check_site.py https://name--channel-hash.web.app"""
import subprocess, sys, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

base = sys.argv[1].rstrip('/') + '/'
files = [f for f in subprocess.check_output(['git', 'ls-files'], text=True, encoding='utf-8').splitlines()
         if f.split('/')[0] in ('index.html', 'src', 'data', 'assets', 'vendor')
         and not f.endswith('.md') and '/.' not in f]

def same(f):
    try:
        with urllib.request.urlopen(base + urllib.parse.quote(f), timeout=30) as r:
            got = r.read()
    except Exception as e:
        return f'{f}: {e}'
    return None if got == open(f, 'rb').read() else f'{f}: different'

with ThreadPoolExecutor(8) as pool:
    bad = [b for b in pool.map(same, files) if b]
print(f'{len(files) - len(bad)} of {len(files)} game files match')
print('\n'.join(bad[:20]))
sys.exit(1 if bad else 0)
