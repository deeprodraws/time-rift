// Chapter 23, talk: Russia, early 1921. A Bolshevik organizer and you ask a farmer to plant more, and she wants honest answers first.
// Facts: Stearns 23.2.3 (pages 710 and 711) and 23.2.4 (pages 711 and 712). The farmer, her son and the talk itself are invented.
import { rng, sh } from '../../../fight/paint.js';
import { part } from '../talk.js';

const LINE = '#150c18', W = 480, H = 270;

// ---------- people ----------
// a ring of cloth around the face (P fills between the two outlines), knotted under the chin
const kerchief = (p, part_, { sh, o }) => {
  const c = o.scarf, d = sh(c, -0.9), l = sh(c, 0.6);
  const out = [[31, 58], [30, 34], [33, 22], [40, 14], [50, 12], [60, 14], [67, 22], [70, 34], [69, 58], [60, 66], [40, 66]], hole = [[38, 57], [35, 47], [35, 36], [39, 28], [50, 25], [61, 28], [65, 36], [65, 47], [62, 57], [56, 63], [44, 63]];
  part_(p, 100, 76, ({ P, R }, cut) => {
    P(c, [...out, out[0], hole[0], ...hole.slice(1).reverse(), hole[0], out[0]]); cut();
    P(d, [[26, 8], [42, 8], [37, 22], [35, 36], [35, 47], [42, 70], [26, 70]]); P(l, [[58, 14], [66, 21], [69, 33], [67, 34], [63, 24], [56, 17]]); P(d, [[62, 57], [70, 50], [70, 66], [56, 66], [56, 63]]);
    for (const [x, y] of [[44, 18], [52, 16], [59, 20], [66, 30], [67, 42], [36, 22], [32, 34], [32, 46]]) R(sh(o.dots, x < 42 ? -1 : 0), x, y, 2, 2);
  });
  part_(p, 100, 76, ({ P }, cut) => { P(c, [[45, 62], [55, 62], [57, 68], [63, 75], [54, 76], [50, 70], [45, 76], [37, 75], [43, 68]]); cut(); P(d, [[36, 60], [48, 60], [48, 76], [36, 76]]); P(d, [[48, 66], [53, 66], [52, 69], [48, 69]]); });
};
// a quilted winter coat, closed on the side, with a sheepskin collar
const farmCoat = (q, { m, d1, d2, l1, trim }) => {
  q.P(d2, m([[6, 10], [8, 10], [12, 100], [10, 100]])); q.P(l1, m([[8, 10], [9, 10], [13, 100], [12, 100]]));
  for (const y of [34, 50, 66]) { q.P(d1, m([[-40, y], [6, y + 2], [6, y + 3], [-40, y + 1]])); q.P(d1, m([[12, y + 2], [40, y], [40, y + 1], [12, y + 3]])); q.R(LINE, ...m([[14, y - 6]])[0], 3, 3); }
  q.P(LINE, m([[-19, 4], [-12, 0], [0, 14], [12, 0], [19, 4], [22, 14], [8, 28], [0, 22], [-8, 28], [-22, 14]]));
  q.P(sh(trim, -1), m([[-18, 5], [-11, 0], [0, 15], [0, 21], [-8, 26], [-21, 14]])); q.P(trim, m([[18, 5], [11, 0], [0, 15], [0, 21], [8, 26], [21, 14]]));
  for (const [x, y] of [[10, 12], [15, 9], [13, 17], [7, 19]]) q.R(sh(trim, 0.7), ...m([[x, y]])[0], 2, 1); for (const [x, y] of [[-12, 12], [-15, 8], [-8, 19]]) q.R(sh(trim, -1.7), ...m([[x, y]])[0], 2, 1);
};
const cap = (p, part_, { sh, o, lean }) => {
  const c = o.cap, d = sh(c, -0.9), l = sh(c, 0.7);
  part_(p, 100, 76, ({ P }, cut) => { P(c, [[33, 28], [31, 20], [35, 13], [46, 10], [60, 11], [69, 17], [67, 28]]); cut(); P(d, [[28, 8], [42, 8], [40, 30], [28, 30]]); P(l, [[56, 12], [66, 16], [66, 19], [56, 15]]); P(d, [[33, 24], [67, 24], [67, 25], [33, 25]]); });
  part_(p, 100, 76, ({ P }) => { P(sh(c, -1.2), [[35 + lean, 28], [64 + lean, 28], [66 + lean, 32], [58 + lean, 31], [42 + lean, 31], [33 + lean, 32]]); });
};
const FARMER = { key: 'rusfarmer', skin: '#d3a184', hair: '#8a8086', browC: '#6a5c60', coat: '#6e5a4e', trim: '#c9b698', scarf: '#8a3a40', dots: '#d8b48c', style: 'short', hat: kerchief, clothes: farmCoat, old: true, soft: true, build: 1.02 };
const ORGANIZER = { key: 'rusorganizer', skin: '#d9a585', hair: '#3a2a26', coat: '#3c3c48', trim: '#8f3436', cap: '#33303e', style: 'short', hat: cap, beard: 'goatee', clothes: 'shirt' };

