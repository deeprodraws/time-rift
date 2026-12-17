// Unit 9, second island: Modern World. A parliament house for chapter 28, a
// bright Tokyo skyline for chapter 29 and a summit hall among wind turbines for
// chapter 30.

import { O, lamp } from '../islandkit.js';
import { pen, rnd } from './unit6.js';
import { modernIsland, tree, fence } from './modernkit.js';
import { CAST as C28 } from '../../chapters/ch28/art.js';
import { CAST as C29 } from '../../chapters/ch29/art.js';
import { CAST as C30 } from '../../chapters/ch30/art.js';

const SAND = ['#f0c890', '#d09a62', '#946640'];
const STONE = ['#e8e4da', '#c2bdb2', '#8a857e'];
const GLASS = ['#c8f4ff', '#6ab8d8', '#2e6a8e'];
const RED = ['#e8604a', '#b8342c', '#76201e'];
const GLOW = '#ffe0a0';

// India's round parliament house, ringed with columns. 116 x 88.
function parliament(k) {
  const { P, box, ball } = pen(k);
  k.shadow(8, 81, 104, 6, 0.45);
  ball(58, 28, 24, 17, SAND); box(55, 3, 6, 10, SAND); P(O, 57, 0, 2, 5); ['#e89a30', '#f4f1e8', '#2f8a4a'].forEach((c, i) => P(c, 59, i * 2, 10, 2));
  box(8, 30, 100, 10, SAND); box(12, 38, 92, 34, ['#8a5a3a', '#6e4630', '#4a2e20']);
  for (let x = 14; x < 104; x += 9) { P(GLOW, x + 3, 46, 3, 16); box(x - 2, 40, 6, 32, SAND); }
  box(8, 71, 100, 7, SAND); box(4, 77, 108, 7, ['#d8a878', '#b07e50', '#7a5434']);
  P(O, 50, 56, 16, 22); P('#3a2418', 51, 57, 14, 21); P('#c8985e', 57, 57, 1, 21);
  k.L(58, 62, 46, [255, 200, 120], 0.6);
}

// Tokyo towers with lit signs, behind a red shrine gate. 150 x 104.
function skyline(k) {
  const { P, box } = pen(k);
  k.shadow(6, 97, 140, 6, 0.45);
  for (const [x, t, w, set] of [[6, 34, 28, ['#8a8ab0', '#5e5e86', '#3c3c5c']], [34, 14, 32, GLASS], [66, 42, 24, ['#b08a9a', '#7e5a70', '#50384a']], [90, 2, 26, ['#9aa8c8', '#66749a', '#404a68']], [116, 30, 28, GLASS]]) {
    box(x, t, w, 100 - t, set);
    for (let y = t + 5; y < 90; y += 8) for (let wx = x + 4; wx < x + w - 6; wx += 7) P(rnd(wx, y, 2) < 0.55 ? GLOW : set[2], wx, y, 4, 4);
  }
  for (const [x, y, c] of [[14, 44, '#ff5a9a'], [72, 54, '#5af0c8'], [124, 48, '#ffd040']]) {
    P(O, x, y, 10, 28); P(c, x + 1, y + 1, 8, 26);
    for (let j = 4; j < 24; j += 7) P('#ffffff', x + 3, y + j, 4, 4);
    k.L(x + 5, y + 14, 26, [255, 120, 200], 0.4);
  }
  for (const x of [54, 90]) box(x, 70, 7, 31, RED);
  box(44, 62, 63, 8, RED); P(O, 42, 59, 67, 4); P('#3a2a3a', 43, 60, 65, 2); box(50, 76, 51, 5, RED);
}

// The summit hall in Paris: a glass dome and the flags of many nations. 116 x 90.
function summit(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 83, 104, 6, 0.45);
  ball(58, 36, 36, 28, GLASS);
  for (const dx of [-24, -12, 0, 12, 24]) line(58, 9, 58 + dx, 44, '#2e6a8e');
  for (const y of [22, 34]) P('#2e6a8e', 26, y, 64, 1);
  box(10, 44, 96, 9, STONE); box(16, 52, 84, 28, STONE);
  for (const x of [22, 38, 66, 82]) { P(O, x, 58, 11, 18); P(GLOW, x + 1, 59, 9, 16); P(STONE[2], x + 5, 59, 1, 16); }
  P(O, 50, 57, 14, 23); P('#3a4a6a', 51, 58, 12, 22); box(6, 79, 104, 7, STONE);
  [['#e8503c', 4], ['#f4c430', 16], ['#3a7ae0', 92], ['#3aa84a', 104]].forEach(([c, x], i) => {
    const t = 18 + (i % 2) * 4;
    P(O, x + 1, t, 2, 62); P(O, x + 2, t + 1, 9, 9); P(c, x + 3, t + 2, 7, 7);
  });
  k.L(58, 62, 48, [190, 230, 255], 0.55);
}

