// The Last Sparrows: the art, all drawn as pixel art: flat colors, crisp edges, one bright rim on the sun side. Light plan: a huge low sun right of the
// middle in a sky of glowing rings; purple shadow on every left side. Land: tools/blender/sparrows_land.py. Birds, trees, houses: sparrows_sprites.py.
import { canvasTex, rng } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
import * as F from './sparrows-rules.js';
const O = '#1a1030', SUN = [318, 84], RINGS = [['#ffc070', 58], ['#ffa05c', 76], ['#f88458', 98], ['#e86c60', 124], ['#c8546c', 156], ['#9c4474', 196], ['#743874', 244], ['#54306c', 300], ['#3c285c', 999]];
const val = (() => { const r = rng(23), g = Array.from({ length: 4096 }, r); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), e = x - i, f = y - j, a = e * e * (3 - 2 * e), b = f * f * (3 - 2 * f), q = (u, v) => g[((v & 63) << 6) | (u & 63)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; })();
export const GROUND = 236, FIELD = F.STOP * F.SPEED;
export function drawSky({ R }) {
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.25); let i = RINGS.findIndex(r => d < r[1]); if (i < RINGS.length - 1 && d > RINGS[i][1] - 3 && (x + y) % 2) i++; R(RINGS[i][0], x, y); }
  for (let y = -46; y <= 46; y++) { const w = Math.round(Math.sqrt(2150 - y * y)); R('#ffe9a0', SUN[0] - w, SUN[1] + y, w * 2, 1); }
  // evening clouds: straight stacked streaks with a lit under edge
  for (const [x, y, w, a, b] of [[58, 24, 62, '#5c3470', '#a04c74'], [92, 28, 40, '#5c3470', '#a04c74'], [196, 40, 44, '#a04870', '#f08c60'], [170, 44, 26, '#a04870', '#f08c60'], [414, 34, 50, '#8c4070', '#e07c60'], [446, 38, 34, '#8c4070', '#e07c60'], [270, 78, 34, '#d86458', '#ffd080'], [362, 66, 30, '#d86458', '#ffd080'], [380, 69, 22, '#d86458', '#ffd080'], [24, 62, 34, '#743874', '#b85474'], [462, 74, 26, '#b04c6c', '#f8945c'], [330, 14, 30, '#743874', '#c85c70'], [110, 72, 26, '#8c4070', '#d86c64']]) { R(a, x - w, y, w * 2, 2); R(a, x - w * 0.6, y - 2, w * 1.1, 2); R(a, x - w * 0.2, y - 3, w * 0.5, 1); R(b, x - w * 0.9, y + 2, w * 1.7, 1); }
}
export const skyTex = S => { canvasTex(S, 'sp_sky', 480, 270, drawSky); return 'sp_sky'; };
// the netting of one gap kind between two bamboo poles. (0, 0) is y 16 on the screen
export const NET = { w: 76, h: GROUND - 14, y: 16 };
export function drawNet({ R }, kind) {
  const parts = F.NETS[kind], top = Math.min(...parts.map(q => q[0])) - 7 - NET.y;
  for (const [y0, y1] of parts) for (let x = 12; x < NET.w - 11; x++) { const u = (x - 12) / (NET.w - 24), sag = Math.round(Math.sin(u * 3.14) * 6), a = y0 - NET.y + sag, b = y1 - NET.y, c = u > 0.55 ? '#ffdc98' : '#d09890'; for (let y = a; y < b; y++) if ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0) R(c, x, y); R(O, x, a - 2, 1, 1); R('#fff0b8', x, a - 1, 1, 2); R('#e8a878', x, b - 1, 1, 2); R(O, x, b + 1); }
  for (const x of [7, NET.w - 12]) { R(O, x, top - 1, 5, NET.h - top + 1); for (let y = top; y < NET.h; y++) { const k = (y - top) % 15; R(k === 0 ? '#3c2448' : '#84485c', x + 1, y); R(k === 0 ? '#84485c' : '#c88050', x + 2, y); R(k === 0 ? '#c88050' : '#ffd080', x + 3, y); } }
}
// the villagers are our own people, with a gong, a flag or just their hands. 6 frames of 34 x 44, feet on row 42
const CAST = [{ skin: 'tan', tunic: '#3c5484', legs: '#2c3050', hat: 'kasa', hair: '#241828' }, { skin: 'fair', tunic: '#6c5c78', legs: '#3c3454', hat: 'cap', hatCol: '#4c4868', hair: '#241828' }, { skin: 'tan', tunic: '#a85448', legs: '#4c3450', hat: 'cap', hatCol: '#5c3c50', hair: '#241828' }, { skin: 'fair', tunic: '#4c7058', legs: '#3c3450', hat: 'kasa', hair: '#241828' }, { skin: 'tan', tunic: '#3c5c8c', legs: '#2c3458', hat: 'cap', hatCol: '#34507c', hair: '#241828' }, { skin: 'brown', tunic: '#a87c50', legs: '#54405c', hat: 'kasa', hair: '#241828' }];
function folk(S) {
  CAST.forEach((o, i) => makePerson(S, 'sp_man' + i, o)); if (S.textures.exists('sp_folk')) return;
  canvasTex(S, 'sp_folk', 34 * 6, 44, ({ R, c }) => { CAST.forEach((_, i) => { const im = S.textures.get('sp_man' + i).getSourceImage(), t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const q = t.getContext('2d'); q.drawImage(im, 0, 0); const d = q.getImageData(0, 0, im.width, im.height).data; let x0 = 99, x1 = 0, y1 = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) { const n = (k - 3) / 4, x = n % im.width, y = Math.floor(n / im.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const X = i * 34, L = X + 15 - Math.round((x0 + x1) / 2); c.drawImage(im, L, 42 - y1);
    const hx = L + x1; if (i === 0 || i === 3) { const gx = hx + 3, gy = 29; R(O, gx - 1, gy - 7, 1, 3); for (let y = -5; y <= 5; y++) { const w = [2, 4, 4, 5, 5, 5, 5, 5, 4, 4, 2][y + 5]; R(O, gx - w, gy + y, w * 2, 1); if (Math.abs(y) < 5) { R('#b86838', gx - w + 1, gy + y, w * 2 - 2, 1); R('#f8c050', gx - 1, gy + y, w, 1); } } R('#fff0a8', gx, gy - 1, 2, 2); R('#fff0a8', gx + 2, gy - 3, 1, 2); }
    if (i === 2) { R(O, hx, 2, 3, 30); R('#c88050', hx + 1, 3, 1, 28); for (let x = 0; x < 15; x++) { const y = 4 + Math.round(Math.sin(x * 0.7)); R(O, hx - 1 - x, y - 1, 1, 10); R(x % 6 < 2 ? '#a83440' : '#e05848', hx - 1 - x, y, 1, 8); } R(O, hx - 16, 4, 1, 8); } }); });
}
export function paint(S) {
  if (S.textures.exists('sp_swarm1')) return;
  folk(S); for (const kind in F.NETS) canvasTex(S, 'sp_net_' + kind, NET.w, NET.h, p => drawNet(p, kind));
  // rice on the last field: whole, half eaten, bare stalks. Two looks each
  const RICE = ['#3c2448', '#743c54', '#b86848', '#e89848', '#ffc860', '#fff0a8']; for (let v = 0; v < 2; v++) for (let q = 0; q < 3; q++) canvasTex(S, `sp_rice${q}_${v}`, 22, 30, ({ R }) => { const r = rng(5 + v * 7), n = [15, 11, 8][q]; for (let i = 0; i < n; i++) { const x0 = 3 + r() * 15, H = [20, 14, 7][q] + r() * 5, lean = (r() - 0.35) * 6; for (let k = 0; k < H; k++) { const u = k / H, x = Math.round(x0 + lean * u * u), y = 29 - k; R(RICE[u < 0.3 ? 0 : u < 0.55 ? 1 : 2 + (x0 > 11 && !q ? 1 : 0)], x, y); } if (q < 2 && (q === 0 || i % 3 === 0)) for (let k = 0; k < 6; k++) { const x = Math.round(x0 + lean + k * 0.7), y = Math.round(29 - H + k * k * 0.16); R(O, x, y + 1); R(RICE[x0 + k > 13 ? 5 : x0 + k > 8 ? 4 : 3], x, y); } } });
  // the swarm in the distance: thousands of specks, thick in streaks. The two ends of the picture meet
  for (let k = 0; k < 2; k++) canvasTex(S, 'sp_swarm' + k, 480, 150, ({ R }) => { const r = rng(31 + k); for (let i = 0; i < 26000; i++) { const x = r() * 480, y = r() * 150, a = x / 480, n = val(x / 46 + k * 9, y / 13) * (1 - a) + val((x - 480) / 46 + k * 9, y / 13) * a, e = Math.sin(y / 150 * 3.14); if (n * e < 0.42 + r() * 0.24) continue; R(k ? '#1c1438' : '#3c1c48', x, y, 1 + (r() < 0.4 ? 1 : 0), 1); } });
}
const PICS = ['far', 'mid', 'near', 'birds', 'props'], J = { tree: [0, 0, 58, 74], house0: [58, 0, 58, 40], house1: [116, 0, 48, 40], furnace: [164, 0, 30, 44] };
export function loadSprites(S, done) {
  const all = () => PICS.every(k => S.textures.exists('sp_' + k)), go = () => { if (!all()) return; paint(S); const b = S.textures.get('sp_birds'); if (!b.has('b0_0')) for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) b.add('b' + i + '_' + j, 0, i * 24, j * 40, 24, 40); const f = S.textures.get('sp_folk'); if (!f.has('f0')) for (let i = 0; i < 6; i++) f.add('f' + i, 0, i * 34, 0, 34, 44); const q = S.textures.get('sp_props'); for (const k in J) if (!q.has(k)) q.add(k, 0, ...J[k]); done(); };
  if (all()) { go(); return; } for (const k of PICS) if (!S.textures.exists('sp_' + k)) S.load.image('sp_' + k, `assets/minigames/sparrows-${k}.png`); S.load.once('complete', go); S.load.start();
}
