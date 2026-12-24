// The buildings of chapter 18, from Java in the 1750s to Hawaii in 1893.
//   Batavia    tall Dutch canal houses, a low villa with long porches, a Company warehouse, a Javanese noble's open hall
//   Plassey    the nawab's great tent, camp tents, a Hindu banker's brick house with a curved Bengal roof
//   Calcutta   white columns and green shutters, a brick school, a thatched bungalow, a chapel, a dock shed
//   Delhi      the red fort's gate, town houses with hanging windows, a marble pavilion, sepoy barracks
//   Natal      Zulu beehive houses, a Boer farmhouse, army tents
//   Honolulu   a palace with double porches, a mission church, grass houses, a sugar mill, a seaport store
// Every door stands over the tile you walk into. Tools shared by many chapters live in core/facade.js.
import { BUILDINGS as SAIL } from '../ch10/buildings.js';
import { brick, ashlar, plaster, rubble, wood, plain, round, tones, thatched, tiles } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, glow, vine, finial, merlons, niche, comb, planks2, awning, hang, cloth, heap, rug, pennon } from '../ch15/buildings.js';
import { thatch } from '../ch10/buildings.js';
import { bay, screen, jarOn } from '../ch5/buildings.js';

const GOLD = '#e4b048', CREAM = '#f4ead2', RED = '#b8322e', GREEN = '#3f7a5a', TEAK = '#6a402c', WHITE = '#f4f1e6', IVORY = '#f0e2bc', IRON = '#3a3848';
const stairs = (b, cx, F, w, n = 3, hex = '#e0d8c8', z = 12) => { for (let k = 0; k < n; k++) b.box(cx - w / 2 - k * 2, F - (n - k) * 2, w + k * 4, 2, z + k * 2, (X, Y, i, j) => tones(hex)[j ? 1 : 4]); };
const louvre = (b, x, y, w, h, z = 1, hex = GREEN) => { b.box(x - 1, y - 1, w + 2, h + 2, z + 1, plain(WHITE, 0.7)); b.box(x, y, w, h, z, (X, Y, i, j) => i === (w >> 1) ? tones(hex)[0] : tones(hex)[j % 2 ? 1 : 3]); b.box(x - 2, y + h, w + 4, 2, z + 3, plain(WHITE, 0.8)); };
const rail = (b, x, y, w, h = 7, z = 8, hex = WHITE, gap = 4) => { b.box(x, y, w, 2, z + 1, plain(hex, 0.85)); b.box(x, y + h - 1, w, 1, z + 1, plain(hex, 0.6)); for (let i = 1; i < w - 1; i += gap) b.box(x + i, y + 2, 2, h - 3, z, plain(hex, 0.65)); };
const pediment = (b, cx, y, w, h, z, hex = WHITE) => { b.fill(cx - w / 2, y, w, h, z, plain(hex, 0.6), (i, j) => Math.abs(i + 0.5 - w / 2) <= (j + 1) / h * w / 2); b.fill(cx - w / 2 + 6, y + 4, w - 12, h - 6, z - 2.5, plain(hex, 0.45), (i, j) => Math.abs(i + 0.5 - (w - 12) / 2) <= (j + 0.5) / (h - 6) * (w - 12) / 2); };
const flag = (b, x, y, h, paint, l = 14, z = 20) => { b.box(x, y, 1, h, z, '#d8d0c0'); b.fill(x + 1, y, l, 9, z, (X, Y, i, j) => paint(i, Math.floor(j - Math.sin(i / 3)), l), (i, j) => { const q = j - Math.sin(i / 3); return q >= 0 && q < 8; }); };
const face = (b, cx, cy, q, z) => { b.fill(cx - q - 1, cy - q - 1, q * 2 + 2, q * 2 + 2, z, plain('#5a4a44', 0.6), (i, j) => Math.hypot(i - q - 0.5, j - q - 0.5) <= q + 0.9); b.fill(cx - q, cy - q, q * 2, q * 2, z + 0.5, plain('#f8f2dc', 0.8), (i, j) => Math.hypot(i - q + 0.5, j - q + 0.5) <= q); b.box(cx - 1, cy - q + 1, 1, q, z + 1, '#3a3040'); b.box(cx - 1, cy - 1, q - 1, 1, z + 1, '#3a3040'); };   // a clock
const hawaii = (i, j) => i < 6 && j < 4 ? tones(i === 2 || j === 2 ? '#e04a40' : '#34509a')[3] : tones(['#f6f0e4', '#c8382e', '#34509a'][j % 3])[3];
const union = (i, j, l) => { const a = Math.abs(i - l / 2 + 0.5), c = Math.abs(j - 3.5); return tones(a < 1.6 || c < 1 ? '#d83a34' : a < 2.6 || c < 1.8 || Math.abs(a - c * 1.7) < 1 ? '#f4f0e4' : '#2f4a94')[3]; };

