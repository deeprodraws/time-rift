// Chapter 25, area "halls": the Archivist sorts calls for help into three trays, one for each world body.
// Every fact is from the textbook (Stearns, 8th ed.):
//   25.1  the IMF "to stabilize international currencies and provide loans to help countries deal with temporary economic problems";
//         the World Bank: funds "initially for postwar recovery, but ultimately to help regional growth"
//   25.2.1  the UN: "send international forces into other conflict situations", 68 times from 1945 to 2013, "to end conflicts or police settlements";
//         in 1989 the rights of children, "seeking to eliminate the most exploitative forms of child labor"
// Made up: the four calls for help (no country is named), the trays, the room and the archivist's look.
import { paintTable } from '../place.js';
import { rng, LINE } from '../../../fight/paint.js';
import { person } from './place-person.js';

// ---------- a stone hall with tall windows, morning light from the left ----------
const STONE = ['#b4ab98', '#978f82', '#7c766e', '#625e5c', '#4a484c', '#34323a'], OAK = ['#a08464', '#886c52', '#6e5644', '#554238', '#3e302e', '#2a2226'];
function room(p) {
  const { R, A, P, E } = p, r = rng(11);
  // the wall darkens in steps, away from the windows
  for (let x = 0; x < 480; x += 4) { const k = x < 176 ? 1 : x < 300 ? 2 : x < 404 ? 3 : 4; R(STONE[k], x, 0, 4, 94); }
  for (let j = 0; j < 4; j++) for (let i = -1; i < 11; i++) { const x = i * 46 + (j % 2) * 23, k = x < 160 ? 2 : x < 290 ? 3 : x < 390 ? 4 : 5; R(STONE[k], x, 36 + j * 15, 1, 15); R(STONE[k], x, 50 + j * 15, 46, 1); }
  // two windows; outside, a row of flagpoles in front of a tall office building
  for (const x of [16, 104]) {
    const far = x > 60;
    P(LINE, [[x - 5, 94], [x - 5, 44], [x + 2, 34], [x + 56, 34], [x + 63, 44], [x + 63, 94]]); P(STONE[0], [[x - 4, 94], [x - 4, 44], [x + 3, 34], [x + 55, 34], [x + 62, 44], [x + 62, 94]]); R(STONE[2], x + 60, 44, 2, 46);
    R('#8fa9b4', x, 34, 58, 54); R('#a9bfc2', x, 58, 58, 30); R('#c0cec8', x, 74, 58, 14);
    if (!far) { R('#7e95a4', x + 8, 34, 15, 54); R('#6c8294', x + 20, 34, 3, 54); } if (!far) for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) R((i + j) % 4 ? '#94aab4' : '#c8d4cc', x + 10 + i * 3, 38 + j * 5, 1, 3);
    R('#8199a2', x + 30, 66, 28, 22); for (let i = 0; i < 6; i++) R('#9fb4b8', x + 32 + i * 4, 70, 2, 2);
    (far ? [['#5c7c5c', 6], ['#54749a', 26], ['#a8743c', 47]] : [['#9a5a54', 27], ['#b89a5c', 37], ['#54749a', 47]]).forEach(([c, d]) => { R('#5a6870', x + d, 50, 1, 38); R(c, x + d + 1, 51, 7, 5); R('#d8d4c4', x + d + 1, 53, 7, 1); });
    R('#6c8468', x, 83, 58, 5); R('#587058', x, 86, 58, 2);
    for (const i of [18, 38]) { R('#4c4a50', x + i, 34, 2, 54); R('#8c8880', x + i, 34, 1, 54); } R('#4c4a50', x, 57, 58, 2); R('#8c8880', x, 57, 58, 1);
    R(LINE, x - 7, 87, 72, 6); R(STONE[0], x - 6, 88, 70, 3); R(STONE[2], x - 6, 91, 70, 2);
  }
  // shelves of gray archive boxes and tied files
  for (const [a, w] of [[188, 88], [384, 92]]) {
    R(LINE, a - 2, 36, w + 4, 58); R(OAK[2], a - 1, 37, w + 2, 57); R(OAK[0], a - 1, 37, 1, 57); R(OAK[4], a + 1, 39, w - 2, 55);
    for (let j = 0; j < 3; j++) {
      const y = 41 + j * 18; let x = a + 3;
      while (x < a + w - 9) {
        const n = r() < 0.3 ? 5 : 10; const c = [['#8c8c86', '#74746f', '#5a5a5a'], ['#7c8478', '#666e64', '#4e564e'], ['#94826a', '#7a6a56', '#5c4e42']][Math.floor(r() * 3)], t = n === 5 ? 2 + Math.floor(r() * 3) : 0;
        if (r() < 0.9) { R(LINE, x - 1, y + t - 1, n + 1, 15 - t); R(c[1], x, y + t, n - 1, 14 - t); R(c[0], x, y + t, 1, 14 - t); R(c[0], x, y + t, n - 1, 1); R(c[2], x + n - 2, y + t + 1, 1, 13 - t); if (n > 5) { R('#d4cab0', x + 2, y + 4, 5, 3); R('#4a4448', x + 3, y + 5, 3, 1); R(c[2], x + 4, y + 10); } }
        x += n;
      }
      R(OAK[1], a, y + 14, w, 2); R(OAK[0], a, y + 14, w * 0.6, 1); R(OAK[5], a, y + 16, w, 1);
    }
  }
  // a reading table's old globe would be a cliche; a plain wall clock is enough
  E(LINE, 368, 48, 9, 9); E('#5c5450', 368, 48, 8, 8); E('#c8c0ac', 368, 48, 6.6, 6.6); E('#dcd4be', 367.4, 47.4, 5, 5); R(LINE, 367, 43, 1, 5); R(LINE, 367, 48, 4, 1);
  // the table: sun lies across it in two long patches
  const sun = (x, y) => { const u = x - (y - 94) * 0.9; return (u > 40 && u < 96 && (u + 2) % 20 > 3) || (u > 140 && u < 196 && (u + 6) % 20 > 3); };
  paintTable(p, { wood: OAK, near: (x, y) => (sun(x, y) ? 0 : x < 250 ? 1 : x < 390 ? 2 : 2), edge: '#8c7050', seed: 5, board: 60 });
  // loose papers near the front edge
  for (const [x, y, c] of [[24, 212, 0], [398, 210, 1], [424, 216, 0]]) { P(LINE, [[x + 3, y - 1], [x + 41, y - 1], [x + 45, y + 21], [x - 1, y + 21]]); P(c ? '#b8ac90' : '#cfc4a8', [[x + 4, y], [x + 40, y], [x + 44, y + 20], [x, y + 20]]); for (let i = 0; i < 5; i++) R('#8c8274', x + 7, y + 4 + i * 3, 26 - (i * 7) % 11, 1); A('#ffffff', 0.25, x + 4, y, 36, 1); }
}

