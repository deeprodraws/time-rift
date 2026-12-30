// Chapter 18, area "delhi": Delhi, summer 1857. An old court scribe must decide what to write about the great rising; a sepoy whispers, you tell the scribe.
// Facts: Stearns chapter 18, page 499 (the 1857 rebellion): greased cartridges, units that refused were stripped of uniforms and jailed, Delhi and its blind emperor
// taken, princes, peasants and workers joined, little coordination, the Sikh regiments of the Panjab refused to join, crushed by the end of the year, atrocities and
// reprisals. Page 492: sepoys were the Indian soldiers of the British East India Company. The scribe's worry, the soldier and the room are invented.
import { rng, sh } from '../../../fight/paint.js';
import { solid, bands, flecks, masked, reveal } from './ch17to22-bits.js';
const LINE = '#150c18';

// ---------- people ----------
const turban = (c, tail) => (p, part, { X, w, h, lean, sh }) => { const x = X + Math.round(lean / 2);
  if (tail) part(p, w, h, ({ P }) => P(sh(c, -1), [[x - 16, 30], [x - 21, 34], [x - 22, 58], [x - 16, 60], [x - 14, 36]]));
  part(p, w, h, ({ P, E }, cut) => { P(c, [[x - 18, 32], [x - 21, 24], [x - 18, 14], [x - 8, 7], [x + 6, 6], [x + 17, 12], [x + 21, 22], [x + 18, 32], [x + 8, 28], [x - 8, 28]]); cut();
    P(sh(c, -0.9), [[x - 24, 5], [x - 8, 5], [x - 11, 18], [x - 9, 34], [x - 24, 36]]); P(sh(c, 0.7), [[x + 8, 8], [x + 16, 12], [x + 20, 20], [x + 14, 17]]);
    P(sh(c, -1.4), [[x - 19, 26], [x + 3, 14], [x + 4, 15], [x - 18, 28]]); P(sh(c, -1.4), [[x - 15, 14], [x + 14, 25], [x + 14, 26], [x - 15, 16]]); P(sh(c, -1.1), [[x - 4, 6], [x + 19, 17], [x + 19, 18], [x - 5, 8]]); }); };
const SCRIBE = { key: 'd18scribe', skin: '#a8714c', hair: '#cfc6ba', browC: '#b8aea4', coat: '#d3c5a8', beard: 'long', beardC: '#d6cec2', old: true, fold: false, build: 0.95, hat: turban('#47705e', true),
  // a green vest over a long cotton robe
  clothes(q, { m, c, d1, skin, sh }) { const v = '#3f6656'; q.P(sh(c, 0.4), m([[-9, 0], [9, 0], [12, 100], [-6, 100]])); q.P(d1, m([[-9, 0], [-2, 0], [-1, 100], [-8, 100]])); q.P(sh(v, -1), m([[-12, 0], [-34, 14], [-34, 100], [-8, 100], [-10, 30]])); q.P(v, m([[12, 0], [34, 14], [34, 100], [12, 100], [12, 30]])); q.P('#b8944e', m([[-12, 0], [-10, 0], [-8, 30], [-6, 100], [-8, 100], [-10, 30]])); q.P('#d0ac60', m([[10, 0], [12, 0], [14, 30], [14, 100], [12, 100], [12, 30]])); } };
const SEPOY = { key: 'd18sepoy', skin: '#8c5a3c', hair: '#221a22', coat: '#9a3a38', trim: '#c8a058', style: 'short', beard: 'moustache', clothes: 'uniform',
  hat(p, part, { X, w, h, lean }) { const x = X + Math.round(lean / 2); part(p, w, h, ({ P, R }, cut) => { P('#2c2c40', [[x - 17, 30], [x - 18, 18], [x - 10, 13], [x + 12, 13], [x + 18, 18], [x + 17, 30]]); cut(); P('#1e1e30', [[x - 20, 10], [x - 8, 10], [x - 9, 32], [x - 20, 32]]); R('#d6ccba', x - 20, 26, 40, 3); R('#48486a', x + 6, 15, 8, 1); }); },
  over(p, part, k) { p.P('#ddd4c2', [[k.X - 30, 15], [k.X - 24, 13], [k.X + 8, 60], [k.X + 2, 60]]); p.P('#f0e8d8', [[k.X + 30, 15], [k.X + 24, 13], [k.X - 6, 60], [k.X, 60]]); } };

