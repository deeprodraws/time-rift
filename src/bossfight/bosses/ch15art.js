// The Great Bombard: a giant bronze gun before the walls of Constantinople, its
// Janissary crew around it and a war elephant beside it.
// Modelled and lit in Blender, then made into pixels: tools/blender/bombard.py, ch15_px.py.

import { ramp, part, chunky, shared, strip, stripFrames, ball, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch15boxes.js';

const DIR = 'boss/ch15/', N = B.frames, DUSK = '#181018';
const piece = (scene, key, id, at, clip, rad) => part(scene, key, B[id], at, strip(scene, 'bb15_' + id, B[id]), DUSK, '#ffe0a8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'gun', 'barrel', 'crew', 'elephant', 'heart'].map(n => ['bb15_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb_bombard_body', 'bb15_gun', B.gun, count(B, 'gun'));
    piece(scene, 'bb_wall', 'barrel', [260, 72], [214, 40, 100, 64], 26);
    piece(scene, 'bb_jan', 'crew', [272, 136], [170, 110, 206, 54], 22);
    piece(scene, 'bb_ele', 'elephant', [436, 94], [404, 50, 60, 80], 22);
    canvasTex(scene, 'bb_ball', 34, 34, p => { ball(p, 17, 17, 15, 15, ramp('#8d8088', 6)); for (const [x, y] of [[11, 12], [21, 9], [23, 20], [13, 23]]) p.E('#5d525e', x, y, 2.4, 1.8, 0.8); outline(p.c, 34, 34, DUSK); });
    chunky(scene, ['bb_ball', 'bb_bullet']);
  },
  back: 'bb15_back', body: 'bb_bombard_body', box: B.gun, shot: 'bb_ball2', loop: N, fps: [6, 6, 6], heart: 'bb15_heart',
  core: [204, 78],
  // key, box, where it gets hit, how it goes when it breaks, depth
  parts: { wall: ['bb_wall', B.barrel, [256, 72], 'shatter', 9, [236, 28]], jan: ['bb_jan', B.crew, [272, 132], 'run', 12, [180, 116]], ele: ['bb_ele', B.elephant, [430, 94], 'run', 10, [390, 40]] },
  // everything of one creature moves as one; then how each part attacks
  together: [['body', 'wall']],
  moves: {
    jan: { from: [[157, 102], [223, 102], [325, 101]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 70, ms: 170 },
    wall: { from: [[194, 82]], smoke: 1, big: 2, sound: 'explode', ms: 330, tint: 0xd8c4b4 }, core: { from: [[194, 82]], smoke: 1, big: 2, sound: 'explode', ms: 330, tint: 0xd8c4b4 },
    ele: { kind: 'wave', from: [[410, 146]], tint: 0xf0cc9c }
  },
  sun: { id: 'siege', from: [-0.85, -0.5], shade: [0.66, 0.60, 0.72], warm: [1.2, 0.86, 0.5], rim: [1, 0.78, 0.46], edge: [0.09, 0.06, 0.09], shadow: [1.15, 0.12] },
  glow: 0xffa040, light: 0xffc888, motes: 0xffc080, shard: 0xb08444
};
