// What is on each island: Rift Island (the hub, with a portal for each AP
// World unit) and the unit islands (with a portal for each topic). Data and
// drawing only. core/islandart.js paints it, scenes/HubScene.js plays it.
//
// Coordinates are pixels on the island's own map. A portal is placed by its
// feet: cx (middle) and base (bottom). You step in from in front of it.

import { TILE } from './tiles.js';
import { grid, portal, lamp } from './islandkit.js';
import { clocktower, arena, memoryTree, tree as rimTree, waterfall, banner } from './crossroads.js';
import unit1 from './islands/unit1.js';
import unit2 from './islands/unit2.js';
import unit3 from './islands/unit3.js';
import unit4 from './islands/unit4.js';
import unit5 from './islands/unit5.js';
import unit6 from './islands/unit6.js';
import unit7 from './islands/unit7.js';
import unit8 from './islands/unit8.js';

// ---------- units ----------

export const UNITS = [
  { n: 1, name: 'The Global\nTapestry', color: '#c98a4a' },
  { n: 2, name: 'Networks of\nExchange', color: '#2fa6a0' },
  { n: 3, name: 'Land-Based\nEmpires', color: '#d8a020' },
  { n: 4, name: 'Transoceanic\nInterconnections', color: '#5a80e0' },
  { n: 5, name: 'Revolutions', color: '#c8465a' },
  { n: 6, name: 'Consequences of\nIndustrialization', color: '#d9722e' },
  { n: 7, name: 'Global\nConflict', color: '#7a9a3a' },
  { n: 8, name: 'Cold War and\nDecolonization', color: '#8a6ad0' },
  { n: 9, name: 'Globalization', color: '#2faa90' }
];
// Units with an island of their own, and the scene it is. The others list
// their chapters when you step into their portal.
export const UNIT_ISLANDS = { 1: 'Unit1', 2: 'Unit2', 3: 'Unit3', 4: 'Unit4', 5: 'Unit5', 6: 'Unit6', 7: 'Unit7', 8: 'Unit8' };

export const chapNo = m => { const k = /Chapter (\d+)/.exec(m.title || ''); return k ? +k[1] : (m.number || 99); };
// Three chapters to a unit, in book order. "unit" in index.json overrides it.
export const unitOf = m => m.unit || Math.ceil(chapNo(m) / 3);

// ---------- Rift Island, the hub ----------

export const CIRCLE = { x: 288, y: 312 };
// Nine portals round the circle, clockwise from the clock tower. Placed by
// hand so that all nine gates and their names fit on one screen.
const RING = [[344, 232], [446, 254], [466, 326], [400, 382], [288, 398], [176, 382], [110, 326], [130, 254], [232, 232]];
const ringAt = i => ({ cx: RING[i][0], base: RING[i][1] });

const hubMap = () => grid(36, 37).done();

// The round paved court with the circle in it, raised a step above the grass.
function court(k, locked) {
  const { x: cx, y: cy } = CIRCLE, rx = 204, ry = 124;
  const half = y => Math.floor(rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)));
  const pal = ['#a8a3b2', '#b5b0c0', '#9d98a8', '#c0bbcb'];
  for (let y = cy - ry; y <= cy + ry; y++) {
    const h = half(y); if (h < 1) continue;
    const row = Math.floor((y - cy + ry) / 4), line = (y - cy + ry) % 4 === 3, off = row % 2 ? 4 : 0;
    for (let x = cx - h; x < cx + h; x++) {
      const b = Math.floor((x + off) / 8), n = Math.abs(Math.sin(b * 12.9 + row * 78.2) * 437.5) % 1;
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      let col = line || (x + off) % 8 === 0 ? '#7a7588' : pal[Math.floor(n * pal.length)];
      if (d > 0.955) col = d > 0.978 ? '#d8d3e2' : '#8a849c';          // the rim
      else if (Math.abs(d - 0.56) < 0.012) col = '#6a5a94';            // an inlaid ring
      k.P(col, x, y);
    }
  }
  // its stone face and shadow along the south side
  for (let x = cx - rx + 12; x < cx + rx - 12; x++) {
    const y = cy + Math.floor(ry * Math.sqrt(1 - ((x - cx) / rx) ** 2));
    for (let j = 1; j <= 6; j++) k.P(j === 1 ? '#9a93ab' : j === 6 ? '#3a3450' : (x + (j > 3 ? 5 : 0)) % 11 === 0 ? '#4a4460' : '#716a84', x, y + j);
    k.P('rgba(24,12,48,0.35)', x, y + 7, 1, 2);
  }
  // glowing lines run from the circle to each gate (dead ones are grey)
  UNITS.forEach((u, i) => {
    const p = ringAt(i), ex = p.cx, ey = p.base + 6;
    for (let t = 0.34; t < 0.92; t += 0.05) {
      const x = Math.round(cx + (ex - cx) * t), y = Math.round(cy + (ey - cy) * t);
      k.P('#3a2a5a', x - 1, y, 4, 2); k.P(locked.includes(u.n) ? '#77747f' : '#c98aff', x, y, 2, 1);
    }
  });
  k.mosaic(cx, cy, 27, ['#6a3fb0', '#c98aff', '#3a2a66', '#e8d6ff']);
  k.L(cx, cy, 58, [180, 130, 255], 0.8);
}

