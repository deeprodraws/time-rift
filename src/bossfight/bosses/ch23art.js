// The Architect of Order: a faceless concrete giant, with a failing bank, a loudspeaker lorry and
// the Red Guards.
// Modelled and lit in Blender, then made into big pixels: tools/blender/architect.py, ch23_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch23boxes.js';

const DIR = 'boss/ch23/', N = B.frames, EDGE = '#1c1c28';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb23p_' + id, B[id], at, strip(scene, 'bb23_' + id, B[id]), EDGE, '#fff4e0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'giant', 'bank', 'truck', 'guards', 'heart'].map(n => ['bb23_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb23_body', 'bb23_giant', B.giant, count(B, 'giant'));
    piece(scene, 'bank', [112, 80], [44, 30, 130, 112], 22);
    piece(scene, 'truck', [200, 100], [118, 48, 150, 108], 26);
    piece(scene, 'guards', [424, 112], [368, 62, 108, 96], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb23_back', body: 'bb23_body', box: B.giant, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb23_heart',
  core: [330, 71],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { bank: ['bb23p_bank', B.bank, [112, 80], 'fall', 4.5, [114, 28]], truck: ['bb23p_truck', B.truck, [200, 100], 'run', 12, [206, 48]], guards: ['bb23p_guards', B.guards, [424, 112], 'run', 12.5, [428, 62]] },
  together: [],
  // how each part attacks
  moves: {
    bank: { kind: 'cloud', from: [[112, 90]], tint: 0xe8e0cc },
    truck: { kind: 'ring', from: [[190, 68]], tint: 0xffd878 },
    guards: { from: [[345, 90], [371, 90], [398, 92]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { kind: 'wave', from: [[262, 150]], tint: 0xc4b8ac }
  },
  sun: { id: 'square', from: [-0.8, -0.5], shade: [0.68, 0.72, 0.80], warm: [1.12, 1.0, 0.88], rim: [1, 0.92, 0.78], edge: [0.08, 0.09, 0.14], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xf0e4c8, shard: 0xa8a4a8
};
