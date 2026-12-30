// Chapter 22, area "bombay": a rooftop above the mill streets of Bombay, 1920, at dusk. A young mill worker is sure only force will work.
// The Congress lawyer whispers, and you explain Gandhi's way to her.
// Facts: Stearns chapter 22, 22.4.3 (page 647: secret groups with bombs, mostly in Bengal, crushed by the outbreak of World War I) and 22.4.4 (pages 648 and 649:
// wages fell while prices rose; satyagraha, peaceful boycotts, strikes, noncooperation and mass demonstrations; it limited the chances for violent reprisals; first
// worked out in South Africa; ordinary people walked for miles to see him; protest surged in the 1920s and 1930s). The worker, the roof and the talk are invented.
import { rng, sh } from '../../../fight/paint.js';
import { solid, bands, flecks, reveal } from './ch17to22-bits.js';
const LINE = '#150c18';

// ---------- people ----------
const SARI = '#3f7476', EDGE = '#d09a4a';
const WORKER = { key: 'b22worker', skin: '#8e5a3e', hair: '#231a24', soft: true, build: 0.86, coat: '#a04a44', style: 'bun', ear: '#d8b058',
  clothes(q, { m, skin, sh, d1 }) { q.P(sh(skin, -0.8), m([[-10, 0], [10, 0], [9, 10], [0, 15], [-9, 10]])); q.P(sh(skin, -1.6), m([[-10, 0], [0, 0], [-2, 12], [-9, 10]])); },
  over(p, part, { X, w, h, sh, pose }) { // the sari: across the chest and over her shoulder
    if (pose === 'fold') part(p, w, h, ({ P }, cut) => { P(SARI, [[X + 14, 7], [X + 32, 13], [X + 24, 46], [X - 6, 50], [X - 26, 52], [X - 26, 36]]); cut(); P(sh(SARI, -1), [[X - 40, 30], [X - 10, 30], [X - 6, 60], [X - 40, 60]]); P(sh(SARI, 0.7), [[X + 25, 10], [X + 32, 13], [X + 25, 44], [X + 20, 44]]); P(EDGE, [[X + 13, 7], [X + 17, 8], [X - 22, 40], [X - 27, 40]]); P(sh(SARI, -0.9), [[X + 20, 16], [X + 21, 16], [X - 4, 50], [X - 7, 50]]); });
    else part(p, w, h, ({ P }, cut) => { P(SARI, [[X + 14, 7], [X + 32, 13], [X + 30, 40], [X + 30, 100], [X - 28, 100], [X - 27, 38]]); cut(); P(sh(SARI, -1), [[X - 40, 30], [X - 12, 30], [X - 8, 100], [X - 40, 100]]); P(sh(SARI, 0.7), [[X + 25, 10], [X + 32, 13], [X + 31, 100], [X + 25, 100]]); P(EDGE, [[X + 13, 7], [X + 17, 8], [X - 22, 42], [X - 29, 42]]); for (const k of [0, 14, 28]) P(sh(SARI, -0.9), [[X + 20 + k * 0.2, 18 + k], [X + 21 + k * 0.2, 18 + k], [X - 14 + k * 0.4, 62 + k], [X - 18 + k * 0.4, 62 + k]]); }); } };
const LAWYER = { key: 'b22lawyer', skin: '#a87450', hair: '#4a4048', browC: '#3a3038', coat: '#3a3a50', shirt: '#e6dcc6', trim: '#e6dcc6', beard: 'moustache', old: true, glasses: true, style: 'short', clothes: 'suit',
  hat(p, part, { X, w, h, lean, sh }) { const x = X + Math.round(lean / 2), c = '#e6dcc6'; part(p, w, h, ({ P }, cut) => { P(c, [[x - 17, 29], [x - 15, 18], [x - 2, 11], [x + 6, 11], [x + 16, 18], [x + 17, 29], [x, 26]]); cut(); P(sh(c, -1), [[x - 20, 10], [x - 5, 10], [x - 8, 30], [x - 20, 30]]); P(sh(c, -1), [[x - 16, 24], [x, 21], [x + 17, 24], [x + 17, 25], [x, 22], [x - 16, 25]]); }); } };

