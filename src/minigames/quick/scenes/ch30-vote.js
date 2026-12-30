// Chapter 30, Guatemala City, 1998: a newspaper's fact table. Every fact is from D's textbook (Stearns, 8th ed., ch 30 and 27), noted beside it.
// The First-time Voter helps check readers' letters. Only facts are checked, never anyone's choice at the polls.
import { sh, rng } from '../../../fight/paint.js';
import { wear, hair, deskLamp } from './stamp-wear.js';

// ---------- a newspaper room early in the morning, over the cathedral square ----------
function press(p) {
  const { R, P, E } = p, rnd = rng(30), wall = '#c0a894', D = '#1c1620';
  R(wall, 0, 0, 480, 150); R('#8a5c50', 0, 112, 480, 34); R(D, 0, 111, 480, 1); R(sh('#8a5c50', 0.6), 0, 112, 480, 1);
  for (let i = 0; i < 22; i++) R(sh(wall, -0.16), rnd() * 480, 40 + rnd() * 66, 5 + rnd() * 15, 1);
  // the window: a volcano, the white cathedral, candles and flowers on its steps
  [['#7c98b4', 30, 18], ['#98b0c0', 48, 14], ['#bcc4c0', 62, 12], ['#e0ccb4', 74, 14], ['#ecd4ac', 88, 12]].forEach(([c, y, h]) => R(c, 84, y, 152, h));
  P('#5c6c88', [[84, 100], [84, 88], [104, 62], [111, 56], [117, 56], [126, 66], [150, 100]]); P('#7484a0', [[84, 100], [84, 88], [104, 62], [111, 56], [114, 56], [106, 78], [98, 100]]); P('#546078', [[186, 100], [214, 78], [236, 72], [236, 100]]);
  R('#7c7468', 84, 98, 152, 46); R('#9c9080', 84, 98, 152, 1); for (let y = 126; y < 144; y += 5) R('#6a6258', 84, y, 152, 1);
  const W1 = '#e4dccc', W2 = '#b0a8a8', W3 = '#837e8c'; R(D, 127, 71, 66, 50); R(W1, 128, 72, 64, 48); R(W2, 172, 72, 20, 48); P(D, [[140, 73], [180, 73], [160, 61]]); P(W1, [[143, 72], [177, 72], [160, 63]]); P(W2, [[164, 72], [177, 72], [162, 64]]);
  [[122, 0], [180, 1]].forEach(([x, s]) => { R(D, x - 1, 57, 20, 64); R(s ? W2 : W1, x, 58, 18, 62); R(s ? W3 : W2, x + 12, 58, 6, 62); R(D, x + 5, 64, 7, 11); E(D, x + 8.5, 64, 3.5, 3); R('#b08a4c', x + 7, 67, 3, 4); R(W3, x, 79, 18, 1); R(W3, x, 98, 18, 1); E(D, x + 9, 57, 9, 9); E(s ? W2 : W1, x + 9, 57, 8, 8); R(W3, x + 12, 51, 4, 7); R(D, x - 1, 57, 20, 1); R(D, x + 8, 43, 2, 6); R(D, x + 6, 45, 6, 1); });
  R(D, 153, 97, 14, 23); E(D, 160, 97, 7, 6); R('#5e4038', 155, 98, 10, 22); R(D, 160, 98, 1, 22); E(D, 160, 82, 5, 5); E('#7c98b4', 160, 82, 3.5, 3.5); [146, 171].forEach(x => { R(W3, x, 86, 2, 34); }); R(W3, 141, 91, 38, 1);
  [[116, 120, 88], [112, 124, 96], [108, 128, 104]].forEach(([x, y, w], i) => { R(['#cfc4b4', '#b8ac9e', '#a0968c'][i], x, y, w, 4); R('#e8dccc', x, y, w, 1); });
  for (let i = 0; i < 15; i++) { const x = 114 + i * 6 + (i % 3), y = 121 + (i * 7) % 9; R('#e8e0d0', x, y, 1, 3); R('#f8c860', x, y - 2, 1, 2); } [[128, 129], [150, 130], [176, 129], [192, 130]].forEach(([x, y]) => { R('#4f6a48', x, y, 7, 3); R('#c0504a', x + 1, y - 1, 2, 2); R('#e8d0c0', x + 4, y - 1, 2, 2); });
  const F = '#7a5444'; [[80, 5], [157, 3], [233, 5]].forEach(([x, w]) => { if (w === 3) return; R(D, x - 1, 30, w + 2, 114); R(F, x, 30, w, 114); R(sh(F, 0.8), x, 30, 1, 114); }); R(D, 85, 40, 148, 1); R(F, 80, 34, 158, 6); R(sh(F, 0.8), 80, 34, 158, 1);
  // clippings on a line across the wall
  for (let x = 362; x < 480; x++) R('#54444a', x, 41 + Math.round(4 * Math.sin((x - 362) / 118 * Math.PI))); [[368, 24, 30], [398, 20, 26], [424, 26, 32], [455, 20, 27]].forEach(([x, w, h], i) => { const y = 44 + (i === 1 || i === 2 ? 1 : 0); R('#8a7468', x + 2, y + 2, w, h); R('#d8d2c4', x, y, w, h); R('#f0eadc', x, y, w, 1); R('#4a444c', x + 3, y + 3, w - 7, 3); R(['#8c98a0', '#a08c80'][i % 2], x + 3, y + 9, (w >> 1) - 1, 9); for (let q = y + 9; q < y + h - 3; q += 3) R('#8c8684', x + (w >> 1) + 4, q, (w >> 1) - 7, 1); for (let q = y + 21; q < y + h - 2; q += 3) R('#8c8684', x + 3, q, (w >> 1) - 1, 1); R('#b07a50', x + (w >> 1), y - 2, 2, 4); });
  // a computer and tied bundles of newspapers
  R(D, 362, 124, 118, 20); R('#a08468', 363, 125, 117, 19); R('#c8a884', 363, 125, 117, 2);
  R(D, 368, 88, 42, 32); R('#c4baa4', 369, 89, 40, 30); R('#e4dac4', 369, 89, 40, 1); R('#98907f', 402, 90, 7, 29); R(D, 373, 93, 28, 21); R('#2f4c58', 374, 94, 26, 19); [97, 101, 105, 109].forEach((y, i) => R('#8cc0b0', 377, y, [18, 14, 20, 9][i], 1)); R(D, 379, 120, 20, 5); R('#98907f', 380, 120, 18, 4);
  const pile = (x, y, n, w) => { for (let i = 0; i < n; i++) { R(D, x - 1, y - i * 5 - 1, w + 2, 6); R(i % 2 ? '#c8c0b0' : '#dcd4c4', x + i % 2, y - i * 5, w, 4); R('#98928c', x + i % 2, y - i * 5 + 2, w, 1); } R('#a05a40', x + (w >> 1), y - n * 5 + 4, 2, n * 5); }; pile(418, 120, 5, 26); pile(450, 120, 8, 27);
}

