// The Eagle at War: the emperor's two-headed eagle on a broken church tower, with armoured
// princes, foreign musketeers and a burning cottage.
// Modelled and lit in Blender, then made into big pixels: tools/blender/eagle.py, ch11_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch11boxes.js';

const DIR = 'boss/ch11/', N = B.frames, EDGE = '#14121c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb11p_' + id, B[id], at, strip(scene, 'bb11_' + id, B[id]), EDGE, '#ffd8a0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'eagle', 'princes', 'allies', 'ruin', 'heart'].map(n => ['bb11_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb11_body', 'bb11_eagle', B.eagle, count(B, 'eagle'));
    piece(scene, 'princes', [262, 98], [232, 56, 96, 76], 22);
    piece(scene, 'allies', [180, 108], [112, 82, 134, 66], 24);
    piece(scene, 'ruin', [438, 134], [410, 96, 70, 66], 22);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb11_back', body: 'bb11_body', box: B.eagle, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb11_heart',
  core: [373, 84],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { princes: ['bb11p_princes', B.princes, [262, 98], 'run', 9.5, [262, 42]], allies: ['bb11p_allies', B.allies, [180, 108], 'run', 12, [168, 68]], ruin: ['bb11p_ruin', B.ruin, [438, 134], 'shatter', 12.5, [440, 92]] },
  together: [],
  // how each part attacks
  moves: {
    princes: { kind: 'charge', by: 70, from: [[240, 146], [270, 148], [300, 146]], tint: 0xa88c78 },
    allies: { from: [[78, 95], [106, 95], [134, 95], [92, 97]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 170 },
    ruin: { kind: 'cloud', from: [[430, 100]], tint: 0x5c5054 },
    core: { kind: 'wave', from: [[318, 150]], tint: 0xb09c90 }
  },
  sun: { id: 'war', from: [-0.8, -0.5], shade: [0.60, 0.58, 0.72], warm: [1.18, 0.88, 0.66], rim: [1, 0.72, 0.50], edge: [0.08, 0.07, 0.11], shadow: [1.1, 0.12] },
  glow: 0xffa048, light: 0xffc890, motes: 0xff9c60, shard: 0x565f76
};
