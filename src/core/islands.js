// What is on each island: Rift Island (the hub, with a portal for each AP
// World unit) and the unit islands (with a portal for each topic). Data and
// drawing only. core/islandart.js paints it, scenes/HubScene.js plays it.
//
// Coordinates are pixels on the island's own map. A portal is placed by its
// feet: cx (middle) and base (bottom). You step in from in front of it.

import { TILE } from './tiles.js';
import { grid, portal, lamp, bench, banner } from './islandkit.js';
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

function hubMap() {
  const g = grid(36, 35), put = g.put;
  // The Japan garden (west): pagoda, stone lanterns, a koi pond, sakura.
  put(4, 9, 'LXYXL');
  put(3, 7, 'S'); put(9, 7, 'S'); put(11, 9, 'S'); put(2, 10, 'S'); put(12, 12, 'P');
  put(8, 11, '~~~'); put(8, 12, '~~~'); put(7, 12, 'K'); put(11, 11, 'B');
  put(3, 16, 'S'); put(2, 14, 'B'); put(3, 24, 'S'); put(6, 26, 'B');
  // The Ottoman garden (east): marble court, mosque, palms and a fountain.
  g.area(24, 5, 10, 9, 'm'); g.area(25, 6, 7, 5, 'X');
  put(28, 10, '&');
  put(24, 8, 'Q'); put(32, 9, 'Q'); put(33, 11, 'C');
  put(24, 12, 'gFg'); put(29, 12, 'J');
  put(33, 15, 'Q'); put(32, 24, 'Q'); put(29, 26, 'C');
  return g.done();
}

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

