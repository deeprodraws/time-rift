// Chapter 20's animated shots: the examination hall at Canton, the sultan at his
// window, the battle below the pyramids, the rift at the palace gate, two old
// empires at evening, and the marble boat. Original art, painted in code. See
// src/core/anime.js for the brushes and kit.js for the shared pieces.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, plume, burst, fire, dust } from './smoke.js';
import { W, H, INK, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

const clamp01 = k => k < 0 ? 0 : k > 1 ? 1 : k;
const veil = (A, col) => A.add(A.scene.add.rectangle(0, 0, W, H, col, 1).setOrigin(0).setAlpha(0));
const flip = (pts, x) => pts.map(([a, b]) => [2 * x - a, b]);

// ---------------------------------------------------------------- shared pieces

// A tiled Chinese roof whose eaves lift at the ends.
function eaves(c, x, y, w, h, col, edge) {
  const lift = h * 0.45;
  poly(c, col, curve([[x - h * 0.7, y - lift * 0.5], [x + w * 0.12, y], [x + w * 0.5, y + 1], [x + w * 0.88, y], [x + w + h * 0.7, y - lift * 0.5], [x + w - h * 0.6, y - h], [x + w * 0.5, y - h], [x + h * 0.6, y - h]], true, 4));
  for (let i = x + 4; i < x + w - 2; i += Math.max(3, h * 0.35)) stroke(c, edge, [[i + (x + w / 2 - i) * 0.16, y - h + 2], [i, y - 1]], 1);
  stroke(c, edge, [[x + h * 0.6, y - h], [x + w - h * 0.6, y - h]], Math.max(1, h * 0.16));
}

// An Ottoman mosque: a cascade of domes and thin pointed minarets.
function mosque(c, x, base, s, wall, lead, light, towers = [-46, 46]) {
  const minaret = (mx, tall) => {
    rect(c, wall, x + mx * s - Math.max(2, 2.5 * s), base - tall * s, Math.max(4, 5 * s), tall * s);
    rect(c, light, x + mx * s - Math.max(2, 2.5 * s), base - tall * s, Math.max(1, 2 * s), tall * s);
    for (const k of [0.62, 0.84]) rect(c, lead, x + mx * s - 4 * s, base - tall * k * s, Math.max(3, 8 * s), Math.max(1, 2.5 * s));
    poly(c, lead, [[x + mx * s - 3 * s, base - tall * s], [x + mx * s, base - (tall + 18) * s], [x + mx * s + 3 * s, base - tall * s]]);
  };
  for (const [i, mx] of towers.entries()) minaret(mx, i % 2 ? 70 : 78);
  rect(c, wall, x - 34 * s, base - 22 * s, 68 * s, 22 * s);
  for (const dx of [-24, 24]) { oval(c, lead, x + dx * s, base - 22 * s, 13 * s, 10 * s); oval(c, light, x + (dx - 4) * s, base - 27 * s, 4 * s, 2.5 * s); }
  rect(c, wall, x - 19 * s, base - 34 * s, 38 * s, 13 * s);
  oval(c, lead, x, base - 34 * s, 21 * s, 17 * s); oval(c, light, x - 7 * s, base - 43 * s, 6 * s, 4 * s);
  rect(c, wall, x - 34 * s, base - 22 * s, 68 * s, 2);
  rect(c, light, x, base - 58 * s, 1, 7 * s);
  for (let i = -26; i <= 24; i += 10) rect(c, lead, x + i * s, base - 14 * s, Math.max(1, 3 * s), Math.max(2, 7 * s));
}

function cypress(c, x, base, h, col, hi) {
  blob(c, col, [[x, base - h], [x + h * 0.11, base - h * 0.6], [x + h * 0.14, base - h * 0.2], [x, base - 2], [x - h * 0.14, base - h * 0.2], [x - h * 0.11, base - h * 0.6]]);
  stroke(c, hi, curve([[x - 1, base - h + 6], [x - h * 0.07, base - h * 0.6], [x - h * 0.08, base - h * 0.2]]), 1, 2);
}

function bird(c, x, y, s, f, i, col) {
  const up = Math.sin(f / 1.6 + i * 2) * 4 * s;
  stroke(c, col, [[x - 7 * s, y - up], [x - 2 * s, y - s], [x, y]], 1, 2 * s);
  stroke(c, col, [[x, y], [x + 2 * s, y - s], [x + 7 * s, y - up]], 2 * s, 1);
}

// The long braid every man of Qing China wore.
function queue(c, pts) {
  stroke(c, '#1a1018', curve(pts), 9, 5);
  const p = curve(pts, false, 4);
  for (let i = 2; i < p.length - 1; i += 3) stroke(c, '#4a3450', [[p[i][0] - 3, p[i][1] - 2], [p[i][0] + 3, p[i][1] + 2]], 1);
  const [x, y] = p[p.length - 1];
  oval(c, '#8a2430', x, y, 4, 3); stroke(c, '#1a1018', [[x, y + 2], [x - 2, y + 13]], 4, 1);
}

// ---------------------------------------------------------------- shot 1: the examination hall

// A young candidate, chest up, 180 x 200. heart 0 = the list, 1 = resolve.
function candidate(A, [, blink, sway], heart) {
  return A.bake(`c20_hong_${blink}${sway}${heart}`, 180, 200, c => {
    poly(c, '#5d7a78', curve([[22, 214], [34, 150], [56, 122], [78, 112], [106, 112], [130, 122], [152, 150], [164, 214]], true));
    onto(c, () => {
      poly(c, '#425a62', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#769692', curve([[34, 168], [44, 142], [66, 124], [56, 170], [50, 214], [34, 214]], true));
      stroke(c, '#263a42', curve([[104, 116], [92, 134], [66, 146], [58, 214]]), 2);      // the side closing
      for (const [x, y] of [[96, 129], [76, 141], [61, 162], [59, 190]]) { stroke(c, '#1c2c34', [[x - 6, y], [x + 6, y - 3]], 2); oval(c, '#d8c488', x, y - 1, 2, 2); }
      stroke(c, '#425a62', curve([[128, 150], [120, 180], [126, 214]]), 3, 1);
    });
    const drop = heart ? 0 : 4;
    poly(c, '#c4875c', [[76, 92], [104, 92], [106, 116], [90, 122], [74, 116]]);
    poly(c, '#2c4048', curve([[72, 108], [90, 120], [108, 108], [110, 118], [90, 128], [70, 118]], true));
    oval(c, '#d89c6c', 58, 74 + drop, 6, 9); oval(c, '#d89c6c', 121, 74 + drop, 6, 9);
    const P = pts => pts.map(([a, b]) => [a, b + drop]);
    const face = P(curve([[61, 50], [72, 30], [108, 30], [119, 50], [119, 76], [108, 96], [94, 108], [86, 108], [72, 96], [61, 76]], true));
    poly(c, '#eab484', face);
    onto(c, () => {
      poly(c, '#cf9466', P([[105, 26], [126, 26], [126, 112], [94, 112], [110, 80]]));
      oval(c, '#b9a498', 90, 36 + drop, 27, 14);                      // the shaved forehead
      oval(c, '#eab484', 86, 44 + drop, 24, 9);
    });
    blob(c, '#1a1018', P([[60, 44], [67, 38], [65, 58], [66, 72], [60, 68]]));
    blob(c, '#1a1018', P([[120, 44], [113, 38], [115, 58], [114, 72], [120, 68]]));
    queue(c, [[118, 52 + drop], [132, 86], [134, 124], [124, 158], [126, 186]]);
    stroke(c, '#a86c48', P([[91, 66], [95, 81], [88, 84]]), 2);
    if (heart) stroke(c, '#7a3428', P([[81, 94], [90, 92], [99, 94]]), 2);
    else stroke(c, '#7a3428', P(curve([[81, 97], [86, 93], [94, 93], [99, 96]])), 2);
    eyes(c, 76, 104, 68 + drop, blink, heart ? { look: -1 } : { lid: '#eab484', look: -2 });
    if (heart) { stroke(c, '#1a1018', P([[66, 57], [75, 57], [86, 62]]), 3, 3); stroke(c, '#1a1018', P([[94, 62], [105, 57], [114, 57]]), 3, 3); }
    else { stroke(c, '#1a1018', P([[66, 62], [75, 59], [85, 56]]), 3, 2); stroke(c, '#1a1018', P([[95, 56], [105, 59], [114, 62]]), 2, 3); }
    // round cap with its red knot
    blob(c, '#22202e', P([[63, 34], [68, 18], [82, 9], [100, 10], [113, 19], [117, 34], [90, 28]]));
    stroke(c, '#46425c', P(curve([[72, 22], [86, 13], [102, 15]])), 3, 1);
    stroke(c, '#14121e', P(curve([[62, 35], [90, 27], [118, 35]])), 6);
    oval(c, '#c8323c', 91, 8 + drop, 5, 4); rect(c, '#ff8a70', 89, 5 + drop, 2, 2);
    // his hand, closed round the written essay
    const h = heart ? -10 : 0;
    poly(c, '#f2e6c4', [[30, 150 + h], [52, 142 + h], [72, 208 + h], [48, 216 + h]]);
    for (let i = 0; i < 5; i++) stroke(c, '#5a4a48', [[38 + i * 5, 152 + h + i * 8], [44 + i * 5, 168 + h + i * 8]], 1);
    blob(c, '#eab484', [[36, 178 + h], [52, 170 + h], [70, 172 + h], [74, 184 + h], [62, 192 + h], [42, 190 + h]]);
    for (let i = 0; i < 3; i++) stroke(c, '#b87850', [[56, 175 + h + i * 6], [72, 174 + h + i * 6]], 1);
    poly(c, '#5d7a78', [[20, 214], [30, 182 + h], [44, 176 + h], [50, 196 + h], [46, 214]]);
  }, { outline: true });
}

const VX = 236, VY = 108;
const HILL_W = curve([[-10, 112], [44, 82], [96, 96], [150, 76], [206, 104], [240, 108]]);
const HILL_E = curve([[232, 108], [290, 92], [340, 100], [396, 70], [446, 92], [490, 80], [490, 114], [232, 114]]);
// The height of the skyline at x.
const crest = x => {
  const pts = x < 236 ? HILL_W : HILL_E.slice(0, -2);
  const i = pts.findIndex(p => p[0] >= x);
  return i < 0 ? 100 : pts[i][1];
};

// Row behind row of tiny cells beside a walk that runs to (vx, vy), one
// candidate to each. With ruin, the tiles have fallen and grass has moved in.
function cellRows(c, vx, vy, depths, ruin) {
  const r = rnd(73);
  for (const z of depths) {
    const foot = Math.round(vy + 92 / z), tall = 62 / z, half = 138 / z, roof = 22 / z, cell = Math.max(5, 34 / z);
    const haze = col => mix(col, ruin ? '#b87468' : '#d89878', clamp01((z - 1.4) / 9) * 0.75);
    for (const [x0, x1, side] of [[-20, vx - half, -1], [vx + half, W + 20, 1]]) {
      if (x1 - x0 < 8) continue;
      rect(c, haze(ruin ? '#c8ac90' : '#e4d2b0'), x0, foot - tall, x1 - x0, tall);
      rect(c, haze('#a88a70'), x0, foot - tall * 0.14, x1 - x0, tall * 0.14 + 1);
      for (let i = 0; i < 40; i++) {
        const x = side < 0 ? x1 - 7 / z - (i + 1) * cell : x0 + 7 / z + i * cell;
        if (x < -30 || x > W + 10) break;
        rect(c, haze('#3a2230'), x + cell * 0.18, foot - tall * 0.82, cell * 0.66, tall * 0.68);
        if (!ruin || r() > 0.5) rect(c, haze('#8a5c40'), x + cell * 0.18, foot - tall * 0.42, cell * 0.66, Math.max(1, tall * 0.08));
        rect(c, haze('#c8b090'), x + cell * 0.18, foot - tall * 0.82, Math.max(1, cell * 0.1), tall * 0.68);
      }
      rect(c, haze('#7a5050'), side < 0 ? x1 - 5 / z : x0, foot - tall, Math.max(2, 5 / z), tall);
      eaves(c, x0, foot - tall + 2, x1 - x0, Math.max(3, roof), haze('#3c4458'), haze('#687088'));
      oval(c, 'rgba(40,14,30,0.3)', (x0 + x1) / 2, foot + 1, (x1 - x0) / 2, Math.max(1, 5 / z));
      if (!ruin) continue;
      for (let x = x0 + 30 + r() * 40; x < x1 - 30; x += 70 + r() * 60) {    // a stretch of roof fallen in
        const y = foot - tall + 2 - roof, w = 30 / z + 6;
        poly(c, haze('#24121c'), [[x, y], [x + w * 0.3, y + roof * 0.7], [x + w * 0.5, y + roof * 0.45], [x + w * 0.8, y + roof * 0.95], [x + w, y + roof * 0.3], [x + w * 1.15, y]]);
        stroke(c, haze('#a87c58'), [[x + w * 0.15, y + 1], [x + w * 0.75, y + roof * 0.8]], Math.max(1, 2 / z));
      }
      for (let i = 0; i < (x1 - x0) / (9 / z + 3) * 0.5; i++) {   // weeds along the wall
        const x = x0 + r() * (x1 - x0);
        for (const lean of [-1, 0, 1]) stroke(c, haze(lean ? '#6a7a3c' : '#a89c44'), [[x, foot + 1], [x + lean * 5 / z, foot - (5 + r() * 14) / z]], Math.max(1, 2 / z), 1);
      }
    }
  }
}

function exam(A) {
  A.image(A.bake('c20_exam_bg', W, H, c => {
    wash(c, ['#2c5a78', '#5a9a9a', '#c8c890', '#f4b060', '#e87848'], 0, VY + 14);
    const pale = ['#a86878', '#f0a478', '#ffd8a0'];
    cloud(c, 66, 58, 1.2, pale, 31); cloud(c, 252, 36, 0.8, pale, 5); cloud(c, 396, 62, 1.3, pale, 17); cloud(c, 168, 82, 0.6, pale, 23);
    poly(c, '#7a7288', HILL_W);
    poly(c, '#7a7288', HILL_E);
    rect(c, '#7a7288', 0, 112, W, 8);
  }));
  let followers = 0;
  A.live((c, f) => {
    if (!followers) {      // evening birds over the hills
      for (let i = 0; i < 6; i++) bird(c, ((i * 97 + f * (1.2 + i * 0.12)) % 540) - 30, 30 + (i * 17) % 46 + Math.sin(f / 8 + i) * 3, 0.7 + (i % 3) * 0.15, f, i, '#3a2a44');
      return;
    }
    // the followers gather on the slopes: torches, and banners among them
    const r = rnd(41), n = Math.floor(followers * 260);
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = crest(x) - 2 + r() * 13;
      if (i % 17 === 4) {
        const w = Math.sin(f / 3 + i) * 2, top = y - 24;
        stroke(c, '#2a1424', [[x, y + 4], [x, top]], 2);
        poly(c, INK, [[x, top - 1], [x + 16, top + 1 + w], [x + 15, top + 14 + w], [x, top + 13]]);
        poly(c, '#e8b030', [[x + 1, top], [x + 15, top + 2 + w], [x + 14, top + 13 + w], [x + 1, top + 12]]);
        rect(c, '#c8323c', x + 4, top + 4 + w / 2, 7, 5);
        continue;
      }
      const lick = (f + i) % 3;
      rect(c, '#1a0c20', x, y, 1, 4);
      rect(c, '#e8502c', x - 1, y - 3 + (lick === 1 ? -1 : 0), 3, 3);
      rect(c, '#ffd860', x, y - 2 - (lick === 2 ? 1 : 0), 1, 2);
    }
  });
  A.image(A.bake('c20_exam_city', W, H, c => {
    // the city beyond the walls: roofs, a pagoda, a gate tower
    const r = rnd(9);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = 100 + r() * 10; rect(c, '#5a4a60', x, y, 16, 8); eaves(c, x - 1, y + 1, 18, 5, '#3c3450', '#6a5470'); }
    for (let i = 0; i < 7; i++) { rect(c, '#54405a', 344 + i, 98 - i * 9, 14 - i * 2, 7); eaves(c, 341 + i, 99 - i * 9, 20 - i * 2, 4, '#2c2440', '#6a5470'); }
    wash(c, ['#b08868', '#8a6450', '#5a3c3c'], VY + 4, H);
    // the central walk, paved, running to the watchtower
    poly(c, '#d8b890', [[VX - 8, VY + 6], [VX + 8, VY + 6], [VX + 190, H], [VX - 190, H]]);
    for (let z = 1; z < 14; z *= 1.22) rect(c, '#a88464', VX - 160 / z, VY + 92 / z, 320 / z, 1);
    for (let i = -4; i <= 4; i++) stroke(c, '#a88464', [[VX + i * 2, VY + 7], [VX + i * 52, H]], 1);
  }));
  A.image(A.bake('c20_exam_rows', W, H, c => {
    // the watchtower at the head of the walk
    rect(c, '#8a4438', VX - 13, VY - 26, 26, 34); rect(c, '#24121c', VX - 6, VY - 4, 12, 12);
    for (const x of [-10, 0, 8]) rect(c, '#ffd078', VX + x, VY - 19, 3, 7);
    eaves(c, VX - 19, VY - 24, 38, 9, '#34606a', '#6a98a0'); rect(c, '#8a4438', VX - 9, VY - 45, 18, 12); eaves(c, VX - 15, VY - 43, 30, 9, '#34606a', '#6a98a0');
    cellRows(c, VX, VY, [9, 6.4, 4.8, 3.6, 2.7, 2, 1.45]);
  }, { outline: '#3a2030' }));
  const night = veil(A, 0x140c38);
  // the pass list on its wall, close on the left
  A.image(A.bake('c20_exam_list', 150, 200, c => {
    poly(c, '#8a4a40', [[-4, 26], [118, 46], [122, 204], [-4, 204]]);
    onto(c, () => { for (let y = 36; y < 200; y += 11) stroke(c, '#6a342f', [[-4, y - 4], [126, y + 6 - y * 0.05]], 1); });
    eaves(c, -12, 40, 130, 22, '#34465a', '#6a809a');
    poly(c, '#f0d050', [[6, 56], [106, 68], [108, 160], [6, 166]]);
    onto(c, () => poly(c, '#d4ac38', [[88, 60], [114, 60], [114, 170], [90, 170]]));
    const r = rnd(3);
    for (let col = 0; col < 9; col++) for (let row = 0; row < 10; row++) {
      const x = 15 + col * 10.4, y = 68 + row * 9 + col * 0.9;
      if (col === 8 && row > 4) continue;
      for (let k = 0; k < 4; k++) rect(c, '#3a1c18', x + r() * 4, y + r() * 5, 1 + r() * 4, 1);
      rect(c, '#3a1c18', x + 2, y, 1, 6);
    }
    rect(c, '#c8323c', 16, 146, 17, 15); rect(c, '#f4a080', 19, 149, 3, 9); rect(c, '#f4a080', 26, 149, 4, 3); rect(c, '#f4a080', 26, 155, 4, 3);
  }, { outline: true }), 0, 46);
  A.image(A.bake('c20_exam_crowd', 190, 92, c => {   // others, straining to find their names
    const back = (x, y, s, robe, hi) => {
      blob(c, robe, [[x - 34 * s, y + 80 * s], [x - 28 * s, y + 26 * s], [x - 10 * s, y + 14 * s], [x + 12 * s, y + 14 * s], [x + 28 * s, y + 28 * s], [x + 34 * s, y + 80 * s]]);
      stroke(c, hi, curve([[x - 26 * s, y + 64 * s], [x - 22 * s, y + 30 * s], [x - 8 * s, y + 18 * s]]), 4, 1);
      oval(c, '#c88c60', x - 15 * s, y + 3 * s, 4 * s, 6 * s);
      oval(c, '#1a1018', x, y, 16 * s, 17 * s);
      blob(c, '#22202e', [[x - 17 * s, y - 4 * s], [x - 10 * s, y - 18 * s], [x + 10 * s, y - 18 * s], [x + 17 * s, y - 4 * s], [x, y - 8 * s]]);
      oval(c, '#c8323c', x, y - 19 * s, 3 * s, 3 * s);
      queue(c, [[x, y + 10 * s], [x + 2 * s, y + 40 * s], [x - s, y + 68 * s]]);
    };
    back(40, 42, 0.95, '#4a4262', '#6a5c88');
    back(108, 54, 1.05, '#6a4a3c', '#8c6a50');
    back(166, 66, 0.8, '#3c4a58', '#586c80');
  }, { outline: true }), 0, 170);
  const man = A.image(candidate(A, [0, 0, 0], 0), 268, 74);
  const embers = A.live((c, f) => {
    if (!followers) return;
    const r = rnd(5);
    for (let i = 0; i < Math.floor(followers * 30); i++) {
      const x = (r() * W + f * (0.6 + r())) % W, y = H - ((r() * H + f * (1 + r() * 2)) % H);
      rect(c, i % 3 ? '#ff9a3c' : '#ffe080', x + Math.sin(f / 4 + i) * 4, y, 1 + (i % 2), 2);
    }
  });
  let since = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && since < 0) since = t;
      followers = since < 0 ? 0 : clamp01(0.08 + (t - since) / 3500);
      const k = since < 0 ? 0 : ease((t - since) / 1600);
      night.setAlpha(k * 0.34);
      const [, blink, sway] = talkFace(t, false, 0);
      man.setTexture(candidate(A, [0, blink, sway], since < 0 ? 0 : 1)).setPosition(268, 74 + (since < 0 ? Math.sin(t / 1100) * 1.5 : -3 * k));
      zoomTo(A, 1.14 - 0.12 * ease(t / 9000) + k * 0.05, 250, 96);
      void embers;
    }
  };
}

