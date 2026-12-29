// Kubilai Khan: a giant emperor on a palace terrace above the sea at sunset, his
// war fleet off the beach and his army drawn up at his feet.
// Modelled and lit in Blender, then made into pixels: tools/blender/khan.py, ch4_px.py.

import { part, chunky, shared, strip, stripFrames, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch4boxes.js';

const DIR = 'boss/ch4/', N = B.frames, INK = '#1a0e22';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb_' + id, B[id], at, strip(scene, 'bb4_' + id, B[id]), INK, '#ffe0c0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'khan', 'throne', 'army', 'fleet', 'heart'].map(n => ['bb4_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb_khan_body', 'bb4_khan', B.khan, count(B, 'khan'));
    piece(scene, 'fleet', [194, 100], [148, 56, 104, 94], 28);
    piece(scene, 'army', [350, 132], [280, 100, 190, 60], 26);
    piece(scene, 'throne', [430, 60], [330, 14, 126, 110], 24);
    canvasTex(scene, 'bb_order', 34, 13, p => { p.R('#8a5a48', 4, 5, 26, 3); p.P('#f4ecf4', [[34, 6.5], [25, 1], [25, 12]]); p.P('#d04858', [[8, 5], [0, 0], [3, 6.5], [0, 13], [8, 8]]); outline(p.c, 34, 13, INK); });
    chunky(scene, ['bb_order', 'bb_arrow']);
  },
  back: 'bb4_back', body: 'bb_khan_body', box: B.khan, shot: 'bb_order2', loop: N, fps: [5, 5, 5], heart: 'bb4_heart',
  core: [391, 82],
  parts: { fleet: ['bb_fleet', B.fleet, [194, 104], 'fall', 10, [150, 60]], army: ['bb_army', B.army, [350, 132], 'run', 12, [286, 88]], throne: ['bb_throne', B.throne, [432, 62], 'shatter', 4.6, [464, 48]] },
  // everything of one creature moves as one; then how each part attacks
  together: [['body', 'throne']],
  moves: { fleet: { from: [[178, 92], [186, 88], [170, 96], [182, 92]], shot: 'bb_arrow2', point: 1, gap: 80, ms: 300 }, army: { kind: 'charge', by: 64, from: [[290, 158], [340, 160], [400, 158]], tint: 0xb07868 }, throne: { from: [[360, 60]], point: 1, gap: 0, ms: 420 }, core: { from: [[360, 60]], point: 1, ms: 420 } },
  sun: { id: 'terrace', from: [-0.8, -0.6], shade: [0.68, 0.54, 0.76], warm: [1.15, 0.72, 0.55], rim: [1, 0.66, 0.50], edge: [0.10, 0.05, 0.13], shadow: [1.0, 0.16] },
  glow: 0xffb060, light: 0xffc090, motes: 0xffb088, shard: 0xb0605a
};
