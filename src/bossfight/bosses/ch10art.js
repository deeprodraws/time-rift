// The Silver Vein: a giant of red rock and bright silver heaving out of the mountain at Potosí,
// with an ore cart, Spanish pikemen and chests of coin.
// Modelled and lit in Blender, then made into big pixels: tools/blender/silver.py, ch10_px.py.

import { part, chunky, shared, strip, stripFrames, count, outline } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch10boxes.js';

const DIR = 'boss/ch10/', N = B.frames, EDGE = '#1c1420';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb10p_' + id, B[id], at, strip(scene, 'bb10_' + id, B[id]), EDGE, '#dcecff', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'giant', 'cart', 'army', 'chests', 'heart'].map(n => ['bb10_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb10_body', 'bb10_giant', B.giant, count(B, 'giant'));
    piece(scene, 'cart', [298, 122], [262, 96, 74, 52], 22);
    piece(scene, 'army', [194, 112], [140, 86, 112, 60], 24);
    piece(scene, 'chests', [420, 142], [390, 126, 74, 36], 20);
    canvasTex(scene, 'bb_bar', 26, 16, p => { p.P('#6c7890', [[1, 6], [6, 1], [25, 1], [25, 9], [20, 15], [1, 15]]); p.P('#d0e0f4', [[2, 6], [7, 2], [24, 2], [20, 6]]); p.R('#98a8c0', 2, 7, 18, 7); p.R('#f4faff', 4, 8, 6, 2); outline(p.c, 26, 16, EDGE); });
    chunky(scene, ['bb_bar']);
  },
  back: 'bb10_back', body: 'bb10_body', box: B.giant, shot: 'bb_bar2', loop: N, fps: [6, 6, 6], heart: 'bb10_heart',
  core: [382, 92],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { cart: ['bb10p_cart', B.cart, [298, 122], 'shatter', 12.5, [296, 86]], army: ['bb10p_army', B.army, [194, 112], 'run', 12, [128, 72]], chests: ['bb10p_chests', B.chests, [420, 142], 'shatter', 13, [424, 112]] },
  together: [],
  // how each part attacks
  moves: {
    cart: { kind: 'charge', by: 60, from: [[270, 156], [300, 158], [330, 156]], tint: 0xc09880 },
    army: { kind: 'charge', by: 46, from: [[150, 154], [190, 156], [230, 154]], tint: 0xc09880 },
    chests: { from: [[404, 118], [420, 110], [432, 118]], shot: 'bb_bar2', gap: 100, ms: 380, big: 1.1 },
    core: { kind: 'wave', from: [[316, 154]], tint: 0xc89880 }
  },
  sun: { id: 'andes', from: [-0.8, -0.6], shade: [0.66, 0.68, 0.86], warm: [1.16, 1.0, 0.82], rim: [1, 0.95, 0.86], edge: [0.10, 0.07, 0.12], shadow: [1.0, 0.13] },
  glow: 0x9cd0ff, light: 0xe0f0ff, motes: 0xe8d8c8, shard: 0x8e5e4c
};