// ---------------------------------------------------------------- Batavia
// one tall narrow house. kind: 's' steps, 'b' bell, 'n' neck
const cut = (w, gh, kind) => (i, j) => { const a = Math.abs(i + 0.5 - w / 2); if (j >= gh) return 0; const k = j / gh; return a <= (kind === 's' ? Math.min(w / 2, (Math.floor(j / 5) + 1) * 5 * w / 2 / gh + 1) : kind === 'n' ? (k < 0.12 ? w * 0.16 : k < 0.68 ? w * 0.24 : w * (0.24 + (k - 0.68) * 0.8)) : w * (0.13 + 0.37 * k * k)) ? 0 : false; };
const canal = (b, x, w, F, H, kind, hex, o = {}) => {
  const gh = o.gh || 24, y = F - H, m = o.mat || brick(hex, 6, 3); b.fill(x, y, w, H, 1.6, plain(WHITE, 0.7), cut(w, gh, kind)); b.fill(x + 2, y + 2, w - 4, H - 2, 1.4, m, cut(w - 4, gh, kind));
  const cx = x + w / 2; b.box(cx - 1, y + 8, 2, 3, 12, plain(TEAK, 0.6)); line(b, cx, y + 11, cx, y + 15, 11, '#d8c8a0'); b.win(cx - 3, y + 13, 6, 7, { frame: WHITE, z: 1.4, arch: 1 });
  for (let r = 0; r < Math.floor((H - gh - 24) / 17) + 0; r++) { const Y = y + gh + 2 + r * 17; for (const X of w > 25 ? [x + 5, x + w - 11] : [cx - 3]) b.win(X, Y, 6, 11, { frame: WHITE, panes: '#e8e4d8', z: 1.4, lit: hash(X, r, 5) > 0.55, ...(w > 25 ? {} : { shut: o.shut || GREEN }) }); b.box(x + 2, Y + 14, w - 4, 1, 2.4, plain(WHITE, 0.55)); }
  b.box(x, F - 5, w, 5, 3, ashlar('#a8a098', 10, 5)); if (o.door) { b.door(o.door - 6, F - 22, 12, 19, { frame: WHITE, col: o.col || GREEN, d: 3, z: 1.4 }); stairs(b, o.door, F, 18, 2, '#c8c0b4', 9); } else { b.win(cx - 6, F - 19, 5, 11, { frame: WHITE, panes: '#e8e4d8', z: 1.4 }); b.win(cx + 2, F - 19, 5, 11, { frame: WHITE, panes: '#e8e4d8', z: 1.4, lit: 1 }); }
};
const canalA = make(92, 100, (b, F) => { canal(b, 4, 27, F, 82, 'b', '#c87a4a', {}); canal(b, 32, 28, F, 94, 's', '#a84a38', { gh: 30, door: 46, col: '#2f5a4a' }); canal(b, 61, 27, F, 78, 'n', '#d8a468', {}); b.lantern(56, F - 26); for (const x of [36, 71]) b.pot(x, F - 6); for (let i = 0; i < 26; i += 2) if (hash(i, 3) > 0.4) b.leaf(4 + i * 0.3, F - 30 + i, 5, 6, null, i); });
const canalB = make(92, 98, (b, F) => { canal(b, 4, 28, F, 88, 'n', '#8a4638', { gh: 28 }); canal(b, 33, 26, F, 80, 'b', '#e4c890', { mat: plaster('#ecd4a0', { worn: 0.2, under: brick('#b06044', 6, 3) }), door: 46, col: '#8a3a2c' }); canal(b, 60, 28, F, 90, 's', '#b8603e', { gh: 25 }); awning(b, 62, F - 25, 24, 6, 10, '#3f7a8a', CREAM); sack(b, 64, F, 9, '#d8c090'); sack(b, 74, F, 10, '#b88858'); hang(b, 33, F - 34, 8); });
const porchRoof = tiles('#c0603c', { moss: 1 });
const villa = make(152, 96, (b, F) => {
  b.box(8, F - 44, 136, 40, -10, plaster('#f6ecd4', { worn: 0.1, seed: 4 })); for (const x of [16, 34, 52, 92, 110, 128]) { louvre(b, x, F - 33, 9, 20, -9, '#4f8a6a'); }
  b.door(70, F - 34, 12, 28, { frame: WHITE, col: '#7a4a2c', d: 3, z: -9 }); b.box(88, F - 26, 2, 3, -6, '#ffd880', 1);
  b.box(4, F - 6, 144, 6, 10, ashlar('#c8bca8', 14, 6)); b.box(3, F - 7, 146, 2, 12, (X, Y) => tones((X >> 3) % 2 ? '#d88a5a' : '#c87448')[3]); stairs(b, 76, F, 26, 3, '#ded2bc', 15);
  for (let k = 0; k < 9; k++) { const x = 6 + k * 17; if (k === 4) continue; b.column(x, F - 40, 4, 34, WHITE, 6); } for (const x of [66, 82]) b.column(x, F - 40, 4, 34, WHITE, 7); rail(b, 10, F - 15, 54, 8, 5); rail(b, 88, F - 15, 54, 8, 5);
  for (const x of [28, 112]) { b.box(x, F - 14, 9, 2, 1, '#8a5a38'); b.box(x, F - 21, 2, 14, 0, '#8a5a38'); b.box(x + 7, F - 12, 2, 5, 1, '#7a4a30'); }   // chairs to catch the breeze
  b.roof(0, F - 62, 152, 21, '#b85a3a', { mat: porchRoof, peak: 0.13, z: 12 }); b.box(30, F - 66, 92, 6, 2, plain(WHITE, 0.55)); b.roof(24, F - 88, 104, 22, '#b85a3a', { mat: porchRoof, peak: 0.24, z: 14 }); finial(b, 50, F - 88, 6, 17, '#c87a50'); finial(b, 102, F - 88, 6, 17, '#c87a50');
  for (const x of [8, 140]) b.pot(x, F - 6, '#3a62a8', '#e0506a');
});
const godown = make(104, 86, (b, F) => {
  b.fill(6, 8, 92, F - 8, 0, plain(WHITE, 0.6), (i, j) => j > 26 || Math.abs(i + 0.5 - 46) <= 14 + j * 1.25); b.fill(8, 11, 88, F - 11, 0.4, brick('#b0563c', 7, 4), (i, j) => j > 25 || Math.abs(i + 0.5 - 44) <= 13 + j * 1.25);
  b.box(6, 37, 92, 3, 4, plain(WHITE, 0.7)); face(b, 52, 23, 6, 3); b.box(51, 6, 3, 4, 12, TEAK);
  for (const x of [16, 78]) { b.win(x, 45, 9, 10, { frame: WHITE, bars: IRON }); b.win(x, F - 21, 9, 10, { frame: WHITE, bars: IRON, lit: x > 50 }); } b.arch(36, F - 34, 32, 34, 2, plain('#d8ccb4', 0.6)); b.arch(39, F - 31, 26, 31, -7, dark); b.box(39, F - 20, 7, 20, -3, wood('#4f7a5a', 4)); b.box(58, F - 20, 7, 20, -3, wood('#4f7a5a', 4));
  for (const [x, y] of [[47, 0], [52, 0], [49, 7]]) sack(b, x - 1, F - 1 - y, 9, '#c89a5c'); b.box(6, F - 5, 92, 5, 2, ashlar('#a09890', 11, 5)); b.lantern(66, F - 42);
});
const pendopo = make(116, 88, (b, F) => {   // a Javanese noble's open hall: carved posts on a stone floor, under a roof in steps
  b.box(6, F - 8, 104, 8, 8, ashlar('#a8a49c', 12, 4)); b.box(5, F - 9, 106, 2, 10, plain('#d0c8b8', 0.8)); stairs(b, 58, F, 24, 3, '#c8c0b0', 13);
  b.box(20, F - 34, 76, 26, -16, plain('#5a3a30', 0.4)); b.box(40, F - 32, 36, 24, -14, vine('#7a2f34', GOLD, '#f0d080', 12)); rug(b, 36, F - 12, 44, 4, -4, '#8a2f3a', '#2f5a6a'); for (const x of [30, 78]) { b.ball(x + 4, F - 13, 5, 5, -6, '#c89a40'); b.box(x - 2, F - 20, 12, 2, -7, TEAK); }
  for (let k = 0; k < 6; k++) { const x = 9 + k * 19; b.box(x, F - 38, 4, 30, 6, round('#8a4a34')); b.box(x - 1, F - 11, 6, 3, 7, plain('#d0c8b8', 0.7)); b.box(x - 2, F - 39, 8, 3, 7, plain(GOLD, 0.6)); } b.box(8, F - 42, 100, 4, 7, vine('#6a3428', GOLD, '#f0d080', 10));
  b.roof(0, F - 56, 116, 15, '#8a4a38', { peak: 0.14, z: 12 }); b.roof(18, F - 67, 80, 12, '#8a4a38', { peak: 0.14, z: 14 }); b.roof(32, F - 82, 52, 15, '#8a4a38', { peak: 0.2, z: 16 }); for (const x of [42, 74]) finial(b, x, F - 81, 5, 20);
});