// ---------------------------------------------------------------- shot 2: the sultan's window

// Sultan Mahmud II, three quarters to the right, 180 x 200.
function sultan(A, [, blink, sway], set) {
  return A.bake(`c20_mahmud_${blink}${sway}${set}`, 180, 200, c => {
    // a dark blue coat in the new European style: gold epaulettes and a white sash
    poly(c, '#28346c', curve([[16, 214], [24, 154], [46, 124], [76, 112], [112, 112], [140, 126], [158, 154], [168, 214]], true));
    onto(c, () => {
      poly(c, '#18204c', [[110, 100], [180, 100], [180, 214], [128, 214]]);
      poly(c, '#f4f0e8', [[34, 132], [56, 120], [134, 202], [112, 214]]);
      stroke(c, '#e0a830', [[92, 116], [92, 214]], 3);
      for (let y = 134; y < 210; y += 16) for (const x of [78, 106]) oval(c, '#ffd75e', x, y, 3, 3);
      stroke(c, '#e0a830', curve([[76, 112], [92, 122], [112, 112]]), 5);
    });
    for (const [x, d] of [[40, -1], [144, 1]]) {
      oval(c, '#e0a830', x, 134, 18, 9); oval(c, '#ffe490', x, 131, 12, 5);
      for (let i = 0; i < 6; i++) stroke(c, '#c89020', [[x - 15 + i * 6, 138], [x - 15 + i * 6 + d * 2, 150]], 2);
    }
    poly(c, '#b87850', [[80, 92], [108, 92], [108, 116], [92, 126], [78, 116]]);
    oval(c, '#c8885c', 63, 76, 7, 10);
    const face = curve([[66, 54], [78, 44], [112, 44], [122, 56], [120, 68], [124, 78], [118, 98], [98, 110], [78, 100], [66, 80]], true);
    poly(c, '#dc9c6c', face);
    onto(c, () => { poly(c, '#bc7c52', [[66, 40], [82, 46], [76, 82], [86, 112], [60, 112]]); rect(c, '#bc7c52', 66, 52, 58, 6); });
    // a full black beard
    blob(c, '#1c1218', [[68, 78], [76, 88], [92, 86], [104, 84], [118, 86], [124, 80], [124, 100], [116, 118], [100, 132], [84, 122], [72, 104]]);
    for (let i = 0; i < 14; i++) stroke(c, i % 3 ? '#38263a' : '#120a10', curve([[76 + i * 3.2, 96 + (i % 4) * 3], [78 + i * 3.2, 108 + (i % 3) * 5], [76 + i * 3.2, 116 + (i % 5) * 2]]), 2, 1);
    stroke(c, '#8a3428', [[96, 97], [104, 96], [112, 97]], 2);
    blob(c, '#1c1218', [[104, 87], [118, 89], [126, 100], [114, 94], [104, 93], [92, 95], [82, 102], [90, 89]]);
    poly(c, '#d0906a', [[105, 62], [110, 62], [120, 84], [110, 89], [102, 84]]);
    stroke(c, '#9c5c3c', [[111, 64], [119, 83], [110, 87]], 2);
    eyes(c, 89, 115, 68, blink, { look: 2, lid: set ? '#dc9c6c' : undefined });
    stroke(c, '#1c1218', set ? [[79, 58], [89, 58], [99, 63]] : [[79, 60], [89, 56], [99, 59]], 4, 3);
    stroke(c, '#1c1218', set ? [[108, 63], [115, 58], [124, 59]] : [[108, 59], [116, 55], [124, 60]], 3, 3);
    // the red fez of his reforms, with a blue tassel, black hair below it
    blob(c, '#1c1218', [[64, 60], [68, 46], [76, 46], [72, 62], [68, 74]]);
    blob(c, '#1c1218', [[116, 46], [124, 46], [126, 60], [122, 72], [118, 62]]);
    poly(c, '#b0242c', [[64, 52], [70, 14], [80, 9], [108, 9], [118, 14], [124, 52], [94, 46]]);
    onto(c, () => { poly(c, '#80141e', [[104, 0], [130, 0], [130, 54], [112, 50]]); stroke(c, '#dc4a44', [[74, 16], [70, 44]], 4, 2); });
    stroke(c, '#14101a', curve([[63, 52], [78, 47], [94, 45], [110, 47], [125, 52]]), 6);
    const tip = sway ? 3 : 0;
    stroke(c, '#2c4ca8', curve([[94, 10], [116, 12], [128 + tip, 28], [130 + tip * 2, 48]]), 3, 2);
    blob(c, '#2c4ca8', [[126 + tip * 2, 46], [134 + tip * 2, 46], [137 + tip * 2, 64], [125 + tip * 2, 64]]);
    oval(c, '#e8b830', 94, 10, 3, 3);
    // a hand on the sill
    poly(c, '#28346c', [[112, 214], [128, 168], [152, 162], [164, 214]]);
    stroke(c, '#e0a830', [[126, 172], [152, 166]], 4);
    blob(c, '#dc9c6c', [[130, 164], [150, 156], [170, 160], [176, 168], [162, 172], [148, 170], [134, 172]]);
    for (let i = 0; i < 3; i++) stroke(c, '#a86844', [[152 + i * 6, 160 + i], [158 + i * 6, 170]], 1);
    oval(c, '#2a9a7a', 148, 162, 3, 3);
  }, { outline: true });
}

