// Pictures for the party games: the sky each arena floats in, the slabs of land
// people stand on, portals, crates and shards. Everything is painted once into a
// texture, so a frame only moves pictures around.
import { painter as makePainter, canvasTex, paintSky, rng, sh, mixc, num, LINE } from '../../fight/paint.js';
import { themeOf, LAYER_H } from '../../fight/themes.js';
import { ensureFx } from '../../fight/stage.js';
import { W, H } from '../../config.js';

// Which painted land each chapter's arena was torn out of.
const LAND = {
  1: 'cave', 3: 'steppe', 4: 'paddy', 6: 'gunpowder_plain', 7: 'savanna', 8: 'mesoamerica', 9: 'sea', 10: 'sea',
  11: 'gunpowder_plain', 12: 'andes', 13: 'jungle', 14: 'steppe', 15: 'gunpowder_plain', 16: 'paddy', 17: 'mine', 18: 'savanna',
  19: 'andes', 20: 'savanna', 21: 'steppe', 22: 'gunpowder_plain', 23: 'mine', 24: 'gunpowder_plain', 25: 'sea', 26: 'steppe',
  27: 'jungle', 28: 'savanna', 29: 'paddy', 30: 'andes',
};
// Slab colours: [top, lit edge, seam, cliff, deep cliff]
const SOIL = {
  cave: ['#8a6a58', '#b8937a', '#5e4438', '#4a342e', '#2c1e20'],
  steppe: ['#8f9a58', '#bcc57c', '#66703c', '#6a5236', '#3a2a28'],
  paddy: ['#6f9a5e', '#a3c987', '#4c7242', '#6a5038', '#36292c'],
  savanna: ['#c79a52', '#ecc683', '#96703a', '#7e5230', '#472c24'],
  mesoamerica: ['#a39a78', '#d2c9a2', '#766d52', '#5f5540', '#352e2a'],
  mine: ['#85807e', '#b3aca6', '#5d5859', '#4c4648', '#2a2630'],
  andes: ['#9aa06c', '#c8cd96', '#6f754a', '#6d5a44', '#3c3030'],
  sea: ['#d8bd84', '#f6e3b2', '#a88c58', '#86643f', '#4a3630'],
  jungle: ['#6a9450', '#a0c678', '#476c36', '#5e4830', '#302624'],
  gunpowder_plain: ['#a08a5e', '#cfb988', '#75633f', '#624a34', '#362826'],
  rift: ['#7a62a8', '#ab92dc', '#54417c', '#40305f', '#221838'],
};
export const landOf = chapter => LAND[chapter] || 'rift';
export const soilOf = land => SOIL[land] || SOIL.rift;

// The sky, with the chapter's own hills on the horizon and cloud banks below:
// the arena hangs in the air, so anything that falls drops into cloud.
export function paintBackdrop(S, land) {
  ensureFx(S);
  const th = themeOf(land), key = 'pt_sky_' + land;
  canvasTex(S, key, W, H, (p, w, h) => {
    const dusk = c => mixc(c, '#2a1a4a', 0.26);
    paintSky(p, w, h, dusk(th.sky[0]), dusk(th.sky[1]), 22);
    // the rift itself: a pale tear of light behind everything
    for (let i = 7; i > 0; i--) p.E('#c9a8ff', 240, 96, 34 + i * 26, 6 + i * 9, 0.035);
    const c = document.createElement('canvas'); c.width = w; c.height = LAYER_H;
    const q = c.getContext('2d');
    const layer = (paint, seed, y, a, tint, k) => {
      q.clearRect(0, 0, w, LAYER_H);
      const P2 = makePainter(q); paint(P2, w, LAYER_H, rng(seed));
      q.globalCompositeOperation = 'source-atop'; q.globalAlpha = k; q.fillStyle = tint; q.fillRect(0, 0, w, LAYER_H);
      q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
      p.c.globalAlpha = a; p.c.drawImage(c, 0, y); p.c.globalAlpha = 1;
    };
    if (land !== 'cave') {
      layer(th.far, 3, 44, 0.85, dusk(th.sky[1]), 0.45);
      layer(th.mid, 5, 62, 0.9, '#2a1a4a', 0.4);
    }
    // the lower half sinks into a sea of cloud
    const r = rng(23), lo = dusk(th.sky[1]);
    for (let b = 0; b < 6; b++) {
      const y = 150 + b * 22, col = mixc(mixc(lo, '#fff0e0', 0.34 - b * 0.03), '#3a2866', b * 0.13);
      p.R(col, 0, y + 6, w, h);
      for (let x = -10; x < w + 20; x += 13 + r() * 16) { const s = 10 + r() * 17; p.E(col, x, y + 8, s, s * 0.5); p.E(mixc(col, '#ffffff', 0.13), x - 2, y + 6 - s * 0.06, s * 0.76, s * 0.34); p.E(col, x + 1, y + 9, s * 0.8, s * 0.36); }
    }
    for (let y = 0; y < 26; y += 2) p.A('#120a20', 0.5 * (1 - y / 26), 0, y, w, 2);
  });
  return key;
}

