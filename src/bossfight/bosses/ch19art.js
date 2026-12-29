// The Iron Caudillo: a strongman's bronze statue come alive in the town square, with the king's
// soldiers, riders of the plains and a foreign gunboat in the harbour.
// Modelled and lit in Blender, then made into big pixels: tools/blender/caudillo.py, ch19_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch19boxes.js';

const DIR = 'boss/ch19/', N = B.frames, EDGE = '#14202c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb19p_' + id, B[id], at, strip(scene, 'bb19_' + id, B[id]), EDGE, '#fff0c8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'statue', 'boat', 'riders', 'king', 'heart'].map(n => ['bb19_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb19_body', 'bb19_statue', B.statue, count(B, 'statue'));
    piece(scene, 'boat', [116, 108], [54, 94, 126, 30], 22);
    piece(scene, 'riders', [222, 98], [150, 54, 146, 86], 26);
    piece(scene, 'king', [426, 116], [380, 66, 100, 92], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb19_back', body: 'bb19_body', box: B.statue, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb19_heart',
  core: [368, 128],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { boat: ['bb19p_boat', B.boat, [116, 108], 'fall', 4.5, [112, 66]], riders: ['bb19p_riders', B.riders, [222, 98], 'run', 12, [214, 48]], king: ['bb19p_king', B.king, [426, 116], 'run', 12.5, [428, 62]] },
  together: [],
  // how each part attacks
  moves: {
    boat: { from: [[104, 108], [122, 108], [140, 108]], smoke: 1, gap: 90, ms: 300 },
    riders: { kind: 'charge', by: 66, from: [[195, 142], [215, 142], [245, 136]], tint: 0xe0b090 },
    king: { from: [[341, 91], [374, 91], [406, 91]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { kind: 'wave', from: [[296, 150]], tint: 0xe0b090 }
  },
  sun: { id: 'plaza', from: [-0.8, -0.5], shade: [0.66, 0.60, 0.80], warm: [1.18, 0.96, 0.78], rim: [1, 0.84, 0.66], edge: [0.09, 0.07, 0.14], shadow: [1.1, 0.12] },
  glow: 0xffc050, light: 0xffe0b0, motes: 0xffd8b0, shard: 0x4c9484
};
