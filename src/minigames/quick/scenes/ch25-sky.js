// Chapter 25, talk: Mexico City, about 2000. An atmosphere scientist and you talk to the owner of a factory, up on its roof.
// Facts: Stearns 25.5 (pages 748 and 749); the greenhouse effect is explained in 30.7 (page 907). The owner, her factory and the talk itself are invented.
import { rng, sh } from '../../../fight/paint.js';
import { part } from '../talk.js';

const LINE = '#150c18', W = 480, H = 270;

// ---------- people ----------
// a jacket over a light blouse, no tie
const blazer = (q, { m, d1, d2, l1, shirt, skin }) => {
  q.P(shirt, m([[-12, 0], [12, 0], [12, 12], [1, 50], [-12, 12]])); q.P(sh(shirt, -1), m([[-13, 0], [-3, 0], [0, 50], [-13, 14]])); q.P(sh(skin, -0.8), m([[-8, 0], [8, 0], [0, 20]])); q.P(sh(skin, -1.6), m([[-8, 0], [0, 0], [-1, 17]]));
  q.P(sh(shirt, 0.5), m([[7, 0], [12, 2], [6, 15], [1, 19]]));
  for (const z of [-1, 1]) { const lap = [[z * 10, 1], [z * 15, 5], [z * 21, 24], [z * 16, 27], [z * 18, 31], [z * 1, 58], [0, 51], [z * 11, 14]]; q.P(LINE, m(lap.map(([x, y]) => [x + z, y + 1]))); q.P(z < 0 ? d1 : l1, m(lap)); }
  q.P(d2, m([[0, 56], [1, 56], [1, 100], [0, 100]])); q.R(LINE, ...m([[4, 62]])[0], 3, 3);
};
// a white hard hat: she carries it, it lies on the wall while they talk
const hardHat = (p, part_, x, y) => {
  const c = '#cfc6b8', w = p.c.canvas.width, h = p.c.canvas.height;
  part_(p, w, h, ({ P, E }, cut) => { E(c, x, y - 1, 18, 12); P(c, [[x - 18, y], [x + 18, y], [x + 22, y + 5], [x - 20, y + 5]]); cut(); P(sh(c, -0.8), [[x - 24, y - 16], [x - 5, y - 16], [x - 7, y + 8], [x - 24, y + 8]]); P(sh(c, 0.8), [[x + 8, y - 11], [x + 16, y - 5], [x + 16, y - 1], [x + 9, y - 6]]); P(sh(c, -0.5), [[x - 1, y - 14], [x + 2, y - 14], [x + 3, y], [x, y]]); P(sh(c, -1.2), [[x - 22, y + 1], [x + 24, y + 1], [x + 24, y + 2], [x - 22, y + 2]]); });
};
const OWNER = { key: 'skyowner', skin: '#b67c56', hair: '#2e2228', coat: '#56607a', shirt: '#d8cbb8', style: 'bun', soft: true, clothes: blazer, ear: '#cfa648', build: 0.93, prop: hardHat };
const SCIENTIST = { key: 'skyscientist', skin: '#d6a07a', hair: '#a8a2a4', browC: '#6c6468', coat: '#cfc8c2', trim: '#7a8a92', style: 'recede', beard: 'moustache', beardC: '#a8a2a4', glasses: true, old: true, clothes: 'shirt' };