// ---------- the room: a red sandstone pavilion at night, open to the city through one arch ----------
const ARCH = [[312, 164], [312, 92], [316, 80], [322, 82], [326, 70], [333, 73], [339, 61], [348, 65], [357, 54], [368, 58], [380, 46], [392, 58], [403, 54], [412, 65], [421, 61], [427, 73], [434, 70], [438, 82], [444, 80], [448, 92], [448, 164]];
const grow = d => ARCH.map(([x, y]) => [380 + (x - 380) * (1 + d / 68), y > 160 ? y : 164 + (y - 164) * (1 + d / 110)]);
function city({ R, P, E }, night) {
  const r = rng(12); bands({ R }, night ? ['#141a34', '#1a2240', '#222b4c', '#2c3658', '#384062'] : ['#6a6a94', '#9a7c98', '#c88e8c', '#e4a880', '#f4c88c'], 300, 160, 40, 134);
  if (night) { for (let i = 0; i < 34; i++) R(r() < 0.3 ? '#c8cce0' : '#6e7aa0', 312 + r() * 136, 48 + r() * 60, 1, 1); E('#e4dcc4', 418, 88, 7, 7); E('#222b4c', 415, 86, 6, 6); } else E('#fff0c0', 408, 128, 11, 11);
  const far = night ? '#262a48' : '#a8747c', mid = night ? '#1c1e38' : '#7a5064', lit = night ? '#3c446a' : '#f0b488', near = night ? '#141428' : '#4c3448';
  // smoke from the fighting outside the walls
  for (let i = 0; i < 12; i++) E(night ? '#343650' : '#b48c90', 330 + i * 2.2 + Math.sin(i) * 3, 126 - i * 6, 3 + i * 0.7, 3 + i * 0.4); if (night) { R('#c8603c', 328, 126, 6, 3); R('#f0a050', 330, 127, 3, 2); }
  const dome = (x, y, w, col) => { const h = w * 1.05; for (let k = 0; k < h; k++) { const q = Math.round(w * Math.sin(Math.min(1, (k + 1) / h * 1.25) * Math.PI / 2) * (k > h * 0.82 ? 0.93 : 1)); R(col, x - q, y - h + k, q * 2); R(lit, x + q - 1, y - h + k, 1, 1); } R(col, x - 0.5, y - h - 5, 1, 6); };
  for (const [x, w, h] of [[306, 40, 16], [344, 26, 12], [424, 40, 18]]) { R(far, x, 134 - h, w, 40); R(lit, x + w - 1, 134 - h, 1, 12); }
  // the great mosque: three domes between two towers
  dome(376, 118, 9, mid); dome(400, 118, 9, mid); dome(388, 114, 12, mid); R(mid, 366, 116, 44, 24); R(lit, 366, 116, 44, 1); for (let x = 369; x < 408; x += 7) { R(near, x, 124, 4, 12); R(near, x + 1, 123, 2, 1); }
  for (const x of [359, 413]) { R(mid, x, 84, 5, 56); R(lit, x + 4, 84, 1, 40); R(mid, x - 1, 96, 7, 2); R(mid, x - 1, 110, 7, 2); dome(x + 2.5, 85, 3, mid); }
  // flat roofs near by, some with a lamp
  for (let x = 300, i = 0; x < 456; i++) { const w = 18 + r() * 16, h = 6 + r() * 16; R(near, x, 152 - h, w, 40); R(lit, x, 152 - h, w, 1); R(LINE, x + w, 152 - h, 1, 40); for (let a = x + 4; a < x + w - 5; a += 8) R(night && r() < 0.4 ? '#e8a850' : night ? '#0e0e1e' : '#2e2034', a, 157 - h, 3, 5); x += w; }
}
const sill = ({ R }) => { R(LINE, 306, 163, 150, 1); R('#a8604c', 304, 164, 154, 5); R('#c88464', 304, 164, 154, 1); R(LINE, 304, 169, 154, 1); };
const ROOM = {
  key: 'd18pavilion', desk: 184, at: 128,
  back(p) {
    const { R, P } = p, r = rng(8);
    bands(p, ['#2a1a26', '#331f2a', '#3d2630', '#482d34', '#523438'], 0, 480, 34, 176); for (let y = 52, k = 0; y < 176; y += 18, k++) { R('#241622', 0, y, 480, 1); for (let x = k % 2 ? 20 : 46; x < 480; x += 52) R('#241622', x, y - 17, 1, 17); } flecks(p, r, ['#5c3c3e', '#2e1c28'], 70, 0, 38, 480, 136, 3, 10);
    R(LINE, 0, 175, 480, 1); R('#3a2630', 0, 176, 480, 94);
    // a carved frieze under the ceiling
    R('#5e3c3e', 0, 38, 480, 9); R('#7a5048', 0, 38, 480, 1); R(LINE, 0, 47, 480, 1); for (let x = 4; x < 480; x += 12) { P('#33202a', [[x, 46], [x, 43], [x + 4, 40], [x + 8, 43], [x + 8, 46]]); }
    // the lattice: a stone screen with night behind it
    R(LINE, 8, 60, 60, 98); R('#7a5048', 9, 61, 58, 96); R('#9a6654', 9, 61, 58, 1); R('#9a6654', 66, 61, 1, 96); R('#1c2442', 13, 65, 50, 88);
    for (let y = 0; y < 88; y++) for (let x = 0; x < 50; x++) { const a = (x + y) % 14, b = (x - y + 140) % 14, s = x % 14 === 4 && y % 14 === 4; if (a < 3 || b < 3 || s) R(a === 2 || b === 0 ? '#8e5c4e' : '#66423f', 13 + x, 65 + y, 1, 1); }
    // the arch frame
    P(LINE, grow(15)); P('#7a4a44', grow(13)); P('#96604e', grow(13).map(([x, y]) => [x + (x > 380 ? 0 : 2), y + 1])); P('#6a403e', grow(9)); P('#b87860', grow(5)); P(LINE, grow(1.5));
  },
  light(p) { // the oil lamp on the desk lights the wall and the screen from below
    const { E, P } = p; for (const [q, c] of [[118, '#5a3a38'], [88, '#6e463c'], [58, '#8a5a44']]) E(c, 196, 172, q, q * 0.86);
  },
  shut(p) { masked(p, ARCH, q => city(q, true)); sill(p); },
  open(p) { masked(p, ARCH, q => city(q, false)); sill(p); },
  sun(p) { const f = d => ARCH.map(([x, y]) => [236 + (x - 380) * (0.72 - d), 172 - (164 - y) * (0.92 - d) + (380 - x) * 0.06]); p.P('#6e463e', f(0)); p.P('#94604a', f(0.07)); },   // the arch again, in dawn light on the wall
  chair(p) { // carved screen again over the lamplight, then the bolster he leans on
    p.R(LINE, 0, 175, 480, 1); solid(p, 72, 150, 116, 40, ({ E, R, P }, cut) => { R('#7a3440', 10, 2, 96, 36); E('#7a3440', 10, 20, 10, 18); E('#7a3440', 106, 20, 10, 18); cut(); R('#5a2436', 0, 0, 24, 40); R('#9a4a4a', 20, 2, 90, 3); for (const x of [14, 100]) R('#c89c50', x, 0, 3, 40); for (let x = 26; x < 98; x += 12) { R('#b08444', x, 16, 3, 3); R('#b08444', x + 6, 26, 3, 3); } });
  },
  desk_(p) { // a low writing table on a carpet
    const { R, P, E } = p, r = rng(3); R('#6a2e38', 0, 184, 480, 86); R('#8e4642', 0, 184, 480, 1); for (const [y, c] of [[190, '#c08c4c'], [194, '#2e3a50'], [201, '#c08c4c'], [236, '#c08c4c'], [240, '#2e3a50']]) R(c, 0, y, 480, y % 2 ? 1 : 2); R('#4a2230', 0, 242, 480, 28); for (let x = 8; x < 480; x += 26) { P('#c08c4c', [[x, 222], [x + 6, 216], [x + 12, 222], [x + 6, 228]]); P('#2e3a50', [[x + 3, 222], [x + 6, 219], [x + 9, 222], [x + 6, 225]]); }
    solid(p, 24, 186, 192, 62, ({ R, P }, cut) => { P('#80543c', [[8, 0], [184, 0], [192, 36], [0, 36]]); R('#5a3630', 0, 36, 192, 12); R('#5a3630', 4, 48, 12, 13); R('#5a3630', 176, 48, 12, 13); cut(); R('#a87650', 0, 0, 192, 1); R('#a87650', 0, 36, 192, 1); for (let i = 0; i < 24; i++) R(i % 2 ? '#946446' : '#6e4636', 8 + r() * 150, 3 + r() * 32, 10 + r() * 24, 1); for (let x = 22; x < 170; x += 12) R('#a87650', x, 41, 5, 2); });
    // the page he has not written yet, a stack of old books, ink, reed pens and the lamp
    solid(p, 92, 192, 62, 25, ({ P, R }) => { P('#dccba0', [[5, 0], [57, 0], [62, 25], [0, 25]]); P('#ecdfba', [[31, 0], [57, 0], [62, 25], [31, 25]]); R('#b09a72', 31, 0, 1, 25); for (let i = 0; i < 5; i++) R('#6a5648', 39 + i % 2 * 3, 4 + i * 4, 17 - i % 2 * 3, 1); });
    for (const [x, y, w, c] of [[40, 208, 40, '#3e5a50'], [43, 202, 36, '#8a4238'], [41, 196, 38, '#7a6040']]) solid(p, x, y, w, 6, ({ R }) => { R(c, 0, 0, w, 6); R(sh(c, 0.9), 0, 0, w, 1); R('#d8c8a0', w - 3, 1, 3, 4); });
    solid(p, 163, 197, 12, 12, ({ R, E }) => { E('#465878', 6, 7, 6, 5); R('#465878', 3, 0, 6, 4); R('#8296b4', 8, 4, 2, 4); }); P(LINE, [[167, 199], [175, 183], [177, 184], [170, 199]]); P('#c8a468', [[168, 198], [175, 184], [176, 184], [169, 198]]);
    solid(p, 184, 184, 22, 26, ({ R, P, E }, cut) => { E('#b08444', 11, 14, 10, 4); R('#b08444', 9, 17, 4, 6); R('#b08444', 4, 23, 14, 3); cut(); E('#5a3c30', 11, 13, 7, 2); R('#e0bc70', 16, 14, 3, 3); R('#e0bc70', 12, 18, 1, 5); }); solid(p, 190, 180, 11, 16, ({ P }) => { P('#e89444', [[5, 0], [10, 10], [8, 15], [3, 15], [0, 10]]); P('#ffe49a', [[5, 5], [8, 11], [6, 15], [4, 15], [3, 11]]); }, '#a8582c');
  },
};
function ending(Q, T, kind) { kind.walking = false; kind.put(Q, 'listen'); Q.later(1, () => reveal(Q, T, 0xffc890)); Q.later(2.6, () => kind.put(Q, 'sad')); }   // dawn comes, and he bends to write

