// Unit 9, first island: Cold War Age. A satellite dish for chapter 25, the
// Berlin Wall for chapter 26 and a painted palace for chapter 27.

import { O, lamp } from '../islandkit.js';
import { pen, rnd } from './unit6.js';
import { modernIsland, tree, fence } from './modernkit.js';
import { CAST as C25 } from '../../chapters/ch25/art.js';
import { CAST as C26 } from '../../chapters/ch26/art.js';
import { CAST as C27 } from '../../chapters/ch27/art.js';

const STEEL = ['#dfe6ee', '#a8b2c0', '#6c768a'];
const CONC = ['#c9c6c0', '#a19e9a', '#6e6b6c'];
const WHITE = ['#fbf4e4', '#e4d8bc', '#b4a488'];
const TERRA = ['#e08a5a', '#bc5e38', '#7e3a24'];
const GLOW = '#ffe0a0';

// The great dish on its control hut. 104 x 96.
function dish(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 90, 90, 6, 0.45);
  box(12, 60, 80, 33, STEEL); box(8, 56, 88, 6, CONC);
  for (const x of [18, 34, 66]) { P(O, x, 68, 14, 12); P('#7df0ff', x + 1, 69, 12, 10); P('#d8fbff', x + 2, 70, 4, 8); P('#3a7a9a', x + 7, 69, 1, 10); }
  P(O, 49, 70, 12, 23); P('#3a3a5a', 50, 71, 10, 22);
  line(52, 56, 52, 40, O, 9); line(52, 56, 52, 40, STEEL[1], 7);
  ball(46, 28, 34, 24, STEEL); ball(48, 30, 27, 18, ['#8a96aa', '#aab4c6', '#c8d2e0'], null);
  for (const [x, y] of [[20, 24], [46, 8], [70, 36]]) line(48, 30, x, y, '#6c768a');
  line(48, 30, 76, 6, O, 3); line(48, 30, 76, 6, STEEL[0], 1); ball(78, 5, 4, 4, ['#ffb0a0', '#e0503c', '#8a2a20']);
  for (let r = 9; r <= 17; r += 4) for (let a = -0.9; a < 0.4; a += 0.08) P('#7df0ff', Math.round(80 + Math.cos(a) * r), Math.round(6 + Math.sin(a) * r), 2, 1);
  k.L(52, 75, 40, [125, 240, 255], 0.6);
}

// Two stacks of shipping containers. 66 x 50.
function containers(k) {
  const { P, box } = pen(k);
  k.shadow(3, 45, 60, 4, 0.45);
  for (const [x, y, set] of [[2, 30, ['#e0705a', '#b84430', '#7a2a1c']], [34, 30, ['#5ab0c8', '#2f7f9a', '#1c5468']], [16, 13, ['#f4c860', '#d09a28', '#8a6414']]]) {
    box(x, y, 30, 17, set);
    for (let i = 4; i < 27; i += 4) P(set[2], x + i, y + 2, 1, 13);
    P('#f4f1e8', x + 10, y + 6, 10, 4); P(set[2], x + 11, y + 7, 8, 2);
  }
}

// A shop window full of television sets. 58 x 44.
function tvShop(k) {
  const { P, box } = pen(k);
  k.shadow(3, 40, 52, 3, 0.4);
  box(2, 8, 54, 35, WHITE); box(0, 2, 58, 9, TERRA);
  for (let x = 2; x < 56; x += 8) P('#fbf4e4', x, 4, 4, 5);
  for (const [x, c] of [[7, '#7df0ff'], [23, '#ff9ad8'], [39, '#ffe066']]) { box(x, 16, 13, 12, ['#5a5668', '#3a3648', '#26222e']); P(c, x + 2, 18, 8, 7); P('#ffffff', x + 3, 19, 2, 2); P(O, x + 4, 28, 5, 3); }
  P(O, 5, 32, 48, 7); P('#8a5a3a', 6, 33, 46, 5);
  k.L(29, 22, 36, [190, 220, 255], 0.55);
}