// Steps down into the Knowledge Arena: a stone frame, each step darker than the
// one above, and a violet light from below.
function stairway(k, cx, y) {
  const top = y - 4, mouth = y + 30;                  // inside of the hole
  // the stone curb round it
  k.P('rgba(24,12,48,0.4)', cx - 20, mouth + 7, 44, 4);
  k.P('#b9b3c8', cx - 22, top - 5, 44, mouth - top + 12);
  k.P('#e6e2ee', cx - 22, top - 5, 44, 1);
  k.P('#8a849c', cx - 22, mouth + 3, 44, 4);
  for (let x = cx - 12; x <= cx + 10; x += 11) { k.P('#7c768e', x, top - 4, 1, 4); k.P('#7c768e', x + 5, mouth, 1, 3); }
  // black inside, then steps going down towards you, each darker than the last
  k.P('#05030a', cx - 17, top, 34, mouth - top);
  ['#a39dba', '#716b8b', '#47415f', '#282339', '#141020'].forEach((c, i) => {
    const sy = top + i * 6, w = 32 - i * 2;
    k.P(c, cx - w / 2, sy, w, 4);
    k.P('rgba(255,255,255,0.22)', cx - w / 2, sy, w, 1);
    k.P('#05030a', cx - w / 2, sy + 4, w, 2);
  });
  // the walls of the shaft, and the lip nearest you
  for (let i = 0; i < 5; i++) { k.P('rgba(5,3,10,0.45)', cx - 17, top + i * 3, 5 - i, mouth - top - i * 3); k.P('rgba(5,3,10,0.45)', cx + 12 + i, top + i * 3, 5 - i, mouth - top - i * 3); }
  k.P('#e6e2ee', cx - 17, mouth, 34, 1);
  // two iron bowls on posts, the flames are added by the scene
  for (const x of [cx - 24, cx + 18]) {
    k.P('#4a4460', x + 1, top - 10, 4, 12); k.P('#9a93ab', x + 1, top - 10, 1, 12);
    k.P('#8a6a30', x - 1, top - 12, 8, 3); k.P('#d9b25a', x - 1, top - 12, 8, 1);
  }
}

