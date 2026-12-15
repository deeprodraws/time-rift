import { TILE } from '../tiles.js';
import { grid, homeGate, topic, lamp, bench, banner, ragged, O } from '../islandkit.js';
import { soften } from './soften.js';

// An East Asian city gate with a two tier tiled roof. 96 wide, 66 tall.
function gatehouse(k) {
  const P = k.P;
  k.shadow(8, 62, 84, 4, 0.4);
  P(O, 8, 36, 80, 28);
  for (let y = 37; y < 63; y++) P('#8f8674', 9, y, 78, 1);
  for (let y = 37; y < 63; y += 5) { P('#5a5244', 9, y + 4, 78, 1); for (let x = 9 + (y % 10 ? 5 : 0); x < 86; x += 10) P('#5a5244', x, y, 1, 4); P('#aba28e', 9, y, 40, 1); }
  P(O, 36, 44, 24, 20); P('#2a1c18', 38, 46, 20, 18); P(O, 38, 44, 20, 2); P('#2a1c18', 40, 44, 16, 2); P('#ffd27a', 44, 58, 8, 5);
  const roof = (x, y, w) => {
    for (let i = 0; i < 8; i++) { const ww = w - (7 - i) * 5, l = x + Math.floor((w - ww) / 2); P(O, l - 1, y + i, ww + 2, 1); P(i % 3 === 2 ? '#2c3746' : '#4a5a70', l, y + i, ww, 1); }
    for (let xx = x + 4; xx < x + w - 2; xx += 5) P('#61738c', xx, y + 4, 2, 3);
    P('#2c3746', x - 3, y + 6, 5, 2); P('#2c3746', x + w - 2, y + 6, 5, 2); P('#e8b84a', x - 3, y + 5, 2, 1); P('#e8b84a', x + w + 1, y + 5, 2, 1);
  };
  roof(4, 28, 88);
  P(O, 22, 15, 52, 14); P('#c8402c', 23, 16, 50, 12); for (let x = 27; x < 72; x += 9) { P('#efe6cf', x, 18, 5, 8); P('#6b4630', x + 2, 18, 1, 8); }
  roof(14, 7, 68);
  P('#e8b84a', 46, 2, 4, 6); P('#fff3b8', 47, 1, 2, 2);
  k.L(48, 54, 34, [255, 190, 110], 0.8); k.L(48, 22, 30, [255, 200, 120], 0.5);
}

// A European stone tower with battlements and a pennant. 40 wide, 78 tall.
function keep(k) {
  const P = k.P;
  k.shadow(8, 74, 32, 4, 0.4);
  P(O, 6, 20, 28, 56);
  for (let y = 21; y < 75; y++) { P('#a9a79f', 7, y, 18, 1); P('#7c7a73', 25, y, 8, 1); }
  for (let y = 25; y < 75; y += 6) { P('#66645e', 7, y, 26, 1); for (let x = 7 + (y % 12 ? 5 : 0); x < 32; x += 10) P('#66645e', x, y - 4, 1, 4); }
  P('#cbc9c1', 7, 21, 1, 54);
  P(O, 3, 12, 34, 10); P('#b8b6ae', 4, 13, 32, 8); P('#8a8880', 26, 13, 10, 8);
  for (let x = 3; x < 34; x += 8) { P(O, x, 6, 7, 8); P('#cbc9c1', x + 1, 7, 5, 6); }
  P(O, 19, 0, 2, 7); P('#c8262c', 21, 0, 9, 3); P('#c8262c', 21, 3, 5, 1);
  P(O, 16, 30, 8, 12); P('#ffcf6a', 18, 32, 4, 9); P('#fff3b8', 19, 33, 1, 3);
  P(O, 13, 58, 14, 18); P('#4a3226', 15, 61, 10, 14); P(O, 15, 59, 10, 3); P('#6b4630', 19, 61, 1, 14);
  k.L(20, 36, 26, [255, 200, 110], 0.8);
}

