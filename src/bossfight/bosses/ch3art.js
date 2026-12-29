// The Black Death: a hooded rider on a pale horse, coming down a town street at
// night with a funeral bell in his hand and rats running at the horse's feet.
// Modelled and lit in Blender, then made into pixels: tools/blender/plague.py, ch3_px.py.

import { part, chunky, shared, strip, stripFrames, ball, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch3boxes.js';

const DIR = 'boss/ch3/', N = B.frames, NIGHT = '#0b1218';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb_' + id, B[id], at, strip(scene, 'bb3_' + id, B[id]), NIGHT, '#e0ffc0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'rider', 'horse', 'bell', 'rats', 'mist', 'heart'].map(n => ['bb3_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb_plague_body', 'bb3_rider', B.rider, count(B, 'rider'));
    stripFrames(scene, 'bb_plague_mist', 'bb3_mist', B.mist, count(B, 'mist'));
    piece(scene, 'rats', [250, 153], [160, 142, 230, 24], 26);
    piece(scene, 'horse', [314, 92], [286, 72, 84, 44], 22);
    piece(scene, 'bell', [281, 58], [264, 44, 34, 28], 13);
    canvasTex(scene, 'bb_ghost', 34, 34, p => {
      ball(p, 17, 17, 15, 15, ['#f2ffd0', '#c6f06a', '#7cb04c', '#3f7440', '#1c4030']);
      p.P('#0e1a18', [[7, 12], [15, 16], [8, 19]]); p.P('#0e1a18', [[27, 12], [19, 16], [26, 19]]); p.P('#0e1a18', [[10, 24], [24, 24], [17, 29]]);
      outline(p.c, 34, 34, NIGHT);
    });
    chunky(scene, ['bb_ghost']);
  },
  back: 'bb3_back', body: 'bb_plague_body', box: B.rider, shot: 'bb_ghost2', loop: N, fps: [7, 7, 5], heart: 'bb3_heart', front: ['bb_plague_mist', B.mist, 11.5],
  core: [340, 72],
  parts: { rat: ['bb_rats', B.rats, [212, 150], 'run', 12, [200, 132]], horse: ['bb_horse', B.horse, [306, 92], 'shatter', 10, [262, 78]], town: ['bb_bell', B.bell, [281, 58], 'fall', 11, [252, 50]] },
  // everything of one creature moves as one; then how each part attacks
  together: [['body', 'horse', 'town']],
  moves: { rat: { kind: 'charge', by: 96, turn: 1, from: [[190, 160], [250, 160]], tint: 0x6c8478 }, horse: { kind: 'charge', whole: 1, by: 56, from: [[300, 152], [350, 152]], tint: 0x6c8478 }, town: { kind: 'ring', from: [[280, 62]], tint: 0xd8ffa0 } },
  sun: { id: 'town', from: [0.7, -0.75], shade: [0.40, 0.52, 0.54], warm: [0.55, 0.85, 0.62], rim: [0.78, 1, 0.74], edge: [0.03, 0.06, 0.08], shadow: [-0.7, 0.14] },
  glow: 0xb8f060, light: 0xc8ecb0, motes: 0xa8d090, shard: 0x9aa088
};
