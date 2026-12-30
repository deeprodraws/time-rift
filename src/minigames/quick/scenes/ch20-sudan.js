// Chapter 20, area "sudan": the Nile at Khartoum, early 1880s. An Egyptian officer cannot understand why everybody follows the Mahdi. The judge whispers, you explain.
// Facts: Stearns chapter 20, section 20.2.3 (pages 560 and 561): Egypt ruled from Khartoum; its rule was corrupt and its taxes heavy; its attempt to end the slave trade
// angered traders and nomads; Muhammad Ahmad had the signs of the promised deliverer; the bungled arrest seen as a miracle; guerrilla tactics; control of about today's
// Sudan; Omdurman 1898, spears against machine guns. The officer, the river bank and the talk are invented.
import { rng, sh } from '../../../fight/paint.js';
import { solid, bands, flecks, reveal } from './ch17to22-bits.js';
const LINE = '#150c18';

// ---------- people ----------
function fez(p, part, { X, w, h, lean }) { const x = X + Math.round(lean / 2);
  part(p, w, h, ({ P }, cut) => { P('#8c3438', [[x - 16, 28], [x - 13, 7], [x + 12, 7], [x + 16, 28], [x + 6, 26], [x - 6, 26]]); cut(); P('#642630', [[x - 18, 5], [x - 5, 5], [x - 7, 30], [x - 18, 30]]); P('#ac4a44', [[x + 9, 8], [x + 12, 8], [x + 15, 26], [x + 11, 25]]); P('#ac4a44', [[x - 11, 7], [x + 11, 7], [x + 11, 8], [x - 11, 8]]); });
  p.P('#241a28', [[x - 1, 6], [x + 1, 6], [x - 12, 11], [x - 13, 21], [x - 16, 21], [x - 14, 9]]); }
const OFFICER = { key: 's20officer', skin: '#b9835c', hair: '#2c2228', browC: '#2c2228', coat: '#c4b594', trim: '#b8893e', old: true, style: 'short', beard: 'moustache', clothes: 'uniform', hat: fez };
const JUDGE = { key: 's20judge', skin: '#6e4636', hair: '#8a827c', browC: '#8a827c', beard: 'full', beardC: '#b4aca2', old: true, coat: '#cfc4a8',
  hat(p, part, { X, w, h, lean, sh }) { const x = X + Math.round(lean / 2), c = '#dcd2b8'; part(p, w, h, ({ P }, cut) => { P(c, [[x - 17, 31], [x - 20, 22], [x - 15, 13], [x - 4, 9], [x + 8, 10], [x + 17, 15], [x + 20, 23], [x + 17, 31], [x + 6, 27], [x - 6, 27]]); cut(); P(sh(c, -1), [[x - 22, 8], [x - 7, 8], [x - 10, 32], [x - 22, 32]]); P(sh(c, -1.2), [[x - 18, 25], [x + 16, 14], [x + 17, 15], [x - 16, 27]]); P(sh(c, -1.2), [[x - 14, 14], [x + 18, 25], [x + 17, 26], [x - 15, 16]]); }); } };

