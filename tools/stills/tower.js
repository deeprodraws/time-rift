// One still picture for The Tallest Tower (chapter 23, New York, 1929). D judges it before anything is built. Light plan: one huge low sun
// on the left, the city dark before it, and thin warm edges on every side of the steel that faces the sun. Lamps glow only in a few places.
import { canvasTex, mixc, rng, LINE } from '../../src/fight/paint.js';
import { heroKey } from '../../src/core/skin.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
const SUN = [132, 142, 50], STEEL = ['#ffd49a', '#c8745a', '#844558', '#582f50', '#382242'], BACK = ['#c87868', '#6c3e62', '#4c2e56', '#3c264c', '#2c1c3e'], BRICK = ['#ffc48c', '#a85c58', '#7c4256', '#64364e', '#4a2a46'], WOOD = ['#ffd89c', '#c88a62', '#8c5a54', '#5c3a4c'];

function sky({ R, E }) {
  const C = ['#17143c', '#281c52', '#432868', '#6a3476', '#983f76', '#c8586e', '#ee8262', '#fbae6c', '#fdd08c'], r = rng(29), [sx, sy, sr] = SUN;
  for (let y = 0; y < 270; y++) { const q = Math.min(7.99, y / 196 * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 80; i++) R(['#6a5ca8', '#a898e0', '#e8dcff'][Math.floor(r() * 3)], r() * 480, r() * r() * 66);
  for (let i = 8; i > 0; i--) E('#ffd48c', sx, sy, sr + i * 9, sr + i * 8, 0.035); E('#ffe6a4', sx, sy, sr, sr); E('#fff4cc', sx, sy - 2, sr - 5, sr - 6);
  for (const [x, y, w] of [[60, 50, 130], [176, 62, 90], [20, 74, 80], [236, 84, 110], [96, 92, 96], [212, 106, 70], [30, 112, 90], [470, 58, 90], [470, 96, 70]]) { const hot = Math.abs(x - sx) < 120; E('#6a3470', x, y, w / 2, 2.6, 0.75); E(hot ? '#ffc083' : '#d8687c', x + 4, y + 1.6, w / 2.3, 1.3, 0.9); E('#7a3c74', x - w * 0.2, y - 2, w / 5, 1.8, 0.7); }
}
// one building of the city: a block with steps near the top, as New York built them, and a rim on the side that faces the sun
function block(p, x, w, top, col, rim, r, lit, steps, end = 270) {
  const { R } = p, left = x + w / 2 > SUN[0]; let a = Math.round(x), b = Math.round(x + w), y = Math.round(top + steps * 13);
  R(col, a, y, b - a, end - y);
  const lip = (u, v, yy, h) => { R(mixc(col, rim, 0.55), u, yy, v - u, 1); R(rim, left ? u : v - 1, yy, 1, h); };
  lip(a, b, y, Math.min(70, end - y)); const wide = [a, b, y];
  for (let i = 0; i < steps; i++) { const cut = Math.max(2, Math.round((b - a) * 0.16)); a += cut; b -= cut; y -= 13 - i * 2; if (b - a < 5) break; R(col, a, y, b - a, 14); lip(a, b, y, 13); }
  for (let yy = wide[2] + 5; yy < end; yy += 5) for (let xx = wide[0] + 3; xx < wide[1] - 3; xx += 4) { const k = r(); if (k < lit) R(k < lit * 0.35 ? '#ffd890' : '#e88c5c', xx, yy, 2, 2); else if (k < 0.55) R(mixc(col, '#120a30', 0.22), xx, yy, 2, 2); }
  return [(a + b) / 2, y];
}
function city(p) {
  const { R, E, P, A } = p;
  for (const [col, rim, lo, hi, sd, lit, wmin] of [['#a04c70', '#ffb47c', 172, 206, 4, 0, 9], ['#6c386c', '#f0946c', 182, 226, 11, 0.05, 13], ['#452a58', '#cc7068', 204, 246, 23, 0.1, 18]]) { const r = rng(sd);
    for (let x = -8; x < 480;) { const w = wmin + r() * wmin * 1.5, k = r(), [cx, y] = block(p, x, w, lo + r() * (hi - lo), col, rim, r, lit, k > 0.6 ? 2 : k > 0.35 ? 1 : 0); if (k > 0.86) { R(col, cx - 1, y - 15, 2, 16); R(rim, cx - 1, y - 15, 1, 15); } x += w + (r() < 0.25 ? 3 : 0); }
    for (let i = 0; i < 6; i++) A('#e87864', 0.035, 0, 218 + i * 9, 480, 60); }
  // the one finished giant stands right before the sun: a stepped crown and a needle
  const r = rng(8), D = '#4e2c5c', H = '#ffcf8c', cx = 158; block(p, cx - 19, 38, 158, D, '#ffb070', r, 0.09, 0); block(p, cx - 14, 28, 128, D, '#ffb070', r, 0.08, 0, 160);
  for (let y = 82; y < 128; y++) { const t = (y - 82) / 46, h = Math.max(1, Math.round(11 * Math.pow(t, 0.72))); R(D, cx - h, y, h * 2, 1); R(H, cx - h, y); R(H, cx + h - 1, y); if (y % 9 === 1 && h > 3) R('#a0586c', cx - h + 1, y, h * 2 - 2, 1); }
  for (const [y, h] of [[98, 2], [107, 3], [117, 5]]) for (let x = -h; x <= h; x += 3) P('#ffd890', [[cx + x - 1, y + 4], [cx + x + 0.5, y], [cx + x + 2, y + 4]]); R(D, cx - 1, 56, 2, 28); R(H, cx - 1, 56, 1, 26); E('#ffffff', cx, 55, 1, 1, 0.8);
}
// a roof close by, with a water tank on legs, frames the corner
function tank(p) {
  const { R, P } = p, r = rng(14), x = 34, D = ['#ffb478', '#6c3c5c', '#3c2448', '#281a38'];
  R(LINE, -2, 247, 92, 24); R(D[2], -2, 249, 90, 22); R(D[0], -2, 248, 91, 1); R(D[0], 88, 249, 1, 21); for (let yy = 254; yy < 270; yy += 4) for (let xx = -2 + (yy % 8 ? 0 : 5); xx < 86; xx += 10) R(D[3], xx, yy, 8, 1);
  for (const q of [-15, -5, 5, 14]) { R(LINE, x + q - 1, 222, 4, 26); R(D[2], x + q, 222, 2, 26); R(D[0], x + q + 1, 222, 1, 26); } for (let i = 0; i < 20; i++) { R(D[1], x - 13 + i, 226 + i); R(D[1], x + 13 - i, 226 + i); }
  for (let y = 190; y < 223; y++) { const h = 18; R(LINE, x - h - 1, y, h * 2 + 2, 1); for (let q = -h; q < h; q++) R(q > h - 3 ? D[0] : q > 6 ? D[1] : (q + 40) % 5 === 0 ? D[3] : D[2], x + q, y); if (y % 9 === 3) R(D[3], x - h, y, h * 2 - 2, 1); }
  P(LINE, [[x - 22, 191], [x, 175], [x + 22, 191]]); P(D[2], [[x - 19, 190], [x, 177], [x + 19, 190]]); for (let i = 0; i < 19; i++) R(D[0], x + i, 177 + Math.round(i * 0.7)); void r;
}
// steel. sun = how much of the light still reaches this far, 1 at the left edge of the tower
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
  for (let x = x0 + 9; x < x1 - 12; x += 21) { const on = r() < 0.55; R(LINE, x - 1, y0 + 11, 14, 29); for (let j = 0; j < 27; j++) R(on ? mixc('#ffe6a4', '#e8844c', j / 27) : mixc('#5a3a70', '#33264e', j / 27), x, y0 + 12 + j, 12, 1); const L = on ? '#8a4640' : '#241a3c'; R(L, x + 5, y0 + 12, 2, 27); R(L, x, y0 + 24, 12, 1); R(BRICK[1], x - 2, y0 + 40, 16, 2); R(BRICK[0], x - 2, y0 + 40, 5, 1); } A('#1c1238', 0.35, x0, y0, x1 - x0, 5);
}
const FONT = { $: '01110 10101 11100 01110 00111 10101 01110', 0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '01110 10000 10000 11110 10001 10001 01110', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110' };
function price(p, x, y, s, C) { // a painted plank: what a share costs on this floor
  const { R } = p, w = s.length * 6 + 7; R(LINE, x - 1, y - 1, w + 2, 15); R(WOOD[2], x, y, w, 13); R(WOOD[1], x, y, w, 1); R(WOOD[0], x, y, 1, 13); R(WOOD[3], x, y + 12, w, 1); R('#432a42', x + 1, y + 1, w - 2, 11); [...s].forEach((ch, i) => FONT[ch].split(' ').forEach((row, j) => [...row].forEach((b, k) => { if (b === '1') R(C, x + 4 + i * 6 + k, y + 3 + j); })));
}
function planks(p, x0, x1, y) { const { R } = p; R(LINE, x0 - 1, y - 4, x1 - x0 + 2, 4); for (let x = x0; x < x1; x += 26) { const b = Math.min(x1, x + 25); R(WOOD[2], x, y - 3, b - x, 3); R(WOOD[1], x, y - 3, b - x, 1); R(WOOD[0], x, y - 3, 3, 1); } }

function tower(p) {
  const { R, A } = p, X = [262, 330, 398, 466], Y = [76, 142, 208];
  // the far side of the frame, darker and a little higher
  for (const x of [292, 360, 428]) post(p, x, 62, 270, BACK, 6); for (const y of [64, 130, 196, 262]) beam(p, 268, 480, y, BACK, 6);
  strut(p, 302, 146, 352, 192, BACK); strut(p, 352, 146, 302, 192, BACK); for (let i = 0; i < 4; i++) A('#a04860', 0.05, 262, 150 + i * 30, 218, 120);
  wall(p, 340, 398, 218, 270, 5); wall(p, 408, 466, 218, 270, 6); wall(p, 408, 466, 152, 208, 9);
  for (const x of X) post(p, x, x === 466 ? 60 : 40, 270);
  beam(p, 262, 480, Y[0]); beam(p, 200, 480, Y[1]); beam(p, 262, 480, Y[2]); for (const y of Y) for (const x of X) plate(p, x, y);
  planks(p, 345, 394, Y[0]); planks(p, 345, 394, Y[1]); planks(p, 277, 326, Y[2]);
  // a ladder from floor to floor
  for (const [x, a, b] of [[368, 80, 142], [306, 146, 208]]) { for (const q of [0, 11]) { R(LINE, x + q - 1, a - 10, 4, b - a + 10); R(WOOD[1], x + q, a - 10, 2, b - a + 10); R(WOOD[0], x + q, a - 10, 1, b - a + 10); } for (let y = a - 6; y < b; y += 6) { R(LINE, x + 2, y - 1, 9, 4); R(WOOD[1], x + 2, y, 9, 2); R(WOOD[0], x + 2, y, 9, 1); } }
  lamp(p, 350, 90); lamp(p, 290, 156); lamp(p, 430, 90);
  price(p, 280, 173, '$300', '#ffe08c'); price(p, 286, 105, '$350', '#ffe08c');
}
// the crane on top, swinging the next beam in from the sky
function crane(p) {
  const { R, E } = p, mast = [337, 40], tip = [226, 10], rope = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R('#2a1a38', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
  strut(p, 334, -4, 334, 74, STEEL); strut(p, 342, -4, 342, 74, STEEL); for (let y = 2; y < 72; y += 12) { strut(p, 336, y, 341, y + 6, STEEL); }
  const [ax, ay] = [335, 52]; strut(p, ax, ay, tip[0], tip[1], STEEL); strut(p, ax, ay + 8, tip[0] + 4, tip[1] + 6, STEEL); for (let i = 1; i < 12; i++) { const q = i / 12, x = ax + (tip[0] - ax) * q, y = ay + (tip[1] - ay) * q; R(STEEL[1], x, y + 2, 2, 7); }
  rope(337, 0, 228, 11); rope(228, 14, 228, 52); R(LINE, 225, 50, 7, 6); R(WOOD[1], 226, 51, 5, 4); rope(228, 56, 202, 72); rope(228, 56, 254, 72); beam(p, 190, 266 - 12, 72, STEEL, 9); void mast; void E;
}
function hero(S, c, x, y) {
  let key; try { key = heroKey(S, 'knight', 0); } catch { key = Object.keys(S.textures.list).find(k => /knight/.test(k)); } const sheet = sheetFor(S, key), f = sheet ? S.textures.getFrame(sheet, heroFrame(2, 0)) : S.textures.getFrame(key); if (!f) return null;
  c.imageSmoothingEnabled = false; c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(x - f.cutWidth / 2), y - f.cutHeight, f.cutWidth, f.cutHeight); return [f.cutWidth, f.cutHeight];
}
export const still = S => canvasTex(S, 'still_tower', 480, 270, p => {
  const { R, A } = p; sky(p); city(p); tank(p); tower(p); crane(p); window.__heroSize = hero(S, p.c, 222, 142);
  for (let i = 0; i < 5; i++) A('#1a1034', 0.07, 440 + i * 8, 0, 60, 270);
});
