// Chapter 28, talk: Tehran, Iran, late in 1978. A building worker and you talk to a young soldier who guards a street for the shah.
// Facts: Stearns 28.3 (page 838) and 28.3.1 (pages 839 and 840, with figure 28.9). The soldier, the worker and the talk itself are invented.
import { rng, sh, mixc } from '../../../fight/paint.js';
import { part } from '../talk.js';

const LINE = '#150c18', W = 480, H = 270;

// ---------- people ----------
const dome = (P, c, x, y, s = 1) => { P(c, [[x - 19 * s, y], [x - 19 * s, y - 9 * s], [x - 15 * s, y - 17 * s], [x - 7 * s, y - 21 * s], [x + 7 * s, y - 21 * s], [x + 15 * s, y - 17 * s], [x + 19 * s, y - 9 * s], [x + 19 * s, y], [x + 21 * s, y + 3 * s], [x - 21 * s, y + 3 * s]]); };
// a steel helmet; at the end he has taken it off and holds it
const helmet = (p, part_, { sh, o, lean, mood }) => {
  if (mood === 'leave') return; const c = o.steel, x = 50;
  part_(p, 100, 76, ({ P }, cut) => { dome(P, c, x, 33); cut(); P(sh(c, -0.9), [[26, 8], [42, 8], [38, 20], [38, 38], [26, 38]]); P(sh(c, 0.6), [[57, 13], [65, 18], [67, 26], [62, 22], [57, 17]]); P(sh(c, -1.2), [[28, 33], [72, 33], [72, 34], [28, 34]]); });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) p.R('#3a2c2a', 50 + s * (15 - i * 0.6) + (s < 0 ? 0 : -1) + lean * 0.2, 49 + i, 1, 1);
};
const heldHelmet = (p, part_, x, y) => { const c = '#66694e', w = p.c.canvas.width, h = p.c.canvas.height; part_(p, w, h, ({ P }, cut) => { dome(P, c, x, y + 4, 0.9); cut(); P(sh(c, -0.9), [[x - 22, y - 18], [x - 8, y - 18], [x - 10, y + 8], [x - 22, y + 8]]); P(sh(c, 0.6), [[x + 7, y - 13], [x + 14, y - 8], [x + 15, y - 1], [x + 8, y - 8]]); P(sh(c, -1.2), [[x - 22, y + 4], [x + 22, y + 4], [x + 22, y + 5], [x - 22, y + 5]]); }); };
// a plain field jacket with two pockets, and a web belt strap over it
const field = (q, { m, d1, d2, l1 }) => {
  q.P(d2, m([[0, 14], [1, 14], [1, 100], [0, 100]])); for (const z of [-1, 1]) { q.P(LINE, m([[z * 1, 15], [z * 9, 1], [z * 13, 4], [z * 13, 14], [z * 4, 21]])); q.P(z < 0 ? d1 : l1, m([[z * 2, 14], [z * 9, 2], [z * 12, 5], [z * 12, 13], [z * 4, 19]])); }
  for (const z of [-1, 1]) { const a = z < 0 ? -26 : 8; q.P(LINE, m([[a, 34], [a + 18, 34], [a + 18, 53], [a, 53]])); q.P(z < 0 ? d1 : sh('#74745a', 0.1), m([[a + 1, 35], [a + 17, 35], [a + 17, 52], [a + 1, 52]])); q.P(LINE, m([[a, 40], [a + 18, 40], [a + 18, 41], [a, 41]])); q.R(LINE, ...m([[a + 8, 37]])[0], 2, 2); }
  for (const y of [30, 46, 62]) q.R(LINE, ...m([[3, y]])[0], 2, 2);
};
const strap = (p, part_, { m }) => part_(p, 140, 100, ({ P }, cut) => { P('#8a7a58', m([[19, 12], [25, 11], [-20, 84], [-28, 84]])); cut(); P('#a8966c', m([[23, 11], [25, 11], [-20, 84], [-22, 84]])); });
const flatcap = (p, part_, { sh, o, lean }) => { const c = o.cap; part_(p, 100, 76, ({ P }, cut) => { P(c, [[31, 27], [30, 20], [37, 13], [52, 11], [66, 15], [71, 23], [69, 29], [34, 30]]); cut(); P(sh(c, -0.9), [[26, 8], [42, 8], [40, 32], [26, 32]]); P(sh(c, 0.6), [[54, 12], [66, 16], [68, 20], [56, 16]]); }); part_(p, 100, 76, ({ P }) => P(sh(c, -1.1), [[33 + lean, 28], [64 + lean, 28], [62 + lean, 32], [31 + lean, 31]])); };
const SOLDIER = { key: 'tehransoldier', skin: '#cf9a72', hair: '#2a1e22', coat: '#74745a', steel: '#66694e', style: 'short', soft: true, hat: helmet, clothes: field, over: strap, prop: heldHelmet, build: 0.96 };
const WORKER = { key: 'tehranworker', skin: '#bd8560', hair: '#2c2024', coat: '#6e5a4e', trim: '#3e343a', cap: '#4e4a54', style: 'short', hat: flatcap, beard: 'moustache', clothes: 'shirt' };