// The Berlin Wall, painted on the west side, with a watchtower. 176 x 92.
function wall(k) {
  const { P, box, line } = pen(k);
  k.shadow(4, 85, 168, 6, 0.45);
  box(130, 30, 12, 50, CONC); box(122, 14, 30, 19, CONC); box(118, 8, 38, 7, ['#7a7a86', '#565664', '#383844']);
  P(O, 126, 19, 22, 9); P(GLOW, 127, 20, 20, 7); for (const x of [133, 140]) P(O, x, 19, 1, 9);
  line(120, 6, 104, 0, '#ffe8b0', 2);
  for (let i = 0; i < 14; i++) {
    if (i === 7 || i === 8) continue;   // where it came down
    const x = 4 + i * 12, y = 54 + (i % 3 === 1 ? 1 : 0);
    box(x, y, 13, 87 - y, CONC); P(O, x, y - 5, 13, 6); P(CONC[0], x + 1, y - 4, 11, 4);
    const col = ['#e0503c', '#f4c430', '#3aa0d8', '#5ab85a', '#c060c8'][i % 5];
    if (i % 2 === 0) { P(col, x + 3, y + 10, 8, 5); P(col, x + 2, y + 17, 6, 3); P('#ffffff', x + 5, y + 11, 3, 2); }
    else { line(x + 2, y + 22, x + 10, y + 8, col, 2); P(col, x + 3, y + 24, 7, 2); }
    for (let j = 0; j < 4; j++) P('#8a8786', x + 2 + Math.floor(rnd(i, j, 3) * 8), y + 3 + Math.floor(rnd(j, i, 4) * 26), 2, 1);
  }
  for (const [x, y, w, h] of [[88, 76, 9, 8], [98, 80, 11, 6], [108, 74, 7, 9], [92, 84, 8, 4]]) box(x, y, w, h, CONC);
}

// A war broken house. 66 x 58.
function bombed(k) {
  const { P, box, bricks, line } = pen(k);
  k.shadow(4, 52, 58, 5, 0.45);
  [8, 6, 14, 24, 32, 28].forEach((t, i) => { const x = 6 + i * 9; P(O, x - 1, t - 1, 11, 55 - t); bricks(x, t, 9, 53 - t, '#9a7a70', '#66504c', '#ac8c80'); P('#c8b0a4', x, t, 9, 2); });
  for (const [x, y] of [[11, 18], [11, 36], [31, 34]]) { P(O, x, y, 10, 12); P('#1c1420', x + 1, y + 1, 8, 10); }
  line(16, 12, 40, 34, O, 4); line(16, 13, 40, 34, '#6e4e36', 2);
  for (const [x, y, w] of [[0, 46, 10], [48, 48, 13], [26, 50, 9], [57, 44, 8]]) box(x, y, w, 7, CONC);
}

// A palace whose front is one long mural, flag on top. 112 x 96.
function mural(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 89, 100, 6, 0.45);
  box(6, 34, 100, 57, WHITE); box(2, 27, 108, 9, TERRA); box(36, 16, 40, 13, TERRA);
  P(O, 55, 0, 2, 17); ['#2f8a4a', '#fbf4e4', '#c8262c'].forEach((c, i) => P(c, 57 + i * 7, 1, 7, 10)); P('#8a5a2a', 66, 4, 3, 3);
  P(O, 13, 41, 86, 26); P('#3a7ab8', 14, 42, 84, 24);
  ball(56, 52, 10, 9, ['#fff0a0', '#f4c430', '#d89018'], null);
  for (let a = Math.PI; a < Math.PI * 2; a += 0.35) line(56, 52, Math.round(56 + Math.cos(a) * 20), Math.round(52 + Math.sin(a) * 10), '#f4c430');
  for (let x = 14; x < 98; x++) { const h = 8 + Math.round(Math.sin(x / 7) * 3); P(x % 30 < 15 ? '#3f8a4a' : '#2a6a3a', x, 66 - h, 1, h); }
  for (const [x, c] of [[22, '#c8262c'], [36, '#e8802e'], [76, '#c8262c'], [88, '#f4d03f']]) { P(O, x - 1, 51, 8, 15); P(c, x, 56, 6, 10); P('#8a5a3a', x + 1, 52, 4, 4); line(x + 3, 58, x + 9, 48, '#8a5a3a', 2); }
  for (const x of [12, 30, 74, 92]) { P(O, x, 72, 9, 14); P(GLOW, x + 1, 73, 7, 12); P('#7a4a2a', x + 4, 73, 1, 12); }
  P(O, 47, 70, 18, 21); P('#6a3a24', 48, 71, 16, 20); P('#8a5234', 49, 72, 6, 19); P(O, 56, 71, 1, 20);
  k.L(56, 76, 46, [255, 200, 120], 0.6);
}

