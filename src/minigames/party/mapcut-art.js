// The pictures of The Map Cutters, drawn once and kept: the palace hall and its floor map by day and by night, and each new country as a piece that stands up
// off the sheet. Big areas are filled dot by dot in one go, which is much faster than thousands of little boxes.
import { canvasTex, painter } from '../../fight/paint.js';
import { heroKey, myTone } from '../../core/skin.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { paintPeople } from '../../core/people.js';
import { MX as MX0, MY as MY0, MW, MH, OLD, loop } from './mapcut-land.js';
const INK = '#150c18';
const TONE = { sea: [['#4c4a64', '#444260'], ['#7890a4', '#6c849a']], none: [['#7c6860', '#72605a'], ['#dcb884', '#d0aa78']], rus: [['#4c5c50', '#445248'], ['#98a064', '#8c9458']], ger: [['#445474', '#3c4a68'], ['#8494a4', '#788898']], aus: [['#846038', '#785630'], ['#e8a848', '#d89a3c']], ott: [['#7c3c3c', '#703434'], ['#d06c48', '#c06040']], pol: [['#a84450', '#983a48'], ['#f07c60', '#e06c54']] };
const WIN = [60, 150, 240, 330, 420], SUNX = 240;
const sun = (x, y) => { if (y < 84 || y > 246) return false; const t = (y - 84) / 162, s = 1 + t * 0.62; for (const w of WIN) { const c = SUNX + (w - SUNX) * s, h = 19 * s; if (Math.abs(x - c) < h) { const u = (x - c) / h; return Math.abs(u) > 0.07 && Math.abs(t - 0.36) > 0.012 && Math.abs(t - 0.7) > 0.014 && !(t > 0.86 && (u * u + ((t - 0.86) / 0.14) ** 2) > 1); } } return false; };