// ---------- the farmyard: a log house on the left, the fields on the right, a cart in front ----------
const SNOWSKY = ['#6f6c86', '#827c92', '#978d9c', '#b0a1a4', '#c9b6ac', '#dcc8b4'], SPRING = ['#6d93b0', '#82a7bc', '#9dbbc4', '#b9cdca', '#d6dccb', '#ebe3c6'];
const outside = (p, winter) => {
  const { R, P, E } = p, r = rng(21), sky = winter ? SNOWSKY : SPRING, X0 = 200, bw = W - X0;
  for (let y = 0; y < 124; y++) R(sky[Math.min(5, Math.max(0, Math.floor((y - 26) / 15)))], X0, y, bw, 1);
  for (let i = 0; i < 9; i++) { const y = 46 + i * 7, k = Math.min(5, Math.floor((y - 26) / 15) + 1); R(sky[k], 220 + r() * 220, y, 30 + r() * 60, 2); }
  if (winter) { E('#ecdcc0', 420, 92, 9, 9); E('#f6ecd2', 420, 92, 7, 7); } else { E('#fbf0c4', 420, 74, 11, 11); E('#fffbe4', 420, 74, 8, 8); }
  // far woods, a village with a wooden church
  const far = winter ? '#8a8294' : '#7d9488', far2 = winter ? '#6b647a' : '#5c7a68';
  for (let x = X0; x < W; x += 3) R(far, x, 113 - Math.round(4 + 3 * Math.sin(x * 0.05) + r() * 4), 3, 16);
  for (let x = X0; x < 330; x += 5) { const h = 10 + r() * 9; P(far2, [[x - 3, 126], [x + 2, 126 - h], [x + 7, 126]]); }
  const wall = winter ? '#6a5a62' : '#7a6656', roof = winter ? '#d8d2d6' : '#8f7a5c';
  for (const [x, w] of [[352, 18], [378, 15], [436, 20], [460, 17]]) { R(wall, x, 116, w, 9); P(roof, [[x - 3, 117], [x + 4, 108], [x + w - 4, 108], [x + w + 3, 117]]); R(LINE, x + 5, 119, 3, 3); }
  R(wall, 402, 102, 12, 23); P(roof, [[399, 103], [408, 92], [417, 103]]); R(wall, 406, 86, 4, 8); E(winter ? '#a8a0ac' : '#9c8a5e', 408, 86, 4, 4); R(LINE, 408, 77, 1, 6); R(LINE, 406, 79, 5, 1); R(sh(wall, 0.6), 412, 103, 2, 22);
  // the field: furrows run to one far point
  const G = winter ? ['#b9b3c2', '#c8c1cb', '#d6cfd4', '#e4dcda'] : ['#a99a4c', '#bda854', '#cfb95e', '#dcc76c'];
  for (let y = 124; y < 200; y++) R(G[Math.min(3, Math.floor((y - 124) / 15))], X0, y, bw, 1);
  if (winter) {
    for (let i = -9; i < 15; i++) { const a = 380 + i * 7, b = 380 + i * 34; for (let y = 128; y < 200; y += 1) { const k = (y - 124) / 76, x = a + (b - a) * k; if (x > X0 && x < W && (y + i * 3) % 13 < 9) R('#9d93a6', x, y, 1 + k * 3, 1); } }
    for (let i = 0; i < 36; i++) { const y = 140 + r() * 40, x = X0 + r() * bw; R('#7c6a68', x, y, 1, 2 + (y - 130) / 14); }          // old stubble that nobody cleared
  } else for (let row = 0; row < 11; row++) {                                                     // ripe grain, near rows taller
    const y = 127 + row * row * 0.6, h = 3 + row * 1.5; for (let x = X0; x < W; x += 2 + (row >> 2)) { const t = r(), top = y - h * (0.45 + r() * 0.75); R(t < 0.35 ? '#94833e' : t < 0.8 ? '#bfa650' : '#dcc674', x, top, 1 + (row > 6), y + h - top); if (row > 3 && t > 0.3) R(t > 0.75 ? '#f0dfa0' : '#d8c06a', x, top, 2, 2 + row / 4); }
  }
  // a birch by the field
  for (const [x, y, h, w] of [[452, 52, 132, 6]]) {
    const leaf = (a, b, q) => { E('#4d6e44', a, b, q, q * 0.7); E('#6e8f52', a + 2, b - 1, q * 0.7, q * 0.45); };
    for (const [a, b, c_, d] of [[454, 96, 434, 70], [455, 84, 474, 58], [454, 110, 476, 92], [455, 70, 444, 48], [453, 104, 430, 96]]) P('#3a3038', [[a - 1, b], [a + 2, b + 1], [c_ + 1, d], [c_, d]]);
    if (!winter) for (const [a, b, q] of [[434, 84, 12], [470, 84, 13], [440, 72, 14], [468, 68, 15], [444, 56, 15], [462, 50, 15], [452, 40, 14], [436, 96, 9], [474, 98, 10]]) leaf(a, b, q);
    R(LINE, x - 1, y, w + 2, h); R('#a89fa6', x, y, w, h); R('#e2dad2', x + 3, y, w - 3, h); for (let k = 0; k < 15; k++) R('#3a3038', x + (k % 2) * 3, y + 5 + k * 9, 3, 1 + k % 2);
  }
};
const ROOM = {
  key: 'rusyard',
  back(p) {
    const { R, P } = p, r = rng(5); R('#6f6c86', 0, 0, W, H);
    // the log wall
    for (let i = 0; i < 10; i++) { const y = 56 + i * 13; R('#4e3c3a', 0, y, 208, 13); R('#5f4a43', 0, y + 1, 208, 7); R('#705849', 0, y + 2, 208, 2); R('#2a1e26', 0, y + 12, 208, 1); R('#3c2d32', 0, y + 10, 208, 2); for (let k = 0; k < 7; k++) R(k % 2 ? '#463532' : '#7a6150', r() * 200, y + 3 + r() * 5, 8 + r() * 22, 1); for (let x = r() * 20; x < 200; x += 26 + r() * 30) R('#80745e', x, y + 11, 7, 1); }
    // a small window with a carved white frame, and the shutter beside it
    R(LINE, 13, 87, 50, 49); R('#8d8a96', 14, 88, 48, 47); R('#b4aeb2', 14, 88, 48, 2); P('#8d8a96', [[12, 88], [38, 76], [64, 88]]); P('#b4aeb2', [[18, 87], [38, 78], [58, 87]]); P('#5e6480', [[28, 86], [38, 81], [48, 86]]); R(LINE, 20, 94, 36, 35); R('#241c28', 21, 95, 34, 33); R('#5a4438', 24, 98, 14, 30); R('#a8683c', 41, 100, 14, 28); R('#d29450', 45, 106, 8, 18); R('#8d8a96', 37, 94, 3, 35); R('#8d8a96', 20, 109, 36, 3); R('#6a6676', 14, 133, 48, 3);
    for (const x of [66]) { R(LINE, x, 88, 16, 47); R('#4a5a68', x + 1, 89, 14, 45); R('#62747e', x + 12, 89, 3, 45); R('#36424e', x + 3, 93, 9, 16); R('#36424e', x + 3, 113, 9, 16); }
  },
  // the low sun reaches the logs
  light({ P, R }) { for (let i = 1; i < 10; i++) { const y = 56 + i * 13, x = 96 + i * 3; P('#a5795a', [[x, y + 1], [208, y + 1], [208, y + 8], [x + 3, y + 8]]); R('#cf9f74', x + 2, y + 2, 206 - x, 2); } R('#e0b98c', 62, 89, 1, 45); R('#8fa0a0', 79, 89, 2, 45); },
  sun({ P, R }) { for (let i = 1; i < 10; i++) { const y = 56 + i * 13, x = 66 + i * 3; P('#b98a62', [[x, y + 1], [208, y + 1], [208, y + 9], [x + 3, y + 9]]); R('#e8bd88', x + 2, y + 2, 206 - x, 2); } },
  shut(p) { outside(p, true); },
  open(p) { outside(p, false); },
  // the corner of the house and its thatched roof, in front of the fields
  chair(p) {
    part(p, W, H, ({ R, E }) => { for (let i = 0; i < 10; i++) { const y = 56 + i * 13; R('#4e3c3a', 194, y, 12, 13); E('#6e5648', 206, y + 6.5, 7, 6.5); E('#94755c', 207, y + 6.5, 5, 4.6); E('#6e5648', 207, y + 6.5, 2.5, 2.3); } });
    part(p, W, H, ({ P, R }, cut) => { P('#6e5e50', [[-4, 20], [196, 20], [224, 64], [222, 70], [-4, 70]]); cut(); const r = rng(8); for (let i = 0; i < 260; i++) { const x = r() * 226, y = 22 + r() * 46; R(i % 3 ? '#57493f' : '#88755e', x, y, 1, 4 + r() * 5); } R('#3e3230', 0, 66, 230, 4); P('#a08a6c', [[196, 20], [200, 20], [226, 64], [220, 66]]); });
  },
  // the side of a farm cart with sacks on it: one is full, two have almost nothing in them
  desk_(p) {
    const { R } = p, r = rng(3), C = ['#6b5344', '#62493e', '#573f38'];
    R(LINE, 0, 177, W, 93); for (let i = 0; i < 4; i++) { const y = 178 + i * 14; R(C[i % 3], 0, y, W, 13); R('#8d705a', 0, y, W, 1); R('#3b2a2c', 0, y + 13, W, 1); for (let k = 0; k < 16; k++) R(k % 2 ? '#7a604e' : '#4c3732', r() * W, y + 2 + r() * 9, 14 + r() * 34, 1); }
    R('#9a7c62', 0, 234, W, 1); R('#3a2a2e', 0, 235, W, 35); R('#4a363a', 0, 237, W, 1); R('#20151e', 0, 252, W, 2); for (const x of [30, 200, 462]) { R('#20151e', x - 1, 228, 14, 42); R('#4b4650', x, 228, 12, 42); R('#6e6872', x + 9, 228, 2, 42); R('#1a1420', x + 4, 240, 3, 3); R('#1a1420', x + 4, 258, 3, 3); }
    const sack = (x, y, w, h, c) => part(p, W, H, ({ P, R: S }, cut) => { P(c, [[x, y], [x - 3, y - h * 0.45], [x + 3, y - h * 0.85], [x + w * 0.36, y - h], [x + w * 0.34, y - h - 5], [x + w * 0.66, y - h - 5], [x + w * 0.62, y - h], [x + w - 3, y - h * 0.8], [x + w + 3, y - h * 0.4], [x + w, y]]); cut(); P(sh(c, -0.9), [[x - 5, y - h - 8], [x + w * 0.42, y - h - 8], [x + w * 0.3, y - h * 0.5], [x + w * 0.36, y], [x - 5, y]]); P(sh(c, 0.6), [[x + w * 0.76, y - h * 0.8], [x + w, y - h * 0.7], [x + w + 1, y - h * 0.25], [x + w * 0.86, y - h * 0.3]]); S('#5a3c34', x + w * 0.34, y - h - 1, w * 0.3, 2); });
    sack(12, 224, 44, 38, '#a8926e');
    // two empty sacks lying flat
    for (const [x, y, w] of [[84, 214, 50], [92, 206, 42]]) part(p, W, H, ({ P }, cut) => { const c = y > 210 ? '#97825f' : '#ab9672'; P(c, [[x, y], [x + 6, y - 7], [x + w * 0.5, y - 5], [x + w - 4, y - 8], [x + w + 4, y], [x + w - 6, y + 5], [x + 8, y + 5]]); cut(); P(sh(c, -0.9), [[x - 2, y + 1], [x + w + 6, y + 1], [x + w, y + 8], [x, y + 8]]); P(sh(c, -0.7), [[x + 14, y - 5], [x + 18, y - 6], [x + 24, y], [x + 20, y]]); P(sh(c, 0.6), [[x + w - 14, y - 7], [x + w - 4, y - 8], [x + w, y - 3], [x + w - 10, y - 4]]); });
    // a wooden grain measure
    part(p, W, H, ({ P, E }, cut) => { P('#8a6a50', [[158, 204], [184, 204], [181, 224], [161, 224]]); E('#8a6a50', 171, 204, 13, 4); cut(); P(sh('#8a6a50', -0.9), [[156, 200], [167, 200], [168, 226], [156, 226]]); E('#3a2a2a', 171, 204, 11, 3); P(sh('#8a6a50', 0.7), [[178, 207], [183, 206], [181, 222], [177, 222]]); });
  },
};

