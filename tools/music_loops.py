# Finds a loop inside every walking and boss recording and writes
# src/core/looppoints.js. Cutscene (story) files are left out.
# Run it from the repo root after adding a track:  python tools/music_loops.py
# Needs librosa and ffmpeg.
import glob
import librosa
import numpy as np


def find(path):
    sr, hop, W = 48000, 512, 8
    m = librosa.load(path, sr=sr, mono=True)[0]
    beats = librosa.beat.beat_track(y=m, sr=sr, hop_length=hop)[1]
    C = librosa.feature.chroma_cqt(y=m, sr=sr, hop_length=hop)
    M = librosa.feature.mfcc(y=m, sr=sr, hop_length=hop, n_mfcc=20)[1:]
    M = (M - M.mean(1, keepdims=True)) / M.std(1, keepdims=True)
    F = np.vstack([librosa.util.normalize(C, axis=0) * 2, librosa.util.normalize(M, axis=0) * 2])
    B = librosa.util.sync(F, beats, aggregate=np.median)[:, 1:len(beats)]
    B = B / (np.linalg.norm(B, axis=0) + 1e-9)
    t = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
    dur = len(m) / sr
    cand = []
    for a in range(W, len(t) - W):
        if t[a] > 45:
            break
        for b in range(a + 32, len(t) - W):
            if t[b] - t[a] < 50 or t[b] > dur - 6:
                continue
            s = np.mean(np.sum(B[:, a - W:a + W] * B[:, b - W:b + W], axis=0))
            cand.append((s + 0.0006 * (t[b] - t[a]), s, a, b))
    _, sim, a, b = max(cand)
    # line the two waveforms up to the sample
    A, E = int(t[a] * sr), int(t[b] * sr)
    n, lag = int(0.25 * sr), int(0.06 * sr)
    ref = m[A - n // 2:A + n // 2]
    seg = m[E - n // 2 - lag:E + n // 2 + lag]
    cc = np.correlate(seg, ref, 'valid') / (np.sqrt(np.convolve(seg**2, np.ones(len(ref)), 'valid')) + 1e-9)
    E += int(cc.argmax()) - lag
    return A / sr, E / sr, sim


rows = []
for f in sorted(glob.glob('assets/music/**/*.mp3', recursive=True)):
    f = f.replace('\\', '/')
    if 'story' in f.rsplit('/', 1)[-1]:
        continue
    start, end, sim = find(f)
    rows.append(f"  '{f}': [{start:.3f}, {end:.3f}]")
    print(f'{start:8.3f} {end:8.3f}  match {sim:.2f}  {f}', flush=True)

with open('src/core/looppoints.js', 'w', encoding='utf-8', newline='\n') as out:
    out.write('''// Written by tools/music_loops.py, do not edit by hand. Walking and boss
// recordings: [loop start, loop end] in seconds into the file.

export const LOOP_POINTS = {
''' + ',\n'.join(rows) + '\n};\n')