// ---------- three wooden trays, seen from one side ----------
const COLS = [['#22384a', '#32546a', '#a4cce0', '#dcf0fa'], ['#283e2e', '#416248', '#b0d8a4', '#dcf4d0'], ['#3a2e48', '#58486e', '#ccb8e4', '#ece0fa']];
const TX = [12, 168, 324], TW = 144;
function trays(p) {
  const { R, A, P, E } = p;
  TX.forEach((x, i) => {
    const [d, m, l] = COLS[i], w = TW, q = k => [[x + 4 + k, 99 + k], [x + w - 4 - k, 99 + k], [x + w - k, 200 - k], [x + k, 200 - k]];
    P('#1c1016', q(0).map(([a, b]) => [a + 4, b + 5]), 0.5);
    P(LINE, q(-1)); P(OAK[1], q(0)); P(OAK[0], [[x + 4, 99], [x + w - 4, 99], [x + w - 5, 101], [x + 5, 101]]); P(OAK[0], [[x + 4, 99], [x + 6, 99], [x + 2, 200], [x, 200]]); P(OAK[3], [[x + w - 6, 100], [x + w - 4, 99], [x + w, 200], [x + w - 2, 200]]);
    P(LINE, q(4)); P(d, q(5)); P(m, [[x + 11, 108], [x + w - 9, 106], [x + w - 6, 194], [x + 8, 194]]);
    for (let y = 134; y < 192; y += 4) for (let k = x + 12 + (y % 8); k < x + w - 12; k += 8) A(d, 0.5, k, y, 2, 1);      // felt
    R(d, x + 10, 131, w - 20, 1); A(l, 0.35, x + 10, 132, w - 20, 1);
    // the front board with a brass card holder
    R(LINE, x - 1, 200, w + 2, 9); R(OAK[2], x, 200, w, 7); R(OAK[0], x, 200, w, 1); R(OAK[4], x, 206, w, 1);
    R(LINE, x + w / 2 - 15, 200, 30, 7); R('#b08a4c', x + w / 2 - 14, 201, 28, 5); R('#d8cdb0', x + w / 2 - 12, 202, 24, 3); R('#6a5a50', x + w / 2 - 9, 203, 18, 1);
  });
  // a small sign in each: a coin, a young plant, a globe
  E(LINE, 30, 114, 8, 7); E('#a87c34', 30, 114, 7, 6); E('#dcb458', 29.5, 113.5, 6, 5); E('#a87c34', 30, 114, 4, 3.4); E('#f0d484', 29.5, 113.5, 3, 2.6);
  R(LINE, 181, 116, 13, 6); R('#8a5a3c', 182, 117, 11, 4); R('#b07850', 182, 117, 11, 1); R('#4c7c44', 187, 107, 1, 10); P('#7cb064', [[187, 112], [181, 111], [179, 107], [184, 107]]); P('#5c9450', [[188, 110], [193, 109], [196, 104], [190, 105]]);
E(LINE, 344, 114, 8, 7.4); E('#5c86a8', 344, 114, 7, 6.4); E('#84aac4', 343, 113, 5, 4.6); R('#dcd8cc', 337, 114, 14, 1); R('#dcd8cc', 344, 108, 1, 13); R('#dcd8cc', 339, 111, 10, 1); R('#dcd8cc', 339, 117, 10, 1); R('#dcd8cc', 341, 109, 1, 11); R('#dcd8cc', 347, 109, 1, 11);
}

