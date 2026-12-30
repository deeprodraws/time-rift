// One still picture for The Map Cutters (chapter 22, Paris, 1919). D judges it before anything is built.
// Light plan: a huge low sun behind the tall windows. It throws long window-shaped patches over a map as big as the floor; the rest of the room is plum shadow.
import { canvasTex } from '../../src/fight/paint.js';
import { heroKey } from '../../src/core/skin.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
import { paintPeople } from '../../src/core/people.js';
const INK = '#150c18', MX0 = 26, MY0 = 96, MW = 428, MH = 164, px = (lo, la) => [MX0 + (lo - 4) * 9.3, MY0 + (57.5 - la) * 5.96];
// the world of 1914, as rough shapes in longitude and latitude (read off the textbook's maps 22.1 and 22.3)
const RUS = [[21, 58], [21, 55.3], [22.6, 55], [22.8, 54.3], [20.5, 53.2], [18, 52.8], [18, 51.5], [19, 50.4], [22.5, 50.5], [24.5, 50.3], [26.2, 49], [26.6, 48.2], [28.2, 46.5], [28.2, 45.4], [30, 45], [33, 44], [38, 43.5], [41.5, 41.5], [43.5, 41], [44.5, 39.7], [48.5, 38.5], [51, 38], [51, 58]];
const GER = [[6, 51.5], [6.2, 49.5], [7.8, 49], [7.6, 47.6], [10, 47.5], [13, 47.6], [13.8, 48.7], [12.3, 50.2], [14.8, 50.9], [16.5, 50.3], [17.8, 50], [19, 50.4], [18, 51.5], [18, 52.8], [20.5, 53.2], [22.8, 54.3], [22.6, 55], [21.2, 55.4], [19.5, 55], [14, 55], [10, 54.9], [8.5, 55.3], [8, 54], [7, 53.5], [7, 52.3]];
const AUS = [[9.7, 47.4], [10.4, 46.6], [11, 45.8], [12.5, 46.6], [13.6, 45.9], [13.4, 45], [15.5, 43.5], [18.5, 42.2], [18.8, 43.4], [19.3, 44.8], [22.4, 44.6], [22.8, 45.6], [25.5, 45.6], [26.5, 46.4], [25, 47.9], [26.6, 48.2], [26.2, 49], [24.5, 50.3], [22.5, 50.5], [19, 50.4], [17.8, 50], [16.5, 50.3], [14.8, 50.9], [12.3, 50.2], [13.8, 48.7], [13, 47.6]];
const OTT = [[25.6, 40], [26.3, 41.7], [28, 42], [30, 41.6], [37, 41.4], [41.5, 41.6], [43.5, 41], [44.5, 39.7], [44.4, 37.5], [46, 35.5], [46, 33.5], [48, 31], [48, 29], [43, 30], [39, 31.5], [36, 29.4], [34.4, 29.4], [34, 31.4], [34, 36], [26, 36]];
const POL = [[18.4, 54.9], [17, 53], [15.9, 52], [17.5, 50.9], [19, 50], [20, 49.3], [22.5, 49.1], [24.8, 48.6], [26.3, 50.4], [24, 51.5], [24, 53], [26, 55], [24, 54.1], [22.8, 54.3], [20.5, 53.2], [19, 53.7]];
const CZE = [[12.3, 50.2], [14.8, 50.9], [16.5, 50.3], [18.5, 49.9], [20, 49.3], [22.5, 49.1], [24, 48], [22, 48.1], [20.5, 48.3], [18.7, 47.8], [17, 48.1], [16.9, 48.7], [14.8, 48.7], [13.8, 48.7]];
const YUG = [[13.7, 46.4], [16.3, 46.6], [18.8, 45.9], [20.3, 46.1], [21.5, 45], [22.5, 44.4], [22.7, 42.6], [23, 41.3], [21, 40.9], [20.5, 42], [19.4, 41.8], [18.4, 42.5], [15.5, 43.8], [14, 45.2]];
const SEAS = [[[3, 58], [8, 58], [8.2, 55.5], [8.8, 54], [7, 53.5], [4.6, 52.5], [3, 51.5]], [[10.6, 58], [11, 56], [10, 54.6], [11, 54], [12.5, 54.4], [14.2, 53.9], [16.5, 54.5], [18.5, 54.7], [19.6, 54.4], [21, 55.3], [21, 58]],
  [[3, 43.4], [6.5, 43.1], [8, 44], [9, 44.4], [10.3, 43.5], [11, 42.4], [12.5, 41.5], [14, 40.8], [15.7, 40], [15.7, 38], [16.5, 38.3], [17, 39.4], [16.8, 40.4], [18.4, 39.9], [18.4, 40.4], [16, 41.7], [14, 42.6], [13.5, 43.7], [12.3, 44.6], [12.3, 45.4], [13.7, 45.6], [14.5, 45.2], [15.5, 43.8], [17.5, 42.9], [19.4, 41.8], [19.4, 40.4], [20.5, 39], [21.3, 37.6], [21.8, 36.8], [22.8, 36.5], [23.2, 37.5], [24, 37.7], [24, 38.5], [23, 39.3], [22.8, 40.4], [24, 40.3], [26, 40.8], [26.2, 39.3], [26.8, 38.4], [27.3, 37], [28.5, 36.7], [30.6, 36.6], [32.5, 36.1], [34.5, 36.7], [36, 36.7], [35.8, 35], [35, 33], [34.2, 31.4], [32.5, 31.1], [31, 31.5], [29, 30.9], [25, 31.6], [23, 32.6], [20, 32.8], [20, 31], [19, 30.3], [15.5, 32.3], [11, 33.2], [10.3, 34.3], [11, 37], [9.8, 37.3], [3, 36.8]],
  [[27.4, 40.8], [29, 41], [28.8, 40.3]], [[28, 41.3], [29.2, 41.2], [31.5, 41.2], [33.5, 42], [35.2, 42], [37, 41.1], [39.5, 41], [41.5, 41.6], [41.5, 42.6], [39.5, 43.7], [37.5, 44.8], [36.6, 45.2], [35.2, 45.1], [34, 44.5], [33, 44.7], [32.6, 45.5], [33.5, 46.1], [31, 46.6], [30, 45.6], [29.6, 44.9], [28.6, 43.8], [27.7, 42.6]], [[35, 45.5], [37.5, 45.6], [39, 47], [37.5, 47], [35.2, 46.3]], [[47.5, 43], [47, 44.6], [49, 46.4], [51, 46.6], [51, 37.3], [49, 37.5], [48.9, 38.5], [49.5, 40.3], [48.5, 41.8]]];
