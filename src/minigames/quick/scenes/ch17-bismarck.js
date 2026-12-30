// Chapter 17, area "berlin": Berlin, the 1880s. Bismarck whispers; you explain his alliances to a young army officer who thinks Germany needs no friends.
// Facts: Stearns chapter 17, 17.4.3 (wars of the 1860s, France beaten, one Germany in 1871), 17.7 (page 482: alliance system, France isolated, colonies in Africa
// and Asia, Germany drops the alliance with Russia after 1890) and 17.7.1 (enemies possible to the east and west). The officer, the room and the talk are invented.
import { rng, sh } from '../../../fight/paint.js';
import { LAND } from '../../party/live-land.js';
import { solid, bands, flecks, inside, laid } from './ch17to22-bits.js';
const LINE = '#150c18';

// ---------- the officer's spiked helmet, black leather with brass ----------
function helmet(p, part, x, y) {
  const c = p.c.canvas;
  part(p, c.width, c.height, ({ P, R, E }, cut) => {
    P('#2e2a38', [[x - 13, y + 1], [x - 12, y - 8], [x - 8, y - 14], [x - 3, y - 16], [x + 4, y - 16], [x + 9, y - 13], [x + 12, y - 7], [x + 13, y + 1]]); E('#2e2a38', x, y + 2, 17, 4);
    R('#b88a44', x - 1, y - 25, 3, 10); R('#b88a44', x - 3, y - 17, 7, 2); cut();
    P('#1f1c28', [[x - 18, y - 20], [x - 5, y - 20], [x - 7, y + 8], [x - 18, y + 8]]); P('#55506a', [[x + 6, y - 13], [x + 10, y - 9], [x + 11, y - 2], [x + 8, y - 3]]);
    R('#e8c474', x + 1, y - 25, 1, 9); R('#b88a44', x - 18, y + 4, 36, 2); P('#b88a44', [[x - 6, y - 9], [x + 6, y - 9], [x + 4, y - 1], [x, y + 1], [x - 4, y - 1]]); P('#e8c474', [[x + 1, y - 8], [x + 5, y - 8], [x + 3, y - 2], [x + 1, y - 1]]);
  });
}
const OFFICER = { key: 'b17officer', skin: '#d8a07c', hair: '#8a6440', browC: '#5e4230', coat: '#3c5078', trim: '#c89a4c', style: 'short', beard: 'moustache', beardC: '#7a5636', clothes: 'uniform', prop: helmet,
  over(p, part, k) { p.R('#8e3440', k.X - 10, 5, 5, 4); p.R('#a8404a', k.X + 5, 5, 5, 4); } };
const BISMARCK = { key: 'b17bismarck', skin: '#d29a7c', hair: '#b8b0b0', browC: '#d8d2cc', coat: '#343a52', trim: '#b88a44', style: 'bald', beard: 'moustache', beardC: '#d8d2cc', old: true, build: 1.1, clothes: 'uniform' };

