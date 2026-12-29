// The Iron General: the presidential palace itself, wearing an officer's cap, with a painted wall,
// a banana train and three soldiers.
// Modelled and lit in Blender, then made into big pixels: tools/blender/general.py, ch27_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch27boxes.js';

const DIR = 'boss/ch27/', N = B.frames, EDGE = '#241c28';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb27p_' + id, B[id], at, strip(scene, 'bb27_' + id, B[id]), EDGE, '#fff4d8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'palace', 'mural', 'train', 'junta', 'heart'].map(n => ['bb27_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb27_body', 'bb27_palace', B.palace, count(B, 'palace'));
    piece(scene, 'mural', [82, 108], [36, 66, 166, 76], 24);
    piece(scene, 'train', [180, 112], [118, 74, 170, 80], 26);
    piece(scene, 'junta', [424, 112], [370, 66, 108, 96], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb27_back', body: 'bb27_body', box: B.palace, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb27_heart',
  core: [343, 73],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { mural: ['bb27p_mural', B.mural, [82, 108], 'shatter', 4.5, [104, 64]], train: ['bb27p_train', B.train, [180, 112], 'run', 12, [180, 76]], junta: ['bb27p_junta', B.junta, [424, 112], 'run', 12.5, [428, 68]] },
  together: [],
  // how each part attacks
  moves: {
    mural: { kind: 'ring', from: [[104, 108]], tint: 0xf0a850 },
    train: { kind: 'cloud', from: [[134, 134], [146, 78]], tint: 0xe8e4dc },
    junta: { from: [[350, 92], [376, 92], [402, 93]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[246, 77]], big: 1.8, smoke: 1, sound: 'explode', ms: 320 }
  },
  sun: { id: 'plaza', from: [-0.8, -0.5], shade: [0.70, 0.76, 0.80], warm: [1.12, 1.04, 0.88], rim: [1, 0.94, 0.78], edge: [0.12, 0.09, 0.12], shadow: [1.1, 0.14] },
  glow: 0xffa850, light: 0xffe8b8, motes: 0xfff0c8, shard: 0x8c9860
};
