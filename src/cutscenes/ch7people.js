// The people and animals of chapter 7: Mansa Musa and Sundiata close up, a griot
// with his kora, the townspeople of Mali and Cairo, dromedaries and horsemen.
// Also the small stamps (spr, mini) and figures seen from behind that chapter 8
// borrows. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, outline, mix } from '../core/anime.js';
import { INK } from './kit.js';
import { HERO_W, HERO_H, part, cloth, leg, torso, face, neck } from './heroes.js';
import { reach, hand } from './limbs.js';
import { layer } from './ch2cityfolk.js';
import { bigHead, fullBeard, mouthOf } from './closeup.js';
import { dk, lt, smear, sheet, restArm, strands, P, at, farSkin, tall, paintPerson, LIFT, BW, BH } from './ch3people.js';

export const GOLD = '#e8b83c', GOLDHI = '#fff0a8', GOLDLO = '#9c6418';

// ---------------------------------------------------------------- stamps: small pictures painted once, then copied

const SPR = new Map();
export function spr(key, w, h, paint, line = INK) {
  let k = SPR.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d', { willReadFrequently: true });
    paint(g); if (line) outline(g, w, h, line);
    SPR.set(key, k);
  }
  return k;
}
// (x, y) is where the middle of the picture's foot line goes. foot: how far that line is above the bottom edge.
export function put(c, k, x, y, flip = false, foot = 4) {
  const ox = Math.round(x - k.width / 2), oy = Math.round(y - k.height + foot);
  if (!flip) { c.drawImage(k, ox, oy); return; }
  c.save(); c.translate(ox + k.width, oy); c.scale(-1, 1); c.drawImage(k, 0, 0); c.restore();
}

// A person about 32 pixels tall, walking right. fr 0..3. o: skin, top, low, wear ('robe' | 'tunic' | 'wrap' | 'loin'),
// cape, hat ('turban' | 'cap' | 'scarf' | 'hair' | 'long' | 'knot' | 'band' | 'helm' | 'plume'), hatCol, hold, holdCol, back (a load), still.
export function mini(id, fr, o) {
  return spr(`mini_${id}_${fr}`, 44, 60, g => {
    const X = 22, Y = 56, sk = o.skin ?? '#6c4430', top = o.top ?? '#f0e8d8', low = o.low ?? top, wear = o.wear ?? 'robe', step = o.still ? 0 : [0, 1, 0, -1][fr], bob = o.still ? 0 : fr % 2;
    const y = v => Y - v + bob, bare = wear === 'loin';
    const limb = (a, b, col, w = 2) => stroke(g, col, [a, b], w);
    const hold = o.hold;
    if (hold === 'staff') stroke(g, o.holdCol ?? GOLD, [[X + 6, y(34)], [X + 6, Y]], 1);
    if (hold === 'spear') { stroke(g, '#8c6038', [[X + 6, y(42)], [X + 6, Y]], 1); poly(g, '#dce4f0', [[X + 5, y(41)], [X + 6.5, y(48)], [X + 8, y(41)]]); }
    if (hold === 'banner') { stroke(g, '#8c6038', [[X + 6, y(50)], [X + 6, Y]], 1); const w = Math.sin(fr * 1.57) * 1.4; poly(g, o.holdCol ?? '#c83c34', [[X + 5, y(50)], [X - 8, y(48 + w)], [X - 7, y(40 + w)], [X + 5, y(39)]]); onto(g, () => rect(g, lt(o.holdCol ?? '#c83c34', 0.4), X - 8, y(46), 12, 1)); }
    limb([X + 2, y(20)], [X + 5, y(13)], bare ? dk(sk, 0.2) : dk(top, 0.25));                   // far arm
    if (wear !== 'robe' && wear !== 'wrap') { limb([X - 1, y(11)], [X - 1 - step * 3, Y - (step > 0 ? 1 : 0)], dk(sk, 0.25)); limb([X + 1, y(11)], [X + 1 + step * 3, Y - (step < 0 ? 1 : 0)], sk); }
    else { rect(g, '#3c2420', X - 3 - step * 2, Y - 2, 3, 2); rect(g, '#543428', X + 1 + step * 2, Y - 2, 3, 2); }
    if (bare) { poly(g, sk, [[X - 4, y(23)], [X + 4, y(23)], [X + 3, y(12)], [X - 3, y(12)]]); poly(g, low, [[X - 4, y(13)], [X + 4, y(13)], [X + 4, y(7)], [X, y(5)], [X - 4, y(8)]]); }
    else {
      const b = wear === 'tunic' ? 8 : 2; poly(g, low, [[X - 4, y(16)], [X + 4, y(16)], [X + 5 + step, y(b)], [X - 5 + step * 0.5, y(b)]]); poly(g, top, [[X - 4, y(23)], [X + 4, y(23)], [X + 5, y(13)], [X - 4, y(13)]]);
    }
    onto(g, () => {
      smear(g, 0.4, () => rect(g, '#2c1438', X - 7, y(23), 4, 22)); if (!bare) { rect(g, lt(top, 0.5), X + 2, y(22), 1, 9); rect(g, o.sash ?? dk(top, 0.4), X - 5, y(14), 11, 1); if (o.stripe) for (let i = -4; i < 6; i += 3) rect(g, o.stripe, X + i, y(22), 1, 19); if (o.hem) rect(g, o.hem, X - 8, y(wear === 'tunic' ? 9 : 4), 16, 1); }
    });
    if (o.cape) { poly(g, o.cape, [[X - 4, y(24)], [X + 2, y(24)], [X - 1, y(8)], [X - 7 - step * 0.5, y(8)]]); onto(g, () => rect(g, dk(o.cape, 0.35), X - 8, y(24), 3, 18)); }
    rect(g, sk, X - 1, y(25), 3, 3); oval(g, sk, X + 0.6, y(28.5), 3.4, 3.9); rect(g, sk, X + 4, y(28), 1, 1); rect(g, dk(sk, 0.3), X - 2, y(29), 2, 4); rect(g, '#180c10', X + 2, y(29), 1, 1);
    const H = o.hatCol ?? '#1c1218', hat = o.hat ?? 'hair';
    if (hat === 'turban') { blob(g, H, [[X - 4, y(30)], [X - 4, y(34)], [X + 1, y(36)], [X + 5, y(33)], [X + 5, y(30)], [X, y(31)]]); rect(g, dk(H, 0.3), X - 4, y(32), 4, 1); if (o.veil) poly(g, H, [[X - 4, y(31)], [X - 3, y(31)], [X + 1, y(27)], [X + 5, y(27)], [X + 4, y(23)], [X - 4, y(22)]]); }
    else if (hat === 'cap') { poly(g, H, [[X - 3, y(31)], [X - 2, y(35)], [X + 3, y(35)], [X + 4, y(31)]]); rect(g, lt(H, 0.4), X - 3, y(32), 7, 1); }
    else if (hat === 'scarf') { blob(g, H, [[X - 4, y(29)], [X - 5, y(33)], [X, y(36)], [X + 4, y(33)], [X + 3, y(31)], [X - 1, y(31)]]); oval(g, lt(H, 0.2), X - 4, y(33), 2, 2); }
    else if (hat === 'helm') { blob(g, H, [[X - 4, y(29)], [X - 3, y(34)], [X + 1, y(36)], [X + 5, y(32)], [X + 5, y(31)]]); rect(g, lt(H, 0.5), X, y(34), 2, 1); }
    else { blob(g, '#1c1218', [[X - 4, y(26)], [X - 4, y(32)], [X + 1, y(34)], [X + 4, y(32)], [X, y(31)], [X - 2, y(28)]]); if (hat === 'long') poly(g, '#1c1218', [[X - 4, y(30)], [X - 1, y(30)], [X - 2, y(17)], [X - 5, y(17)]]); if (hat === 'knot') oval(g, '#1c1218', X - 1, y(35), 1.8, 1.8); if (hat === 'band') rect(g, H, X - 4, y(31), 8, 1); if (hat === 'plume') { stroke(g, o.plume ?? '#2c9c74', [[X - 1, y(33)], [X - 4, y(40)]], 2, 1); stroke(g, lt(o.plume ?? '#2c9c74', 0.3), [[X + 1, y(33)], [X, y(41)]], 2, 1); rect(g, H, X - 4, y(32), 8, 1); } }
    if (o.beard) poly(g, o.beard, [[X - 1, y(26)], [X + 4, y(26)], [X + 3, y(22)], [X + 1, y(22)]]);
    if (o.back) { blob(g, o.back, [[X - 4, y(25)], [X - 10, y(24)], [X - 11, y(15)], [X - 5, y(12)]]); onto(g, () => {}); stroke(g, '#e8d8a8', [[X - 8, y(25)], [X - 2, y(32)], [X + 3, y(32)]], 1); rect(g, lt(back(o), 0.4), X - 9, y(22), 3, 1); rect(g, dk(back(o), 0.3), X - 10, y(18), 5, 1); }
    if (o.head) { const b = o.head; if (b === 'bowl') { blob(g, '#c88c48', [[X - 5, y(39)], [X + 6, y(39)], [X + 4, y(35)], [X - 3, y(35)]]); for (let i = 0; i < 4; i++) oval(g, ['#e8a03c', '#c84838', '#88a848', '#e8c860'][i], X - 3 + i * 2.4, y(40), 2, 1.6); } else { rect(g, b, X - 7, y(40), 15, 5); rect(g, lt(b, 0.5), X - 7, y(40), 15, 1); rect(g, dk(b, 0.3), X - 1, y(40), 1, 5); } }
    const ax = o.head ? 5 : hold ? 6 : 1 - step * 2, ay = o.head ? 34 : hold ? 18 : 12;                   // near arm
    limb([X - 1, y(21)], [X + (ax - 1) / 2 + (hold || o.head ? 1 : -1), y(hold || o.head ? 15 : 16)], bare ? sk : top); limb([X + (ax - 1) / 2 + (hold || o.head ? 1 : -1), y(hold || o.head ? 15 : 16)], [X + ax, y(ay)], bare || wear === 'tunic' ? sk : top); rect(g, sk, X + ax - 1, y(ay), 2, 2);
  });
}
const back = o => o.back;

