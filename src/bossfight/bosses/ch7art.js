// Sumaworo on his war horse at the edge of the ravine, with the Soso army drawn
// up before him and a bank of hot ashes burning on the ground.
// Modelled and lit in Blender, then made into pixels: tools/blender/soso.py, ch7_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch7boxes.js';

const DIR = 'boss/ch7/', N = B.frames, EDGE = '#1c0e18';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb7p_' + id, B[id], at, strip(scene, 'bb7_' + id, B[id]), EDGE, '#ffd890', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'sumaworo', 'ash', 'horse', 'army', 'heart'].map(n => ['bb7_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb7_body', 'bb7_sumaworo', B.sumaworo, count(B, 'sumaworo'));
    piece(scene, 'ash', [310, 146], [262, 130, 100, 28], 18);
    piece(scene, 'horse', [366, 96], [340, 66, 72, 60], 24);
    piece(scene, 'army', [192, 112], [138, 88, 112, 56], 24);
    chunky(scene, ['bb_fireball']);
  },
  back: 'bb7_back', body: 'bb7_body', box: B.sumaworo, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb7_heart',
  core: [374, 56],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { ash: ['bb7p_ash', B.ash, [310, 142], 'fall', 13, [312, 112]], horse: ['bb7p_horse', B.horse, [366, 98], 'run', 9.8, [324, 44]], army: ['bb7p_army', B.army, [192, 112], 'run', 12, [170, 72]] },
  // what moves as one, then how each part attacks
  together: [['body', 'horse']],
  moves: {
    ash: { kind: 'wave', from: [[268, 150]], tint: 0xff8c40 },
    army: { kind: 'charge', by: 52, from: [[150, 154], [190, 156], [230, 154]], tint: 0xc8784c },
    horse: { kind: 'charge', whole: 1, by: 66, from: [[340, 152], [370, 154], [400, 152]], tint: 0xc8784c },
    core: { from: [[330, 40]], shot: 'bb_fireball2', point: 1, ms: 420 }
  },
  sun: { id: 'savanna', from: [-0.88, -0.4], shade: [0.72, 0.52, 0.62], warm: [1.25, 0.82, 0.5], rim: [1, 0.70, 0.40], edge: [0.11, 0.05, 0.09], shadow: [1.2, 0.13] },
  glow: 0xff9040, light: 0xffc080, motes: 0xff9c58, shard: 0x9a5c3c
};