function fountain(k) {
  const { P, box, ball } = pen(k);
  k.shadow(2, 27, 40, 3, 0.4);
  ball(22, 22, 20, 8, CONC); ball(22, 20, 16, 5, ['#c8f0ff', '#62b4e0', '#2a6a9a'], null);
  box(19, 9, 7, 13, CONC); ball(22, 9, 8, 3, CONC);
  for (const [x, y] of [[22, 2], [18, 4], [26, 4], [15, 9], [29, 9], [13, 15], [31, 15]]) P('#d8f4ff', x, y, 1, 3);
}

function cactus(k) {
  const { P, box } = pen(k);
  k.shadow(3, 31, 20, 3, 0.4);
  const G = ['#8cc86a', '#4e9048', '#2e6434'];
  box(10, 4, 8, 29, G); box(2, 10, 6, 13, G); box(6, 18, 6, 5, G); box(20, 7, 6, 12, G); box(16, 14, 6, 5, G);
  for (const [x, y] of [[13, 9], [13, 17], [13, 25], [4, 14], [22, 11]]) P('#f4f1c8', x, y, 1, 1);
  P('#e85a8a', 12, 2, 4, 3);
}

// A rocket on its stand, for the race into space. 30 x 62.
function rocket(k) {
  const { box, trap, ball } = pen(k);
  k.shadow(3, 57, 26, 4, 0.45);
  box(2, 54, 26, 7, CONC);
  trap(15, 4, 2, 12, 12, TERRA); box(9, 16, 12, 34, STEEL); ball(15, 26, 3, 3, ['#c8f0ff', '#5a9ad8', '#2a5a9a']);
  box(9, 38, 12, 5, TERRA); trap(6, 40, 1, 8, 14, TERRA); trap(24, 40, 1, 8, 14, TERRA); trap(15, 50, 8, 12, 5, ['#8a8a96', '#5a5a68', '#34343e']);
}