// A resting camel with a loaded saddle. 34 wide, 26 tall.
function camel(k) {
  const P = k.P;
  k.shadow(4, 23, 26, 3);
  P(O, 5, 9, 22, 11); P('#c8955a', 6, 10, 20, 9); P('#e0b074', 6, 10, 20, 2);
  P(O, 11, 4, 10, 6); P('#c8955a', 12, 5, 8, 6);
  P(O, 24, 2, 5, 12); P('#c8955a', 25, 3, 3, 11); P(O, 25, 0, 9, 6); P('#c8955a', 26, 1, 7, 4); P(O, 31, 2, 1, 1); P('#8a6238', 32, 4, 1, 1);
  for (const x of [7, 11, 19, 23]) { P(O, x, 18, 3, 7); P('#a87844', x + 1, 18, 1, 6); }
  P(O, 3, 11, 3, 8); P('#a87844', 4, 12, 1, 6);
  P(O, 10, 7, 12, 8); P('#a8262e', 11, 8, 10, 6); P('#e8b84a', 11, 11, 10, 1); P('#2a4f7a', 13, 8, 2, 6);
}

// A heap of spice sacks.
function spices(k) {
  const P = k.P;
  k.shadow(2, 13, 24, 2);
  [[1, 5, '#e8802e'], [10, 3, '#c8262c'], [19, 6, '#f4d03f']].forEach(([x, y, c]) => {
    P(O, x, y, 9, 14 - y + 1); P('#c8a066', x + 1, y + 2, 7, 14 - y - 2); P('#a8794a', x + 6, y + 2, 2, 14 - y - 2);
    P(c, x + 1, y, 7, 3); P('rgba(255,255,255,0.3)', x + 2, y, 3, 1);
  });
}