// ---------- the city from the roof ----------
const SK = ['#5a3a34', '#74493a', '#452c2c'], CLOTH = ['#e4d8c0', '#cdbfa8', '#b9a48c', '#9c8478', '#c79a62', '#a85a4c', '#5f7a80'];
function town(p, full) {
  const { R, P, E } = p, r = rng(19);
  bands(p, full ? ['#1c2444', '#28305a', '#3c3c68', '#5a4a72', '#86586e', '#b46c62'] : ['#3a4a6c', '#50587c', '#706688', '#98768a', '#c48c80', '#e2a878'], 0, 480, 34, 128);
  if (full) for (let i = 0; i < 40; i++) R(r() < 0.3 ? '#e4dce8' : '#7c7ca0', r() * 480, 36 + r() * 44);
  const far = full ? '#4a4064' : '#8c6c80', mid = full ? '#322c4c' : '#604c66', near = full ? '#211c34' : '#42344e', lit = full ? '#6a5270' : '#d89878', smoke = full ? '#4a4466' : '#866f86';
  R(full ? '#54486c' : '#a88488', 0, 118, 480, 10); R(full ? '#8a5a68' : '#e0ac84', 0, 118, 480, 1);            // the sea
  // cotton mills with their chimneys
  for (const [x, h] of [[22, 62], [58, 48], [196, 56], [236, 66], [446, 52]]) { for (let i = 0; i < 12; i++) E(smoke, x + 3 - i * 3.4, 124 - h - 3 - i * 1.6, 3 + i * 0.8, 2 + i * 0.35); R(mid, x, 124 - h, 6, h + 20); R(lit, x + 5, 124 - h, 1, h); R(near, x - 1, 124 - h, 8, 3); }
  for (const [x, w, h] of [[0, 84, 22], [180, 92, 24], [430, 50, 20]]) { R(mid, x, 128 - h, w, 60); for (let a = x; a < x + w; a += 14) { P(mid, [[a, 128 - h], [a + 10, 120 - h], [a + 14, 128 - h]]); P(lit, [[a + 9, 121 - h], [a + 11, 121 - h], [a + 14, 128 - h], [a + 13, 128 - h]]); } for (let a = x + 5; a < x + w - 5; a += 9) for (const y of [134 - h, 144 - h]) R(full || r() < 0.35 ? '#eab25c' : near, a, y, 4, 5); }
  // the street below, between two rows of tenements
  P(full ? '#4c3c4c' : '#7c6268', [[368, 124], [392, 124], [452, 184], [300, 184]]); for (let y = 128, k = 1; y < 184; y += k, k += 0.7) R(full ? '#433548' : '#6e5762', 380 - (y - 120) * 1.3, y, (y - 120) * 2.5, 1);
  const block = (pts, c) => P(c, pts), wins = (x0, x1, top0, top1, bot0, bot1) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const u = (i + 0.25) / 6, v = (i + 0.72) / 6, a = x0 + (x1 - x0) * u * u, b = x0 + (x1 - x0) * v * v, T = top0 + (top1 - top0) * u * u, B = bot0 + (bot1 - bot0) * u * u, y = T + (B - T) * (0.12 + j * 0.22), h = (B - T) * 0.13, on = full ? r() < 0.75 : r() < 0.2; R(LINE, Math.min(a, b) - 1, y - 1, Math.abs(b - a) + 2, h + 2); R(on ? '#eeb45e' : near, Math.min(a, b), y, Math.abs(b - a), h); if (on) R('#fbdc94', Math.min(a, b), y, Math.abs(b - a), 1); } };
  block([[368, 126], [368, 100], [274, 58], [274, 190], [298, 190]], full ? '#3a2f4a' : '#7a5a68'); block([[368, 101], [368, 99], [274, 56], [274, 59]], lit); wins(368, 278, 101, 62, 127, 186);
  block([[392, 126], [392, 102], [480, 66], [480, 200], [456, 190]], full ? '#2c263e' : '#5a465c'); block([[392, 103], [392, 101], [480, 64], [480, 67]], lit); wins(392, 478, 103, 70, 127, 192);
  if (full) { // the march: rows of people, near ones bigger, with plain flags and lamps, no weapons
    for (let row = 0; row < 9; row++) { const y = 128 + row * row * 0.62 + row * 1.6, s = 2 + row * 0.62, half = 9 + (y - 124) * 1.12; for (let x = 380 - half + r() * 3; x < 380 + half - s; x += s * 1.7 + r() * s) { const c = CLOTH[Math.floor(r() * 7)], yy = y + r() * 2; R('#1c1426', x - s * 0.8 - 1, yy + s * 0.7, s * 1.6 + 2, s * 3); R(sh(c, -1.3), x - s * 0.8, yy + s, s * 1.6, s * 3); R(sh(c, -0.4), x, yy + s, s * 0.8, s * 3); R('#1c1426', x - s * 0.5, yy - s * 0.4, s + 1, s * 0.6 + 1); R(SK[Math.floor(r() * 3)], x - s * 0.4, yy, s * 0.9, s); if (r() < 0.16) { R('#f4b45c', x + s * 0.6, yy + s * 1.2, Math.max(1, s * 0.5), Math.max(1, s * 0.6)); R('#ffe6a8', x + s * 0.6, yy + s * 1.2, 1, 1); } } }
    for (const [x, y, h] of [[352, 158, 24], [402, 152, 20], [376, 144, 15], [424, 170, 30]]) { R('#1c1426', x, y - h, 1, h); R('#e6dcc6', x + 1, y - h, h * 0.62, h * 0.36); R('#b8a890', x + 1, y - h + h * 0.3, h * 0.62, 1); }
  } else for (const [x, y, s] of [[372, 140, 3], [396, 158, 4], [350, 170, 5]]) { R('#1c1426', x - s, y + s - 1, s * 2 + 1, s * 3.4); R('#a89484', x - s + 1, y + s, s * 2 - 1, s * 3); R('#4a322e', x - s * 0.5, y, s, s); }
}
function cloth(p, x, y, w, h, c) { solid(p, x, y, w, h + 3, ({ R, P }, cut) => { P(c, [[0, 0], [w, 0], [w, h - 2], [w * 0.7, h + 1], [w * 0.4, h - 1], [0, h + 2]]); cut(); for (let a = 4; a < w; a += 9) { P(sh(c, -0.8), [[a, 0], [a + 3, 0], [a + 1, h + 3], [a - 1, h + 3]]); } R(sh(c, 0.4), w - 4, 0, 4, h + 3); R('#4a3840', 3, -1, 2, 5); R('#4a3840', w - 6, -1, 2, 5); }); }
const ROOM = {
  key: 'b22roof', desk: 180, at: 128,
  back(p) { town(p, false); },
  light(p) { for (const [x, y, w] of [[20, 58, 70], [150, 50, 90], [300, 44, 100], [96, 84, 60], [250, 78, 80]]) { p.R('#d08478', x, y, w, 2); p.R('#f0b080', x + 12, y + 2, w - 26, 1); } p.R('#f4bc84', 0, 118, 270, 1); p.R('#e8a878', 100, 121, 90, 1); },
  open(p) { town(p, true); },
  chair(p) { // washing on a line: plain homespun cloth
    const { R } = p; R(LINE, 5, 66, 5, 114); R('#7a5648', 6, 66, 3, 114); for (let x = 9; x < 272; x++) R('#3a2c38', x, 72 + Math.round(Math.sin(x / 262 * Math.PI) * 9)); R(LINE, 270, 64, 5, 116); R('#7a5648', 271, 64, 3, 116);
    cloth(p, 18, 74, 44, 60, '#dccfb4'); cloth(p, 192, 79, 26, 44, '#c8b69a'); cloth(p, 226, 77, 34, 58, '#dccfb4');
  },
  desk_(p) { // the wall round the roof: a brass water pot, a lunch tin, a bundle of handbills
    const { R, P } = p, r = rng(9); R(LINE, 0, 179, 480, 1); R('#a07a6c', 0, 180, 480, 20); R('#cc9c80', 0, 180, 480, 1); flecks(p, r, ['#8e6a60', '#b08a78'], 70, 0, 182, 480, 17, 4, 20); R(LINE, 0, 200, 480, 1); R('#6a4a50', 0, 201, 480, 69); R('#7e5a5a', 0, 201, 480, 3);
    flecks(p, r, ['#5c4048', '#765458'], 120, 0, 206, 480, 62, 5, 24); for (const [x, y, w, h] of [[24, 214, 46, 20], [150, 226, 52, 18]]) { R('#5a3a40', x, y, w, h); for (let a = 0; a < h; a += 6) { R('#8a5a50', x + 1, y + a, w - 2, 5); for (let b = (a / 6 % 2) * 7; b < w; b += 14) R('#5a3a40', x + b, y + a, 1, 5); } }
    solid(p, 26, 164, 32, 32, ({ E, R }, cut) => { E('#b07c40', 16, 19, 15, 11); R('#b07c40', 11, 3, 10, 8); R('#b07c40', 8, 0, 16, 3); R('#b07c40', 9, 28, 14, 3); cut(); R('#7a5030', 0, 0, 10, 32); E('#e0b468', 23, 16, 3, 5); R('#e0b468', 19, 0, 4, 2); R('#7a5030', 0, 20, 32, 1); });
    solid(p, 84, 183, 50, 19, ({ P, R }) => { P('#b8a684', [[2, 4], [48, 4], [50, 18], [0, 18]]); P('#e6dab8', [[5, 0], [47, 0], [49, 14], [1, 14]]); R('#4a3c40', 12, 3, 26, 2); for (let i = 0; i < 3; i++) R('#8a7a68', 9 - i, 7 + i * 2, 33, 1); P('#a84a40', [[23, 0], [26, 0], [26, 18], [23, 18]]); });
    solid(p, 156, 176, 24, 24, ({ R }, cut) => { R('#8a929a', 1, 6, 22, 18); R('#8a929a', 6, 0, 12, 2); R('#8a929a', 5, 1, 2, 6); R('#8a929a', 17, 1, 2, 6); cut(); R('#5e6672', 0, 6, 7, 18); R('#bcc4c8', 18, 6, 3, 18); R('#4e5562', 0, 14, 24, 1); R('#4e5562', 0, 6, 24, 1); });
  },
};
function ending(Q, T, kind) { kind.walking = false; kind.put(Q, 'away'); Q.later(1, () => reveal(Q, T, 0xffd090)); Q.later(2.6, () => kind.put(Q, 'glad')); }     // she hears the street, looks down, and smiles