// ---------- the map on the table: Europe, with Germany in the middle ----------
const MW = 170, MH = 100, G = ([a, b]) => [(a + 11) * MW / 50, (62 - b) * MH / 27];
const GER = [[6, 51.5], [6.2, 49.5], [7.6, 48.8], [7.4, 47.6], [10, 47.5], [13, 47.6], [12.4, 50], [15, 50.9], [17, 50.2], [18.8, 50], [18, 52], [18.5, 53], [22.5, 54.2], [22, 55.6], [19, 55], [14, 54.6], [8.5, 55.2], [7, 53.6]];
const FRA = [[-6, 48.8], [-1.6, 50], [2.4, 51.4], [6.2, 49.5], [7.6, 48.8], [7.2, 47.5], [6.6, 46], [7.6, 43.6], [3, 42.4], [-2, 43.2], [-1, 46]];
const AUS = [[10, 47.5], [13, 47.6], [12.4, 50], [15, 50.9], [17, 50.2], [18.8, 50], [24, 50.4], [26.4, 48], [26, 45.6], [21, 44.8], [17, 43], [14, 45.2], [11, 46.4]];
const RUS = [[21, 60], [22, 55.6], [22.5, 54.2], [18.5, 53], [18, 52], [18.8, 50], [24, 50.4], [26.4, 48], [28.4, 45.4], [40, 45], [40, 63], [28, 63]];
const ITA = [[7, 44], [7, 46], [11, 46.6], [14, 46], [12.4, 44.4], [14, 42.4], [18.6, 40.2], [16.4, 37.8], [12, 41.6], [10, 43.4]];
function europe({ P, R, c }) {
  const sea = '#7f9498', m = a => a.map(G); R(sea, 0, 0, MW, MH); for (let y = 5; y < MH; y += 9) R('#768b90', 0, y, MW, 1);
  LAND.forEach(l => { const q = m(l); P('#4e4a48', q.map(([x, y]) => [x + 1, y + 1])); P('#4e4a48', q.map(([x, y]) => [x - 1, y - 1])); }); LAND.forEach(l => P('#cdb98e', m(l)));
  // the powers, only where there is land: found by the land's color
  const d = c.getImageData(0, 0, MW, MH), was = d.data.slice(); const land = i => was[i] === 0xcd && was[i + 1] === 0xb9;
  [[RUS, '#7f8f68'], [FRA, '#6d83ac'], [AUS, '#c8a45c'], [ITA, '#9c8a6a'], [GER, '#b4584a']].forEach(([a, col]) => { P(LINE, m(a).map(([x, y]) => [x + 0.8, y + 0.8])); P(col, m(a)); });
  const n = c.getImageData(0, 0, MW, MH); for (let i = 0; i < was.length; i += 4) if (!land(i)) for (let k = 0; k < 4; k++) n.data[i + k] = was[i + k]; c.putImageData(n, 0, 0);
  R('#e6d8b4', 0, 0, MW, 3); R('#e6d8b4', 0, MH - 3, MW, 3); R('#e6d8b4', 0, 0, 3, MH); R('#e6d8b4', MW - 3, 0, 3, MH);
}
const TOY = (p, x, y, c) => solid(p, x, y, 7, 13, ({ R }, cut) => { R(c, 2, 4, 4, 6); R('#caa088', 2, 1, 3, 3); R('#2a2632', 2, 0, 3, 1); R('#2a2632', 2, 9, 1, 3); R('#2a2632', 4, 9, 1, 3); R('#5a4a40', 0, 12, 7, 1); cut(); R(sh(c, -1.2), 2, 4, 1, 5); });