// ---------- the models, one for each call ---------- 36 x 38, standing on the block's top (about y 28)
const coins = ({ R }, x, n) => { for (let i = 0; i < n; i++) { const y = 26 - i * 3; R(LINE, x - 1, y - 1, 8, 4); R('#c89840', x, y, 6, 2); R('#f0cc70', x, y, 3, 1); R('#8c6430', x + 4, y + 1, 2, 1); } };
const MODELS = {
  // coin piles that get smaller and smaller, and one coin that fell off
  money(p) { coins(p, 5, 7); coins(p, 12, 4); coins(p, 19, 2); p.R(LINE, 23, 28, 5, 3); p.R('#c89840', 24, 29, 3, 1); },
  // a small house with a patched tin roof, and a dead tree
  region({ R, P }) {
    R(LINE, 5, 14, 15, 15); R('#9c7c60', 6, 15, 13, 13); R('#b89472', 6, 15, 3, 13); R('#745848', 16, 15, 3, 13); R(LINE, 10, 20, 5, 9); R('#3c2c2c', 11, 21, 3, 7); R('#4a3a38', 16, 19, 2, 2);
    P(LINE, [[2, 16], [5, 7], [20, 7], [23, 16]]); P('#8c8480', [[4, 15], [6, 8], [19, 8], [21, 15]]); P('#a8a098', [[4, 15], [6, 8], [9, 8], [8, 15]]); P('#9c5c40', [[13, 10], [17, 10], [18, 14], [13, 14]]); for (const x of [10, 13, 18]) R('#6c6464', x, 9, 1, 6);
    R(LINE, 25, 9, 3, 20); R('#745c50', 26, 10, 1, 18); R('#745c50', 27, 13, 3, 1); R('#745c50', 29, 10, 1, 3); R('#745c50', 23, 11, 3, 1); R('#745c50', 23, 8, 1, 3);
  },
  // two walls of sandbags with a white flag between them
  truce({ R }) {
    R(LINE, 13, 1, 3, 28); R('#8c6a4c', 14, 2, 1, 26); R(LINE, 15, 1, 15, 11); R('#dcd8d0', 16, 2, 13, 9); R('#b4b0b4', 20, 2, 2, 9); R('#f4f0e6', 23, 2, 3, 9); R('#a09ca4', 27, 2, 2, 9);
    for (const x of [1, 18]) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const a = x + i * 5 + (j === 1 ? 1 : 0), y = 18 + j * 4; R(LINE, a - 1, y - 1, 7, 5); R('#a08c68', a, y, 5, 3); R('#c0ac84', a, y, 4, 1); R('#74644c', a + 4, y + 1, 1, 2); }
  },
  // a child bent under a big sack of bricks
  child({ R, P }) {
    R(LINE, 9, 20, 9, 9); R('#54607c', 10, 20, 3, 8); R('#424c66', 14, 20, 3, 8); R('#c08a64', 10, 27, 3, 1); R('#9a6a50', 14, 27, 3, 1);
    P(LINE, [[8, 13], [15, 11], [19, 14], [18, 22], [9, 22]]); P('#a86850', [[9, 14], [15, 12], [18, 15], [17, 21], [10, 21]]); R('#7c4840', 15, 14, 2, 7); R('#c88468', 10, 14, 2, 5);
    R(LINE, 5, 7, 9, 9); R('#c08a64', 6, 9, 7, 6); R('#9a6a50', 11, 11, 2, 4); R('#2c2024', 6, 8, 7, 3); R('#2c2024', 11, 10, 2, 2); R('#1d1118', 7, 12); R('#7c4c40', 7, 14, 2, 1);
    P(LINE, [[13, 6], [18, 1], [27, 3], [29, 12], [25, 18], [17, 17], [13, 12]]); P('#94805c', [[14, 7], [18, 2], [26, 4], [28, 12], [24, 17], [18, 16], [14, 12]]); P('#b49c70', [[14, 7], [18, 2], [22, 3], [18, 8], [16, 12], [14, 12]]); P('#6c5c48', [[26, 5], [28, 12], [24, 17], [20, 16], [25, 11]]);
    R('#a8543c', 19, 0, 5, 3); R('#c87050', 19, 0, 5, 1); R('#8c4434', 24, 2, 3, 2); R('#c08a64', 12, 16, 4, 2);
  },
};
const ARCHIVIST = { skin: '#e0b090', hair: '#d4d0cc', brow: '#a8a4a4', coat: '#74604c', shirt: '#dcd8cc', tie: '#6a3840', light: -1, old: 1, head: 'sides', face: 'beard', wear: 'knit', glasses: '#5a4a48' };
const spot = (i, name, sub) => ({ name, sub, col: COLS[i], box: [TX[i] - 2, 94, TW + 4, 113], label: [TX[i] + 80, 111], slots: [[TX[i] + 24, 164], [TX[i] + 84, 194]] });