export const SCENE = {
  kind: 'talk', who: WORKER, friend: LAWYER, room: ROOM, keepOrder: true, steps: ['scowl', 'doubt', 'smirk', 'listen', 'give'], ending,
  title: 'The Peaceful Way',
  goal: 'Bombay, India, 1920: can peaceful protest beat an empire?',
  intro: 'I\'m a lawyer. I follow Gandhi, who wants to end British rule without violence.',
  items: [
    { // 22.4.4: satyagraha: peaceful boycotts, strikes, noncooperation, mass demonstrations; laborers' wages fell as prices rose
      say: 'Peaceful protest? That means sitting at home and waiting.',
      tip: 'Not at all. We go on strike, we march, and we refuse to buy British goods.',
      replies: [
        { t: 'We strike, march and stop buying.', ok: true, back: 'A strike I understand. That costs them money.' },
        { t: 'Yes. We stay home and hope.', back: 'Hope does not feed my family.' },
        { t: 'It is a warm evening, isn\'t it?', back: 'Do not change the subject on me.' },
      ],
      why: 'Workers were angry: prices rose in the war, but their pay fell.',
    },
    { // 22.4.3 and page 648: underground groups learned to use firearms and make bombs; crushed by the outbreak of World War I
      say: 'Bombs would scare the British more than any march.',
      tip: 'Secret groups tried bombs before the war. The British crushed every one of them.',
      replies: [
        { t: 'Bombs were tried, and it failed.', ok: true, back: 'Every one of them? Then that road is closed.' },
        { t: 'Bombs worked well the last time.', back: 'Did they? The British are still here.' },
        { t: 'Marches are long and tiring.', back: 'So? That does not tell me what is wrong with bombs.' },
      ],
      why: 'The bombers were few, and most people did not support them.',
    },
    { // 22.4.4: limiting opportunities for violent reprisals that would let the British use their superior military strength
      say: 'But they have a huge army. How can calm people beat soldiers?',
      tip: 'If we attack, they have a reason to shoot. If we stay calm, their guns help them less.',
      replies: [
        { t: 'We give the army no reason to fight.', ok: true, back: 'So we do not play the game that they always win.' },
        { t: 'We attack the soldiers first, and hard.', back: 'That is what I said! Is your friend not listening?' },
        { t: 'We ask the army to teach us.', back: 'Why would the British army ever do that?' },
      ],
      why: 'Gandhi first used this kind of protest in South Africa.',
    },
    { // page 649: ordinary Indians would walk for miles when Gandhi was on tour; peasants and laborers alike
      say: 'Only lawyers care about Gandhi. Who else would march?',
      tip: 'When he visits, farmers and workers walk for miles just to see him.',
      replies: [
        { t: 'Farmers and workers. They walk miles.', ok: true, back: 'Workers like me? Then count me in.' },
        { t: 'Nobody. It is only for lawyers.', back: 'Then you will have a very short march.' },
        { t: 'Lawyers know all of the laws.', back: 'Good for them. But who will march?' },
      ],
      why: 'Many honored him as a holy man, not only as a leader.',
    },
  ],
  end: 'The 1920s: peaceful protest spreads across India',
  learn: [
    'Gandhi called his way satyagraha, which means "truth force".',
    'Gandhi\'s protests used strikes, marches and boycotts instead of weapons',
    'Peaceful protest gave Britain less chance to use its stronger army',
  ],
};