// ---------------------------------------------------------------- dromedary: one hump, long legs

// Painted into a w x h canvas with feet at (cx, cy). s scales it, ph is the walk. kit: { hide, a, b, load, rider }.
function drom(c, cx, cy, s, ph, kit) {
  const hide = kit.hide, dark = dk(hide, 0.34), light = lt(hide, 0.32), wool = dk(hide, 0.45), bob = Math.sin(ph * 2) * 0.8, W1 = c.canvas.width, H1 = c.canvas.height;
  const Q = pts => pts.map(([a, b]) => [cx + a * s, cy - (b + bob) * s]), S = v => Math.max(1, v * s), fine = s > 0.6;
  const piece = fine ? (paint => layer(c, paint, '#1c1026', W1, H1)) : (paint => paint(c));
  const go = (hx, p, col) => {
    const a = Math.sin(p) * 0.34, b = a - Math.max(0, Math.cos(p)) * 0.75, k = [hx + Math.sin(a) * 20, 40 - Math.cos(a) * 20], f = [k[0] + Math.sin(b) * 20, Math.max(1, k[1] - Math.cos(b) * 20) - bob];
    piece(g => { stroke(g, col, Q([[hx, 42], k]), S(8), S(5)); stroke(g, col, Q([k, f]), S(4.6), S(3.6)); oval(g, col, ...Q([k])[0], S(3), S(3)); if (fine) onto(g, () => stroke(g, lt(col, 0.25), Q([[hx + 1.5, 42], [k[0] + 1, k[1]], [f[0] + 1, f[1] + 2]]), 1)); const [[x, y]] = Q([f]); rect(g, '#5c4030', x - S(3), y - S(2), S(7), S(3)); });
  };
  go(16, ph + Math.PI, dark); go(-16, ph + Math.PI + 0.5, dark);
  piece(g => stroke(g, wool, curve(Q([[-24, 50], [-28, 40], [-27 + Math.sin(ph) * 2, 32]])), S(3), S(2)));
  piece(g => { stroke(g, hide, curve(Q([[16, 48], [27, 42], [33, 51], [34, 64], [37, 74]])), S(12), S(6)); if (fine) onto(g, () => { stroke(g, light, curve(Q([[20, 52], [28, 48], [31, 57], [32, 70]])), 2); stroke(g, wool, curve(Q([[22, 42], [30, 42], [36, 52]])), 2); }); });
  piece(g => {                // a narrow patient head, lips hanging
    blob(g, hide, Q([[33, 77], [38, 80], [44, 77], [53, 72], [54, 67], [49, 65], [42, 68], [35, 69]])); poly(g, hide, Q([[33, 77], [31, 82], [36, 79]]));
    onto(g, () => { poly(g, dark, Q([[34, 69], [55, 67], [54, 63], [34, 64]])); if (fine) { stroke(g, light, Q([[37, 79], [46, 76]]), 1); const [[ex, ey]] = Q([[42, 75]]); rect(g, '#1c1014', ex, ey, 3, 2); rect(g, '#ffffff', ex + 1, ey, 1, 1); stroke(g, '#5c3424', Q([[46, 67], [53, 68]]), 1); } });
    if (fine) { stroke(g, kit.a, Q([[40, 79], [41, 67]]), 1); stroke(g, kit.a, Q([[47, 76], [48, 65]]), 1); stroke(g, kit.b, Q([[41, 67], [42, 60 + Math.sin(ph) * 1]]), 2); }
  });
  piece(g => {                // barrel and the single hump
    blob(g, hide, Q([[-25, 52], [-21, 59], [-12, 64], [-5, 76], [2, 78], [8, 68], [14, 60], [21, 56], [23, 46], [15, 37], [1, 34], [-12, 37], [-23, 43]]));
    onto(g, () => { poly(g, dark, Q([[-28, 46], [-10, 43], [8, 41], [26, 45], [24, 30], [-28, 30]])); if (fine) { stroke(g, light, curve(Q([[-20, 59], [-10, 65], [-4, 74], [1, 77]])), 2, 1); for (let i = 0; i < 6; i++) stroke(g, wool, Q([[-5 + i * 2, 76], [-6 + i * 2.2, 70 - (i % 2) * 2]]), 1); } });
  });
  go(13, ph, hide); go(-13, ph + 0.5, hide);
  if (kit.load !== 'none') piece(g => { poly(g, kit.a, Q([[-9, 73], [9, 73], [13, 44], [-13, 44]])); onto(g, () => { for (let j = 0; j < 4; j++) stroke(g, j % 2 ? GOLD : kit.b, Q([[-16, 68 - j * 7], [16, 68 - j * 7]]), S(1.5)); if (fine) for (let i = -12; i < 14; i += 5) rect(g, '#fff0c0', ...Q([[i, 58]])[0], 2, 2); }); if (fine) for (let i = -12; i < 14; i += 3) stroke(g, GOLD, Q([[i, 44], [i, 40]]), 1); });
  if (kit.load === 'gold') for (const u of [-13, 2]) piece(g => { blob(g, '#8c5430', Q([[u, 60], [u + 11, 60], [u + 13, 48], [u + 9, 40], [u + 2, 40], [u - 2, 48]])); onto(g, () => { poly(g, dk('#8c5430', 0.35), Q([[u - 3, 46], [u + 14, 46], [u + 14, 36], [u - 3, 36]])); stroke(g, GOLD, Q([[u - 2, 54], [u + 13, 54]]), S(2)); if (fine) { stroke(g, '#c88c58', Q([[u + 2, 58], [u + 1, 46]]), 1); const [[x, y]] = Q([[u + 5, 50]]); oval(g, GOLD, x, y, 3, 3); rect(g, GOLDHI, x - 1, y - 2, 2, 1); } }); });
  if (kit.load === 'salt') for (const u of [-12, 3]) piece(g => { poly(g, '#e8ecf4', Q([[u, 62], [u + 10, 62], [u + 10, 38], [u, 38]])); onto(g, () => { poly(g, '#a8b0cc', Q([[u + 6, 62], [u + 10, 62], [u + 10, 38], [u + 6, 38]])); stroke(g, '#8c5c34', Q([[u, 55], [u + 10, 55]]), 1); stroke(g, '#8c5c34', Q([[u, 45], [u + 10, 45]]), 1); }); });
  if (kit.load === 'tent') piece(g => { stroke(g, kit.b, Q([[-14, 62], [14, 62]]), S(11)); onto(g, () => { for (const u of [-9, 0, 9]) stroke(g, dk(kit.b, 0.45), Q([[u, 70], [u, 54]]), S(1.5)); stroke(g, lt(kit.b, 0.4), Q([[-16, 65], [16, 65]]), 1); }); });
  if (kit.rider) {            // a man high on the hump, wrapped against the sand
    const R = kit.rider; piece(g => { blob(g, R, Q([[-8, 74], [-6, 90], [0, 94], [6, 89], [8, 76], [13, 64], [8, 60], [2, 70]])); onto(g, () => { poly(g, dk(R, 0.35), Q([[-10, 94], [-3, 94], [-3, 70], [-10, 70]])); stroke(g, lt(R, 0.4), Q([[4, 90], [6, 78]]), 1); }); });
    piece(g => { oval(g, kit.skin ?? '#6c4430', ...Q([[2, 97]])[0], S(4), S(4.4)); blob(g, kit.wrap ?? '#f0e8d8', Q([[-4, 97], [-4, 103], [2, 106], [7, 102], [7, 99], [2, 100], [0, 95], [5, 93], [3, 90], [-3, 91]])); });
  }
}
// One of eight steps, full size: 168 x 156, between the feet is (70, 150).
export const dromedary = (A, name, fr, flip, kit) => A.bake(`c7_drom_${name}_${fr}${flip ? 'L' : ''}`, 168, 156, c => {
  const k = document.createElement('canvas'); k.width = 168; k.height = 156; drom(k.getContext('2d', { willReadFrequently: true }), 70, 150, 1.32, fr / 8 * Math.PI * 2, kit);
  if (flip) { c.translate(168, 0); c.scale(-1, 1); } c.drawImage(k, 0, 0);
});
// Smaller ones for the long line, stamped in a live layer.
export const farDrom = (s, fr, id, kit) => spr(`drom_${s}_${id}_${fr}`, Math.ceil(110 * s) + 8, Math.ceil(112 * s) + 8, g => drom(g, g.canvas.width / 2 - 8 * s, g.canvas.height - 4, s, fr / 8 * Math.PI * 2, kit));

// ---------------------------------------------------------------- horse and rider