const K = '#3a2628', M = '#7d5c4a', L = '#ab8c66';
const civil = ({ R, P, E }) => {       // a city hall with its flag, an empty sentry box
  R(K, 0, 52, 72, 1); R(K, 10, 26, 44, 26); R(L, 12, 29, 40, 23); P(K, [[7, 27], [57, 27], [32, 13]]); P(L, [[16, 25], [48, 25], [32, 17]]); for (let x = 14; x < 52; x += 8) { R(M, x, 30, 4, 22); R(K, x + 4, 30, 1, 22); } R(K, 28, 36, 9, 16); R(K, 32, 2, 1, 12); P(M, [[33, 2], [45, 4], [33, 9]]); R(K, 59, 30, 11, 22); P(K, [[57, 31], [72, 31], [64, 24]]); R(L, 62, 34, 5, 18);
};
const peace = ({ R, P, E }) => {       // two pens and a signed paper, a dove above
  P(K, [[12, 27], [60, 27], [64, 56], [8, 56]]); P(L, [[14, 28], [58, 28], [62, 54], [10, 54]]); [33, 37, 41].forEach(y => R(M, 18, y, 36, 1)); for (let i = 0; i < 9; i++) { R(K, 17 + i, 48 + [0, -2, 1, -1, 0, -2, 0, 1, 0][i], 1, 2); R(K, 45 + i, 48 + [1, -1, 0, -2, 1, 0, -1, 0, 1][i], 1, 2); } R(M, 16, 51, 13, 1); R(M, 43, 51, 13, 1);
  E(K, 35, 15, 10, 5); E(L, 35, 14, 8, 4); E(K, 45, 11, 4, 4); E(L, 45, 11, 3, 3); R(K, 46, 10, 1, 1); P(K, [[49, 11], [53, 12], [49, 13]]); P(K, [[29, 13], [40, 13], [30, 1], [24, 3]]); P(L, [[31, 12], [37, 12], [30, 4], [27, 5]]); P(K, [[27, 14], [16, 12], [17, 19], [27, 18]]); P(L, [[27, 15], [18, 14], [19, 17], [26, 17]]);
};
const women = ({ R, P, E }) => {       // three women speaking at a table with microphones
  [[15, 20, L], [36, 16, M], [57, 20, L]].forEach(([x, y, c], i) => { if (i === 1) P(K, [[x - 7, y + 14], [x - 6, y - 4], [x, y - 8], [x + 6, y - 4], [x + 7, y + 14]]); else { E(K, x, y, 6.5, 7); E(K, x, y - 8, 3.5, 3); } P(K, [[x - 10, 46], [x - 8, y + 10], [x + 8, y + 10], [x + 10, 46]]); P(c, [[x - 8, 46], [x - 6, y + 12], [x + 6, y + 12], [x + 8, 46]]); R(L, x - 2, y + 5, 5, 6); E(L, x, y + 2, 4.5, 5.5); R(K, x - 5, y - 4, 10, 2); });
  R(K, 0, 42, 72, 14); R(M, 2, 45, 68, 9); R(L, 0, 42, 72, 2); [25, 46].forEach(x => { R(K, x, 34, 1, 8); R(K, x - 1, 31, 3, 4); }); [8, 31, 53].forEach(x => { R(K, x, 47, 11, 6); R(L, x + 1, 48, 9, 4); });
};
const letters = ({ R, P, E }) => {     // letters fly out from a small country to the globe
  E(K, 50, 28, 20, 20); E(L, 50, 28, 18, 18); [18, 28, 38].forEach(y => R(M, 50 - Math.sqrt(324 - (y - 28) ** 2), y, 2 * Math.sqrt(324 - (y - 28) ** 2), 1)); R(M, 50, 10, 1, 36); for (let y = 11; y < 46; y++) { const w = 9 * Math.sqrt(1 - ((y - 28) / 18) ** 2); R(M, 50 - w, y, 1, 1); R(M, 50 + w, y, 1, 1); }
  [[2, 36, 20, 13], [9, 16, 15, 10], [24, 46, 15, 10]].forEach(([x, y, w, h]) => { R(K, x, y, w, h); R(L, x + 1, y + 1, w - 2, h - 2); for (let i = 0; i < w / 2; i++) { const q = y + 1 + Math.round(i / (w / 2) * (h * 0.55)); R(K, x + i, q); R(K, x + w - 1 - i, q); } });
};
const line = ({ R, P, E }) => {        // a long line of people to a ballot box (figure 28.10 shows such a line in 1994)
  R(K, 0, 52, 72, 1); R(K, 50, 34, 20, 18); R(M, 52, 37, 16, 13); R(L, 50, 34, 20, 1); R(K, 55, 35, 10, 1); P(K, [[55, 22], [64, 21], [65, 34], [56, 34]]); P(L, [[56, 23], [63, 22], [64, 33], [57, 33]]); [[6, 20], [17, 23], [28, 21], [40, 24]].forEach(([x, y], i) => { P(K, [[x - 6, y + 10], [x + 6, y + 10], [x + 6, 38], [x + 4, 52], [x - 4, 52], [x - 6, 38]]); P(i % 2 ? L : M, [[x - 4, y + 12], [x + 4, y + 12], [x + 4, 37], [x - 4, 37]]); E(K, x, y + 4, 4, 5); R(M, x - 2, y + 4, 5, 3); });
};
const spread = ({ R, P, E }) => {      // one ballot box, and more behind it out to the horizon
  R(K, 0, 20, 72, 1); const b = (x, y, s) => { R(K, x, y, 12 * s, 8 * s); R(M, x + s, y + s * 2, 10 * s, 5 * s); R(L, x, y, 12 * s, 1); P(K, [[x + 4 * s, y], [x + 8 * s, y], [x + 8 * s, y - 6 * s], [x + 4 * s, y - 6 * s]]); P(L, [[x + 4 * s + 1, y], [x + 8 * s - 1, y], [x + 8 * s - 1, y - 6 * s + 1], [x + 4 * s + 1, y - 6 * s + 1]]); }; [6, 27, 50].forEach(x => b(x, 21, 1)); [12, 42].forEach(x => b(x, 32, 1.5)); b(24, 41, 2);
};

