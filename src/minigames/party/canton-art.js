// The pictures of Rooftops of Canton. The scene is painted in code; the warehouses, the cargo and the ships are Blender models turned
// into pixels (tools/blender/canton.py, canton_ships.py, canton_pixels.py). Light plan: a deep teal night, one huge low amber moon over
// the river, cold moonlit edges on tile and sail, warm light only in lanterns, doors and gun ports. In the last part the sky burns.
import { canvasTex, mixc, rng, LINE } from '../../fight/paint.js';
import { AT } from './canton-atlas.js';
export { AT };
export const MOON = [188, 106, 47], SEA = 150, FW = 640, HW = 960, HOUSE_Y = 120;
// the warehouses: half of the ridge you can run on, and the lanterns under the eaves (from the middle, down from the ridge)
export const ROOF = { roofA: { half: 84, lamps: [-64, -12, 62] }, roofB: { half: 80, lamps: [-60, 2, 54] }, roofC: { half: 66, lamps: [-47, 3, 50] } };

function sky({ R, E }) {
  const C = ['#050a1c', '#081428', '#0b2038', '#103049', '#17445a', '#23606c', '#3f8078', '#7ca080', '#c8b880'], r = rng(41), [mx, my, mr] = MOON;
  for (let y = 0; y < SEA; y++) { const q = Math.min(7.99, y / (SEA + 14) * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 190; i++) R(['#2c5870', '#5c94a4', '#a8d8d8'][Math.floor(r() * 3)], r() * 480, r() * r() * 118);
  for (let i = 0; i < 12; i++) { const x = r() * 480, y = 6 + r() * 70; R('#f4fff0', x, y); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) R('#4c8494', x + a, y + b); }
  for (let i = 7; i > 0; i--) E('#ffd890', mx, my, mr + i * 9, mr + i * 8, 0.035);
  E('#f8d088', mx, my, mr, mr); E('#ffe4a8', mx - 3, my - 4, mr - 5, mr - 6); E('#fff2cc', mx - 9, my - 11, mr - 17, mr - 19);
  for (const [x, y, a, b] of [[14, -18, 11, 7], [24, 2, 9, 10], [5, 13, 13, 7], [-20, 20, 9, 5], [-28, -6, 5, 4], [20, 26, 8, 4], [-6, -30, 6, 3]]) { E('#eec078', mx + x, my + y, a, b, 0.75); E('#deac6c', mx + x + 1, my + y + 1, a * 0.6, b * 0.6, 0.6); }
  // long thin clouds, lit from below by the moon
  for (const [x, y, w] of [[118, 84, 92], [262, 128, 120], [150, 132, 84], [392, 104, 104], [44, 118, 96], [330, 52, 70], [60, 46, 80]]) for (const [dx, dy, k] of [[0, 0, 1], [w * 0.16, -2, 0.55], [-w * 0.2, 2, 0.6]]) { R('#1c4a5c', x + dx - w * k / 2, y + dy, w * k, 2); R(Math.abs(x + dx - mx) < 110 ? '#e0b878' : '#3c7480', x + dx - w * k * 0.42, y + dy + 2, w * k * 0.8, 1); }
}
// the far bank: 640 wide, and it repeats
function shore({ R, P, E }) {
  const T = Math.PI * 2 / FW, r = rng(8), H = (f, c, rim) => { for (let x = 0; x < FW; x++) { const y = Math.round(f(x)); R(c, x, y, 1, SEA - y); R(rim, x, y); } };
  H(x => 134 + 8 * Math.sin(x * T * 2 + 2) + 4 * Math.sin(x * T * 5), '#22566a', '#5c9490'); H(x => 143 + 3 * Math.sin(x * T * 3) + 2 * Math.sin(x * T * 11 + 1), '#143a50', '#3c7078');
  // a tall pagoda far down the river
  for (let t = 0; t < 8; t++) { const w = 8 - t * 0.65, y = 143 - t * 7; R('#0e2c40', 262 - w * 0.6, y - 6, w * 1.2, 7); R('#0e2c40', 262 - w, y - 7, w * 2, 2); R('#7cb0a4', 262 - w, y - 8, w * 0.9, 1); if (t % 2 === 0) R('#ffb45c', 261, y - 4, 2, 2); } R('#0e2c40', 262, 78, 1, 10);
  for (let i = 0; i < 26; i++) { const x = r() * FW; R('#ffb45c', x, SEA - 2 - r() * 3); }
}
const water = ({ R }) => { const r = rng(19); for (let y = SEA; y < 270; y++) R(mixc('#2f6c74', '#081a30', Math.min(1, (y - SEA) / 62)), 0, y, 480, 1); R('#8cbc9c', 0, SEA, 480, 1); for (let i = 0; i < 420; i++) { const y = SEA + 2 + r() * r() * 90, w = 3 + (y - SEA) * 0.16 * r() * 2; R(r() < 0.5 ? '#4c8c8c' : '#0c263c', r() * 480, y, w, 1); } };
// the moon's road on the river, three pictures that take turns
const road = k => ({ R }) => { const r = rng(23 + k * 7); for (let y = 1; y < 120; y++) { const w = 26 + y * 0.12; for (let i = 0; i < 5; i++) if (r() < 0.62) { const d = (r() + r() - 1) * w * 1.5, l = 4 + r() * 15; R(['#ffe8b0', '#f4c478', '#c89c70'][Math.floor(Math.min(2.9, Math.abs(d) / w * 2 + r()))], 100 + d - l / 2, y, l, 1); } } };
// the European trading houses on the bank: pale fronts, rows of pillars and tall windows
function tradingHouses({ R, P, A }) {
  const base = 206, list = [[4, 52, 158, 0], [54, 104, 151, 1], [106, 152, 161, 2], [560, 612, 156, 1], [614, 660, 162, 2]];
  for (const [a, b] of [[4, 152], [560, 660]]) R('#0a1c30', a, base - 6, b - a, 80);
  for (const [a, b, top, k] of list) {
    R(LINE, a - 1, top - 1, b - a + 2, base - top); R(['#24485c', '#2c5468', '#1f4054'][k], a, top, b - a, base - top); R('#9cd0c0', a - 2, top - 2, b - a + 4, 1); R('#4c808c', a - 2, top - 1, b - a + 4, 2); R('#6ca4a4', b - 1, top + 1, 1, 60);
    if (k === 1) { P('#2c5468', [[a + 6, top - 2], [(a + b) / 2, top - 11], [b - 6, top - 2]]); for (let i = 0; i <= 19; i++) { R('#b4e0cc', a + 6 + i, top - 2 - i * 0.47); R('#5c98a0', b - 7 - i, top - 2 - i * 0.47); } }
    for (let y = top + 5; y < base; y += 15) for (let x = a + 5; x < b - 4; x += 9) { const on = (x * 7 + y * 3 + k) % 11 < 5; R(LINE, x - 1, y - 1, 6, 11); R(on ? '#f0944c' : '#102a40', x, y, 4, 9); if (on) R('#ffd48c', x, y + 3, 4, 5); R(on ? '#8c4838' : '#1c4054', x + 2, y, 1, 9); R('#4c808c', x - 1, y + 10, 6, 1); }
  }
  for (const [x, y, c] of [[79, 141, 0], [586, 146, 0]]) { R('#c8e4d0', x, y - 30, 1, 30); if (!c) { R('#1c3c74', x + 1, y - 29, 17, 11); for (let i = 0; i < 17; i++) { const v = Math.round(i * 10 / 16); R('#d8e0dc', x + 1 + i, y - 29 + v); R('#d8e0dc', x + 1 + i, y - 19 - v); } R('#d8e0dc', x + 8, y - 29, 3, 11); R('#d8e0dc', x + 1, y - 25, 17, 3); R('#c03440', x + 9, y - 29, 1, 11); R('#c03440', x + 1, y - 24, 17, 1); } }
}
// Chinese houses along the bank, with the round "wok handle" gables of Canton, and the masts of boats behind them
function lowHouses({ R, P, E }) {
  const r = rng(52);
  for (const x of [186, 204, 238, 520, 700, 722, 906]) { const h = 34 + r() * 16; R('#0e2438', x, 196 - h, 2, h + 20); R('#4c808c', x, 196 - h, 1, h); for (let q = 1; q < 4; q++) R('#0e2438', x - 7 + q, 196 - h + q * 9, 16 - q * 2, 1); }
  for (const [x, w, y] of [[262, 54, 172], [318, 46, 180], [366, 62, 169], [430, 50, 178], [482, 40, 184], [680, 50, 180], [732, 64, 170], [798, 48, 179], [848, 58, 172]]) {
    R(LINE, x - 1, y, w + 2, 100); R('#1a3a50', x, y + 1, w, 100); const m = x + w / 2, g = 13;
    E(LINE, m, y + 1, g + 1, 12); E('#234c60', m, y + 2, g, 11); for (let a = 0; a <= 30; a++) { const t = Math.PI * (1 + a / 30); R(a < 18 ? '#c4e8d4' : '#5c98a0', m + Math.cos(t) * g, y + 2 + Math.sin(t) * 11); } R('#9cd0c0', x - 1, y, w / 2 - g, 1); R('#5c98a0', m + g, y, w / 2 - g + 1, 1);
    for (let i = 0; i < 3; i++) { const on = r() < 0.6, wx = x + 6 + i * (w - 18) / 2; R(LINE, wx - 1, y + 13, 8, 10); R(on ? '#f0944c' : '#102a40', wx, y + 14, 6, 8); if (on) R('#ffd48c', wx, y + 17, 6, 4); R('#143044', wx + 2, y + 14, 1, 8); }
    if (r() < 0.5) { E('#ff8a48', m, y + 31, 6, 6, 0.25); E('#e8502c', m, y + 31, 2.5, 3); }
  }
}
const lampAt = ({ R, E }, x, y) => { for (let i = 4; i > 0; i--) E('#ff9a48', x, y, 4 + i * 4, 4 + i * 4, 0.06); R(LINE, x, y - 9, 1, 5); E(LINE, x + 0.5, y, 6, 5.5); E('#c8342c', x + 0.5, y, 5, 4.5); E('#f0603c', x + 0.5, y, 3.4, 4.2); E('#ffc070', x + 0.5, y, 1.6, 3.6); R('#e8b050', x - 2, y - 5, 5, 1); R('#e8b050', x - 2, y + 4, 5, 1); R('#e8b050', x, y + 5, 1, 4); };