// `locked` is the list of units with nothing built yet.
function hub(locked) {
  const portals = {};
  UNITS.forEach((u, i) => {
    const at = ringAt(i);
    portals['unit' + u.n] = portal(at.cx, at.base, locked.includes(u.n) ? null : u.color, 0.9, { unit: u.n, locked: locked.includes(u.n) });
  });
  return {
    name: 'Rift Island', tex: 'hub', map: hubMap(), portals,
    shelves: [{ cx: 288, cy: 250, rx: 272, ry: 222 }],
    spawn: { x: CIRCLE.x, y: CIRCLE.y + 4 },
    // The hub is seen a little further off than the unit islands, and while you
    // are on the court the view holds still with all nine gates in it.
    zoom: 1,
    frame: { x: CIRCLE.x, top: 143, cy: CIRCLE.y, rx: 204, ry: 124 },
    ground(k) {
      const pal = ['#a8a3b2', '#b5b0c0', '#9d98a8', '#c0bbcb'];
      k.cobbles(208, 150, 160, 96, pal);             // the square under the tower
      k.cobbles(256, 110, 64, 44, pal);              // up to the tower door
      k.cobbles(96, 226, 116, 26, pal);              // west road to the Japan garden
      k.cobbles(364, 226, 132, 26, pal);             // east road to the Ottoman garden
      court(k, locked);
      stairway(k, 372, 282);
      k.flowerPatch(52, 366, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
      k.flowerPatch(492, 366, 34, 7, ['#e8455a', '#f4d03f', '#ffffff']);
      k.flowerPatch(130, 212, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
      k.flowerPatch(188, 446, 36, 8, ['#c98aff', '#f08fb0', '#ffffff']);
      k.flowerPatch(352, 446, 36, 8, ['#c98aff', '#9fc4ff', '#ffffff']);
    },
    props: [
      ['tower', 48, 120, 288, 158, k => k.clockTower(0, 10), [266, 136, 44, 22]],
      lamp('lamp1', 214, 158), lamp('lamp2', 362, 158), lamp('lamp3', 196, 238), lamp('lamp4', 380, 238), lamp('lamp5', 96, 204), lamp('lamp6', 480, 204),
      banner('banner1', 52, 236, '#d6432e', '#f4ead0'), banner('banner2', 526, 236, '#2a6f9a', '#e8b84a'), banner('banner3', 166, 122, '#c88a1a', '#fff3b8'),
      ['board', 28, 28, 84, 384, k => k.board(1, 5), [71, 378, 26, 6]],
      bench('bench1', 232, 154), bench('bench2', 344, 154),
      ['barrel', 10, 14, 196, 156, k => k.barrel(1, 1), [192, 149, 8, 7]],
      ['crate', 12, 12, 206, 156, k => k.crate(1, 1), [201, 149, 10, 7]],
      ['pot1', 10, 14, 262, 160, k => k.pot(1, 5), [258, 155, 8, 5]],
      ['pot2', 10, 14, 314, 160, k => k.pot(1, 5), [310, 155, 8, 5]]
    ],
    lights: [
      { x: 28.5 * TILE, y: 10 * TILE, r: 60, col: [255, 210, 140], a: 0.6 },   // mosque doors
      { x: 6.5 * TILE, y: 9 * TILE, r: 48, col: [255, 150, 90], a: 0.5 }       // pagoda
    ],
    glows: [[284, 118, 0xc98aff, 0.8, 0.45], [CIRCLE.x, CIRCLE.y, 0xc98aff, 1.3, 0.35]],
    signs: [{ x: 84, y: 388, name: 'Notice board', board: true }, { x: 372, y: 300, name: 'Knowledge Arena', arena: true },
      { x: 104, y: 176, name: 'Buddhist Pagoda', plaque: true, lines: ["Buddhism spread from India across much of Asia. In Japan some monasteries hired armed men to protect them."] },
      { x: 456, y: 192, name: 'Ottoman Mosque', plaque: true, lines: ['A great dome and pencil-thin minarets are typical of Ottoman mosques.', 'The architect Sinan built the Suleymaniye for Suleyman the Magnificent.'] }
    ],
    people: HUB_PEOPLE
  };
}

// The people on the hub. `talks` are said in turn, one set per chat.
const HUB_PEOPLE = [
  { name: 'The Keeper', sprite: 'vizier', x: 288, y: 186, talks: [
    ['Oh! A traveler. The rifts spat you out too? Happens to the best of us.',
      'This is Rift Island. Nine gates ring the circle, one for each unit of world history.',
      'Eight of them carry you to islands of their own. The ninth is not awake yet.',
      'Walk into a glowing one and pick where to go.'],
    ['The clock in my tower runs backwards on Thursdays. I stopped asking why.'],
    ['Beat a boss and the rift drops you right back here. Rude, but reliable.'],
    ['Press ESC if you want to leave the island. I will not take it personally. Much.']
  ] },
  { name: 'Ronin Kenji', sprite: 'samurai', x: 72, y: 250, talks: [
    ['Looking for Feudal Japan? Its gate moved to the island behind the Networks of Exchange portal.',
      'If you go, remember bushido. Loyalty first, then courage.'],
    ['Samurai were paid in rice, measured in koku. Try paying for anything here with rice. Nobody takes it.'],
    ['I challenged the clock tower to a duel once. The tower won.']
  ] },
  { name: 'Hasan', sprite: 'janissary', x: 506, y: 262, flip: true, talks: [
    ['The gunpowder empires wait in the Revolutions gate, chapter 15. Ottomans, Safavids, Mughals. Loud ones.',
      'I was taken as a boy in the devshirme and trained for the sultan. Now I guard a floating rock. Career growth.'],
    ['Suleyman, Shah Abbas, Akbar. Learn the names. The wraith will ask.'],
    ['Do not touch the fountain. I am told Sinan built it. I am not checking.']
  ] },
  { name: 'The Chronicler', sprite: 'chronicler', x: 234, y: 134, talks: [
    ['The Land-Based Empires gate is Unit 3. 1450 to 1750. Big maps, bigger egos.',
      'The Anachronist waits in there too. It hates it when things happen in the right order.'],
    ['I write down everything that happens on this island. Today a traveler arrived and the cat ignored them. Riveting.']
  ] },
  { name: 'Monk Ryokan', sprite: 'monk', x: 170, y: 144, wander: 2, talks: [
    ['The koi have swum in the same circle for three hundred years. They seem fine with it.'],
    ['The sakura here bloom all year. Time is broken, so the trees just decided.']
  ] },
  { name: 'Lady Hana', sprite: 'lady', x: 80, y: 178, talks: [
    ['The pagoda behind me came from Kyoto. Nobody asked Kyoto.'],
    ['A poem for you.  Floating rock at night. A traveler falls from the sky. Please mind the edge.']
  ] },
  { name: 'Baki the Poet', sprite: 'ot_poet', x: 516, y: 200, talks: [
    ['I am Baki, the sultan of poets. The real sultan was busy, so they gave me the title.'],
    ['The moon over the rift is brighter than the moon over Istanbul. Do not tell Istanbul.']
  ] },
  { name: 'Ayla', sprite: 'townswoman', x: 484, y: 228, wander: 2, talks: [
    ['I came through a gate to sell figs. There is nobody here to buy figs.'],
    ['Every night the palms and the cherry trees argue about whose island this is. The cat wins.']
  ] },
  { name: 'Clock the cat', sprite: 'hub_cat', x: 330, y: 290, small: true, talks: [
    ['Mrrp.', 'The tag on its collar says CLOCK. It has never once been on time.'],
    ['The cat is staring at the grey gate. It knows something.']
  ] }
];

export const ISLANDS = { Hub: hub, Unit1: unit1, Unit2: unit2, Unit3: unit3, Unit4: unit4, Unit5: unit5, Unit6: unit6, Unit7: unit7, Unit8: unit8 };