// ---------- the roof over the city: first in brown haze, then clear ----------
const HAZE = ['#6d6064', '#7f6e68', '#927e6c', '#a68e72', '#b89d7a', '#c6ab84'], CLEAR = ['#4f7fa8', '#6393b8', '#7ba6c4', '#96bacd', '#b4ced4', '#d2dfd6'];
const city = (p, clear) => {
  const { R, P, E } = p, r = rng(31), sky = clear ? CLEAR : HAZE;
  for (let y = 0; y < 180; y++) R(sky[Math.min(5, Math.max(0, Math.floor((y - 24) / 18)))], 0, y, W, 1);
  if (clear) for (const [x, y, w] of [[230, 60, 60], [250, 56, 30], [350, 74, 70], [372, 70, 34], [40, 66, 50]]) { R('#dce8e4', x, y, w, 3); R('#a8c4ce', x + 6, y + 3, w - 14, 1); }
  else for (let i = 0; i < 26; i++) { const y = 44 + r() * 86; R(sky[Math.min(5, Math.max(0, Math.floor((y - 24) / 18) + (i % 2 ? 1 : -1)))], r() * W, y, 40 + r() * 90, 2 + r() * 2); }
  // two high mountains stand beyond the city, and only clean air lets you see them
  if (clear) {
    P('#6d86a4', [[196, 134], [250, 112], [284, 86], [298, 78], [306, 78], [322, 92], [352, 112], [378, 118], [398, 104], [416, 98], [428, 104], [450, 118], [480, 124], [480, 140], [196, 140]]); P('#8da3b6', [[302, 78], [306, 78], [322, 92], [352, 112], [378, 120], [350, 134], [318, 110]]);
    P('#e8ebe6', [[284, 86], [298, 78], [306, 78], [318, 89], [310, 93], [304, 88], [296, 96], [290, 90]]); P('#b6c6d0', [[284, 86], [298, 78], [300, 84], [292, 94]]); P('#e8ebe6', [[402, 103], [416, 98], [427, 104], [418, 107], [411, 104]]); P('#8da3b6', [[418, 99], [428, 104], [450, 118], [470, 126], [440, 130]]); P('#6d86a4', [[0, 136], [0, 118], [40, 110], [90, 124], [150, 130], [196, 134]]);
  }
  // three rows of buildings, the far ones almost lost in the haze
  const rows = clear ? [['#8fa4ac', '#b9c4c0', '#7a909c'], ['#8a8f92', '#cbbfa8', '#646e78'], ['#7c6a62', '#d0a880', '#4a4652']] : [['#ab9378', '#b39b7e', '#a48c74'], ['#957f6e', '#a48c74', '#867266'], ['#75635e', '#93796a', '#5a4a50']];
  rows.forEach(([c, lit, dk], k) => {
    const base = [150, 162, 180][k]; for (let x = -6; x < W; ) { const w = [9, 14, 24][k] + r() * [9, 14, 20][k], h = [14, 18, 20][k] + r() * [18, 24, 18][k] + (r() < 0.12 ? 18 : 0), y = base - h; R(c, x, y, w, 200 - y > 40 ? 180 - y : 40); R(lit, x + w - 2 - k, y, 2 + k, 180 - y); R(clear || k ? lit : c, x, y, w, 1); if (k === 2) R(LINE, x - 1, y, 1, 180 - y);
      if (k || clear) for (let b = y + 4; b < 178; b += 5 + k) for (let a = x + 2; a < x + w - 4 - k; a += 4 + k) if (r() < 0.8) R(dk, a, b, 1 + (k > 0) + (k > 1), 2 + (k > 1)); if (k === 2 && r() < 0.6) { R(dk, x + 4, y - 6, 8, 6); R(lit, x + 11, y - 6, 1, 6); } x += w + (k === 2 ? 1 : 0); } });
  if (!clear) for (let i = 0; i < 40; i++) R(i % 2 ? '#a68e72' : '#b89d7a', r() * W, 134 + r() * 16, 20 + r() * 40, 1);
  // smoke from far chimneys: thick before, a thin thread after
  for (const [x, y, h] of [[262, 118, 40], [344, 112, 46], [444, 120, 40]]) {
    R(LINE, x - 1, y, 7, h); R(clear ? '#a06a54' : '#7a5e58', x, y + 1, 5, h); R(clear ? '#cf9a74' : '#9a7a68', x + 4, y + 1, 1, h); R(clear ? '#d8c8b0' : '#a89078', x, y + 5, 5, 2);
    if (clear) for (let i = 0; i < 7; i++) R('#dce4de', x + 1 - i * 2, y - 3 - i * 2, 3, 1); else {                                                         // one bank of smoke: all dark puffs, then the middle tone, then the lit tops
      const q = Array.from({ length: 17 }, (_, i) => [x + 3 - i * (3 + i * 0.22), y - 3 - i * 2.6 + (r() - 0.5) * i * 0.7, (3 + i * 0.8) * (0.75 + r() * 0.5)]);
      for (const [a, b, c] of q) E('#66595c', a, b, c, c * 0.8); for (const [a, b, c] of q) E('#7a6a68', a + c * 0.15, b - c * 0.18, c * 0.8, c * 0.55); for (const [i, [a, b, c]] of q.entries()) if (i % 2) E('#927e72', a + c * 0.3, b - c * 0.36, c * 0.5, c * 0.26);
    }
  }
  // her own factory: a saw-tooth roof with glass, a water tank, a tall brick chimney
  const br = clear ? '#7c4c42' : '#6a4844', bl = clear ? '#a86a50' : '#86604e';
  R(LINE, 0, 137, 214, 43); R(br, 0, 138, 213, 42); for (let x = -8; x < 210; x += 44) { P(LINE, [[x - 1, 139], [x + 31, 113], [x + 43, 139]]); P(clear ? '#5a5c68' : '#54505a', [[x + 1, 138], [x + 31, 115], [x + 31, 138]]); P(clear ? '#a8c8d0' : '#a89478', [[x + 32, 116], [x + 41, 138], [x + 32, 138]]); R(LINE, x + 35, 122, 1, 16); }
  for (let y = 142; y < 180; y += 4) for (let x = (y % 8) * 2; x < 210; x += 14) R(clear ? '#5e3a38' : '#54383a', x, y, 9, 1); R(bl, 0, 138, 213, 1);
  for (const [x, y, w] of [[184, 40, 17]]) { P(LINE, [[x - 1, y - 1], [x + w + 1, y - 1], [x + w + 4, 180], [x - 4, 180]]); P(br, [[x, y], [x + w, y], [x + w + 3, 180], [x - 3, 180]]); P(clear ? '#5a3638' : '#503638', [[x, y], [x + 5, y], [x + 3, 180], [x - 3, 180]]); P(bl, [[x + w - 4, y], [x + w, y], [x + w + 3, 180], [x + w - 2, 180]]); for (let b = y + 6; b < 178; b += 5) R(clear ? '#5e3a38' : '#54383a', x + 1 + (b % 2) * 3, b, 8, 1); R(LINE, x - 3, y - 2, w + 6, 6); R(bl, x - 2, y - 1, w + 4, 4); R(LINE, x - 1, y + 22, w + 2, 1); R('#3c343c', x - 1, y + 19, w + 2, 3); }
  const tank = clear ? '#8a929a' : '#7c7674'; for (const x of [12, 30, 48]) { R(LINE, x - 1, 112, 5, 40); R('#4a4048', x, 112, 3, 40); } R(LINE, 5, 70, 56, 46); R(tank, 6, 71, 54, 44); R(sh(tank, -0.9), 6, 71, 17, 44); R(sh(tank, 0.7), 50, 71, 5, 44); for (const y of [80, 92, 104]) R(sh(tank, -1.3), 6, y, 54, 1); P(LINE, [[3, 71], [33, 56], [63, 71]]); P(sh(tank, -0.4), [[7, 70], [33, 58], [59, 70]]); P(sh(tank, 0.5), [[36, 59], [59, 70], [44, 70]]);
};
const ROOM = {
  key: 'skyroof', hat: [44, 206],
  back(p) { city(p, false); },
  // the sun, a dull coin behind the smog, and the warm edge it gives to everything
  light({ E, R, P }) { E('#cdb088', 454, 68, 20, 20); E('#dcc094', 454, 68, 15, 15); E('#f0d8a6', 454, 68, 10, 10); for (const [y, w] of [[66, 40], [75, 52], [83, 44]]) R('#b89d7a', 428 + (y % 5) * 3, y - 6, w, 2); R('#c08a64', 198, 44, 3, 134); R('#b8a690', 53, 71, 6, 44); P('#c8ac84', [[36, 59], [59, 70], [50, 70]]); R('#a87a5c', 0, 138, 183, 2); },
  open(p) { city(p, true); },
  // the wall at the edge of the roof
  desk_(p) {
    const { R, P } = p, r = rng(6);
    R(LINE, 0, 177, W, 93); R('#8c8078', 0, 178, W, 46); R('#a89a8a', 0, 178, W, 2); for (let i = 0; i < 90; i++) R(i % 3 ? '#80746e' : '#988a7e', r() * W, 182 + r() * 40, 3 + r() * 16, 1); for (const x of [150, 330]) { R('#5c5256', x, 180, 1, 44); R('#a89a8a', x + 1, 180, 1, 44); }
    R('#a89a8a', 0, 223, W, 1); R('#241a24', 0, 224, W, 3); R('#4c4248', 0, 227, W, 43); R('#574c50', 0, 227, W, 6); for (let i = 0; i < 60; i++) R(i % 2 ? '#423840' : '#554a50', r() * W, 230 + r() * 38, 4 + r() * 18, 1);
    P('#5c5256', [[66, 210], [146, 210], [152, 218], [70, 218]]);
    // the scientist's papers: a line that goes up
    P(LINE, [[93, 187], [138, 184], [146, 212], [98, 216]]); P('#ddd2bc', [[94, 188], [137, 185], [145, 211], [99, 215]]); P('#b8a994', [[94, 188], [100, 188], [105, 214], [99, 215]]); for (let i = 0; i < 4; i++) P('#b8a994', [[103 + i, 193 + i * 5], [137 + i * 1.5, 190 + i * 5], [137 + i * 1.5, 191 + i * 5], [103 + i, 194 + i * 5]]);
    [[106, 209], [112, 207], [118, 206], [124, 201], [130, 197], [136, 190]].forEach(([x, y], i, a) => { if (i) { const [u, v] = a[i - 1]; P('#a8443c', [[u, v - 1], [x, y - 1], [x, y + 1], [u, v + 1]]); } R('#a8443c', x - 1, y - 1, 3, 3); });
    // a small box that measures the air
    part(p, W, H, ({ R: S }, cut) => { S('#5f7470', 164, 192, 36, 26); cut(); S('#46565a', 164, 192, 12, 26); S('#86a096', 164, 192, 36, 2); S('#8aa49a', 197, 193, 3, 25); S('#1c2024', 169, 197, 18, 10); S('#d8a24a', 172, 204, 2, 2); S('#d8a24a', 175, 201, 2, 5); S('#d8604a', 178, 199, 2, 7); S('#d8604a', 181, 198, 2, 8); S('#2a2830', 190, 198, 4, 4); S('#2a2830', 190, 205, 4, 4); }); R(LINE, 177, 180, 3, 12); R('#7a7480', 178, 181, 1, 11);
  },
};