// ---------- the room: a tiled stove, a gas lamp, heavy curtains; behind them Berlin under snow ----------
const X0 = 318, X1 = 446, Y0 = 48, Y1 = 158;      // the window
const ROOM = {
  key: 'b17study', desk: 178, at: 142, walk: 262, hat: [30, 214],
  back(p) {
    const { R, P } = p, r = rng(17);
    bands(p, ['#1d262c', '#222e34', '#28363c', '#2e3e43', '#33454a'], 0, 480, 34, 146);
    for (let x = 6; x < 480; x += 14) for (let y = 40 + (x % 28 ? 0 : 7); y < 142; y += 14) { R('#263339', x, y, 3, 1); R('#263339', x + 1, y - 1, 1, 3); }          // wallpaper
    R(LINE, 0, 142, 480, 1); R('#7a5a44', 0, 143, 480, 1); R('#4a342e', 0, 144, 480, 4); R('#33242a', 0, 148, 480, 32); for (let x = 4; x < 480; x += 32) { R('#1e141c', x, 152, 26, 26); R('#3e2c2e', x + 1, 153, 25, 25); R('#33242a', x + 3, 155, 21, 23); }
  },

  // over the lamp light: the stove, and a picture frame between lamp and window
  chair(p) {
    // the stove: pale green tiles, a brass door
    solid(p, 6, 44, 60, 136, ({ R, P }, cut) => {
      R('#8a9a88', 4, 8, 52, 128); R('#8a9a88', 0, 0, 60, 9); R('#8a9a88', 1, 84, 58, 6); cut();
      R('#6a7a70', 0, 0, 20, 136); R('#a6b4a0', 48, 0, 12, 136); R('#566460', 0, 8, 60, 2); R('#566460', 0, 90, 60, 2); R('#b8c4ae', 0, 0, 60, 1); R('#b8c4ae', 1, 84, 58, 1);
      for (let y = 23; y < 84; y += 15) R('#566460', 4, y, 52, 1); for (let y = 10, k = 0; y < 84; y += 15, k++) for (const x of k % 2 ? [17, 43] : [30]) R('#566460', x, y - 1, 1, 14);
      R(LINE, 17, 98, 28, 24); R('#8a6438', 18, 99, 26, 22); R('#c89a54', 18, 99, 26, 1); R('#2a1a1c', 21, 102, 20, 16); for (let y = 104; y < 117; y += 3) { R('#d8703c', 23, y, 16, 1); R('#f4b05c', 27, y, 9, 1); }
    });
    solid(p, 226, 62, 66, 60, ({ R, P }) => { R('#8a6438', 0, 0, 66, 60); R('#b88a4c', 0, 0, 66, 1); R('#b88a4c', 65, 0, 1, 60); R(LINE, 5, 5, 56, 50); bands({ R }, ['#59686c', '#6c7874', '#87897a'], 6, 54, 6, 34); P('#3e4a48', [[6, 34], [18, 27], [30, 32], [46, 24], [60, 31], [60, 54], [6, 54]]); P('#4c5a48', [[6, 42], [34, 37], [60, 43], [60, 54], [6, 54]]); P('#8a8c78', [[28, 54], [34, 38], [36, 38], [40, 54]]); R('#2c3634', 14, 30, 3, 14); R('#2c3634', 12, 32, 7, 8); });
  },
  shut(p) {
    const { R, P } = p; R(LINE, X0 - 8, Y0 - 6, X1 - X0 + 16, Y1 - Y0 + 14); R('#5e4238', X0 - 7, Y0 - 5, X1 - X0 + 14, Y1 - Y0 + 12);
    drape(p, X0 - 12, 80, 1); drape(p, X0 + 60, 82, -1); rod(p);
  },
  open(p) {
    const { R, P } = p, r = rng(5); R(LINE, X0 - 8, Y0 - 6, X1 - X0 + 16, Y1 - Y0 + 14); R('#5e4238', X0 - 7, Y0 - 5, X1 - X0 + 14, Y1 - Y0 + 12);
    inside(p, X0, Y0, X1 - X0, Y1 - Y0, () => {
      bands(p, ['#5d7492', '#7188a2', '#8a9cb0', '#a9b2bc', '#c8c2be', '#e2ccb8'], X0, 130, Y0, 122);
      for (const [x, h] of [[330, 40], [352, 46], [418, 44]]) { for (let i = 0; i < 9; i++) p.E('#7c8794', x + 4 + i * 4, 122 - h - i * 3, 3 + i * 0.6, 2 + i * 0.3); R('#5a5a6c', x, 122 - h, 5, h); R('#84828e', x + 4, 122 - h, 1, h); }           // factory chimneys
      // a church tower far off, then two rows of snowy roofs
      R('#6a6a7e', 384, 80, 12, 44); P('#5a5a70', [[382, 80], [390, 58], [398, 80]]); R('#94929e', 395, 80, 1, 44); P('#e4e2e4', [[391, 61], [398, 80], [395, 80]]);
      for (const [y, col, lit, n] of [[118, '#5c566a', '#d8dce4', 5], [138, '#40384e', '#eef0f2', 4]]) for (let i = 0, x = X0 - 6; i < 7; i++) { const w = 24 + r() * 14, h = 8 + r() * 6; P(col, [[x, 200], [x, y], [x + w / 2, y - h], [x + w, y], [x + w, 200]]); P(lit, [[x - 1, y + 1], [x + w / 2, y - h - 1], [x + w + 1, y + 1], [x + w - 1, y + 3], [x + w / 2, y - h + 3], [x + 1, y + 3]]); R(sh(col, -0.8), x, y + 3, 3, 60); for (let a = x + 6; a < x + w - 5; a += 7) { const on = r() < 0.6; R(on ? '#f0c070' : '#2c2638', a, y + 7, 3, 4); } R('#4a3a40', x + w * 0.7, y - h - 1, 4, 7); R('#eef0f2', x + w * 0.7 - 1, y - h - 2, 6, 1); x += w; }
      for (let i = 0; i < 46; i++) R('#f4f4f4', X0 + r() * 128, Y0 + r() * 108, r() < 0.3 ? 2 : 1, r() < 0.3 ? 2 : 1);
      R('#eef0f2', X0, Y1 - 3, 130, 3);
    });
    R(LINE, 380, Y0, 5, Y1 - Y0); R('#7a5646', 381, Y0, 3, Y1 - Y0); for (const x of [X0, 385]) { R(LINE, x, 82, 62, 3); R('#7a5646', x, 83, 62, 1); }
    drape(p, X0 - 14, 26, 1); drape(p, X1 - 10, 26, -1); rod(p);
  },
  desk_(p) {
    const { R } = p, y = 178, r = rng(4), C = ['#5a3a34', '#643f36', '#6e473a', '#784f40']; R(LINE, 0, y - 1, 480, 1); bands(p, C, 0, 480, y, y + 62); flecks(p, r, ['#52332f', '#835844'], 90, 0, y + 3, 480, 56, 10, 44); R('#b07c56', 0, y, 480, 1);
    R('#b07c56', 0, y + 62, 480, 1); R('#3a2429', 0, y + 63, 480, 30); R(LINE, 0, y + 64, 480, 1);
    p.P('#4a2e2c', [[60, 188], [200, 188], [214, 238], [50, 238]]); laid(p, MW, MH, [[60, 185], [196, 185], [208, 235], [50, 235]], europe);
    TOY(p, 92, 201, '#6d83ac'); TOY(p, 101, 206, '#6d83ac'); TOY(p, 116, 197, '#b4584a'); TOY(p, 160, 194, '#7f8f68'); TOY(p, 169, 199, '#7f8f68');
  },
};
// the gas lamp on the wall: a pool of light in hard steps
ROOM.light = p => inside(p, 0, 34, 316, 108, () => { const x = 197, y = 60; for (const [q, col] of [[104, '#35494a'], [78, '#43564e'], [52, '#5c6650'], [28, '#8a8058']]) p.E(col, x, y + 4, q, q * 0.82); lamp(p, x, y); });
ROOM.sun = p => inside(p, 0, 34, 316, 108, () => { p.E('#35494a', 197, 64, 60, 49); p.E('#43564e', 197, 64, 40, 33); lamp(p, 197, 60); });
function lamp(p, x, y) { p.R('#8a6438', x - 1, y + 8, 3, 14); solid(p, x - 8, y - 12, 17, 22, ({ P }, cut) => { P('#f6dc98', [[4, 0], [13, 0], [17, 15], [12, 21], [5, 21], [0, 15]]); cut(); P('#d8a85c', [[0, 0], [5, 0], [4, 22], [0, 22]]); P('#fff6d8', [[8, 4], [12, 5], [12, 15], [8, 16]]); }); }
function rod({ R }) { R(LINE, X0 - 20, Y0 - 11, X1 - X0 + 40, 5); R('#b88a4c', X0 - 19, Y0 - 10, X1 - X0 + 38, 2); R('#7a5636', X0 - 19, Y0 - 8, X1 - X0 + 38, 1); }
function drape(p, x, w, side) { solid(p, x, Y0 - 7, w, 130, ({ R, P }, cut) => { R('#6e2f3a', 0, 0, w, 126); for (let a = 0; a < w; a += 10) R('#6e2f3a', a, 126, 7, 3); cut(); for (let a = 0, k = 0; a < w; a += 7 + (k % 3) * 3, k++) { R('#4c2230', a, 0, 3, 130); R('#893f46', a + 4, 0, 2, 130); } R('#c0924c', 0, 119, w, 2); if (side < 0) R('#3e1c2a', 0, 0, 1, 130); }); }

