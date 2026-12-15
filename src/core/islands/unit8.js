import { TILE } from '../tiles.js';
import { grid, homeGate, topic, O } from '../islandkit.js';
import { pen, road, paintLand, scatter, noise, rnd } from './unit6.js';

const STONE = ['#d8d4c8', '#aaa69c', '#74716c'];
const WOODS = ['#9a744e', '#6e4e36', '#422e24'];
const SACK = ['#cdb88a', '#a8936a', '#75654a'];
const IRON = ['#7a808a', '#4c525c', '#2c303a'];
const RED = ['#e0604a', '#b0342c', '#701e1e'];

// A house with its roof blown off. 80 x 68.
function ruin(k) {
  const { P, box, bricks, line } = pen(k);
  k.shadow(6, 62, 70, 6, 0.45);
  const wall = (x, w, tops) => {
    tops.forEach((t, i) => {
      const sx = x + i * w;
      P(O, sx - 1, t - 1, w + 2, 65 - t);
      bricks(sx, t, w, 63 - t, '#96746a', '#64484a', '#a88478'); P('#c4a89a', sx, t, w, 2);
    });
  };
  wall(8, 6, [12, 8, 16, 26, 36, 40]);
  wall(44, 6, [44, 40, 32, 22, 18, 30]);
  for (const [x, y] of [[13, 22], [13, 44], [58, 36]]) { P(O, x, y, 9, 12); P('#1c1420', x + 1, y + 1, 7, 10); P(WOODS[1], x - 1, y + 12, 11, 2); }
  line(20, 14, 46, 42, O, 5); line(20, 15, 46, 42, WOODS[1], 3);
  line(62, 16, 40, 58, O, 4); line(62, 17, 41, 58, WOODS[2], 2);
  for (const [x, y, w] of [[28, 56, 11], [37, 59, 9], [2, 58, 9], [68, 57, 10], [46, 55, 7], [22, 61, 8]]) box(x, y, w, 7, STONE);
}

// The hall of the peace talks, its pediment split. 112 x 82.
function peaceHall(k) {
  const { P, box, line } = pen(k);
  k.shadow(8, 76, 100, 6, 0.45);
  box(4, 70, 104, 11, STONE); box(8, 66, 96, 6, STONE);
  P(O, 13, 30, 86, 37); P('#4a3a4a', 14, 31, 84, 35);
  for (const x of [24, 48, 74]) { P(O, x, 34, 14, 22); P('#e8b86a', x + 1, 35, 12, 20); P('#ffe0a0', x + 3, 36, 4, 16); P('#8a5a3a', x + 6, 35, 2, 20); }
  for (const [x, t] of [[12, 30], [36, 30], [66, 30], [90, 46]]) {
    box(x, t, 10, 67 - t, STONE); P(STONE[2], x + 4, t + 3, 1, 62 - t); box(x - 2, t - 2, 14, 5, STONE);
  }
  box(84, 62, 18, 8, STONE);   // the fallen top of the last column
  box(8, 22, 96, 9, STONE);
  for (let i = 0; i < 18; i++) {
    const w = 10 + i * 5, x = 56 - (w >> 1);
    P(O, x - 1, 4 + i, w + 2, 1); P(STONE[1], x, 4 + i, w, 1); P(STONE[0], x, 4 + i, 3, 1); P(STONE[2], x + w - 8, 4 + i, 8, 1);
  }
  P(O, 44, 12, 24, 9); P('#4a3a4a', 45, 13, 22, 7); P('#d0b060', 53, 14, 6, 5);
  let x = 66;
  for (let y = 4; y < 31; y += 2) { x += Math.round(rnd(y, 7, 7) * 5) - 2; P('#1c1420', x, y, 2, 3); }
  k.L(56, 48, 44, [255, 200, 120], 0.7);
}

// The long table, with the treaty torn across it. 56 x 24.
function table(k) {
  const { P, box, line } = pen(k);
  k.shadow(3, 20, 50, 3, 0.4);
  for (const x of [5, 46]) box(x, 11, 5, 12, WOODS);
  box(2, 5, 52, 10, ['#3f8a6a', '#2e6a52', '#1e4a3a']); P(WOODS[0], 3, 13, 50, 2);
  P(O, 14, 2, 13, 10); P('#f4ead0', 15, 3, 11, 8); P('#8a8070', 16, 5, 8, 1); P('#8a8070', 16, 7, 7, 1);
  P(O, 29, 4, 12, 10); P('#f4ead0', 30, 5, 10, 8); P('#8a8070', 32, 7, 6, 1); P('#8a8070', 31, 9, 7, 1); P(RED[1], 36, 10, 3, 3);
  for (const [x, y] of [[26, 3], [27, 6], [28, 8], [29, 11]]) P('#2e6a52', x, y, 2, 2);
  box(44, 2, 6, 7, IRON); line(47, 2, 51, 0, '#f4ead0');
}