// A slab of land seen from above and a little in front: top face w by h, with a
// broken cliff hanging under it. o.look: '' | 'good' | 'bad'
export const CLIFF = 26;
export function slab(S, land, w, h, look = '', seed = 1) {
  const key = `pt_slab_${land}_${w}_${h}_${look}_${seed}`;
  return canvasTex(S, key, w + 2, h + CLIFF + 2, p => {
    let [top, lit, seam, cliff, deep] = soilOf(land);
    if (look === 'good') { top = mixc(top, '#7dff9a', 0.42); lit = '#d8ffd8'; seam = mixc(seam, '#2a8a4a', 0.5); }
    if (look === 'bad') { top = mixc(top, '#7a2030', 0.5); lit = mixc(lit, '#c04848', 0.5); seam = '#3a1420'; }
    const r = rng(seed * 97 + w + h), x0 = 1, y0 = 1;
    // hanging rock, ragged along the bottom
    let d = CLIFF * 0.7;
    for (let x = 0; x < w; x++) {
      const e = Math.min(x, w - 1 - x);
      d += (r() - 0.5) * 5; d = Math.max(9, Math.min(CLIFF - 3, d));
      const len = Math.round(Math.min(d, 6 + e * 1.6));
      p.R(LINE, x0 + x, y0 + h, 1, len + 1);
      p.R(cliff, x0 + x, y0 + h, 1, len);
      p.R(deep, x0 + x, y0 + h + Math.round(len * 0.55), 1, len - Math.round(len * 0.55));
      if (r() < 0.12) p.R(sh(cliff, 0.5), x0 + x, y0 + h + 3 + r() * 5, 2, 1);
    }
    // the top face
    p.R(LINE, x0, y0 - 1, w, 1); p.R(LINE, 0, y0, 1, h); p.R(LINE, x0 + w, y0, 1, h);
    p.R(top, x0, y0, w, h);
    for (let i = 0; i < w * h / 46; i++) p.R(sh(top, r() < 0.5 ? -0.16 : 0.18), x0 + 2 + r() * (w - 6), y0 + 2 + r() * (h - 4), 1 + r() * 3, 1);
    for (let i = 0; i < w * h / 700; i++) { const x = x0 + 5 + r() * (w - 12), y = y0 + 5 + r() * (h - 12); p.R(seam, x, y + 2, 4, 1); p.R(lit, x, y + 1, 4, 1); p.R(lit, x + 1, y, 2, 1); }
    p.R(lit, x0, y0, w, 1); p.R(lit, x0, y0, 1, h); p.R(seam, x0 + w - 1, y0 + 1, 1, h - 1);
    p.R(lit, x0, y0 + h - 2, w, 1); p.R(seam, x0, y0 + h - 1, w, 1);
  });
}

// A paper label. Kept separate from its text, so the words stay sharp.
export function plate(S, w, h, tone = 'paper') {
  const T = { paper: ['#f6e8c6', '#fff8e2', '#c8ac78'], dark: ['#2a1c3c', '#4a3566', '#160e24'], gold: ['#ffd968', '#fff2b0', '#c8902e'], green: ['#bff0b0', '#ecffe0', '#5aa85a'], red: ['#f0a8a0', '#ffd8d0', '#a84848'] }[tone];
  return canvasTex(S, `pt_plate_${w}_${h}_${tone}`, w + 2, h + 4, p => {
    p.A('#120a18', 0.35, 2, 3, w, h + 1);
    p.R(LINE, 1, 0, w, h + 2); p.R(LINE, 0, 1, w + 2, h);
    p.R(T[0], 1, 1, w, h); p.R(T[1], 1, 1, w, 1); p.R(T[2], 1, h, w, 1);
  });
}

