// Chapter 21, area "edo": a house above Edo Bay, 1853, the morning the American steamships lie outside. A proud lord wants to keep Japan closed;
// a young scholar of "Dutch Studies" whispers what he knows and you answer the lord.
// Facts: Stearns chapter 21, 21.3.1 (Dutch traders at Nagasaki, Western anatomy books, Dutch Studies), 21.3.2 (Perry in 1853 and the threat of bombardment, the
// Opium War as the same kind of pressure, superiority of Western navies, daimyo opposed, Westerners in Japan under their own law), chapter 20 (China soundly
// defeated by British gunboats and troops). The lord, the scholar, the house and the talk are invented.
import { rng, sh } from '../../../fight/paint.js';
import { solid, bands, flecks, inside } from './ch17to22-bits.js';
const LINE = '#150c18';

// ---------- people ----------
// hair of a samurai: shaved on top, the sides oiled back, a folded topknot
function topknot(p, part, { X, w, h, lean, o, sh }) { const x = X + Math.round(lean / 2), c = o.hair, s = '#b99680';
  part(p, w, h, ({ P }, cut) => { P(s, [[x - 14, 31], [x - 13, 22], [x - 7, 16], [x + 7, 16], [x + 13, 22], [x + 14, 31]]); cut(); P(sh(s, -0.9), [[x - 20, 10], [x - 5, 10], [x - 7, 34], [x - 20, 34]]); P(sh(s, 0.6), [[x + 5, 18], [x + 10, 21], [x + 11, 26], [x + 6, 23]]); });
  part(p, w, h, ({ P }, cut) => { for (const z of [-1, 1]) P(c, [[x + z * 17, 43], [x + z * 18, 30], [x + z * 13, 20], [x + z * 9, 19], [x + z * 12, 28], [x + z * 13, 43]]); cut(); P(sh(c, 1), [[x + 13, 22], [x + 16, 29], [x + 16, 36], [x + 14, 30]]); });
  part(p, w, h, ({ P, R }, cut) => { P(c, [[x - 4, 19], [x - 5, 12], [x - 2, 9], [x + 3, 9], [x + 5, 12], [x + 4, 19]]); cut(); R(sh(c, 1), x + 2, 10, 2, 8); R('#d8ccb4', x - 6, 15, 12, 2); }); }
const kimono = inner => (q, { m, c, d1, d2, l1, skin, sh }) => { q.P(sh(skin, -1.1), m([[-9, 0], [9, 0], [0, 24]])); q.P(inner, m([[-13, 0], [-8, 0], [3, 26], [0, 32]])); q.P(sh(inner, 0.4), m([[13, 0], [8, 0], [-3, 27], [0, 32]])); q.P(d2, m([[-18, 2], [-13, 0], [2, 34], [0, 40]])); q.P(l1, m([[18, 2], [13, 0], [-14, 68], [-8, 72]])); q.P(d1, m([[-46, 74], [46, 74], [46, 82], [-46, 82]])); };
const LORD = { key: 'e21lord', skin: '#cf9d78', hair: '#3a323a', browC: '#3a323a', old: true, coat: '#4c4a56', build: 0.96, style: topknot, clothes: kimono('#c8bca4'),
  // the stiff vest with wide shoulders that samurai wore to official business
  over(p, part, { X, w, h, sh }) { const c = '#6c6a52'; for (const z of [-1, 1]) { const g = a => a.map(([x, y]) => [X + z * x, y]); part(p, w, h, ({ P, E, R }, cut) => { P(c, g([[11, 6], [30, 9], [58, 15], [54, 25], [34, 34], [22, 44], [12, 44], [4, 34], [12, 20]])); cut(); if (z < 0) P(sh(c, -0.9), g([[0, 0], [70, 0], [70, 60], [0, 60]])); else P(sh(c, 0.7), g([[11, 6], [30, 9], [58, 15], [57, 18], [30, 12], [11, 9]])); P(sh(c, z < 0 ? -1.8 : -0.8), g([[16, 14], [17, 14], [18, 44], [17, 44]])); P(sh(c, z < 0 ? -1.8 : -0.8), g([[24, 14], [25, 14], [23, 44], [22, 44]])); E(z < 0 ? '#a8a288' : '#d2caac', X + z * 32, 21, 4, 4); E(sh(c, z < 0 ? -0.9 : 0), X + z * 32, 21, 2, 2); }); } } };
