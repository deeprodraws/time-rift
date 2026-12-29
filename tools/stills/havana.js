// One still picture, not used by the game yet: Road to Havana (Cuba, 1956 to 1959, chapter 27). D judges it first.
// Light plan: one giant pale moon low over the sea, behind Havana. Blue-green night, thin moonlit edges on whatever faces right,
// long shadows toward the left and toward us, and one hard warm light that is not our friend: the army's searchlight.
// The jeep is a Blender sprite (tools/blender/jeep.py).
import { canvasTex, mixc, rng } from '../../src/fight/paint.js';
import { makePerson } from '../../src/core/people.js';
const O = '#08121c', MOON = [338, 74], HZ = 112, CELL = 122;
const SKY = ['#e8e8b4', '#b4d8b0', '#7cbcac', '#4c9ca0', '#347c90', '#285f7e', '#1f486a', '#193656', '#142845', '#101e38'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.5) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];
function big(c, w, h, x0, y0, fn) { const d = c.createImageData(w, h), a = new Uint32Array(d.data.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = parseInt(fn(x + x0, y + y0).slice(1), 16); a[y * w + x] = (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; } c.putImageData(d, x0, y0); }

function sky({ R, c }) {
  big(c, 480, HZ, 0, 0, (x, y) => pick(SKY, Math.pow(Math.hypot((x - MOON[0]) / 330, (y - MOON[1]) / 150), 0.72) * 9.6 + 0.4, x, y));
  const r = rng(5); for (let i = 0; i < 110; i++) { const x = r() * 480, y = r() * r() * 100; if (Math.hypot((x - MOON[0]) / 330, (y - MOON[1]) / 150) > 0.4) R(['#4c8ca0', '#90c8c4', '#e8f4d8'][Math.floor(r() * 3)], x, y); }
  for (let y = -46; y <= 46; y++) for (let x = -46; x <= 46; x++) { const d = Math.hypot(x, y); if (d > 46) continue; const m = [[-16, -12, 13], [6, -20, 8], [14, 2, 11], [-6, 12, 9], [-26, 10, 7], [20, 22, 8]].some(([a, b, s]) => Math.hypot(x - a, y - b) < s + dith(x, y) * 3); R(m ? '#f4e8b8' : d > 43 ? '#fff0c0' : '#fffae0', MOON[0] + x, MOON[1] + y); }
  // night clouds: flat undersides, tops lit by the moon, thin where they cross it
  for (const [cx, cy, w, s] of [[120, 34, 96, 1], [250, 58, 60, 2], [420, 40, 84, 3], [396, 88, 66, 4], [30, 66, 60, 5]]) { const g = rng(s * 9), b = Array.from({ length: 9 }, () => [(g() - 0.5) * 1.7, 0.35 + g() * 0.65]); for (let x = -w; x < w; x++) { const u = x / w; let h = 0; for (const [a, k] of b) h = Math.max(h, k * Math.sqrt(Math.max(0, 1 - ((u - a) / 0.3) ** 2))); h = Math.round(h * 9 * (1 - u * u)); if (h < 1) continue; const n = Math.max(0, 1 - Math.abs(cx + x - MOON[0]) / 210); R(mixc('#24506c', '#8cbca8', n), cx + x, cy - h, 1, h); R(mixc('#5c98a4', '#fff4cc', n), cx + x, cy - h, 1, 1 + (h > 5 ? 1 : 0)); R(mixc('#1a3a58', '#5c94a0', n), cx + x, cy - 1, 1, 2); } }
}
function sea({ R, A }) {
  for (let y = 100; y < HZ + 2; y++) for (let x = 196; x < 480; x++) { const d = Math.abs(x - MOON[0]) / (26 + (y - 100) * 4); R(pick(['#fff4cc', '#a8d8b8', '#4c98a0', '#2c6c88', '#20506e'], d * 1.7 + Math.sin(x * 0.7 + y * 2.3) * 0.5, x, y, 1), x, y); } A('#e8f4d8', 0.6, 196, 100, 284, 1);
}
function hills({ R }, peaks, base, lit, mid, dark, seed) {
  const r = rng(seed), N = Array.from({ length: 300 }, () => r()); const n = v => { const i = Math.floor(v), t = v - i; return N[i % 300] * (1 - t) + N[(i + 1) % 300] * t; };
  for (let x = 0; x < 260; x++) { let top = 999, pk = 0; for (const [px, py, k] of peaks) { const y = py + Math.abs(x - px) * k + (n(x * 0.11 + px) - 0.5) * 9; if (y < top) { top = y; pk = px; } } top = Math.round(top); for (let y = top; y < base; y++) { const s = x > pk + (n(y * 0.23 + pk) - 0.5) * 16 + Math.sin(y * 0.5) * 2 ? 1 : -1, v = (y - top) / 34, w = Math.sin((x * s + y * 1.5) * 0.35 + n(y * 0.2) * 6), L = s > 0 ? 0.2 + v * 0.8 + w * 0.22 : 1.3 + v * 0.5 + w * 0.2; R(pick([lit, mid, dark], L * 1.7, x, y, 0.8), x, y); } if (top < base) R(x > pk ? mixc(lit, '#f4f0c0', 0.5) : mid, x, top); }
}
function havana({ R, A }) {
  const r = rng(14), B = HZ, W = (x, y, w, h) => { R('#0f2a42', x, y, w, h); R('#7cbcac', x + w - 1, y, 1, h); R('#d8e8b8', x, y, w, 1); for (let a = 2; a < w - 2; a += 3) for (let b = 3; b < h - 1; b += 4) if (r() < 0.5) R(r() < 0.8 ? '#ffd070' : '#fff0b0', x + a, y + b, 1, 2); };
  for (let x = 296; x < 470;) { const w = 7 + r() * 13, h = 6 + r() * 11; W(Math.round(x), Math.round(B - h), Math.round(w), Math.round(h)); x += w + 1; }
  W(300, B - 28, 13, 28); W(296, B - 18, 21, 18); W(402, B - 32, 12, 32); W(416, B - 23, 16, 23); 
  // the great dome
  const cx = 360; W(cx - 26, B - 13, 53, 13); W(cx - 13, B - 19, 27, 8); for (let q = -8; q <= 8; q++) R(q % 4 === 0 ? '#d8e8b8' : '#16344c', cx + q, B - 26, 1, 7); for (let y = 0; y < 12; y++) { const a = Math.sqrt(1 - (y / 12) ** 2) * 9; R('#1c4458', cx - a, B - 27 - y, a * 2 + 1, 1); R('#c8dcac', cx + a * 0.45, B - 27 - y, a * 0.55 + 1, 1); } R('#d8e8b8', cx, B - 43, 1, 5);
  A('#ffd070', 0.25, 296, B - 1, 174, 2);
}
const LAND = ['#8cbc84', '#5c9c7c', '#3c7c70', '#2c6264', '#214c58', '#183a4a'], EARTH = ['#d8c890', '#a89c78', '#7c8070', '#586868'];
const ROAD = x => 214 + Math.sin(x * 0.014 + 0.4) * 14 + Math.sin(x * 0.04) * 3;
function ground({ R, A, c }) {
  big(c, 480, 270 - HZ, 0, HZ, (x, y) => { const v = (y - HZ) / 158, rd = Math.abs(y - ROAD(x)) / 15, n = Math.sin(x * 0.05 + y * 0.11) * 0.5 + Math.sin(x * 0.021 - y * 0.07 + 2) * 0.6; if (rd < 1 + Math.sin(x * 0.3) * 0.08) return pick(EARTH, 0.9 + rd * 1.1 + Math.abs(x - 330) / 330 + n * 0.3, x, y, 0.9); return pick(LAND, 1 + v * 2.4 + n * 0.6 + Math.abs(x - MOON[0]) / 260, x, y, 0.9); });
  const r = rng(8); for (let i = 0; i < 520; i++) { const x = r() * 480, y = HZ + 4 + r() * 154; if (Math.abs(y - ROAD(x)) < 17) continue; const k = 0.5 + (y - HZ) / 130; R(r() < 0.4 ? '#a8d08c' : '#1c4450', x, y - 2 * k, 1, 2 * k); if (r() < 0.4) R('#2c6a68', x + 1, y - k, 1, k); }
  for (let i = 0; i < 90; i++) { const x = r() * 480, y = ROAD(x) + (r() - 0.5) * 26; A(i % 2 ? '#fff0b8' : '#2c4450', 0.45, x, y, 2 + r() * 6, 1); }
}
// sugar cane: a thick stand of tall stalks. The top catches the moon
function cane({ R, A }, x0, y0, w, h, seed) {
  const r = rng(seed); for (let k = 0; k < 9; k++) A('#0c2430', 0.34, x0 - k * 1.8 + Math.sin(k * 2) * 2, y0 - 1 + k, w - 4 + Math.sin(k * 3) * 4, 1);
  for (let row = 0; row < 3; row++) for (let x = 0; x < w; x += 2) { const t = h * (0.78 + r() * 0.3) + row * -3, y = y0 - 7 + row * 4, lean = (r() - 0.5) * 3, C = [['#1c4c54', '#2c6c60'], ['#28625c', '#3c8468'], ['#347860', '#5ca470']][row]; for (let k = 0; k < t; k++) R(k % 7 === 6 ? '#143844' : C[k > t * 0.5 ? 1 : 0], x0 + x + lean * k / t, y - k); for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 7; k++) R(s > 0 ? '#c8e09c' : C[1], x0 + x + lean + s * k * 0.8, y - t + k * k * 0.13 - 2 + (r() < 0.2 ? 1 : 0)); }
}
function palm({ R, A }, x, y, h, bend) {
  for (let k = 0; k < h * 0.5; k++) A('#0c2430', 0.4, x - k * 0.95, y + k * 0.26, 3, 1);
  let tx = x; for (let k = 0; k < h; k++) { const t = k / h; tx = x + Math.sin(t * 1.5) * bend; const w = t < 0.08 ? 5 : t < 0.55 ? 4 : 3; R(O, tx - 1, y - k, w + 2, 1); R('#5c8488', tx, y - k, w, 1); R('#e4e8bc', tx + w - 1, y - k, 1, 1); if (k % 6 === 0) R('#3c6470', tx, y - k, w - 1, 1); } const ty = y - h; R('#5ca468', tx, ty - 7, 3, 8); R('#b8dc90', tx + 2, ty - 7, 1, 8);
  for (const [a, l] of [[-2.9, 25], [-2.45, 25], [-2, 21], [-1.5, 17], [-1.1, 21], [-0.68, 25], [-0.25, 26], [0.25, 20], [2.9, 20]]) { let px = tx + 1, py = ty - 6; const s = Math.cos(a), lit = s > 0; for (let k = 0; k < l; k++) { const t = k / l; px += s * 0.95; py += Math.sin(a) * 0.9 * (1 - t) + t * 1.35; const q = Math.round((1 - Math.abs(t - 0.4)) * 5); R('#12343c', px, py, 1, q + 1); R(lit ? '#3c8468' : '#205058', px, py, 1, q); R(lit ? '#c8e8a0' : '#3c7c70', px, py); if (k % 3 === 0) R('#12343c', px, py + 2, 1, q); } }
}
function hut({ R, A }, x, y) { for (let k = 0; k < 16; k++) A('#0c2430', 0.35, x - k, y - 2 + k * 0.4, 44, 1); for (let q = 0; q < 42; q++) R(q % 5 === 0 ? '#24444c' : q > 30 ? '#8ca084' : '#4c6c68', x + q, y - 16, 1, 16); R(O, x, y, 42, 1); R('#ffd070', x + 9, y - 11, 6, 6); R('#fff0b0', x + 10, y - 10, 2, 4); R(O, x + 12, y - 11, 1, 6); R('#12282e', x + 22, y - 13, 8, 13); for (let k = 0; k < 17; k++) { const a = 28 - k * 1.05; for (let q = -a; q < a; q++) R(pick(['#e0d898', '#a8a878', '#6c8068', '#40605c'], 2.3 - (q / a) * 1.6 + Math.sin((q + k * 2) * 1.3) * 0.4, x + q | 0, k, 0.8), x + 21 + q, y - 15 - k); } R(O, x - 7, y - 14, 56, 1); }

