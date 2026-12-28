# Finds a loop inside every minigame track and writes src/minigames/party/tunepoints.js.
# The search is the one in tools/music_loops.py (branch all-together). Run from the repo root:  python tools/minigame_loops.py
import glob, os, subprocess
from concurrent.futures import ProcessPoolExecutor

def source():
    if os.path.exists('tools/music_loops.py'):
        s = open('tools/music_loops.py', encoding='utf-8').read()
    else:
        s = subprocess.run(['git', 'show', 'all-together:tools/music_loops.py'], capture_output=True, check=True).stdout.decode('utf-8')
    return s[:s.index('\nrows = []')]

def one(f):
    g = {}
    exec(source(), g)
    a, e, sim = g['find'](f)
    return f.replace('\\', '/'), a, e, float(sim)

if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex:
        rows = list(ex.map(one, sorted(glob.glob('assets/music/minigames/*.mp3'))))
    for f, a, e, sim in rows:
        print(f'{a:8.3f} {e:8.3f}  match {sim:.2f}  {f}')
    with open('src/minigames/party/tunepoints.js', 'w', encoding='utf-8', newline='\n') as out:
        out.write('// Written by tools/minigame_loops.py, do not edit by hand. [loop start, loop end] in seconds into the file.\nexport const TUNE_POINTS = {\n'
                  + ',\n'.join(f"  '{f}': [{a:.3f}, {e:.3f}]" for f, a, e, _ in rows) + '\n};\n')