// ---------------------------------------------------------------- Plassey
const stripes = (a, c, n = 7) => (X, Y, i, j, w, h) => { const u = (i + 0.5 - w / 2) / (w / 2) / (0.35 + 0.65 * (j / h)); return step(tones(Math.floor((u + 9) * n / 2) % 2 ? a : c), 0.74 - (u + 1) * 0.2 + (j % 9 === 0 ? 0.1 : 0) - (Math.abs(((u + 9) * n / 2) % 1) < 0.07 ? 0.3 : 0), X, Y); };
const swag = (b, x, y, w, z, a, c) => { for (let i = 0; i < w; i += 8) b.fill(x + i, y, 8, 7, z, plain(Math.floor(i / 8) % 2 ? a : c, 0.7), (u, v) => Math.hypot((u - 3.5) / 4.4, v / 6.5) < 1); b.box(x, y - 1, w, 2, z + 1, plain(GOLD, 0.7)); };
const nawab = make(156, 112, (b, F) => {
  b.box(10, F - 46, 136, 42, -18, vine('#8a2f3f', '#e8b84a', '#f8dc90', 14)); for (const x of [24, 118]) b.box(x, F - 42, 14, 36, -14, vine('#2f6a5a', GOLD, '#f8dc90', 10)); rug(b, 30, F - 10, 96, 7, -2, '#8a2434', '#2a4a6a');
  b.box(62, F - 20, 32, 10, -8, plain(GOLD, 0.6)); b.fill(66, F - 38, 24, 18, -12, plain(GOLD, 0.7), (i, j) => Math.hypot((i - 11.5) / 12, (j - 18) / 18) < 1); b.fill(69, F - 34, 18, 14, -11, plain('#c03a4a', 0.6), (i, j) => Math.hypot((i - 8.5) / 9, (j - 14) / 14) < 1); for (const [x, c] of [[60, '#3f8a8a'], [90, '#d8703a'], [66, '#e8c050']]) b.ball(x + 3, F - 11, 5, 3.4, 0, c);
  b.ball(44, F - 11, 4, 4, 0, '#c8c8d8'); b.box(43, F - 23, 2, 9, 0, '#c8c8d8'); b.box(41, F - 26, 6, 3, 1, '#e07a3a'); line(b, 47, F - 12, 57, F - 18, 1, '#6a3a4a', 1);   // a water pipe
  for (const x of [8, 40, 112, 144]) { b.box(x, F - 52, 4, 52, 9, (X, Y, i, j) => tones((i + j) % 8 < 4 ? GOLD : '#a82f3a')[3]); b.box(x - 1, F - 3, 6, 3, 10, plain(GOLD, 0.6)); }
  b.fill(0, F - 80, 156, 30, 12, stripes('#2f8a6a', '#f4ead0', 13), (i, j) => { const u = Math.abs(i + 0.5 - 78) / 78; return u <= 0.42 + 0.58 * Math.pow(j / 29, 0.8) ? j / 10 : false; }); swag(b, 0, F - 51, 156, 14, '#c8383a', '#f0c050');
  b.fill(36, F - 104, 84, 26, 15, stripes('#2f8a6a', '#f4ead0', 9), (i, j) => { const u = Math.abs(i + 0.5 - 42) / 42; return u <= 0.06 + 0.94 * Math.pow(j / 25, 1.5) ? j / 8 : false; }); swag(b, 36, F - 80, 84, 18, '#c8383a', '#f0c050'); finial(b, 78, F - 101, 8, 20); for (const x of [6, 150]) pennon(b, x, F - 92, '#2f8a5a', 20, 12); for (const x of [6, 150]) b.box(x, F - 80, 1, 28, 16, TEAK);
});
const tent = (w, h, a, c, o = {}) => make(w, h, (b, F) => {
  const cx = w / 2; b.fill(4, 8, w - 8, F - 8, 6, (X, Y, i, j, W, H) => { const u = (i + 0.5 - W / 2) / (W / 2) / Math.max(0.12, j / H); return step(tones(c && Math.floor((u + 5) * 3) % 2 ? c : a), 0.78 - (u + 1) * 0.24 + (noise(X, Y, 6, 3) - 0.5) * 0.24, X, Y); }, (i, j) => Math.abs(i + 0.5 - (w - 8) / 2) <= (o.flat || 1) + (w / 2 - 4 - (o.flat || 1)) * Math.pow(j / (F - 9), 0.86) ? j / 12 : false);
  const dh = Math.round(F * 0.55), dw = o.dw || 14; b.fill(cx - dw / 2, F - dh, dw, dh, 0, dark, (i, j) => Math.abs(i + 0.5 - dw / 2) <= 1 + j / dh * dw / 2); for (const s of [-1, 1]) line(b, cx + s, F - dh, cx + s * dw / 2, F - 1, 14, tones(a)[4], 2);
  b.box(cx - 0.5, 2, 1, 8, 8, TEAK); if (o.flag) b.fill(cx + 1, 1, 9, 5, 8, plain(o.flag, 0.6), (i, j) => j <= 5 - i * 0.4); for (const s of [-1, 1]) { line(b, cx + s * (w / 2 - 8), F - 10, cx + s * (w / 2 - 1), F - 1, 3, '#c8b48c', 1); }
  if (o.trim) b.box(5, F - 4, w - 10, 3, 9, vine(o.trim, CREAM, GOLD, 8));
});
const bank = make(120, 98, (b, F) => {   // a rich banker's house, brick, with a roof bent like a bow
  const m = brick('#c0704a', 6, 3); b.fill(6, 14, 108, F - 14, 0, m, (i, j) => j >= Math.pow(Math.abs(i - 53.5) / 54, 2) * 8); b.fill(2, 12, 116, 14, 6, (X, Y, i, j) => { const q = j - Math.pow(Math.abs(i - 57.5) / 58, 2) * 9; return q < 1.2 ? tones('#f0dcb4')[4] : i % 5 === 0 ? tones('#8a3f2c')[1] : tones('#b85c40')[q < 4 ? 3 : 2]; }, (i, j) => { const q = j - Math.pow(Math.abs(i - 57.5) / 58, 2) * 9; return q >= 0 && q < 5; });
  b.box(6, 34, 108, 5, 2, vine('#a8482f', '#f0d8a8', '#f8ecc8', 10)); b.box(4, F - 34, 112, 3, 4, plain(CREAM, 0.7)); for (let k = 0; k < 7; k++) { if (k === 3) continue; const x = 12 + k * 14.4; niche(b, x, 43, 9, 15, 0, CREAM, k % 3 === 1 ? glow : dark); niche(b, x, F - 27, 9, 20, 0, CREAM, k % 2 ? dark : screen('#7a4a30')); }
  bay(b, 48, 40, 24, 18, '#7a4a34', 8); b.box(44, F - 32, 32, 32, 3, plain(CREAM, 0.62)); planks2(b, 60, F - 1, 16, 25, '#8a3a2c', 2); for (const x of [46, 72]) b.box(x, F - 28, 3, 22, 6, round('#d8a470')); stairs(b, 60, F, 24, 3, '#d8c4a0', 10); hang(b, 58, F - 39, 12); for (const x of [30, 86]) b.pot(x, F - 6); b.box(6, F - 5, 108, 5, 2, ashlar('#b89878', 11, 5));
});