export const SCENE = {
  kind: 'talk', who: FARMER, friend: ORGANIZER, room: ROOM, keepOrder: true, ending: 'stay', steps: ['scowl', 'doubt', 'away', 'sad', 'give'],
  title: 'Bread and the Revolution',
  goal: 'Russia, 1921: ask a farmer to grow food for the city',
  intro: 'I work for Lenin\'s new government. The cities are starving. Be honest with her.',
  items: [
    { // 23.2.3: the liberal leaders wanted to keep up the war effort and held back from the land reforms the peasants expected
      say: 'Our king, the tsar, fell. Why push out the next leaders too?',
      tip: 'They kept Russia in the World War, and they held back on giving land to farmers.',
      replies: [
        { t: 'They kept the war and held back land.', ok: true, back: 'True. We were sick of that war, and we got no land.' },
        { t: 'They ended the war too early.', back: 'Ended it? My son was still at the front!' },
        { t: 'They gave farmers too much land.', back: 'They gave us nothing. You know little about farmers.' },
      ],
      why: 'In November 1917 Lenin and his party, the Bolsheviks, took power.',
    },
    { // 23.2.3: the election gave the Social Revolutionary Party, which spoke for peasants, a clear majority; Lenin shut down the parliament; one party until 1989
      say: 'In 1917 we voted. The farmers\' party won! What became of it?',
      tip: 'Do not lie to her. Lenin lost that vote, so he shut the parliament down.',
      replies: [
        { t: 'Lenin lost, and he closed parliament.', ok: true, back: 'So you admit it. That took courage.' },
        { t: 'Your party lost that vote.', back: 'We won it. This whole village knows that.' },
        { t: 'It still rules in parliament today.', back: 'It rules nothing. Do you think I hear no news?' },
      ],
      why: 'From then on only one party ruled: Lenin\'s, the Communists.',
    },
    { // 23.2.3: many landed peasants resented losing property and lowered food production; nationalization disrupted manufacturing; famine; civil war 1918 to 1921; workers revolted
      say: 'You promised us a better life. Then why are people starving?',
      tip: 'Farmers who lost land grew less. We took over factories, and work broke down.',
      replies: [
        { t: 'Our own changes went wrong too.', ok: true, back: 'Yes. And the fighting made it even worse.' },
        { t: 'Farmers grew too much food.', back: 'Too much? Look at my empty sacks!' },
        { t: 'The factories have never run better.', back: 'Then why is there nothing to buy?' },
      ],
      why: 'A civil war raged from 1918 to 1921. In some cities workers rebelled.',
    },
    { // 23.2.4: the New Economic Policy of 1921 promised considerable freedom of action for small business owners and peasant landowners; food production began to recover
      say: 'Why should I grow more than my own family eats?',
      tip: 'Lenin has a new plan. Farmers and small shops get much more freedom now.',
      replies: [
        { t: 'The new plan gives you more freedom.', ok: true, back: 'More freedom? Then I will plant the big field.' },
        { t: 'The state will run your whole farm.', back: 'Then I will grow enough for us, and no more.' },
        { t: 'The new plan closes all small shops.', back: 'Then nobody can buy my grain. No.' },
      ],
      why: 'With this New Economic Policy of 1921, food slowly came back.',
    },
  ],
  end: 'Russia, after 1921: the fields give food again',
  learn: [
    'But the plan was not meant to last, and one party kept all the power.',
    'Russia had two revolutions in 1917: first the tsar fell, then Lenin took over',
    'Lenin lost an election and closed parliament, so only his party ruled',
    'In 1921 Lenin gave farmers and small shops more freedom, and food came back',
  ],
};