const SCHOLAR = { key: 'e21scholar', skin: '#d6a680', hair: '#262230', browC: '#262230', coat: '#44587c', style: topknot, build: 0.9, clothes: kimono('#d8d0bc') };

// ---------- the room: grey plaster, cedar, straw mats; paper screens toward the bay ----------
const X0 = 226, X1 = 470, Y0 = 50, Y1 = 162;
function paperScreen(p, x, w) { const { R } = p; R(LINE, x, Y0, w, Y1 - Y0); R('#6a4c3c', x + 1, Y0, w - 2, Y1 - Y0); R('#8e6a50', x + w - 2, Y0, 1, Y1 - Y0); const a = x + 5, b = w - 10, h = Y1 - Y0 - 32; R('#cfc8ac', a, Y0 + 5, b, h); for (let i = 0; i < 4; i++) R(['#b9b49c', '#c6c0a6', '#d6d0b4', '#e0dabc'][i], a, Y0 + 5 + h - (4 - i) * 0 - Math.round(h * (4 - i) / 4), b, Math.ceil(h / 4));
  for (let k = 1; k < 4; k++) R('#6a4c3c', a + Math.round(b * k / 4), Y0 + 5, 1, h); for (let k = 1; k < 6; k++) R('#6a4c3c', a, Y0 + 5 + Math.round(h * k / 6), b, 1); R('#54392f', a, Y1 - 23, b, 18); R('#7a5a46', a, Y1 - 23, b, 1); for (let k = 0; k < 3; k++) R('#48302a', a, Y1 - 18 + k * 5, b, 1); }