// ---------- the river: late sun, then night with fires on the far bank ----------
const HOR = 116, NEAR = 166;
function palm(p, x, y, h, c, lit) { const { R, P } = p; for (let i = 0; i < h; i++) R(i % 3 ? c : lit, x + Math.round(Math.sin(i / h * 1.5) * 4), y - i, 2, 1); const tx = x + 4, ty = y - h; for (const [dx, dy] of [[-13, 3], [-10, -5], [-3, -9], [6, -8], [12, -3], [13, 5], [-8, 8], [7, 8]]) P(dx > 0 ? lit : c, [[tx, ty - 1], [tx + dx * 0.6, ty + dy * 0.6 - 3], [tx + dx, ty + dy], [tx + dx * 0.55, ty + dy * 0.6 + 1], [tx, ty + 2]]); }
function river(p, night) {
  const { R, P, E } = p, r = rng(20);
  bands(p, night ? ['#1a1c38', '#212444', '#2c2c50', '#3e3658', '#5a425c', '#7a4e58'] : ['#8a8c94', '#a89c94', '#c4a98c', '#d8b684', '#e6c280', '#f0d08c'], 0, 480, 34, HOR);
  if (night) for (let i = 0; i < 60; i++) R(r() < 0.3 ? '#dcd8e0' : '#7a789c', r() * 480, 36 + r() * 54, 1, 1); else { E('#f8e2a8', 296, 92, 17, 17); E('#fff4cc', 296, 92, 13, 13); }
  for (const [x, y, w] of night ? [] : [[30, 58, 90], [210, 50, 70], [350, 66, 100], [120, 80, 60]]) { R('#c8a890', x, y, w, 2); R('#dcc09c', x + 10, y + 2, w - 26, 1); }
  // the far bank: low dunes, palms, mud-brick houses
  const d = night ? ['#3a3048', '#2a2438', '#1c1a2c', '#544058'] : ['#b88e64', '#94694e', '#6e4c42', '#dcb078'];
  P(d[0], [[0, HOR - 7], [60, HOR - 13], [150, HOR - 6], [250, HOR - 12], [340, HOR - 5], [420, HOR - 14], [480, HOR - 8], [480, HOR + 6], [0, HOR + 6]]);
  for (const [x, w, h] of [[8, 20, 12], [30, 14, 17], [196, 18, 11], [216, 24, 15], [244, 14, 10], [318, 26, 13], [430, 22, 16], [454, 26, 11]]) { R(d[1], x, HOR + 2 - h, w, h + 2); R(d[3], x + w - 2, HOR + 2 - h, 2, h); R(d[3], x, HOR + 2 - h, w, 1); R(d[2], x + 5, HOR - 4, 3, 7); }
  for (const [x, h] of [[54, 24], [66, 18], [188, 20], [276, 26], [288, 18], [352, 22], [414, 27], [404, 18]]) palm(p, x, HOR + 2, h, d[2], d[1]);
  R(d[1], 0, HOR + 2, 480, 4); R(d[2], 0, HOR + 6, 480, 1);
  // the Nile
  bands(p, night ? ['#5a4258', '#403650', '#302c4a', '#242642'] : ['#d2ae7c', '#b09a7e', '#8a8a80', '#6e7a7c'], 0, 480, HOR + 7, NEAR); flecks(p, r, night ? ['#6a4c5c', '#1c1e38'] : ['#ecd09a', '#64706f'], 110, 0, HOR + 8, 480, NEAR - HOR - 10, 5, 26);
  if (!night) for (let i = 0; i < 24; i++) { const y = HOR + 8 + i * 2; R('#fbe6ac', 296 - 4 - r() * (6 + i * 0.7), y, 8 + r() * (10 + i), 1); }
  else { // the Mahdi's followers: fires, people round them, flags
    for (const x of [34, 86, 210, 262, 312, 346, 384, 424, 462]) { const y = HOR + 1; E('#6a3c44', x, y, 12, 6); E('#a85a44', x, y + 1, 7, 4); R('#f09a4c', x - 2, y - 4, 4, 5); R('#ffe09a', x - 1, y - 2, 2, 3); for (let k = 0; k < 9; k++) R(k % 2 ? '#c87848' : '#f0b068', x - 1 - r() * 5, HOR + 9 + k * 4, 3 + r() * 7, 1); }
    for (let i = 0; i < 86; i++) { const x = r() * 478, y = HOR + 2 + r() * 3; R('#141222', x, y - 6, 3, 7); R('#141222', x + 0.5, y - 8, 2, 2); if (r() < 0.3) R('#c08050', x + 2, y - 5, 1, 4); }
    for (const x of [222, 296, 330, 370, 440]) { R('#141222', x, HOR - 22, 1, 22); P('#8a8494', [[x + 1, HOR - 22], [x + 13, HOR - 20], [x + 11, HOR - 13], [x + 1, HOR - 14]]); R('#c4b8b4', x + 1, HOR - 22, 11, 1); }
  }
  // his own bank
  R(night ? '#2a2036' : '#9a7050', 0, NEAR, 480, 12); R(night ? '#4a3648' : '#c89866', 0, NEAR, 480, 1); flecks(p, r, night ? ['#1e1a2c'] : ['#805a46', '#b0825a'], 60, 0, NEAR + 2, 480, 9, 3, 10);
}
const ROOM = {
  key: 's20nile', desk: 180, at: 128, walk: 214,
  back(p) { river(p, false); },
  // the sun sinks: a wide warm glow over the river
  light({ R, P }) { for (let i = 0; i < 30; i++) { R('#f2a860', 296 - 30 - i * 5 + (i % 3) * 9, HOR + 8 + i * 1.6, 60 + i * 9, 1); } for (const [x, y, w] of [[30, 57, 96], [210, 49, 76], [350, 65, 106], [120, 79, 66], [420, 84, 60], [230, 74, 50]]) { R('#e08c5c', x, y, w, 2); R('#f8bc78', x + 8, y + 2, w - 20, 2); } P('#f2a860', [[232, HOR + 1], [360, HOR + 1], [360, HOR + 2], [232, HOR + 2]]); },
  shut(p) { boat(p, false); }, open(p) { river(p, true); boat(p, true); },
  desk_(p) { // the quay: a wall of mud brick, with his tax book and money box
    const { R } = p, r = rng(6); R(LINE, 0, 179, 480, 1); R('#b48658', 0, 180, 480, 22); R('#d8a870', 0, 180, 480, 1); flecks(p, r, ['#a2754e', '#c49664'], 80, 0, 182, 480, 19, 4, 18); R(LINE, 0, 202, 480, 1); R('#7e5444', 0, 203, 480, 67);
    for (let y = 203, k = 0; y < 270; y += 11, k++) { R('#5a3a38', 0, y + 10, 480, 1); for (let x = k % 2 ? 0 : 15; x < 480; x += 30) { R('#5a3a38', x, y, 1, 10); if (r() < 0.3) R('#8e624c', x + 1, y, 29, 10); } }
    solid(p, 22, 172, 38, 52, ({ E, R }, cut) => { E('#a4664a', 19, 30, 18, 20); R('#a4664a', 10, 3, 18, 10); R('#a4664a', 7, 0, 24, 4); R('#a4664a', 13, 46, 12, 6); cut(); R('#7a463c', 0, 0, 12, 52); E('#c48660', 29, 26, 4, 8); R('#c48660', 26, 0, 5, 3); R('#7a463c', 0, 18, 38, 1); });
    solid(p, 84, 187, 50, 21, ({ P, R }) => { P('#56302e', [[4, 0], [46, 0], [50, 20], [0, 20]]); P('#e6d6ae', [[6, 1], [24, 1], [24, 17], [3, 17]]); P('#d2bf96', [[26, 1], [44, 1], [47, 17], [26, 17]]); for (let i = 0; i < 5; i++) { R('#6a5448', 8 - (i >> 1), 4 + i * 3, 9, 1); R('#8c3438', 19, 4 + i * 3, 3, 1); R('#6a5448', 29, 4 + i * 3, 10, 1); R('#8c3438', 41, 4 + i * 3, 3, 1); } });
    solid(p, 152, 184, 34, 23, ({ R }, cut) => { R('#6a4838', 0, 0, 34, 23); cut(); R('#8c6448', 0, 0, 34, 7); R('#4a3030', 0, 7, 34, 1); R('#4a3030', 0, 8, 8, 15); for (const x of [5, 26]) R('#b08a4c', x, 0, 3, 23); R('#d8b468', 15, 6, 5, 6); R(LINE, 17, 8, 1, 3); });
    for (const [x, y] of [[140, 203], [145, 205], [138, 206]]) solid(p, x, y, 6, 3, ({ R }) => { R('#d8b468', 0, 0, 6, 3); R('#8a6438', 0, 2, 6, 1); });
  },
};
// his river steamer, waiting at the bank
function boat(p, night) {
  const h = night ? '#1e1a2e' : '#e0d2b4', d = night ? '#14121f' : '#a08c78', k = night ? '#3c3248' : '#f4e8c8', dark = night ? '#0e0c18' : '#4a3a40';
  solid(p, 352, 100, 124, 68, ({ R, P }, cut) => {
    P(dark, [[0, 46], [124, 46], [118, 66], [10, 66]]); R(h, 14, 28, 100, 18); R(h, 24, 14, 70, 3); R(h, 34, 17, 34, 11); R(dark, 70, 0, 10, 28); for (let x = 26; x < 92; x += 11) R(dark, x, 17, 1, 11); cut();
    R(k, 0, 46, 124, 2); R(k, 24, 14, 70, 1); R(d, 14, 42, 100, 4); R(d, 34, 17, 10, 11); R('#8c3438', 70, 5, 10, 4); R(night ? '#3c3248' : '#7a6460', 78, 0, 2, 28); for (let x = 20; x < 108; x += 12) R(night && x < 60 ? '#f0b058' : dark, x, 32, 6, 6);
  });
  p.R(night ? '#14121f' : '#5e6666', 356, 166, 118, 2);
}
function ending(Q, T, kind) { kind.walking = false; kind.put(Q, 'weary'); Q.later(1.1, () => { reveal(Q, T, 0x2a1c40, 0.8); kind.put(Q, 'away'); }); }      // night falls, and he looks across at the fires

