// The Great Pestilence: a rat as big as a house on the harbour stones, with a sick caravan,
// a plague ship and the crows of a hungry year.
// Modelled and lit in Blender, then made into big pixels: tools/blender/pestilence.py, ch9_px.py.

import { part, chunky, shared, strip, stripFrames, count, outline } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch9boxes.js';

const DIR = 'boss/ch9/', N = B.frames, EDGE = '#101a1c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb9p_' + id, B[id], at, strip(scene, 'bb9_' + id, B[id]), EDGE, '#e8f090', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'rat', 'famine', 'road', 'ship', 'heart'].map(n => ['bb9_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb9_body', 'bb9_rat', B.rat, count(B, 'rat'));
    piece(scene, 'famine', [326, 130], [262, 104, 120, 60], 22);
    piece(scene, 'road', [204, 92], [170, 72, 70, 46], 20);
    piece(scene, 'ship', [252, 60], [216, 24, 74, 70], 20);
    canvasTex(scene, 'bb_barrel', 30, 24, p => { p.P('#5c3e2a', [[4, 3], [15, 1], [26, 3], [28, 12], [26, 21], [15, 23], [4, 21], [2, 12]]); p.P('#8c6440', [[4, 5], [15, 3], [26, 5], [27, 9], [3, 9]]); p.R('#74502f', 3, 13, 24, 4); p.R('#2c2a30', 7, 2, 3, 20); p.R('#2c2a30', 20, 2, 3, 20); p.R('#a4b45c', 13, 10, 4, 5); outline(p.c, 30, 24, EDGE); });
    canvasTex(scene, 'bb_crow', 30, 20, p => { p.P('#26242e', [[2, 9], [10, 7], [6, 0], [16, 6], [23, 7], [28, 10], [22, 12], [15, 13], [9, 19], [9, 12]]); p.P('#464860', [[9, 3], [16, 7], [12, 8]]); p.P('#8c8068', [[24, 8], [29, 10], [24, 11]]); p.R('#e8d050', 22, 8, 2, 2); outline(p.c, 30, 20, EDGE); });
    chunky(scene, ['bb_barrel', 'bb_crow']);
  },
  back: 'bb9_back', body: 'bb9_body', box: B.rat, shot: 'bb_barrel2', loop: N, fps: [6, 6, 6], heart: 'bb9_heart',
  core: [394, 104],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { famine: ['bb9p_famine', B.famine, [326, 130], 'shatter', 13, [312, 96]], road: ['bb9p_road', B.road, [204, 92], 'run', 12, [178, 40]], ship: ['bb9p_ship', B.ship, [252, 60], 'shatter', 9, [252, 28]] },
  together: [],
  // how each part attacks
  moves: {
    famine: { from: [[300, 92], [326, 84], [348, 96]], shot: 'bb_crow2', point: 1, gap: 110, ms: 460 },
    road: { kind: 'charge', by: 46, from: [[150, 156], [190, 158], [226, 156]], tint: 0xa8ac84 },
    ship: { from: [[214, 92]], shot: 'bb_barrel2', big: 1.1, ms: 480 },
    core: { kind: 'charge', whole: 1, by: 70, from: [[330, 158], [370, 160], [410, 158]], tint: 0x9ca480 }
  },
  sun: { id: 'harbour', from: [-0.85, -0.5], shade: [0.56, 0.68, 0.62], warm: [1.08, 1.02, 0.70], rim: [0.92, 0.94, 0.60], edge: [0.06, 0.10, 0.11], shadow: [1.1, 0.12] },
  glow: 0xd8f050, light: 0xe8f0a8, motes: 0xb8c878, shard: 0x74685c
};
