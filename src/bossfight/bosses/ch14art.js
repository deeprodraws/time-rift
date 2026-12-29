// The Autocrat: Peter the Great as a giant, with the shears he took to the nobles' beards, and
// Cossacks, boyars and secret police in the snow before the Kremlin.
// Modelled and lit in Blender, then made into big pixels: tools/blender/autocrat.py, ch14_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch14boxes.js';

const DIR = 'boss/ch14/', N = B.frames, EDGE = '#181430';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb14p_' + id, B[id], at, strip(scene, 'bb14_' + id, B[id]), EDGE, '#fff0d8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'tsar', 'cossacks', 'boyars', 'police', 'heart'].map(n => ['bb14_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb14_body', 'bb14_tsar', B.tsar, count(B, 'tsar'));
    piece(scene, 'cossacks', [184, 96], [112, 50, 142, 94], 26);
    piece(scene, 'boyars', [268, 102], [226, 66, 86, 72], 22);
    piece(scene, 'police', [424, 114], [374, 76, 104, 82], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb14_back', body: 'bb14_body', box: B.tsar, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb14_heart',
  core: [372, 56],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { cossacks: ['bb14p_cossacks', B.cossacks, [184, 96], 'run', 12.5, [172, 40]], boyars: ['bb14p_boyars', B.boyars, [268, 102], 'run', 12, [268, 56]], police: ['bb14p_police', B.police, [424, 114], 'run', 13, [430, 66]] },
  together: [],
  // how each part attacks
  moves: {
    cossacks: { kind: 'charge', by: 66, from: [[180, 150], [205, 148], [235, 140]], tint: 0xe4e8f8 },
    boyars: { kind: 'charge', by: 40, from: [[242, 138], [268, 139], [298, 138]], tint: 0xe4e8f8 },
    police: { from: [[341, 91], [382, 91], [414, 91]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { kind: 'wave', from: [[330, 150]], tint: 0xe4e8f8 }
  },
  sun: { id: 'winter', from: [-0.8, -0.5], shade: [0.62, 0.62, 0.86], warm: [1.14, 0.92, 0.84], rim: [1, 0.82, 0.78], edge: [0.08, 0.07, 0.16], shadow: [1.1, 0.12] },
  glow: 0xffd060, light: 0xffe8c0, motes: 0xf0f0ff, shard: 0x54886c
};