// ---------- a street before sunrise: shops with their shutters down, sandbags, and at the end the crowd ----------
const NIGHT = ['#1e2440', '#262c4a', '#303654', '#3e405e', '#544c66'], DAWN = ['#4e5a86', '#7a7096', '#b0849a', '#dca08c', '#f4c48c'];
const street = (p, dawn) => {
  const { R, P, E } = p, r = rng(28), X0 = 206, sky = dawn ? DAWN : NIGHT;
  for (let y = 0; y < 130; y++) R(sky[Math.min(4, Math.max(0, Math.floor((y - 30) / 16)))], X0, y, W - X0, 1);
  if (!dawn) for (let i = 0; i < 26; i++) R(i % 4 ? '#6a7090' : '#b8b8c4', X0 + r() * 270, 36 + r() * 36, 1, 1);
  // the snowy mountains north of the city
  const mt = dawn ? '#7c7090' : '#3a3e5c', sn = dawn ? '#f0c8b0' : '#6c7490', sd = dawn ? '#b492a4' : '#525a7a';
  const ridge = [[206, 104], [232, 84], [252, 92], [280, 66], [300, 76], [324, 58], [350, 80], [372, 70], [398, 88], [428, 76], [452, 92], [480, 84], [480, 130], [206, 130]]; P(mt, ridge); for (const [x, y, w] of [[232, 84, 10], [280, 66, 15], [324, 58, 19], [372, 70, 13], [428, 76, 11]]) { P(sd, [[x, y], [x + w, y + w * 0.85], [x + w * 0.4, y + w * 0.6], [x, y + w * 0.9], [x - w * 0.4, y + w * 0.6], [x - w, y + w * 0.85]]); P(sn, [[x, y], [x + w, y + w * 0.85], [x + w * 0.4, y + w * 0.6], [x + 1, y + w * 0.8]]); }
  // two rows of houses run back toward one point; the street lies between them
  const vx = 338, vy = 128, wallC = dawn ? ['#8e6a62', '#b88a70', '#a07868'] : ['#34344e', '#3e3c56', '#2e2e48'], win = dawn ? '#4e3e54' : '#1c1c34';
  const side = (dir, list) => { for (const [near, far, top, k] of list) { const xn = vx + dir * near, xf = vx + dir * far, at = (x, h) => vy - (h) * Math.abs(x - vx) / 100, lit = dir < 0 && dawn ? 1 : 0, c = mixc(wallC[k], lit ? '#f0b080' : LINE, lit ? 0.25 : dir > 0 ? 0.18 : 0); P(LINE, [[xn, at(xn, top) - 1], [xf, at(xf, top) - 1], [xf, 180], [xn, 180]]); P(c, [[xn, at(xn, top)], [xf, at(xf, top)], [xf, 180], [xn, 180]]); P(sh(c, 0.7), [[xn, at(xn, top)], [xf, at(xf, top)], [xf, at(xf, top) + 1.5], [xn, at(xn, top) + 2]]);
    for (let f = 0; f < 3; f++) for (let j = 0; j < 3; j++) { const u = (j + 0.25) / 3, v = u + 0.17, a = xn + (xf - xn) * u, b = xn + (xf - xn) * v, h = top - 12 - f * 20; if (h < 14) continue; P(!dawn && r() < 0.16 ? '#c89850' : win, [[a, at(a, h)], [b, at(b, h)], [b, at(b, h - 11)], [a, at(a, h - 11)]]); } } };
  side(1, [[44, 26, 62, 1], [78, 46, 70, 2], [146, 80, 60, 0]]); side(-1, [[44, 26, 58, 2], [82, 46, 66, 0], [136, 84, 74, 1]]);
  const g = dawn ? ['#7c6470', '#8a6e74'] : ['#2c2c44', '#34344c']; P(g[0], [[vx - 26, vy + 8], [vx + 26, vy + 8], [W, 160], [W, 180], [X0, 180], [X0, 160]]); for (let i = 0; i < 26; i++) { const y = 138 + r() * 40; R(g[1], vx - (y - 120) * 2 + r() * (y - 120) * 4, y, 8 + r() * 20, 1); }
  // a street lamp
  const lamp = (x, y, s) => { R(LINE, x - 1, y, 3 * s + 1, 180 - y); R(dawn ? '#5e5060' : '#4a4a60', x, y, s, 180 - y); R(LINE, x - 9 * s, y - 2, 11 * s, 3 * s); R(dawn ? '#e8d4b0' : '#ffe2a0', x - 9 * s + 1, y + s, 6 * s, s + 1); };
  if (!dawn) { E('#544c5c', 442, 72, 16, 13); E('#7a6860', 442, 72, 10, 8); } lamp(448, 68, 2); lamp(386, 98, 1);
  if (!dawn) { // nobody but one army truck, far down the street
    E('#5c5264', 440, 173, 30, 5); R(LINE, 317, 121, 34, 27); R('#4e5244', 318, 122, 32, 20); R('#62664e', 318, 122, 32, 3); R('#383c38', 322, 128, 24, 9); R('#1c1c2c', 320, 143, 6, 6); R('#1c1c2c', 342, 143, 6, 6); R('#d8b870', 319, 138, 3, 2); R('#d8b870', 346, 138, 3, 2);
  } else crowd(p);
};
// shop owners, workers, men in suits, believers, women with and without a head cloth: from far heads to people you could talk to
function crowd({ R, P }) {
  const r = rng(53), CL = ['#4a5068', '#6e5648', '#8a7660', '#5a4458', '#3e4a50', '#94685a', '#a89880', '#4a3c4a'], SK = ['#d8a47c', '#c08a64', '#a87250'], HR = ['#2a1e26', '#3a2a2c', '#4a3630'];
  for (let row = 0; row < 7; row++) {
    const y0 = 132 + row * row * 0.82 + row * 1.4, s = 2.6 + row * 1.35, half = 24 + row * 27;
    if (row > 1 && row < 6) for (let i = 0; i < 2; i++) { const x = 338 + (i ? 1 : -1) * half * (0.35 + r() * 0.3), w = 22 + row * 6, y = y0 - s * 5.4; R(LINE, x - w / 2 - 1, y - 1, 2, s * 6 + 6); R(LINE, x + w / 2, y - 1, 2, s * 6 + 6); R(LINE, x - w / 2 - 1, y - 1, w + 2, s * 1.9 + 2); R('#e4d4b8', x - w / 2, y, w, s * 1.9); R('#f8ead0', x + w * 0.2, y, w * 0.3, s * 1.9); R('#8c4a48', x - w * 0.36, y + s * 0.6, w * 0.6, 1); R('#8c4a48', x - w * 0.36, y + s * 1.2, w * 0.45, 1); }
    for (let x = Math.max(208, 338 - half) + r() * s; x < Math.min(478, 338 + half); x += s * 2.25 + r() * s * 0.7) {
      const y = y0 + (r() - 0.5) * s, w = s * 1.12, h = s * 0.55, c = CL[Math.floor(r() * 8)], k = SK[Math.floor(r() * 3)], t = r(), kind = t < 0.24 ? 'veil' : t < 0.34 ? 'long' : t < 0.42 ? 'cap' : t < 0.47 ? 'turban' : 'hair', body = kind === 'veil' && r() < 0.6 ? '#2c2838' : c, hr = HR[Math.floor(r() * 3)];
      const tr = (col, g) => P(col, [[x - h - g, y + s * 1.2 - g], [x + h + g, y + s * 1.2 - g], [x + w + g, y + s * 1.7 - g], [x + w + g, 180], [x - w - g, 180], [x - w - g, y + s * 1.7 - g]]);
      tr(LINE, 1); R(LINE, x - h - 1, y - 1, h * 2 + 2, s * 1.4 + 1); tr(sh(body, -0.7), 0); P(body, [[x - w * 0.2, y + s * 1.2], [x + h, y + s * 1.2], [x + w, y + s * 1.7], [x + w, 180], [x - w * 0.3, 180]]); if (row > 2) R(sh(body, 0.9), x + w - 1, y + s * 1.7, 1, 40);
      if (kind === 'veil') { const v = body === c ? '#8a8a9c' : body; R(LINE, x - h - 2, y - 2, h * 2 + 4, s * 1.5 + 2); R(sh(v, -0.6), x - h - 1, y - 1, h * 2 + 2, s * 1.55); R(sh(v, 0.5), x + h, y, 1, s * 1.4); R(k, x - h * 0.6, y + s * 0.3, h * 1.3, s * 0.75); }
      else { R(sh(k, -0.9), x - h, y, h * 2, s * 1.25); R(k, x - h * 0.4, y, h * 1.4, s * 1.2); if (kind === 'long') { R(hr, x - h - 1, y - 1, 1 + s * 0.15, s * 1.5); R(hr, x + h, y - 1, 1 + s * 0.1, s * 1.5); }
        if (kind === 'turban') { R(LINE, x - h - 2, y - s * 0.4, h * 2 + 4, s * 0.7); R('#e8dcc4', x - h - 1, y - s * 0.4 + 1, h * 2 + 2, s * 0.6); if (row > 2) R(hr, x - h, y + s * 0.85, h * 2, s * 0.45); } else R(kind === 'cap' ? '#5a5058' : hr, x - h - (kind === 'cap'), y - 1, h * 2 + (kind === 'cap' ? 2 : 0), s * 0.42 + 1); if (kind === 'hair' && r() < 0.3 && row > 2) R(hr, x - h * 0.4, y + s * 0.8, h, 1); }
      if (row > 3) { R(LINE, x - h * 0.35, y + s * 0.55, 1, 1); R(LINE, x + h * 0.45, y + s * 0.55, 1, 1); }
    }
  }
}
const ROOM = {
  key: 'tehranstreet', walk: 58,
  back(p) {
    const { R } = p, r = rng(17); R('#3a3650', 0, 0, 208, 180); for (let y = 36; y < 180; y += 5) for (let x = (y % 2) * 5 - 5; x < 206; x += 11) { const t = r(); R(t < 0.2 ? '#443e56' : t < 0.35 ? '#322e48' : '#3e3a53', x, y, 10, 4); }
    R(LINE, 0, 66, 207, 6); R('#5e566a', 0, 67, 206, 4); R('#787084', 0, 67, 206, 1);
    // three shops, shut
    for (const [x, w] of [[-14, 62], [56, 66], [130, 66]]) {
      R(LINE, x - 1, 79, w + 2, 101); R('#4c5468', x, 80, w, 100); for (let y = 88; y < 180; y += 6) { R('#363c52', x, y, w, 2); R('#626b80', x, y + 2, w, 1); } R('#363c52', x, 80, 5, 100); R(LINE, x, 80, w, 1); R('#6e7488', x + w - 2, 88, 1, 92); R(LINE, x + w / 2 - 6, 166, 12, 5); R('#8a8c9a', x + w / 2 - 5, 167, 10, 2);
      // the awning, rolled up, and a lamp that is off
      R(LINE, x - 3, 73, w + 6, 9); for (let a = 0; a < w + 4; a += 8) { R(x > 0 && x < 100 ? '#7a4a50' : '#4c6264', x - 2 + a, 74, 4, 7); R('#9a948e', x + 2 + a, 74, 4, 7); } R('#2a2438', x - 2, 79, w + 4, 2);
    }
    R(LINE, 206, 34, 2, 146);
  },
  // first light comes down the street and reaches the shutters
  light({ R, P }) { for (const [x, w] of [[-14, 62], [56, 66], [130, 66]]) for (let y = 90; y < 180; y += 6) { const a = x + Math.max(6, w * 0.45 - (y - 90) * 0.1); P('#9a7878', [[a, y], [x + w, y], [x + w, y + 4], [a + 2, y + 4]]); R('#d8a48c', a + 1, y, x + w - a - 1, 1); } R('#c89888', 0, 67, 206, 1); R('#c89888', 124, 84, 5, 96); R('#c89888', 198, 84, 7, 96); R('#c89888', 50, 84, 5, 96); },
  // the same wall once the sun is up
  sun(p) { const { R, A } = p; A('#e09a78', 0.3, 0, 34, 206, 146); ROOM.light(p); for (const x of [48, 122, 196]) A('#ffd0a0', 0.35, x, 84, 9, 96); R('#f0c0a0', 0, 67, 206, 1); },
  shut(p) { street(p, false); }, open(p) { street(p, true); },
  desk_(p) {
    const { R } = p, r = rng(23); R(LINE, 0, 177, W, 93); R('#2e2a38', 0, 232, W, 38); for (let i = 0; i < 50; i++) R(i % 2 ? '#3a3444' : '#262230', r() * W, 235 + r() * 34, 5 + r() * 20, 1);
    const bag = (x, y, w, h, c) => part(p, W, H, ({ P }, cut) => { P(c, [[x + 3, y], [x + w - 3, y + 1], [x + w, y + 5], [x + w + 1, y + h - 5], [x + w - 3, y + h], [x + 3, y + h], [x - 1, y + h - 5], [x, y + 4]]); cut(); P(sh(c, -0.9), [[x - 3, y - 2], [x + 8, y - 2], [x + 6, y + h * 0.65], [x + w + 3, y + h * 0.72], [x + w + 3, y + h + 2], [x - 3, y + h + 2]]); P(sh(c, 0.55), [[x + w * 0.4, y], [x + w, y], [x + w, y + 4], [x + w * 0.45, y + 3]]); P(sh(c, -1.6), [[x + w - 7, y + 4], [x + w - 5, y + 4], [x + w - 6, y + h - 4], [x + w - 8, y + h - 4]]); });
    const C = ['#8a7c68', '#7e715f', '#93846e', '#857560'];
    for (let row = 2; row >= 0; row--) for (let i = -1; i < 11; i++) bag(i * 47 + (row % 2) * 23 + r() * 3, 179 + row * 18 + r() * 2, 46, 19, C[Math.floor(r() * 4)]);
    // his water bottle and a small radio set stand on the wall of bags
    part(p, W, H, ({ P, R: S }, cut) => { P('#5e6450', [[24, 186], [42, 186], [45, 192], [44, 208], [22, 208], [21, 192]]); S('#5e6450', 29, 180, 8, 7); cut(); P(sh('#5e6450', -0.9), [[18, 178], [31, 178], [29, 210], [18, 210]]); S('#8a8c70', 40, 189, 3, 16); S('#2a2830', 28, 180, 10, 3); });
    part(p, W, H, ({ R: S }, cut) => { S('#6a5a50', 152, 183, 44, 26); cut(); S('#4a3e40', 152, 183, 14, 26); S('#94806c', 152, 183, 44, 2); S('#94806c', 193, 183, 3, 26); for (let y = 189; y < 206; y += 3) S('#2c2430', 156, y, 18, 1); S('#d0bc90', 179, 189, 11, 5); S('#a84a40', 184, 189, 1, 5); S('#2c2430', 179, 199, 4, 4); S('#2c2430', 186, 199, 4, 4); }); R(LINE, 190, 162, 1, 21);
  },
};

