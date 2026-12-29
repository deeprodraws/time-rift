// The Twin Engines: two great boilers on one frame, on a snowy harbour railway, with the last
// samurai, the tsar's soldiers and a battleship out in the bay.
// Modelled and lit in Blender, then made into big pixels: tools/blender/twins.py, ch21_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch21boxes.js';

const DIR = 'boss/ch21/', N = B.frames, EDGE = '#141830';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb21p_' + id, B[id], at, strip(scene, 'bb21_' + id, B[id]), EDGE, '#fff0e0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'engine', 'fleet', 'samurai', 'tsar', 'heart'].map(n => ['bb21_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb21_body', 'bb21_engine', B.engine, count(B, 'engine'));
    piece(scene, 'fleet', [100, 112], [32, 50, 142, 86], 22);
    piece(scene, 'samurai', [206, 108], [146, 58, 110, 98], 26);
    piece(scene, 'tsar', [420, 114], [358, 66, 118, 94], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb21_back', body: 'bb21_body', box: B.engine, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb21_heart',
  core: [295, 94],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { fleet: ['bb21p_fleet', B.fleet, [100, 112], 'fall', 4.5, [100, 58]], samurai: ['bb21p_samurai', B.samurai, [206, 108], 'run', 12, [206, 54]], tsar: ['bb21p_tsar', B.tsar, [420, 114], 'run', 12.5, [424, 62]] },
  together: [],
  // how each part attacks
  moves: {
    fleet: { from: [[36, 100]], smoke: 1, big: 1.5, ms: 300 },
    samurai: { kind: 'charge', by: 58, from: [[185, 152], [212, 152], [242, 152]], tint: 0xe8eefc },
    tsar: { from: [[342, 90], [376, 90], [406, 92]], shot: 'bb_bullet2', point: 1, smoke: 1, gap: 80, ms: 200 },
    core: { from: [[290, 94]], big: 1.7, sound: 'explode', ms: 340 }
  },
  sun: { id: 'harbour', from: [-0.8, -0.5], shade: [0.68, 0.72, 0.90], warm: [1.14, 1.0, 0.92], rim: [1, 0.92, 0.88], edge: [0.08, 0.09, 0.18], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xffffff, shard: 0x5c6888
};
