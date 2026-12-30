// Chapter 26, talk: a university city in the United States, 1968. A bookseller and you talk to a worried father whose daughter is out marching.
// Facts: Stearns 26.2.3 (page 761) and 26.4.2 (pages 771 and 772, with the table of women at work). The father, his daughter, the shop and the talk are invented.
import { rng, sh, mixc } from '../../../fight/paint.js';
import { part } from '../talk.js';

const LINE = '#150c18', W = 480, H = 270;

// ---------- people ----------
// a raincoat with a wide collar over a shirt and tie
const raincoat = (q, { m, d1, d2, l1, shirt, trim }) => {
  q.P(shirt, m([[-10, 0], [10, 0], [12, 12], [1, 40], [-12, 12]])); q.P(sh(shirt, -1), m([[-12, 0], [-4, 0], [-1, 38], [-13, 12]])); q.P(trim, m([[-3, 11], [4, 11], [3, 16], [5, 44], [-4, 44], [-2, 16]])); q.P(sh(trim, -1), m([[-3, 11], [0, 11], [0, 44], [-4, 44], [-2, 16]])); q.P(shirt, m([[9, 1], [12, 8], [6, 17], [1, 11]])); q.P(sh(shirt, -1), m([[-9, 1], [-12, 8], [-6, 17], [-1, 11]]));
  for (const z of [-1, 1]) { const lap = [[z * 9, 1], [z * 15, 2], [z * 27, 19], [z * 14, 27], [z * 3, 44], [z * 0, 40], [z * 11, 14]]; q.P(LINE, m(lap.map(([x, y]) => [x + z, y + 1]))); q.P(z < 0 ? d1 : l1, m(lap)); }
  q.P(d2, m([[2, 43], [4, 43], [6, 100], [4, 100]])); for (const y of [50, 66]) for (const x of [-8, 12]) { q.R(LINE, ...m([[x, y]])[0], 4, 4); q.R('#8a7258', ...m([[x + 0.6, y + 0.6]])[0], 2, 2); }
};
const felt = (p, part_, x, y) => {                                                     // his felt hat, lying on the counter
  const c = '#5c5a62', w = p.c.canvas.width, h = p.c.canvas.height;
  part_(p, w, h, ({ P, E }, cut) => { E(c, x, y, 22, 5); cut(); P(sh(c, -0.9), [[x - 24, y - 6], [x - 8, y - 6], [x - 8, y + 6], [x - 24, y + 6]]); P(sh(c, 0.7), [[x + 14, y - 5], [x + 23, y - 5], [x + 23, y + 1], [x + 15, y]]); });
  part_(p, w, h, ({ P }, cut) => { P(c, [[x - 13, y + 1], [x - 12, y - 12], [x - 6, y - 15], [x, y - 13], [x + 7, y - 15], [x + 12, y - 11], [x + 13, y + 1], [x + 6, y + 3], [x - 6, y + 3]]); cut(); P(sh(c, -0.9), [[x - 14, y - 16], [x - 7, y - 16], [x - 6, y + 4], [x - 14, y + 4]]); P(sh(c, 0.7), [[x + 7, y - 14], [x + 13, y - 11], [x + 12, y - 5], [x + 8, y - 6]]); P('#2c2832', [[x - 14, y - 5], [x + 14, y - 5], [x + 14, y + 1], [x + 6, y + 3], [x - 6, y + 3], [x - 14, y + 1]]); });
};
const cardigan = (q, { m, d1, d2, shirt }) => { q.P(shirt, m([[-9, 0], [10, 0], [1, 40]])); q.P(sh(shirt, -1), m([[-10, 0], [-2, 0], [0, 40]])); q.P(d2, m([[0, 38], [2, 38], [2, 100], [0, 100]])); q.P(d1, m([[10, 0], [14, 2], [3, 46], [1, 40]])); };
const FATHER = { key: 'protestdad', skin: '#dba483', hair: '#7a6660', browC: '#54443f', coat: '#9c8468', shirt: '#dcd6cc', trim: '#7a3a40', style: 'recede', glasses: '#2a2228', old: true, clothes: raincoat, build: 0.97, prop: felt };
const SELLER = { key: 'protestseller', skin: '#8a5a40', hair: '#241a20', coat: '#7a4038', shirt: '#e2d6bc', style: 'curly', soft: true, ear: '#d8b050', clothes: cardigan };