const WALK = p => [[17, Math.sin(p) * 0.36, p], [-19, Math.sin(p + 1) * 0.36, p + 1], [17, Math.sin(p + Math.PI) * 0.36, p + Math.PI], [-19, Math.sin(p + 1 + Math.PI) * 0.36, p + 1 + Math.PI]].map(([h, a, q]) => [h, a, a - Math.max(0, Math.cos(q)) * 0.8]);
const GALLOP = p => [[17, p + 0.6], [-19, p + 3.3], [17, p], [-19, p + 2.7]].map(([h, q]) => { const a = Math.sin(q) * 0.85; return [h, a, a - Math.max(0, Math.cos(q)) * 1.2 - 0.1]; });
const LEAP = [[17, 1.15, -0.5], [-19, -0.8, -1.25], [17, 1.35, 0.1], [-19, -0.95, -1.4]];
const STAND = [[17, 0.05, 0.02], [-19, -0.08, 0.05], [17, -0.04, -0.04], [-19, 0.1, -0.02]];
const FALLEN = [[17, 1.1, -1.5], [-19, -0.6, -1.5], [17, 1.5, 1.35], [-19, 1.2, -1.2]];

// o: col, pose ('walk' | 'gallop' | 'leap' | 'stand' | 'fallen'), rot, cloth, trim, rider (fn(g, Q, S)), shade (one flat colour), head (how far the head drops).
export function steed(c, cx, cy, s, ph, o) {
  const flat = o.shade, col = flat ?? o.col ?? '#8c5434', dark = flat ?? dk(col, 0.36), light = flat ?? lt(col, 0.3), hair = flat ?? o.mane ?? dk(col, 0.62), rot = o.rot ?? 0, C = Math.cos(rot), N = Math.sin(rot), W1 = c.canvas.width, H1 = c.canvas.height;
  const bob = o.pose === 'gallop' ? Math.sin(ph) * 3 : o.pose === 'walk' ? Math.sin(ph * 2) * 0.6 : 0, up = o.up ?? 0;
  const Q = pts => pts.map(([a, b]) => { const u = a, v = b + bob + up - 36; return [cx + (u * C - v * N) * s, cy - (u * N + v * C + 36) * s]; }), S = v => Math.max(1, v * s), fine = s > 0.6 && !flat;
  const piece = fine ? (paint => layer(c, paint, '#1c1026', W1, H1)) : (paint => paint(c));
  const legs = { walk: () => WALK(ph), gallop: () => GALLOP(ph), leap: () => LEAP, stand: () => STAND, fallen: () => FALLEN }[o.pose ?? 'walk']();
  const go = ([hx, a, b], tone) => piece(g => {
    const k = [hx + Math.sin(a) * 16, 34 - Math.cos(a) * 16], f = [k[0] + Math.sin(b) * 17, k[1] - Math.cos(b) * 17];
    if (o.pose === 'walk' || o.pose === 'stand') f[1] = Math.max(2 - bob, f[1]);
    stroke(g, tone, Q([[hx, 38], k]), S(hx < 0 ? 10 : 8), S(4.6)); stroke(g, tone, Q([k, f]), S(4), S(3)); oval(g, tone, ...Q([k])[0], S(2.6), S(2.6));
    if (fine) onto(g, () => stroke(g, lt(tone, 0.25), Q([[hx + 2, 38], [k[0] + 1, k[1]], [f[0] + 1, f[1]]]), 1));
    const [[x, y]] = Q([f]); if (!flat) rect(g, '#2c1c20', x - S(2), y - S(1), S(6), S(3)); else oval(g, flat, x + S(1), y, S(3), S(2));
  });
  go(legs[0], dark); go(legs[1], dark);
  const flow = o.pose === 'gallop' || o.pose === 'leap' ? 1 : 0.2, tw = Math.sin(ph) * 2;
  piece(g => { const t = curve(Q([[-25, 44], [-33 - flow * 5, 44 + flow * 4 + tw * 0.5], [-34 - flow * 18, 30 + flow * 12 + tw], [-32 - flow * 26, 16 + flow * 18 + tw * 1.6]])); stroke(g, hair, t, S(7), S(2)); if (fine) onto(g, () => stroke(g, lt(hair, 0.25), t, 1)); });
  const hd = o.head ?? 0, HD = pts => pts.map(([a, b]) => [a + hd * 0.2, b - hd]);
  piece(g => { poly(g, col, curve(Q([[8, 46], ...HD([[18, 59], [29, 68]]), ...HD([[35, 59]]), [29, 47], [25, 36], [14, 38]]), true, 4)); if (fine) onto(g, () => { poly(g, dark, Q([[24, 34], [36, 60], [40, 50], [30, 34]])); stroke(g, light, Q([[14, 48], [22, 59]]), 2); }); });
  piece(g => {
    blob(g, col, Q([[-27, 40], [-22, 47.5], [-10, 46], [2, 45], [14, 48], [22, 44], [25, 36], [20, 29], [6, 27], [-8, 28], [-18, 31], [-26, 34]]));
    if (!flat) onto(g, () => { poly(g, dark, Q([[-30, 35], [-10, 33], [8, 32], [28, 34], [26, 22], [-30, 22]])); poly(g, light, Q([[-24, 46], [-10, 48], [2, 47], [2, 44], [-10, 44], [-22, 43]])); if (fine) stroke(g, dark, curve(Q([[14, 45], [11, 38], [15, 32]])), 1); });
  });
  go(legs[2], col); go(legs[3], col);
  piece(g => {
    blob(g, col, Q(HD([[26, 68], [31, 70], [38, 64], [47, 55], [48, 51], [44, 49], [37, 53], [30, 57]]))); poly(g, col, Q(HD([[27, 68], [28, 76], [32, 69]])));
    if (!flat) onto(g, () => { poly(g, dark, Q(HD([[30, 59], [44, 51], [42, 46], [28, 54]]))); if (fine) { const [[x, y]] = Q(HD([[35, 64]])); rect(g, '#140a0c', x, y, 2, 2); rect(g, '#140a0c', ...Q(HD([[46, 53]]))[0], 1, 1); stroke(g, light, Q(HD([[31, 69], [40, 62]])), 1); } });
    if (!flat && o.cloth) { stroke(g, o.trim ?? GOLD, Q(HD([[32, 69], [35, 55]])), S(1.4)); stroke(g, o.trim ?? GOLD, Q(HD([[41, 61], [39, 51]])), S(1.4)); }
  });
  piece(g => { for (let i = 0; i < 7; i++) { const k = i / 6, a = 10 + k * 18, b = 49 + k * 20 - hd * k; stroke(g, hair, Q([[a, b], [a - 6 - flow * 4, b + 2 + flow * 2 + Math.sin(ph + i) * 1.4 - (1 - flow) * 6]]), S(4), S(1.6)); } });
  if (o.cloth && !flat) piece(g => { poly(g, o.cloth, Q([[-10, 47], [8, 47], [11, 27], [-13, 27]])); onto(g, () => { stroke(g, o.trim ?? GOLD, Q([[-14, 30], [12, 30]]), S(2)); poly(g, dk(o.cloth, 0.3), Q([[-14, 47], [-7, 47], [-9, 26], [-15, 26]])); if (fine) for (let i = -8; i < 9; i += 5) oval(g, o.trim ?? GOLD, ...Q([[i, 38]])[0], 1.5, 1.5); }); if (fine) for (let i = -12; i < 12; i += 3) stroke(g, o.trim ?? GOLD, Q([[i, 27], [i, 23]]), 1); });
  if (o.rider) o.rider(piece, Q, S, ph);
}

