import { TILE } from '../tiles.js';
import { grid, homeGate, topic, lamp, banner, ragged, O } from '../islandkit.js';
import { soften } from './soften.js';

function campfire(k) {
  const P = k.P;
  k.shadow(2, 15, 16, 3);
  for (const [x, y] of [[1, 13], [4, 16], [9, 17], [14, 16], [17, 13]]) { P(O, x, y - 1, 5, 4); P('#8a8478', x + 1, y, 3, 2); P('#c8c2b4', x + 1, y, 2, 1); }
  P('#4a3226', 4, 13, 14, 3); P('#6b4630', 5, 12, 12, 2);
  P('#e8552e', 7, 7, 8, 7); P('#ffb14a', 8, 5, 6, 8); P('#ffe08a', 10, 3, 2, 9); P('#fff6c8', 10, 9, 2, 4); P('#e8552e', 6, 9, 1, 4); P('#ffb14a', 15, 8, 1, 4);
  k.L(11, 9, 44, [255, 160, 80], 1);
}

function stones(k) {
  const P = k.P;
  [[1, 8, 9, 20], [13, 2, 10, 26], [27, 10, 9, 18]].forEach(([x, y, w, h]) => {
    k.shadow(x + 1, y + h - 1, w, 3);
    P(O, x, y + 2, w, h - 2); P(O, x + 1, y, w - 2, 3);
    P('#8a8478', x + 1, y + 2, w - 2, h - 3); P('#b5ad9e', x + 1, y + 2, 3, h - 4); P('#5a5448', x + w - 3, y + 3, 2, h - 4); P('#d8d0c0', x + 2, y + 1, w - 5, 1);
    P('#3f7a35', x + 1, y + h - 3, w - 2, 2); P('#6fae4a', x + 2, y + h - 4, 2, 1);
    P('#c9783a', x + Math.floor(w / 2) - 1, y + 7, 3, 1); P('#c9783a', x + Math.floor(w / 2), y + 8, 1, 4);
  });
}

// A Mongol felt tent. 44 wide, 32 tall.
function yurt(k) {
  const P = k.P;
  k.shadow(4, 29, 38, 3, 0.4);
  P(O, 3, 14, 38, 17);
  for (let x = 4; x < 40; x++) P(x < 14 ? '#f4ead0' : x < 30 ? '#e4d6b4' : '#b9a986', x, 15, 1, 15);
  for (let i = 0; i < 17; i++) { const w = 8 + Math.round(i * 2.1), l = 22 - Math.floor(w / 2); P(O, l - 1, i - 1 + 1, w + 2, 1); P('#d9c9a2', l, i + 1, Math.ceil(w / 2), 1); P('#a8946c', 22, i + 1, Math.floor(w / 2), 1); P('#f4ead0', l, i + 1, 1, 1); }
  P(O, 17, 0, 10, 3); P('#8a5a36', 18, 1, 8, 1);
  P('#a8262e', 3, 14, 38, 3); for (let x = 6; x < 38; x += 5) P('#e8b84a', x, 15, 2, 1);
  P('#a8262e', 3, 24, 38, 2);
  P(O, 16, 17, 12, 14); P('#b5432e', 17, 18, 10, 13); P('#e8b84a', 17, 18, 10, 1); P('#7a2a1c', 21, 19, 1, 12); P('#ffd27a', 23, 24, 2, 2);
  k.L(22, 26, 28, [255, 190, 110], 0.7);
}

// A spirit banner: a pole with a horsehair plume.
function tug(k) {
  const P = k.P;
  k.shadow(3, 34, 8, 2);
  P(O, 4, 4, 3, 31); P('#8a5a36', 5, 5, 1, 29);
  P(O, 3, 0, 5, 5); P('#e8b84a', 4, 1, 3, 3);
  for (let i = 0; i < 10; i++) { P(O, 5 - Math.ceil(i / 2) - 1, 6 + i, Math.ceil(i / 2) * 2 + 3, 1); P(i % 2 ? '#e8e2d0' : '#c8c0aa', 5 - Math.ceil(i / 2), 6 + i, Math.ceil(i / 2) * 2 + 1, 1); }
}

