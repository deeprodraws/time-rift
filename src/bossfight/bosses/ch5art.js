// Hulegu before the walls of Baghdad: raiders in front of him, a stone thrower
// behind them and his great banner on the right.
// Modelled and lit in Blender, then made into pixels: tools/blender/hulegu.py, ch5_px.py.

import { part, chunky, shared, strip, stripFrames, ball, outline, ramp, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch5boxes.js';

const DIR = 'boss/ch5/', N = B.frames, EDGE = '#10142a';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb5p_' + id, B[id], at, strip(scene, 'bb5_' + id, B[id]), EDGE, '#ffe0b0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'hulegu', 'siege', 'flag', 'raid', 'heart'].map(n => ['bb5_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb5_body', 'bb5_hulegu', B.hulegu, count(B, 'hulegu'));
    piece(scene, 'siege', [262, 78], [238, 30, 52, 92], 22);
    piece(scene, 'flag', [462, 62], [446, 34, 34, 54], 18);
    piece(scene, 'raid', [188, 82], [132, 62, 120, 44], 24);
    canvasTex(scene, 'bb_rock', 34, 34, p => { ball(p, 17, 17, 14, 14, ramp('#9a94a0', 6)); outline(p.c, 34, 34, EDGE); });
    chunky(scene, ['bb_rock', 'bb_arrow']);
  },
  back: 'bb5_back', body: 'bb5_body', box: B.hulegu, shot: 'bb_rock2', loop: N, fps: [6, 6, 6], heart: 'bb5_heart',
  core: [352, 60],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { siege: ['bb5p_siege', B.siege, [262, 80], 'fall', 8, [286, 30]], flag: ['bb5p_flag', B.flag, [462, 64], 'fall', 9, [440, 34]], raid: ['bb5p_raid', B.raid, [192, 84], 'run', 12, [160, 54]] },
  // what moves as one, then how each part attacks
  together: [['body', 'flag']],
  moves: {
    raid: { from: [[150, 72], [196, 72], [214, 68]], shot: 'bb_arrow2', point: 1, gap: 90, ms: 280 },
    siege: { from: [[238, 26]], big: 1.7, ms: 420 },
    flag: { kind: 'wave', from: [[318, 150]], tint: 0xd8b494 }, core: { kind: 'wave', from: [[318, 150]], tint: 0xd8b494 }
  },
  sun: { id: 'dawn', from: [-0.85, -0.45], shade: [0.60, 0.66, 0.84], warm: [1.18, 0.88, 0.62], rim: [1, 0.80, 0.56], edge: [0.06, 0.08, 0.15], shadow: [1.1, 0.12] },
  glow: 0xffb060, light: 0xffd0a0, motes: 0xffb888, shard: 0x9a7450
};
