// The Iron Warden: a steel guard tower on four legs beside a guarded wall, on a snowy night.
// Modelled and lit in Blender, then made into big pixels: tools/blender/warden.py, ch26_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch26boxes.js';

const DIR = 'boss/ch26/', N = B.frames, EDGE = '#181c30';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb26p_' + id, B[id], at, strip(scene, 'bb26_' + id, B[id]), EDGE, '#e8f0ff', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'tower', 'wall', 'missile', 'guards', 'heart'].map(n => ['bb26_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb26_body', 'bb26_tower', B.tower, count(B, 'tower'));
    piece(scene, 'wall', [62, 106], [6, 42, 186, 104], 24);
    piece(scene, 'missile', [176, 124], [96, 82, 156, 80], 26);
    piece(scene, 'guards', [424, 112], [368, 66, 108, 96], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb26_back', body: 'bb26_body', box: B.tower, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb26_heart',
  core: [324, 50],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { wall: ['bb26p_wall', B.wall, [62, 106], 'fall', 4.5, [90, 62]], missile: ['bb26p_missile', B.missile, [176, 124], 'run', 12, [176, 84]], guards: ['bb26p_guards', B.guards, [424, 112], 'run', 12.5, [428, 66]] },
  together: [],
  // how each part attacks
  moves: {
    wall: { kind: 'wave', from: [[150, 142]], tint: 0xa4a8ac },
    missile: { from: [[136, 36]], shot: 'bb_fireball2', big: 1.6, smoke: 1, sound: 'explode', ms: 380 },
    guards: { from: [[342, 95], [374, 95], [402, 96]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[242, 76], [242, 80], [242, 78]], big: 1.2, smoke: 1, gap: 90, sound: 'explode', ms: 260 }
  },
  sun: { id: 'wallnight', from: [-0.8, -0.5], shade: [0.66, 0.72, 0.92], warm: [1.10, 1.0, 0.88], rim: [0.76, 0.86, 1], edge: [0.08, 0.09, 0.18], shadow: [1.1, 0.12] },
  glow: 0xffc860, light: 0xffe8c0, motes: 0xf0f4ff, shard: 0x7c8ca0
};