// Unit 1: Song China in the west, Dar al-Islam in the east, a stream between.
export default function unit1() {
  let frame = 0;   // the water has two shimmer frames
  const g = grid(40, 34), put = g.put;
  for (let ty = 0; ty < 34; ty++) {
    put(20 + Math.round(Math.sin(ty * 0.45) * 0.9), ty, '~~');
    const east = 24 + ragged(ty, 1);
    if (ty > 4) put(east, ty, ':'.repeat(40 - east));
  }
  g.area(26, 8, 11, 8, 'm');                                      // the mosque court
  g.area(27, 8, 7, 4, 'X'); put(27, 12, 'XXX&XXX');
  g.area(29, 17, 10, 7, 'd');                                     // the steppe
  g.area(13, 2, 5, 1, '~'); g.area(12, 3, 7, 3, '~'); g.area(13, 6, 5, 1, '~'); put(14, 5, 'XVX');                    // the harbor
  g.area(14, 7, 3, 2, 'v');
  g.area(2, 12, 3, 3, 'r');                                       // the first farm
  put(7, 12, 'AAA'); put(7, 13, '#D#');
  g.path([[120, 412], [66, 352], [96, 278], [164, 260], [196, 214], [232, 188], [282, 220], [336, 248], [420, 232], [428, 300], [462, 348], [512, 346]]);
  put(8, 9, 'XYX');                                               // a Song pagoda
  put(5, 8, 'BB'); put(4, 9, 'B'); put(11, 8, 'BB'); put(12, 9, 'B'); put(17, 12, 'B'); put(18, 13, 'BB');
  put(3, 18, 'S'); put(11, 18, 'S'); put(15, 24, 'BB'); put(13, 24, 'T'); put(10, 20, 'S');
  put(6, 21, 'L'); put(12, 13, 'L');
  // the middle: a rice farm on the Song bank
  put(13, 19, 'rrrr'); put(13, 20, 'rrrr'); put(13, 21, 'rrrr'); put(17, 19, 'AAA'); put(17, 20, '#D#'); put(12, 22, 'h'); put(18, 22, 'h');
  // the far bank: a small market on the trade road
  put(23, 20, 'N'); put(24, 21, 'a'); put(27, 22, 'N'); put(26, 20, 'L'); put(17, 16, 'L'); put(11, 23, 'K'); put(2, 16, 'K');
  put(25, 10, 'Q'); put(37, 10, 'C'); put(25, 14, 'F'); put(35, 13, 'Q'); put(24, 19, 'Q'); put(34, 9, 'C');
  put(24, 22, 'N'); put(36, 15, 'N'); put(25, 24, 't'); put(29, 25, 'Q');
  const map = g.done();
  return {
    name: 'The Global Tapestry', unit: 1, tex: 'u1', map,
    ground: k => soften(k, map, frame++ & 1),
    shelves: [{ cx: 320, cy: 232, rx: 300, ry: 205 }, { cx: 210, cy: 300, rx: 172, ry: 152 }],
    light: { ambient: [0.56, 0.52, 0.82] },
    portals: {
      home: homeGate(120, 396),
      c1: topic(96, 262, '#c98a4a', 'ch1-foundations'),
      c2: topic(232, 170, '#2fa6a0', 'ch2-global-1200'),
      c3: topic(512, 330, '#7a9a3a', 'ch3-mongol-empire')
    },
    props: [
      ['fire', 24, 22, 140, 262, campfire, [132, 254, 16, 8]],
      ['stones', 38, 32, 56, 262, stones, [40, 252, 34, 9]],
      ['yurt1', 46, 33, 468, 318, yurt, [448, 304, 40, 14]],
      ['yurt2', 46, 33, 560, 320, yurt, [540, 306, 40, 14]],
      ['tug1', 12, 37, 492, 316, tug, [490, 311, 5, 5]],
      ['tug2', 12, 37, 534, 316, tug, [532, 311, 5, 5]],
      lamp('lamp1', 68, 372), lamp('lamp2', 204, 170), lamp('lamp3', 262, 170), lamp('lamp4', 300, 236), lamp('lamp5', 376, 214),
      banner('banner1', 186, 120, '#c8402c', '#e8b84a'), banner('banner2', 404, 222, '#1f7a6a', '#e8b84a'),
      ['jar1', 10, 14, 112, 226, k => k.pot(1, 5), [108, 221, 8, 5]],
      ['crate', 12, 12, 196, 128, k => k.crate(1, 1), [191, 121, 10, 7]],
      ['barrel', 10, 14, 278, 128, k => k.barrel(1, 1), [274, 121, 8, 7]],
      ['sign', 14, 20, 178, 402, k => k.sign(1, 1), [175, 397, 8, 5]]
    ],
    signs: [{ x: 178, y: 404, name: 'Signpost', lines: ['UNIT 1: THE GLOBAL TAPESTRY', 'Song China in the west, Dar al-Islam in the east. Follow the path: chapters 1, 2 and 3.', 'The purple gate takes you back to Rift Island.'] },
      { x: 488, y: 224, name: 'Great Mosque', lines: ['Muslims gather to pray at a mosque.', 'Under the Islamic caliphates, mosques and palaces grew larger and more ornate.'], plaque: true },
      { x: 468, y: 332, name: 'Mongol Felt Tent', lines: ['Mongols moved with the seasons and hauled their tents on wagons pulled by oxen.', 'Movable homes made them a very mobile society.'], plaque: true },
      { x: 262, y: 124, name: 'Chinese Junk', lines: ['Junks used magnetic compasses, watertight compartments and sternpost rudders.', 'This let them sail the open sea.'], plaque: true }
    ],
    lights: [{ x: 30 * TILE + 8, y: 12 * TILE, r: 60, col: [255, 210, 140], a: 0.6 }, { x: 9 * TILE + 8, y: 9 * TILE, r: 48, col: [255, 150, 90], a: 0.5 }, { x: 8 * TILE + 8, y: 14 * TILE, r: 30, col: [255, 190, 110], a: 0.8 }],
    weather: 'petals',
    people: [
      { name: 'Rice Farmer', sprite: 'townswoman', x: 228, y: 366, wander: 1, talks: [
        ['Planting a crop on purpose was a huge change. It is called the Neolithic Revolution.',
          'Before farming, people got food by hunting and gathering.'],
        ['Taming sheep, pigs and goats for food and work is called domestication.']
      ] },
      { name: 'Exam Scholar', sprite: 'monk', x: 170, y: 190, talks: [
        ['I am studying for the civil service exams. They decide who may be an official in China.',
          'The officials who pass are the scholar-gentry.'],
        ['Moveable type prints with a separate block for each character. Very handy for studying.']
      ] },
      { name: 'Sea Merchant', sprite: 'vizier', x: 412, y: 360, flip: true, talks: [
        ['I sail a dhow. A small ship with triangular sails, made for long trips.',
          'The monsoon winds blow toward the sea or the land with the seasons. I plan around them.'],
        ['Sufis ride the same dhows, carrying Islam to India, Java and Malaya.']
      ] },
      { name: 'Steppe Rider', sprite: 'samurai', x: 470, y: 372, talks: [
        ['The chiefs met in a kuriltai to choose one supreme ruler, the khagan.'],
        ['A tumen is 10,000 warriors. Try not to be in front of one.']
      ] }
    ]
  };
}