export default function unit9() {
  const plaque = (x, y, name, ...lines) => ({ x, y, name, plaque: true, lines });
  return modernIsland({
    name: 'Cold War Age', tex: 'u9', gate: 'unit9',
    chapters: [['c25', 'left', '#3c9cd4', 'ch25-globalization'], ['c26', 'top', '#7a8ae0', 'ch26-cold-war-west-east'], ['c27', 'right', '#d8682e', 'ch27-latin-america']],
    cast: { c25_dishman: C25.c25_dishman, c26_local: Object.values(C26)[0], c27_local: Object.values(C27)[0] },
    pave: (x, y) => ((y >> 3) % 2 === 0 && (x + (y >> 3) * 5) % 12 === 0) || y % 8 === 0 ? '#8a8894' : '#aaa8b4',
    curb: '#4a4658',
    // green west coast, a grey divided middle up top, warm earth in the south east
    regions: (x, y, n) => {
      const i = n < 0.38 ? 0 : n < 0.55 ? 1 : n < 0.72 ? 2 : 3;
      if (y < 164 + Math.sin(x / 23) * 6 && x > 140 && x < 404) return ['#6c6e7a', '#6c6e7a', '#767884', '#5c6470'][i];
      return (x < 272 + Math.sin(y / 19) * 16 ? ['#3f7466', '#488272', '#52907c', '#5a9a80'] : ['#a8663e', '#b87448', '#c28252', '#8a7a40'])[i];
    },
    tufts: (P, x, y, r) => {
      if (y < 164) { if (r < 0.2) { P('#4a4c58', x, y, 3, 2); P('#a8aab4', x, y - 1, 2, 1); } return; }
      if (r < 0.16) { P(x < 272 ? '#8ccc9a' : '#dcae68', x, y, 1, 3); P(x < 272 ? '#2e5a50' : '#7a4a2c', x + 2, y + 1, 1, 2); }
      else if (r < 0.19) { P('#2e3a34', x + 1, y + 2, 1, 2); P(x < 272 ? '#f4f1e8' : '#f4c430', x, y, 3, 2); }
    },
    light: { ambient: [0.66, 0.64, 0.82] },
    weather: 'ash',
    props: [
      ['dish', 104, 96, 112, 214, dish, [68, 188, 86, 24]],
      ['wall', 176, 92, 272, 128, wall, [188, 98, 170, 28]],
      ['mural', 112, 96, 432, 214, mural, [378, 184, 106, 28]],
      ['containers', 66, 50, 76, 308, containers, [45, 290, 62, 16]],
      ['tvshop', 58, 44, 188, 242, tvShop, [161, 224, 54, 16]],
      ['bombed', 66, 58, 190, 154, bombed, [160, 136, 60, 16]],
      ['rocket', 30, 62, 356, 160, rocket, [342, 148, 28, 12]],
      ['fountain', 44, 32, 350, 242, fountain, [330, 228, 40, 13]],
      ['cactus1', 28, 34, 484, 300, cactus, [478, 294, 12, 6]],
      ['cactus2', 28, 34, 372, 362, cactus, [366, 356, 12, 6]],
      ['tree1', 34, 44, 44, 262, k => tree(k), [39, 256, 10, 6]],
      ['tree2', 34, 44, 150, 362, k => tree(k), [145, 356, 10, 6]],
      ['fence1', 46, 16, 214, 326, fence, [193, 320, 42, 6]],
      ['fence2', 46, 16, 430, 334, fence, [409, 328, 42, 6]],
      lamp('lamp1', 246, 262), lamp('lamp2', 300, 214), lamp('lamp3', 244, 322), lamp('lamp4', 172, 268), lamp('lamp5', 372, 268),
      ['sign', 14, 20, 304, 340, k => k.sign(1, 1), [301, 335, 8, 5]]
    ],
    signs: [
      { x: 304, y: 344, name: 'Signpost', lines: ['UNIT 9: GLOBALIZATION, THE COLD WAR AGE', 'Three chapters wait here: 25, the world wired together. 26, the West and the East. 27, Latin America.'] },
      plaque(164, 222, 'The Big Dish', 'By the mid-1960s a system of satellites linked the continents. TV pictures and phone calls could cross the world.', 'In 1990 the World Wide Web joined in. Messages could now arrive almost at once.'),
      plaque(206, 256, 'TV Shop Window', 'Shows and music from many countries play here. India has its own huge film industry, called Bollywood.'),
      plaque(226, 156, 'Bombed Houses', 'The war left large parts of Europe in ruins. Homes, bridges and railways were broken.', 'For about two years after 1945, nobody could be sure that Europe would recover.'),
      plaque(318, 140, 'The Wall', 'In 1961 a wall went up through Berlin to stop people leaving the East.', 'It came down in 1989, and Germany was united again in 1990.'),
      plaque(478, 226, 'The Mural Wall', 'After the revolution Mexico told its story on public walls. A mural costs a lot and takes a long time.', 'Later, rebels in Cuba and Nicaragua turned to posters. They were cheap and reached many people.'),
      plaque(372, 246, 'The Palace', 'One party, the PRI, ruled Mexico from the 1940s to 2000. It offered calm and steady government.')
    ],
    people: [
      { name: 'Dish Engineer', sprite: 'c25_dishman', x: 74, y: 250, talks: [['One satellite, and a phone call jumps an ocean.', 'That is what people mean by globalization: everything wired to everything.']] },
      { name: 'Berliner', sprite: 'c26_local', x: 236, y: 196, talks: [['For years two great powers faced each other, and Europe was split down the middle.', 'They called it the Cold War.']] },
      { name: 'Townsperson', sprite: 'c27_local', x: 462, y: 262, flip: true, talks: [['Revolution here, reaction there. Latin America has seen both.', 'The painted walls remember which was which.']] }
    ]
  });
}