export const SCENE = {
  kind: 'talk', who: OWNER, friend: SCIENTIST, room: ROOM, keepOrder: true, ending: 'stay', steps: ['smirk', 'doubt', 'worry', 'away', 'give'],
  title: 'Smoke over the City',
  goal: 'Mexico City, about 2000: win over a factory owner',
  intro: 'I study the air. In the 1980s people here sold oxygen in the streets! Help me.', // 25.5
  items: [
    { // 25.5: taller smokestacks simply transported the pollution to other areas, such as Scandinavia or Canada, with a toll on forests and human health
      say: 'My smoke? I just build taller chimneys, and it blows away.',
      tip: 'Others tried that. Their smoke blew to other countries and hurt forests there.',
      replies: [
        { t: 'Then it hurts some other place.', ok: true, back: 'I never asked where my smoke comes down.' },
        { t: 'Tall chimneys make smoke clean.', back: 'Clean? Then I have nothing to change.' },
        { t: 'Once it blows away, it does no harm.', back: 'Good. Then we agree, and I can go.' },
      ],
      why: 'Tall chimneys in the United States sent smoke all the way to Canada.',
    },
    { // 30.7: the greenhouse effect, a buildup of heat-trapping gases, causes a steady rise in average temperatures; scientists increasingly agreed
      say: 'Smoke is a city problem. It can\'t warm the whole planet.',
      tip: 'Burning fuel makes gases that trap heat. They build up around the whole Earth.',
      replies: [
        { t: 'Those gases warm the whole Earth.', ok: true, back: 'So my ovens and trucks add to it too.' },
        { t: 'Those gases cool the planet down.', back: 'Then it is not getting warmer. You prove my point.' },
        { t: 'Those gases never leave this city.', back: 'So the planet is safe, just as I said.' },
      ],
      why: 'It is called the greenhouse effect. More and more scientists agreed on it.',
    },
    { // 25.5: Montreal Protocol, 1987, to phase out chemicals from refrigerators and air conditioners; the ozone layer was gradually restored
      say: 'The nations of the world never agree on anything.',
      tip: 'In 1987 they agreed to give up chemicals that hurt the ozone, our sun shield.',
      replies: [
        { t: 'In 1987 they did, for the ozone.', ok: true, back: 'That is true. And did it help?' },
        { t: 'Right. They have never agreed once.', back: 'Then why should I be the first to change?' },
        { t: 'They agreed to use more chemicals.', back: 'More of them? Then the world is no help.' },
      ],
      why: 'It did help. Little by little, the ozone layer was repaired.',
    },
    { // 25.5: Kyoto (1997) set limits on greenhouse gas emissions; unclear if they would work; many nations, the United States included, opposed them for the sake of their economies
      say: 'Clean air costs money. Why must only my factory pay?',
      tip: 'It is not only you. In 1997 a world meeting in Kyoto, Japan, set limits on such gases.',
      replies: [
        { t: 'Kyoto set limits for others too.', ok: true, back: 'If others do their part, I will do mine.' },
        { t: 'Yours is the only one that has to.', back: 'Only mine? Then my answer is no.' },
        { t: 'Kyoto said we need no limits at all.', back: 'Then I need no limits either.' },
      ],
      why: 'Not everyone agreed. The United States said the limits cost too much.',
    },
  ],
  // 25.5: by 2012 pollution control measures, particularly over vehicles, had measurably improved Mexico City's air
  end: 'Mexico City: slowly, the air gets clearer',
  learn: [
    'By 2012, new rules, above all for cars, had made the city\'s air better.',
    'Taller chimneys only moved smoke to other countries, where it hurt forests',
    'Gases from burning fuel trap heat and slowly warm the whole Earth',
    'In 1987 nations agreed to protect the ozone layer, and it worked',
  ],
};