export const SCENE = {
  kind: 'talk', who: SCRIBE, friend: SEPOY, room: ROOM, keepOrder: true, steps: ['doubt', 'worry', 'away', 'sad', 'give'], ending,
  title: 'What the Scribe Writes',
  goal: 'Delhi, India, 1857: help the scribe write what really happened',
  intro: 'I was a sepoy, an Indian soldier in Britain\'s army here. We rose up. Tell him why.',
  items: [
    { // p. 499: Enfield cartridges greased with cow and pig fat; polluting for high-caste Hindus, anathema to Muslims
      say: 'The British say you rose over nothing. It was only a new rifle.',
      tip: 'Its bullets came greased with cow and pig fat. That went against our religions.',
      replies: [
        { t: 'The grease insulted their faiths.', ok: true, back: 'Cow fat for Hindus, pig fat for Muslims. That is not nothing.' },
        { t: 'The new rifle was too heavy.', back: 'Heavy? Nobody starts a rebellion over that.' },
        { t: 'The grease was only plant oil.', back: 'Plant oil offends nobody. Then why did they rise?' },
      ],
      why: 'Many Hindu and Muslim soldiers thought it was done on purpose.',
    },
    { // p. 499: units refused the rifles, were stripped of weapons and uniforms, and jailed
      say: 'Why use force? They could have just said no to the rifles.',
      tip: 'Some units did say no. The British took their uniforms and put them in jail.',
      replies: [
        { t: 'They said no, and went to jail.', ok: true, back: 'Jailed, for saying no. I did not know that.' },
        { t: 'The British said sorry to them.', back: 'If they said sorry, why is there a war outside?' },
        { t: 'Nobody ever thought of saying no.', back: 'Not one man? I find that hard to believe.' },
      ],
      why: 'After the jailings, other units attacked their British officers.',
    },
    { // p. 499: disgruntled princes seized back their domains; peasants and workers rioted
      say: 'So it was a soldiers\' quarrel. I will give it one short line.',
      tip: 'It grew. Princes took back lands they had lost. Farmers and workers rose too.',
      replies: [
        { t: 'Princes and farmers rose as well.', ok: true, back: 'Princes and farmers too? One line will not do.' },
        { t: 'Yes. Only the soldiers were angry.', back: 'One short line, then. Is that all you want?' },
        { t: 'You have very neat writing.', back: 'Thank you. But what should I write?' },
      ],
      why: 'It spread across the north of India within weeks.',
    },
    { // p. 499: little coordination of the disparate rebellions; the Sikh regiments of the Panjab refused to join
      say: 'Then I will write that all of India rose together, with one plan.',
      tip: 'No, be honest. There was no shared plan, and the Sikh soldiers would not join us.',
      replies: [
        { t: 'Many rose, but with no shared plan.', ok: true, back: 'Then I will write that, even if it sounds less grand.' },
        { t: 'Yes. One plan, and everybody joined.', back: 'Everybody? Your friend is shaking his head.' },
        { t: 'Write that nobody rose at all.', back: 'I can hear the guns from here. That is a lie.' },
      ],
      why: 'Sikh regiments in the Panjab, in the northwest, did not join.',
    },
  ],
  end: 'Dawn in Delhi: the scribe writes it all down',
  learn: [
    'Britain crushed the rising that year. Both sides were cruel.',
    'The 1857 rising began with sepoys and greased rifle cartridges',
    'After it, Britain tried much less to change Indian culture',
  ],
};
