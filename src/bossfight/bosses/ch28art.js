// The Border Drawer: a walking map chest with a giant pen, a striped border gate, an oil pump and an armoured truck.
// Modelled and lit in Blender, then made into big pixels: tools/blender/drawer.py, ch28_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch28boxes.js';

const DIR = 'boss/ch28/', N = B.frames, EDGE = '#2c1c24';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb28p_' + id, B[id], at, strip(scene, 'bb28_' + id, B[id]), EDGE, '#ffeed4', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'chest', 'gate', 'pump', 'truck', 'heart'].map(n => ['bb28_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb28_body', 'bb28_chest', B.chest, count(B, 'chest'));
    piece(scene, 'gate', [70, 108], [34, 56, 184, 84], 24);
    piece(scene, 'pump', [178, 120], [84, 70, 186, 84], 26);
    piece(scene, 'truck', [426, 122], [364, 78, 116, 82], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb28_back', body: 'bb28_body', box: B.chest, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb28_heart',
  core: [332, 62],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { gate: ['bb28p_gate', B.gate, [70, 108], 'fall', 4.5, [80, 72]], pump: ['bb28p_pump', B.pump, [178, 120], 'fall', 12, [180, 72]], truck: ['bb28p_truck', B.truck, [426, 122], 'run', 12.5, [428, 80]] },
  together: [],
  // how each part attacks
  moves: {
    gate: { kind: 'ring', from: [[118, 118]], tint: 0xd8a880 },
    pump: { from: [[86, 138]], shot: 'bb_ball2', big: 1.2, tint: 0x4c3c48, gap: 90, sound: 'explode', ms: 300 },
    truck: { kind: 'charge', from: [[376, 136]], tint: 0xd8b088 },
    core: { kind: 'wave', from: [[246, 120]], tint: 0xc83c40 }
  },
  sun: { id: 'mapplain', from: [-0.8, -0.5], shade: [0.74, 0.68, 0.84], warm: [1.12, 1.0, 0.86], rim: [1, 0.86, 0.7], edge: [0.14, 0.09, 0.14], shadow: [1.1, 0.14] },
  glow: 0xff8858, light: 0xffe0b8, motes: 0xffe8c8, shard: 0xa87858
};