// ---------------------------------------------------------------- Calcutta
const LIME = plaster('#f4ecd6', { worn: 0.09, seed: 6, under: brick('#c88a6a', 6, 3) });
const govhouse = make(216, 118, (b, F) => {
  for (const [x, w] of [[4, 52], [160, 52]]) { b.box(x, 48, w, F - 48, 2, LIME); for (let k = 0; k < 3; k++) { louvre(b, x + 7 + k * 15, 59, 8, 15, 3); b.arch(x + 6 + k * 15, F - 29, 10, 20, 3.4, plain(WHITE, 0.8)); b.arch(x + 7 + k * 15, F - 28, 8, 19, -3, k === 1 ? glow : dark, k === 1); } b.box(x - 1, 46, w + 2, 4, 6, plain(WHITE, 0.8)); rail(b, x, 39, w, 8, 3); b.trim(x, F - 35, w, WHITE, 2, 5); }
  b.box(56, 44, 104, F - 44, -8, LIME); for (const x of [60, 146]) { louvre(b, x, 56, 9, 17, -7); louvre(b, x, F - 30, 9, 20, -7); } b.box(54, 40, 108, 5, -2, plain(WHITE, 0.7));
  b.fill(86, 8, 44, 24, -6, (X, Y, i, j, w, h) => step(tones('#b8c4c8'), 0.9 - Math.abs(i / w - 0.32) * 0.9 - (i % 7 === 0 ? 0.16 : 0), X, Y), (i, j) => Math.hypot((i - 21.5) / 22, (j - 23) / 23) < 1); b.box(84, 29, 48, 6, -4, plain(WHITE, 0.7)); flag(b, 108, 0, 10, union, 14, 2);
  pediment(b, 108, 30, 84, 17, 9); b.box(66, 46, 84, 5, 10, plain(WHITE, 0.75)); b.shield(108, 37, '#c23a34', '#34509a'); b.box(70, 51, 76, F - 59, -6, (X, Y, i, j) => LIME(X, Y, i, j, 76, 50).map(v => v * 0.92)); for (const x of [76, 131]) { louvre(b, x, 58, 9, 16, -5); b.box(x, F - 34, 9, 24, -8, dark); } b.arch(98, F - 42, 20, 34, -5, plain(WHITE, 0.8)); planks2(b, 108, F - 8, 15, 30, '#6a4a34', -6); for (let k = 0; k < 6; k++) b.column(67 + k * 15.4, 51, 5, F - 59, '#f8f4e8', 9);
  for (let k = 0; k < 4; k++) b.box(64 - k * 3, F - 8 + k * 2, 88 + k * 6, 2, 12 + k * 2, (X, Y, i, j) => tones('#e4dcc8')[j ? 1 : 4]); for (const x of [52, 158]) { b.box(x, F - 12, 8, 12, 20, plain(WHITE, 0.6)); b.ball(x + 4, F - 15, 4, 4, 21, '#c8a860'); } for (const x of [8, 200]) b.leaf(x, F - 9, 10, 9, '#e0506a', x);
});
const school = make(116, 104, (b, F) => {
  const m = brick('#b85a40', 7, 4); b.box(6, 46, 104, F - 46, 0, m); b.quoins(6, 48, F - 52, CREAM); b.quoins(110, 48, F - 52, CREAM, 1); for (const x of [14, 30, 78, 94]) { b.win(x, 54, 8, 13, { frame: WHITE, arch: 1, panes: '#e8e4d8', lit: x === 30 }); b.win(x, F - 26, 8, 14, { frame: WHITE, panes: '#e8e4d8', lit: x === 94 }); }
  b.roof(1, 30, 114, 17, '#6a6a7c', { peak: 0.12, z: 10 }); b.box(49, 14, 18, 18, 14, plain(WHITE, 0.7)); b.arch(53, 18, 10, 13, 9, dark); b.bell(58, 18); b.fill(46, 4, 24, 11, 17, (X, Y, i, j) => tones('#6a6a7c')[i < 11 ? 3 : 1], (i, j) => Math.abs(i - 11.5) <= 1 + j * 1.05); b.box(57.5, 0, 1, 5, 18, GOLD);
  b.box(42, 44, 32, F - 44, 5, m); pediment(b, 58, 36, 38, 11, 9); b.box(43, 50, 30, 9, 7, plain('#2a4a3a', 0.6)); for (let k = 0; k < 6; k++) b.box(46 + k * 4, 53, 3, 3, 8, '#f4ead0'); b.door(52, F - 26, 12, 24, { frame: WHITE, col: '#2f5a4a', d: 3, z: 5 }); stairs(b, 58, F, 22, 2, '#d8d0c0', 12); b.box(6, F - 5, 104, 5, 2, ashlar('#a8a098', 11, 5)); b.lantern(76, F - 28);
});
const bungalow = make(120, 80, (b, F) => {
  b.box(10, F - 40, 100, 36, -10, plaster('#f4e6c4', { worn: 0.14 })); for (const x of [18, 34, 78, 94]) louvre(b, x, F - 31, 8, 19, -9, '#3f7a6a'); b.door(54, F - 31, 12, 26, { frame: WHITE, col: '#6a4a34', d: 3, z: -9 }); b.box(5, F - 6, 110, 6, 9, brick('#b8684a', 7, 3)); stairs(b, 60, F, 22, 3, '#d8c8a8', 13);
  for (let k = 0; k < 8; k++) { const x = 8 + k * 14.4; b.box(x, F - 38, 3, 32, 6, round('#8a5a3a')); } for (const x of [12, 73]) for (let i = 0; i < 34; i += 3) b.box(x + i, F - 14, 1, 8, 5, '#a87a50'); b.box(11, F - 15, 36, 1, 6, '#c89a68'); b.box(73, F - 15, 36, 1, 6, '#c89a68'); b.box(28, F - 26, 12, 14, 4, (X, Y, i, j) => tones('#b8a868')[(i + j) % 3 ? 2 : 1]);   // a wet grass blind to cool the wind
  thatch(b, 0, 2, 120, F - 38, 52, '#c8a458', 12); b.box(20, F - 13, 10, 2, 3, '#7a4a30'); b.box(88, F - 13, 2, 7, 3, '#7a4a30'); b.pot(48, F - 6, '#b8623f', '#f07a3a'); b.pot(66, F - 6);
});
const chapel = make(92, 132, (b, F) => {   // the bell tower stands to one side
  b.box(28, F - 44, 58, 44, 0, LIME); b.roof(24, F - 68, 66, 25, '#7a8494', { peak: 0.06, z: 9, noRafters: 1 }); for (const x of [68]) b.win(x, F - 34, 9, 21, { frame: WHITE, arch: 1, panes: '#d8e4e8', lit: 1 });
  b.box(34, F - 46, 28, 46, 6, plain(WHITE, 0.62)); pediment(b, 48, F - 58, 34, 13, 11); b.door(41, F - 30, 14, 28, { frame: CREAM, col: '#5a3a30', d: 3, z: 6 }); stairs(b, 48, F, 24, 3, '#d8d0c0', 13);
  b.box(4, 34, 26, F - 34, 4, LIME); b.trim(2, 60, 30, WHITE, 3, 8); b.trim(2, F - 40, 30, WHITE, 2, 7); b.trim(2, 32, 30, WHITE, 3, 8); face(b, 17, 72, 5, 5); b.arch(11, 41, 12, 17, 0, dark); b.bell(17, 42); b.win(13, F - 31, 7, 17, { frame: WHITE, arch: 1, panes: '#d8e4e8', z: 4 });
  b.fill(3, 7, 28, 26, 8, (X, Y, i, j) => step(tones('#7a8494'), i < 10 ? 0.9 : i < 17 ? 0.6 : 0.25, X, Y), (i, j) => Math.abs(i - 13.5) <= 0.6 + j * 0.54); b.cross(17, 0, 9, GOLD); b.box(4, F - 5, 26, 5, 6, ashlar('#b8b0a4', 11, 5)); b.box(62, F - 5, 24, 5, 2, ashlar('#b8b0a4', 11, 5)); b.leaf(70, F - 10, 10, 10, '#f07a8a', 4);
});
const dock = make(88, 68, (b, F) => {
  b.box(6, 24, 76, F - 24, -6, wood('#8a6a54', 5)); b.roof(0, 6, 88, 20, '#a8503a', { peak: 0.08, z: 10 }); for (const x of [6, 30, 54, 78]) b.box(x, 26, 4, F - 26, 6, round('#6a4a3a')); b.box(12, 30, 40, F - 30, -12, dark); for (const [x, y, c] of [[13, 0, '#e8dcc0'], [27, 0, '#d8c8a4'], [20, 11, '#f0e4cc'], [39, 0, '#e8dcc0']]) { b.box(x, F - 11 - y, 13, 10, 2, plain(c, 0.6)); b.box(x + 3, F - 11 - y, 1, 10, 3, '#8a6a4a'); b.box(x + 9, F - 11 - y, 1, 10, 3, '#8a6a4a'); }
  b.box(58, F - 24, 18, 24, -4, wood('#3f6a5a', 5)); b.box(60, 30, 14, 7, -2, plain(CREAM, 0.7)); for (let k = 0; k < 3; k++) b.box(62 + k * 4, 32, 3, 3, -1, '#34509a'); for (const x of [57, 64]) sack(b, x + 4, F, 9, '#c8a878');
});