// Unit 2: the Silk Road across the middle, the Indian Ocean along the south.
// Europe is at the west end, China and Japan at the east.
export default function unit2() {
  let frame = 0;   // the water has two shimmer frames
  const g = grid(40, 34), put = g.put;
  for (let ty = 0; ty < 34; ty++) {
    const a = 11 + ragged(ty, 2), b = 28 + ragged(ty, 4);
    put(a, ty, ':'.repeat(b - a));
  }
  for (let ty = 23; ty < 34; ty++) { const a = 9 + ragged(ty, 3) + (ty < 25 ? 2 : 0), b = 31 + ragged(ty, 5) - (ty < 25 ? 2 : 0); put(a, ty, '~'.repeat(b - a)); }
  g.area(17, 23, 3, 4, 'v'); put(21, 26, 'XVX');                  // the dock and a ship
  g.area(14, 9, 7, 4, 'X'); put(14, 13, 'XXX%XXX');               // the blue mosque
  g.area(12, 16, 11, 3, ':');
  g.path([[384, 164], [452, 186], [512, 204], [524, 280], [536, 354], [470, 372], [380, 358], [300, 322], [272, 286], [190, 268], [112, 238]]);
  put(12, 6, 'RRjRR'); put(11, 7, 'Q'); put(17, 8, 'Q');          // a caravanserai
  put(23, 12, 't'); put(25, 13, 't'); put(22, 7, 'N'); put(12, 20, 'Q'); put(10, 18, 'K');
  put(21, 20, 'N'); put(14, 21, 'N'); put(24, 21, 'Q'); put(26, 18, 'Q'); put(25, 9, 'K');
  put(2, 8, 'TT'); put(8, 8, 'T'); put(3, 16, 'T'); put(8, 17, 'TT'); put(5, 19, 'T'); put(2, 12, 'K');
  put(29, 6, 'BB'); put(37, 11, 'BB'); put(36, 9, 'B'); put(29, 15, 'B'); put(36, 15, 'L');
  put(32, 18, '[n]');                                             // the torii
  put(30, 19, 'S'); put(36, 19, 'S'); put(37, 17, 'P'); put(30, 23, 'S'); put(36, 22, 'L');
  const map = g.done();
  return {
    name: 'Networks of Exchange', unit: 2, tex: 'u2', map,
    ground: k => soften(k, map, frame++ & 1),
    shelves: [{ cx: 320, cy: 232, rx: 305, ry: 205 }, { cx: 330, cy: 320, rx: 224, ry: 130 }],
    light: { ambient: [0.72, 0.58, 0.68] },
    portals: {
      home: homeGate(384, 150),
      c4: topic(512, 190, '#c8465a', 'ch4-east-asia-warlords'),
      japan: topic(536, 340, '#d6432e', 'feudal-japan'),
      c5: topic(272, 270, '#3a8a5a', 'ch5-islamic-expressionism'),
      c6: topic(112, 220, '#5a80e0', 'ch6-europe-mongol-era')
    },
    props: [
      ['gate', 100, 68, 512, 152, gatehouse, [470, 126, 84, 26]],
      ['keep1', 40, 80, 70, 222, keep, [56, 196, 28, 24]],
      ['keep2', 40, 80, 156, 212, keep, [142, 186, 28, 24]],
      ['camel1', 36, 28, 218, 174, camel, [204, 162, 28, 11]],
      ['camel2', 36, 28, 408, 262, camel, [394, 250, 28, 11]],
      ['camel3', 36, 28, 200, 316, camel, [186, 304, 28, 11]],
      ['spice1', 30, 17, 322, 374, spices, [309, 364, 26, 9]],
      ['spice2', 30, 17, 244, 356, spices, [231, 346, 26, 9]],
      ['crate1', 12, 12, 262, 376, k => k.crate(1, 1), [257, 369, 10, 7]],
      ['barrel1', 10, 14, 330, 392, k => k.barrel(1, 1), [326, 385, 8, 7]],
      lamp('lamp1', 330, 150), lamp('lamp2', 438, 150), lamp('lamp3', 260, 382), lamp('lamp4', 330, 360), lamp('lamp5', 140, 236),
      banner('banner1', 40, 242, '#2a4f9a', '#e8b84a'), banner('banner2', 474, 190, '#c8262c', '#f4ead0'),
      ['bench', 20, 10, 468, 172, k => k.bench(1, 1), [459, 165, 18, 7]],
      ['sign', 14, 20, 444, 174, k => k.sign(1, 1), [441, 169, 8, 5]]
    ],
    signs: [{ x: 444, y: 176, name: 'Signpost', lines: ['UNIT 2: NETWORKS OF EXCHANGE', 'The Silk Road crosses the sand and the Indian Ocean laps the south. Chapters 4, 5 and 6, and Feudal Japan.', 'The purple gate takes you back to Rift Island.'] },
      { x: 478, y: 158, name: 'Chinese City Gate', lines: ['Kubilai Khan built a Chinese-style imperial city and adopted Chinese rituals.', 'Muslim architects designed and supervised the work.'], plaque: true },
      { x: 70, y: 236, name: 'Stone Castle', lines: ['Castles guarded the lands of Europe\'s feudal lords.', 'Christian rulers also borrowed Muslim ideas about how to build strong defenses.'], plaque: true },
      { x: 320, y: 236, name: 'Great Mosque', lines: ['Mosques were central buildings in Muslim cities.', 'Islam spread along trade routes, carried by merchants and Sufi holy men.'], plaque: true },
      { x: 506, y: 306, name: 'Torii Gate', lines: ['Gates like this mark places of Shinto, Japan\'s early religion.', 'Shinto honors gods and nature. Japan kept it alongside Buddhism.'], plaque: true },
      { x: 408, y: 274, name: 'Pack Camel', lines: ['Camel caravans carried trade across deserts, including the Sahara.', 'Goods and ideas moved with them.'], plaque: true },
      { x: 312, y: 400, name: 'Trading Ship', lines: ['Merchants sailed the Indian Ocean using the monsoon winds.', 'The winds change direction with the seasons, so sailors timed their trips.'], plaque: true }
    ],
    lights: [{ x: 17 * TILE + 8, y: 13 * TILE, r: 60, col: [180, 220, 255], a: 0.6 }],
    weather: 'leaves',
    smoke: [[528, 92]],
    people: [
      { name: 'Caravan Trader', sprite: 'vizier', x: 196, y: 206, wander: 1, talks: [
        ['The Abbasids were the caliphs who ruled from Baghdad. Good roads meant good business.',
          'Then the Seljuk Turks took over in Baghdad in 1055. Sultans come and go.'],
        ['Read Ibn Khaldun. He saw dynasties fade in about three generations.']
      ] },
      { name: 'Yuan Clerk', sprite: 'monk', x: 462, y: 192, talks: [
        ['Kubilai Khan conquered the Song and founded the Yuan dynasty.',
          'He would not bring back the civil service exams. I studied for nothing.'],
        ['A Venetian named Marco Polo served him for 17 years. Then he wrote about it.']
      ] },
      { name: 'Retainer', sprite: 'samurai', x: 488, y: 332, flip: true, talks: [
        ['The shogun holds the real power. The emperor still reigns.',
          'A daimyo is a regional lord with an army of his own.'],
        ['Bushido is our code: loyalty, honor and courage.']
      ] },
      { name: 'Townswoman', sprite: 'townswoman', x: 170, y: 262, wander: 1, talks: [
        ['Serfs are bound to work for a landowner who protects them.',
          'In 1215 the Magna Carta made English kings ask nobles before new taxes.'],
        ['Moscow grew rich collecting tribute for the Mongols.']
      ] }
    ]
  };
}