// ---------- the bookshop on a rainy evening ----------
const BOOKS = [['#7c3a38', '#a85a48'], ['#3c5a62', '#5e8486'], ['#a87a3c', '#d0a456'], ['#5a4660', '#7e6684'], ['#4e6448', '#728a60'], ['#8a5a40', '#b4805a'], ['#b0a088', '#d4c6a8']];
const wx0 = 232, wx1 = 468, wy0 = 48, wy1 = 158;                                        // the shop window
const street = (p, clear) => {
  const { c } = p, r = rng(41), dot = (col, x, y, w = 1, h = 1) => { const a = Math.max(wx0, Math.round(x)), b = Math.min(wx1, Math.round(x + w)), t = Math.max(wy0, Math.round(y)), d = Math.min(wy1, Math.round(y + h)); if (b > a && d > t) { c.fillStyle = col; c.fillRect(a, t, b - a, d - t); } };
  const SKY = clear ? ['#4a4a74', '#6e5a80', '#9a6c80', '#c88678', '#e8a878'] : ['#262a44', '#2c324c', '#343c56', '#3c4660', '#46526a'];
  for (let y = wy0; y < wy1; y++) dot(SKY[Math.min(4, Math.floor((y - wy0) / 13))], wx0, y, 240);
  // the university across the street: brick, white columns, a clock
  const br = clear ? '#7a4c50' : '#323448', br2 = clear ? '#9c6458' : '#3c4056', st = clear ? '#e0c0a4' : '#66708a', dk = clear ? '#4a3244' : '#242638', lit = clear ? '#ffd890' : '#d8a860';
  dot(br, wx0, 86, 240, 50); dot(br2, wx0, 86, 240, 2); dot(br, 326, 66, 48, 30); dot(br2, 326, 66, 48, 2); dot(br, 340, 54, 20, 14); dot(st, 338, 53, 24, 2); dot(st, 345, 58, 10, 8); dot(dk, 349, 59, 1, 4); dot(dk, 350, 62, 3, 1);
  for (let x = 236; x < wx1; x += 14) if (x < 318 || x > 376) for (const y of [92, 108]) { dot(st, x - 1, y - 1, 8, 11); dot(r() < 0.45 ? lit : dk, x, y, 6, 9); dot(st, x + 2, y, 1, 9); }
  dot(st, 322, 90, 56, 4); for (let k = 0; k < 9; k++) dot(st, 322 + k * 3.1, 89 - k, 56 - k * 6.2, 1); dot(dk, 326, 94, 48, 32); for (const x of [324, 336, 348, 360, 372]) { dot(st, x, 94, 4, 32); dot(clear ? '#f6dcc0' : '#7c88a0', x + 3, 94, 1, 32); } dot(st, 318, 126, 64, 3); dot(clear ? '#b89488' : '#505a74', 314, 129, 72, 3);
  dot(clear ? '#8a6a70' : '#363c54', wx0, 132, 240, 30); dot(clear ? '#a88478' : '#424c66', wx0, 132, 240, 1);
  if (!clear) { // wet street: lamp light runs down it
    for (let i = 0; i < 60; i++) dot(i % 3 ? '#424c66' : '#2a3048', wx0 + r() * 236, 135 + r() * 24, 6 + r() * 20, 1); for (let y = 134; y < 158; y += 2) { const q = 3 + r() * 6; dot('#c08c50', 430 - q / 2 + r() * 3, y, q, 1); } for (let y = 134; y < 156; y += 3) dot('#7a6850', 342 + r() * 14, y, 5, 1);
  }
  // a street lamp
  dot(LINE, 428, 66, 4, 92); dot(clear ? '#6a5460' : '#4c5468', 429, 66, 1, 92); dot(LINE, 423, 58, 14, 10); dot('#ffe0a0', 425, 60, 10, 7); dot('#fff4d0', 427, 61, 6, 5);
  if (clear) {
    // the marchers: young people of every kind, blank boards and candles; near rows bigger
    const CL = [['#4c6a80', '#7a9aa8'], ['#8a4a44', '#c07a5c'], ['#a88a50', '#dcbc78'], ['#5a6a4a', '#8a9a68'], ['#6a4a6a', '#a07894'], ['#c0b4a0', '#ece0c4']], SK = ['#e0ac88', '#8a5a44', '#5e3c34', '#c89070'], HR = ['#2a1e26', '#5a3a2c', '#a87a48', '#241a20'];
    for (let row = 0; row < 3; row++) { const hd = 5 + row * 2, base = 121 + row * 11;
      if (row < 2) for (const x of row ? [262, 318, 372, 448] : [244, 292, 350, 396, 436]) { const y = base - 17 - r() * 5; dot(LINE, x + 6, y, 2, 30); dot(LINE, x - 1, y - 1, 17, 12); dot('#d8c8ac', x, y, 15, 10); dot('#f2e6c8', x + 9, y, 6, 10); dot('#8a4a48', x + 2, y + 3, 10, 1); dot('#8a4a48', x + 3, y + 6, 8, 1); }
      for (let x = wx0 + r() * 8; x < wx1 + 6; x += hd * 2 + 3 + r() * 5) { const y = base + r() * 5, w = hd * 2 + 1, [a, b] = CL[Math.floor(r() * 6)], s = SK[Math.floor(r() * 4)], h = HR[Math.floor(r() * 4)], lng = r() < 0.5;
        dot(LINE, x - w / 2 - 1, y + hd + 1, w + 2, 40); dot(LINE, x - hd / 2 - 1, y - 2, hd + 2, hd + 5); if (lng) dot(h, x - hd / 2 - 1, y, hd + 2, hd + 3); dot(a, x - w / 2, y + hd + 3, w, 40); dot(a, x - w / 2 + 1, y + hd + 2, w - 2, 1); dot(b, x + w / 2 - 2 - row, y + hd + 3, 2 + row, 40); dot(sh(s, -0.8), x - hd / 2, y, hd, hd + 2); dot(s, x - hd / 2 + 2, y, hd - 2, hd + 1); dot(h, x - hd / 2, y - 1, hd, 2 + row * 0.6); dot(h, x - hd / 2, y, 1 + (row > 1), hd - 1);
        if (r() < 0.4) { dot('#f0e4c8', x + w / 2 - 2, y + hd + 1, 2, 5); dot('#ffd060', x + w / 2 - 2, y + hd - 2, 2, 3); dot('#fff4c0', x + w / 2 - 2, y + hd - 1, 1, 1); } } }
  } else { // three people under umbrellas, and the rain on the glass
    for (const [x, col] of [[254, '#5a3c4c'], [284, '#3a4c60'], [410, '#4a4a44']]) { dot(LINE, x - 5, 118, 11, 30); dot(col, x - 4, 119, 9, 28); dot('#1c1a2a', x - 3, 145, 3, 6); dot('#1c1a2a', x + 2, 145, 3, 6); for (let k = 0; k < 7; k++) dot(k === 6 ? LINE : sh(col, 0.3), x - 5 - k * 1.4, 106 + k, 11 + k * 2.8, 1); }
    for (let i = 0; i < 95; i++) { const x = wx0 + r() * 236, y = wy0 + r() * 104, l = 3 + r() * 7; dot('#7c8aa4', x, y, 1, l); if (i % 4 === 0) dot('#b4c0d0', x, y + l, 1, 2); }
  }
};
const frame = ({ R }) => {
  const c = '#5c3a34', l = '#8a5a44', d = '#3a2430';
  for (const [x, y, w, h] of [[wx0 - 8, wy0 - 8, wx1 - wx0 + 16, 8], [wx0 - 8, wy1, wx1 - wx0 + 16, 7], [wx0 - 8, wy0 - 8, 8, wy1 - wy0 + 15], [wx1, wy0 - 8, 8, wy1 - wy0 + 15], [306, wy0, 5, wy1 - wy0], [390, wy0, 5, wy1 - wy0], [wx0, 74, wx1 - wx0, 3]]) { R(LINE, x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h); }
  R(l, wx0 - 8, wy0 - 8, wx1 - wx0 + 16, 1); R(l, wx0 - 8, wy1, wx1 - wx0 + 16, 1); R(d, wx0 - 8, wy1 + 5, wx1 - wx0 + 16, 2); R(l, wx0 - 1, wy0, 1, wy1 - wy0); for (const x of [310, 394]) R(l, x, wy0, 1, wy1 - wy0);
};
const ROOM = {
  key: 'protestshop', hat: [38, 212],
  back(p) {
    const { R } = p, r = rng(12), C = ['#2c2032', '#342538', '#3c2a3c', '#443040'];
    for (let y = 0; y < 180; y++) R(C[Math.min(3, Math.floor(y / 46))], 0, y, W, 1); R('#241a2a', 206, 0, 2, 180);
    // shelves of paperbacks up to the ceiling
    R(LINE, 0, 34, 207, 146); R('#4a3032', 0, 34, 206, 146); R('#6c4640', 204, 34, 2, 146);
    for (let s = 0; s < 5; s++) { const y = 38 + s * 29; for (const [a, b] of [[3, 66], [70, 134], [138, 202]]) { R('#1c121e', a, y, b - a, 25);
      for (let x = a + 1; x < b - 4;) { const w = 3 + Math.floor(r() * 5), h = 15 + Math.floor(r() * 7), k = BOOKS[Math.floor(r() * 7)]; if (r() < 0.09 && x < b - 16) { x += 2; R('#1c121e', x, y, 4, 4); continue; } R(k[0], x, y + 25 - h, w, h); R(k[1], x + w - 1, y + 25 - h, 1, h); R('#120a14', x + w, y + 25 - h, 1, h); if (w > 4) { R(mixc(k[1], '#f0dcb0', 0.5), x + 1, y + 29 - h, w - 2, 2); if (r() < 0.5) R(mixc(k[1], '#f0dcb0', 0.3), x + 1, y + 20, w - 2, 1); } x += w + 1; } }
      R('#5e3e3a', 0, y + 25, 204, 3); R('#84584a', 0, y + 25, 204, 1); R('#1c121e', 0, y + 28, 204, 1); }
    R('#2e2030', 208, 166, 272, 14); R('#4a3238', 208, 166, 272, 1);
  },
  // the lamp over the counter wins against the gray evening
  light(p) { const { R, P } = p; for (let s = 0; s < 5; s++) { const y = 38 + s * 29; R('#c88a5c', 40 + s * 4, y + 25, 164 - s * 4, 1); } const r = rng(12); for (let s = 0; s < 5; s++) for (let i = 0; i < 16; i++) R('#e0a870', 60 + r() * 140, 38 + s * 29 + 8 + r() * 4, 1, 10); P('#a8705a', [[204, 34], [206, 34], [206, 178], [204, 178]]); },
  shut(p) { street(p, false); frame(p); },
  open(p) { street(p, true); frame(p); },
  chair(p) { // the lamp, hanging over the counter
    const { R } = p; R(LINE, 213, 0, 1, 44); part(p, W, H, ({ P }, cut) => { P('#5e7a6a', [[208, 44], [219, 44], [228, 58], [199, 58]]); cut(); P('#40584e', [[196, 42], [210, 42], [206, 60], [196, 60]]); P('#8aa488', [[218, 44], [230, 60], [224, 60], [216, 46]]); }); R('#ffe6a0', 206, 59, 16, 2); R('#fff6d8', 210, 61, 8, 1);
  },
  desk_(p) {
    const { R, P } = p, r = rng(9), C = ['#6a4036', '#754a3c', '#805442'];
    R(LINE, 0, 177, W, 93); for (let i = 0; i < 52; i++) R(C[Math.min(2, Math.floor(i / 17))], 0, 178 + i, W, 1); R('#b87c56', 0, 178, W, 1); for (let i = 0; i < 60; i++) R(i % 2 ? '#8c5e4a' : '#5e3832', r() * W, 181 + r() * 47, 12 + r() * 40, 1);
    R('#b87c56', 0, 230, W, 1); R(LINE, 0, 231, W, 2); R('#402630', 0, 233, W, 37); for (let x = 8; x < W; x += 94) { R('#2c1a26', x, 239, 82, 31); R('#54343a', x, 239, 82, 1); R('#54343a', x + 81, 239, 1, 31); }
    // piles of books for sale and one that lies open
    const book = (x, y, w, h, k) => { R(LINE, x - 1, y - 1, w + 2, h + 2); R(BOOKS[k][0], x, y, w, h); R(BOOKS[k][1], x, y, w, 1); R('#d8ccb0', x + w - 5, y + 1, 5, h - 2); R('#a89a84', x + w - 5, y + h - 2, 5, 1); R(mixc(BOOKS[k][1], '#f0dcb0', 0.6), x + 6, y + (h >> 1), w * 0.45, 1); };
    book(152, 215, 46, 7, 1); book(155, 208, 42, 6, 0); book(150, 201, 45, 6, 2); book(156, 195, 38, 5, 3); book(154, 188, 41, 6, 4);
    P(LINE, [[76, 199], [104, 195], [106, 199], [108, 195], [136, 199], [142, 221], [109, 217], [106, 219], [103, 217], [70, 221]]); P('#c4b498', [[77, 200], [103, 196], [105, 200], [105, 217], [102, 216], [72, 220]]); P('#e6dabc', [[107, 200], [109, 196], [135, 200], [140, 220], [110, 216], [107, 217]]); for (let k = 0; k < 5; k++) { P('#8f8270', [[80 - k, 203 + k * 3], [100, 201 + k * 3], [100, 202 + k * 3], [80 - k, 204 + k * 3]]); P('#a89a82', [[112, 201 + k * 3], [132 + k - (k === 4 ? 9 : 0), 203 + k * 3], [132 + k - (k === 4 ? 9 : 0), 204 + k * 3], [112, 202 + k * 3]]); }
  },
};