export const SCENE = {
  kind: 'talk', who: OFFICER, friend: BISMARCK, room: ROOM, keepOrder: true,
  title: 'Bismarck\'s Alliances',
  goal: 'Berlin, the 1880s: explain why Germany needs friends',
  intro: 'I\'m Bismarck. My wars made Germany one country. Now I want it safe. Tell him why.',
  items: [
    { // 17.4.3: war against France, German unity 1871, Alsace-Lorraine ceded (map 17.4); 17.7: France, Germany's deepest enemy
      say: 'We won our wars. Who would want to fight us now?',
      tip: 'In 1871 we beat France and took some of its land. It has not forgiven us.',
      replies: [
        { t: 'France. We took its land.', ok: true, back: 'France... Yes. They would want that land back.' },
        { t: 'Nobody. France has forgiven us.', back: 'Then we agree. I can go home.' },
        { t: 'Our soldiers marched very well.', back: 'They did. But I asked who would fight us.' },
      ],
      why: 'France was Germany\'s deepest enemy.',
    },
    { // 17.7.1: potential enemies to the east (Russia) and west (France)
      say: 'We beat France alone. We can do it again without friends.',
      tip: 'Look at the map. France is on our west side. Russia is on our east side.',
      replies: [
        { t: 'What if Russia attacks us too?', ok: true, back: 'From both sides at once? That would be terrible.' },
        { t: 'Yes. No other country is near us.', back: 'Then we need no friends. That was my point.' },
        { t: 'France has very good roads.', back: 'Roads? That does not tell me why we need friends.' },
      ],
      why: 'Germany lies in the middle, so it feared a war on two sides.',
    },
    { // 17.7: Bismarck's system isolated France; there was an alliance with Russia until after 1890
      say: 'Then France and Russia will team up. We cannot stop that.',
      tip: 'We can. If Russia signs a treaty with us first, France is left alone.',
      replies: [
        { t: 'Let us sign with Russia first.', ok: true, back: 'So Russia is our friend, and France has nobody.' },
        { t: 'Right. We should let them team up.', back: 'Let them? Then we are caught in the middle!' },
        { t: 'We could learn to speak French.', back: 'How would that stop them from teaming up?' },
      ],
      why: 'Bismarck\'s treaties kept France alone, with no strong friend.',
    },
    { // 17.7: divert European attention elsewhere; the French concentrated on imperialist expansion in Africa and Asia
      say: 'France is still angry. It will always be watching us.',
      tip: 'France is busy taking colonies in Africa and Asia. That suits me well.',
      replies: [
        { t: 'Good. Let it look far away from us.', ok: true, back: 'While it looks at Africa, it is not looking at us. Clever.' },
        { t: 'Then we must keep France at home.', back: 'At home, right beside us? That sounds worse.' },
        { t: 'France has no interest in Africa.', back: 'It is taking land there right now. Read the news.' },
      ],
      why: 'He wanted Europe\'s rivals to look somewhere else.',
    },
  ],
  end: 'The 1880s: France stands alone in Europe',
  learn: [
    'After 1890 Germany dropped Russia, and Russia joined France.',
    'Germany, Austria-Hungary and Italy formed the Triple Alliance',
    'Britain, Russia and France formed the Triple Entente',
  ],
};
