// The Gun and Slave Cycle: a great iron wheel with muskets for spokes, hauling a chain, with gun
// sellers, a trading fort and a ship on the coast. The people who were sold are never shown.
// Modelled and lit in Blender, then made into big pixels: tools/blender/cycle.py, ch13_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch13boxes.js';

const DIR = 'boss/ch13/', N = B.frames, EDGE = '#14101c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb13p_' + id, B[id], at, strip(scene, 'bb13_' + id, B[id]), EDGE, '#ffe4b0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'wheel', 'guns', 'ship', 'fort', 'heart'].map(n => ['bb13_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb13_body', 'bb13_wheel', B.wheel, count(B, 'wheel'));
    piece(scene, 'guns', [250, 128], [216, 84, 136, 74], 24);
    piece(scene, 'ship', [126, 116], [74, 96, 116, 38], 24);
    piece(scene, 'fort', [254, 76], [216, 44, 82, 80], 22);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb13_back', body: 'bb13_body', box: B.wheel, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb13_heart',
  core: [384, 82],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { guns: ['bb13p_guns', B.guns, [250, 128], 'shatter', 12.5, [250, 56]], ship: ['bb13p_ship', B.ship, [126, 116], 'fall', 4.5, [128, 32]], fort: ['bb13p_fort', B.fort, [254, 76], 'shatter', 4.6, [236, 36]] },
  together: [],
  // how each part attacks
  moves: {
    guns: { from: [[129, 94], [190, 95]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 90, ms: 180 },
    ship: { from: [[96, 124], [120, 124], [146, 124]], smoke: 1, gap: 90, ms: 300 },
    fort: { from: [[232, 92]], smoke: 1, big: 1.4, sound: 'explode', ms: 340 },
    core: { kind: 'wave', from: [[330, 150]], tint: 0xc8a878 }
  },
  sun: { id: 'coast', from: [-0.8, -0.5], shade: [0.60, 0.66, 0.74], warm: [1.18, 0.94, 0.68], rim: [1, 0.80, 0.54], edge: [0.08, 0.07, 0.11], shadow: [1.1, 0.12] },
  glow: 0xffb050, light: 0xffd8a0, motes: 0xffd090, shard: 0x7c6c74
};