export const SCENE = {
  kind: 'talk', who: FATHER, friend: SELLER, room: ROOM, keepOrder: true, steps: ['worry', 'doubt', 'sad', 'away', 'give'],
  title: 'My Daughter Is Out There',
  goal: 'United States, 1968: calm a worried father',
  intro: 'This is my bookshop. His daughter is a student, and she is out marching tonight.',
  items: [
    { // 26.2.3: at major American universities unrest focused on the nation's growing involvement in the war against communist forces in Vietnam
      say: 'She is a student. What does a war in Asia have to do with her?',
      tip: 'Our own country is fighting in Vietnam. Students all over America protest that.',
      replies: [
        { t: 'It is her own country\'s war.', ok: true, back: 'Our war. Yes. I read about it every day.' },
        { t: 'Americans are not fighting there.', back: 'Of course they are! I read the paper.', mood: 'doubt' },
        { t: 'Students have never talked about it.', back: 'She talks about nothing else at dinner.', mood: 'doubt' },
      ],
      why: 'Many colleges saw protests against the Vietnam War in the 1960s.',
    },
    { // 26.2.3: young people targeted the materialism of their societies, seeking more idealistic goals and greater justice
      say: 'I gave her a house, a car, good clothes. What more is there?',
      tip: 'Many students say life is about more than buying things. They want justice.',
      replies: [
        { t: 'She wants justice, not more things.', ok: true, back: 'I worked so hard for those things.' },
        { t: 'She wants a much bigger house.', back: 'No. She says our house is too big.', mood: 'doubt' },
        { t: 'She only wants nicer clothes.', back: 'She gave half of her clothes away.', mood: 'doubt' },
      ],
      why: 'It was not only here: in 1968 French students nearly began a revolution.',
    },
    { // 26.4.2: table, women were 35.54 percent of the American workforce in 1968; a persistent earnings gap; the new feminism, Betty Friedan
      say: 'She talks of women\'s rights. But a woman\'s place is at home.',
      tip: 'More than a third of American workers are women. Yet they earn less than men.',
      replies: [
        { t: 'Many women work, and for less pay.', ok: true, back: 'My own sister works, and she earns less.' },
        { t: 'Hardly any women have a job.', back: 'Then why would they need new rights?', mood: 'doubt' },
        { t: 'Women already get the same pay.', back: 'Then she has nothing to march for.', mood: 'doubt' },
      ],
      why: 'Writers like Betty Friedan asked for equal rights. Not all women agreed.',
    },
    { // 26.2.3 with figure 26.3: Washington, August 1963, more than 250,000 people, entirely peaceful; civil rights legislation passed
      say: 'And marching never changed anything.',
      tip: 'In 1963, 250,000 people marched for the rights of Black Americans. New laws followed.',
      replies: [
        { t: 'After 1963 there were new laws.', ok: true, back: 'I saw that march on television. So many people.' },
        { t: 'Nobody came to that march.', back: 'A quarter of a million came. I saw it.', mood: 'doubt' },
        { t: 'You are right. Nothing came of it.', back: 'Then I will go out and take her home.', mood: 'hard' },
      ],
      why: 'Martin Luther King Jr. spoke there. The whole day was peaceful.',
    },
  ],
  end: 'The rain stops, and he goes to look for her',
  learn: [ // 26.2.3: new rights for students and other reforms, combined with police repression, ended the most intense protests
    'Students won some new rights, but police also put protests down.',
    'Students in the 1960s protested against the Vietnam War and for more justice',
    'Many women worked, but for less pay. A new fight for women\'s rights began',
    'In 1963 more than 250,000 people marched in Washington, and new laws followed',
  ],
};
