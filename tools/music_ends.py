# Measures how every recorded track ends and writes src/core/loopends.js.
# Run it from the repo root after adding a track:  python tools/music_ends.py
# Needs ffmpeg on the PATH.
import array, glob, math, subprocess

RATE = 8000
QUIET_END = 8      # ending this many dB under the whole track counts as quiet
SILENT = -45       # dB: below this there is nothing left to hear


def db(x):
    return 20 * math.log10(max(1e-9, math.sqrt(sum(v * v for v in x) / max(1, len(x))) / 32768))


def measure(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE),
                          '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = array.array('h', raw)
    step = RATE // 4
    win = [db(a[i:i + step]) for i in range(0, len(a), step)]
    whole = db(a)
    end = (max(i for i, v in enumerate(win) if v > SILENT) + 1) / 4
    tail = db(a[int((end - 2) * RATE):int(end * RATE)])
    if tail - whole > -QUIET_END:
        return 'gap', min(end, len(a) / RATE)
    # Quiet ending: start fading where the music drops away, so a long hushed
    # tail is not sat through.
    loud = (max(i for i, v in enumerate(win) if v > whole - 10) + 1) / 4
    return 'fade', max(0, min(loud, end - 3))


rows = []
for f in sorted(glob.glob('assets/music/**/*.mp3', recursive=True)):
    kind, at = measure(f)
    f = f.replace('\\', '/')
    rows.append(f"  '{f}': {{ {kind}: {at:.2f} }}")
    print(f'{kind:4s} {at:7.2f}  {f}')

with open('src/core/loopends.js', 'w', encoding='utf-8', newline='\n') as out:
    out.write('''// Written by tools/music_ends.py, do not edit by hand. How each recorded track
// ends, in seconds into the file:
//   fade: the ending is quiet. Fade out from here, then start again.
//   gap:  the ending is loud. Let it finish here, rest, then start again.

export const LOOP_ENDS = {
''' + ',\n'.join(rows) + '\n};\n')