function turbine(k) {
  const { trap, ball, line } = pen(k);
  k.shadow(14, 74, 20, 4, 0.4);
  trap(24, 26, 3, 7, 52, STONE);
  for (const [x, y] of [[24, 2], [3, 36], [45, 36]]) { line(24, 25, x, y, O, 4); line(24, 25, x, y, '#f4f1ea', 2); }
  ball(24, 25, 3, 3, STONE);
}

function solar(k) {
  const { P, box } = pen(k);
  k.shadow(3, 25, 56, 3, 0.4);
  for (const x of [2, 32]) {
    box(x + 12, 17, 4, 10, STONE); box(x, 4, 28, 16, ['#5a7ae0', '#2e4a9a', '#1c2e66']);
    for (let i = 7; i < 26; i += 7) P('#9ab4f4', x + i, 5, 1, 14);
    P('#9ab4f4', x + 1, 11, 26, 1); P('#e8f0ff', x + 3, 6, 3, 3);
  }
}

// A tube well pumping water into a field. 40 x 32.
function well(k) {
  const { P, box, line } = pen(k);
  k.shadow(3, 27, 34, 3, 0.4);
  box(4, 18, 20, 11, STONE); P('#6ac0e8', 6, 20, 16, 3); box(27, 6, 6, 23, ['#7a9ab0', '#56748a', '#384e60']);
  line(29, 8, 14, 10, O, 4); line(29, 9, 14, 11, '#7a9ab0', 2); P('#c8f0ff', 13, 12, 3, 8); line(31, 7, 38, 2, O, 2);
}

// A cinema with a painted film poster. 60 x 56.
function cinema(k) {
  const { P, box, ball } = pen(k);
  k.shadow(3, 51, 54, 4, 0.45);
  box(3, 14, 54, 40, ['#f0a0b8', '#c86884', '#8a4058']); box(0, 8, 60, 8, SAND);
  P(O, 9, 19, 42, 21); P('#3a6ab0', 10, 20, 40, 19);
  ball(22, 30, 6, 6, ['#f0c090', '#d89a6a', '#a86c46']); P('#1a1418', 16, 23, 13, 4);
  ball(38, 31, 5, 5, ['#f0c090', '#d89a6a', '#a86c46']); P('#1a1418', 33, 25, 11, 5); P('#f4d03f', 12, 34, 36, 3);
  for (let x = 4; x < 58; x += 6) P(GLOW, x, 11, 2, 2);
  P(O, 24, 42, 12, 12); P('#4a2438', 25, 43, 10, 11);
  k.L(30, 30, 36, [255, 190, 210], 0.5);
}

function bamboo(k) {
  const { P, box } = pen(k);
  k.shadow(3, 39, 24, 3, 0.4);
  const G = ['#a8d860', '#72a83a', '#48702a'];
  for (const [x, t] of [[5, 8], [12, 1], [19, 12]]) {
    box(x, t, 5, 42 - t, G);
    for (let y = t + 8; y < 38; y += 9) P(O, x, y, 5, 1);
    P(G[0], x + 4, t + 4, 6, 2); P(G[1], x - 4, t + 12, 5, 2);
  }
}