// A small Janissary seen from above: the tall white cap falls down his back.
function janissary(c, x, y, s, coat, hi, raise, look = 1) {
  oval(c, 'rgba(30,10,30,0.4)', x + 3 * s, y + 1, 9 * s, 3 * s);
  // the long flap of the cap, hanging behind his back
  blob(c, '#d8cebc', [[x - look * 2 * s, y - 39 * s], [x - look * 10 * s, y - 36 * s], [x - look * 12 * s, y - 18 * s], [x - look * 6 * s, y - 17 * s], [x - look * 4 * s, y - 30 * s]]);
  stroke(c, '#2c4c8c', [[x - 3 * s, y - 9 * s], [x - 4 * s, y - 1]], 4 * s, 3 * s);
  stroke(c, '#2c4c8c', [[x + 3 * s, y - 9 * s], [x + 4 * s, y - 1]], 4 * s, 3 * s);
  rect(c, '#d8a030', x - 6 * s, y - 2 * s, 4 * s, 3 * s); rect(c, '#d8a030', x + 2 * s, y - 2 * s, 4 * s, 3 * s);
  blob(c, coat, [[x - 8 * s, y - 8 * s], [x - 6 * s, y - 22 * s], [x + 6 * s, y - 22 * s], [x + 8 * s, y - 8 * s]]);
  stroke(c, hi, [[x - 4 * s, y - 20 * s], [x - 5 * s, y - 10 * s]], 2 * s);
  stroke(c, '#f0c040', [[x - 6 * s, y - 13 * s], [x + 6 * s, y - 13 * s]], 2 * s);
  stroke(c, coat, [[x + look * 5 * s, y - 19 * s], [x + look * 12 * s, y - (raise ? 27 : 12) * s]], 4 * s, 3 * s);
  if (raise) stroke(c, '#e8f0f4', curve([[x + look * 12 * s, y - 28 * s], [x + look * 16 * s, y - 36 * s], [x + look * 13 * s, y - 43 * s]]), 2 * s, 1);
  oval(c, '#cc8c60', x, y - 25 * s, 4.5 * s, 4.5 * s);
  poly(c, '#f8f4e6', [[x - 5 * s, y - 27 * s], [x - 4 * s, y - 39 * s], [x - s, y - 42 * s], [x + 3 * s, y - 41 * s], [x + 5 * s, y - 27 * s]]);
  rect(c, '#d8cebc', x + (look > 0 ? -4 : 2) * s, y - 38 * s, 2 * s, 11 * s);
  rect(c, '#b08028', x - 5 * s, y - 29 * s, 10 * s, 2 * s);
  rect(c, '#e0a830', x - s, y - 36 * s, 2.5 * s, 7 * s);
  for (const d of [-2.5, 1.5]) rect(c, '#2a140e', x + d * s, y - 26 * s, Math.max(1, 1.2 * s), Math.max(1, 1.2 * s));
  rect(c, '#2a140e', x - 2.5 * s, y - 23.5 * s, 5 * s, Math.max(1, s));
}

function window_(A) {
  A.image(A.bake('c20_window_view', W, H, c => {
    wash(c, ['#2a2c5c', '#6a4478', '#c86a68', '#f4a860', '#ffd890'], 0, 120);
    const dusk = ['#6a3864', '#d07068', '#ffc084'];
    cloud(c, 150, 62, 1, dusk, 4); cloud(c, 262, 90, 0.7, dusk, 12);
    const north = ['#1c1640', '#34285c', '#6a4474'];     // weather coming down from the north
    cloud(c, 420, 30, 1.8, north, 6); cloud(c, 344, 46, 1.1, north, 9); cloud(c, 470, 74, 1.2, north, 14);
    poly(c, '#6a466c', curve([[-10, 118], [60, 96], [130, 106], [210, 92], [280, 108], [350, 98], [420, 110], [490, 96], [490, 124], [-10, 124]]));
    wash(c, ['#c87874', '#6a5080', '#2c3460'], 118, 162);
    const r = rnd(6);
    for (let i = 0; i < 130; i++) { const d = r(); rect(c, d < 0.5 ? '#ffc890' : '#3c3c6c', r() * W, 120 + d * 40, 3 + d * 18, 1); }
    // the near shore and its city
    poly(c, '#4a3054', curve([[-10, 150], [60, 134], [140, 138], [220, 156], [270, 170], [-10, 176]]));
    mosque(c, 208, 148, 0.82, '#d8a890', '#4a4468', '#ffd8b0');
    mosque(c, 128, 138, 0.46, '#b88088', '#46385c', '#f0b8a0', [-42, 42]);
    for (let i = 0; i < 26; i++) { const x = 100 + r() * 180, y = 146 + r() * 18; rect(c, ['#a86468', '#c89078', '#8a5464'][i % 3], x, y, 13, 9); poly(c, '#5a2c40', [[x - 2, y + 1], [x + 6, y - 6], [x + 15, y + 1]]); rect(c, '#ffd070', x + 5, y + 3, 2, 3); }
    for (const [x, h] of [[96, 30], [164, 38], [252, 26], [268, 34]]) cypress(c, x, 164, h, '#24203c', '#4a4464');
  }));
  A.live((c, f) => {
    // sailing ships far up the strait
    for (const [x0, y, s, sp] of [[436, 130, 1, 0.05], [378, 123, 0.62, 0.035], [306, 120, 0.42, 0.025]]) {
      const x = x0 - (f * sp) % 40, bob = Math.sin(f / 7 + x0) * s;
      poly(c, '#241830', [[x - 24 * s, y - 6 * s + bob], [x + 24 * s, y - 8 * s + bob], [x + 16 * s, y + bob], [x - 16 * s, y + bob]]);
      for (const [mx, h] of [[-11, 26], [3, 34], [16, 24]]) {
        stroke(c, '#241830', [[x + mx * s, y - 5 * s + bob], [x + mx * s, y - h * s + bob]], 1);
        poly(c, '#e8d0c8', [[x + (mx - 6) * s, y - (h - 2) * s + bob], [x + (mx + 5) * s, y - (h - 2) * s + bob], [x + (mx + 7) * s, y - 10 * s + bob], [x + (mx - 5) * s, y - 10 * s + bob]]);
      }
      rect(c, '#e8b0a0', x - 26 * s, y + 2 + bob, 52 * s, 1);
    }
    for (let i = 0; i < 5; i++) bird(c, ((i * 109 + f * (1 + i * 0.2)) % 520) - 20, 44 + (i * 23) % 50, 0.6, f, i, '#2a1c40');
  });
  A.image(A.bake('c20_window_court', W, H, c => {   // the yard below, seen from above
    poly(c, '#b89880', [[0, 180], [168, 171], [480, 154], [480, 270], [0, 270]]);
    onto(c, () => {
      poly(c, '#94746c', [[168, 172], [480, 154], [480, 172], [168, 190]]);
      for (const y of [186, 200, 216, 236, 260]) stroke(c, '#8a6a68', [[120, y + 6], [480, y - 10]], 1);
      for (let i = -3; i <= 10; i++) stroke(c, '#8a6a68', [[252 + i * 26, 156], [180 + i * 56, 270]], 1);
    });
    poly(c, '#e4c8a8', [[0, 171], [168, 162], [168, 166], [0, 175]]);
    for (let x = 6; x < 168; x += 20) rect(c, '#c8a488', x, 148 + (480 - x) * 0.056, 9, 20);
    rect(c, '#e4c8a8', 168, 162, 312, 4);
    for (let x = 174; x < 480; x += 20) { rect(c, '#c8a488', x, 148 + (480 - x) * 0.056, 9, 20); rect(c, '#8a6868', x + 9, 148 + (480 - x) * 0.056, 3, 20); }
  }, { outline: true }));
  let turned = 0;
  A.live((c, f) => {
    const men = [[262, 190, 1, 1], [308, 180, 0.82, 1], [390, 184, 0.92, -1], [218, 226, 1.28, 1], [424, 228, 1.3, -1]];
    const draw = ([x, y, s, look], i) => {
      const bob = turned && (f + i) % 4 < 2 ? 2 : 0;
      janissary(c, x, y - bob, s, ['#b03038', '#2c6a58', '#b03038', '#8a3a6a'][i % 4], '#e86a58', turned > 0.5 && i % 2 === 0, look);
    };
    men.slice(0, 3).forEach(draw);
    // the corps' great soup kettle, upright on its fire, then thrown over
    const kx = 330, ky = 206;
    if (turned < 0.95) plume(c, f, kx, ky - 24, { kind: 'steam', h: 46, r0: 6, r1: 13, wind: 16, n: 12, life: 30, alpha: 0.9 * (1 - turned), cols: ['#a87c84', '#d8b4ac', '#f4e0d0', '#fffaf0'], light: [0.5, 0.6] });
    fire(c, f, kx, ky + 8, { w: 42, h: 15, seed: 2, sparks: 4 });
    const k = turned, cx = kx + k * 30, cy = ky - 12 + k * 14, a = k * Math.PI * 0.62;
    const R = pts => pts.map(([px, py]) => [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)]);
    oval(c, 'rgba(30,10,30,0.4)', cx, ky + 8, 28, 6);
    poly(c, INK, R(curve([[-25, -13], [25, -13], [22, 4], [11, 15], [-11, 15], [-22, 4]], true)));
    poly(c, '#b87838', R(curve([[-23, -12], [23, -12], [20, 3], [10, 13], [-10, 13], [-20, 3]], true)));
    poly(c, '#f0b860', R([[-18, -8], [-10, -8], [-9, 9], [-15, 3]]));
    stroke(c, '#5a3420', R(curve([[-24, -12], [0, -16], [24, -12], [0, -8], [-24, -12]])), 3);
    stroke(c, INK, R(curve([[-24, -8], [-31, -2], [-24, 2]])), 2); stroke(c, INK, R(curve([[24, -8], [31, -2], [24, 2]])), 2);
    if (k > 0.6) for (let i = 0; i < 22; i++) { const r = rnd(i + 3); oval(c, i % 2 ? '#e8c878' : '#d8a858', kx + 36 + r() * 52, ky + 2 + r() * 12, 2 + r() * 4, 1 + r() * 2); }
    else for (let i = 0; i < 5; i++) { const y = (f * 2 + i * 11) % 44; oval(c, '#e8d8d0', kx - 10 + i * 5 + Math.sin(f / 4 + i) * 4, ky - 30 - y, 4 - y / 14, 3 - y / 18); }
    men.slice(3).forEach((m, i) => draw(m, i + 3));
  });
  // the window itself: a pointed arch set in blue tile
  A.image(A.bake('c20_window_frame', W, H, c => {
    const tile = '#1c4a78';
    const left = [[0, 0], [240, 0], [240, 6], [170, 16], [96, 42], [46, 84], [28, 130], [28, 270], [0, 270]];
    poly(c, tile, left); poly(c, tile, flip(left, 240));
    onto(c, () => {
      for (let y = 10; y < 270; y += 26) for (let x = 12; x < W; x += 30) {
        const o = (Math.floor(y / 26) % 2) * 15;
        stroke(c, '#2c8a8a', curve([[x + o, y + 11], [x + o - 6, y + 3], [x + o, y - 8], [x + o + 6, y + 3], [x + o, y + 11]]), 2);
        oval(c, '#c84438', x + o, y - 1, 3, 5); rect(c, '#e8f0e8', x + o - 1, y - 7, 2, 3);
        rect(c, '#e8f0e8', x + o + 13, y + 10, 3, 3);
      }
    });
    for (const pts of [[[240, 8], [170, 18], [98, 44], [49, 85], [31, 130], [31, 270]], [[240, 8], [310, 18], [382, 44], [431, 85], [449, 130], [449, 270]]]) {
      stroke(c, '#f0dcb0', pts, 7); stroke(c, '#c89038', pts.map(([a, b]) => [a + (a < 240 ? -5 : 5), b - 2]), 2);
    }
  }, { outline: true }));
  const man = A.image(sultan(A, [0, 0, 0], 0), 18, 74);
  A.image(A.bake('c20_window_sill', W, 40, c => {
    poly(c, '#e8d4b4', [[0, 12], [210, 14], [222, 24], [0, 24]]);
    rect(c, '#b8947c', 0, 24, 222, 16);
    for (let x = 10; x < 214; x += 30) rect(c, '#9a7868', x, 26, 2, 14);
    poly(c, '#a81c30', [[20, 10], [96, 8], [108, 22], [14, 24]]); stroke(c, '#e0a830', [[16, 21], [105, 19]], 2);
  }, { outline: true }), 0, 228);
  let since = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && since < 0) since = t;
      turned = since < 0 ? 0 : clamp01((t - since - 1500) / 450);
      const [, blink, sway] = talkFace(t, false, 1);
      man.setTexture(sultan(A, [0, blink, sway], since < 0 ? 0 : 1)).setPosition(18, 74 + Math.sin(t / 1000) * 1.2);
      const k = since < 0 ? 0 : ease((t - since) / 2200);
      zoomTo(A, 1.02 + 0.03 * ease(t / 8000) + k * 0.12, 250, 190);
    }
  };
}