function bay(p) {
  const { R, P, E } = p, r = rng(53), H = 118;
  bands(p, ['#9aa8a4', '#aab4aa', '#bcc0b0', '#cfccb4', '#e0d6b8'], X0, X1 - X0, Y0, H); E('#f4ecd0', 434, 84, 11, 11); E('#e8dfc0', 434, 84, 8, 8);
  P('#a6b0a6', [[X0, H], [X0, 104], [250, 98], [280, 104], [310, 100], [350, 108], [400, 104], [440, 109], [X1, 102], [X1, H]]); P('#8c9a94', [[X0, H], [X0, 110], [262, 107], [300, 112], [350, 114], [420, 112], [X1, 109], [X1, H]]);
  bands(p, ['#aeb8ac', '#94a49e', '#7c908e', '#667c7e'], X0, X1 - X0, H, Y1); flecks(p, r, ['#c4cab8', '#5c7074'], 60, X0, H + 3, X1 - X0, 40, 4, 18);
  // the black ships: steam and sail together
  const ship = (x, y, s, c, lit, mist) => { const q = (a, b, w, h, col = c) => R(col, x + a * s, y + b * s, Math.max(1, w * s), Math.max(1, h * s)); for (let i = 0; i < 13; i++) E(mist, x + (4 - i * 3.2) * s, y - (25 + i * 2.4) * s, (3 + i * 0.7) * s, (2 + i * 0.4) * s);
    P(c, [[x - 34 * s, y - 9 * s], [x + 32 * s, y - 8 * s], [x + 46 * s, y - 12 * s], [x + 30 * s, y + 2 * s], [x - 30 * s, y + 2 * s]]); q(-32, -8, 62, 1, lit); q(-28, -5, 54, 1, lit); for (let a = -26; a < 24; a += 7) q(a, -5, 3, 2, c);
    q(2, -25, 5, 18); q(6, -25, 1, 18, lit); E(c, x - 2 * s, y - 4 * s, 8 * s, 7 * s); E(lit, x - 2 * s, y - 4 * s, 5 * s, 4.4 * s); E(c, x - 2 * s, y - 4 * s, 3.6 * s, 3 * s); R('#94a49e', x - 12 * s, y + 2 * s, 22 * s, 4 * s);
    for (const [a, h] of [[-22, 38], [-8, 42], [20, 38]]) { q(a, -h, 1.4, h - 8); for (const [b, w] of [[0.55, 20], [0.8, 14]]) { q(a - w / 2, -8 - (h - 8) * b, w, 1.2); q(a - w / 2 + 1, -8 - (h - 8) * b + 1, w - 2, 1.6, lit); } }
    q(-46, 3, 86, 1, '#c4cab8'); };
  ship(300, 119, 0.5, '#6c7a7a', '#86928e', '#a2ada6'); ship(356, 118, 0.42, '#7c8a88', '#929e98', '#aab4aa'); ship(398, 131, 0.9, '#2c2c38', '#5a5a62', '#7e8784');
  // two small guard boats from the shore
  for (const [x, y] of [[326, 146], [282, 138]]) { P('#5a4238', [[x - 12, y], [x + 14, y - 2], [x + 10, y + 4], [x - 9, y + 4]]); R('#8e6a50', x - 11, y, 23, 1); for (const a of [-6, 0, 6]) { R('#3a3440', x + a, y - 5, 3, 5); R('#c8a078', x + a, y - 7, 2, 2); } R('#5a4238', x + 12, y - 12, 1, 14); }
  // a pine outside the porch, and the porch rail
  P('#3a3430', [[246, Y1], [250, 120], [242, 92], [246, 90], [255, 120], [254, Y1]]); for (const [x, y, w] of [[240, 88, 19], [256, 100, 17], [236, 112, 14]]) { E('#33443c', x, y, w, 5); E('#4e6250', x + 4, y - 2, w - 7, 3); }
  R(LINE, X0, 151, X1 - X0, 4); R('#7a5a46', X0, 152, X1 - X0, 2); for (let x = 236; x < X1; x += 38) { R(LINE, x, 151, 5, 12); R('#7a5a46', x + 1, 152, 3, 11); }
}
const ROOM = {
  key: 'e21house', desk: 180, at: 128, walk: 196,
  back(p) {
    const { R, P, E } = p, r = rng(21);
    bands(p, ['#3e4038', '#494a40', '#545447', '#5e5c4d'], 0, 480, 34, 162); flecks(p, r, ['#68654f', '#45463c'], 90, 0, 38, 226, 122, 2, 7);
    R(LINE, 0, 40, 480, 9); R('#5a4034', 0, 41, 480, 7); R('#80604a', 0, 41, 480, 1);
    R('#8a8258', 0, 163, 480, 18); R('#a49a68', 0, 163, 480, 1); for (let y = 165; y < 180; y += 2) R('#7c754f', 0, y, 480, 1); R(LINE, 0, 162, 480, 1); P('#34403c', [[196, 163], [202, 163], [192, 181], [185, 181]]);
    // the alcove: a scroll with a crane-colored mountain in ink, a flower jar
    R(LINE, 6, 49, 78, 114); R('#2e3230', 7, 49, 76, 113); R('#383c36', 14, 49, 69, 104); R('#5a4034', 7, 152, 76, 10); R('#80604a', 7, 152, 76, 1);
    solid(p, 27, 54, 32, 74, ({ R, P }) => { R('#66705e', 0, 0, 32, 74); R('#d2c8a6', 4, 8, 24, 56); P('#8a8a78', [[4, 40], [12, 22], [17, 27], [22, 18], [28, 34], [28, 44], [4, 44]]); P('#5e6058', [[4, 50], [10, 40], [16, 46], [28, 42], [28, 48], [4, 52]]); R('#a84a3c', 23, 56, 3, 4); R('#3a2a28', -1, 72, 34, 2); });
    solid(p, 32, 134, 14, 18, ({ E, R }, cut) => { E('#5a6a72', 7, 11, 7, 7); R('#5a6a72', 4, 1, 6, 6); cut(); R('#3e4a54', 0, 0, 5, 18); R('#8a9a9c', 10, 8, 2, 4); }); P('#4a4a38', [[39, 135], [36, 122], [44, 112], [45, 113], [38, 122], [41, 135]]); for (const [x, y] of [[44, 112], [37, 121], [47, 117]]) { E('#b85a4c', x, y, 3, 2); }
    R(LINE, 84, 49, 7, 114); R('#6e4e3e', 85, 49, 5, 113); R('#8e6a50', 89, 49, 1, 113);
  },
  // morning light coming through the paper, on the wall behind him
  light(p) { const { P } = p; const f = (x, w) => { P('#77745a', [[x, 64], [x + w, 58], [x + w, 146], [x, 154]]); P('#959070', [[x + 3, 68], [x + w - 3, 62], [x + w - 3, 142], [x + 3, 150]]); for (let k = 1; k < 3; k++) P('#6c6952', [[x, 64 + k * 30], [x + w, 58 + k * 30], [x + w, 60 + k * 30], [x, 66 + k * 30]]); }; f(94, 34); f(134, 34); },
  sun(p) { p.P('#8a8668', [[92, 58], [222, 50], [222, 156], [92, 160]]); p.P('#aaa47e', [[98, 66], [216, 58], [216, 150], [98, 154]]); },
  shut(p) { for (let i = 0; i < 4; i++) paperScreen(p, X0 + i * 61, 62); rail(p); },
  open(p) { inside(p, X0, Y0, X1 - X0, Y1 - Y0, () => bay(p)); paperScreen(p, X0 - 26, 28); paperScreen(p, X1 - 20, 40); rail(p); },
  desk_(p) { // a low black lacquer table; on it a drawing of a black ship, a writing box and a tea bowl
    const { R, P } = p, r = rng(5); R('#7e774e', 0, 180, 480, 90); for (let y = 181; y < 270; y += 3) R('#726b48', 0, y, 480, 1); flecks(p, r, ['#918958', '#686242'], 90, 0, 182, 480, 86, 6, 22); P('#34403c', [[262, 180], [270, 180], [244, 270], [232, 270]]); R('#2c332f', 0, 243, 480, 27); R('#4c5a50', 0, 243, 480, 1);
    solid(p, 18, 184, 194, 56, ({ R, P }, cut) => { P('#2e2630', [[10, 0], [184, 0], [194, 32], [0, 32]]); R('#241c26', 0, 32, 194, 8); R('#241c26', 6, 40, 10, 15); R('#241c26', 178, 40, 10, 15); cut(); R('#8a5a4c', 10, 0, 174, 1); R('#a86c50', 0, 32, 194, 1); P('#463a44', [[100, 2], [176, 2], [182, 20], [116, 20]]); });
    solid(p, 74, 189, 82, 25, ({ P, R, E }) => { P('#d8cfae', [[5, 0], [77, 0], [82, 25], [0, 25]]); P('#c2b894', [[1, 21], [81, 21], [82, 25], [0, 25]]); P('#2c2a34', [[18, 13], [58, 13], [67, 10], [56, 19], [22, 19]]); for (const x of [26, 36, 52]) { R('#2c2a34', x, 3, 1, 10); R('#2c2a34', x - 4, 6, 9, 1); } R('#2c2a34', 43, 6, 3, 8); E('#2c2a34', 40, 16, 5, 5); E('#d8cfae', 40, 16, 2, 2); for (let i = 0; i < 4; i++) E('#7a7468', 41 - i * 4, 4 - i * 0.4, 3, 1.6); for (let i = 0; i < 3; i++) R('#5a544c', 72, 4 + i * 4, 2, 3); });
    solid(p, 38, 193, 26, 17, ({ R, P }) => { P('#5e2a30', [[2, 0], [24, 0], [26, 17], [0, 17]]); R('#1c1820', 5, 3, 8, 11); R('#3c3a48', 6, 4, 6, 3); R('#c8a874', 17, 3, 2, 12); }); solid(p, 170, 192, 18, 13, ({ E, R }, cut) => { R('#7e8a74', 1, 3, 16, 5); E('#7e8a74', 9, 7, 8, 6); E('#7e8a74', 9, 3, 9, 3); cut(); R('#5a6658', 0, 4, 6, 9); E('#4e5c38', 9, 3, 7, 2); });
  },
};
function rail({ R }) { R(LINE, X0 - 4, Y0 - 5, X1 - X0 + 14, 5); R('#5a4034', X0 - 4, Y0 - 4, X1 - X0 + 14, 3); R(LINE, X0 - 4, Y1, X1 - X0 + 14, 4); R('#8e6a50', X0 - 4, Y1 + 1, X1 - X0 + 14, 2); }