// ---------------------------------------------------------------- Delhi
const REDS = ashlar('#c05a42', 13, 6), REDD = ashlar('#a84a38', 11, 5), MARB = '#f4eee4';
const chhatri = (b, cx, y, w, z = 6, hex = MARB) => { b.box(cx - w / 2, y + w * 0.62, w, 2, z + 2, plain(hex, 0.8)); for (const s of [-1, 0, 1]) b.box(cx + s * (w / 2 - 1.5) - 1, y + w * 0.62 + 2, 2, 9, z, round(hex)); b.box(cx - w / 2 + 1, y + w * 0.62 + 2, w - 2, 9, z - 8, dark); b.ball(cx, y + w * 0.6, w / 2 - 1, w * 0.56, z + 1, hex, 1); finial(b, cx, y + 2, 5, z + 3); };
const redfort = make(216, 120, (b, F) => {
  for (const [x, w] of [[2, 54], [160, 54]]) { b.box(x, 62, w, F - 62, -4, REDS); merlons(b, x, 55, w, -2, '#d8705a', 9); b.trim(x, 66, w, '#e8b89a', 2, 0); for (let k = 0; k < 3; k++) { niche(b, x + 6 + k * 16, 74, 10, 16, -4, '#e8c8b0', dark); niche(b, x + 6 + k * 16, F - 34, 10, 24, -4, '#e8c8b0', k === 1 ? screen('#8a3a2c') : REDD, undefined, 3); } }
  b.box(64, 36, 88, F - 36, 0, REDS); for (let k = 0; k < 7; k++) { const x = 72 + k * 12; b.ball(x, 27, 5, 7, 1, MARB, 1); b.box(x - 4, 27, 8, 6, 0, plain(MARB, 0.7)); b.arch(x - 2, 28, 4, 5, -3, dark); b.box(x - 0.5, 17, 1, 4, 2, GOLD); } b.box(64, 33, 88, 3, 4, plain('#f0d8c4', 0.7)); b.box(66, 38, 84, 5, 1.6, vine('#a8402f', MARB, '#f8e8d0', 10));
  for (const x of [68, 138]) for (let r = 0; r < 3; r++) niche(b, x, 48 + r * 22, 10, 15, 0, '#f0d8c4', r === 1 ? glow : dark);
  niche(b, 84, 48, 48, F - 48, 2, MARB, REDD, undefined, 6); niche(b, 93, 74, 30, F - 74, -3, '#e8c8b0', comb('#d88a70', '#8a3a2c'), undefined, 6); planks2(b, 108, F - 1, 26, 34, '#5a3a30', -6); for (const x of [88, 124]) b.box(x, 60, 4, F - 66, -2, vine('#d8d0c4', '#3f7a6a', RED, 8));
  for (const cx of [56, 160]) { b.fill(cx - 14, 28, 28, F - 28, 7, (X, Y, i, j) => REDS(X, Y, i, j).map(v => v * (i < 8 ? 1.1 : i < 20 ? 1 : 0.76)), null); for (const y of [44, 72, 98]) b.box(cx - 15, y, 30, 3, 10, plain('#e8b89a', 0.7)); for (const y of [52, 80]) niche(b, cx - 5, y, 10, 14, 8, '#f0d8c4', dark); chhatri(b, cx, 1, 26, 10); }
  b.box(2, F - 6, 212, 6, 2, ashlar('#8a4a3a', 14, 6)); flag(b, 108, 0, 18, (i, j) => tones('#3f8a4a')[3], 13, 6);
});
const haveli = (w, h, hex, wd, s) => make(w, h, (b, F) => {
  const m = plaster(hex, { worn: 0.2, seed: s, under: brick('#a8583e', 6, 3) }); b.box(5, 24, w - 10, F - 24, 0, m); merlons(b, 5, 18, w - 10, 3, '#e8c4a0', 7); b.trim(4, 25, w - 8, '#e8c8a4', 2, 5); b.trim(4, F - 33, w - 8, '#e8c8a4', 2, 4); const n = Math.floor((w - 20) / 16);
  for (let k = 0; k < n; k++) { const x = 12 + k * (w - 24 - 9) / (n - 1), mid = Math.abs(x + 4.5 - w / 2) < 12; if (!mid) { if ((k + s) % 2) { bay(b, x - 2, 31, 13, 19, wd, 7); b.ball(x + 4.5, 30, 7, 5, 9, '#d8a078', 1); } else niche(b, x, 34, 9, 14, 0, '#f0d8b8', k % 3 ? dark : glow); niche(b, x, F - 26, 9, 19, 0, '#f0d8b8', k % 2 ? dark : screen(wd)); } }
  niche(b, w / 2 - 10, F - 31, 20, 31, 3, '#f0d8b8', comb('#e0b898', '#a8583e')); planks2(b, w / 2, F - 1, 13, 22, wd, 0); bay(b, w / 2 - 11, 32, 22, 17, wd, 9); b.box(5, F - 5, w - 10, 5, 2, ashlar('#b08a70', 11, 5)); if (s % 2) { awning(b, 8, F - 30, 26, 5, 11, '#e08a3a', CREAM); cloth(b, 10, F, [RED, GOLD, '#3f7ab0'], 9); cloth(b, 22, F, ['#5a9a6a', CREAM], 9); } else chhatri(b, w - 20, 2, 16, 2, '#e8c4a0');
});
const marble = make(104, 74, (b, F) => {
  const m = plain(MARB, 0.66); b.box(3, F - 7, 98, 7, 9, plain('#e8e0d4', 0.6)); b.box(2, F - 8, 100, 2, 11, plain('#ffffff', 0.7)); b.box(12, F - 38, 80, 30, -14, plain('#d8ccc4', 0.45)); for (const x of [18, 70]) b.box(x, F - 32, 16, 20, -13, screen('#e0d8cc')); b.box(5, F - 44, 94, 8, 6, m); b.box(8, F - 42, 88, 4, 7, vine('#f0e8dc', '#4a8a6a', '#c84a4a', 10));
  for (let k = 0; k < 6; k++) { const x = 6 + k * 17.6; b.box(x, F - 38, 4, 30, 8, round(MARB)); if (k < 5) b.fill(x + 4, F - 38, 13.6, 9, 5, m, (i, j) => { const u = Math.abs(i - 6.3) / 6.8; return j < 2 + u * u * 7 + (Math.floor(i / 2) % 2); }); } b.box(1, F - 47, 102, 3, 13, plain('#fffaf0', 0.8)); rail(b, 6, F - 54, 92, 7, 6, MARB, 5); for (const x of [16, 88]) chhatri(b, x, F - 71, 16, 8); b.ball(52, F - 53, 13, 13, 4, MARB, 1); finial(b, 52, F - 65, 6, 8); stairs(b, 52, F, 20, 3, '#f0e8dc', 13);
});
const barracks = make(152, 88, (b, F) => {
  b.box(6, F - 46, 140, 42, -9, plaster('#f0e4c8', { worn: 0.18, seed: 9 })); for (let k = 0; k < 8; k++) { if (k === 3 || k === 4) continue; const x = 14 + k * 17; k % 2 ? b.door(x, F - 27, 9, 21, { col: '#4a6a5a', d: 2, z: -8, arch: false }) : louvre(b, x, F - 27, 9, 15, -8, '#4a6a5a'); } b.door(70, F - 30, 12, 24, { frame: WHITE, col: '#6a3a30', d: 3, z: -8 });
  b.box(4, F - 5, 144, 5, 8, brick('#a85a42', 7, 3)); for (let k = 0; k < 9; k++) { const x = 5 + k * 17.2; b.box(x, F - 34, 5, 30, 6, plain('#f8f0dc', 0.66)); if (k < 8) b.fill(x + 5, F - 40, 12.4, 14, 4, plain('#f4e8cc', 0.6), (i, j) => j < 6 || Math.hypot((i - 5.8) / 6.4, (j - 14) / 9) > 1); } b.roof(0, F - 60, 152, 20, '#a8482f', { peak: 0.08, z: 11 }); b.box(26, F - 66, 100, 8, 4, plain(WHITE, 0.5)); b.roof(20, F - 82, 112, 17, '#a8482f', { peak: 0.14, z: 13 });
  for (const x of [23, 57, 108]) { b.box(x, F - 13, 10, 2, 0, '#8a5a3a'); } for (let k = 0; k < 4; k++) { b.box(116 + k * 4, F - 26, 1, 21, 3, '#6a4a34'); b.box(116 + k * 4, F - 32, 1, 6, 3, '#d0d4e0'); } stairs(b, 76, F, 22, 2, '#d8c8a8', 12);
});