// The Astral Crossroads: the gate ring in the middle, the Clocktower to the north,
// the Memory Tree (Codex) west, the Knowledge Arena east, the tavern stairs south.
// `locked` is the list of units with nothing built yet.
function hub(locked) {
  const portals = {};
  UNITS.forEach((u, i) => {
    const at = ringAt(i);
    portals['unit' + u.n] = portal(at.cx, at.base, locked.includes(u.n) ? null : u.color, 0.9, { unit: u.n, locked: locked.includes(u.n) });
  });
  const green = ['#3f8a50', '#74c070', '#285c40'], pink = ['#c25a9a', '#f49ccb', '#86386e'], teal = ['#2f7a78', '#66c0b0', '#1f5260'];
  const trees = [[44, 222, pink], [66, 168, green], [196, 108, teal], [380, 108, teal], [512, 170, green], [534, 232, pink],
    [34, 300, green], [542, 306, green], [60, 414, teal], [516, 414, pink], [160, 462, green], [414, 462, green]];
  return {
    name: 'Rift Island', tex: 'hub', map: hubMap(), portals,
    shelves: [{ cx: 288, cy: 262, rx: 274, ry: 240 }],
    spawn: { x: CIRCLE.x, y: CIRCLE.y + 4 },
    // The hub is seen a little further off than the unit islands, and while you
    // are on the court the view holds still with all nine gates in it.
    zoom: 1,
    frame: { x: CIRCLE.x, top: 143, cy: CIRCLE.y, rx: 204, ry: 124 },
    ground(k) {
      const pal = ['#a8a3b2', '#b5b0c0', '#9d98a8', '#c0bbcb'];
      k.cobbles(256, 170, 64, 32, pal);                          // up to the tower
      k.cobbles(112, 190, 34, 30, pal); k.cobbles(112, 214, 108, 24, pal);   // to the Memory Tree
      k.cobbles(430, 190, 34, 30, pal); k.cobbles(356, 214, 108, 24, pal);   // to the Arena
      court(k, locked);
      stairway(k, 288, 454);
      k.flowerPatch(48, 352, 34, 7, ['#c98aff', '#f08fb0', '#ffffff']);
      k.flowerPatch(494, 352, 34, 7, ['#9fc4ff', '#c98aff', '#ffffff']);
      k.flowerPatch(196, 462, 40, 8, ['#c98aff', '#f08fb0', '#ffffff']);
      k.flowerPatch(340, 462, 40, 8, ['#f4d03f', '#9fc4ff', '#ffffff']);
      k.flowerPatch(232, 96, 30, 6, ['#ffd9e6', '#9fc4ff', '#ffffff']);
      k.flowerPatch(318, 96, 30, 6, ['#ffd9e6', '#9fc4ff', '#ffffff']);
    },
    props: [
      ['clocktower', 132, 170, 288, 182, clocktower, [222, 150, 132, 30]],
      ['tree', 150, 150, 130, 204, memoryTree, [80, 176, 100, 22]],
      ['arena', 140, 160, 447, 204, arena, [384, 160, 126, 38]],
      ...trees.map(([x, y, c], i) => [`leaf${i}`, 34, 44, x, y, rimTree(...c, i + 3), [x - 5, y - 8, 10, 8]]),
      ['fall1', 16, 70, 54, 448, waterfall], ['fall2', 16, 70, 522, 448, waterfall],
      lamp('lamp1', 214, 200), lamp('lamp2', 362, 200), lamp('lamp3', 76, 260), lamp('lamp4', 500, 260),
      ['bannerW', 16, 46, 246, 478, banner, [242, 474, 8, 5]], ['bannerE', 16, 46, 330, 478, banner, [326, 474, 8, 5]],
      ['board', 28, 28, 92, 388, k => k.board(1, 5), [79, 382, 26, 6]]
    ],
    lights: [],
    glows: [[288, 90, 0xffc060, 0.7, 0.35], [130, 106, 0xc47cf0, 1.1, 0.4], [447, 92, 0xffd070, 0.8, 0.4], [CIRCLE.x, CIRCLE.y, 0xc98aff, 1.3, 0.35]],
    signs: [{ x: 92, y: 392, name: 'Notice board', board: true },
      { x: 288, y: 454, name: 'The Tavern', stairs: true, to: 'Tavern' },
      { x: 447, y: 196, name: 'Knowledge Arena', door: 'Archive' },
      { x: 130, y: 204, name: 'Memory Tree', door: 'codex' },
      { x: 288, y: 186, name: 'Clocktower', lines: ['The Clocktower keeps the time of every era at once. That is why it is never right about today.'] }],
    people: HUB_PEOPLE
  };
}

// The people on the hub. `talks` are said in turn, one set per chat.
const HUB_PEOPLE = [
  { name: 'The Keeper', sprite: 'vizier', x: 414, y: 418, talks: [
    ['Oh! A traveler. The rifts spat you out too? Happens to the best of us.',
      'This is the Astral Crossroads. Nine gates ring the circle, one for each unit of world history.',
      'The tree to the west remembers what you find. The Arena to the east tests it.',
      'The stairs to the south lead to the tavern. Walk into a glowing gate to travel.'],
    ['The clock in my tower runs backwards on Thursdays. I stopped asking why.'],
    ['Beat a boss and the rift drops you right back here. Rude, but reliable.'],
    ['Press ESC if you want to leave the island. I will not take it personally. Much.']
  ] },
  { name: 'The Chronicler', sprite: 'chronicler', x: 186, y: 214, talks: [
    ['The Memory Tree is the Codex. Stand under it, or press C anywhere on the island.'],
    ['I write down everything that happens here. Today a traveler arrived and the cat ignored them. Riveting.']
  ] },
  { name: 'Clock the cat', sprite: 'hub_cat', x: 330, y: 290, small: true, talks: [
    ['Mrrp.', 'The tag on its collar says CLOCK. It has never once been on time.']
  ] }
];

export const ISLANDS = { Hub: hub, Unit1: unit1, Unit2: unit2, Unit3: unit3, Unit4: unit4, Unit5: unit5, Unit6: unit6, Unit7: unit7, Unit8: unit8 };