// ---------- pictures that need no files ----------
export function paintScene(S) {
  canvasTex(S, 'canton_sky', 480, 270, p => { sky(p); water(p); }); canvasTex(S, 'canton_shore', FW, SEA, shore);
  for (let k = 0; k < 3; k++) canvasTex(S, 'canton_road_' + k, 200, 120, road(k));
  canvasTex(S, 'canton_bank', HW, 150, p => { p.c.translate(0, -HOUSE_Y); lowHouses(p); tradingHouses(p); p.c.setTransform(1, 0, 0, 1, 0, 0);
    // a stone quay at the foot, and the houses upside down in the water
    const c = p.c, q = 92; c.clearRect(0, q, HW, 60); const up = document.createElement('canvas'); up.width = HW; up.height = q; up.getContext('2d').drawImage(c.canvas, 0, 0, HW, q, 0, 0, HW, q);
    for (let y = 0; y < 50; y++) { if (y % 5 === 4) continue; c.globalAlpha = 0.5 * (1 - y / 50); c.drawImage(up, 0, q - 1 - y, HW, 1, Math.round(Math.sin(y * 1.1)), q + y, HW, 1); } c.globalAlpha = 1;
    for (const [a, b] of [[2, 156], [258, 526], [556, 664], [676, 910]]) { p.R(LINE, a, q - 5, b - a, 6); p.R('#24485c', a, q - 4, b - a, 4); p.R('#6ca4a4', a, q - 4, b - a, 1); for (let x = a + 5; x < b; x += 9) p.R('#143044', x, q - 3, 1, 3); } });
  // the sky of the last part: fire on the horizon and smoke
  canvasTex(S, 'canton_war', 480, 270, ({ A, E, R, c }) => { const r = rng(3); for (let y = 0; y < SEA; y++) A(mixc('#3a1030', '#ff6a30', (y / SEA) ** 2), 0.12 + 0.6 * (y / SEA) ** 2, 0, y, 480, 1); for (let y = SEA; y < 230; y++) A('#ff7038', 0.34 * (1 - (y - SEA) / 80), 0, y, 480, 1); for (let i = 0; i < 60; i++) { const x = 250 + r() * 230, y = 118 - r() * r() * 96; E('#20142c', x, y, 12 + r() * 26, 4 + r() * 7, 0.1); }
    c.globalCompositeOperation = 'destination-out'; for (let y = MOON[1] - MOON[2]; y < 126; y++) { const h = Math.sqrt(Math.max(0, MOON[2] ** 2 - (y - MOON[1]) ** 2)); A('#000', 0.75, MOON[0] - h, y, h * 2, 1); } c.globalCompositeOperation = 'source-over'; });     // the moon stays bright
  canvasTex(S, 'canton_smoke', 40, 28, ({ E }) => { const r = rng(4); for (let i = 0; i < 12; i++) E(i < 6 ? '#6c5c74' : '#b8a094', 8 + r() * 24, 9 + r() * 11, 4 + r() * 5, 3 + r() * 4, 0.8); });
  // cloth over the lane: whoever misses the jump bounces off it
  canvasTex(S, 'canton_cloth', 116, 58, ({ R, P, E, A }) => { for (let i = 7; i > 0; i--) E('#ff8a40', 58, 58, 20 + i * 5, 5 + i * 6, 0.07); for (const x of [16, 98]) { R(LINE, x - 1, 16, 4, 42); R('#5c3430', x, 16, 2, 42); }
    for (let x = 6; x < 110; x++) { const s = Math.round(5 * Math.sin((x - 6) / 104 * Math.PI)), k = Math.floor((x - 6) / 13) % 2; R(LINE, x, 8 + s, 1, 17); R(k ? '#c84034' : '#e8c890', x, 9 + s, 1, 12); R(k ? '#ec6c4c' : '#fff0c0', x, 9 + s, 1, 2); R(k ? '#84283c' : '#a87c68', x, 18 + s, 1, 5); } });
  canvasTex(S, 'canton_board', 98, 46, ({ R }) => { R(LINE, 0, 0, 98, 46); R('#5c3430', 1, 1, 96, 44); R('#8c5440', 1, 1, 96, 2); R('#6c3e38', 3, 15, 92, 28); for (let y = 17; y < 43; y += 9) R('#58302e', 3, y + 6, 92, 1); for (const [x, y] of [[3, 4], [93, 4], [3, 41], [93, 41]]) R('#f0c070', x, y, 2, 2); });
  for (let k = 0; k < 6; k++) canvasTex(S, 'canton_blast_' + k, 84, 76, ({ E }) => { const r = rng(60), g = 0.45 + k * 0.13; for (const [c, n, w] of k < 4 ? [['#3c1c30', 16, 1], ['#d84c28', 12, 0.86], ['#ff9c40', 9, 0.64], ['#fff0b0', 6, 0.42 - k * 0.08]] : [['#3c2438', 14, 1], ['#5c4454', 9, 0.7]]) for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * 21 * g * w; E(c, 42 + Math.cos(a) * d * 1.3, 42 + Math.sin(a) * d - k * 2.4, Math.max(1, (9 + r() * 7) * g * w - (k > 3 ? (k - 3) * 2 : 0)), Math.max(1, (8 + r() * 6) * g * w - (k > 3 ? (k - 3) * 2 : 0))); } });
  canvasTex(S, 'canton_scar', 52, 30, ({ R, E, P }) => { const r = rng(9); P(LINE, [[3, 5], [12, 0], [20, 4], [30, 1], [44, 3], [50, 9], [40, 18], [30, 28], [18, 22], [7, 15]]); P('#2c1420', [[7, 6], [20, 7], [43, 6], [36, 17], [29, 24], [17, 18]]); for (let i = 0; i < 22; i++) R(['#ff8c3c', '#d84c28', '#ffd070'][i % 3], 8 + r() * 34, 5 + r() * 13, 2, 1); });
  canvasTex(S, 'canton_aim', 60, 14, ({ E, c }) => { E(LINE, 30, 7, 30, 7); E('#ff5a3c', 30, 7, 28.5, 6); E('#ffd070', 30, 7, 24, 4); c.globalCompositeOperation = 'destination-out'; E('#000', 30, 7, 21, 3); c.globalCompositeOperation = 'source-over'; });
  canvasTex(S, 'canton_ball', 7, 7, ({ E }) => { E(LINE, 3.5, 3.5, 3.5, 3.5); E('#ff9c48', 4, 4.4, 1.8, 1.4); });
  canvasTex(S, 'canton_glow', 40, 40, ({ E }) => { for (let i = 8; i > 0; i--) E('#ffe0a0', 20, 20, i * 2.5, i * 2.5, 0.07); });
}