export async function still(S) {
  await new Promise(ok => { S.load.image('havana_street', 'assets/minigames/havana-street.png?' + Date.now()); S.load.once('complete', ok); S.load.start(); });
  if (!S.textures.exists('havana_jeep')) await new Promise(ok => { S.load.image('havana_jeep', 'assets/minigames/havana-jeep.png'); S.load.once('complete', ok); S.load.start(); });
  const straw = (P, E, o, back, { locks }) => { locks(); E('#e8d08c', 11.5, 5, 5, 3.4); P('#8c4c3c', 7, 6, 9, 1, true); P('#d8b870', 2, 7, 19, 2); P('#fff0b8', 13, 7, 8, 1, true); };
  const field = (P, E, o, back, { c, d, locks }) => { locks(); P(c, 6, 3, 11, 4); P(c, 5, 6, 13, 2); if (!back) P(d, 6, 8, 12, 1, true); P(d, 6, 5, 11, 1, true); };
  const T = { reb1: { skin: 'tan', tunic: '#6c7c44', legs: '#4c5c3c', hat: field, hatCol: '#5c6c3c', beard: '#2c1c1c', sash: '#3c2c24' }, reb2: { skin: 'brown', tunic: '#7c8448', legs: '#54603c', hat: 'band', hatCol: '#c83c3c', hair: '#241818', beard: '#241818' }, stu1: { skin: 'fair', tunic: '#f0ecdc', legs: '#34486c', hair: '#3c2420' }, stu2: { skin: 'tan', robe: '#e8a4a0', top: '#f0ecdc', hat: 'longhair', hair: '#2c1a1c' }, far1: { skin: 'brown', tunic: '#d8c8a0', legs: '#8c7c64', hat: straw }, far2: { skin: 'tan', tunic: '#5c94b0', legs: '#6c6458', hat: straw, moustache: '#241818' }, sol: { skin: 'tan', tunic: '#a8986c', legs: '#8c7c58', hat: 'cap', hatCol: '#b8a878' }, wrk: { skin: 'brown', tunic: '#c8643c', legs: '#4c5470', hat: 'cap', hatCol: '#4c5470' } };
  for (const k in T) makePerson(S, 'hv_' + k, T[k]);
  canvasTex(S, 'still_havana', 480, 270, p => {
    const { R, A, E, c } = p, r = rng(3), at = (dy, fn) => { c.save(); c.translate(0, dy); fn(p); c.restore(); };
    at(-10, sky); at(-10, sea); at(-19, havana); palm(p, 296, 108, 66, -5); palm(p, 384, 110, 52, 6); c.drawImage(S.textures.get('havana_street').getSourceImage(), 0, 0);
    // the army's jeep in the street, its light feeling along the wet stones
    const jx = 416, jy = 196, sx = jx + 10, sy = jy - 33, px = 300, py = 186;
    for (let y = 100; y < 226; y++) for (let x = 230; x < sx; x++) { const t = (sx - x) / (sx - px); if (t > 1.12) continue; const cy = sy + (py - sy) * t, hw = 3 + t * 13, v = Math.abs(y - cy) / hw; if (v < 1 && t <= 1 && Math.hypot((x - px) / 46, (y - py) / 17) > 0.9 && dith(x, y) + 0.5 < (1 - v * 0.5) * 0.95) A(v < 0.45 ? '#fff0a0' : '#ffdc78', 0.5, x, y); }
    for (let y = -17; y <= 17; y++) for (let x = -46; x <= 46; x++) { const d = Math.hypot(x / 46, y / 17); if (d < 1 && dith(x, y) + 0.47 < (1 - d) * 3) A(d < 0.6 ? '#fff0a8' : '#ffd870', d < 0.6 ? 0.9 : 0.68, px + x, py + y); }
    E('#0c2430', jx - 8, jy + 2, 34, 6, 0.55); { const f = S.textures.getFrame('hv_sol'); c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, jx - 9, jy - 43, f.cutWidth, f.cutHeight); } c.drawImage(S.textures.get('havana_jeep').getSourceImage(), 0, 0, CELL, CELL, jx - 61, jy - 80, CELL, CELL); E('#fff4b0', sx - 1, sy, 9, 9, 0.3); E('#fffce8', sx - 1, sy, 4, 6, 0.9);
    // the line behind the hero: everybody who joined, on the road, long shadows away from the moon
    const L = [[206, 'reb1'], [183, 'far1'], [160, 'stu1'], [137, 'reb2'], [114, 'far2'], [91, 'stu2'], [68, 'wrk'], [45, 'far1'], [22, 'reb1']], ROAD = x => 212 + Math.sin(x * 0.03) * 7;
    const person = (key, x, y, fr) => { const f = S.textures.getFrame(key, fr); for (let k = 0; k < 20; k++) A('#0c2430', 0.42, x - 5 - k * 0.95, y - 1 + k * 0.28, 9, 1); const q = document.createElement('canvas'); q.width = f.cutWidth; q.height = f.cutHeight; const z = q.getContext('2d'); z.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); z.globalCompositeOperation = 'source-atop'; z.globalAlpha = 0.3; z.fillStyle = '#144058'; z.fillRect(0, 0, q.width, q.height); c.drawImage(q, Math.round(x - f.cutWidth / 2), Math.round(y - f.cutHeight)); };
    [...L].map(([x, k], i) => [x, Math.round(ROAD(x) + 5 + (i % 2) * 2), k, i]).sort((a, b) => a[1] - b[1]).forEach(([x, y, k, i]) => person('hv_' + k + (i % 2 ? '_w' : ''), x, y - (i % 2)));
    const hk = Object.keys(S.textures.list).find(k => /knight.*_8/.test(k)); if (hk) person(hk, 234, Math.round(ROAD(234) + 6), 0);
    // a stranger wants to join
    person('hv_far2', 344, 262); const w = 172, bx = 266, by = 208; R(O, bx - 1, by + 1, w + 2, 16); R(O, bx + 1, by - 1, w - 2, 20); R('#fff8e0', bx, by + 1, w, 16); R('#fff8e0', bx + 1, by, w - 2, 18); R('#d8d0b0', bx + 1, by + 16, w - 2, 2); for (let k = 0; k < 5; k++) { R(O, 340 + k, by + 18 + k, 9 - k * 2, 1); if (k < 4) R('#fff8e0', 341 + k, by + 18 + k, 7 - k * 2, 1); }
    window.__say = ['I was with Castro in Mexico', bx + w / 2, by + 9];
  });
}
