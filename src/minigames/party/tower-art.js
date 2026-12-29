// The pictures of The Tallest Tower, all painted in code, from the still D approved (tools/stills/tower.js). Light plan: one huge low sun
// on the left, the city dark before it, warm edges on the steel. During the round the sun sinks and a night copy of the city fades in.
import { canvasTex, mixc, rng, LINE } from '../../fight/paint.js';
import { FLOOR } from './tower-rules.js';
export const SUN = [132, 142, 50];
const STEEL = ['#ffd49a', '#c8745a', '#844558', '#582f50', '#382242'], BACK = ['#c87868', '#6c3e62', '#4c2e56', '#3c264c', '#2c1c3e'], BRICK = ['#ffc48c', '#a85c58', '#7c4256', '#64364e', '#4a2a46'], WOOD = ['#ffd89c', '#c88a62', '#8c5a54', '#5c3a4c'];
let LIT = [];                                              // lit windows of the picture being painted: they stay warm at night
function sky({ R, E }) {
  const C = ['#17143c', '#281c52', '#432868', '#6a3476', '#983f76', '#c8586e', '#ee8262', '#fbae6c', '#fdd08c'], r = rng(29), [sx] = SUN;
  for (let y = 0; y < 270; y++) { const q = Math.min(7.99, y / 196 * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 80; i++) R(['#6a5ca8', '#a898e0', '#e8dcff'][Math.floor(r() * 3)], r() * 480, r() * r() * 66);
  for (const [x, y, w] of [[60, 50, 130], [176, 62, 90], [20, 74, 80], [236, 84, 110], [96, 92, 96], [212, 106, 70], [30, 112, 90], [470, 58, 90], [470, 96, 70]]) { const hot = Math.abs(x - sx) < 120; E('#6a3470', x, y, w / 2, 2.6, 0.75); E(hot ? '#ffc083' : '#d8687c', x + 4, y + 1.6, w / 2.3, 1.3, 0.9); E('#7a3c74', x - w * 0.2, y - 2, w / 5, 1.8, 0.7); }
}
function block(p, x, w, top, col, rim, r, lit, steps, end = 270) {
  const { R } = p, left = x + w / 2 > SUN[0]; let a = Math.round(x), b = Math.round(x + w), y = Math.round(top + steps * 13);
  R(col, a, y, b - a, end - y);
  const lip = (u, v, yy, h) => { R(mixc(col, rim, 0.55), u, yy, v - u, 1); R(rim, left ? u : v - 1, yy, 1, h); };
  lip(a, b, y, Math.min(70, end - y)); const wide = [a, b, y];
  for (let i = 0; i < steps; i++) { const cut = Math.max(2, Math.round((b - a) * 0.16)); a += cut; b -= cut; y -= 13 - i * 2; if (b - a < 5) break; R(col, a, y, b - a, 14); lip(a, b, y, 13); }
  for (let yy = wide[2] + 5; yy < end; yy += 5) for (let xx = wide[0] + 3; xx < wide[1] - 3; xx += 4) { const k = r(); if (k < lit) { R(k < lit * 0.35 ? '#ffd890' : '#e88c5c', xx, yy, 2, 2); LIT.push([xx, yy, 2, 2]); } else if (k < 0.55) R(mixc(col, '#120a30', 0.22), xx, yy, 2, 2); }
  return [(a + b) / 2, y];
}
function rows(p, list) {
  const { R, E, P, A } = p; void E; void P;
  for (const [col, rim, lo, hi, sd, lit, wmin] of list) { const r = rng(sd);
    for (let x = -8; x < 480;) { const w = wmin + r() * wmin * 1.5, k = r(), [cx, y] = block(p, x, w, lo + r() * (hi - lo), col, rim, r, lit, k > 0.6 ? 2 : k > 0.35 ? 1 : 0); if (k > 0.86) { R(col, cx - 1, y - 15, 2, 16); R(rim, cx - 1, y - 15, 1, 15); } x += w + (r() < 0.25 ? 3 : 0); }
    for (let i = 0; i < 6; i++) A('#e87864', 0.035, 0, 218 + i * 9, 480, 60); }
}
function giant(p) {
  const { R, E, P } = p;
  // the one finished giant stands right before the sun: a stepped crown and a needle
  const r = rng(8), D = '#4e2c5c', H = '#ffcf8c', cx = 158; block(p, cx - 19, 38, 158, D, '#ffb070', r, 0.09, 0); block(p, cx - 14, 28, 128, D, '#ffb070', r, 0.08, 0, 160);
  for (let y = 82; y < 128; y++) { const t = (y - 82) / 46, h = Math.max(1, Math.round(11 * Math.pow(t, 0.72))); R(D, cx - h, y, h * 2, 1); R(H, cx - h, y); R(H, cx + h - 1, y); if (y % 9 === 1 && h > 3) R('#a0586c', cx - h + 1, y, h * 2 - 2, 1); }
  for (const [y, h] of [[98, 2], [107, 3], [117, 5]]) for (let x = -h; x <= h; x += 3) P('#ffd890', [[cx + x - 1, y + 4], [cx + x + 0.5, y], [cx + x + 2, y + 4]]); R(D, cx - 1, 56, 2, 28); R(H, cx - 1, 56, 1, 26); E('#ffffff', cx, 55, 1, 1, 0.8);
}
function beam(p, x0, x1, y, C = STEEL, h = 10) {
  const { R } = p; R(LINE, x0 - 1, y - 1, x1 - x0 + 2, h + 2);
  R(C[3], x0, y, x1 - x0, h); R(C[1], x0, y, x1 - x0, 2); R(C[4], x0, y + 2, x1 - x0, 1); R(C[2], x0, y + h - 2, x1 - x0, 1); R(C[4], x0, y + h - 1, x1 - x0, 1);
  for (let x = x0 + 9; x < x1 - 3; x += 20) { R(C[2], x, y + 3, 2, h - 5); R(C[1], x, y + 3, 1, h - 5); } for (let x = x0; x < x1; x++) R(mixc(C[0], C[1], Math.min(1, Math.max(0, (x - 214) / 190))), x, y); R(C[0], x0, y, 1, h);
}
function post(p, x, y0, y1, C = STEEL, w = 10) {
  const { R } = p, dim = Math.min(0.65, Math.max(0, (x - 262) / 300)); R(LINE, x - 1, y0, w + 2, y1 - y0); R(C[3], x, y0, w, y1 - y0); R(mixc(C[0], C[1], dim), x, y0, 1, y1 - y0); R(C[1], x + 1, y0, 1, y1 - y0); R(C[4], x + 3, y0, 1, y1 - y0); R(C[4], x + w - 2, y0, 2, y1 - y0);
  for (let y = y0 + 4; y < y1 - 2; y += 7) { R(C[1], x + 5, y); R(C[4], x + 5, y + 1); }
}
function plate(p, x, y, C = STEEL) { const { R } = p; R(LINE, x - 5, y - 5, 20, 20); R(C[2], x - 4, y - 4, 18, 18); R(C[1], x - 4, y - 4, 18, 1); R(C[0], x - 4, y - 4, 1, 18); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { if (a && b && a < 3 && b < 3) continue; R(C[0], x - 2 + a * 4, y - 2 + b * 4); R(C[4], x - 2 + a * 4, y - 1 + b * 4); } }
function strut(p, x0, y0, x1, y1, C) { const { R } = p, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k < 3; k++) for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (k === 0) R(LINE, x - 1, y - 1, 5, 5); else if (k === 1) R(C[3], x, y, 3, 3); else R(C[1], x, y); } }
function lamp(p, x, y) { const { R, E } = p; for (let i = 6; i > 0; i--) E('#ffb060', x, y + 5, 3 + i * 4, 3 + i * 4, 0.06); R(LINE, x, y - 3, 1, 5); R('#5c3a4c', x - 2, y + 1, 5, 2); R('#ffe6a0', x - 1, y + 3, 3, 3); R('#fffbe0', x, y + 3, 1, 2); }
function wall(p, x0, x1, y0, y1, seed) { // the finished part of the tower: brick and windows, still closing in on the steel
  const { R, A } = p, r = rng(seed); R(LINE, x0, y0, x1 - x0, y1 - y0); for (let y = y0, j = 0; y < y1; y += 3, j++) for (let x = x0 - (j % 2) * 4; x < x1; x += 8) { const a = Math.max(x0, x), b = Math.min(x1, x + 7); if (b > a) R(BRICK[2 + Math.floor(r() * 2)], a, y, b - a, 2); }
  for (let x = x0 + 9; x < x1 - 12; x += 21) { const on = r() < 0.55; if (on) LIT.push([x, y0 + 12, 12, 27]); R(LINE, x - 1, y0 + 11, 14, 29); for (let j = 0; j < 27; j++) R(on ? mixc('#ffe6a4', '#e8844c', j / 27) : mixc('#5a3a70', '#33264e', j / 27), x, y0 + 12 + j, 12, 1); const L = on ? '#8a4640' : '#241a3c'; R(L, x + 5, y0 + 12, 2, 27); R(L, x, y0 + 24, 12, 1); R(BRICK[1], x - 2, y0 + 40, 16, 2); R(BRICK[0], x - 2, y0 + 40, 5, 1); } A('#1c1238', 0.35, x0, y0, x1 - x0, 5);
}
const FONT = { $: '01110 10101 11100 01110 00111 10101 01110', 0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '01110 10000 10000 11110 10001 10001 01110', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110' };
// ---------- the pieces the game moves ----------
// Every floor is put together from three pictures: the frame behind (look 0 and 1 are partly bricked up), the steel you walk on, and a ladder.
export const TX = 254, TW = 226, TH = FLOOR + 16;         // where a floor's pictures start, and their size. The walking line is FLOOR down.
const at = (p, x, y, f) => { p.c.save(); p.c.translate(x, y); f(p); p.c.restore(); };
function frame(p, look) {
  at(p, -TX, 0, q => { for (const x of [292, 360, 428]) post(q, x, 0, FLOOR, BACK, 6); beam(q, 268, 480, FLOOR - 12, BACK, 6);
    if (look === 0) wall(q, 340, 398, 0, FLOOR, 5); if (look <= 1) wall(q, 408, 466, 0, FLOOR, 6 + look * 3); if (look === 2) { strut(q, 302, 10, 352, 52, BACK); strut(q, 352, 10, 302, 52, BACK); }
    for (const x of [262, 330, 398, 466]) post(q, x, 0, FLOOR); });
}
function steel(p, hole) {
  at(p, -TX, FLOOR, q => { const { R } = q, cut = hole < 0 ? null : [[284, 318], [352, 386], [419, 453]][hole], parts = cut ? [[256, cut[0]], [cut[1], 480]] : [[256, 480]];
    for (const [a, b] of parts) beam(q, a, b, 0); if (cut) { for (const [x, d] of [[cut[0], -1], [cut[1], 1]]) { R('#ffe08c', d < 0 ? x - 3 : x, 0, 3, 3); R(LINE, d < 0 ? x - 6 : x + 3, 0, 3, 3); R('#ffe08c', d < 0 ? x - 9 : x + 6, 0, 3, 3); } }
    for (const x of [262, 330, 398, 466]) plate(q, x, 0); });
}
function ladder(p) { const { R } = p, a = 10, b = FLOOR + 10; for (const q of [1, 14]) { R(LINE, q - 1, 0, 4, b); R(WOOD[1], q, 1, 2, b - 2); R(WOOD[0], q, 1, 1, b - 2); } for (let y = 4; y < b - 3; y += 6) { R(LINE, 3, y - 1, 11, 4); R(WOOD[1], 3, y, 11, 2); R(WOOD[0], 3, y, 11, 1); } void a; }
// the beam the crane lends you, on its cable. The cable reaches past the top of the screen.
export const CABLE = 230;
function sling(p) { const { R } = p, line = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { R('#2a1a38', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 2, 1); } }; line(38, 0, 38, CABLE - 62); R(LINE, 34, CABLE - 64, 10, 9); R(WOOD[1], 35, CABLE - 63, 8, 7); R(WOOD[0], 35, CABLE - 63, 1, 7); line(38, CABLE - 56, 8, CABLE - 1); line(38, CABLE - 56, 68, CABLE - 1); }
function lent(p) { at(p, -172, 1, q => { beam(q, 174, 248, 0, STEEL, 9); for (const x of [180, 239]) { q.R(LINE, x - 1, -1, 5, 11); q.R('#ffe08c', x, 0, 3, 9); } }); }
function booth(p) { // the broker's window, where a share turns into real money
  const { R, E, A } = p; for (let i = 6; i > 0; i--) E('#ffb860', 45, 34, 18 + i * 5, 14 + i * 4, 0.05); R(LINE, 8, 14, 74, 48); for (let x = 9; x < 81; x += 6) { R(WOOD[2], x, 15, 5, 46); R(WOOD[3], x + 5, 15, 1, 46); } R(WOOD[0], 9, 15, 1, 46); R(LINE, 20, 24, 50, 22); for (let j = 0; j < 20; j++) R(mixc('#ffeeb4', '#f0964c', j / 20), 21, 25 + j, 48, 1);
  for (let x = 27; x < 68; x += 7) R('#8a4640', x, 25, 1, 20); R(LINE, 16, 45, 58, 5); R(WOOD[1], 17, 46, 56, 3); R(WOOD[0], 17, 46, 56, 1); R(LINE, 4, 0, 82, 17); R('#2f6b46', 5, 1, 80, 15); R('#58a468', 5, 1, 80, 1); R('#1f4a38', 5, 14, 80, 2); const F = ['01111 10000 10000 01110 00001 00001 11110', '11111 10000 10000 11110 10000 10000 11111', '10000 10000 10000 10000 10000 10000 11111', '10000 10000 10000 10000 10000 10000 11111'];
  F.forEach((g, i) => g.split(' ').forEach((row, j) => [...row].forEach((b, k) => { if (b === '1') { R('#fff0b8', 14 + i * 16 + k * 2.4, 2 + j * 1.8, 3, 2); } }))); void A;
}
// falling steel: three beams, each at its own slant
function junk(p, k) { const s = [[4, 30, 40, 12], [4, 10, 42, 26], [10, 4, 20, 42]][k]; strut(p, s[0], s[1], s[2], s[3], STEEL); strut(p, s[0] + 1, s[1] + 3, s[2] + 1, s[3] + 3, STEEL); }
function dust(p) { const { E } = p, r = rng(9); for (const [col, dy, n] of [['#6a4a70', 0, 34], ['#8c6484', 6, 30], ['#b88894', 13, 22]]) for (let i = 0; i < n; i++) { const x = 12 + r() * 226, q = 7 + r() * 9; E(col, x, 26 + dy * 0.6 + r() * 9, q, q * 0.75, 0.9); } }

