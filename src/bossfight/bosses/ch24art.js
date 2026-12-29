// The Axis of Aggression: a concrete coast fortress on a cold beach, with a fast tank, a carrier
// out at sea and the colonial guards.
// Modelled and lit in Blender, then made into big pixels: tools/blender/axis.py, ch24_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch24boxes.js';

const DIR = 'boss/ch24/', N = B.frames, EDGE = '#18222c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb24p_' + id, B[id], at, strip(scene, 'bb24_' + id, B[id]), EDGE, '#fff4d8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'fort', 'carrier', 'panzer', 'empire', 'heart'].map(n => ['bb24_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb24_body', 'bb24_fort', B.fort, count(B, 'fort'));
    piece(scene, 'carrier', [90, 106], [0, 56, 140, 80], 22);
    piece(scene, 'panzer', [196, 120], [118, 78, 150, 76], 26);
    piece(scene, 'empire', [424, 112], [368, 62, 108, 96], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb24_back', body: 'bb24_body', box: B.fort, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb24_heart',
  core: [343, 118],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { carrier: ['bb24p_carrier', B.carrier, [90, 106], 'fall', 4.5, [84, 54]], panzer: ['bb24p_panzer', B.panzer, [196, 120], 'run', 12, [200, 76]], empire: ['bb24p_empire', B.empire, [424, 112], 'run', 12.5, [428, 62]] },
  together: [],
  // how each part attacks
  moves: {
    carrier: { from: [[76, 110], [58, 104], [76, 110]], smoke: 1, gap: 90, ms: 300 },
    panzer: { from: [[120, 90]], smoke: 1, big: 1.4, ms: 240 },
    empire: { from: [[347, 92], [372, 92], [398, 93]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[216, 49], [222, 60]], smoke: 1, big: 1.7, gap: 110, sound: 'explode', ms: 340 }
  },
  sun: { id: 'coast', from: [-0.8, -0.5], shade: [0.68, 0.72, 0.84], warm: [1.12, 1.0, 0.86], rim: [1, 0.92, 0.76], edge: [0.08, 0.10, 0.14], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xf8e8c8, shard: 0x9ca098
};
