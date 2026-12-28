// Puts a hero from the SpriteLabs sheet into a boss's scene without redrawing it:
// the same sprite, turned toward the boss, lit by that scene's sun, with a shadow
// thrown across the ground and grass in front of the feet.
//
// sun: { from: [x, y] where the light comes from, shade, warm, rim, edge: [r, g, b],
//        shadow: [slide, drop] per pixel of height, grass: [colours] or none }

import { canvasTex, rng } from '../fight/paint.js';
import { heroFrame } from '../core/heroanim.js';

const FAR_LEFT = 7;   // the north-east row: seen from behind, facing the boss
const clamp = v => Math.max(0, Math.min(1, v));

export function litHero(scene, key, sheet, sun) {
  const name = key + '_lit_' + sun.id, fr = scene.textures.getFrame(sheet, heroFrame(FAR_LEFT, 0));
  const w = fr.cutWidth, h = fr.cutHeight, reach = Math.ceil(h * Math.abs(sun.shadow[0]));
  if (scene.textures.exists(name)) return { key: name, shadow: name + '_s', grass: name + '_g' };
  let solid, foot = 0;
  canvasTex(scene, name, w, h, p => {
    p.c.drawImage(fr.source.image, fr.cutX, fr.cutY, w, h, 0, 0, w, h);
    const im = p.c.getImageData(0, 0, w, h), d = im.data;
    solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const mask = Array.from({ length: w * h }, (_, i) => d[i * 4 + 3] > 128);
    // a rounded height from how deep each pixel sits inside the figure
    const deep = (x, y) => { if (!solid(x, y)) return 0; for (let r = 1; r < 5; r++) for (let a = 0; a < 12; a++) if (!solid(Math.round(x + Math.cos(a * 0.524) * r), Math.round(y + Math.sin(a * 0.524) * r))) return Math.sqrt(r); return Math.sqrt(5); };
    const raw = [], top = mask.findIndex(Boolean) / w | 0;
    for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) raw.push(deep(x, y));
    const H = (x, y) => { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i + 2, Y = y + j + 2; if (X < 0 || Y < 0 || X >= w + 4 || Y >= h + 4) continue; const k = i || j ? 1 : 2; s += raw[Y * (w + 4) + X] * k; n += k; } return s / n; };
    for (let i = 0; i < mask.length; i++) if (mask[i]) foot = i / w | 0;
    const [lx, ly] = sun.from, out = new Uint8ClampedArray(d);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (!mask[y * w + x]) continue;
      const c = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
      const slope = ((H(x - 1, y) - H(x + 1, y)) * lx + (H(x, y - 1) - H(x, y + 1)) * ly) * -1.1, k = clamp(slope), t = (y - top) / (foot - top || 1);
      const toSun = !solid(x + Math.sign(lx), y) || !solid(x + Math.sign(lx), y - 1), edge = toSun || !solid(x - Math.sign(lx), y) || !solid(x, y + 1) || !solid(x, y - 1);
      for (let q = 0; q < 3; q++) {
        let v = Math.pow(g + (c[q] - g) * 0.88, 1.1) * (sun.shade[q] + sun.warm[q] * k) * (1 - 0.18 * t);
        if (g < 0.16) v = sun.edge[q] + c[q] * 0.15;                                   // the drawn outline, no longer pure black
        if (toSun && t < 0.95) v = v * 0.3 + sun.rim[q] * (0.95 - 0.4 * t);           // the sun catches this side
        else if (edge) v = v * 0.7 + sun.edge[q] * 0.5;
        out[i + q] = clamp(v) * 255;
      }
      out[i + 3] = 255;
    }
    im.data.set(out); p.c.putImageData(im, 0, 0);
  });
  const [sx, sy] = sun.shadow;
  canvasTex(scene, name + '_s', w + reach * 2, 14, p => { for (let y = 0; y <= foot; y++) for (let x = 0; x < w; x++) if (solid(x, y)) p.R('#1a0e24', Math.round(reach + x + (foot - y) * sx), Math.round(3 + (foot - y) * sy), 1, 1); });
  canvasTex(scene, name + '_g', 30, 9, p => { if (!sun.grass) return; const r = rng(h + key.length); for (let i = 0; i < 20; i++) { const x = 5 + r() * 21, n = 2 + r() * 4, c = sun.grass[Math.floor(r() * sun.grass.length)]; for (let j = 0; j < n; j++) p.R(c, Math.round(x - j / 2), 8 - j, 1, 1); } });
  return { key: name, shadow: name + '_s', grass: name + '_g' };
}