function night(S, key, from) {
  if (S.textures.exists(key)) return;
  const src = S.textures.get(from).getSourceImage(), lit = src.lit || [], t = S.textures.createCanvas(key, src.width, src.height), c = t.getContext(); c.drawImage(src, 0, 0);
  const d = c.getImageData(0, 0, src.width, src.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.4 + a[i + 1] * 0.4 + a[i + 2] * 0.2; a[i] = l * 0.3 + a[i] * 0.1 + 6; a[i + 1] = l * 0.36 + a[i + 1] * 0.08 + 6; a[i + 2] = l * 0.55 + a[i + 2] * 0.22 + 20; } c.putImageData(d, 0, 0);
  for (const [x, y, w, h] of lit) c.drawImage(src, x, y, w, h, x, y, w, h); t.refresh();
}
const layer = (S, key, w, h, paint) => { if (S.textures.exists(key)) return; LIT = []; canvasTex(S, key, w, h, paint); S.textures.get(key).getSourceImage().lit = LIT; };
const ROWS = [['#a04c70', '#ffb47c', 172, 206, 4, 0, 9], ['#6c386c', '#f0946c', 182, 226, 11, 0.05, 13], ['#452a58', '#cc7068', 204, 246, 23, 0.1, 18]];
export const skyTex = S => canvasTex(S, 'tower_sky', 480, 270, sky);
export function paintCity(S) {
  canvasTex(S, 'tower_sky_n', 480, 270, ({ R }) => {
    const C = ['#070822', '#0b0d2e', '#11133c', '#1a1a4c', '#28235a', '#3c2f68', '#573f74', '#6c4a78'], r = rng(12); for (let y = 0; y < 270; y++) { const q = Math.min(6.99, y / 210 * 7), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
    for (let i = 0; i < 240; i++) R(['#5a60ac', '#8890dc', '#d0d8ff'][Math.floor(r() * 3)], r() * 480, r() * r() * 170); for (let i = 0; i < 12; i++) { const x = r() * 480, y = 48 + r() * 70; R('#ffffff', x, y); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) R('#6c78cc', x + a, y + b); } });
  canvasTex(S, 'tower_sun', 270, 250, ({ E }) => { const x = 135, y = 125, r = SUN[2]; for (let i = 8; i > 0; i--) E('#ffd48c', x, y, r + i * 9, r + i * 8, 0.035); E('#ffe6a4', x, y, r, r); E('#fff4cc', x, y - 2, r - 5, r - 6); });
  layer(S, 'tower_far', 480, 270, p => rows(p, ROWS.slice(0, 1))); layer(S, 'tower_mid', 480, 270, p => { rows(p, ROWS.slice(1, 2)); giant(p); }); layer(S, 'tower_near', 480, 270, p => rows(p, ROWS.slice(2)));
  for (const k of ['far', 'mid', 'near']) night(S, `tower_${k}_n`, 'tower_' + k);
}
export function paintTower(S) {
  for (let k = 0; k < 4; k++) { layer(S, 'tower_frame_' + k, TW, FLOOR, p => frame(p, k)); if (k < 2) { const src = S.textures.get('tower_frame_' + k).getSourceImage(); canvasTex(S, 'tower_lit_' + k, TW, FLOOR, p => { for (const [x, y, w, h] of src.lit) p.c.drawImage(src, x - TX, y, w, h, x - TX, y, w, h); }); } }
  for (let h = -1; h < 3; h++) canvasTex(S, 'tower_steel_' + h, TW, TH, p => steel(p, h)); canvasTex(S, 'tower_ladder', 17, FLOOR + 10, ladder);
  canvasTex(S, 'tower_sling', 78, CABLE, sling); canvasTex(S, 'tower_lent', 78, 13, lent); canvasTex(S, 'tower_booth', 90, 62, booth); for (let k = 0; k < 3; k++) canvasTex(S, 'tower_junk_' + k, 50, 50, p => junk(p, k)); canvasTex(S, 'tower_dust', 250, 56, dust);
  canvasTex(S, 'tower_lamp', 60, 60, p => lamp(p, 30, 22));
  canvasTex(S, 'tower_sign', 27, 15, ({ R }) => { R(LINE, 0, 0, 27, 15); R(WOOD[2], 1, 1, 25, 13); R(WOOD[1], 1, 1, 25, 1); R(WOOD[0], 1, 1, 1, 13); R(WOOD[3], 1, 13, 25, 1); R('#432a42', 2, 2, 23, 11); });
  canvasTex(S, 'tower_cloud', 150, 16, ({ E }) => { E('#7a3c74', 60, 6, 40, 3, 0.8); E('#c8587a', 76, 9, 70, 3.4, 0.9); E('#ffb47c', 80, 11.5, 62, 1.8, 0.95); });
  canvasTex(S, 'tower_board', 150, 72, ({ R }) => { for (const x of [14, 130]) { R(LINE, x, 58, 7, 14); R(WOOD[2], x + 1, 58, 5, 14); R(WOOD[1], x + 1, 58, 1, 14); } R(LINE, 0, 0, 150, 64); R('#2c1c3e', 1, 1, 148, 62); R(WOOD[2], 1, 1, 148, 13); R(WOOD[1], 1, 1, 148, 1); R(WOOD[3], 1, 13, 148, 1); R(WOOD[1], 1, 1, 1, 62); R(WOOD[0], 148, 1, 1, 62); R(WOOD[3], 1, 62, 148, 1); for (let i = 1; i < 4; i++) R('#3c284c', 4, 14 + i * 12, 142, 1); });
  // the four weak spots as small pictures: a sack of grain, a coin, a wall, a line that shoots up
  const I = [({ R, E }) => { E(LINE, 5.5, 6.5, 5.4, 5); E('#d8a050', 5.5, 6.5, 4.4, 4); R(LINE, 3, 0, 5, 3); R('#ffe08c', 4, 1, 3, 2); R('#8c5a3c', 5, 5, 1, 4); }, ({ R, E }) => { E(LINE, 5.5, 5.5, 5.5, 5.5); E('#ffd75e', 5.5, 5.5, 4.4, 4.4); R('#8c5a2c', 5, 2, 1, 7); R('#8c5a2c', 4, 3, 3, 1); R('#8c5a2c', 4, 5, 3, 1); R('#8c5a2c', 4, 7, 3, 1); }, ({ R }) => { R(LINE, 0, 1, 11, 10); for (const [x, y, w] of [[1, 2, 4], [6, 2, 4], [1, 5, 2], [4, 5, 4], [9, 5, 1], [1, 8, 4], [6, 8, 4]]) R('#d8685c', x, y, w, 2); }, ({ R }) => { R(LINE, 0, 0, 11, 11); R('#203a44', 1, 1, 9, 9); for (const [x, y] of [[1, 8], [2, 7], [3, 8], [4, 6], [5, 5], [6, 6], [7, 4], [8, 2], [9, 1]]) R('#7ef0a0', x, y, 1, 2); }]; I.forEach((f, i) => canvasTex(S, 'tower_icon_' + i, 11, 12, f));
}