export function paintProps(S) {
  canvasTex(S, 'pt_crate', 20, 20, p => {
    p.R(LINE, 0, 1, 20, 18); p.R('#a8743e', 1, 2, 18, 16); p.R('#d8a462', 1, 2, 18, 6); p.R('#ecc48a', 1, 2, 18, 1);
    p.R('#6e4526', 1, 8, 18, 1); p.R('#6e4526', 1, 13, 18, 1); p.R('#7e5430', 1, 17, 18, 1);
    for (const x of [2, 15]) { p.R('#8a5a30', x, 8, 3, 10); p.R('#c08a50', x, 8, 1, 10); }
    p.R('#f6e8c6', 7, 9, 6, 6); p.R('#8a5cc8', 9, 10, 2, 4);
  });
  canvasTex(S, 'pt_crate_gold', 20, 20, p => {
    p.R(LINE, 0, 1, 20, 18); p.R('#d8982e', 1, 2, 18, 16); p.R('#ffd968', 1, 2, 18, 6); p.R('#fff6c0', 1, 2, 18, 1);
    p.R('#9a6420', 1, 8, 18, 1); p.R('#9a6420', 1, 17, 18, 1);
    for (const x of [2, 15]) { p.R('#b87a24', x, 8, 3, 10); p.R('#ffe48a', x, 8, 1, 10); }
    p.P('#fff6c0', [[10, 8], [12, 11], [15, 12], [12, 14], [10, 17], [8, 14], [5, 12], [8, 11]]);
  });
  canvasTex(S, 'pt_boulder', 26, 26, p => {
    p.E(LINE, 13, 13, 13, 13); p.E('#6d6478', 13, 13, 12, 12); p.E('#8f869a', 11, 10, 8.5, 8); p.E('#b0a8b8', 9, 7.5, 4.5, 3.5);
    p.R('#4a4256', 14, 14, 6, 1); p.R('#4a4256', 17, 15, 1, 4); p.R('#4a4256', 6, 16, 4, 1); p.R('#4a4256', 9, 17, 1, 3); p.R('#4a4256', 18, 7, 3, 1);
  });
  canvasTex(S, 'pt_shadow', 22, 8, p => { p.E('#120a18', 11, 4, 11, 4, 0.22); p.E('#120a18', 11, 4, 8.5, 3, 0.28); });
  canvasTex(S, 'pt_crown', 13, 9, p => { p.P(LINE, [[0, 0], [3, 4], [6.5, 0], [10, 4], [13, 0], [13, 9], [0, 9]]); p.R('#ffd75e', 1, 3, 1, 5); p.R('#ffd75e', 2, 5, 9, 3); p.R('#ffd75e', 6, 2, 1, 3); p.R('#ffd75e', 11, 3, 1, 5); p.R('#fff2b0', 2, 5, 9, 1); p.R('#e35d5d', 6, 6, 1, 1); });
  canvasTex(S, 'pt_puff', 9, 9, p => { p.E('#ffffff', 4.5, 4.5, 4.5, 4.5, 0.55); p.E('#ffffff', 4, 4, 3, 3, 0.7); });
  canvasTex(S, 'pt_px', 2, 2, p => p.R('#ffffff', 0, 0, 2, 2));
  canvasTex(S, 'pt_star', 9, 9, p => p.P('#ffffff', [[4.5, 0], [5.8, 3.2], [9, 4.5], [5.8, 5.8], [4.5, 9], [3.2, 5.8], [0, 4.5], [3.2, 3.2]]));
  canvasTex(S, 'pt_heart', 9, 8, p => { p.R(LINE, 1, 0, 3, 1); p.R(LINE, 5, 0, 3, 1); p.R(LINE, 0, 1, 9, 3); p.P(LINE, [[0, 4], [9, 4], [5, 8], [4, 8]]); p.R('#ff5a6a', 1, 1, 3, 3); p.R('#ff5a6a', 5, 1, 3, 3); p.R('#ff5a6a', 2, 3, 5, 2); p.R('#ff5a6a', 3, 5, 3, 1); p.R('#ff5a6a', 4, 6, 1, 1); p.R('#ffc0c0', 2, 1, 1, 1); });
  canvasTex(S, 'pt_arrow', 14, 12, p => { p.P(LINE, [[0, 0], [14, 0], [7, 12]]); p.P('#ffd75e', [[2.5, 1.5], [11.5, 1.5], [7, 9.5]]); });
}