const PEOPLE = [
  { skin: '#b37a54', robe: '#4f7a84', trim: '#e0d4bc', body: wear('tee'), hat: hair('long'), hair: '#241a20', slim: 1 },                                  // a student
  { skin: '#a56c48', robe: '#d0c4ac', cloth: '#6a4458', trim: '#c08a4c', body: wear('shawl'), hat: hair('bun'), hair: '#98929a', old: 1, slim: 1 },       // a grandmother
  { skin: '#9a6242', robe: '#c8b48c', trim: '#6a5040', body: wear('shirt'), hat: hair('short'), hair: '#241c1e', beard: 'thin', wide: 1, big: 1, stripe: '#a08a68' },   // a bus driver
  { skin: '#c6936a', robe: '#6a7058', trim: '#3f4450', body: wear('shirt'), hat: hair('side'), hair: '#4a3028', specs: true },                         // a schoolteacher
];

export const SCENE = {
  kind: 'stamp',
  title: 'Facts before the vote',
  goal: 'Help the new voter: does the letter match the facts?',
  count: 4,
  items: [
    { // 27.3 (p. 803): "By 1996 civilian government had returned to Guatemala"
      book: 'By 1996, civilians, not soldiers, led the government again.', pic: civil,
      good: 'The army no longer runs our government.', bad: 'The army still runs our government.',
      why: 'By 1996 Guatemala had a civilian government again.' },
    { // ch 30 opening, figure 30.1: more than three decades of civil conflict; a peace agreement was signed in 1996
      book: 'Guatemala\'s civil war lasted over 30 years. Peace was signed in 1996.', pic: peace,
      good: 'The war ended with a peace agreement.', bad: 'No one ever signed a peace agreement.',
      why: 'The peace agreement ended more than three decades of war.' },
    { // 30.2.1: "Several countries introduced measures to increase women's role in politics"
      book: 'Several countries made new rules to bring more women into politics.', pic: women,
      good: 'More women are getting a say in politics.', bad: 'The new rules keep women out of politics.',
      why: 'As free elections spread, women in many places gained a bigger role.' },
    { // ch 30 opening: activists said that without help from Amnesty International, Americas Watch and others "we would have been dead many years ago"
      book: 'Groups abroad told the world about the killings. It saved lives here.', pic: letters,
      good: 'Help from abroad protected people here.', bad: 'Nobody abroad ever spoke up for us.',
      why: 'When the world was watching, it was harder to make people disappear.' },
    { // 30.2.1: "the triumph of democracy over apartheid in South Africa"; more than 20 other African nations
      book: 'In South Africa, people of every color can vote now.', pic: line,
      good: 'Black South Africans can vote now.', bad: 'Only white South Africans can vote now.',
      why: 'Apartheid, harsh rule by a white minority, ended there in the 1990s.' },
    { // 30.2.1: through the 1990s "literally all Latin American countries except Cuba were in the democratic camp"
      book: 'In the 1990s, all of Latin America except Cuba turned to free elections.', pic: spread,
      good: 'Most of our neighbors hold free elections.', bad: 'None of our neighbors hold free elections.',
      why: 'Country after country turned from harsh rule to free elections.' },
  ],
  learn: ['In the late 1900s, free elections spread to many more countries.'],
  end: 'The page is ready. Now each voter can decide.',
  scene: {
    key: 'vote30', calm: true, back: press, people: PEOPLE, lamp: deskLamp('#8a9098'),
    desk: '#8a6a50', cover: '#4a5a78', sleeve: '#7a4a50', cuff: '#d8ccb8', seal: '#54504e', ink: '#2c4a80', word: 'PRINT', yes: 'Print it', no: 'Do not print',
  },
};
