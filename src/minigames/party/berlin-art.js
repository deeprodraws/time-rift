// Jump to Freedom: the art. The house, its windows and the wall are a Blender model painted into pixel art by hand (tools/blender/berlin_house.py
// and berlin_pixels.py). Drawn here: the sky, the roofs of East Berlin, the people, the net. One huge low sun is the light; every edge that
// faces right is warm, every shadow is plum. At night the lit rooms are the light.
import { canvasTex, rng } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
import { jumper } from './berlin-jumper.js';
export const O = '#180f2c', SUN = [388, 96];
const SKY = ['#ffe8a0', '#ffc47c', '#ff9c68', '#f07860', '#cc5c68', '#a04c70', '#784470', '#543c68', '#38305c', '#28264c'], NIGHT = ['#5c4478', '#443868', '#34305c', '#28284c', '#1c2040', '#141834'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.35) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];
const helmet = (P, E, o, back, { locks }) => { locks(); E('#3c3450', 11.5, 5, 6, 4.4); P('#e8b088', 14, 3, 3, 1, true); P('#5c5074', 8, 2, 6, 1); P('#241c38', 4, 7, 15, 2); if (!back) P('#f0c878', 10, 4, 3, 3, true); };
const cap = (P, E, o, back, { locks }) => { locks(); P('#5c6458', 5, 3, 13, 3); P('#788070', 7, 2, 9, 1); P('#2c3030', 5, 6, 13, 2); if (!back) P('#e0b060', 11, 4, 1, 1, true); };

// grown-ups who want to leave: whole coat color, hair and outline differ. [dark, main, light] of the coat, then the trousers
export const FOLK = [
  { p: { skin: 'fair', hair: '#c88c48' }, coat: ['#2c6c70', '#4c9c90', '#80d0b0'], legs: ['#2c2444', '#443c60', '#745c7c'], scarf: ['#8c2840', '#c83c48', '#f07860'] },
  { p: { skin: 'fair', hat: 'longhair', hair: '#6c3c28' }, coat: ['#8c2c44', '#c84c54', '#f08868'], legs: ['#34284c', '#54406c', '#806084'], scarf: ['#a87434', '#e0ac50', '#ffe08c'] },
  { p: { skin: 'tan', hat: 'cap', hatCol: '#6c5444', moustache: '#4c3428' }, coat: ['#5c4038', '#8c6448', '#c09868'], legs: ['#28283c', '#40405c', '#686484'], scarf: ['#2c5c68', '#4c8c94', '#88c8c0'] },
  { p: { skin: 'fair', hat: 'longhair', hair: '#e0b060' }, coat: ['#3c4c8c', '#5c78bc', '#98b4e0'], legs: ['#4c3044', '#74485c', '#a07078'], scarf: ['#b0a090', '#e8dcc4', '#fff8e4'] },
  { p: { skin: 'fair', hair: '#a8a0b0', beard: '#c8c0cc' }, coat: ['#3c3450', '#5c5074', '#8c80a0'], legs: ['#28243c', '#403858', '#64587c'], scarf: ['#3c6c4c', '#5ca068', '#98d088'] },
  { p: { skin: 'fair', hat: 'longhair', hair: '#2c2034' }, coat: ['#a87024', '#e0a83c', '#ffdc78'], legs: ['#2c3c54', '#446078', '#6c8c9c'], scarf: ['#5c2c64', '#8c4c8c', '#c080b4'] },
];
export const KIDS = [
  { p: { skin: 'fair', hair: '#8c5434' }, coat: ['#a86c28', '#e8b84c', '#ffe48c'], legs: ['#34406c', '#4c5478', '#747ca0'], scarf: ['#8c2840', '#c83c48', '#f07860'] },
  { p: { skin: 'fair', hat: 'longhair', hair: '#d89c50' }, coat: ['#a83c5c', '#e8708c', '#ffa8a8'], legs: ['#4c3858', '#705478', '#a07c9c'], scarf: ['#b0a090', '#e8dcc4', '#fff8e4'] },
];
export function people(S) {
  if (S.textures.exists('bl_p0')) return; const F = { skin: 'fair', tunic: '#34304c', legs: '#28243c', hat: helmet, sash: '#d8b060' };
  makePerson(S, 'bl_f0', F); makePerson(S, 'bl_f1', { ...F, skin: 'tan', moustache: '#4c3428' }); makePerson(S, 'bl_f2', { ...F, skin: 'brown' }); makePerson(S, 'bl_g', { skin: 'fair', tunic: '#6c7464', legs: '#4c5048', hat: cap });
  const one = (k, C, kid) => { makePerson(S, k, { ...C.p, tunic: C.coat[1], legs: C.legs[1], kid }); [0, 1.6, 3.2, 4.8].forEach((t, f) => jumper(S, `${k}_j${f}`, { ...C, head: k, cut: kid ? 21 : 17, small: kid }, t)); };
  FOLK.forEach((C, i) => one('bl_p' + i, C)); KIDS.forEach((C, i) => one('bl_k' + i, C, true));
}
const roofs = (p, B) => { const { R } = p, r = rng(4), house = (x, w, h, roof) => { R('#5c3860', x, B - h, w, h + 8); for (let k = 0; k < roof; k++) R('#6c4064', x + k, B - h - k, w - k * 2, 1); R('#e88868', x + w - 1, B - h, 1, h + 4); for (let a = 2; a < w - 2; a += 4) for (let b = 3; b < h; b += 5) if (r() < 0.4) R('#ffc870', x + a, B - h + b, 1, 2); };
  for (let x = 344; x < 480;) { const w = 12 + Math.floor(r() * 12); house(x, w, 9 + Math.floor(r() * 12), 4); if (r() < 0.6) R('#4c305c', x + 4, B - 30, 2, 10); x += w; }
  for (const [x, h] of [[366, 44], [466, 36]]) { R('#4c305c', x - 4, B - h * 0.55, 9, h * 0.55 + 4); for (let k = 0; k < h * 0.45; k++) { const w = Math.round((1 - k / (h * 0.45)) * 4); R('#4c305c', x - w, B - h * 0.55 - k, w * 2 + 1, 1); } R('#f09870', x + 4, B - h * 0.55, 1, h * 0.55); } };