// ---------------------------------------------------------------- Natal
const beehive = (w, h, hex, s) => make(w, h, (b, F) => {   // grass bent over a frame of saplings and tied down with rope
  const rx = w / 2 - 3, ry = F - 5; b.fill(3, 5, rx * 2, ry, 0, (X, Y, i, j) => { const u = (i + 0.5 - rx) / rx, v = j / ry, a = Math.floor((Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(1 - (1 - v) ** 2 + 0.001)))) + 2) * 4.4 * 10) % 10, q = Math.round(j + u * u * 7) % 9; if (q === 0 || a === 0) return tones('#6a5030')[q === 0 ? 2 : 1]; return step(tones(hex), 0.86 - Math.hypot(u + 0.36, v - 0.24) * 0.5 + (hash(i, j >> 2, s) - 0.5) * 0.34, X, Y); }, (i, j) => { const u = (i + 0.5 - rx) / rx, v = (ry - j - 0.5) / ry; return u * u + v * v * (0.9 + v * 0.1) <= 1 ? (1 - u * u - v * v) * 9 : false; });
  b.box(w / 2 - 2, 2, 4, 5, 9, round('#7a5a38')); const d = 17; b.fill(w / 2 - d / 2 - 3, F - 18, d + 6, 18, 12, thatched('#d8b468'), (i, j) => Math.hypot((i - d / 2 - 2.5) / (d / 2 + 3), (j - 18) / 18) < 1); b.fill(w / 2 - d / 2 + 1, F - 14, d - 2, 14, 2, dark, (i, j) => Math.hypot((i - d / 2 + 1.5) / (d / 2 - 1), (j - 14) / 14) < 1); b.box(3, F - 2, w - 6, 2, 3, plain('#8a6a44', 0.4));
});
const farm = make(120, 92, (b, F) => {
  const m = plaster('#f6f0e0', { worn: 0.15, seed: 12, under: rubble('#b09a80', 6) }); thatch(b, 2, 14, 116, 34, 92, '#a88a54', 8); b.box(92, 4, 11, 24, 6, rubble('#b0a090', 5)); b.box(90, 3, 15, 3, 9, plain('#c8bca8', 0.7)); b.box(6, 44, 108, F - 44, 0, m); b.box(6, F - 6, 108, 6, 2, rubble('#9a8a78', 6));
  b.fill(42, 16, 36, F - 16, 11, m, (i, j) => { const a = Math.abs(i - 17.5); return j > 28 || a <= (j < 5 ? 5 + j * 0.6 : j < 14 ? 8 + (j - 5) * 0.5 : 13 + Math.sin((j - 14) / 14 * 1.57) * 5); }); b.win(56, 26, 8, 9, { frame: '#e8dcc4', arch: 1, z: 11 }); b.door(53, F - 28, 14, 26, { frame: '#e8dcc4', col: '#4a6a4a', d: 3, z: 11, arch: false });
  for (const x of [14, 86]) b.win(x, 54, 10, 14, { frame: '#e8dcc4', panes: '#e8e4d8', shut: '#4a6a4a', lit: x > 50 }); b.box(6, F - 4, 108, 4, 15, ashlar('#b8a890', 12, 4)); stairs(b, 60, F, 22, 2, '#c8b8a0', 18); b.box(12, F - 12, 20, 3, 16, wood('#8a5a38', 9)); b.box(13, F - 9, 2, 5, 15, TEAK); b.box(29, F - 9, 2, 5, 15, TEAK); b.pot(100, F - 9, '#b8623f', '#e8703a'); jarOn(b, 90, F - 4, 16, '#c87a50');
});

