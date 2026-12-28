"""Turns downloaded ElevenMusic sounds into the game's files.

  python tools/import_sfx.py "C:/Users/mikic/Downloads/Time Rift/SFX"

Reads every "game NAME.wav" there (NAME is a key in tools/elevenmusic_sfx.json),
cuts the silence off both ends, keeps it to its planned length, and writes
assets/sfx/game/NAME.mp3 and src/core/cliplist.js. Loudness comes from
tools/sounds.html: run matchClips() there and paste it into tools/sfx_levels.json.
"""
import json, pathlib, subprocess, sys
import numpy as np
root = pathlib.Path(__file__).resolve().parent.parent
plan = json.loads((root / 'tools/elevenmusic_sfx.json').read_text())
lv = root / 'tools/sfx_levels.json'
levels = json.loads(lv.read_text()) if lv.exists() else {}
out = root / 'assets/sfx/game'
out.mkdir(parents=True, exist_ok=True)
R = 44100

def ff(args, data=None):
    return subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], input=data, capture_output=True, check=True).stdout

ONE = lambda n: n != 'typewriter' and n.startswith(('step', 'hoof', 'type', 'click', 'tick', 'hover', 'sign'))    # exactly one tap: stop before the next

def cut(a, name, size):
    """The best `size` seconds of a clip: a sound that starts out of quiet, up to where it dies away."""
    hop = R // 100
    env = np.sqrt(np.convolve(a * a, np.ones(hop) / hop, 'same')[::hop]) + 1e-9
    n, top = int(size * 100), env.max()
    best, at, soft = -1, 0, False
    whole = name != 'book' and (len(a) < R * 1.1 or (len(a) < R * 6.05 and not ONE(name)))
    if whole: best, at = 0, int(np.nonzero(env > top * 0.06)[0][0])    # made as one sound: play it from its start
    sums = np.convolve(env, np.ones(min(n, len(env))), 'full')[min(n, len(env)) - 1:]
    for i in range(0 if whole else max(1, len(env) - n // 2)):
        pre = env[max(0, i - 6):i].mean() if i else 1e-4
        now = env[i:i + 4].max()
        if now < top * 0.3 or pre > now * 0.4: continue
        score = min(now / (pre + top * 0.03), 5) * sums[i] / sums.max()
        if score > best * 1.05: best, at = score, i
    if best < 0:                      # no clean start (crowds, engines): the loudest stretch, faded in
        run = np.convolve(env, np.ones(min(n, len(env))), 'valid')
        at, soft = int(run.argmax()), True
    e = env[at:at + n]; end = len(e); pk = int(e[:max(5, n // 2)].argmax())
    if ONE(name):
        for i in range(pk + 18, len(e)):
            if e[i] > e[pk] * 0.35 and e[i] > 1.8 * e[max(pk, i - 6)]: end = i - 3; break
    alive = np.nonzero(e[:end] > e.max() * 0.03)[0]
    end = min(end, int(alive[-1]) + 4)
    x = a[max(0, at * hop - R // 100):(at + end) * hop].copy()
    f = min(len(x) // 2, int(R * (0.12 if soft else 0.003))); x[:f] *= np.linspace(0, 1, f)
    f = min(len(x) // 2, int(R * min(0.25, size * 0.2))); x[-f:] *= np.linspace(1, 0, f)
    return x, soft

# Cut by hand instead: [start, length, fade out], in seconds of the downloaded file.
CUTS = {
    'boss': [7.65, 4.0, 2.4], 'tick': [0.075, 0.072, 0.03], 'steam': [4.2, 3.0, 1.6], 'typewriter': [2.4, 3.2, 0.2],
    'jazz': [2.0, 3.4, 0.6], 'whoosh': [0, 0.5, 0.15],
}
# Made to measure from an exact description: already the right length, so only the silence in front goes.
WHOLE = set('stepStone stepWood stepSnow stepWater stepSoft sword arrow spell boom crack splash songbird goat rooster camel door blip ok pickup honor super portal arrive bossPhase thunder stepDirt tuning echoNear echoSpeak echoRemember echoFade echoKind elephant gull frog hammer gallop gong machinegun crowdRoar oar pour gulp rickshaw wisp wispGone riftStirs riftpull rift seal exit down crumble creak sail windchime wheel beep bossHurtBig bubbles'.split())
TWICE = {'siren': [3.6, 3.8]}      # start, length: played two times over, joined smoothly

def by_hand(a, name):
    fade = lambda x, n, up: x * (np.linspace(0, 1, n) if up else np.linspace(1, 0, n))
    if name in TWICE:
        at, size = (int(v * R) for v in TWICE[name])
        x, j = a[at:at + size].copy(), R // 2
        x[:j], x[-j:] = fade(x[:j], j, True), fade(x[-j:], j, False)
        out = np.zeros(2 * len(x) - j); out[:len(x)] += x; out[len(x) - j:] += x
        return out
    at, size, end = CUTS[name]
    x = a[int(at * R):int((at + size) * R)].copy()
    n = min(int(end * R), len(x)); x[-n:] = fade(x[-n:], n, False) * np.linspace(1, 0.3, n)
    n = min(int(0.003 * R), len(x)); x[:n] = fade(x[:n], n, True)
    return x

only = set(sys.argv[2:])          # names to redo; none given means all of them
loops = {}
for wav in sorted(pathlib.Path(sys.argv[1]).glob('game *.wav')):
    name = wav.stem[5:]
    if name not in plan:
        print('not in the plan:', name); continue
    size, note = plan[name][0], ''
    if only and name not in only:
        if size == 'loop': loops[name] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)], capture_output=True, text=True).stdout), 3)
        continue
    a = np.frombuffer(ff(['-i', str(wav), '-ac', '1', '-ar', str(R), '-f', 's16le', '-']), '<i2').astype(float) / 32768
    if size == 'loop':
        loops[name] = round(len(a) / R, 3)
        a = np.concatenate([a, a[:R // 2]])          # runs on a little; clips.js jumps back inside it
    elif name in CUTS or name in TWICE:
        a, note = by_hand(a, name), ' (cut by hand)'
    elif name in WHOLE:
        at = int(np.nonzero(abs(a) > abs(a).max() * 0.03)[0][0])
        a, note = a[max(0, at - R // 200):].copy(), ' (whole)'
        n = min(len(a) // 3, R // 5); a[-n:] *= np.linspace(1, 0, n)
    else:
        a, soft = cut(a, name, size)
        note = ' (no clean start)' if soft else ''
    a = a / max(1e-4, abs(a).max()) * 0.89
    ff(['-f', 's16le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '64k', str(out / f'{name}.mp3')], (a * 32767).astype('<i2').tobytes())
    print(f'{name} {len(a) / R:.2f}{note}')

rows = [f"  {p.stem}: {[levels.get(p.stem, 0.3), loops[p.stem]] if p.stem in loops else levels.get(p.stem, 0.3)}," for p in sorted(out.glob('*.mp3'))]
(root / 'src/core/cliplist.js').write_text('// Written by tools/import_sfx.py. The recorded sounds in assets/sfx/game, and how loud each plays (a looping one: [loudness, its length]).\nexport const CLIPS = {\n' + '\n'.join(rows) + '\n};\n')
