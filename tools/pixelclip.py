"""Turn a generated video clip into a pixel-art animation for the game.

    python tools/pixelclip.py tools/clips/mill.mp4 ch17-mill
    python tools/pixelclip.py clip.mp4 name --fps 8 --colors 24 --size 480x270 --seconds 4

Steps (all on this computer, nothing is uploaded):
  1. ffmpeg cuts the clip into frames at a low frame rate (default 10 per second).
  2. Each frame is shrunk to the game size with an area filter, so every pixel is
     an average and the picture comes out chunky and clean.
  3. One palette is chosen for the WHOLE clip (or taken from --palette, a PNG of
     the chapter's colours), so colours never change between frames.
  4. Calm pixels: a pixel keeps last frame's colour unless it changed clearly.
     This is what removes the shimmer AI video usually has.
  5. Writes assets/clips/<name>/sheet.png (all frames in a grid, 4096 px wide at
     most), clip.json (size, fps, frames, columns) and preview.gif.

Needs ffmpeg on PATH, plus Pillow and numpy. Play it with tools/clip.html?name=<name>.
"""
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def cut_frames(src, out, fps, seconds, w, h):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(src)]
    if seconds:
        cmd += ['-t', str(seconds)]
    # cover the frame without stretching: scale up to fill, crop the extra
    vf = f'fps={fps},scale={w}:{h}:force_original_aspect_ratio=increase:flags=area,crop={w}:{h}'
    subprocess.run(cmd + ['-vf', vf, str(out / 'f%04d.png')], check=True)
    return sorted(out.glob('f*.png'))


def build_palette(frames, colors, palette_png):
    if palette_png:
        pal = Image.open(palette_png).convert('RGB')
        q = pal.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        return q
    # a contact sheet of the whole clip, so rare colours (fire, lamps) are kept (octree keeps small bright areas that median cut washes out)
    step = max(1, len(frames) // 12)
    pick = [Image.open(f).convert('RGB') for f in frames[::step]]
    w, h = pick[0].size
    sheet = Image.new('RGB', (w, h * len(pick)))
    for i, im in enumerate(pick):
        sheet.paste(im, (0, i * h))
    return sheet.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('clip')
    ap.add_argument('name')
    ap.add_argument('--fps', type=int, default=10)
    ap.add_argument('--colors', type=int, default=40)
    ap.add_argument('--size', default='480x270')
    ap.add_argument('--seconds', type=float, default=0, help='only use this much of the clip')
    ap.add_argument('--palette', help='PNG whose colours become the palette (a chapter picture)')
    ap.add_argument('--calm', type=float, default=14, help='how different a pixel must get before it changes (0 off)')
    ap.add_argument('--pingpong', action='store_true', help='play forward then backward so it loops smoothly')
    a = ap.parse_args()
    w, h = (int(x) for x in a.size.lower().split('x'))
    if shutil.which('ffmpeg') is None:
        sys.exit('ffmpeg not found on PATH')

    out_dir = ROOT / 'assets' / 'clips' / a.name
    out_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        frames = cut_frames(a.clip, Path(tmp), a.fps, a.seconds, w, h)
        if not frames:
            sys.exit('no frames came out of that clip')
        pal = build_palette(frames, a.colors, a.palette)
        rgb = np.array(pal.getpalette()[:a.colors * 3], dtype=np.int16).reshape(-1, 3)
        done, prev = [], None
        for f in frames:
            im = Image.open(f).convert('RGB')
            idx = np.array(im.quantize(palette=pal, dither=Image.Dither.NONE))
            if prev is not None and a.calm > 0:
                # keep last frame's colour where the real change is small
                now = np.array(im, dtype=np.int16)
                gap = np.abs(now - rgb[prev]).sum(axis=2)
                idx = np.where(gap < a.calm * 3, prev, idx)
            done.append(idx.astype(np.uint8))
            prev = idx
        if a.pingpong and len(done) > 2:
            done += done[-2:0:-1]

    n = len(done)
    cols = max(1, 4096 // w)
    rows = -(-n // cols)
    if rows * h > 4096:
        sys.exit(f'{n} frames at {w}x{h} is too many for one sheet. Use --fps lower, --seconds shorter or --size smaller.')
    sheet = Image.new('P', (cols * w, rows * h))
    sheet.putpalette(pal.getpalette())
    for i, idx in enumerate(done):
        tile = Image.fromarray(idx, 'P')
        tile.putpalette(pal.getpalette())
        sheet.paste(tile, ((i % cols) * w, (i // cols) * h))
    sheet.save(out_dir / 'sheet.png', optimize=True)
    gif = []
    for idx in done:
        t = Image.fromarray(idx, 'P'); t.putpalette(pal.getpalette()); gif.append(t.convert('RGB').resize((w * 2, h * 2), Image.NEAREST))
    gif[0].save(out_dir / 'preview.gif', save_all=True, append_images=gif[1:], duration=int(1000 / a.fps), loop=0)
    meta = {'w': w, 'h': h, 'fps': a.fps, 'frames': n, 'cols': cols, 'colors': a.colors}
    (out_dir / 'clip.json').write_text(json.dumps(meta))
    kb = (out_dir / 'sheet.png').stat().st_size // 1024
    print(f'{n} frames, {w}x{h}, {a.fps} fps, {a.colors} colours, sheet {kb} KB -> {out_dir.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