export const SCENE = {
  kind: 'talk', who: SOLDIER, friend: WORKER, room: ROOM, keepOrder: true, steps: ['scowl', 'doubt', 'worry', 'sad', 'give'],
  title: 'The Soldier in the Street',
  goal: 'Tehran, Iran, 1978: talk to a soldier of the king',
  intro: 'I build houses here. Our king, the shah, sent soldiers against us. Talk to this one.',
  items: [
    { // 28.3.1: the middle classes, ayatollahs and mullahs, bazaar merchants, landowners and urban workers all turned against him; figure 28.9, women in the demonstrations; 28.3, secret security force
      say: 'Only a few religious leaders are angry with the shah.',
      tip: 'Not only them! Shop owners, workers and landowners are too, men and women.',
      replies: [
        { t: 'All kinds of people are angry.', ok: true, back: 'I did see my own baker in the crowd.' },
        { t: 'Yes, it is only a few leaders.', back: 'Then this will be over by tomorrow.' },
        { t: 'Nobody here is angry with him.', back: 'Then why was I sent to guard this street?' },
      ],
      why: 'For years his secret police had crushed people who spoke against him.',
    },
    { // 28.3.1: workers benefited from the boom in construction; then a fall in oil prices, an economic slump and widespread unemployment in Tehran
      say: 'The shah gave us factories and tall new buildings.',
      tip: 'I helped build them. Then the price of oil fell, and the work stopped.',
      replies: [
        { t: 'But now many have lost their jobs.', ok: true, back: 'My brother too. He has looked for work all year.' },
        { t: 'And there is more work than ever.', back: 'Then you have no reason to complain.' },
        { t: 'He never built one single thing.', back: 'I can see his buildings from here.' },
      ],
      why: 'Iran lived from oil. When its price fell, many in Tehran lost their work.',
    },
    { // 28.3.1: flaunting of Islamic conventions, neglect of Islamic worship and religious institutions; Khomeini in exile in Paris
      say: 'But what do religious people have against him?',
      tip: 'Most people here follow Islam. The shah ignores its customs and its mosques.',
      replies: [
        { t: 'He shows no respect for their faith.', ok: true, back: 'My mother says that too. It hurts her.' },
        { t: 'He does too much for the mosques.', back: 'Then religious people should thank him.' },
        { t: 'Faith means nothing to people here.', back: 'It means a lot to my mother. And to me.' },
      ],
      why: 'Many looked to Khomeini, a religious leader who had to live abroad.',
    },
    { // 28.3.1: he treated his officers well but badly neglected the rank and file; his armies refused to fire on the growing crowds
      say: 'I am a soldier. The shah is good to his army.',
      tip: 'He is good to the officers. But he forgot plain soldiers like you.',
      replies: [
        { t: 'To the officers. But to you?', ok: true, back: 'No. Not to us. I will not shoot at these people.' },
        { t: 'He is best to plain soldiers.', back: 'Is he? Then I will stay right here.' },
        { t: 'He is bad to all his officers.', back: 'My officers live very well. You are wrong.' },
      ],
      why: 'In 1978 the shah\'s soldiers refused to fire on the crowds.',
    },
  ],
  end: 'The soldiers step aside. In 1979 the shah is gone',
  learn: [ // 28.3.1: allied parties brutally repressed; veiling obligatory; women's careers limited drastically
    'Khomeini took power. He crushed rivals, and women lost freedoms.',
    'Many kinds of people turned against the shah: workers, shop owners, believers',
    'The shah had kept his throne in 1953 with secret help from the United States',
    'The shah forgot his plain soldiers, and they would not fire on the crowds',
  ],
};