function sandbags(k) {
  const { P, ball } = pen(k);
  k.shadow(2, 15, 44, 3, 0.4);
  for (const [x, y] of [[7, 12], [18, 12], [29, 12], [40, 12], [12, 6], [23, 6], [34, 6]]) { ball(x, y, 6, 3, SACK); P(SACK[2], x - 1, y - 2, 1, 4); }
}

function wire(k) {
  const { P, line, box } = pen(k);
  k.shadow(2, 17, 40, 2, 0.3);
  for (const x of [3, 21, 39]) { line(x - 2, 4, x + 2, 18, O, 4); line(x - 1, 5, x + 2, 17, WOODS[1], 2); }
  for (const [y, f] of [[7, 0], [13, 3]]) {
    for (let x = 1; x < 43; x++) { const yy = y + Math.round(Math.sin((x + f) / 3) * 2); P('#20202a', x, yy + 1); P('#c4ccd8', x, yy); if (x % 7 === f) { P('#c4ccd8', x, yy - 2, 1, 5); P('#20202a', x - 1, yy, 3, 1); } }
  }
}

function deadTree(k) {
  const { P, line } = pen(k);
  k.shadow(8, 46, 20, 4, 0.4);
  const limb = (a, b, c, d, w) => { line(a - 1, b, c - 1, d, O, w + 2); line(a, b, c, d, '#4e3a34', w); line(a, b, c, d, '#7a5e50', 1); };
  limb(15, 47, 14, 22, 6); limb(15, 24, 6, 12, 3); limb(16, 30, 27, 17, 3); limb(14, 23, 17, 3, 3);
  limb(7, 14, 2, 10, 1); limb(8, 15, 8, 4, 1); limb(25, 19, 31, 16, 1); limb(24, 20, 23, 8, 1); limb(16, 10, 23, 2, 1);
  P('#2a1c1c', 14, 36, 3, 6);
}

// A field gun gone quiet. 52 x 34.
function gun(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(4, 29, 44, 4, 0.45);
  line(4, 30, 22, 22, O, 7); line(4, 30, 22, 22, '#4e5a3a', 5);
  line(20, 18, 44, 6, O, 9); line(20, 18, 44, 6, IRON[1], 7); line(20, 18, 44, 5, IRON[0], 2);
  P(O, 43, 3, 7, 10); P(IRON[1], 44, 4, 5, 8); P('#0a0a10', 46, 6, 3, 4);
  box(16, 9, 9, 20, ['#8a9a62', '#62724a', '#404c34']);
  ball(26, 23, 10, 10, WOODS); ball(26, 23, 7, 7, ['#33282a', '#33282a', '#33282a'], null);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(26, 23, Math.round(26 + Math.cos(a) * 7), Math.round(23 + Math.sin(a) * 7), WOODS[0]); }
  ball(26, 23, 2, 2, IRON);
}

// Flags raised over the colonies, and a speaker's platform. 84 x 66.
function rising(k) {
  const { P, box, line } = pen(k);
  k.shadow(6, 60, 72, 5, 0.4);
  for (const [x, top, set, mark] of [[12, 2, ['#f0a050', '#d87828', '#9a5018'], '#f4ead0'], [40, 8, ['#60b060', '#34843e', '#205a2a'], '#f4ead0'], [66, 0, RED, '#f4d060']]) {
    line(x, top, x, 52, O, 3); P(WOODS[0], x + 1, top + 1, 1, 50 - top);
    for (let i = 0; i < 16; i++) { const y = top + 2 + Math.round(Math.sin(i / 3) * 2); P(O, x + 2 + i, y, 1, 14); P(set[i % 10 < 4 ? 0 : i % 10 < 7 ? 1 : 2], x + 2 + i, y + 1, 1, 12); }
    box(x + 7, top + 6, 5, 5, [mark, mark, mark]);
    P('#f4d060', x, top - 1, 3, 3);
  }
  box(4, 46, 76, 8, WOODS); box(8, 52, 8, 12, WOODS); box(68, 52, 8, 12, WOODS);
  P(O, 16, 54, 52, 9); P('#f4ead0', 17, 55, 50, 7); for (let x = 20; x < 62; x += 6) P('#8a3a2a', x, 57, 4, 3);
}