// ---------------------------------------------------------------- shot 3: below the pyramids

// A galloping horse and its Mamluk rider, facing left.
function mamluk(c, x, y, s, f, i, coat) {
  const g = f * 1.3 + i * 2, hop = Math.abs(Math.sin(g / 1.6)) * 4 * s;
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s - hop]);
  const horse = ['#6a3820', '#d8ccbc', '#2c1c20', '#9a5a2c'][i % 4], dark = mix(horse, '#1a0c14', 0.35);
  oval(c, 'rgba(80,40,30,0.35)', x, y + 1, 30 * s, 4 * s);
  for (const [hx, phase, col] of [[-14, 0.6, dark], [16, 3.6, dark], [-18, 0, horse], [12, 3, horse]]) {
    const w = Math.sin(g / 1.6 + phase), knee = [hx + w * 9 - 2, -14 + Math.max(0, w) * -3];
    stroke(c, col, P([[hx, -26], knee, [knee[0] + w * 7 + (hx > 0 ? 6 : -1), -2 - Math.max(0, -w) * 7]]), 6 * s, 3 * s);
  }
  blob(c, horse, P([[-24, -38], [-4, -36], [14, -40], [28, -34], [26, -20], [8, -18], [-16, -18], [-26, -26]]));
  stroke(c, horse, P([[-18, -30], [-28, -46], [-34, -52]]), 13 * s, 8 * s);
  blob(c, horse, P([[-32, -58], [-38, -55], [-50, -42], [-45, -38], [-30, -46]]));
  poly(c, horse, P([[-34, -55], [-30, -66], [-27, -54]]));
  rect(c, '#14080c', ...P([[-39, -51]])[0], 2, 2);
  stroke(c, dark, P(curve([[-30, -58], [-20, -50], [-14, -38]])), 5 * s, 2);
  stroke(c, dark, P(curve([[26, -34], [38, -36 + Math.sin(g) * 3], [46, -20]])), 7 * s, 2);
  poly(c, '#c8323c', P([[-12, -37], [14, -39], [16, -22], [-10, -21]]));
  stroke(c, '#f0c040', P([[-10, -23], [15, -24]]), 2 * s);
  stroke(c, '#e8dcc0', P([[-4, -38], [-10, -26], [-8, -18]]), 6 * s, 4 * s);
  blob(c, coat, P([[-8, -38], [-10, -56], [2, -62], [12, -54], [10, -38]]));
  stroke(c, '#f0c040', P([[-8, -45], [10, -47]]), 2 * s);
  const wave = Math.sin(f / 2 + i) * 2;
  stroke(c, coat, P([[2, -56], [14, -62], [18, -72 + wave]]), 6 * s, 4 * s);
  stroke(c, '#f4fafc', P(curve([[18, -72 + wave], [14, -86 + wave], [3, -92 + wave]])), 3 * s, 1);
  oval(c, '#b8784c', ...P([[-1, -66]])[0], 5 * s, 6 * s);
  blob(c, '#2a160e', P([[-6, -65], [3, -63], [-1, -55], [-6, -59]]));
  blob(c, i % 2 ? '#f6f0e0' : '#e8b840', P([[-8, -69], [-6, -77], [3, -79], [9, -72], [6, -67], [-1, -70]]));
  poly(c, coat, P([[7, -74], [17, -76 + wave], [10, -66]]));
}

// A French soldier in blue with a cocked hat and white crossbelt.
function soldier(c, x, y, s, look = 1) {
  rect(c, '#ece4d4', x - 3 * s, y - 9 * s, 2.5 * s, 9 * s); rect(c, '#ece4d4', x + 0.5 * s, y - 9 * s, 2.5 * s, 9 * s);
  rect(c, '#1c1824', x - 3.5 * s, y - 3 * s, 3.5 * s, 3 * s); rect(c, '#1c1824', x + 0.5 * s, y - 3 * s, 3.5 * s, 3 * s);
  rect(c, '#2c4488', x - 4 * s, y - 20 * s, 8 * s, 12 * s);
  stroke(c, '#f4f0e4', [[x - 3 * s, y - 19 * s], [x + 3 * s, y - 10 * s]], 1.5 * s);
  oval(c, '#dca478', x, y - 23 * s, 3 * s, 3 * s);
  blob(c, '#1c1430', [[x - 7 * s, y - 25 * s], [x, y - 31 * s], [x + 7 * s, y - 25 * s], [x, y - 27 * s]]);
  rect(c, '#c8323c', x - 3 * s, y - 29 * s, 2 * s, 2 * s);
  stroke(c, '#3a241c', [[x + look * 1 * s, y - 14 * s], [x + look * 9 * s, y - 24 * s]], 1.5 * s);
  stroke(c, '#24386c', [[x - look * 2 * s, y - 18 * s], [x, y - 13 * s], [x + look * 3 * s, y - 15 * s]], 2.5 * s);
  oval(c, '#dca478', x + look * 3 * s, y - 16 * s, 1.5 * s, 1.5 * s);
  stroke(c, '#e8f0f4', [[x + look * 9 * s, y - 24 * s], [x + look * 13 * s, y - 29 * s]], 1);
}

// An old scholar of Cairo, three quarters to the left, 180 x 200.
function scholar(A, [, blink, sway]) {
  return A.bake(`c20_scholar_${blink}${sway}`, 180, 200, c => {
    poly(c, '#2e5c48', curve([[12, 214], [22, 156], [44, 126], [72, 114], [108, 114], [138, 126], [158, 156], [168, 214]], true));
    onto(c, () => {
      poly(c, '#1e4236', [[108, 100], [180, 100], [180, 214], [126, 214]]);
      poly(c, '#e8d8b4', [[66, 114], [94, 116], [86, 214], [56, 214]]);
      for (let x = 62; x < 92; x += 8) stroke(c, '#b89c70', [[x + 4, 116], [x - 4, 214]], 2);
      stroke(c, '#a87838', curve([[64, 114], [54, 160], [52, 214]]), 4); stroke(c, '#a87838', curve([[96, 116], [92, 160], [90, 214]]), 4);
      stroke(c, '#1e4236', curve([[34, 150], [30, 180], [36, 214]]), 3, 1);
    });
    poly(c, '#a86c48', [[72, 92], [102, 92], [102, 114], [86, 122], [72, 114]]);
    oval(c, '#b87c54', 117, 76, 7, 10);
    const face = curve([[112, 54], [100, 42], [68, 44], [58, 56], [59, 68], [52, 80], [60, 84], [62, 100], [82, 110], [104, 100], [114, 80]], true);
    poly(c, '#c88c60', face);
    onto(c, () => { poly(c, '#a86e48', [[120, 40], [102, 46], [106, 82], [92, 114], [126, 114]]); rect(c, '#a86e48', 56, 52, 60, 6); });
    stroke(c, '#946040', [[65, 76], [70, 80]], 1); stroke(c, '#946040', [[102, 74], [108, 72]], 1); stroke(c, '#946040', [[102, 78], [107, 79]], 1);
    // grey beard
    blob(c, '#b8b0ac', [[112, 80], [102, 90], [84, 87], [70, 86], [58, 84], [56, 102], [64, 122], [78, 140], [96, 124], [110, 106]]);
    for (let i = 0; i < 13; i++) stroke(c, i % 3 ? '#e8e2da' : '#8a827e', curve([[62 + i * 3.4, 96 + (i % 4) * 3], [60 + i * 3.4, 110 + (i % 3) * 5], [66 + i * 3, 120 + (i % 5) * 3]]), 2, 1);
    stroke(c, '#7a3a2c', [[66, 98], [74, 97], [82, 98]], 2);
    blob(c, '#e8e2da', [[74, 87], [60, 90], [52, 101], [64, 95], [74, 94], [86, 96], [97, 103], [89, 90]]);
    poly(c, '#bc8058', [[69, 62], [64, 62], [54, 83], [64, 89], [73, 84]]);
    stroke(c, '#8a5234', [[64, 64], [55, 82], [63, 87]], 2);
    eyes(c, 71, 97, 68, blink, { look: -2, lid: '#c88c60' });
    stroke(c, '#d8d0c8', [[62, 59], [71, 57], [81, 61]], 4, 3); stroke(c, '#d8d0c8', [[89, 61], [98, 57], [108, 60]], 3, 4);
    // wound white turban with a shawl over the shoulder
    blob(c, '#f8f2e4', [[116, 56], [128, 40], [120, 20], [98, 10], [72, 12], [54, 24], [50, 44], [60, 56], [88, 46]]);
    for (const pts of [[[122, 48], [92, 30], [54, 30]], [[118, 30], [86, 18], [60, 22]], [[116, 56], [94, 42], [52, 44]], [[104, 16], [84, 12], [70, 16]]]) stroke(c, '#c8bcaa', curve(pts), 3);
    blob(c, '#2a7058', [[78, 16], [88, 6], [102, 8], [108, 17], [92, 13]]);
    const w = sway ? 2 : 0;
    blob(c, '#f0e8d8', [[116, 46], [130, 60], [134 + w, 96], [142 + w, 130], [126 + w, 134], [118, 104], [108, 114], [110, 92], [120, 76]]);
    stroke(c, '#c8bcaa', curve([[124, 60], [126 + w, 100], [134 + w, 130]]), 2);
    // the book held to his chest
    poly(c, '#8a2c28', [[34, 158], [86, 150], [94, 200], [42, 210]]);
    poly(c, '#f2e6c4', [[86, 150], [94, 153], [102, 201], [94, 200]]);
    stroke(c, '#e0a830', [[42, 164], [80, 158], [86, 193], [48, 200], [42, 164]], 2);
    oval(c, '#e0a830', 64, 179, 7, 8); oval(c, '#8a2c28', 64, 179, 3, 4);
    blob(c, '#c88c60', [[72, 176], [90, 170], [106, 176], [106, 190], [90, 190], [74, 188]]);
    for (let i = 0; i < 3; i++) stroke(c, '#946040', [[76, 179 + i * 4], [92, 176 + i * 4]], 1);
    poly(c, '#2e5c48', [[98, 170], [128, 160], [142, 194], [106, 196]]);
  }, { outline: true });
}