// ---------- pictures made from the sprite file ----------
// the man on the roofs: a hero's own walk, in dark clothes, with a straw hat, arms up under his load
function men(S) {
  const src = S.textures.get('hero_healer_8').getSourceImage(), w = Math.round(src.width / 5), h = Math.round(src.height / 8);
  const t = S.textures.createCanvas('canton_man', w * 5, h + 4), c = t.getContext(); c.drawImage(src, 0, 0, w * 5, h, 0, 4, w * 5, h);
  const d = c.getImageData(0, 0, w * 5, h + 4), a = d.data, ramp = [[14, 16, 34], [30, 38, 66], [48, 62, 98], [82, 104, 140]];
  for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const [r, g, b] = [a[i], a[i + 1], a[i + 2]], mx = Math.max(r, g, b), mn = Math.min(r, g, b), x = (i / 4) % w; const yy = Math.floor(i / 4 / (w * 5)) - 4; if (x > w * 0.6 && yy > h * 0.5 && yy < h * 0.8) { a[i + 3] = 0; continue; } if (yy > h * 0.5 && yy < h * 0.86 && r > 90 && mx - mn >= 60) { a[i] = 40; a[i + 1] = 32; a[i + 2] = 52; continue; } if (mx - mn < 60 && mx > 70) { const q = ramp[Math.min(3, Math.floor((mx - 60) / 50))]; a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } }
  c.putImageData(d, 0, 0); const R = (q, x, y, ww, hh) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), ww, hh); };
  for (let f = 0; f < 5; f++) {
    let top = 4; for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) if (a[((y * w * 5) + f * w + x) * 4 + 3] > 99) n++; if (n > 2) { top = y; break; } }
    const m = f * w + w / 2; for (let i = 0; i < 8; i++) { const q = 2 + i * 1.5; R(LINE, m - q - 1, top - 2 + i, q * 2 + 2, 1); R(i > 5 ? '#8c5c3c' : '#c08c50', m - q, top - 2 + i, q * 2, 1); R('#f0c880', m - q, top - 2 + i, Math.max(1, q * 0.8), 1); } R(LINE, m - 13, top + 6, 26, 1);
    for (const x of [m - 9, m + 6]) { R(LINE, x - 1, top - 4, 5, 18); R('#303e62', x, top - 4, 3, 17); R('#eca97c', x, top - 4, 3, 3); }
  }
  t.refresh(); for (let f = 0; f < 5; f++) t.add('m' + f, 0, f * w, 0, w, h + 4);
}
export function loadSprites(S, done) {
  const go = () => {
    const tx = S.textures.get('canton_pics'), src = tx.getSourceImage(); if (!tx.has('opium')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); }
    for (const k in ROOF) canvasTex(S, 'canton_' + k, AT[k][2], AT[k][3], p => { const [x, y, w, h, m] = AT[k]; p.c.drawImage(src, x, y, w, h, 0, 0, w, h); for (const q of ROOF[k].lamps) lampAt(p, m + q, k === 'roofC' ? 67 : 62); });
    if (!S.textures.exists('canton_man')) men(S); done();
  };
  if (S.textures.exists('canton_pics')) { go(); return; }
  S.load.image('canton_pics', 'assets/minigames/canton.png'); S.load.once('complete', () => { if (S.textures.exists('canton_pics')) go(); }); S.load.start();
}
// the title picture: the scene first, and the roofs as soon as the file is there
// the small pictures on the story pages: silver, tea and silk by a British ship, then opium on a roof with the silver sailing off
export function pageTex(S, i) {
  const key = 'canton_page_' + i; if (S.textures.exists(key)) return key;
  const t = S.textures.createCanvas(key, 120, 96), c = t.getContext(), im = k => S.textures.get(k).getSourceImage(), pic = (k, x, y) => { const [a, b, w, h, m] = AT[k]; c.drawImage(im('canton_pics'), a, b, w, h, Math.round(x - m), Math.round(y - h), w, h); };
  c.fillStyle = '#12303c'; c.fillRect(0, 0, 120, 96); t.refresh();
  loadSprites(S, () => {                                                                                                            // fills in when the sprites are here
    if (!S.textures.exists(key)) return; paintScene(S); const ox = i ? -150 : -196, oy = -86; c.drawImage(im('canton_sky'), ox, oy); c.drawImage(im('canton_shore'), ox, oy); c.drawImage(im('canton_road_0'), MOON[0] - 100 + ox, SEA + oy);
    pic(i ? 'junk30' : 'warship0', i ? 96 : 62, i ? 74 : 80); c.drawImage(im('canton_roofA'), 60 - AT.roofA[4], 82 - AT.roofA[5]);
    if (i) { pic('opium', 34, 84); pic('silver', 80, 84); } else { pic('silver', 24, 84); pic('tea', 62, 84); pic('vase', 96, 84); } t.refresh();
  });
  return key;
}
export function titleTex(S) {
  paintScene(S); if (S.textures.exists('canton_title')) return 'canton_title';
  const t = S.textures.createCanvas('canton_title', 480, 270), c = t.getContext(), im = k => S.textures.get(k).getSourceImage(), pic = (k, x, y) => { const [a, b, w, h, m] = AT[k]; c.drawImage(im('canton_pics'), a, b, w, h, Math.round(x - m), Math.round(y - h), w, h); };
  c.drawImage(im('canton_sky'), 0, 0); c.drawImage(im('canton_shore'), 0, 0); c.drawImage(im('canton_road_0'), MOON[0] - 100, SEA); t.refresh();
  loadSprites(S, () => { pic('junk30', 132, 160); pic('junk0', 414, 168); pic('warship0', 326, 180); c.drawImage(im('canton_bank'), -4, HOUSE_Y); for (const [k, x, y] of [['roofA', 62, 196], ['roofC', 474, 170], ['roofB', 305, 207]]) c.drawImage(im('canton_' + k), x - AT[k][4], y - AT[k][5] - 2); t.refresh(); });
  return 'canton_title';
}
