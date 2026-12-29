// The Marble Warship: a stone boat moored in a palace lake, with an old war junk, the khedive's
// field gun and the Janissaries on the garden shore.
// Modelled and lit in Blender, then made into big pixels: tools/blender/marble.py, ch20_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch20boxes.js';

const DIR = 'boss/ch20/', N = B.frames, EDGE = '#28283c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb20p_' + id, B[id], at, strip(scene, 'bb20_' + id, B[id]), EDGE, '#fff0c8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'boat', 'junk', 'guns', 'guard', 'heart'].map(n => ['bb20_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb20_body', 'bb20_boat', B.boat, count(B, 'boat'));
    piece(scene, 'junk', [104, 106], [62, 60, 82, 80], 22);
    piece(scene, 'guns', [214, 120], [126, 70, 120, 88], 26);
    piece(scene, 'guard', [424, 112], [368, 58, 106, 100], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb20_back', body: 'bb20_body', box: B.boat, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb20_heart',
  core: [350, 115],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { junk: ['bb20p_junk', B.junk, [104, 106], 'fall', 4.5, [108, 56]], guns: ['bb20p_guns', B.guns, [214, 120], 'run', 12, [206, 70]], guard: ['bb20p_guard', B.guard, [424, 112], 'run', 12.5, [428, 54]] },
  together: [],
  // how each part attacks
  moves: {
    junk: { from: [[84, 124], [104, 124], [124, 124]], smoke: 1, gap: 90, ms: 300 },
    guns: { from: [[129, 119]], smoke: 1, big: 1.4, ms: 260 },
    guard: { from: [[348, 92], [372, 92], [398, 92]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[280, 122], [390, 122], [420, 122]], smoke: 1, big: 1.3, gap: 90, sound: 'explode', ms: 340 }
  },
  sun: { id: 'garden', from: [-0.8, -0.5], shade: [0.62, 0.72, 0.78], warm: [1.16, 1.0, 0.80], rim: [1, 0.90, 0.68], edge: [0.09, 0.09, 0.14], shadow: [1.1, 0.12] },
  glow: 0x60f0c0, light: 0xe8ffe0, motes: 0xfff0c0, shard: 0xe0d8cc
};