// A stone ring standing on the ground with a swirl of light inside.
// Three frames of swirl, so it turns.
export const PORTAL_W = 62, PORTAL_H = 58;
export function portalTex(S, col, i) {
  for (let f = 0; f < 4; f++) canvasTex(S, `pt_portal_${i}_${f}`, PORTAL_W, PORTAL_H, p => {
    const cx = 31, cy = 28;
    p.E('#120a18', cx, 54, 30, 4, 0.4);
    p.E(LINE, cx, cy, 30, 27.5); p.E('#8d8496', cx, cy, 29, 26.5); p.E('#c4bccb', cx - 1, cy - 1.5, 27.5, 24.5); p.E('#8d8496', cx, cy, 26.5, 24);
    for (let a = 0; a < 14; a++) { const t = a / 14 * Math.PI * 2 + 0.2; p.R('#554d60', cx + Math.cos(t) * 26.5 - 1, cy + Math.sin(t) * 24 - 1, 2, 3); }
    p.E(LINE, cx, cy, 24, 21.5); p.E(sh(col, -1.1), cx, cy, 23, 20.5); p.E(sh(col, -0.5), cx, cy, 20, 17.5);
    for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 46; k++) {
      const q = k / 46, t = arm * 2.094 + q * 4.6 + f * 0.5236, rad = 21 * (1 - q * 0.92);
      const x = cx + Math.cos(t) * rad, y = cy + Math.sin(t) * rad * 0.88;
      p.R(q > 0.65 ? '#ffffff' : q > 0.35 ? mixc(col, '#ffffff', 0.5) : col, x - 1, y - 1, q > 0.5 ? 2 : 3, 2);
    }
    p.E('#ffffff', cx, cy, 3.5, 3);
    p.R(LINE, cx - 26, 48, 12, 8); p.R('#a59cae', cx - 25, 49, 10, 6); p.R('#d6cfdb', cx - 25, 49, 10, 1);
    p.R(LINE, cx + 14, 48, 12, 8); p.R('#a59cae', cx + 15, 49, 10, 6); p.R('#d6cfdb', cx + 15, 49, 10, 1);
  });
}

// A floating shard of the past: a crystal plaque the label sits on.
export function shardTex(S, w, col, id) {
  return canvasTex(S, `pt_shard_${id}_${w}`, w + 4, 40, p => {
    const m = w + 4, A = [[7, 5], [m / 2 - 6, 1], [m - 9, 4], [m - 1, 19], [m - 8, 35], [m / 2 + 8, 39], [8, 36], [1, 21]];
    p.P(LINE, A);
    const inset = A.map(([x, y]) => [m / 2 + (x - m / 2) * (1 - 2.6 / w * 1.3), 20 + (y - 20) * 0.92]);
    p.P(sh(col, -0.65), inset);
    p.P(sh(col, -0.35), [[7, 6], [m / 2 - 6, 3], [m - 10, 6], [m - 12, 11], [9, 12]]);
    p.P(mixc(col, '#ffffff', 0.55), [[8, 6], [m / 2 - 6, 3], [m / 2, 4], [9, 8]]);
    p.P(sh(col, -1), [[9, 34], [m - 12, 31], [m - 9, 34], [m / 2 + 8, 37], [9, 35]]);
    p.R(mixc(col, '#ffffff', 0.7), 5, 14, 1, 9); p.R(mixc(col, '#ffffff', 0.4), m - 6, 15, 1, 9);
  });
}
export { num };