const ISLES = [[[12.6, 58], [13, 55.5], [14.3, 55.5], [16, 56.3], [16.6, 58]], [[12.5, 38], [15.5, 38.2], [15, 36.7]], [[8.3, 41], [9.7, 41], [9.5, 39.1], [8.5, 39]], [[8.7, 42.7], [9.5, 42.9], [9.3, 41.5]], [[23.6, 35.6], [26.2, 35.3], [24, 34.9]], [[32.4, 35.1], [34.4, 35.7], [33.5, 34.6]]];
const hit = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
// each land in shadow and in sunlight: base, a darker fleck
const TONE = { sea: [['#4c4a64', '#444260'], ['#7890a4', '#6c849a']], none: [['#7c6860', '#72605a'], ['#dcb884', '#d0aa78']], rus: [['#4c5c50', '#445248'], ['#98a064', '#8c9458']], ger: [['#445474', '#3c4a68'], ['#8494a4', '#788898']], aus: [['#846038', '#785630'], ['#e8a848', '#d89a3c']], ott: [['#7c3c3c', '#703434'], ['#d06c48', '#c06040']], pol: [['#a84450', '#983a48'], ['#f07c60', '#e06c54']] };
const WIN = [60, 150, 240, 330, 420], SUNX = 240;
const lit = (x, y) => { if (y < 84 || y > 246) return false; const t = (y - 84) / 162, s = 1 + t * 0.62; for (const w of WIN) { const c = SUNX + (w - SUNX) * s, h = 19 * s; if (Math.abs(x - c) < h) { const u = (x - c) / h; return Math.abs(u) > 0.07 && Math.abs(t - 0.36) > 0.012 && Math.abs(t - 0.7) > 0.014 && !(t > 0.86 && (u * u + ((t - 0.86) / 0.14) ** 2) > 1); } } return false; };

