// The Dividing Line: a tracked engine that unrolls barbed wire, a car factory, a clay furnace and a hill fort.
// Modelled and lit in Blender, then made into big pixels: tools/blender/divider.py, ch29_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch29boxes.js';

const DIR = 'boss/ch29/', N = B.frames, EDGE = '#1c2430';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb29p_' + id, B[id], at, strip(scene, 'bb29_' + id, B[id]), EDGE, '#f8f4dc', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'engine', 'cars', 'furnace', 'fort', 'heart'].map(n => ['bb29_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb29_body', 'bb29_engine', B.engine, count(B, 'engine'));
    piece(scene, 'cars', [80, 112], [26, 58, 158, 84], 24);
    piece(scene, 'furnace', [170, 112], [88, 40, 160, 114], 26);
    piece(scene, 'fort', [430, 122], [360, 84, 118, 76], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb29_back', body: 'bb29_body', box: B.engine, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb29_heart',
  core: [331, 56],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { cars: ['bb29p_cars', B.cars, [80, 112], 'shatter', 4.5, [84, 70]], furnace: ['bb29p_furnace', B.furnace, [170, 112], 'fall', 12, [176, 66]], fort: ['bb29p_fort', B.fort, [430, 122], 'fall', 12.5, [430, 86]] },
  together: [],
  // how each part attacks
  moves: {
    cars: { kind: 'charge', from: [[56, 130]], tint: 0xd8d8c0 },
    furnace: { from: [[176, 66], [170, 62], [182, 66]], shot: 'bb_fireball2', gap: 100, ms: 320 },
    fort: { from: [[352, 112]], shot: 'bb_ball2', big: 1.3, smoke: 1, sound: 'explode', ms: 300 },
    core: { kind: 'wave', from: [[262, 140]], tint: 0xb0a89c }
  },
  sun: { id: 'ricefields', from: [-0.8, -0.5], shade: [0.68, 0.80, 0.80], warm: [1.10, 1.04, 0.88], rim: [1, 0.96, 0.82], edge: [0.10, 0.12, 0.16], shadow: [1.1, 0.13] },
  glow: 0xff9850, light: 0xffecc0, motes: 0xf4f4dc, shard: 0x848c90
};