function pyramids(A) {
  A.image(A.bake('c20_nile_bg', W, H, c => {
    wash(c, ['#2c78b0', '#68b0c8', '#d4e0c0', '#ffd898'], 0, 118);
    const hot = ['#c89898', '#f4dcc0', '#fffaec'];
    cloud(c, 66, 40, 1, hot, 8); cloud(c, 232, 26, 0.6, hot, 3); cloud(c, 440, 52, 1.1, hot, 19);
    const pyr = (x, y, w, h) => {
      poly(c, '#e8b470', [[x - w, y], [x, y - h], [x + w * 0.25, y]]);
      poly(c, '#a8704c', [[x, y - h], [x + w, y], [x + w * 0.25, y]]);
      for (let k = 0.12; k < 0.95; k += 0.11) { stroke(c, '#d09c60', [[x - w * (1 - k), y - h * k], [x + w * 0.25 * (1 - k), y - h * k]], 1); stroke(c, '#8a5840', [[x + w * 0.25 * (1 - k), y - h * k], [x + w * (1 - k), y - h * k]], 1); }
    };
    pyr(272, 118, 66, 62); pyr(352, 118, 52, 50); pyr(404, 119, 28, 27);
    // Cairo's domes and minarets across the river
    for (const [x, h] of [[24, 34], [58, 46], [92, 28], [118, 38]]) {
      rect(c, '#a87468', x, 112 - h, 5, h); rect(c, '#e8b898', x, 112 - h, 2, h);
      for (const k of [0.45, 0.75]) { rect(c, '#8a5c5c', x - 2, 112 - h * k, 9, 3); rect(c, '#f4cca8', x - 2, 112 - h * k, 9, 1); }
      oval(c, '#8a5c5c', x + 2, 111 - h, 3, 5); rect(c, '#8a5c5c', x + 2, 102 - h, 1, 5);
    }
    for (const x of [40, 76, 104]) {
      rect(c, '#c89478', x - 13, 101, 26, 13); rect(c, '#a0706c', x + 4, 101, 9, 13);
      oval(c, '#b07c70', x, 101, 10, 11); oval(c, '#e8b898', x - 3, 97, 4, 5); rect(c, '#8a5c5c', x, 86, 1, 5);
      for (let i = -9; i <= 7; i += 7) rect(c, '#5c3850', x + i, 105, 3, 6);
    }
    for (let x = 4; x < 140; x += 17) { rect(c, x % 2 ? '#d8a888' : '#c08c74', x, 108 - (x % 5), 15, 8 + (x % 5)); rect(c, '#5c3850', x + 6, 110, 2, 3); }
    wash(c, ['#8ac4bc', '#3c8c98'], 112, 128);
    for (let i = 0; i < 40; i++) rect(c, '#d8f0dc', (i * 53) % 190, 114 + (i * 7) % 12, 6 + i % 9, 1);
    for (const x of [92, 130, 196]) {
      stroke(c, '#5a3424', [[x, 122], [x, 100]], 2);
      poly(c, '#fdf4dc', [[x + 1, 101], [x + 13, 119], [x + 1, 119]]); poly(c, '#d8c8b0', [[x - 1, 106], [x - 8, 119], [x - 1, 119]]);
      poly(c, '#5a3424', [[x - 13, 119], [x + 17, 119], [x + 11, 125], [x - 8, 125]]);
    }
    wash(c, ['#e8c080', '#d8a060', '#a86840', '#7a4430'], 126, H);
    poly(c, '#4a7a48', curve([[-10, 132], [40, 124], [90, 130], [150, 125], [200, 129], [-10, 138]]));
    for (const [x, s] of [[12, 1], [52, 0.75], [168, 0.85], [456, 1.1]]) {
      stroke(c, '#7a5038', curve([[x + 3, 132], [x - 2, 132 - 16 * s], [x, 132 - 30 * s]]), 3);
      for (const [dx, dy] of [[-16, 5], [-11, -7], [2, -12], [13, -6], [16, 6]]) stroke(c, '#2c6440', curve([[x, 132 - 30 * s], [x + dx * s * 0.6, 132 - 30 * s + (dy - 5) * s], [x + dx * s, 132 - 30 * s + dy * s]]), 4 * s, 1);
    }
    const r = rnd(15);
    for (let i = 0; i < 200; i++) { const d = r(); rect(c, d < 0.5 ? '#f4d49c' : '#8a5438', r() * W, 134 + d * d * 130, 2 + d * 14, 1); }
    for (let i = 0; i < 5; i++) stroke(c, '#c88c58', curve([[-20, 150 + i * 24], [130, 140 + i * 27], [300, 156 + i * 22], [500, 142 + i * 26]]), 2 + i);
  }));
  A.live((c, f) => {
    const ride = (x0, y, s, i, sp, col) => mamluk(c, 540 - ((540 - x0 + f * sp) % 620), y, s, f, i, col);
    // far riders pass behind the square
    ride(456, 140, 0.45, 1, 1.4, '#3c8a7a'); ride(390, 138, 0.42, 2, 1.3, '#a8405c'); ride(316, 141, 0.45, 3, 1.2, '#d88830');
    // the French square: ranks facing outward, muskets level
    for (let i = 0; i < 11; i++) soldier(c, 108 + i * 8, 150 - i * 0.4, 0.62, 1);
    for (let i = 0; i < 4; i++) soldier(c, 196 + i * 4, 150 + i * 7, 0.68, 1);
    stroke(c, '#5a3424', [[150, 172], [150, 130]], 2);
    const w = Math.sin(f / 3) * 2;
    rect(c, '#2c4488', 151, 130 + w, 7, 11); rect(c, '#f4f0e4', 158, 130 + w, 7, 11); rect(c, '#c8323c', 165, 130 + w, 7, 11);
    for (let i = 0; i < 11; i++) soldier(c, 116 + i * 9.4, 176 + i * 0.3, 0.82, 1);
    for (let i = 0; i < 8; i++) { const k = ((f + i * 5) % 26) / 26; burst(c, k, 203 + (i % 4) * 4, 141 + (i % 4) * 8 - (i > 3 ? 3 : 0), { kind: 'gun', r: 7.5, dir: -0.05, seed: i + Math.floor((f + i * 5) / 26) * 3, wind: -6, rise: 0.8 }); }
    // the near charge sweeps across in front of it
    for (const [x0, y, s, sp, i] of [[470, 194, 0.78, 2.4, 0], [330, 196, 0.76, 2.4, 1], [420, 212, 1.02, 3, 2]]) dust(c, f + i * 5, 540 - ((540 - x0 + f * sp) % 620) + 18 * s, y + 2, { dir: 1, len: 78 * s, h: 24 * s, r: 12 * s, n: 11, life: 20, seed: i, cols: ['#a0684c', '#d09c68', '#f4d09c', '#fff0cc'] });
    ride(470, 194, 0.78, 2, 2.4, '#d88830'); ride(330, 196, 0.76, 0, 2.4, '#4a5cb0');
    ride(420, 212, 1.02, 1, 3, '#a8323c');
  });
  A.image(A.bake('c20_nile_gun', 190, 100, c => {
    // a field gun and its gunner, close by on the left
    for (const [x, w] of [[72, 56], [24, 20], [106, 18]]) oval(c, 'rgba(60,30,30,0.4)', x, x === 24 ? 83 : 95, w, 4);
    soldier(c, 22, 82, 2, 1);
    stroke(c, '#5a3424', [[12, 84], [70, 62]], 11, 8);
    poly(c, '#34303c', [[42, 46], [132, 40], [136, 58], [46, 68]]); poly(c, '#6a6478', [[46, 49], [132, 43], [132, 47], [46, 55]]);
    for (const [x, y] of [[60, 56], [92, 53], [130, 49]]) stroke(c, '#1c1824', [[x, y - 14], [x + 2, y + 11]], 4);
    oval(c, '#1c1824', 139, 49, 5, 11);
    oval(c, '#7a4a2c', 66, 68, 27, 27); c.save(); c.globalCompositeOperation = 'destination-out'; oval(c, '#000', 66, 68, 19, 19); c.restore();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; stroke(c, '#9a6438', [[66 - Math.cos(a) * 21, 68 - Math.sin(a) * 21], [66 + Math.cos(a) * 21, 68 + Math.sin(a) * 21]], 4); }
    oval(c, '#3a2430', 66, 68, 6, 6); oval(c, '#c8a060', 65, 67, 2, 2);
    for (const [x, y] of [[100, 92], [112, 92], [106, 83]]) { oval(c, '#24202c', x, y, 6, 6); rect(c, '#8a8498', x - 3, y - 3, 2, 2); }
  }, { outline: true }), 4, 134);
  let boom = 0;
  A.live((c, f) => {
    const k = (f % 34) / 34;
    burst(c, k * 1.15 + 0.01, 144, 183, { kind: 'cannon', r: 24, dir: -0.06, seed: Math.floor(f / 34) + 4, n: 14, wind: -8, rise: 0.7, cols: ['#9c8480', '#ccb8ac', '#f0e4d4', '#fffcf0'] });
    if (k < 0.5) dust(c, f, 60, 232, { dir: -1, len: 46, h: 12, r: 8, n: 6, life: 17, cols: ['#a0684c', '#d09c68', '#f4d09c', '#fff0cc'] });      // the gun jumps back
    for (let i = 0; i < 60; i++) { const r = rnd(i + 40); const d = r(); rect(c, '#ffe8c0', (r() * W + f * (3 + d * 7)) % W, 130 + r() * 130, 3 + d * 9, 1); }
  });
  A.image(A.bake('c20_nile_roof', 250, 70, c => {
    // the rooftop where the old man stands
    poly(c, '#d8b48c', [[34, 28], [250, 14], [250, 70], [0, 70]]);
    onto(c, () => { poly(c, '#b08868', [[30, 44], [250, 32], [250, 70], [0, 70]]); for (let x = 30; x < 250; x += 32) stroke(c, '#8a6450', [[x, 44 - x * 0.05], [x - 6, 70]], 1); });
    for (let x = 40; x < 244; x += 30) { poly(c, '#e8c8a0', [[x, 28 - x * 0.07], [x + 14, 27 - x * 0.07], [x + 14, 14 - x * 0.07], [x + 7, 8 - x * 0.07], [x, 15 - x * 0.07]]); }
  }, { outline: true }), 250, 214);
  const man = A.image(scholar(A, [0, 0, 0]), 306, 74);
  let shot = -1;
  return {
    tick(t) {
      const [, blink, sway] = talkFace(t, false, 2);
      man.setTexture(scholar(A, [0, blink, sway])).setPosition(306 + 30 * (1 - ease(t / 1400)), 74 + Math.sin(t / 900) * 1.2);
      const n = Math.floor(A.frame / 34);
      if (n !== shot) { shot = n; if (n > 0) A.scene.cameras.main.shake(220, 0.006); }
      boom = n;
      zoomTo(A, 1.16 - 0.14 * ease(t / 8000), 170, 150);
      void boom;
    }
  };
}

// ---------------------------------------------------------------- shot 4: the rift over Istanbul