function room(p, night) {
  const lit = night ? () => false : sun, SKY = night ? ['#28305c', '#242a54', '#20244a', '#1c2042', '#181c3a'] : ['#ffd88c', '#ffb45c', '#f08c50', '#c8605c', '#8c4464'], HILL = night ? ['#141430', '#0e0e26'] : ['#4c2c44', '#38203a'];
  const { R, E, P } = p; R('#2c1c30', 0, 0, 480, 84); for (let x = 0; x < 480; x += 6) R('#30203a', x, 0, 2, 84);
  // the windows: sky in flat bands, the sun, a dark garden, glazing bars
  for (const w of WIN) {
    R(INK, w - 25, 6, 50, 72); E(INK, w, 14, 25, 14); const inn = (y) => (y < 15 ? Math.round(21 * Math.sqrt(Math.max(0, 1 - ((15 - y) / 11) ** 2))) : 21);
    for (let y = 4; y < 76; y++) { const h = inn(y); if (!h) continue; for (let x = w - h; x < w + h; x++) { const d = Math.hypot((x - SUNX) * 0.55, y - 54), i = d < 17 ? 0 : d < 25 ? 1 : d < 40 ? 2 : d < 62 ? 3 : 4; let c = SKY[i]; if (!night && Math.hypot(x - SUNX, y - 54) < 16) c = '#fff2c4'; if (night && (x * 7 + y * 13) % 89 === 0 && y < 58) c = '#8c9cc8'; const hill = 64 + Math.round(Math.sin(x * 0.045) * 2 + Math.sin(x * 0.16) * 1.4); if (y > hill) c = HILL[0]; if (y > hill + 4) c = HILL[1]; R(c, x, y); } }
    for (const [tx, th] of [[-13, 17], [12, 13]]) { P(HILL[1], [[w + tx - 4, 70], [w + tx, 70 - th], [w + tx + 4, 70]]); }
    R('#4c2c34', w - 1, 5, 2, 71); for (const y of [16, 36, 56]) R('#4c2c34', w - 21, y, 42, 2); for (let y = 15; y < 76; y++) { R('#c8904c', w - 23, y, 1, 1); R('#7c5030', w + 22, y, 1, 1); } R('#c8904c', w - 24, 77, 48, 1); R('#5c3828', w - 26, 78, 52, 4);
  }
  // gilded pillars between them
  for (const x of [15, 105, 195, 285, 375, 465]) { R(INK, x - 9, 0, 18, 84); R('#54344c', x - 8, 0, 16, 84); R('#6c4458', x - 8, 0, 3, 84); R('#3c2440', x + 4, 0, 4, 84); R('#40284a', x - 2, 12, 1, 60); R('#40284a', x + 1, 12, 1, 60); for (const [y, h, c] of [[0, 9, '#8c5c34'], [1, 3, '#d8a04c'], [74, 10, '#6c4430'], [75, 2, '#d8a04c']]) R(c, x - 9, y, 18, h); R('#f0c878', x - 9, 1, 5, 1); E('#f0b458', x, 24, 3, 4); E('#a86c34', x + 1, 25, 1.6, 2.4); }
  // the wooden floor: long planks
  for (let y = 82; y < 270; y++) for (let x = 0; x < 480; x += 2) { const L = lit(x, y), b = Math.floor((y - 82) / 9), j = (x + (b % 2 ? 26 : 0) + b * 14) % 64 < 2 || (y - 82) % 9 === 0; R(L ? (j ? '#8c4c30' : (b % 3 ? '#c07840' : '#b46c3a')) : j ? '#24162a' : b % 3 ? '#402838' : '#3a2434', x, y, 2, 1); } R('#1c1020', 0, 82, 480, 2);
}
function weights(p) {
  const { R, E } = p, book = (x, y, w, a, b, e) => { R(INK, x - 1, y - 1, w + 2, 9); R(a, x, y, w, 4); R(e, x, y, w, 1); R('#d8c4a0', x + 1, y + 4, w - 1, 2); R(b, x, y + 6, w, 1); R('#e0b050', x + 3, y + 1, 2, 2); };
  book(10, 246, 26, '#6c3040', '#48202e', '#a0505c'); book(13, 239, 22, '#3c5468', '#283a4c', '#6c8ca0'); book(436, 244, 28, '#4c5c3c', '#34402a', '#84945c'); book(440, 237, 21, '#7c4c2c', '#54301c', '#bc7c44');
  // a brass lamp not yet lit, and an ink pot, on the top corners
  E(INK, 24, 98, 7, 3.4); E('#8c5c2c', 24, 97, 6, 2.6); R(INK, 22, 84, 5, 13); R('#d8a04c', 23, 84, 2, 13); R('#8c5c2c', 25, 84, 1, 13); E(INK, 24, 82, 8, 5); E('#3c6450', 24, 81.5, 7, 4); E('#74a47c', 22, 80, 3, 1.4); R(INK, 448, 88, 11, 11); R('#283450', 449, 90, 9, 8); R('#6078a0', 450, 90, 2, 7); R('#d8a04c', 451, 87, 5, 3); for (let i = 0; i < 12; i++) R(i > 7 ? '#c8b89c' : '#f4e4c4', 455 + Math.round(i * 0.6), 87 - i, 2 + (i > 3 ? 1 : 0), 1);
}
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, KEYS = ['sea', 'none', 'rus', 'ger', 'aus', 'ott'];
function sheet(p, night) {
  const { R, c } = p, G = OLD(), im = c.createImageData(MW, MH), D = im.data, C = {}, col = h => C[h] || (C[h] = rgb(h)); R('#1c1020', MX0 - 9, MY0 - 3, MW + 20, MH + 12); R('#5c4848', MX0 - 11, MY0 - 6, MW + 20, MH + 12);
  for (let y = MY0 - 6; y < MY0 + MH + 5; y++) for (let x = MX0 - 11; x < MX0 + MW + 9; x++) { if (x === MX0 && y >= MY0 && y < MY0 + MH) x = MX0 + MW; R(!night && sun(x, y) ? '#f4d8a4' : '#8c766c', x, y); }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, v = G[i], L = !night && sun(MX0 + x, MY0 + y) ? 1 : 0; let h = TONE[KEYS[v]][L][0]; if (v === 0) for (const n of [x > 2 ? i - 3 : i, x < MW - 3 ? i + 3 : i, i - 3 * MW, i + 3 * MW]) if (G[n] > 0) { h = L ? '#9cb0b8' : '#5c5870'; break; } if ((x < MW - 1 && G[i + 1] !== v) || (y < MH - 1 && G[i + MW] !== v)) h = L ? '#6c4030' : '#2c1c2c'; const q = col(h); D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; D[i * 4 + 3] = 255; }
  c.putImageData(im, MX0, MY0); for (const [x, y, w, h] of [[-5, -3, MW + 8, 1], [-5, MH + 1, MW + 8, 1], [-5, -3, 1, MH + 5], [MW + 3, -3, 1, MH + 5]]) R('#5c4038', MX0 + x, MY0 + y, w, h);
}
// each new country: shade, sunlight. France's land is blue, Britain's lands are all one rose red: at the end that says who took them.
export const TINT = { pol: ['#a84450', '#f07c60'], cze: ['#3c7474', '#7cc0a0'], yug: ['#6c4c8c', '#b48cbc'], aus: ['#8c8450', '#ecd888'], hun: ['#50743c', '#a4c064'], ger: ['#54688c', '#a4b8c4'], rus: ['#5c6c4c', '#acb46c'], tur: ['#8c5430', '#e8984c'], syr: ['#3c5c9c', '#7ca4d8'], irq: ['#a04868', '#ec8c94'], pal: ['#a04868', '#ec8c94'], egy: ['#a04868', '#ec8c94'] }, UP = 4;
export const PIECES = {};
function piece(S, k) {
  const L = loop(k), own = new Uint8Array(MW * MH); let x0 = 999, y0 = 999, x1 = 0, y1 = 0; for (const i of L.dots) { own[i] = 1; const x = i % MW, y = Math.floor(i / MW); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const w = x1 - x0 + 1, h = y1 - y0 + 1 + UP; PIECES[k] = [MX0 + x0, MY0 + y0 - UP, w, h];
  // drawn twice: with the sun on it, and for the evening
  for (const dark of [0, 1]) canvasTex(S, (dark ? 'mc_n_' : 'mc_p_') + k, w, h, p => {
    const im = p.c.createImageData(w, h), D = im.data, T = TINT[k].map(rgb), mul = (c, f, a = [0, 0, 0]) => c.map((v, i) => Math.min(255, v * f + a[i])), P = T.map((c, i) => ({ top: c, rim: mul(c, 1, i ? [30, 40, 50] : [50, 44, 40]), low: mul(c, 0.55), wall: mul(c, i ? 0.62 : 0.5, [0, 0, 6]) })), is = (x, y) => x >= 0 && x < MW && y >= 0 && y < MH && own[y * MW + x], put = (x, y, q) => { const i = (y * w + x) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255; };
    for (const i of [...L.dots].sort((a, b) => a - b)) { const x = i % MW, y = Math.floor(i / MW), q = P[!dark && sun(MX0 + x, MY0 + y) ? 1 : 0]; if (!is(x, y + 1)) for (let u = 0; u < UP; u++) put(x - x0, y - y0 + UP - u, q.wall); put(x - x0, y - y0, !is(x, y - 1) || !is(x - 1, y) ? q.rim : !is(x, y + 1) || !is(x + 1, y) ? q.low : q.top); }
    p.c.putImageData(im, 0, 0);
  });
}
export const LEADERS = [['mc_wilson', 204], ['mc_clemenceau', 240], ['mc_lloyd', 276]];
function leaders(S) {
  paintPeople(S, { mc_wilson: { skin: 'pale', tunic: '#2a2a3a', legs: '#4a4a5a', collar: '#ffffff', item: 'scroll', boots: INK, old: true }, mc_clemenceau: { skin: 'fair', tunic: '#3a3438', legs: '#3a3438', hat: (P, E) => { E('#e0b08c', 11.5, 8, 5.2, 4.6, false, 9); P('#f4d0a8', 9, 5, 4, 1, true); P('#e8e8e8', 6, 9, 2, 5); P('#e8e8e8', 16, 9, 2, 5); }, moustache: '#f0f0f0', collar: '#ffffff', item: 'staff' }, mc_lloyd: { skin: 'fair', tunic: '#3a4a5a', legs: '#2a2a3a', hair: '#c4c4cc', moustache: '#d8d8d8', collar: '#ffffff', item: 'book' } });
  for (const [k, x] of LEADERS) { const im = S.textures.get(k).getSourceImage(), w = im.width, h = im.height; canvasTex(S, k + '_r', w, h, p => { const c = p.c; c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(44,20,48,0.38)'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; const D = c.getImageData(0, 0, w, h).data, on = (a, b) => a >= 0 && a < w && b >= 0 && b < h && D[(b * w + a) * 4 + 3] > 100, side = x <= SUNX ? 1 : -1; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (on(a, b) && (!on(a + side, b) || !on(a, b - 1))) p.R('#ffc070', a, b); }); }
}
// thousands of tiny boxes go onto a plain memory canvas first (quick), and the finished picture is copied over in one go
const scene = (S, k, night) => canvasTex(S, k, 480, 270, o => { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; const p = painter(cv.getContext('2d', { willReadFrequently: true })); room(p, night); sheet(p, night); weights(p); o.c.drawImage(cv, 0, 0); });
export const STEPS = [
  S => scene(S, 'mc_day', false), S => scene(S, 'mc_night', true), S => leaders(S), ...Object.keys(TINT).map(k => S => { if (!PIECES[k]) piece(S, k); }),
  S => {
    canvasTex(S, 'mc_glow', 60, 34, p => { p.E('#ff9c40', 30, 17, 30, 17, 0.16); p.E('#ffb450', 30, 17, 20, 11, 0.22); p.E('#ffd880', 30, 17, 10, 5.5, 0.34); p.R('#fff4c8', 29, 16, 3, 3); });
    const pole = p => { p.R(INK, 1, 0, 3, 26); p.R('#d8a04c', 2, 1, 1, 24); }; canvasTex(S, 'mc_fr', 24, 26, p => { pole(p); p.R(INK, 3, 1, 20, 13); p.R('#2c4c9c', 4, 2, 6, 11); p.R('#f4f0e8', 10, 2, 6, 11); p.R('#cc3c3c', 16, 2, 6, 11); });
    canvasTex(S, 'mc_gb', 24, 26, p => { pole(p); p.R(INK, 3, 1, 20, 13); p.R('#24387c', 4, 2, 18, 11); for (let i = 0; i < 18; i++) for (const y of [2 + i * 10 / 17, 12 - i * 10 / 17]) p.R('#e8e8f0', 4 + i, y, 1, 1); p.R('#f4f0e8', 11, 2, 4, 11); p.R('#f4f0e8', 4, 6, 18, 4); p.R('#cc3c3c', 12, 2, 2, 11); p.R('#cc3c3c', 4, 7, 18, 2); });
    canvasTex(S, 'mc_pin', 9, 14, p => { p.R(INK, 0, 0, 3, 14); p.R('#e8c878', 1, 1, 1, 12); p.R(INK, 2, 0, 7, 7); p.R('#d84c3c', 3, 1, 5, 5); p.R('#f08c6c', 3, 1, 5, 1); });
  },
];
export const heroPic = S => { const k = heroKey(S, S.myCls || 'knight', myTone()), sh = sheetFor(S, k); return [sh || k, (d, ms) => (sh ? heroFrame(d, ms) : undefined)]; };
export const FEET = 94;
export function titleTex(S) {
  if (S.textures.exists('mc_title')) return 'mc_title'; STEPS.forEach(f => f(S)); const pic = k => S.textures.get(k).getSourceImage();
  return canvasTex(S, 'mc_title', 480, 270, p => { const c = p.c; c.drawImage(pic('mc_day'), 0, 0); for (const [k, x] of LEADERS) { const im = pic(k + '_r'); p.E('#24142a', x, FEET - 1, 10, 2.4); c.drawImage(im, x - (im.width >> 1), FEET - im.height); } for (const k of ['pol', 'yug', 'syr']) c.drawImage(pic('mc_p_' + k), PIECES[k][0], PIECES[k][1]); });
}