// A rider in a flowing robe. r: robe, skin, wrap (turban colour) or helm, lance, flag, cape, shield, quilt.
export const horseman = r => (piece, Q, S, ph) => {
  const flat = r.shade, robe = flat ?? r.robe, sk = flat ?? r.skin ?? '#6c4430', fl = Math.sin(ph) * 1.5;
  if (r.lance) piece(g => { stroke(g, flat ?? '#8c6038', Q([[12, 40], [12 + r.lance, 112]]), S(1.6)); poly(g, flat ?? '#dce4f0', Q([[10 + r.lance, 110], [12.6 + r.lance, 120], [14.5 + r.lance, 110]])); if (r.flag) { poly(g, flat ?? r.flag, curve(Q([[11.6 + r.lance, 109], [2 + r.lance, 110 + fl], [-10 + r.lance, 106 - fl], [-9 + r.lance, 99 - fl], [2 + r.lance, 101 + fl], [11 + r.lance, 99]]), true, 4)); } });
  if (r.cape) piece(g => { poly(g, flat ?? r.cape, curve(Q([[0, 74], [-8, 72], [-20, 62 + fl], [-34, 58 - fl], [-30, 48 + fl], [-14, 50], [-5, 50]]), true, 5)); if (!flat) onto(g, () => stroke(g, dk(r.cape, 0.35), curve(Q([[-4, 66], [-18, 56 + fl], [-32, 52]])), S(3))); });
  piece(g => { stroke(g, flat ?? dk(robe, 0.1), Q([[-1, 49], [9, 41], [6, 29]]), S(8), S(6)); if (!flat) { const [[x, y]] = Q([[7, 27]]); rect(g, r.boot ?? '#8c3c2c', x - S(2), y - S(2), S(8), S(4)); } });
  piece(g => { blob(g, robe, Q([[-9, 44], [-8, 60], [-5, 72], [3, 75], [9, 70], [9, 56], [11, 44], [0, 41]])); if (!flat) onto(g, () => { poly(g, dk(robe, 0.34), Q([[-12, 76], [-3, 76], [-3, 40], [-12, 40]])); stroke(g, lt(robe, 0.4), Q([[6, 71], [7, 54]]), S(1.6)); if (r.quilt) { for (let y = 46; y < 74; y += 5) stroke(g, dk(r.quilt, 0.2), Q([[-11, y], [12, y]]), 1); for (let x = -8; x < 12; x += 5) stroke(g, dk(r.quilt, 0.2), Q([[x, 42], [x, 75]]), 1); } stroke(g, r.sash ?? GOLD, Q([[-11, 52], [12, 52]]), S(2.6)); }); });
  piece(g => { const h = r.raise ? [20, 88] : [17, 56]; stroke(g, flat ?? lt(robe, 0.12), Q([[0, 69], r.raise ? [12, 72] : [6, 57], h]), S(6), S(4)); oval(g, sk, ...Q([h])[0], S(2.2), S(2.2)); });
  if (r.shield) piece(g => { oval(g, r.shield, ...Q([[-4, 58]])[0], S(8), S(8.5)); oval(g, lt(r.shield, 0.35), ...Q([[-5, 59]])[0], S(4), S(4)); oval(g, GOLD, ...Q([[-4, 58]])[0], S(1.6), S(1.6)); });
  const q0 = Q, s0 = S, hk = r.big ?? 1; Q = pts => q0(pts.map(([a, b]) => [3 + (a - 3) * hk, 76 + (b - 76) * hk])); S = v => s0(v * hk);
  piece(g => {
    rect(g, sk, ...Q([[0, 78]])[0], S(4), S(5)); oval(g, sk, ...Q([[3, 82]])[0], S(5), S(5.6)); if (!flat) { onto(g, () => poly(g, dk(sk, 0.3), Q([[-4, 90], [1, 90], [0, 74], [-4, 74]]))); rect(g, '#140a0c', ...Q([[6, 83]])[0], S(1.2), S(1.4)); }
    if (r.helm) { blob(g, flat ?? r.helm, Q([[-3, 82], [-3, 89], [3, 93], [9, 88], [9, 85], [3, 86]])); if (!flat) stroke(g, lt(r.helm, 0.5), Q([[3, 91], [7, 88]]), 1); }
    else blob(g, flat ?? r.wrap ?? '#f0e8d8', Q([[-4, 82], [-5, 88], [0, 93], [7, 92], [10, 87], [9, 84], [3, 86]]));
    if (r.veil) blob(g, r.veil, Q([[-4, 86], [-1, 82], [8, 81], [7, 75], [1, 73], [-4, 76]]));
    if (r.crown) { poly(g, r.crown, Q([[-5, 88], [-6, 97], [-2, 93], [1, 99], [4, 93], [8, 98], [10, 88], [3, 90]])); stroke(g, '#c03038', Q([[-1, 90.5], [0, 90.5]]), S(1.2)); stroke(g, '#2c8c6c', Q([[5, 90.5], [6, 90.5]]), S(1.2)); }
    if (hk > 1.5 && !flat) {          // a king's face has to read: eye, brow, nose, mouth and a trimmed beard
      blob(g, '#24141a', Q([[0, 81], [2, 79], [6, 78.5], [8.6, 79.6], [7.4, 76], [3, 75.6], [0.4, 78]]));
      oval(g, sk, ...Q([[8.2, 81.6]])[0], S(1.3), S(1.2)); stroke(g, '#c88468', Q([[5.4, 79.4], [7.6, 79.6]]), 1);
      rect(g, '#f4e8e0', ...Q([[4.2, 83.8]])[0], S(2.4), S(1.3)); rect(g, '#140a0c', ...Q([[5.6, 83.8]])[0], S(1.1), S(1.3)); stroke(g, '#140a0c', Q([[3.8, 85], [7.4, 85.2]]), S(0.8));
    }
    if (r.plume) stroke(g, flat ?? r.plume, curve(Q([[2, 92], [0, 99], [-6, 100 + fl]])), S(3), 1);
  });
};

// ---------------------------------------------------------------- people on their feet, 96 x 120

const X0 = 48;
const lips = (c, dir, col, up = 0) => stroke(c, col, P(dir, [[9, 36], [11, 36 + up], [14, 36 - up]]), 1);
// A wide boubou: shoulders, a long fall of cloth, an embroidered breast.
export function boubou(c, dir, ph, { base, trim = '#c8a040', hem, y1 = 107, w1 = 21, stitch = true, folds = 5, dark = dk(base, 0.3), light = lt(base, 0.4) }) {
  part(c, p => {
    cloth(p, { y0: 44, y1, w0: 13, w1, waist: 0, wind: dir * 2, phase: ph, base, dark, light, hem, folds });
    if (stitch) onto(p, () => { stroke(p, trim, curve(P(dir, [[-2, 43], [5, 53], [12, 45]])), 2); stroke(p, trim, P(dir, [[5, 53], [6, 68]]), 1); for (const [a, b] of [[2, 58], [9, 58], [2, 64], [9, 64]]) rect(p, trim, at(dir, a) - 1, b, 2, 2); stroke(p, trim, curve(P(dir, [[0, 69], [6, 73], [12, 69]])), 1); });
  });
}
// A soft cotton cap.
export const kufi = (c, dir, col, band) => part(c, p => {
  poly(p, col, curve(P(dir, [[-10, 22], [-9, 12], [-3, 7], [6, 8], [12, 14], [13, 21], [2, 19]]), true)); onto(p, () => { poly(p, dk(col, 0.3), P(dir, [[-14, 4], [-5, 6], [-6, 26], [-14, 26]])); stroke(p, band, curve(P(dir, [[-11, 20], [1, 17], [14, 20]])), 3); for (let i = -8; i < 12; i += 4) rect(p, lt(band, 0.5), at(dir, i), 18, 1, 1); });
});
export const cropped = (c, dir, col = '#1c1216') => part(c, p => { blob(p, col, P(dir, [[-10, 30], [-12, 20], [-5, 11], [5, 10], [12, 15], [12, 20], [4, 18], [-2, 21], [-4, 29], [-7, 33]])); onto(p, () => { for (let i = 0; i < 14; i++) rect(p, lt(col, 0.18), at(dir, -10 + (i * 7) % 20), 12 + (i * 5) % 12, 1, 1); }); });
export function wound(c, dir, col, { tail = false, veil = false } = {}) {          // a turban, and the veil of the desert people
  part(c, p => {
    if (tail) poly(p, dk(col, 0.1), P(dir, [[-11, 20], [-16, 24], [-18, 44], [-13, 46], [-8, 26]]));
    blob(p, col, P(dir, [[-14, 22], [-15, 13], [-7, 6], [5, 4], [14, 9], [16, 18], [8, 20], [-2, 20]]));
    onto(p, () => { poly(p, dk(col, 0.28), P(dir, [[-18, 2], [-9, 7], [-8, 25], [-18, 26]])); for (const [a, d] of [[6, 15], [2, 11], [10, 19]]) stroke(p, dk(col, 0.35), curve(P(dir, [[-14, a + 9], [2, d], [15, a + 7]])), 1); stroke(p, lt(col, 0.5), curve(P(dir, [[-4, 8], [4, 6], [11, 9]])), 1); });
  });
  if (veil) part(c, p => { blob(p, col, P(dir, [[-12, 22], [-4, 26], [3, 31], [10, 31], [17, 32], [14, 40], [9, 47], [-2, 48], [-12, 44], [-13, 32]])); onto(p, () => { poly(p, dk(col, 0.3), P(dir, [[-16, 20], [-6, 24], [-4, 50], [-16, 50]])); for (const y of [36, 41]) stroke(p, dk(col, 0.35), curve(P(dir, [[-10, y - 5], [3, y], [15, y - 2]])), 1); }); });
}
const sandals = (c, dir, skin) => { for (const [h, k, f, col] of [[-5, -6, -8, dk(skin, 0.15)], [5, 7, 9, skin]]) leg(c, dir, dir * h, dir * k, dir * f, col, lt(col, 0.25), '#8c5834', '#c88c50'); };
const book = (p, x, y, dir, col) => { poly(p, '#f4e8cc', [[x - 1, y - 12], [x + dir * 12, y - 10], [x + dir * 12, y + 3], [x - 1, y + 2]]); poly(p, col, [[x - 2, y - 13], [x + dir * 10, y - 12], [x + dir * 10, y + 3], [x - 2, y + 3]]); };