function gate(A) {
  A.image(A.bake('c20_gate_sky', W, H, c => {
    wash(c, ['#283870', '#6a5c98', '#d88498', '#ffb88c', '#ffe4a8'], 0, 140);
    const r = rnd(19);
    for (let i = 0; i < 40; i++) rect(c, '#e8dcff', r() * W, r() * r() * 60, 1, 1);
    const rose = ['#7a4880', '#e0889c', '#ffd4b4'];
    cloud(c, 40, 52, 1.2, rose, 7); cloud(c, 312, 40, 0.9, rose, 2); cloud(c, 150, 108, 0.7, rose, 16);
    // the city across the Golden Horn
    poly(c, '#8a6490', curve([[-10, 136], [50, 108], [120, 118], [190, 98], [260, 120], [340, 110], [380, 140], [-10, 144]]));
    mosque(c, 74, 122, 0.72, '#b890a8', '#5c4c80', '#f4c8c0', [-48, 48, -30, 30]);
    mosque(c, 196, 112, 0.5, '#a880a0', '#54457a', '#e8b8b8');
    mosque(c, 292, 124, 0.34, '#9c789c', '#544878', '#e0b0b4');
    for (let i = 0; i < 44; i++) { const x = r() * 370, y = 122 + r() * 14; rect(c, ['#96688c', '#b08494', '#7c5884'][i % 3], x, y, 12, 10); poly(c, '#5a3864', [[x - 2, y + 1], [x + 6, y - 5], [x + 14, y + 1]]); }
    wash(c, ['#f0a898', '#8a70a4', '#44487c'], 138, 166);
    for (let i = 0; i < 90; i++) { const d = r(); rect(c, d < 0.55 ? '#ffd8a8' : '#5a5488', r() * W, 140 + d * 24, 4 + d * 20, 1); }
  }));
  const CX = 206, CY = 88;
  let now = 0;
  A.live((c, f) => {
    const open = ease((now - 500) / 1100);
    riftTear(c, f, CX, CY, open);
    if (open > 0.1) for (let i = 0; i < 10; i++) {   // its light on the water
      const y = 142 + i * 2.4, w = (54 - i * 3 + Math.sin(f / 2 + i) * 10) * open;
      rect(c, i % 2 ? '#c89cf8' : '#f4e4ff', CX - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, w, 1);
    }
  });
  A.image(A.bake('c20_gate_palace', W, H, c => {
    // courtyard paving running toward the water
    poly(c, '#c8a490', [[0, 164], [480, 158], [480, 270], [0, 270]]);
    onto(c, () => {
      for (let y = 172, s = 7; y < 270; y += s, s *= 1.32) rect(c, '#9a7878', 0, y, W, 1);
      for (let i = -13; i <= 13; i++) stroke(c, '#9a7878', [[206 + i * 22, 166], [206 + i * 92, H]], 1);
      poly(c, '#a8847c', [[300, 158], [480, 150], [480, 232], [360, 200]]);
    });
    // low garden wall and cypresses
    rect(c, '#d8b4a0', 0, 154, 318, 14); rect(c, '#f4d8bc', 0, 154, 318, 3);
    for (let x = 8; x < 318; x += 22) rect(c, '#a8847c', x, 158, 3, 10);
    for (const [x, y, w] of [[24, 167, 17], [54, 169, 13], [292, 165, 11]]) { rect(c, '#4a2c28', x - 2, y - 6, 4, 7); oval(c, '#94706c', x + 5, y + 1, w, 3); }
    cypress(c, 24, 164, 90, '#1e3c3c', '#3c6c5c'); cypress(c, 54, 166, 62, '#1a3438', '#346050'); cypress(c, 292, 162, 46, '#24404c', '#3c6468');
    // the palace gate: two towers with pointed caps, a crenellated wall between
    rect(c, '#e8ccae', 342, 78, 114, 112);
    for (let x = 344; x < 452; x += 13) { rect(c, '#e8ccae', x, 69, 8, 10); rect(c, '#fbe4c4', x, 69, 8, 2); }
    rect(c, '#b4907e', 342, 84, 114, 4);
    for (let y = 116; y < 190; y += 11) for (let x = 344 + (y % 22 ? 0 : 9); x < 450; x += 18) rect(c, '#c8a892', x, y, 1, 9);
    blob(c, '#7a2c34', [[364, 190], [364, 130], [374, 110], [398, 98], [422, 110], [434, 130], [434, 190]]);
    blob(c, '#2a1626', [[374, 190], [374, 134], [383, 117], [398, 109], [413, 117], [424, 134], [424, 190]]);
    for (let y = 132; y < 190; y += 11) for (let x = 380; x < 422; x += 9) rect(c, '#c89038', x, y, 2, 2);
    stroke(c, '#7a2c34', [[398, 112], [398, 190]], 2);
    rect(c, '#1c4a78', 376, 89, 46, 8); for (let x = 379; x < 418; x += 5) rect(c, '#f4d060', x, 91, 3, 3);
    for (const x of [318, 438]) {
      rect(c, '#f4dcbc', x, 66, 42, 126); rect(c, '#c4a08c', x + 27, 66, 15, 126); rect(c, '#dcc0a4', x + 12, 66, 2, 126);
      for (const y of [66, 124, 180]) { rect(c, '#b4907e', x - 3, y, 48, 5); rect(c, '#fbe4c4', x - 3, y, 48, 1); }
      for (const y of [82, 104, 140, 160]) { rect(c, '#2a1626', x + 8, y, 4, 12); rect(c, '#2a1626', x + 30, y, 4, 12); }
      poly(c, '#4c5c78', [[x - 3, 67], [x + 21, 18], [x + 45, 67]]); poly(c, '#36425c', [[x + 21, 18], [x + 45, 67], [x + 26, 67]]);
      for (const d of [8, 17, 25, 34]) stroke(c, '#7a8ca8', [[x + 21, 20], [x - 2 + d, 65]], 1);
      rect(c, '#e8b840', x + 20, 8, 2, 12); oval(c, '#ffd860', x + 21, 8, 3, 3);
    }
  }, { outline: true }));
  A.live((c, f) => {
    for (let i = 0; i < 16; i++) {      // pigeons resting, then up and away
      const R = rnd(i + 60), x0 = 60 + R() * 300, y0 = 178 + R() * 30, k = clamp01((now - 700 - R() * 300) / 2600);
      if (k <= 0) { oval(c, '#6a5c80', x0, y0, 4, 2.6); oval(c, '#6a5c80', x0 + 3, y0 - 3 + ((f + i * 3) % 9 < 2 ? 3 : 0), 2, 2); rect(c, '#e8a060', x0 + 5, y0 - 3, 2, 1); continue; }
      if (k >= 1) continue;
      bird(c, x0 + (x0 < 210 ? -1 : 1) * k * (90 + R() * 220), y0 - Math.pow(k, 0.7) * (110 + R() * 90), 1.1 - k * 0.5, f, i, '#4a3c64');
    }
  });
  const party = heroParty(A, { light: '#f0d0ff', ground: 222, land: 1500 });
  let shook = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!shook && t > 800) { shook = true; A.scene.cameras.main.flash(350, 201, 184, 255); A.scene.cameras.main.shake(600, 0.008); }
      zoomTo(A, 1.14 - 0.14 * ease(t / 4200), 230, 30);
    }
  };
}

// ---------------------------------------------------------------- ending 1: two old empires at evening