export function paint(S) {
  if (S.textures.exists('bl_net0')) return; people(S);
  canvasTex(S, 'bl_night', 140, 214, ({ R }) => { const r = rng(8); for (let y = 0; y < 214; y++) for (let x = 0; x < 140; x++) R(pick(NIGHT, (150 - y) / 25, x, y), x, y); for (let i = 0; i < 46; i++) R(['#8c80a8', '#c8c0d8', '#fff4dc'][Math.floor(r() * 3)], r() * 140, r() * 96); for (let y = -9; y <= 9; y++) { const w = Math.sqrt(86 - y * y); R('#f4e8d0', 58 - w, 66 + y, w * 2, 1); if (y > -7 && y < 5) R('#d8c8c4', 55, 65 + y, 4, 1); } });
  canvasTex(S, 'bl_sun', 84, 84, ({ R }) => { for (let y = -40; y <= 40; y++) { const w = Math.sqrt(1640 - y * y); R(y < -14 ? '#fff4c4' : y < 12 ? '#ffe8a0' : '#ffd488', 42 - w, 42 + y, w * 2, 1); } });
  canvasTex(S, 'bl_clouds', 200, 70, ({ R }) => { for (const [x, y, w] of [[62, 28, 54], [130, 42, 60], [42, 54, 34], [150, 14, 44]]) for (let k = -w; k < w; k++) { const h = Math.round(4 * (1 - (k / w) ** 2) + Math.sin(k * 0.33 + y) * 1.2); if (h > 0) { R('#7c4870', x + k, y - h, 1, h); R('#ffb880', x + k, y); if (h > 2) R('#a45870', x + k, y - 2, 1, 2); } } });
  canvasTex(S, 'bl_roofs', 480, 140, p => roofs(p, 126));
  // the net: hanging loose, pulled tight, and pushed down by somebody landing
  ['loose', 'tight', 'dip'].forEach((_, i) => canvasTex(S, 'bl_net' + i, 80, 30, ({ R, E }) => { const x = 40, y = 13, d = [2, 0, 5][i]; E(O, x, y, 37, 9); E(i === 1 ? '#ffd75e' : '#c83c48', x, y, 36, 8); E(i === 1 ? '#fff8e8' : '#f4e4cc', x, y, 33, 6.6); if (i !== 1) { E('#d8b4a8', x, y + d * 0.4, 25, 4.8); E(i ? '#b88890' : '#ecd4c0', x, y + d * 0.6 + 0.6, i ? 15 : 19, 3); } E('#c83c48', x, y + d * 0.6, 4, 1.6); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; R('#ffd8a8', x + Math.cos(a) * 35, y + Math.sin(a) * 7.4, 2, 1); } }));
  canvasTex(S, 'bl_shade', 76, 16, ({ E }) => E('#180c2c', 38, 8, 37, 7, 0.45)); canvasTex(S, 'bl_foot', 34, 10, ({ A }) => { for (let k = 0; k < 20; k++) A('#180c2c', 0.4, 22 - k * 1.1, 1 + k * 0.32, 11, 1); });
}
export const skyTex = S => { canvasTex(S, 'bl_sky', 480, 270, ({ R }) => { for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (x > 339 && y < 214) R(pick(SKY, Math.pow(Math.hypot((x - SUN[0]) / 300, (y - SUN[1] - 12) / 120), 0.7) * 9, x, y), x, y); R('#28264c', 0, 0, 340, 270); }); return 'bl_sky'; };
export function loadSprites(S, done) {
  const PICS = { bl_base: 'berlin-base', bl_parts: 'berlin-parts', bl_wall: 'berlin-wall' }, all = () => Object.keys(PICS).every(k => S.textures.exists(k));
  const go = () => { if (!all()) return; const t = S.textures.get('bl_parts'), w = S.textures.get('bl_wall'); if (!t.has('open0')) ['open0', 'open1', 'brick'].forEach((n, i) => t.add(n, 0, i * 62, 0, 62, 45)); if (!w.has('w0')) for (let i = 0; i < 4; i++) w.add('w' + i, 0, i * 31, 0, 31, 74); done(); };
  if (all()) { go(); return; } for (const k in PICS) if (!S.textures.exists(k)) S.load.image(k, `assets/minigames/${PICS[k]}.png`); S.load.once('complete', go); S.load.start();
}