// A spinning wheel. 34 x 30.
function charkha(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(3, 25, 30, 3, 0.4);
  box(2, 22, 30, 5, WOODS);
  ball(12, 13, 10, 10, ['#c8985e', '#9a6e44', '#6a482e'], O); ball(12, 13, 8, 8, ['#4a4048', '#4a4048', '#4a4048'], null);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(12, 13, Math.round(12 + Math.cos(a) * 8), Math.round(13 + Math.sin(a) * 8), '#c8985e'); }
  ball(12, 13, 2, 2, WOODS);
  box(26, 14, 4, 9, WOODS); line(13, 4, 28, 15, '#f4f1e8'); P('#f4f1e8', 24, 16, 8, 3);
}

// The unfinished era: broken columns inside a scaffold, lost in mist. 76 x 76.
function unbuilt(k) {
  const { P, box, line } = pen(k);
  k.shadow(6, 68, 66, 6, 0.4);
  box(6, 62, 64, 11, STONE);
  box(14, 26, 12, 38, STONE); box(32, 40, 12, 24, STONE); box(50, 14, 12, 50, STONE); box(47, 10, 18, 6, STONE);
  for (const x of [4, 29, 70]) { line(x, 6, x, 66, O, 3); P('#b08a58', x + 1, 7, 1, 58); }
  for (const y of [22, 44]) { box(1, y, 74, 4, ['#d8b47a', '#a8845a', '#70563a']); }
  line(6, 44, 29, 24, WOODS[1], 2); line(31, 66, 68, 46, WOODS[1], 2); line(70, 22, 50, 6, WOODS[1], 2);
  for (const [y, h, a, dx] of [[50, 8, 0.45, 0], [58, 10, 0.6, 3], [34, 5, 0.3, 6], [66, 8, 0.45, -2], [14, 4, 0.22, 10]]) {
    P(`rgba(200,205,235,${a})`, 6 + dx, y, 62, h); P(`rgba(200,205,235,${a / 2})`, dx < 0 ? 0 : dx, y + 2, 76 - Math.abs(dx) * 2, Math.max(2, h - 4));
  }
}

// Field markers among the poppies. 52 x 34.
function memorial(k) {
  const { P, box } = pen(k);
  for (const [x, y] of [[8, 8], [24, 4], [40, 9], [16, 18], [33, 17]]) {
    k.shadow(x + 1, y + 13, 9, 2, 0.4);
    box(x + 1, y, 5, 15, ['#ffffff', '#e8e4d8', '#aca89c']); box(x - 2, y + 3, 11, 5, ['#ffffff', '#e8e4d8', '#aca89c']);
  }
  for (let i = 0; i < 22; i++) { const x = 2 + Math.floor(rnd(i, 1, 9) * 48), y = 20 + Math.floor(rnd(i, 2, 9) * 12); P('#3f6a35', x + 1, y + 2, 1, 2); P('#e02c30', x, y, 3, 2); P('#2a0a10', x + 1, y, 1, 1); }
}