// A townsman of Istanbul in the reformed dress: red fez and dark frock coat.
function effendi(A, [, blink, sway]) {
  return A.bake(`c20_effendi_${blink}${sway}`, 180, 200, c => {
    poly(c, '#2c3450', curve([[20, 214], [28, 152], [50, 122], [78, 110], [106, 110], [132, 122], [154, 152], [162, 214]], true));
    onto(c, () => {
      poly(c, '#1c2238', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#f6f0e4', [[76, 110], [106, 110], [91, 158]]);
      poly(c, '#46506c', [[74, 110], [90, 162], [62, 138], [70, 130], [62, 122]]); poly(c, '#3a4462', [[108, 110], [92, 162], [122, 138], [112, 130], [122, 122]]);
      for (const y of [172, 190]) { oval(c, '#c8a050', 100, y, 3, 3); }
    });
    poly(c, '#b87c52', [[78, 90], [104, 90], [104, 110], [91, 118], [78, 110]]);
    rect(c, '#f6f0e4', 76, 106, 30, 7); stroke(c, '#7a2c34', [[84, 114], [98, 114]], 6); oval(c, '#9a3a40', 91, 115, 4, 4);
    oval(c, '#c8885c', 59, 74, 6, 10); oval(c, '#c8885c', 122, 74, 6, 10);
    const face = curve([[62, 48], [74, 38], [108, 38], [120, 48], [120, 76], [110, 98], [91, 108], [72, 98], [62, 76]], true);
    poly(c, '#d89868', face);
    onto(c, () => poly(c, '#b87a50', [[106, 30], [126, 30], [126, 112], [98, 112], [112, 76]]));
    blob(c, '#2c1a14', [[62, 56], [68, 58], [68, 80], [62, 76]]); blob(c, '#2c1a14', [[120, 56], [114, 58], [114, 80], [120, 76]]);
    // close-trimmed beard and moustache
    blob(c, '#3a241c', [[66, 82], [74, 92], [91, 90], [108, 92], [116, 82], [110, 101], [91, 114], [72, 101]]);
    stroke(c, '#8a3c2c', [[83, 97], [91, 96], [99, 97]], 2);
    blob(c, '#2c1a14', [[91, 87], [104, 89], [110, 97], [100, 93], [91, 93], [82, 93], [72, 97], [78, 89]]);
    stroke(c, '#9c5c3c', [[92, 62], [96, 81], [88, 83]], 2);
    eyes(c, 77, 105, 68, blink, { look: 1 });
    stroke(c, '#2c1a14', [[67, 59], [76, 56], [86, 59]], 3, 3); stroke(c, '#2c1a14', [[96, 59], [106, 56], [115, 59]], 3, 3);
    // the fez and its tassel
    poly(c, '#b42c34', [[62, 45], [69, 8], [113, 8], [120, 45], [91, 40]]);
    onto(c, () => { poly(c, '#861c2c', [[102, 6], [124, 6], [126, 46], [106, 44]]); stroke(c, '#d8545c', [[71, 12], [66, 40]], 4, 3); });
    rect(c, '#d8545c', 69, 8, 44, 3);
    const w = sway ? 3 : 0;
    stroke(c, '#1c141c', [[92, 8], [116 + w, 14], [124 + w, 34]], 2); stroke(c, '#1c141c', [[124 + w, 32], [126 + w, 48]], 7, 3);
  }, { outline: true });
}

// An old Qing scholar holding his rolled paper, three quarters to the left.
function elder(A, [, blink, sway]) {
  return A.bake(`c20_elder_${blink}${sway}`, 180, 200, c => {
    poly(c, '#34508c', curve([[18, 214], [28, 154], [50, 124], [78, 112], [106, 112], [134, 126], [154, 156], [162, 214]], true));
    onto(c, () => {
      poly(c, '#24386a', [[110, 100], [180, 100], [180, 214], [128, 214]]);
      poly(c, '#1c2440', curve([[56, 122], [78, 112], [106, 112], [130, 124], [118, 168], [92, 156], [66, 168]], true));
      stroke(c, '#141a30', [[92, 120], [90, 214]], 2);
      for (const y of [132, 148, 172, 194]) { stroke(c, '#c8a050', [[82, y], [100, y]], 2); oval(c, '#ffe090', 91, y, 2, 2); }
    });
    poly(c, '#c89064', [[76, 92], [102, 92], [102, 114], [89, 122], [76, 114]]);
    stroke(c, '#141a30', curve([[72, 108], [89, 118], [106, 108]]), 7);
    oval(c, '#d8a070', 118, 76, 6, 10);
    const face = curve([[62, 50], [74, 34], [104, 34], [116, 50], [116, 76], [106, 98], [88, 110], [70, 98], [60, 80], [63, 66]], true);
    poly(c, '#e4ac7c', face);
    onto(c, () => { poly(c, '#c48c62', [[104, 30], [126, 30], [126, 112], [94, 112], [108, 78]]); oval(c, '#b8aca4', 90, 38, 26, 12); oval(c, '#e4ac7c', 86, 46, 23, 9); });
    stroke(c, '#b47c54', [[72, 49], [100, 49]], 1); stroke(c, '#b47c54', [[76, 53], [94, 53]], 1); stroke(c, '#b47c54', [[66, 80], [72, 90]], 1); stroke(c, '#b47c54', [[106, 80], [100, 90]], 1);
    blob(c, '#c8c0bc', [[116, 46], [108, 40], [110, 60], [109, 72], [116, 68]]);
    queue(c, [[112, 54], [126, 84], [128, 122], [122, 152], [126, 180]]);
    stroke(c, '#a86c48', [[84, 62], [79, 81], [86, 84]], 2);
    stroke(c, '#7a3428', [[76, 96], [84, 95], [92, 97]], 2);
    // thin drooping moustache and a small chin beard, both gone white
    stroke(c, '#eee8e0', curve([[85, 90], [74, 92], [68, 104], [67, 120]]), 4, 1); stroke(c, '#eee8e0', curve([[85, 90], [96, 92], [102, 104], [103, 118]]), 4, 1);
    blob(c, '#e0dad2', [[78, 103], [92, 103], [89, 118], [82, 134], [79, 116]]);
    eyes(c, 74, 100, 68, blink, { look: -2, lid: '#e4ac7c' });
    stroke(c, '#d8d0c8', [[63, 59], [73, 57], [83, 61]], 3, 2); stroke(c, '#d8d0c8', [[91, 61], [101, 57], [111, 60]], 2, 3);
    blob(c, '#22202e', [[60, 36], [65, 18], [80, 8], [100, 9], [112, 20], [116, 36], [88, 29]]);
    stroke(c, '#46425c', curve([[68, 22], [82, 12], [100, 14]]), 3, 1);
    stroke(c, '#14121e', curve([[59, 37], [88, 28], [117, 37]]), 6);
    oval(c, '#c8a050', 89, 8, 5, 5); rect(c, '#fff0b0', 87, 5, 2, 2);
    // hands and the rolled essay
    const h = sway ? 2 : 0;
    stroke(c, '#f2e6c4', [[26, 190 + h], [98, 156 + h]], 13, 13); stroke(c, '#c8b48c', [[28, 195 + h], [98, 162 + h]], 3);
    oval(c, '#c8a050', 99, 155 + h, 5, 7); stroke(c, '#a8323c', [[56, 170 + h], [62, 184 + h]], 4);
    blob(c, '#e4ac7c', [[42, 176 + h], [56, 168 + h], [72, 172 + h], [72, 186 + h], [56, 192 + h], [42, 188 + h]]);
    for (let i = 0; i < 3; i++) stroke(c, '#b47c54', [[46, 178 + h + i * 4], [62, 174 + h + i * 4]], 1);
    poly(c, '#34508c', [[34, 214], [52, 186 + h], [78, 180 + h], [86, 214]]); stroke(c, '#c8a050', [[53, 188 + h], [77, 183 + h]], 3);
  }, { outline: true });
}

function legacy(A) {
  // first: Istanbul at lamp-lighting
  const skyA = A.image(A.bake('c20_old_istanbul', W, H, c => {
    wash(c, ['#141a4c', '#3c3070', '#94507c', '#e88464', '#ffc47c'], 0, 150);
    const r = rnd(29);
    for (let i = 0; i < 70; i++) rect(c, '#fff0d8', r() * W, r() * r() * 80, 1, 1);
    const dusk = ['#3c2860', '#a05478', '#f09878'];
    cloud(c, 96, 74, 1.1, dusk, 3); cloud(c, 388, 56, 1.3, dusk, 8);
    poly(c, '#4c3668', curve([[-10, 150], [60, 122], [150, 134], [250, 100], [340, 112], [420, 124], [490, 112], [490, 160], [-10, 160]]));
    mosque(c, 300, 128, 1.04, '#8a6488', '#342c5c', '#e8a890', [-52, 52, -34, 34]);
    mosque(c, 436, 134, 0.6, '#785880', '#302854', '#c89088');
    mosque(c, 186, 142, 0.44, '#785880', '#302854', '#c89088');
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 132 + r() * 20; rect(c, ['#4a305c', '#5c3c64', '#3c2850'][i % 3], x, y, 14, 11); poly(c, '#24163c', [[x - 2, y + 1], [x + 7, y - 6], [x + 16, y + 1]]); if (i % 2) rect(c, '#ffd068', x + 5, y + 3, 3, 4); }
    wash(c, ['#d8786c', '#6a4478', '#241c4c', '#141030'], 154, H);
    for (let i = 0; i < 180; i++) { const d = r(); rect(c, d < 0.5 ? '#e89870' : '#1c1844', r() * W, 156 + d * d * 108, 3 + d * 24, 1); }
  }));
  const boats = A.live((c, f) => {
    for (const [x0, y, s, sp] of [[210, 170, 0.6, 0.35], [330, 196, 1, 0.55], [430, 178, 0.75, 0.2]]) {
      const x = ((x0 + f * sp) % 560) - 40, bob = Math.sin(f / 6 + x0) * 1.5 * s;
      poly(c, '#140c24', curve([[x - 40 * s, y - 10 * s + bob], [x - 18 * s, y - 2 + bob], [x + 20 * s, y - 2 + bob], [x + 42 * s, y - 12 * s + bob], [x + 24 * s, y + 6 * s + bob], [x - 22 * s, y + 6 * s + bob]], true, 4));
      stroke(c, '#d8a050', [[x - 32 * s, y - 5 * s + bob], [x + 34 * s, y - 6 * s + bob]], 1);
      blob(c, '#140c24', [[x - 6 * s, y + bob], [x - 4 * s, y - 20 * s + bob], [x + 5 * s, y - 20 * s + bob], [x + 7 * s, y + bob]]);
      oval(c, '#140c24', x, y - 24 * s + bob, 4 * s, 4 * s); rect(c, '#b42c34', x - 3 * s, y - 31 * s + bob, 6 * s, 4 * s);
      const sweep = Math.sin(f / 4 + x0) * 10 * s;
      stroke(c, '#140c24', [[x, y - 12 * s + bob], [x + sweep - 8 * s, y + 9 * s + bob]], 2);
      for (let i = 0; i < 4; i++) rect(c, '#f4b490', x - (34 + i * 9) * s, y + 7 * s + i + bob, 9 * s, 1);
    }
    for (let i = 0; i < 26; i++) {       // lamps coming on across the hill, and in the water
      const r = rnd(i + 90), x = r() * W, y = 138 + r() * 14;
      if ((f + i * 7) % 23 < 20) { rect(c, '#ffe490', x, y, 2, 2); rect(c, '#e8a860', x - 1 + Math.sin(f / 3 + i) * 2, 160 + (i % 7) * 6, 4, 1); }
    }
    for (let i = 0; i < 4; i++) bird(c, ((i * 140 + f * 1.1) % 540) - 30, 52 + (i * 19) % 40, 0.7, f, i, '#1c1438');
  });
  const manA = A.image(effendi(A, [0, 0, 0]), 30, 74);
  const railA = A.image(A.bake('c20_old_quay', W, 40, c => {
    rect(c, '#4a3458', 0, 14, W, 26); rect(c, '#94708c', 0, 14, W, 4);
    for (let x = 0; x < W; x += 46) rect(c, '#2c1c40', x, 18, 2, 22);
  }, { outline: true }), 0, 228);
  // then: Beijing, after the last emperor and the last examination
  const skyB = A.image(A.bake('c20_old_beijing', W, H, c => {
    wash(c, ['#2c2450', '#6c4068', '#c4685c', '#f4a054', '#ffd478'], 0, 140);
    wash(c, ['#c88c6c', '#94625c'], 140, 184);
    const amber = ['#5c3460', '#c46464', '#ffb070'];
    cloud(c, 80, 40, 1.2, amber, 13); cloud(c, 420, 72, 1.1, amber, 21); cloud(c, 232, 98, 0.7, amber, 27);
    poly(c, '#7c5074', curve([[-10, 122], [70, 96], [160, 112], [260, 90], [360, 108], [490, 88], [490, 132], [-10, 132]]));
    // the palace roofs, hall behind hall
    const hall = (x, y, w, h) => {
      rect(c, '#e8d8c0', x - 8, y + h, w + 16, 5); rect(c, '#9a2c30', x + 4, y, w - 8, h);
      for (let i = x + 10; i < x + w - 8; i += 12) rect(c, '#5c1824', i, y + 3, 5, h - 3);
      eaves(c, x, y + 3, w, h * 0.7, '#e0a030', '#a86820');
      rect(c, '#9a2c30', x + w * 0.2, y - h * 1.1, w * 0.6, h * 0.5);
      eaves(c, x + w * 0.14, y - h * 0.6, w * 0.72, h * 0.6, '#e0a030', '#a86820');
    };
    rect(c, '#8a2c34', -4, 128, 488, 12); eaves(c, -10, 131, 500, 7, '#c8882c', '#8a5820');
    hall(4, 112, 70, 13); hall(372, 110, 96, 16); hall(104, 108, 128, 21);
    // the empty walk of the examination hall
    wash(c, ['#a87460', '#6c4648', '#2c1c30'], 138, H);
    poly(c, '#c49878', [[158, 140], [178, 140], [356, H], [-20, H]]);
    for (let z = 1; z < 12; z *= 1.22) rect(c, '#94705c', 168 - 160 / z, 128 + 92 / z, 320 / z, 1);
    for (let i = -4; i <= 4; i++) stroke(c, '#94705c', [[168 + i * 2, 141], [168 + i * 52, H]], 1);
  }));
  let low = 0;
  const flag = A.live((c, f) => {
    // the dragon flag of the Qing, coming down the pole
    const x = 262, y = 36 + low * 62;
    stroke(c, '#3a2030', [[x, 150], [x, 32]], 3); oval(c, '#ffd860', x, 32, 3, 3);
    const wave = i => Math.sin(f / 3 + i) * (3 - low * 1.5);
    const top = [0, 1, 2, 3].map(i => [x + 1 + i * 15, y + (i ? wave(i) + i : 0)]);
    const pts = [...top, ...top.map(([a, b]) => [a, b + 28]).reverse()];
    poly(c, INK, pts.map(([a, b]) => [a + 1, b + 2])); poly(c, '#f4c430', pts);
    stroke(c, '#2c5c9c', curve([[x + 7, y + 20 + wave(0)], [x + 13, y + 9 + wave(1)], [x + 23, y + 20 + wave(1)], [x + 31, y + 12 + wave(2)], [x + 39, y + 17 + wave(3)]]), 4, 2);
    oval(c, '#2c5c9c', x + 8, y + 18 + wave(0), 4, 3); rect(c, '#fff8e0', x + 7, y + 16 + wave(0), 2, 2);
    for (const [i, a] of [[1, 13], [2, 31]]) stroke(c, '#2c5c9c', [[x + a, y + 15 + wave(i)], [x + a - 3, y + 22 + wave(i)], [x + a + 1, y + 23 + wave(i)]], 2, 1);
    for (const d of [-2, 3]) stroke(c, '#2c5c9c', [[x + 8, y + 16 + wave(0)], [x + 8 + d, y + 9 + wave(0)]], 1);
    oval(c, '#c8323c', x + 37, y + 8 + wave(3), 3, 3);
  });
  const ruins = A.image(A.bake('c20_old_cells', W, H, c => cellRows(c, 168, 128, [7, 5, 3.6, 2.7, 2, 1.45, 1.05], true), { outline: '#2c1828' }));
  const wind = A.live((c, f) => {
    for (let i = 0; i < 12; i++) bird(c, ((i * 47 + f * (0.9 + (i % 4) * 0.15)) % 540) - 30, 34 + (i * 13) % 56 + Math.sin(f / 7 + i) * 3, 0.6, f, i, '#241838');
    const r = rnd(8);
    for (let i = 0; i < 26; i++) {        // dry leaves on the wind
      const x2 = (r() * 560 + f * (2 + r() * 3)) % 540 - 30, y2 = (r() * 270 + f * (0.8 + r())) % 270;
      rect(c, ['#e8a040', '#c4602c', '#a8803c'][i % 3], x2, y2 + Math.sin(f / 4 + i) * 4, (f + i) % 6 < 3 ? 3 : 2, 2);
    }
  });
  const manB = A.image(elder(A, [0, 0, 0]), 290, 74);
  let since = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && since < 0) since = t;
      const k = since < 0 ? 0 : clamp01((t - since) / 900);
      low = since < 0 ? 0 : clamp01((t - since - 900) / 3600);
      for (const o of [skyA, boats, manA, railA]) o.setAlpha(1 - clamp01(k * 2 - 1));
      for (const o of [skyB, ruins, flag, wind, manB]) o.setAlpha(clamp01(k * 2));
      const [, blink, sway] = talkFace(t, false, 3);
      manA.setTexture(effendi(A, [0, blink, sway])).setPosition(30, 74 + Math.sin(t / 1000) * 1.2);
      manB.setTexture(elder(A, [0, blink, sway])).setPosition(290 + 30 * (1 - ease(k)), 74 + Math.sin(t / 1100) * 1.2);
      if (since < 0) zoomTo(A, 1.12 - 0.1 * ease(t / 8000), 300, 110);
      else zoomTo(A, 1.02 + 0.07 * ease((t - since) / 8000), 220, 110);
    }
  };
}

// ---------------------------------------------------------------- ending 2: the marble boat

