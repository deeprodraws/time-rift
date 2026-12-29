// The Endless Stalemate: a war tank stuck in the mud, with a trench, the allied soldiers and
// the peacemakers at their table behind.
// Modelled and lit in Blender, then made into big pixels: tools/blender/stalemate.py, ch22_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch22boxes.js';

const DIR = 'boss/ch22/', N = B.frames, EDGE = '#1c1820';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb22p_' + id, B[id], at, strip(scene, 'bb22_' + id, B[id]), EDGE, '#fff0d0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'tank', 'peace', 'trench', 'allies', 'heart'].map(n => ['bb22_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb22_body', 'bb22_tank', B.tank, count(B, 'tank'));
    piece(scene, 'peace', [70, 98], [16, 40, 142, 102], 22);
    piece(scene, 'trench', [190, 134], [118, 82, 150, 72], 26);
    piece(scene, 'allies', [424, 112], [368, 62, 108, 96], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb22_back', body: 'bb22_body', box: B.tank, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb22_heart',
  core: [343, 93],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { peace: ['bb22p_peace', B.peace, [70, 98], 'fall', 4.5, [74, 34]], trench: ['bb22p_trench', B.trench, [190, 134], 'fall', 12, [176, 78]], allies: ['bb22p_allies', B.allies, [424, 112], 'run', 12.5, [428, 58]] },
  together: [],
  // how each part attacks
  moves: {
    peace: { kind: 'cloud', from: [[70, 90]], tint: 0xf4e4c4 },
    trench: { from: [[142, 112], [107, 99], [142, 112]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 90, ms: 200 },
    allies: { from: [[345, 90], [371, 90], [398, 92]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[175, 55]], smoke: 1, big: 1.7, sound: 'explode', ms: 340 }
  },
  sun: { id: 'mud', from: [-0.8, -0.5], shade: [0.72, 0.66, 0.76], warm: [1.16, 1.0, 0.84], rim: [1, 0.88, 0.70], edge: [0.10, 0.08, 0.12], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xe8ccb0, shard: 0x8c8c68
};