function room(p) {
  const { R, E, P } = p; R('#2c1c30', 0, 0, 480, 84); for (let x = 0; x < 480; x += 6) R('#30203a', x, 0, 2, 84);
  // the windows: sky in flat bands, the sun, a dark garden, glazing bars
  for (const w of WIN) {
    R(INK, w - 25, 6, 50, 72); E(INK, w, 14, 25, 14); const inn = (y) => (y < 15 ? Math.round(21 * Math.sqrt(Math.max(0, 1 - ((15 - y) / 11) ** 2))) : 21);
    for (let y = 4; y < 76; y++) { const h = inn(y); if (!h) continue; for (let x = w - h; x < w + h; x++) { const d = Math.hypot((x - SUNX) * 0.55, y - 54), i = d < 17 ? 0 : d < 25 ? 1 : d < 40 ? 2 : d < 62 ? 3 : 4; let c = ['#ffd88c', '#ffb45c', '#f08c50', '#c8605c', '#8c4464'][i]; if (Math.hypot(x - SUNX, y - 54) < 16) c = '#fff2c4'; const hill = 64 + Math.round(Math.sin(x * 0.045) * 2 + Math.sin(x * 0.16) * 1.4); if (y > hill) c = '#4c2c44'; if (y > hill + 4) c = '#38203a'; R(c, x, y); } }
    for (const [tx, th] of [[-13, 17], [12, 13]]) { P('#38203a', [[w + tx - 4, 70], [w + tx, 70 - th], [w + tx + 4, 70]]); }
    R('#4c2c34', w - 1, 5, 2, 71); for (const y of [16, 36, 56]) R('#4c2c34', w - 21, y, 42, 2); for (let y = 15; y < 76; y++) { R('#c8904c', w - 23, y, 1, 1); R('#7c5030', w + 22, y, 1, 1); } R('#c8904c', w - 24, 77, 48, 1); R('#5c3828', w - 26, 78, 52, 4);
  }
  // gilded pillars between them
  for (const x of [15, 105, 195, 285, 375, 465]) { R(INK, x - 9, 0, 18, 84); R('#54344c', x - 8, 0, 16, 84); R('#6c4458', x - 8, 0, 3, 84); R('#3c2440', x + 4, 0, 4, 84); R('#40284a', x - 2, 12, 1, 60); R('#40284a', x + 1, 12, 1, 60); for (const [y, h, c] of [[0, 9, '#8c5c34'], [1, 3, '#d8a04c'], [74, 10, '#6c4430'], [75, 2, '#d8a04c']]) R(c, x - 9, y, 18, h); R('#f0c878', x - 9, 1, 5, 1); E('#f0b458', x, 24, 3, 4); E('#a86c34', x + 1, 25, 1.6, 2.4); }
  // the wooden floor: long planks
  for (let y = 82; y < 270; y++) for (let x = 0; x < 480; x += 2) { const L = lit(x, y), b = Math.floor((y - 82) / 9), j = (x + (b % 2 ? 26 : 0) + b * 14) % 64 < 2 || (y - 82) % 9 === 0; R(L ? (j ? '#8c4c30' : (b % 3 ? '#c07840' : '#b46c3a')) : j ? '#24162a' : b % 3 ? '#402838' : '#3a2434', x, y, 2, 1); } R('#1c1020', 0, 82, 480, 2);
}
function floorMap(p) {
  const { R, c } = p, id = (x, y) => { const lo = 4 + (x - MX0) / 9.3, la = 57.5 - (y - MY0) / 5.96, w = [lo + Math.sin(y * 0.9 + x * 0.3) * 0.09, la + Math.sin(x * 0.8) * 0.1], H = P => hit(P, w[0], w[1]); if (H(SEAS[0]) || SEAS.some(H)) return ISLES.some(H) ? 'none' : 'sea'; return H(POL) ? 'pol' : H(GER) ? 'ger' : H(AUS) ? 'aus' : H(OTT) ? 'ott' : H(RUS) ? 'rus' : 'none'; };
  // the sheet lies on the floor: a shadow, a pale edge, a ruled frame
  R('#1c1020', MX0 - 9, MY0 - 3, MW + 20, MH + 12); R('#5c4848', MX0 - 11, MY0 - 6, MW + 20, MH + 12);
  for (let y = MY0 - 6; y < MY0 + MH + 5; y++) for (let x = MX0 - 11; x < MX0 + MW + 9; x++) if (lit(x, y)) R('#f4d8a4', x, y); else R('#8c766c', x, y);
  const G = []; for (let y = 0; y < MH; y++) { G.push([]); for (let x = 0; x < MW; x++) G[y].push(id(MX0 + x + 0.5, MY0 + y + 0.5)); }
  const at = (x, y) => (G[y] && G[y][x]) || null, up = 4;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const k = G[y][x] === 'pol' ? 'none' : G[y][x], L = lit(MX0 + x, MY0 + y) ? 1 : 0, T = TONE[k][L]; let col = T[0]; const e = [at(x + 1, y), at(x, y + 1)].map(q => (q === 'pol' ? 'none' : q));
    if (k === 'sea') { for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) { const q = at(x + a, y + b); if (q && q !== 'sea') { col = L ? '#9cb0b8' : '#5c5870'; break; } } } if (e.some(q => q && q !== k)) col = L ? '#6c4030' : '#2c1c2c'; if (G[y][x] === 'pol') col = L ? '#7c4c30' : '#281828'; R(col, MX0 + x, MY0 + y);
  }
  // Poland is already cut free: it stands up off the sheet, on its own shadow
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (G[y][x] === 'pol') for (let h = 0; h <= up; h++) { const L = lit(MX0 + x, MY0 + y) ? 1 : 0, top = h === up, rim = top && (at(x, y - 1) !== 'pol' || at(x - 1, y) !== 'pol'), edge = top && (at(x, y + 1) !== 'pol' || at(x + 1, y) !== 'pol'); if (top || at(x, y + 1) !== 'pol') R(rim ? (L ? '#ffc890' : '#d87468') : edge ? '#5c2434' : top ? TONE.pol[L][0] : L ? '#a8443c' : '#58202e', MX0 + x, MY0 + y - h); }
  R(p.frame || '#5c4038', MX0 - 5, MY0 - 3, MW + 8, 1); R('#5c4038', MX0 - 5, MY0 + MH + 1, MW + 8, 1); R('#5c4038', MX0 - 5, MY0 - 3, 1, MH + 5); R('#5c4038', MX0 + MW + 3, MY0 - 3, 1, MH + 5); void c;
}
const walk = (P, step, f) => { let n = 0, tot = 0; for (let i = 0; i < P.length; i++) { const a = px(...P[i]), b = px(...P[(i + 1) % P.length]); tot += Math.hypot(b[0] - a[0], b[1] - a[1]); } for (let i = 0; i < P.length; i++) { const a = px(...P[i]), b = px(...P[(i + 1) % P.length]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += step) f(a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d, (n + s) / tot, n + s); n += d; } };
function weights(p) {
  const { R, E } = p, book = (x, y, w, a, b, e) => { R(INK, x - 1, y - 1, w + 2, 9); R(a, x, y, w, 4); R(e, x, y, w, 1); R('#d8c4a0', x + 1, y + 4, w - 1, 2); R(b, x, y + 6, w, 1); R('#e0b050', x + 3, y + 1, 2, 2); };
  book(10, 246, 26, '#6c3040', '#48202e', '#a0505c'); book(13, 239, 22, '#3c5468', '#283a4c', '#6c8ca0'); book(436, 244, 28, '#4c5c3c', '#34402a', '#84945c'); book(440, 237, 21, '#7c4c2c', '#54301c', '#bc7c44');
  // a brass lamp not yet lit, and an ink pot, on the top corners
  E(INK, 24, 98, 7, 3.4); E('#8c5c2c', 24, 97, 6, 2.6); R(INK, 22, 84, 5, 13); R('#d8a04c', 23, 84, 2, 13); R('#8c5c2c', 25, 84, 1, 13); E(INK, 24, 82, 8, 5); E('#3c6450', 24, 81.5, 7, 4); E('#74a47c', 22, 80, 3, 1.4); R(INK, 448, 88, 11, 11); R('#283450', 449, 90, 9, 8); R('#6078a0', 450, 90, 2, 7); R('#d8a04c', 451, 87, 5, 3); for (let i = 0; i < 12; i++) R(i > 7 ? '#c8b89c' : '#f4e4c4', 455 + Math.round(i * 0.6), 87 - i, 2 + (i > 3 ? 1 : 0), 1);
}
export const still = S => {
  const CAST = { mc_wilson: { skin: 'pale', tunic: '#2a2a3a', legs: '#4a4a5a', collar: '#ffffff', item: 'scroll', boots: INK, old: true }, mc_clemenceau: { skin: 'fair', tunic: '#3a3438', legs: '#3a3438', hat: (P, E) => { E('#e0b08c', 11.5, 8, 5.2, 4.6, false, 9); P('#f4d0a8', 9, 5, 4, 1, true); P('#e8e8e8', 6, 9, 2, 5); P('#e8e8e8', 16, 9, 2, 5); }, moustache: '#f0f0f0', collar: '#ffffff', item: 'staff' }, mc_lloyd: { skin: 'fair', tunic: '#3a4a5a', legs: '#2a2a3a', hair: '#c4c4cc', moustache: '#d8d8d8', collar: '#ffffff', item: 'book' } }; paintPeople(S, CAST);
  return canvasTex(S, 'still_mapcut', 480, 270, p => {
    const { R, E, c } = p; c.imageSmoothingEnabled = false; room(p); floorMap(p); weights(p);
    // the leaders, dark against the sun, with a warm rim
    [['mc_wilson', 204], ['mc_clemenceau', 240], ['mc_lloyd', 276]].forEach(([k, x]) => { const im = S.textures.get(k).getSourceImage(), w = im.width, h = im.height, t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(44,20,48,0.38)'; q.fillRect(0, 0, w, h); const D = q.getImageData(0, 0, w, h).data, on = (a, b) => a >= 0 && a < w && b >= 0 && b < h && D[(b * w + a) * 4 + 3] > 100, X = Math.round(x - w / 2), Y = 93 - h; E('#24142a', x, 93, 10, 2.4); c.drawImage(t, X, Y); const side = x <= SUNX ? 1 : -1; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (on(a, b) && (!on(a + side, b) || !on(a, b - 1))) R('#ffc070', X + a, Y + b); });
    // chalk marks for the lands still to cut, then the cut you are making now
    walk(YUG, 1, (x, y, u, n) => { if (Math.floor(n / 3) % 2) R('#fff0d0', x, y); }); let tip = null; walk([...CZE.slice(6), ...CZE.slice(0, 6)], 0.5, (x, y, u, n) => { if (u < 0.63) { R('#3c1c24', x, y + 1, 2, 2); R('#ffe08c', x, y - 1, 1, 1); R('#fff8dc', x, y, 1, 1); tip = [x, y]; } else if (Math.floor(n / 3) % 2) R('#fff0d0', x, y); });
    // you, with the sword in the seam, and a long shadow away from the sun
    const [tx, ty] = tip, k = heroKey(S, 'knight', 0), sh = sheetFor(S, k), f = S.textures.getFrame(sh || k, sh ? heroFrame(6, 0) : undefined), hx = Math.round(tx) - 15, hy = Math.round(ty) + 6; for (let i = 0; i < 20; i++) p.A('#1c0c20', 0.45, hx - 7 - Math.round(i * 0.35), hy + i, 14 - Math.floor(i / 5), 1); c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, hx - (f.cutWidth >> 1), hy + 2 - f.cutHeight, f.cutWidth, f.cutHeight);
    for (let i = 0; i < 13; i++) { const X = hx + 7 + i * 0.7, Y = hy - 12 + i * 0.6; R(INK, X, Y - 1, 2, 3); R(i < 2 ? '#d8a04c' : '#e8f0f4', X, Y); } for (const [a, b, q] of [[3, -5, 1], [6, -2, 1], [5, -8, 0], [9, -6, 1], [1, -9, 0], [8, 1, 0]]) R(q ? '#fff4c0' : '#ffb04c', tx + a, ty + b, q ? 2 : 1, q ? 2 : 1);
  });
};