// ---------------------------------------------------------------- Honolulu
const tower = (b, x, w, top, base, z) => { b.box(x, top, w, base - top, z, plaster('#e8e4d4', { worn: 0.08, seed: x })); b.quoins(x, top + 6, base - top - 8, '#c8c4b8'); b.quoins(x + w, top + 6, base - top - 8, '#b8b4a8', 1); b.trim(x - 1, top, w + 2, WHITE, 3, z + 4); for (let k = 0; k < Math.floor(w / 9); k++) b.win(x + 4 + k * 9, top + 9, 5, 11, { frame: WHITE, arch: 1, z, lit: k === 1 }); b.fill(x - 1, top - 14, w + 2, 14, z + 3, (X, Y, i, j) => step(tones('#6a7488'), 0.9 - i / w * 0.7 - (j % 4 === 3 ? 0.2 : 0), X, Y), (i, j) => Math.abs(i + 0.5 - w / 2 - 1) <= w / 2 * (0.5 + 0.5 * Math.pow(j / 13, 0.6)) + 1); b.box(x + 2, top - 17, w - 4, 3, z + 5, plain('#c8c4b8', 0.7)); };
const palace = make(184, 134, (b, F) => {
  b.box(8, 48, 168, F - 48, -8, plaster('#e4dcc8', { worn: 0.06, seed: 3 })); b.fill(20, 34, 144, 14, -4, (X, Y, i, j) => step(tones('#6a7488'), 0.7 - j / 40 - (i % 6 === 0 ? 0.2 : 0), X, Y), (i, j) => i > 14 - j && i < 129 + j); tower(b, 6, 22, 30, F - 8, 2); tower(b, 156, 22, 30, F - 8, 2);
  for (const y of [54, F - 40]) { for (let k = 0; k < 6; k++) { const x = 34 + k * 20; if (x > 74 && x < 104) continue; b.win(x, y + 4, 8, 20, { frame: WHITE, arch: 1, z: -8, lit: (k + y) % 3 === 0, panes: '#e8e4d8' }); } for (let k = 0; k < 8; k++) { const x = 29 + k * 17.6; if (x > 72 && x < 106) continue; b.column(x, y, 4, 30, '#f8f4ea', 5); if (k < 7 && !(x > 54 && x < 106)) b.fill(x + 4, y, 13.6, 7, 3, plain(WHITE, 0.62), (i, j) => Math.hypot((i - 6.3) / 7, (j - 8) / 7) > 1); } b.box(28, y - 4, 128, 4, 8, plain(WHITE, 0.8)); rail(b, 30, y + 22, 44, 8, 6); rail(b, 110, y + 22, 44, 8, 6); }
  b.box(76, 34, 32, F - 42, 4, plaster('#ece6d6', { worn: 0.06, seed: 5 })); tower(b, 78, 28, 26, 60, 6); flag(b, 92, 0, 12, hawaii, 14, 14); b.arch(82, 62, 20, 25, 2, plain(WHITE, 0.8)); b.arch(85, 65, 14, 22, -4, glow, 1); rail(b, 78, 82, 28, 8, 9); b.arch(80, F - 40, 24, 34, 6, plain(WHITE, 0.85)); planks2(b, 92, F - 8, 16, 28, '#7a4a30', 5);
  for (let k = 0; k < 4; k++) b.box(72 - k * 3, F - 8 + k * 2, 40 + k * 6, 2, 12 + k * 2, (X, Y, i, j) => tones('#dcd4c4')[j ? 1 : 4]); b.box(8, F - 8, 62, 8, 7, ashlar('#b8b0a4', 13, 5)); b.box(114, F - 8, 62, 8, 7, ashlar('#b8b0a4', 13, 5)); for (const x of [32, 52, 118, 140]) b.leaf(x, F - 11, 12, 11, '#f05a6a', x);
});
const mission = make(120, 128, (b, F) => {
  const m = (X, Y, i, j) => j % 4 === 3 ? tones('#c8d0d0')[1] : step(tones('#f4f4ec'), 0.6 + (hash(Y >> 2, X >> 5, 3) - 0.5) * 0.2, X, Y); b.box(6, 72, 108, F - 72, 0, m); b.roof(1, 54, 118, 19, '#5a6a6a', { peak: 0.1, z: 8 }); for (const x of [14, 32, 80, 98]) b.win(x, 80, 8, 22, { frame: WHITE, arch: 1, panes: '#e8f0f0', lit: x === 80, shut: GREEN });
  b.fill(44, 50, 32, F - 50, 11, m); b.trim(42, 56, 36, WHITE, 3, 14); b.box(48, 30, 24, 22, 11, m); b.arch(54, 34, 12, 15, 6, dark); b.bell(60, 35); b.trim(46, 28, 28, WHITE, 3, 14); b.fill(47, 6, 26, 23, 14, (X, Y, i, j) => tones('#5a6a6a')[i < 9 ? 4 : i < 16 ? 2 : 1], (i, j) => Math.abs(i - 12.5) <= 0.6 + j * 0.56); b.cross(60, 0, 8, '#e8e0c8'); face(b, 60, 67, 4, 12);
  b.door(53, F - 28, 14, 26, { frame: WHITE, col: '#3f6a5a', d: 3, z: 11 }); stairs(b, 60, F, 26, 3, '#d0ccc0', 16); b.box(6, F - 5, 108, 5, 2, rubble('#d8ccb8', 6)); for (const x of [10, 34, 80, 100]) b.leaf(x, F - 11, 11, 11, '#f8d048', x);
});
const hale = (w, h, s) => make(w, h, (b, F) => {   // a Hawaiian house of pili grass on a stone floor
  b.box(5, F - 6, w - 10, 6, 6, rubble('#5a5460', 6)); b.box(9, F - 26, w - 18, 21, 0, thatched('#c0a05c')); thatch(b, 2, 4, w - 4, F - 26, w * 0.52, s % 2 ? '#b0945a' : '#a8884c', 8); b.box(w / 2 - 8, F - 25, 16, 20, 4, plain('#8a6440', 0.6)); b.box(w / 2 - 6, F - 23, 12, 18, -4, dark); b.box(w / 2 + 1, F - 23, 5, 18, 1, (X, Y, i, j) => tones('#d8c08a')[(i + j) % 3 ? 3 : 1]); for (const x of [12, w - 15]) b.box(x, F - 25, 2, 19, 3, round('#7a5a3a'));
});
const mill = make(136, 118, (b, F) => {
  b.fill(100, 4, 17, F - 4, -4, (X, Y, i, j, w, h) => brick('#b0583e', 6, 3)(X, Y, i, j).map(v => v * (1.1 - Math.abs(i / w - 0.3) * 0.6)), (i, j) => i >= 2 - j / 40 && i <= 14 + j / 40); b.box(98, 3, 20, 4, 1, brick('#c87050', 6, 3)); b.box(100, 12, 16, 2, 0, IRON);
  const m = rubble('#8a7c80', 7); b.fill(6, 30, 88, F - 30, 0, m, (i, j) => j > 24 || Math.abs(i - 43.5) <= 12 + j * 1.35); b.fill(1, 22, 98, 36, 7, (X, Y, i, j) => step(tones('#a8b0b8'), 0.75 - (i % 5 === 0 ? 0.4 : 0) - i / 300 + (noise(X, Y, 9, 2) > 0.66 ? -0.3 : 0), X, Y), (i, j) => { const q = j - Math.abs(i - 48.5) * 0.62; return q >= 0 && q < 6; }); b.ball(50, 44, 7, 7, 3, '#e8dcc0'); b.ball(50, 44, 5, 5, 2, '#3a3040');
  for (const x of [14, 76]) b.win(x, F - 32, 10, 12, { frame: '#c8b8a4', panes: '#4a4450', lit: 1 }); b.arch(50, F - 36, 32, 36, 2, plain('#c8b8a4', 0.6)); b.arch(53, F - 33, 26, 33, -8, (X, Y, i, j) => step(tones('#d8843a'), 0.1 + j / 60, X, Y)); for (const y of [12, 20]) b.box(55, F - y, 22, 7, -3, round('#7a8090', false)); b.ball(76, F - 13, 6, 6, 0, '#5a6070'); b.box(94, 60, 36, F - 60, -8, wood('#9a7250', 5)); b.fill(90, 48, 46, 14, 4, (X, Y, i) => tones('#98a0a8')[i % 5 ? 2 : 1], (i, j) => i > 2 && i < 44); for (let k = 0; k < 3; k++) { b.box(97 + k * 11, F - 11, 9, 11, 3, round('#8a5a38')); b.box(97 + k * 11, F - 8, 9, 1, 4, IRON); }
  for (let k = 0; k < 9; k++) line(b, 8 + k * 2.4, F - 1, 13 + k * 3.2, F - 20 - hash(k, 2) * 6, 12, tones(k % 2 ? '#9ab04a' : '#c8b858')[3], 2); b.box(8, F - 9, 32, 2, 14, '#7a5a3a');
});
const store = make(80, 72, (b, F) => {
  const m = (X, Y, i, j) => j % 4 === 3 ? tones('#4f7a80')[0] : step(tones('#6a9a9c'), 0.6 + (hash(Y >> 2, X >> 4, 3) - 0.5) * 0.3, X, Y); b.box(6, 12, 68, F - 12, 0, m); b.box(4, 9, 72, 4, 5, plain(WHITE, 0.8)); b.box(16, 15, 48, 11, 3, plain(CREAM, 0.7)); b.fill(22, 18, 18, 6, 4, plain('#3a4a5a', 0.6), (i, j) => Math.hypot((i - 7) / 7.5, (j - 3) / 3) < 1 || (i > 12 && Math.abs(j - 2.5) < (i - 12) * 0.6)); for (let k = 0; k < 5; k++) b.box(43 + k * 4, 19, 3, 4, 4, RED);   // a whale on the sign
  b.roof(0, 29, 80, 9, '#8a5a40', { peak: 0.04, z: 13, noRidge: 1 }); for (const x of [3, 27, 50, 74]) b.box(x, 40, 3, F - 40, 11, round(WHITE)); b.door(34, F - 24, 12, 22, { frame: WHITE, col: '#8a3a2c', d: 2, arch: false }); for (const x of [10, 54]) b.win(x, F - 23, 14, 13, { frame: WHITE, panes: '#e8e4d8', lit: 1 }); b.box(2, F - 3, 76, 3, 9, wood('#a87c54', 8)); for (const x of [8, 62]) { b.box(x, F - 11, 8, 10, 13, round('#9a6a40')); b.box(x, F - 8, 8, 1, 14, IRON); } line(b, 55, F - 3, 50, F - 30, 12, '#8a6a4a', 1); line(b, 50, F - 30, 48, F - 25, 12, '#d0d4e0', 1);
});
// an iron steamer: black hull, one tall funnel, masts for when the coal runs low
const steamer = make(172, 104, (b, F) => {
  for (const [x, top] of [[36, 14], [122, 10]]) { b.box(x, top, 2, 58, -2, round('#a87c50')); b.box(x - 16, top + 14, 34, 1, -1, '#8a6a4a'); for (const s of [-1, 1]) line(b, x, top + 4, x + s * 26, 66, -3, '#5a4a4a', 1); b.box(x - 14, top + 15, 30, 4, 0, plain(CREAM, 0.7)); }
  b.box(48, 50, 72, 17, 2, plain(WHITE, 0.7)); b.box(46, 48, 76, 3, 6, plain('#c89a68', 0.7)); for (let k = 0; k < 6; k++) b.box(53 + k * 11, 55, 6, 6, 0, k % 3 === 1 ? '#f0c060' : '#2a3a50', k % 3 === 1); b.box(56, 38, 22, 11, 4, plain('#b07a4c', 0.6)); for (let k = 0; k < 3; k++) b.box(59 + k * 6, 41, 4, 5, 3, '#a8d0e0');
  b.fill(86, 12, 16, 37, 6, (X, Y, i, j, w) => step(tones(j < 7 ? '#2a2632' : j < 14 ? '#d8d0c0' : '#c8443a'), 1 - Math.abs(i / w - 0.3) * 1.2, X, Y)); b.box(84, 11, 20, 3, 8, plain('#3a3644', 0.7)); for (const x of [108, 114]) { b.box(x, 40, 2, 10, 5, '#c8b8a0'); b.ball(x + 1, 38, 3.4, 3.4, 6, '#d88a4a'); }
  b.fill(4, 62, 164, F - 62, 8, (X, Y, i, j) => j < 3 ? tones('#d8b070')[3] : j < 5 ? tones(WHITE)[3] : j > F - 72 ? tones('#a83a34')[j % 3 ? 2 : 1] : i % 13 === 0 || j % 9 === 0 ? tones('#3a3a4c')[1] : step(tones('#3a3a4c'), 0.75 - j / 60, X, Y), (i, j) => { const t = 4 - Math.sin(i / 164 * 3.14) * 4, q = j / (F - 62); return j >= t && i > 2 + q * q * 13 && i < 163 - q * q * 9 - q * 5; }); for (let k = 0; k < 9; k++) b.ball(32 + k * 12, 74, 1.8, 1.8, 10, k % 4 === 1 ? '#f0c060' : '#8ab0c0'); line(b, 4, 66, 0, 58, 6, '#a87c50', 2); flag(b, 163, 46, 16, (i, j) => i < 6 && j < 4 ? tones('#34509a')[(i + j) % 2 ? 2 : 4] : tones(j % 2 ? '#f6f0e4' : '#c8382e')[3], 9, 8);
  for (let k = 0; k < 6; k++) b.box(14 + k * 26 + hash(k, 1) * 8, F - 1 - k % 2, 14, 1, 12, '#dff2f4');
});