export const SCENE = {
  kind: 'talk', who: LORD, friend: SCHOLAR, room: ROOM, keepOrder: true,
  title: 'Open the Ports?',
  goal: 'Edo (now Tokyo), 1853: should Japan open its ports?',
  intro: 'American warships are in our bay. They demand trade. This lord wants to fight.',
  items: [
    { // 21.3.1: Dutch traders at Nagasaki kept some contact; the group called Dutch Studies
      say: 'Japan is closed. No one from Europe has ever been let in to trade.',
      tip: 'Not quite. Dutch traders come to one port, Nagasaki. I read their books.',
      replies: [
        { t: 'The Dutch already trade at Nagasaki.', ok: true, back: 'Hm. One port. Yes, that is true.' },
        { t: 'True. No European has ever come.', back: 'Then nothing needs to change.' },
        { t: 'Edo is a very large city.', back: 'It is. But I was speaking of trade.' },
      ],
      why: 'Japan had kept itself mostly closed for about 200 years.',
    },
    { // 21.3.2: threats of bombardment; the superiority of Western navies
      say: 'Our guns on the shore will chase those ships away.',
      tip: 'Their navy is stronger than ours. Their leader, Perry, threatens to fire on us.',
      replies: [
        { t: 'Their ships can hurt us more.', ok: true, back: 'Stronger than ours... I did not want to hear that.' },
        { t: 'They came with no guns at all.', back: 'No guns? Then we have already won.' },
        { t: 'Their ships have been painted black.', back: 'I can see the color. Can we beat them?' },
      ],
      why: 'Perry, an American commander, came back for his answer in 1854.',
    },
    { // 21.3.2: the same kind of pressure the Opium War had created for China; chapter 20: China soundly defeated, forced to open trade
      say: 'Then we just say no. What can they do about it?',
      tip: 'China tried to stop British traders. Britain attacked, won, and forced ports open.',
      replies: [
        { t: 'China said no, and lost a war.', ok: true, back: 'If even great China lost, we must be careful.' },
        { t: 'China said no, and was left in peace.', back: 'Good. Then we will do the same as China.' },
        { t: 'We can say it in very polite words.', back: 'Polite or not, what will they do next?' },
      ],
      why: 'That was the Opium War. Now Japan felt the same pressure.',
    },
    { // 21.3.1: Western anatomy texts found superior; students of Dutch Studies urged freer exchange
      say: 'Even so, the West has nothing worth learning.',
      tip: 'Their medical books show the body better than our old ones do.',
      replies: [
        { t: 'Our doctors learned from Dutch books.', ok: true, back: 'Then we will learn from them, and stay Japanese.' },
        { t: 'Yes. Their medical books are useless.', back: 'So you agree with me. Keep them out.' },
        { t: 'We could offer them some tea.', back: 'Tea? I asked what they can teach us.' },
      ],
      why: 'Students of Dutch books wanted much more contact with the West.',
    },
  ],
  end: '1854: Japan agrees to trade with America',
  learn: [
    'It was not a fair deal. Westerners there did not obey Japan\'s laws.',
    'The shogun, Japan\'s military ruler, gave in because Western navies were stronger',
    'Many lords were angry at the deal, and the shogun lost power',
  ],
};