function garden(A) {
  A.image(A.bake('c20_garden_bg', W, H, c => {
    wash(c, ['#060a24', '#10204a', '#224470', '#4c7894'], 0, 132);
    const r = rnd(52);
    for (let i = 0; i < 210; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8ca0d8', r() * W, r() * r() * 120, r() > 0.94 ? 2 : 1, 1);
    const night = ['#101c44', '#243a62', '#4c709a'];
    cloud(c, 170, 100, 1, night, 6); cloud(c, 446, 96, 1.2, night, 11);
    oval(c, '#f4f0d4', 56, 40, 19, 19); oval(c, '#d8d4b8', 50, 36, 4, 4); oval(c, '#d8d4b8', 63, 47, 3, 3);
    // Longevity Hill and the tower on its shoulder
    poly(c, '#132c40', curve([[-20, 134], [40, 108], [96, 88], [146, 84], [190, 104], [250, 126], [300, 134]]));
    rect(c, '#2c3450', 96, 80, 56, 10);
    for (let i = 0; i < 4; i++) { const w = 34 - i * 6; rect(c, '#384060', 124 - w / 2, 70 - i * 11, w, 11); for (let x = 124 - w / 2 + 4; x < 124 + w / 2 - 3; x += 7) rect(c, '#ffc870', x, 73 - i * 11, 2, 4); eaves(c, 124 - w / 2 - 4, 71 - i * 11, w + 8, 6, '#0c1830', '#4c6890'); }
    rect(c, '#e8c060', 123, 26, 2, 8);
    poly(c, '#10263a', curve([[300, 134], [360, 122], [420, 126], [490, 112], [490, 136], [300, 136]]));
    for (const x of [30, 60, 170, 330, 396, 452]) { rect(c, '#202c48', x, 124, 22, 9); eaves(c, x - 2, 126, 26, 6, '#0a1428', '#3c5880'); rect(c, '#ffc870', x + 8, 126, 3, 4); }
    wash(c, ['#4a7494', '#1c3c68', '#0c1c40', '#08122c'], 132, H);
    for (let i = 0; i < 190; i++) { const d = r(); rect(c, d < 0.5 ? '#5c88ac' : '#061028', r() * W, 134 + d * d * 80, 3 + d * 24, 1); }
  }));
  const boat = A.bake('c20_garden_boat', 270, 130, c => {
    // the stone hull
    const hull = [[6, 92], [30, 90], [240, 90], [266, 82], [252, 112], [232, 122], [34, 122], [14, 110]];
    poly(c, '#aebcd4', hull);
    onto(c, () => {
      poly(c, '#7888a8', [[0, 108], [270, 102], [270, 130], [0, 130]]);
      for (let x = 20; x < 260; x += 24) stroke(c, '#66769a', [[x, 94], [x - 3, 122]], 1);
      stroke(c, '#66769a', [[0, 108], [270, 104]], 1);
    });
    rect(c, '#e4ecf8', 24, 88, 218, 4);
    for (let x = 30; x < 240; x += 9) rect(c, '#d4dcee', x, 80, 3, 9);
    rect(c, '#eef4fc', 28, 78, 214, 3);
    // the paddle wheel that has never turned
    oval(c, '#8494b4', 214, 106, 24, 17); oval(c, '#c8d4e8', 214, 106, 20, 14); oval(c, '#54648c', 214, 106, 15, 10);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 8; stroke(c, '#dce4f4', [[214 - Math.cos(a) * 17, 106 - Math.sin(a) * 12], [214 + Math.cos(a) * 17, 106 + Math.sin(a) * 12]], 2); }
    oval(c, '#eef4fc', 214, 106, 4, 3);
    // two storeys of arches under tiled roofs
    const storey = (x0, x1, top, h, step) => {
      rect(c, '#d8e0f0', x0, top, x1 - x0, h); rect(c, '#a8b4d0', x1 - 14, top, 14, h);
      for (let x = x0 + 5; x < x1 - step + 6; x += step) {
        rect(c, '#2c2c50', x, top + 7, step - 7, h - 9); oval(c, '#2c2c50', x + (step - 7) / 2, top + 8, (step - 7) / 2, 5);
        rect(c, '#ffc060', x + 2, top + 9, step - 11, h - 13); oval(c, '#ffc060', x + (step - 7) / 2, top + 9, (step - 11) / 2, 3);
        rect(c, '#7a5468', x + (step - 7) / 2, top + 5, 1, h - 9);
        rect(c, ['#3c8c9c', '#b05468', '#5ca070'][(x | 0) % 3], x + 2, top + 9, step - 11, 4);
      }
      rect(c, '#f4f8ff', x0, top, x1 - x0, 2);
    };
    storey(46, 224, 52, 27, 22);
    eaves(c, 38, 56, 194, 13, '#33486c', '#6c8cb8');
    storey(76, 190, 22, 22, 19);
    eaves(c, 66, 26, 134, 14, '#33486c', '#6c8cb8');
    rect(c, '#d8e0f0', 118, 6, 30, 7); eaves(c, 110, 9, 46, 8, '#33486c', '#6c8cb8');
    for (const x of [44, 225]) { stroke(c, '#33486c', [[x, 78], [x, 56]], 3); }
  }, { outline: '#101430' });
  const CX = 372, CY = 66;
  let now = 0;
  A.live((c, f) => {
    // the boat's lamps and pale hull broken up on the water
    for (let i = 0; i < 18; i++) {
      const y = 182 + i * 2.4, sway = Math.sin(f / 4 + i * 1.3) * (2 + i * 0.35);
      rect(c, i % 2 ? '#8ca4cc' : '#54709c', 52 + sway + i * 1.6, y, 214 - i * 5, 1);
      if (i % 2) for (let x = 90; x < 250; x += 22) rect(c, '#ffc060', x + sway * 1.6, y, 7 - i / 4, 1);
    }
    const gone = ease((now - 900) / 1700), open = (1 - gone) * 0.9;
    riftTear(c, -f, CX, CY, open);
    if (open > 0.05) for (let i = 0; i < 16; i++) { const y = 138 + i * 4, w = (44 - i * 2 + Math.sin(f / 2 + i) * 10) * open; rect(c, i % 2 ? '#b080f0' : '#f0d8ff', CX - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, w, 1); }
    const k = (now - 2600) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (50 + (i * 37) % 100), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  A.image(boat, 34, 58);
  // lotus leaves, the white marble rail and the shore the heroes stand on
  A.image(A.bake('c20_garden_shore', W, H, c => {
    const r = rnd(61);
    for (let i = 0; i < 34; i++) {
      const x = i % 2 ? 300 + r() * 180 : r() * 70, y = 180 + r() * 20, w = 8 + r() * 11;
      oval(c, '#14483c', x, y, w, w * 0.3); oval(c, '#24705c', x - 1, y - 1, w * 0.75, w * 0.2);
      if (i % 9 === 3) { stroke(c, '#24705c', [[x, y], [x + 1, y - 13]], 2); blob(c, '#e88cac', [[x - 5, y - 14], [x - 2, y - 21], [x + 1, y - 16], [x + 4, y - 21], [x + 7, y - 14], [x + 1, y - 11]]); }
    }
    rect(c, '#343c60', 0, 204, W, 66); rect(c, '#5a688c', 0, 204, W, 3);
    for (let y = 214, s = 9; y < 270; y += s, s *= 1.3) rect(c, '#202648', 0, y, W, 1);
    for (let i = -10; i <= 10; i++) stroke(c, '#202648', [[240 + i * 34, 207], [240 + i * 66, H]], 1);
    for (let x = 6; x < W; x += 52) {
      rect(c, '#b8c4dc', x, 190, 8, 18); rect(c, '#7c8aac', x + 5, 190, 3, 18); oval(c, '#d4deef', x + 4, 188, 5, 4);
      rect(c, '#a0acc8', x + 8, 195, 44, 3); rect(c, '#7c8aac', x + 24, 198, 8, 10);
    }
  }, { outline: '#0c1028' }));
  A.image(A.bake('c20_garden_willow', W, H, c => {
    stroke(c, '#0c1428', curve([[486, 230], [462, 120], [470, 40], [440, -4]]), 22, 9);
    stroke(c, '#0c1428', curve([[466, 60], [418, 14], [380, -6]]), 9, 3);
    for (const [x0, x1, n] of [[398, 490, 26], [-8, 32, 9]]) {       // the crowns the strands hang from
      const r = rnd(x1);
      for (let i = 0; i < n; i++) oval(c, i % 3 ? '#12283c' : '#1c4050', x0 + r() * (x1 - x0), -4 + r() * 16, 9 + r() * 9, 5 + r() * 5);
    }
  }));
  A.live((c, f) => {
    for (let i = 0; i < 30; i++) {      // willow strands stirring
      const R = rnd(i + 11), left = i % 5 === 0;
      const x = left ? 2 + R() * 24 : 414 + R() * 66, y = 2 + R() * 10, len = left ? 40 + R() * 40 : 60 + R() * 90;
      const s = Math.sin(f / 8 + i * 0.7) * 6, pts = curve([[x, y], [x + s * 0.3, y + len * 0.4], [x + s - 3, y + len * 0.75], [x + s * 1.6 - 5, y + len]]);
      stroke(c, '#12283c', pts, 2, 1);
      for (let k = 3; k < pts.length; k += 2) stroke(c, k % 4 ? '#1c4050' : '#2c5c64', [pts[k], [pts[k][0] - 4, pts[k][1] + 6]], 2, 1);
    }
    for (let i = 0; i < 14; i++) {      // fireflies
      const R = rnd(i + 3), x = R() * W + Math.sin(f / 9 + i) * 14, y = 140 + R() * 70 + Math.cos(f / 11 + i * 2) * 8;
      if ((f + i * 5) % 16 < 10) { rect(c, '#e8ff9c', x, y, 2, 2); }
    }
  });
  const party = heroParty(A, { light: '#c8e0ff', ground: 222 });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2600) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(450, 0.007); }
      zoomTo(A, 1 + 0.1 * ease(t / 6000), 190, 110);
    }
  };
}

// ---------------------------------------------------------------- the opening over Blender worlds (tools/blender_cutscene/rift/ch20.py)
// The drawn shots above stay as the backup when a picture sheet does not load.

const slide = (from, to, k) => Math.round(from + (to - from) * k);
const CUT = 2600;      // each place is seen on its own first, then the person comes in

// Someone comes in only once the caption box is up, because it hides their hands. Returns 0 to 1.
function entrance() {
  let from = 0;
  return (t, say, after) => {
    if (!from && t >= after && (say.talking || t > 4000)) from = t || 1;
    return from ? ease((t - from) / 900) : 0;
  };
}

function examFilm(A) {
  const list = reel(A, 'c20_list'), cells = reel(A, 'c20_exam').setVisible(false), night = reel(A, 'c20_taiping').setVisible(false), cam = A.scene.cameras.main;
  const man = A.image(candidate(A, [0, 0, 0], 0), 490, 74).setTint(0xffe0c0, 0xd0b0b8, 0xe8b8a0, 0xa088a0);      // the low sun is on the left
  const come = entrance();
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; list.setVisible(false); cells.setVisible(false); man.setVisible(false); night.setVisible(true); cam.flash(260, 190, 205, 255); }
      if (since) { night.show(beatOf(t - since)); return; }
      const wide = t >= CUT;
      list.setVisible(!wide).show(beatOf(t)); cells.setVisible(wide).show(beatOf(t)); man.setVisible(wide);
      man.setTexture(candidate(A, [0, ...talkFace(t, false, 0).slice(1)], 0)).setPosition(slide(490, 286, come(t, say, CUT)), Math.round(74 + Math.sin(t / 1100)));
    }
  };
}

function windowFilm(A) {
  const strait = reel(A, 'c20_windownear'), room = reel(A, 'c20_window').setVisible(false), yard = reel(A, 'c20_yard').setVisible(false), cam = A.scene.cameras.main;
  const man = A.image(sultan(A, [0, 0, 0], 0), -190, 74).setTint(0xd0a8b0, 0xffdcb8, 0x9c80a0, 0xd8a898);      // sunset through the arch
  const come = entrance();
  let since = 0;
  return {
    tick(t, say) {
      const face = set => sultan(A, [0, ...talkFace(t, false, 1).slice(1)], set), bob = Math.round(74 + Math.sin(t / 1000));
      if (say.line > 0 && !since) { since = t || 1; strait.setVisible(false); room.setVisible(false); yard.setVisible(true); man.setTint(0xe8e0d8, 0xfffaf0, 0xc0b4b8, 0xe8d8c8); cam.flash(260, 255, 244, 214); }
      if (since) { yard.show(beatOf(t - since)); man.setVisible(true).setTexture(face(1)).setPosition(slide(-190, 0, ease((t - since - 500) / 900)), bob); return; }
      const wide = t >= CUT;
      strait.setVisible(!wide).show(beatOf(t)); room.setVisible(wide).show(beatOf(t)); man.setVisible(wide);
      man.setTexture(face(0)).setPosition(slide(-190, 14, come(t, say, CUT)), bob);
    }
  };
}

function pyramidsFilm(A) {
  const charge = reel(A, 'c20_nilenear'), field = reel(A, 'c20_nile').setVisible(false);
  const man = A.image(scholar(A, [0, 0, 0]), 490, 74).setTint(0xf0e4d8, 0xfffaf0, 0xc8b0a8, 0xe8d4c0);      // high sun on his right
  const come = entrance();
  return {
    tick(t, say) {
      const wide = t >= CUT;
      charge.setVisible(!wide).show(beatOf(t)); field.setVisible(wide).show(beatOf(t)); man.setVisible(wide);
      man.setTexture(scholar(A, [0, ...talkFace(t, false, 2).slice(1)])).setPosition(slide(490, 308, come(t, say, CUT)), Math.round(74 + Math.sin(t / 900)));
    }
  };
}

function gateFilm(A) {
  const court = reel(A, 'c20_gate'), rift = riftOver(A, 'c20_gaterift', 0xe0c4ec), DUSK = 2300;      // the quiet court first, then the tear
  rift.back.setVisible(false);
  return {
    tick(t) {
      court.setVisible(t < DUSK).show(beatOf(t));
      if (t >= DUSK) rift.tick(t - DUSK);
    }
  };
}

export default {
  exam: withReels(['c20_list', 'c20_exam', 'c20_taiping'], examFilm, exam),
  window: withReels(['c20_windownear', 'c20_window', 'c20_yard'], windowFilm, window_),
  pyramids: withReels(['c20_nilenear', 'c20_nile'], pyramidsFilm, pyramids),
  gate: withReels(['c20_gate', 'c20_gaterift', 'c16_sparks'], gateFilm, gate),
  legacy, garden
};