export const SCENE = {
  kind: 'place', title: 'Three World Helpers',
  goal: 'The year 2000. Give each call for help to the right world body.',
  ask: d => `${d.name}: who should help?`,
  nudge: 'Push it up into one of the three trays first.',
  room: { key: 'halls25', paint: room }, board: { key: 'halls25', paint: trays }, weights: false,
  man: { key: 'archivist25', at: [288, 34], paint: (p, mood) => person(p, mood, ARCHIVIST) }, hand: [330, 118], startAt: [240, 224],
  spots: [spot(0, 'IMF', 'steady money'), spot(1, 'World Bank', 'long-term growth'), spot(2, 'United Nations', 'peace and rights')],
  pieces: {
    money: { name: 'Falling money', paint: MODELS.money }, region: { name: 'Poor region', paint: MODELS.region },
    truce: { name: 'Shaky peace', paint: MODELS.truce }, child: { name: 'Child labor', paint: MODELS.child },
  },
  items: [
    { piece: 'money', spot: 0, clue: '"Our money is losing its value! We need a loan, just for now."', why: 'The IMF keeps countries\' money steady and lends for short troubles.' },
    { piece: 'region', spot: 1, clue: '"Our region has been poor for years. We need loans to build it up."', why: 'The World Bank first paid to rebuild after war. Now it helps regions grow.' },
    { piece: 'truce', spot: 2, clue: '"The shooting has stopped. Send soldiers from many countries to guard us."', why: 'The UN sent peace forces into 68 conflicts between 1945 and 2013.' },
    { piece: 'child', spot: 2, clue: '"Children here do dangerous work all day. Who will defend them?"', why: 'In 1989 the UN called for an end to the worst kinds of child labor.' },
  ],
  end: 'Three world bodies, three different jobs.',
  learn: ['IMF means International Monetary Fund. It and the World Bank lend money.\nThe United Nations works for peace and human rights.'],
};