const DUTCH = SAIL.c10_dutchship;
export const BUILDINGS = {
  x_canalA: canalA, x_canalB: canalB, x_villa: villa, x_godown: godown, x_pendopo: pendopo,
  x_nawab: nawab, x_bank: bank, x_tentA: tent(60, 56, '#f0e6cc', null, { flag: RED }), x_tentB: tent(48, 44, '#e4d8bc', null), x_tentC: tent(68, 60, '#f0e2c0', '#c8443a', { flag: '#f0c050', dw: 18, trim: '#2f6a5a' }), x_tentG: tent(48, 46, '#4f9a72', '#f0e2c0', { flag: '#2f8a5a', trim: '#a83a3a' }), x_tentY: tent(48, 46, '#e8b04a', '#b84a34', { flag: '#2f8a5a' }),
  x_gov: govhouse, x_school: school, x_bungalow: bungalow, x_chapel: chapel, x_dock: dock,
  x_fort: redfort, x_havA: haveli(104, 88, '#e8b890', '#7a4030', 1), x_havB: haveli(104, 88, '#d8a078', '#4a6a5a', 2), x_marble: marble, x_barracks: barracks,
  x_hutA: beehive(56, 50, '#c8a864', 1), x_hutB: beehive(54, 46, '#b8985a', 2), x_hutC: beehive(56, 48, '#d0b070', 3), x_farm: farm, x_bell: tent(46, 54, '#f4efe0', null, { dw: 12 }),
  x_palace: palace, x_mission: mission, x_haleA: hale(66, 62, 1), x_haleB: hale(60, 56, 2), x_mill: mill, x_store: store, x_steamer: steamer,
  // the same big sailing ship as the Dutch one, under a British flag
  x_indiaman: [DUTCH[0], DUTCH[1], p => { DUTCH[2](p); for (const [x, y, w] of [[45, 1, 16], [85, 1, 14], [123, 21, 20]]) { p.R('#24386e', x, y, w, 9); p.R('#3a5290', x + 2, y + 1, w - 4, 7); p.R('#f4f0e4', x, y + 3, w, 3); p.R('#f4f0e4', x + (w >> 1) - 2, y, 4, 9); p.R('#d83a34', x, y + 4, w, 1); p.R('#d83a34', x + (w >> 1) - 1, y, 2, 9); } }],
};
export { stairs, louvre, rail, pediment, flag, face, union, stripes, tent };   // shared with chapter 22