const WHO = {
  // carries a staff of gold before the mansa: striped country cloth, trousers to the knee
  herald(c, dir, ph, v) {
    const skin = '#6c4230', sh = '#4c2c24', coat = '#e8d8b4';
    const far = reach(c, dir, 'far', [27, 62], { col: dk(coat, 0.2), hi: '#fff4dc', cuff: '#2c5c8c', wide: 7 });
    sandals(c, dir, skin);
    part(c, p => cloth(p, { y0: 68, y1: 93, w0: 11, w1: 15, wind: dir, phase: ph, base: '#b8863c', dark: '#7c5428', light: '#e0b468', folds: 3 }));
    part(c, p => { cloth(p, { y0: 44, y1: 86, w0: 13, w1: 17, waist: 2, wind: dir * 2, phase: ph, base: coat, dark: '#b89c84', light: '#fff8e0', hem: '#2c5c8c', folds: 3 }); onto(p, () => { for (let u = -12; u < 14; u += 6) stroke(p, '#2c5c8c', P(dir, [[u * 0.8, 44], [u, 66], [u * 1.2, 90]]), 2); for (let u = -9; u < 14; u += 6) stroke(p, '#c8502c', P(dir, [[u * 0.8, 44], [u, 66], [u * 1.2, 90]]), 1); }); });
    part(c, p => { rect(p, '#8c3424', 36, 64, 24, 4); rect(p, GOLD, 36, 65, 24, 1); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2c1810', brow: '#180e10', lip: '#8c4440' }); lips(c, dir, '#8c4440');
    cropped(c, dir); kufi(c, dir, '#c8502c', GOLD);
    const hx = far.hand[0]; part(c, p => { stroke(p, GOLD, [[hx, 8], [hx, 112]], 4); onto(p, () => { rect(p, GOLDHI, hx - 2, 8, 1, 104); rect(p, GOLDLO, hx + 1, 8, 1, 104); for (let y = 24; y < 112; y += 14) rect(p, GOLDLO, hx - 3, y, 6, 1); }); oval(p, GOLD, hx, 7, 5, 5); rect(p, GOLDHI, hx - 3, 4, 2, 3); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: coat, hi: '#fff8e0', cuff: '#2c5c8c', wide: 8 }); hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  // a Cairo money changer, pale and worried, a purse in his hand
  changer(c, dir, ph) {
    const skin = '#c89468', sh = '#946446', robe = '#3c7468';
    const far = reach(c, dir, 'far', [24, 60], { col: dk(robe, 0.2), hi: '#74b0a0', cuff: GOLD, wide: 9 });
    sandals(c, dir, '#b88458'); boubou(c, dir, ph, { base: robe, trim: '#e8d8a0', hem: '#e8d8a0', w1: 19, stitch: false });
    part(c, p => { rect(p, '#c8a040', 35, 63, 26, 6); rect(p, '#fff0b0', 35, 63, 26, 1); rect(p, '#a82c38', 35, 66, 26, 1); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#3c2c2c', lip: '#9c4840' });
    part(c, p => { blob(p, '#6c5c58', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 37], [14, 44], [9, 50], [2, 47], [-5, 39]])); onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#a89890', P(dir, [[a, 40], [a + 2, 46]]), 1); }); }); stroke(c, '#6c5c58', P(dir, [[7, 35], [11, 34], [15, 35]]), 1);
    wound(c, dir, '#f0e8dc');
    const [x, y] = far.hand; part(c, p => { blob(p, '#a86c3c', [[x - 5, y - 2], [x - 2, y - 8], [x + 3, y - 8], [x + 6, y - 1], [x + 4, y + 5], [x - 4, y + 5]]); onto(p, () => rect(p, GOLD, x - 4, y - 6, 10, 1)); }); hand(c, x, y + 4, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: robe, hi: '#74b0a0', cuff: GOLD, wide: 10 }); hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  // a young scholar in white with an open book
  student(c, dir, ph) {
    const skin = '#7c4c34', sh = '#583428', robe = '#f0ecdc';
    const far = reach(c, dir, 'far', [26, 58], { col: '#c8c0c8', hi: '#ffffff', wide: 10 });
    sandals(c, dir, skin); boubou(c, dir, ph, { base: robe, trim: '#5c8cb4', dark: '#bcb4c8', light: '#ffffff' });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2c1810', brow: '#1c1012', lip: '#9c5048' }); lips(c, dir, '#8c4440', 1); cropped(c, dir); kufi(c, dir, '#f4f0e4', '#5c8cb4');
    const [x, y] = far.hand;
    hand(c, x, y, dir, 'open', farSkin(skin));
    part(c, p => { poly(p, '#8c3428', P(dir, [[12, 57], [23, 53], [33, 46], [32, 44], [22, 50], [11, 54]])); poly(p, '#fff4dc', P(dir, [[12, 55], [22, 51], [32, 44], [29, 34], [20, 42], [10, 45]])); onto(p, () => { stroke(p, '#c8ac84', P(dir, [[22, 51], [20, 42]]), 1); for (let j = 0; j < 3; j++) { stroke(p, '#6c5048', P(dir, [[12, 47 + j * 2.4], [18, 45 + j * 2.4]]), 1); stroke(p, '#6c5048', P(dir, [[22, 43 + j * 2.4], [28, 38 + j * 2.4]]), 1); } rect(p, '#b83c34', at(dir, 14), 46, 2, 1); }); });
    const near = reach(c, dir, 'near', [-1, 82], { col: robe, hi: '#ffffff', wide: 12 }); hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  // an old teacher in indigo, a bound book against his chest
  teacher(c, dir, ph) {
    const skin = '#583626', sh = '#3c241c', robe = '#34508c';
    const far = reach(c, dir, 'far', [14, 62], { col: dk(robe, 0.2), hi: '#7c98cc', wide: 9 });
    sandals(c, dir, skin); boubou(c, dir, ph, { base: robe, trim: '#e8d8b0', hem: '#e8d8b0' });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2c1810', brow: '#c8c4c8', lip: '#84443c' }); for (const y of [25, 28]) rect(c, sh, at(dir, 3), y, 2, 1);
    part(c, p => { blob(p, '#e0dce0', P(dir, [[-5, 28], [-2, 34], [3, 37], [8, 38], [14, 37], [13, 46], [8, 52], [2, 47], [-4, 40]])); onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#a8a4b0', P(dir, [[a, 40], [a + 2, 48]]), 1); }); }); stroke(c, '#e0dce0', P(dir, [[7, 35], [11, 33], [15, 35]]), 1);
    wound(c, dir, '#f0ecdc', { tail: true });
    part(c, p => { const x = at(dir, 12); rect(p, '#8c3c28', x - 8, 52, 16, 20); onto(p, () => { rect(p, '#c86c40', x - 8, 52, 16, 1); rect(p, '#f4e8cc', x + (dir > 0 ? 6 : -8), 53, 2, 18); stroke(p, GOLD, [[x - 5, 55], [x + 4, 55], [x + 4, 68], [x - 5, 68], [x - 5, 55]], 1); oval(p, GOLD, x - 1, 61.5, 2.4, 3); }); });
    const near = reach(c, dir, 'near', [15, 66], { col: robe, hi: '#7c98cc', cuff: '#e8d8b0', wide: 11 }); hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
  },
  // a market woman, indigo wrapper and high headtie, a bowl of millet at her hip
  vendor(c, dir, ph) {
    const skin = '#744630', sh = '#50302a', top = '#d8742c', wrap = '#2c4474';
    const far = reach(c, dir, 'far', [22, 63], { col: farSkin(skin), hi: lt(skin, 0.25), cuff: GOLD });
    leg(c, dir, dir * 3, dir * 4, dir * 6, skin, lt(skin, 0.2), '#8c5834', '#c88c50');
    part(c, p => { cloth(p, { y0: 58, y1: 107, w0: 12, w1: 17, waist: 1, wind: dir * 2, phase: ph, base: wrap, dark: '#1c2c54', light: '#5c7cb0', hem: '#e8dcc0', folds: 4 }); onto(p, () => { for (let j = 0; j < 4; j++) for (let i = -2; i < 3; i++) { const x = 48 + i * 7 + (j % 2) * 3, y = 68 + j * 9; rect(p, '#c8dcf0', x, y, 2, 2); rect(p, '#c8dcf0', x - 2, y + 2, 1, 1); rect(p, '#c8dcf0', x + 3, y + 2, 1, 1); } }); });
    part(c, p => { cloth(p, { y0: 44, y1: 68, w0: 13, w1: 13, waist: 2, wind: 0, phase: ph, base: top, dark: '#9c4824', light: '#f4a45c', hem: '#e8dcc0', folds: 3 }); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2c1810', brow: '#180e10', lip: '#a8483c', lash: true }); lips(c, dir, '#a8483c', 1);
    for (const y of [43, 46]) stroke(c, y === 43 ? GOLD : '#c83c34', curve(P(dir, [[-6, y - 1], [2, y + 2], [8, y - 1]])), 1); oval(c, GOLD, at(dir, -3), 34, 2.4, 2.8);
    part(c, p => { blob(p, '#c83c34', P(dir, [[-11, 27], [-14, 16], [-11, 5], [-2, 0], [8, 3], [13, 12], [13, 20], [3, 17], [-4, 22]])); onto(p, () => { poly(p, '#842434', P(dir, [[-18, 0], [-8, 2], [-8, 30], [-18, 30]])); for (const k of [0, 5, 10]) stroke(p, '#f0a03c', curve(P(dir, [[-13, 20 - k], [0, 13 - k], [13, 16 - k]])), 1); }); });
    const [x, y] = far.hand; part(c, p => { blob(p, '#b87838', [[x - 12, y - 8], [x + 10, y - 8], [x + 7, y + 1], [x, y + 4], [x - 9, y + 1]]); onto(p, () => { rect(p, '#e8b068', x - 10, y - 6, 4, 4); for (let i = 0; i < 5; i++) rect(p, '#7c4824', x - 9 + i * 4, y - 3, 2, 2); }); blob(p, '#f0d888', [[x - 11, y - 8], [x - 1, y - 13], [x + 9, y - 8]]); });
    hand(c, x, y + 3, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [12, 65], { col: skin, hi: lt(skin, 0.25), cuff: GOLD }); hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
  },
  // a salt trader of the desert, veiled in indigo
  trader(c, dir, ph) {
    const skin = '#a87450', sh = '#7c5038', robe = '#2c4c80';
    const far = reach(c, dir, 'far', [12, 81], { col: dk(robe, 0.25), hi: '#6c90c8', wide: 10 });
    sandals(c, dir, skin); boubou(c, dir, ph, { base: robe, trim: '#e8ecf4', dark: '#182c54', light: '#5c84c0' });
    hand(c, far.hand[0], far.hand[1], dir, 'hang', farSkin(skin));
    part(c, p => { stroke(p, '#8c4c2c', P(dir, [[-9, 45], [6, 66]]), 2); rect(p, '#a83c2c', at(dir, 7) - 4, 64, 9, 10); onto(p, () => { rect(p, GOLD, at(dir, 7) - 4, 66, 9, 1); rect(p, '#2c6c5c', at(dir, 7) - 4, 70, 9, 1); }); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3c2818', brow: '#241418', lip: '#9c5048' }); wound(c, dir, '#24407c', { veil: true });
    const near = reach(c, dir, 'near', [-1, 82], { col: robe, hi: '#6c90c8', wide: 12 }); hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  // a hunter of Manden: mud dyed shirt sewn with charms, spear
  hunter(c, dir, ph, v, old) {
    const skin = old ? '#7c4c34' : '#54341f', sh = old ? '#583428' : '#3a2418', coat = old ? '#4c5430' : '#8c5c34';
    const far = reach(c, dir, 'far', [27, 62], { col: dk(coat, 0.2), hi: '#b88850', wide: 7 });
    sandals(c, dir, skin); part(c, p => cloth(p, { y0: 66, y1: 94, w0: 11, w1: 15, wind: dir, phase: ph, base: '#6c4428', dark: '#482c20', light: '#946440', folds: 3 }));
    part(c, p => { cloth(p, { y0: 44, y1: 88, w0: 13, w1: 17, waist: 2, wind: dir * 2, phase: ph, base: coat, dark: old ? '#30381c' : '#5c3824', light: old ? '#8c9454' : '#bc8850', hem: '#3c2418', folds: 3 }); onto(p, () => { for (let j = 0; j < 3; j++) for (let i = -2; i < 3; i++) { const x = 48 + i * 6 + (j % 2) * 3, y = 52 + j * 11; rect(p, i % 2 ? '#e8dcb8' : '#c84c34', x - 1, y, 4, 4); rect(p, '#3c2418', x, y + 4, 1, 3); } }); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2c1810', brow: old ? '#c0b8bc' : '#140a0c', lip: '#84443c' }); lips(c, dir, '#84443c', 1); old ? part(c, p => blob(p, '#d0ccd0', P(dir, [[-5, 29], [0, 36], [7, 38], [14, 37], [12, 44], [5, 46], [-3, 39]]))) : part(c, p => blob(p, '#1c1216', P(dir, [[4, 38], [13, 38], [11, 44], [6, 43]])));
    if (old) { cropped(c, dir, '#8c8890'); part(c, p => { stroke(p, '#b83c28', curve(P(dir, [[-12, 21], [1, 16], [13, 18]])), 4); for (const [x, q] of [[-8, 0], [-5, -3]]) { poly(p, '#f4ecd8', P(dir, [[x, 18], [x - 3, 6 + q], [x - 1, -0 + q], [x + 3, 8 + q], [x + 3, 17]])); onto(p, () => stroke(p, '#4c2818', P(dir, [[x, 4 + q], [x + 1, q]]), 3)); } }); }
    else part(c, p => { blob(p, '#a87040', P(dir, [[-12, 24], [-11, 12], [-2, 6], [4, -0], [8, 8], [14, 18], [12, 21], [0, 19]])); onto(p, () => { poly(p, '#6c4428', P(dir, [[-16, 2], [-5, 4], [-6, 28], [-16, 28]])); stroke(p, '#e8dcb8', curve(P(dir, [[-12, 21], [1, 17], [14, 20]])), 2); rect(p, '#c84c34', at(dir, 4), 12, 3, 4); }); });
    const hx = far.hand[0]; part(c, p => { stroke(p, '#8c6038', [[hx, 12], [hx, 112]], 3); onto(p, () => rect(p, '#c89058', hx - 1, 12, 1, 100)); poly(p, '#d8dce8', [[hx - 4, 14], [hx, 0], [hx + 4, 14]]); }); hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: coat, hi: '#bc8850', wide: 8 }); hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  elder(c, dir, ph, v) { WHO.hunter(c, dir, ph, v, true); }
};
const CROWN = {};
export const person7 = (A, who, dir, fr, v = 0, light = '#ffe0a0', from) => A.bake(`c7_${who}${dir}${v}_${light.slice(1)}_${fr}`, HERO_W, HERO_H + LIFT, c => paintPerson(c, WHO, CROWN, who, dir, fr, v, light, from));
void tall; void torso; void book; void X0;

// ---------------------------------------------------------------- the griot, seated on a carved stool, his kora before him

// 130 x 130, his foot line at y 124. Faces right. pluck 0..3 moves the strings, sway his head.
export const griot = (A, fr, o = {}) => A.bake(`c7_griot${o.name ?? ''}_${fr}`, 130, 130, c => {
  if (o.flip) { c.translate(130, 0); c.scale(-1, 1); }
  const S = (p, line = '#1c1026') => layer(c, p, line, 130, 130), skin = '#6c4230', sh = '#4a2c22', robe = o.robe ?? '#e8dcc0', rd = dk(robe, 0.3), nod = [0, 0, 1, 1][fr % 4], pl = fr % 2;
  S(g => { rect(g, '#7c4828', 22, 94, 34, 6); poly(g, '#7c4828', [[26, 100], [34, 100], [30, 123], [22, 123]]); poly(g, '#7c4828', [[44, 100], [52, 100], [56, 123], [48, 123]]); onto(g, () => { rect(g, '#b87c4c', 22, 94, 34, 1); for (let x = 25; x < 55; x += 5) rect(g, '#4c2818', x, 96, 2, 2); }); });
  S(g => { blob(g, rd, [[40, 84], [66, 80], [80, 88], [82, 118], [70, 118], [66, 100], [44, 98]]); });                       // far leg under the robe
  S(g => blob(g, '#4c2c22', [[68, 117], [80, 115], [90, 120], [89, 124], [68, 124]]));
  S(g => { poly(g, robe, curve([[30, 46], [44, 41], [58, 47], [60, 66], [58, 84], [74, 84], [82, 92], [76, 119], [56, 119], [52, 102], [26, 102], [20, 92], [22, 66]], true)); onto(g, () => {
    poly(g, rd, [[16, 40], [32, 44], [28, 70], [32, 106], [16, 106]]); for (const p of [[[36, 60], [34, 80], [40, 100]], [[60, 90], [66, 104], [62, 120]], [[50, 88], [58, 94], [58, 118]]]) stroke(g, rd, curve(p), 3, 1);
    stroke(g, lt(robe, 0.7), curve([[54, 48], [56, 62], [54, 78]]), 2, 1); stroke(g, lt(robe, 0.7), curve([[60, 87], [72, 87], [78, 94]]), 2, 1); for (let i = 0; i < 4; i++) stroke(g, '#2c5c8c', curve([[18, 60 + i * 12], [40, 64 + i * 12], [62, 60 + i * 12]]), 1); stroke(g, '#b8502c', [[54, 114], [80, 114]], 3); stroke(g, GOLD, curve([[34, 44], [46, 54], [56, 46]]), 2); }); });
  S(g => blob(g, '#6c4230', [[54, 118], [68, 116], [80, 121], [79, 125], [54, 125]]));
  // far arm to the far handle of the kora
  S(g => { stroke(g, rd, [[56, 52], [66, 66], [74, 66]], 10, 8); }); S(g => { oval(g, sh, 78, 65, 4, 3.4); });
  // the kora: half a great calabash, hide stretched over it, a long neck with a double row of strings
  S(g => { stroke(g, '#8c5430', [[84, 100], [102, 14]], 4); onto(g, () => stroke(g, '#c88c58', [[83, 100], [101, 14]], 1)); for (let i = 0; i < 7; i++) { const k = i / 7; rect(g, '#2c1a18', 96 - k * 6 + 2, 28 + k * 26, 7, 2); } });
  S(g => { oval(g, '#b87434', 84, 90, 19, 19); onto(g, () => { oval(g, '#8c4c24', 91, 95, 17, 17); oval(g, '#f0dcb4', 80, 88, 14, 17); oval(g, '#d8b888', 84, 92, 10, 12); oval(g, '#fff0d0', 77, 84, 7, 9); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; rect(g, '#5c2c1c', 80 + Math.cos(a) * 15, 88 + Math.sin(a) * 17.5, 2, 2); } oval(g, '#3c2018', 88, 78, 3, 3); }); });
  S(g => { rect(g, '#5c3420', 72, 86, 12, 4); });
  for (let i = 0; i < 7; i++) stroke(c, i % 2 ? '#fff8e0' : '#d8c8a8', [[74 + i * 1.4, 86], [(93 + (i / 6) * 8) + (pl && i % 3 === fr % 3 ? 1 : 0), 52 - i * 5.6]], 1);
  // near arm: the thumb and finger on the strings
  S(g => { stroke(g, robe, curve([[34, 52], [42, 72], [58, 76]]), 12, 10); oval(g, robe, 34, 52, 7, 7); onto(g, () => { stroke(g, rd, curve([[32, 60], [42, 78], [60, 81]]), 3); stroke(g, lt(robe, 0.7), curve([[36, 48], [44, 66], [58, 71]]), 1); stroke(g, '#2c5c8c', [[55, 70], [55, 82]], 2); }); });
  S(g => { blob(g, skin, [[58, 73], [66, 71 + pl], [71, 74 + pl], [70, 79], [62, 81], [57, 79]]); onto(g, () => { rect(g, lt(skin, 0.3), 61, 73, 5, 1); rect(g, sh, 64, 78, 5, 1); }); });
  // head bowed a little over the tune
  c.save(); c.translate(0, nod);
  S(g => { poly(g, sh, [[38, 34], [52, 34], [52, 48], [40, 48]]); });
  S(g => { blob(g, skin, [[36, 18], [44, 13], [55, 15], [59, 22], [60, 27], [64, 32], [60, 35], [60, 41], [52, 45], [43, 42], [36, 32]]); onto(g, () => { poly(g, sh, [[30, 12], [40, 14], [39, 30], [46, 46], [30, 46]]); rect(g, lt(skin, 0.3), 54, 18, 4, 2); stroke(g, '#1c0e10', curve([[51, 27], [54, 28], [58, 27]]), 1); stroke(g, '#c0bcc0', curve([[50, 23], [54, 21], [59, 23]]), 2); rect(g, '#a05040', 56, 37, 5, 1); rect(g, '#fff4e8', 57, 37, 3, 1); }); });
  S(g => { blob(g, '#dcd8dc', [[40, 32], [46, 38], [54, 39], [60, 39], [58, 47], [52, 51], [44, 45]]); onto(g, () => { stroke(g, '#a8a0ac', [[48, 40], [51, 48]], 1); stroke(g, '#a8a0ac', [[54, 40], [55, 47]], 1); }); rect(g, '#dcd8dc', 55, 35, 6, 1); });
  S(g => { poly(g, '#b8402c', curve([[35, 24], [35, 12], [42, 6], [53, 7], [60, 14], [60, 19], [48, 17]], true)); onto(g, () => { poly(g, '#7c2430', [[30, 4], [40, 6], [40, 28], [30, 28]]); stroke(g, GOLD, curve([[34, 22], [48, 15], [61, 18]]), 3); for (let i = 0; i < 5; i++) rect(g, '#fff0b0', 38 + i * 5, 18 - (i > 1 ? 1 : 0), 1, 1); }); });
  c.restore();
  if (o.light) onto(c, () => { c.globalAlpha = 0.22; poly(c, o.light, [[130, 0], [130, 130], [40, 130], [70, 70], [60, 0]]); c.globalAlpha = 1; });
});

// ---------------------------------------------------------------- close-ups

const DEEP = { skin: '#744630', shade: '#4c2c26', light: '#b8805a', dark: '#2c1620', tip: '#e0b090' };
const UMBER = { skin: '#8c5838', shade: '#603828', light: '#c89064', dark: '#341a20', tip: '#e8c0a0' };
// The wider nose and fuller mouth of a West African face, painted over the plain one.
function broad(c, t, wing = 1) {
  onto(c, () => { oval(c, t.skin, 99 - wing, 85, 4, 3); oval(c, t.skin, 112, 85, 3, 2.6); stroke(c, t.light, curve([[103, 82], [107, 81], [110, 83]]), 2); stroke(c, t.dark, curve([[96 - wing, 84], [95 - wing, 87], [99, 89], [106, 89], [113, 88], [115, 85]]), 1); rect(c, t.dark, 100, 87, 4, 2); rect(c, t.dark, 108, 87, 3, 1); });
}

// Mansa Musa in Cairo: a gold crown over a white turban, a white robe worked with gold, a plain calm face.
export function paintMusa(c, blink, sway) {
  const robe = '#f0e6d0', S = (p, l) => sheet(c, p, l), t = DEEP;
  S(g => {
    poly(g, robe, curve([[0, 228], [8, 160], [36, 130], [74, 115], [112, 115], [148, 128], [172, 158], [180, 228]], true));
    onto(g, () => {
      for (let y = 142, j = 0; y < 228; y += 18, j++) for (let x = 6 + (j % 2) * 12; x < 184; x += 24) { stroke(g, '#d8b46c', [[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y], [x, y - 5]], 1); rect(g, '#c89838', x - 1, y - 1, 2, 2); }
      smear(g, 0.42, () => { poly(g, '#54386c', [[0, 124], [32, 124], [22, 170], [28, 228], [0, 228]]); poly(g, '#54386c', curve([[62, 140], [78, 152], [74, 190], [82, 228], [58, 228], [62, 180]], true)); });
      for (const [a, b] of [[138, 150], [160, 168]]) stroke(g, '#c0b0b8', curve([[a, 136], [b, 170], [b + 2, 228]]), 3, 1);
      // the great embroidered breast of the robe
      const yoke = curve([[70, 118], [78, 158], [100, 182], [126, 172], [138, 142], [128, 118]]); stroke(g, GOLDLO, yoke, 13); stroke(g, GOLD, yoke, 10); stroke(g, '#2c6c5c', yoke, 4); yoke.forEach(([x, y], i) => { if (i % 5 === 2) { oval(g, GOLDHI, x, y, 1.6, 1.6); } });
      for (const [x, y] of [[104, 204], [84, 196], [126, 194]]) { oval(g, GOLDLO, x, y, 8, 8); oval(g, GOLD, x, y, 7, 7); oval(g, robe, x, y, 4.4, 4.4); oval(g, GOLD, x, y, 2, 2); }
    });
  });
  restArm(c, robe, { hi: '#ffffff', seam: '#8c7c8c', band: { y: 3, edge: GOLDLO, col: GOLD, motif: (x, y) => { rect(c, '#2c6c5c', x - 1, y - 2, 3, 5); rect(c, '#2c6c5c', x - 2, y - 1, 5, 3); rect(c, GOLDHI, x, y, 1, 1); } } });
  bigHead(c, S, { t, blink, jaw: 'full', look: [1, 0], iris: '#3c2414', brow: '#1c1014', browW: 3, blush: 0.05 }); broad(c, t);
  // a short groomed beard along the jaw
  S(g => { poly(g, '#20141a', curve([[66, 76], [71, 78], [75, 90], [82, 100], [92, 106], [100, 107], [108, 110], [116, 108], [122, 98], [125, 100], [122, 113], [111, 122], [98, 121], [84, 114], [72, 101]], true)); strands(g, Array.from({ length: 13 }, (_, i) => [[72 + i * 4, 88 + Math.min(18, i * 3)], [75 + i * 3.8, 99 + Math.min(12, i * 2)], [78 + i * 3.4, 111 + Math.min(6, i)]]), ['#4c3840', '#100a0c']); });
  mouthOf(c, { t, lip: '#8c4c40' }, 107, 99); stroke(c, '#20141a', curve([[93, 98], [99, 93], [107, 94], [115, 93], [120, 97]]), 2);
  S(g => { stroke(g, GOLDLO, curve([[70, 124], [84, 138], [100, 144], [116, 135], [122, 122]]), 9); stroke(g, GOLD, curve([[70, 122], [84, 136], [100, 142], [116, 133], [122, 120]]), 6); stroke(g, GOLDHI, curve([[72, 121], [86, 134], [100, 139]]), 1); for (const [x, y] of [[78, 131], [89, 139], [101, 142], [112, 137]]) rect(g, GOLDLO, x, y - 2, 1, 5); });
  S(g => { oval(g, GOLD, 60, 92, 4.4, 5.4); oval(g, t.dark, 60, 92, 2, 2.8); rect(g, GOLDHI, 57, 89, 2, 2); });
  // the long end of the turban over his shoulder
  S(g => { poly(g, '#e4dccc', curve([[58, 46], [51, 70], [46 - sway, 102], [42 - sway, 132], [57 - sway, 138], [61, 104], [66, 62]], true)); onto(g, () => { stroke(g, '#b0a0b4', curve([[60, 56], [54, 92], [51 - sway, 134]]), 3); stroke(g, GOLD, [[38 - sway, 125], [60 - sway, 131]], 3); }); });
  S(g => { blob(g, '#f4eee0', [[55, 56], [53, 38], [64, 24], [84, 17], [106, 18], [124, 27], [131, 42], [129, 56], [112, 50], [92, 47], [72, 50]]); onto(g, () => { poly(g, '#b8acc0', [[46, 14], [69, 16], [63, 36], [71, 62], [44, 62]]); for (const p of [[[54, 48], [76, 38], [102, 35], [131, 44]], [[56, 40], [80, 29], [104, 27], [128, 34]]]) { stroke(g, '#a89cb0', curve(p), 2); stroke(g, '#ffffff', curve(p.map(([x, y]) => [x, y - 3])), 1); } }); });
  S(g => {                       // the crown: a broad band with five rising points
    const top = [[58, 28], [57, 7], [67, 17], [74, -0], [84, 13], [95, -2], [105, 13], [116, 1], [121, 18], [130, 10], [128, 32]], low = curve([[128, 32], [112, 25], [94, 22], [76, 24], [58, 30]]);
    poly(g, GOLD, [...top, ...low]);
    onto(g, () => { poly(g, GOLDLO, [[50, -4], [70, -4], [68, 34], [50, 34]]); stroke(g, GOLDHI, [[95, 0], [89, 14]], 1); stroke(g, GOLDHI, [[116, 3], [110, 15]], 1); stroke(g, GOLDLO, curve([[58, 25], [76, 19], [94, 17], [112, 20], [128, 27]]), 1); for (const [x, y, k] of [[69, 24, 0], [82, 19, 1], [95, 17.5, 0], [108, 19, 1], [120, 23, 0]]) { oval(g, GOLDLO, x, y, 3.6, 3.6); oval(g, k ? '#2c8c6c' : '#c03038', x, y, 2.5, 2.5); rect(g, '#ffffff', x - 1, y - 2, 1, 1); } });
    for (const [x, y] of [[58, 7], [74, 1], [95, -1], [116, 2], [129, 10]]) oval(g, GOLDHI, x, y + 1, 2, 2);
  });
}

// Sundiata, the hunter king: broad, scarred by no sword, a mud dyed shirt sewn with charms and a leopard skin.
export function paintSundiata(c, blink, sway) {
  const robe = '#a8682c', S = (p, l) => sheet(c, p, l), t = UMBER;
  S(g => {
    poly(g, robe, curve([[-2, 228], [4, 158], [30, 128], [70, 113], [114, 113], [154, 126], [178, 158], [184, 228]], true));
    onto(g, () => {
      for (let y = 138, j = 0; y < 228; y += 17, j++) for (let x = 60 + (j % 2) * 11; x < 184; x += 22) { const k = (j * 3 + x) % 4; if (k < 2) { stroke(g, '#f0dca8', [[x - 4, y - 4], [x + 4, y + 4]], 1); stroke(g, '#f0dca8', [[x + 4, y - 4], [x - 4, y + 4]], 1); } else { stroke(g, '#4c2818', [[x - 5, y], [x - 2, y - 3], [x + 1, y], [x + 4, y - 3]], 2); } }
      smear(g, 0.45, () => { poly(g, '#3c1830', curve([[64, 138], [80, 150], [76, 190], [84, 228], [58, 228], [62, 180]], true)); poly(g, '#3c1830', [[150, 130], [184, 140], [184, 228], [168, 228]]); });
    });
  });
  for (const [x, y, col] of [[112, 166, '#b83c28'], [136, 160, '#e8dcb8'], [124, 194, '#e8dcb8'], [150, 188, '#b83c28'], [100, 196, '#3c5c84']]) { stroke(c, '#3c2018', [[x, y - 12], [x, y - 5]], 1); S(g => { rect(g, col, x - 5, y - 5, 10, 11); onto(g, () => { rect(g, lt(col, 0.4), x - 5, y - 5, 10, 1); stroke(g, dk(col, 0.4), [[x - 3, y - 2], [x + 3, y + 4]], 1); stroke(g, dk(col, 0.4), [[x + 3, y - 2], [x - 3, y + 4]], 1); }); }); }            // leather charms
  restArm(c, robe, { hi: '#e0a058' });
  S(g => {                       // a leopard skin over the near shoulder
    poly(g, '#e0a44c', curve([[14, 146], [26, 130], [46, 122], [66, 120], [80, 132], [76, 150], [82, 172], [70, 180], [64, 198], [52, 184], [38, 190], [30, 176], [14, 178], [10, 160]], true));
    onto(g, () => { poly(g, '#a86c30', [[6, 120], [26, 124], [20, 160], [30, 200], [6, 200]]); stroke(g, '#f8d088', curve([[34, 128], [52, 124], [68, 124]]), 3, 1); for (let i = 0; i < 26; i++) { const x = 14 + (i * 23) % 66, y = 128 + (i * 17) % 62; oval(g, '#4c2818', x, y, 3, 2.4); oval(g, '#b87434', x, y, 1.4, 1); } });
  });
  bigHead(c, S, { t, blink, jaw: 'strong', look: [2, -1], iris: '#3c2010', brow: '#160c10', browW: 5, stern: 0, lip: '#944c40', blush: 0.06 }); broad(c, t, 2);
  stroke(c, '#160c10', curve([[94, 97], [100, 93], [107, 94], [114, 93], [120, 97]]), 2); S(g => { blob(g, '#1a1014', [[100, 106], [108, 105], [115, 106], [114, 114], [108, 119], [102, 114]]); strands(g, [[[104, 108], [107, 116]], [[110, 108], [109, 116]]], ['#4c3438']); });
  for (const y of [78, 82, 86]) stroke(c, t.shade, [[79, y], [86, y - 1]], 1);                          // the marks of his clan on the cheek
  S(g => { for (let i = 0; i < 11; i++) { const a = i / 10, x = 72 + a * 50, y = 122 + Math.sin(a * Math.PI) * 19; oval(g, i % 3 === 1 ? '#c83c28' : '#f4ecd8', x, y, 3.4, 3.6); } poly(g, '#f4ecd8', [[94, 142], [102, 142], [99, 160]]); onto(g, () => stroke(g, '#c8b490', [[99, 144], [99, 158]], 1)); });             // beads and a lion's tooth
  S(g => { oval(g, GOLD, 60, 91, 3.4, 4.4); oval(g, t.dark, 60, 91, 1.4, 2); });
  S(g => {                       // the red hunter king's cap, horns of hide and a gold band
    poly(g, '#b83c28', curve([[58, 52], [57, 34], [66, 18], [84, 8], [102, 8], [118, 18], [126, 36], [126, 52], [108, 47], [84, 46]], true));
    onto(g, () => { poly(g, '#6c1c28', [[50, 4], [76, 6], [68, 28], [72, 58], [50, 58]]); stroke(g, '#f07850', curve([[90, 12], [106, 15], [117, 26]]), 3, 1); for (const [x, y] of [[78, 26], [94, 22], [110, 27], [86, 36], [102, 36]]) { oval(g, '#f4ecd8', x, y, 2.6, 2); rect(g, '#8c5c48', x - 1, y, 3, 1); } });
  });
  S(g => { const b = curve([[57, 52], [74, 45], [94, 42], [112, 44], [127, 51]]); stroke(g, GOLDLO, b, 9); stroke(g, GOLD, b, 6); stroke(g, GOLDHI, b.map(([x, y]) => [x, y - 2]), 1); b.forEach(([x, y], i) => { if (i % 6 === 3) oval(g, '#8c2430', x, y, 2, 2); }); });
  S(g => { for (const [a, col] of [[-7, '#f4ecd8'], [0, '#3c3038'], [7, '#f4ecd8']]) { stroke(g, col, curve([[93 + a * 0.4, 12], [93 + a, 2], [91 + a * 1.6 - sway, -6 + Math.abs(a) * 0.5]]), 5, 2); } oval(g, GOLD, 93, 11, 4, 4); oval(g, '#2c8c6c', 93, 11, 2, 2); });
}
void fullBeard; void BW; void BH;

// ---------------------------------------------------------------- figures seen from behind, about 112 tall

// (x, base) is between the feet, h the height to the top of the head. o: skin, robe, dark, hem, sash, short (bare legs), hair (fn), cape, arms.
export function behind(c, x, base, h, o) {
  const k = h / 112, Q = pts => pts.map(([a, b]) => [x + a * k, base - b * k]), S = v => Math.max(1, v * k), robe = o.robe, d = dk(robe, 0.34), l = lt(robe, 0.3), w = Math.sin(o.ph ?? 0) * 1.5, sk = o.skin;
  const piece = paint => layer(c, paint, '#1c1026');
  for (const s of [-1, 1]) piece(g => { const col = o.legs ?? sk; stroke(g, col, Q([[s * 6, 40], [s * 7, 18], [s * 7, 4]]), S(9), S(6)); onto(g, () => stroke(g, dk(col, 0.35), Q([[s * 6 - 3, 40], [s * 7 - 3, 4]]), S(3))); const [[bx, by]] = Q([[s * 7.5, 0]]); rect(g, o.boot ?? '#6c4028', bx - S(5), by - S(o.tallBoot ? 20 : 4), S(10), S(o.tallBoot ? 20 : 4)); });
  if (o.arms !== false) for (const s of [-1, 1]) { const up = o.hold === s; piece(g => { const pts = up ? [[s * 15, 78], [s * 21, 62], [s * 25, 60]] : [[s * 15, 78], [s * 19, 60], [s * 19, 44]]; stroke(g, o.sleeve ?? robe, Q(pts), S(10), S(7)); onto(g, () => stroke(g, dk(o.sleeve ?? robe, 0.35), Q(pts.map(([a, b]) => [a - 3, b])), S(3))); oval(g, sk, ...Q([[pts[2][0], pts[2][1] - 4]])[0], S(3.4), S(4.2)); }); }
  const hem = o.short ?? 8;
  piece(g => { poly(g, robe, Q([[-8, 92], [8, 92], [17, 84], [15, 60], [18 + w, hem + 2], [6 + w, hem], [-8 + w, hem], [-19 + w, hem + 2], [-15, 60], [-17, 84]])); onto(g, () => { poly(g, d, Q([[-22, 92], [-9, 90], [-8, 60], [-10 + w, hem - 2], [-24, hem - 2]])); for (const u of [-4, 4, 11]) stroke(g, u === 11 ? l : d, curve(Q([[u * 0.6, 60], [u, 36], [u * 1.2 + w, hem]])), S(2), 1); if (o.hem) stroke(g, o.hem, Q([[-22 + w, hem + 4], [22 + w, hem + 4]]), S(4)); if (o.sash) stroke(g, o.sash, Q([[-18, 60], [18, 60]]), S(5)); if (o.deco) o.deco(g, Q, S); }); });
  if (o.cape) piece(g => { poly(g, o.cape, Q([[-9, 93], [9, 93], [18, 84], [22 + w, 30], [8 + w, 26], [-10 + w, 27], [-22 + w, 31], [-18, 84]])); onto(g, () => { poly(g, dk(o.cape, 0.34), Q([[-24, 92], [-9, 90], [-12 + w, 24], [-26, 24]])); for (const u of [-3, 6]) stroke(g, dk(o.cape, 0.3), curve(Q([[u * 0.4, 88], [u, 60], [u * 1.6 + w, 26]])), S(2), 1); stroke(g, lt(o.cape, 0.35), curve(Q([[12, 86], [15, 60], [17 + w, 32]])), S(2), 1); if (o.capeHem) stroke(g, o.capeHem, Q([[-26 + w, 32], [24 + w, 32]]), S(4)); if (o.capeDeco) o.capeDeco(g, Q, S); }); });
  piece(g => { rect(g, sk, ...Q([[-4, 97]])[0], S(8), S(8)); });
  piece(g => { oval(g, sk, ...Q([[0, 103]])[0], S(10), S(11)); for (const s of [-1, 1]) oval(g, sk, ...Q([[s * 10, 101]])[0], S(2.4), S(3.6)); onto(g, () => poly(g, dk(sk, 0.3), Q([[-14, 116], [-4, 116], [-4, 90], [-14, 90]]))); });
  o.hair && o.hair(piece, Q, S);
}
export { WHO as FOLK7 };