export default function unit9b() {
  const plaque = (x, y, name, ...lines) => ({ x, y, name, plaque: true, lines });
  return modernIsland({
    name: 'Modern World', tex: 'u9b', gate: 'unit9b',
    chapters: [['c28', 'left', '#e0902c', 'ch28-era-of-independence'], ['c29', 'top', '#e0504c', 'ch29-east-asia-pacific-rim'], ['c30', 'right', '#3a9ab8', 'ch30-power-conflict']],
    cast: { c28_voter: C28.c28_voter, c29_local: Object.values(C29)[0], c30_local: Object.values(C30)[0] },
    pave: (x, y) => (x % 12 === ((y >> 3) % 2) * 6) || y % 8 === 0 ? '#b0a494' : '#d0c4b0',
    curb: '#6a5a58',
    // fields in the south west, city paving up top, clean parkland in the east
    regions: (x, y, n) => {
      if (y < 164 + Math.sin(x / 21) * 7 && x > 140 && x < 404) return (x >> 4) % 2 === (y >> 4) % 2 ? '#5e5a76' : '#66627e';
      const west = x < 272 + Math.sin(y / 17) * 15;
      if (west && y > 300) return y % 8 < 3 ? '#7a5a38' : n < 0.5 ? '#8a9a40' : '#9aaa48';
      const i = n < 0.38 ? 0 : n < 0.55 ? 1 : n < 0.72 ? 2 : 3;
      return (west ? ['#b08a4a', '#bc9652', '#c8a25a', '#8a9a48'] : ['#4a8a5a', '#549666', '#5ea270', '#68ac78'])[i];
    },
    tufts: (P, x, y, r) => {
      if (y < 164) { if (r < 0.1) P('#8a86a4', x, y, 4, 1); return; }
      if (r < 0.16) { P(x < 272 ? '#e8c878' : '#94cc94', x, y, 1, 3); P(x < 272 ? '#7a5a2c' : '#2c5a3c', x + 2, y + 1, 1, 2); }
      else if (r < 0.2) { P('#2e3a34', x + 1, y + 2, 1, 2); P(x < 272 ? '#e8602e' : '#f4f1e8', x, y, 3, 2); }
    },
    light: { ambient: [0.7, 0.66, 0.82] },
    weather: 'petals',
    props: [
      ['parliament', 116, 88, 112, 214, parliament, [62, 186, 104, 26]],
      ['skyline', 150, 104, 272, 130, skyline, [200, 100, 144, 28]],
      ['summit', 116, 90, 430, 214, summit, [378, 186, 104, 26]],
      ['cinema', 60, 56, 74, 308, cinema, [47, 290, 54, 16]],
      ['well', 40, 32, 190, 336, well, [172, 322, 34, 13]],
      ['turbine1', 48, 78, 492, 292, turbine, [485, 284, 14, 7]],
      ['turbine2', 48, 78, 356, 168, turbine, [349, 160, 14, 7]],
      ['solar', 62, 30, 368, 346, solar, [339, 334, 58, 11]],
      ['bamboo1', 30, 44, 184, 170, bamboo, [174, 162, 20, 7]],
      ['bamboo2', 30, 44, 206, 154, bamboo, [196, 146, 20, 7]],
      ['tree1', 34, 44, 46, 258, k => tree(k), [41, 252, 10, 6]],
      ['tree2', 34, 44, 424, 364, k => tree(k, ['#ffc0d8', '#e880b0', '#a84a7a']), [419, 358, 10, 6]],
      ['tree3', 34, 44, 190, 244, k => tree(k, ['#ffc0d8', '#e880b0', '#a84a7a']), [185, 238, 10, 6]],
      ['fence1', 46, 16, 126, 344, fence, [105, 338, 42, 6]],
      ['bench', 20, 10, 350, 250, k => k.bench(1, 1), [341, 243, 18, 7]],
      lamp('lamp1', 246, 262), lamp('lamp2', 300, 214), lamp('lamp3', 244, 322), lamp('lamp4', 172, 268), lamp('lamp5', 372, 268),
      ['sign', 14, 20, 304, 340, k => k.sign(1, 1), [301, 335, 8, 5]]
    ],
    signs: [
      { x: 304, y: 344, name: 'Signpost', lines: ['UNIT 9: GLOBALIZATION, THE MODERN WORLD', 'Three chapters wait here: 28, new nations. 29, East Asia and the Pacific Rim. 30, power and conflict since 1990.'] },
      plaque(180, 222, 'Parliament House', 'India has stayed a democracy ever since independence. It is the largest working democracy in the world.'),
      plaque(108, 300, 'Cinema', 'India has the largest film industry in the world.'),
      plaque(206, 144, 'Occupation and Recovery', 'General Douglas MacArthur led the American occupation of Japan. It broke up the army and freed political prisoners.', 'A new constitution gave women the vote and took political power away from the emperor.'),
      plaque(478, 226, 'The Summit Hall', 'In 2016 a climate pact was signed here in Paris by 196 nations.', 'The goal was to keep global warming under 1.5 degrees Celsius. Each country set targets of its own.'),
      plaque(408, 340, 'Solar Panels', 'China became a world leader in making solar and wind power.', 'It also kept selling coal power plants to other countries, some of them in Africa.')
    ],
    people: [
      { name: 'Voter', sprite: 'c28_voter', x: 74, y: 250, talks: [['The British are gone. Now the hard part: building a country that works for everyone.']] },
      { name: 'City Dweller', sprite: 'c29_local', x: 236, y: 196, talks: [['Japan rebuilt, then the Pacific Rim raced ahead.', 'From ruins to skyscrapers in one lifetime.']] },
      { name: 'Delegate', sprite: 'c30_local', x: 462, y: 262, flip: true, talks: [['Since 1990 the world has had shared problems and nearly two hundred governments.', 'Getting them to agree is the trick.']] }
    ]
  });
}
