// The Painted Beast: a huge aurochs bull in a firelit cave, the kind people once
// painted on cave walls, with a ripe field and a village growing on its back.
// Modelled and lit in Blender, then made into pixels: tools/blender/beast.py, ch1_px.py.

import { part, chunky, shared, strip, stripFrames, ball, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch1boxes.js';

const DIR = 'boss/ch1/', N = B.frames;
const piece = (scene, id, at, clip, rad) => part(scene, 'bb_' + id, B[id], at, strip(scene, 'bb1_' + id, B[id]), '#1a0e14', '#ffe0a8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'bull', 'horns', 'field', 'village', 'fire', 'heart'].map(n => ['bb1_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb_beast_body', 'bb1_bull', B.bull, count(B, 'bull'));
    stripFrames(scene, 'bb_beast_fire', 'bb1_fire', B.fire, count(B, 'fire'));
    piece(scene, 'horns', [272, 56], [226, 22, 76, 50], 20);
    piece(scene, 'field', [330, 42], [308, 20, 62, 46], 16);
    piece(scene, 'village', [370, 52], [346, 28, 46, 40], 16);
    canvasTex(scene, 'bb_dust', 30, 26, p => { ball(p, 15, 13, 13, 11, ['#ffc27a', '#d07a3c', '#94492a', '#5e2c22', '#34181a']); p.P('#ffe0a8', [[9, 8], [14, 5], [12, 11]]); outline(p.c, 30, 26, '#1a0e14'); });
    chunky(scene, ['bb_dust']);
  },
  back: 'bb1_back', body: 'bb_beast_body', box: B.bull, shot: 'bb_dust2', loop: N, fps: [4, 4, 8], heart: 'bb1_heart', front: ['bb_beast_fire', B.fire, 12.5],
  core: [338, 84],
  parts: { hunt: ['bb_horns', B.horns, [264, 56], 'shatter', 10, [246, 38]], farm: ['bb_field', B.field, [332, 44], 'fall', 9, [318, 32]], village: ['bb_village', B.village, [370, 52], 'fall', 9.2, [398, 42]] },
  // everything of one creature moves as one; then how each part attacks
  together: [['body', 'hunt', 'farm', 'village']],
  moves: { hunt: { kind: 'charge', whole: 1, by: 74, from: [[300, 156], [340, 158], [380, 156]], tint: 0xa8683c }, core: { kind: 'charge', whole: 1, by: 74, from: [[300, 156], [340, 158], [380, 156]], tint: 0xa8683c }, farm: { from: [[330, 40], [322, 34], [340, 38]], gap: 90, ms: 330 }, village: { kind: 'cloud', from: [[370, 44]], tint: 0xa8b468 } },
  sun: { id: 'cave', from: [-0.95, -0.15], shade: [0.56, 0.42, 0.50], warm: [1.35, 0.78, 0.36], rim: [1, 0.62, 0.24], edge: [0.08, 0.04, 0.07], shadow: [1.4, 0.10] },
  glow: 0xffa040, light: 0xffb060, motes: 0xff9a40, shard: 0xa8502c
};
