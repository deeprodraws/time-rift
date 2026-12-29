// The Iron Overseer: a giant steam engine with a steam hammer in a mill yard, with a barricade,
// a power loom and a locomotive.
// Modelled and lit in Blender, then made into big pixels: tools/blender/overseer.py, ch17_px.py.

import { part, chunky, shared, strip, stripFrames, count, outline } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch17boxes.js';

const DIR = 'boss/ch17/', N = B.frames, EDGE = '#181428';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb17p_' + id, B[id], at, strip(scene, 'bb17_' + id, B[id]), EDGE, '#ffe4c0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'engine', 'barricade', 'loom', 'train', 'heart'].map(n => ['bb17_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb17_body', 'bb17_engine', B.engine, count(B, 'engine'));
    piece(scene, 'barricade', [192, 128], [138, 96, 108, 60], 24);
    piece(scene, 'loom', [284, 126], [232, 92, 92, 66], 22);
    piece(scene, 'train', [118, 104], [70, 66, 112, 70], 24);
    canvasTex(scene, 'bb_shuttle', 34, 12, p => { p.P('#a8683c', [[1, 6], [9, 1], [25, 1], [33, 6], [25, 11], [9, 11]]); p.P('#e8b870', [[3, 5], [10, 2], [24, 2], [30, 5]]); p.R('#f4e8d0', 11, 4, 12, 4); p.R('#c84848', 15, 4, 4, 4); outline(p.c, 34, 12, EDGE); });
    chunky(scene, ['bb_bullet', 'bb_fireball', 'bb_shuttle']);
  },
  back: 'bb17_back', body: 'bb17_body', box: B.engine, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb17_heart',
  core: [419, 84],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { barricade: ['bb17p_barricade', B.barricade, [192, 128], 'shatter', 12.5, [180, 66]], loom: ['bb17p_loom', B.loom, [284, 126], 'shatter', 13, [284, 82]], train: ['bb17p_train', B.train, [118, 104], 'fall', 4.5, [118, 34]] },
  together: [],
  // how each part attacks
  moves: {
    barricade: { from: [[150, 126]], smoke: 1, big: 1.4, sound: 'explode', ms: 300 },
    loom: { from: [[262, 108], [262, 108], [262, 108]], shot: 'bb_shuttle2', point: 1, gap: 130, ms: 320 },
    train: { kind: 'charge', by: 44, from: [[90, 136], [125, 136], [160, 136]], tint: 0xd8c8c8 },
    core: { kind: 'wave', from: [[318, 152]], tint: 0xb09c98 }
  },
  sun: { id: 'mill', from: [-0.8, -0.5], shade: [0.86, 0.78, 0.92], warm: [1.34, 1.06, 0.88], rim: [1, 0.74, 0.54], edge: [0.09, 0.07, 0.13], shadow: [1.1, 0.12] },
  glow: 0xff9840, light: 0xffd0a0, motes: 0xffb080, shard: 0x4c5878
};
