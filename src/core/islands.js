// What is on each island: Rift Island (the hub, with a portal for each AP
// World unit) and the unit islands (with a portal for each topic). Data and
// drawing only. scenes/HubScene.js plays it. core/islandart.js paints the unit
// islands; Rift Island itself is a picture, see core/riftart.js.
//
// Coordinates are pixels on the island's own map. A portal is placed by its
// feet: cx (middle) and base (bottom). You step in from in front of it.

import { portal } from './islandkit.js';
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

// The ten gates, clockwise round the circle from the south, three chapters each.
// `at` is the gate's place in assets/rift/rift.json. A gate leads to its unit's
// island. Unit 9 has none, so its two gates list their own chapters. `out` is
// where you come out, for the two gates with another gate right in front.
export const GATES = [
  { id: 'unit1', unit: 1, at: 7, from: 1, to: 3, name: 'Foundations', color: '#c98a4a' },
  { id: 'unit2', unit: 2, at: 8, from: 4, to: 6, name: 'Middle Ages', color: '#2fa6a0' },
  { id: 'unit3', unit: 3, at: 9, from: 7, to: 9, name: 'World in 1450', color: '#d8a020' },
  { id: 'unit4', unit: 4, at: 0, from: 10, to: 12, name: 'Age of Sail', color: '#5a80e0', out: { x: 314, y: 232 } },
  { id: 'unit5', unit: 5, at: 1, from: 13, to: 15, name: 'Gunpowder Age', color: '#c8465a' },
  { id: 'unit6', unit: 6, at: 2, from: 16, to: 18, name: 'Industrial Age', color: '#d9722e' },
  { id: 'unit7', unit: 7, at: 3, from: 19, to: 21, name: 'Empires Fall', color: '#7a9a3a' },
  { id: 'unit8', unit: 8, at: 4, from: 22, to: 24, name: 'World Wars', color: '#8a6ad0', out: { x: 522, y: 232 } },
  { id: 'unit9', unit: 9, at: 5, from: 25, to: 27, name: 'Cold War Age', color: '#2faa90' },
  { id: 'unit9b', unit: 9, at: 6, from: 28, to: 30, name: 'Modern World', color: '#d05a9a' }
];

// Rift Island: the circle of gates in the middle, the clock tower north, the
// pagoda garden west, the Arena and the Memory Tree east, the tavern south.
// `locked` is the list of units with nothing built yet, `map` is rift.json.
function hub(locked, map) {
  const portals = {};
  for (const g of GATES) {
    const at = map.gates[g.at], shut = locked.includes(g.unit);
    portals[g.id] = portal(at.cx, at.base, shut ? null : g.color, 1, { unit: g.unit, locked: shut, gate: g });
  }
  const warm = 0xffb050, blue = 0x7a6aff;
  return {
    name: 'Rift Island', tex: 'hub', picture: true, portals,
    spawn: { x: 418, y: 254 },
    zoom: 1,
    weather: 'blossom',
    // x, y, colour, size, strength
    glows: [
      ...[[283, 121], [344, 86], [492, 86], [551, 121], [622, 167], [728, 140], [207, 273], [111, 171], [109, 219], [375, 409], [486, 384], [488, 409]].map(([x, y]) => [x, y, warm, 0.45, 0.35]),
      [431, 466, 0xffa040, 0.9, 0.55], [396, 431, 0xffb050, 0.35, 0.4], [466, 431, 0xffb050, 0.35, 0.4], [431, 508, 0xffa040, 1, 0.3],   // the tavern
      [418, 246, blue, 1.2, 0.2], [418, 66, warm, 0.7, 0.25], [650, 130, warm, 0.9, 0.35], [648, 51, 0xffd070, 0.8, 0.35],
      [742, 205, 0xffb040, 1.7, 0.35], [740, 258, 0xff9a40, 0.8, 0.35], [656, 312, 0xa060ff, 0.5, 0.5], [189, 36, 0x9fb0ff, 1.1, 0.3]
    ],
    signs: [
      { x: 194, y: 360, name: 'Notice board', board: true, reach: 42 },
      { x: 431, y: 483, line: 469, reach: 36, name: 'Lost Hour tavern', title: 'The Lost Hour', door: 'Tavern', label: [431, 415.5], fixed: true, out: [431, 454] },
      { x: 648, y: 144, name: 'Knowledge Arena', door: 'Archive', label: [648, 160] },
      { x: 740, y: 304, name: 'Memory Tree', door: 'codex', label: [738, 290] },
      { x: 154, y: 156, reach: 26, name: 'Pagoda of Honors', door: 'honors', label: [152, 164] },
      { x: 418, y: 87, name: 'Clocktower', lines: ['The Clocktower keeps the time of every era at once. That is why it is never right about today.'] },
      { x: 656, y: 334, name: 'Rift shrine', lines: ['A small shrine with a sliver of rift inside. It hums when somebody opens a gate.'] }
    ],
    people: HUB_PEOPLE
  };
}

// The people on the hub. `talks` are said in turn, one set per chat.
const HUB_PEOPLE = [
  { name: 'The Keeper', sprite: 'vizier', x: 384, y: 380, talks: [
    ['Oh! A traveler. The rifts spat you out too? Happens to the best of us.',
      'Welcome to Rift Island. Ten gates ring the circle. The sign on each one tells you which chapters wait inside.',
      'The golden tree to the east remembers what you find. The Arena above it tests it.',
      'The front stairs lead down to the tavern. Walk into a gate to travel.'],
    ['The clock in my tower runs backwards on Thursdays. I stopped asking why.'],
    ['Beat a boss and the rift drops you right back here. Rude, but reliable.'],
    ['Press ESC if you want to leave the island. I will not take it personally. Much.']
  ] },
  { name: 'The Chronicler', sprite: 'chronicler', x: 601, y: 372, flip: true, talks: [
    ['The Memory Tree is the Codex. Stand under it, or press C anywhere on the island.'],
    ['I write down everything that happens here. Today a traveler arrived and the cat ignored them. Riveting.']
  ] },
  { name: 'The Gatekeeper', sprite: 'innkeeper', x: 302, y: 346, talks: [
    ['The gates run like a clock. Start at the south one and go round to your left: 1 to 3, 4 to 6, and so on.'],
    ['I went through the gate on the left once. Came back with sand in both boots and a goat.']
  ] },
  { name: 'The Weaver', sprite: 'weaver', x: 350, y: 388, talks: [
    ['I wove every banner on this island. Yes, they all have an hourglass. I only know how to do the hourglass.']
  ] },
  { name: 'The Monk', sprite: 'monk', x: 516, y: 374, talks: [
    ['Over the red bridge stands the Pagoda of Honors. It shows what you have achieved.'],
    ['I came here to find silence. Then they gave the cat a bell.']
  ] },
  { name: 'Clock the cat', sprite: 'rift_cat', x: 460, y: 372, small: true, talks: [
    ['Mrrp.', 'The tag on its collar says CLOCK. It has never once been on time.']
  ] }
];

export const ISLANDS = { Hub: hub, Unit1: unit1, Unit2: unit2, Unit3: unit3, Unit4: unit4, Unit5: unit5, Unit6: unit6, Unit7: unit7, Unit8: unit8 };