export default function unit8() {
  const COLS = 30, ROWS = 26;
  const map = grid(COLS, ROWS).done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[170, 290], [198, 272], [204, 244], [208, 220], [232, 210], [272, 206], [318, 218], [356, 222], [392, 210], [402, 192]],
    [[232, 210], [200, 180], [200, 152]]);
  // The trench: a zigzag across the island with a plank crossing on the road.
  const LINE = [[16, 214], [62, 240], [106, 218], [150, 244], [204, 236], [252, 260], [296, 246]];
  const trenchY = x => {
    for (let i = 1; i < LINE.length; i++) if (x <= LINE[i][0]) { const [a, b] = LINE[i - 1], [c, d] = LINE[i]; return x < a ? null : b + (d - b) * (x - a) / (c - a); }
    return null;
  };
  const colorAt = (x, y) => {
    const d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 3, ty = trenchY(x);
    const n = noise(x, y, 24, 51) * 0.7 + noise(x, y, 7, 52) * 0.3;
    if (ty !== null) {
      const t = y - ty;
      if (d < 14 && t > -15 && t < 15) return x % 6 === 0 ? '#3a2820' : t < -12 || t > 12 ? '#5a4030' : (x % 12 < 6) ? '#a47c54' : '#8e6a48';
      if (t >= -11 && t <= 10) {
        if (t < -9) return '#241a20';
        if (t < -2) return x % 9 < 2 ? '#3a2820' : (y % 3 ? '#76553a' : '#5c402e');   // the far wall, shored with boards
        if (t < 8) return y % 4 === 0 || (x + (y >> 2) * 5) % 17 === 0 ? '#2e2024' : '#4c3830';
        return '#2a1e22';
      }
      if (t >= -14 && t < -11) return '#a08a68';   // thrown up earth
      if (t > 10 && t <= 13) return '#8a7458';
    }
    if (d < 13) return (y % 5 === 0) ? '#3e2c26' : (y % 5 === 1) ? '#b08a62' : noise(x >> 3, y / 5 | 0, 1, 5) < 0.5 ? '#8e6c4c' : '#9c7854';   // duckboards
    if (d < 15) return '#3a2c28';
    if (n < 0.34) return '#514440';
    if (n < 0.5) return '#5c4c44';
    if (n < 0.64) return '#66564a';
    if (n < 0.74) return '#5e5c48';
    return '#546048';
  };
  const land = paintLand(map, colorAt);

  const ground = k => {
    const P = k.P;
    land(k);
    const busy = (x, y) => way(x, y) < 17 || (trenchY(x) !== null && Math.abs(y - trenchY(x)) < 17);
    scatter(map, 8, 41, (x, y, r) => {
      if (busy(x, y)) return;
      if (r < 0.14) { P('#362a2c', x, y, 3, 2); P('#8a7a6a', x, y + 2, 3, 1); }
      else if (r < 0.24) { P('#7a8456', x, y, 1, 3); P('#565e3e', x + 2, y + 1, 1, 2); }
      else if (r < 0.28 && (x > 250 || y < 120)) { P('#3f6a35', x + 1, y + 2, 1, 2); P('#d83034', x, y, 3, 2); }
    });
    // shell craters holding grey water
    for (const [cx, cy, rx] of [[96, 184, 15], [138, 130, 10], [118, 268, 11], [296, 300, 17], [318, 110, 9], [52, 196, 9]]) {
      const ry = Math.round(rx * 0.55);
      for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 4; x <= rx + 4; x++) {
        const q = (x / rx) ** 2 + (y / ry) ** 2, o = (x / (rx + 4)) ** 2 + (y / (ry + 3)) ** 2;
        if (q < 0.45) P((x + y * 3) % 11 === 0 ? '#c4d0e4' : y < -ry * 0.3 ? '#3c4660' : '#56688a', cx + x, cy + y);
        else if (q < 1) P(y < 0 ? '#2a1e22' : '#4a3a34', cx + x, cy + y);
        else if (o < 1) P(y < 0 ? '#9a8468' : '#3c302e', cx + x, cy + y);
      }
    }
    // the trench's posts
    for (let x = 24; x < 296; x += 18) { const y = trenchY(x); if (y === null || way(x, y) < 18) continue; P(O, x, Math.round(y) - 13, 5, 13); P('#9a744e', x + 1, Math.round(y) - 12, 2, 11); P('#c4a074', x + 1, Math.round(y) - 12, 3, 1); }
  };

  // The trench can only be crossed on the planks.
  const blocks = [];
  for (let x = 16; x < 296; x += 6) { const y = trenchY(x + 3); if (y !== null && (x + 6 <= 190 || x >= 218)) blocks.push([x, Math.round(y) - 7, 6, 14]); }

  return {
    name: 'Cold War and Decolonization', unit: 8, tex: 'u8', map,
    ground,
    blocks,
    shelves: [{ cx: 238, cy: 180, rx: 218, ry: 146 }, { cx: 286, cy: 228, rx: 156, ry: 112 }],
    light: { ambient: [0.62, 0.66, 0.8] },
    weather: 'rain',
    smoke: [[92, 104], [138, 128], [296, 296]],
    portals: {
      home: homeGate(170, 284),
      c22: topic(248, 200, '#8a6ad0', 'ch22-world-war-one')
    },
    props: [
      ['ruin', 80, 68, 100, 152, ruin, [64, 132, 74, 20]],
      ['hall', 112, 82, 208, 126, peaceHall, [156, 102, 104, 24]],
      ['table', 56, 24, 232, 154, table, [206, 142, 52, 11]],
      ['rising', 84, 66, 318, 150, rising, [282, 134, 74, 16]],
      ['wheel', 34, 30, 310, 184, charkha, [295, 174, 30, 9]],
      ['later', 76, 76, 394, 172, unbuilt, [360, 152, 68, 20]],
      ['grave', 52, 34, 360, 292, memorial, [338, 270, 46, 20]],
      ['gun', 52, 34, 98, 208, gun, [76, 194, 44, 14]],
      ['bags1', 48, 18, 160, 222, sandbags, [137, 212, 46, 9]],
      ['bags2', 48, 18, 286, 236, sandbags, [263, 226, 46, 9]],
      ['bags3', 48, 18, 60, 222, sandbags, [37, 212, 46, 9]],
      ['wire1', 44, 20, 66, 272, wire, [45, 264, 42, 8]],
      ['wire2', 44, 20, 248, 290, wire, [227, 282, 42, 8]],
      ['wire3', 44, 20, 344, 252, wire, [323, 244, 42, 8]],
      ['tree1', 34, 50, 44, 172, deadTree, [39, 166, 10, 6]],
      ['tree2', 34, 50, 152, 108, deadTree, [147, 102, 10, 6]],
      ['tree3', 34, 50, 412, 262, deadTree, [407, 256, 10, 6]],
      ['tree4', 34, 50, 284, 86, deadTree, [279, 80, 10, 6]],
      ['lamp1', 10, 30, 156, 170, k => k.lamp(1, 1), [153, 165, 6, 5]],
      ['lamp2', 10, 30, 290, 196, k => k.lamp(1, 1), [287, 191, 6, 5]],
      ['lamp3', 10, 30, 228, 276, k => k.lamp(1, 1), [225, 271, 6, 5]],
      ['crate', 12, 12, 92, 226, k => k.crate(1, 1), [87, 219, 10, 7]],
      ['sign', 14, 20, 226, 298, k => k.sign(1, 1), [223, 293, 8, 5]],
      ['notyet', 14, 20, 430, 208, k => k.sign(1, 1), [427, 203, 8, 5]]
    ],
    signs: [
      { x: 226, y: 302, name: 'Signpost', lines: ['UNIT 8: COLD WAR AND DECOLONIZATION', 'So far one chapter waits here: chapter 22, the First World War and what it shook loose.', 'The purple circle takes you back to Rift Island.'] },
      { x: 430, y: 212, name: 'Notice', lines: ['This part of the island is not ready yet.', 'Chapters 23 and 24 are still being built.'] },
      { x: 184, y: 140, name: 'Peace Conference Hall', plaque: true, lines: ['In 1919 the winners met near Paris to make peace. The treaty created the League of Nations.', 'The United States never joined it.'] },
      { x: 316, y: 164, name: 'Colonies Rise', plaque: true, lines: ['Colonial peoples gave soldiers and labor to the war.', 'Afterward protest grew, as with Gandhi in India and the 1919 revolt in Egypt.'] },
      { x: 100, y: 236, name: 'Field Gun', plaque: true, lines: ['Artillery and machine guns were so deadly that armies dug into trenches to survive.'] },
      { x: 160, y: 232, name: 'Trenches', plaque: true, lines: ['Miles of trenches ran across France. Neither side could break through.', 'Huge numbers died to gain small pieces of land.'] },
      { x: 360, y: 304, name: 'War Graves', plaque: true, lines: ['About 10 million soldiers are known to have died in the First World War, and about 20 million were wounded.'] }
    ],
    lights: [{ x: 248, y: 200, r: 50, col: [190, 170, 255], a: 0.5 }],
    people: [
      { name: 'Soldier', sprite: 'sepoy', x: 134, y: 190, talks: [
        ['The Western Front is one long trench from Belgium to Switzerland.', 'We move very little and dig very much.'],
        ['This is total war. It pulls in whole societies, not just armies.']
      ] },
      { name: 'Delegate', sprite: 'bernier', x: 272, y: 160, flip: true, talks: [
        ['The treaty of Versailles made a League of Nations to keep the peace.'],
        ['Self-determination means a people choosing its own government.', 'Many heard the promise. Not all of them were meant to.']
      ] },
      { name: 'Spinner', sprite: 'weaver', x: 340, y: 188, flip: true, talks: [
        ['Gandhi calls it satyagraha. Truth-force. Strong protest without violence.'],
        ['The Rowlatt Act of 1919 cut our rights, a free press among them.']
      ] },
      { name: 'Effendi', sprite: 'townsman', x: 384, y: 232, talks: [
        ['Egypt asked to send a delegation and was refused. Out of that came the Wafd Party.', "Its leader is Sa'd Zaghlul."],
        ['Lands ruled by Britain and France under the League are called mandates.']
      ] }
    ]
  };
}