export const SCENE = {
  kind: 'talk', who: OFFICER, friend: JUDGE, room: ROOM, keepOrder: true, steps: ['scowl', 'doubt', 'away', 'worry', 'weary'], ending,
  title: 'Why They Follow Him',
  goal: 'Khartoum, Sudan, 1880s: explain why people revolt',
  intro: 'Egypt rules Sudan, my country. A holy man leads a revolt. Tell this officer why.',
  items: [
    { // 20.2.3: the Egyptian regime was notoriously corrupt, its taxes a heavy burden on the peasants; also angered: those who lived off the slave trade
      say: 'Egypt brought order to Sudan. Why are the farmers so angry?',
      tip: 'Look at his tax book. The taxes are far too high, and his officials are corrupt.',
      replies: [
        { t: 'You tax them hard, and officials cheat.', ok: true, back: 'The taxes... I have seen what our men keep for themselves.' },
        { t: 'They want to pay you even more.', back: 'More? My men have to drag it out of them.' },
        { t: 'The river is very low this year.', back: 'I asked about the farmers, not the river.' },
      ],
      why: 'Slave traders were angry too: Egypt was trying to end their trade.',
    },
    { // 20.2.3: Muhammad Ahmad had the physical signs local people associated with the promised deliverer, or Mahdi
      say: 'But why follow Muhammad Ahmad? He is a boat builder\'s son.',
      tip: 'Many Muslims here await a promised leader, the Mahdi. They see the signs in him.',
      replies: [
        { t: 'They believe he is the Mahdi.', ok: true, back: 'The promised one. Then it is about faith, not family.' },
        { t: 'Because he builds the best boats.', back: 'Nobody goes to war over a good boat.' },
        { t: 'No one here is waiting for a leader.', back: 'Then who are all those people marching to him?' },
      ],
      why: 'The Mahdi promised to bring Islam back to its first purity.',
    },
    { // 20.2.3: what was seen to be a miraculous escape from a bungled Egyptian effort to capture and imprison him
      say: 'He is one man. We sent soldiers to arrest him!',
      tip: 'They made a mess of it, and he got away. People called it a miracle.',
      replies: [
        { t: 'He got away. Now they trust him more.', ok: true, back: 'We tried to stop him, and we made him stronger.' },
        { t: 'And he is still locked in your jail.', back: 'If only he were. He slipped away from us.' },
        { t: 'Egypt is a long way from here.', back: 'It is. But that does not explain him.' },
      ],
      why: 'After the escape, many accepted him as a leader sent by God.',
    },
    { // 20.2.3: skillful use of guerrilla tactics, several stunning victories over the Egyptians
      say: 'Our army will meet his in one big battle, and win.',
      tip: 'He will not fight that way. His men attack by surprise, then disappear.',
      replies: [
        { t: 'He will strike and vanish, not wait.', ok: true, back: 'How do you beat an army you cannot find?' },
        { t: 'Yes. He will line up and wait for you.', back: 'Then we have nothing to fear. Good evening.' },
        { t: 'You could raise the taxes again.', back: 'That will not win a battle.' },
      ],
      why: 'These surprise attacks won the Mahdi stunning victories.',
    },
  ],
  end: 'Within a few years the Mahdi\'s side held most of Sudan',
  learn: [
    'In 1898 a British army with machine guns ended the Mahdist state.',
    'Egypt\'s heavy taxes and corrupt officials helped start the revolt in Sudan',
    'Muhammad Ahmad was seen as the Mahdi, a promised religious leader',
  ],
};
