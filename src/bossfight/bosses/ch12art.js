// The Stolen Sun: a great gold sun disk roped on a sledge of loot by the Pacific, with Pizarro's
// horsemen, an empty stone house full of sickness and a treasure galleon.
// Modelled and lit in Blender, then made into big pixels: tools/blender/sundisk.py, ch12_px.py.

import { part, chunky, shared, strip, stripFrames, count, ball, ramp, outline } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch12boxes.js';

const DIR = 'boss/ch12/', N = B.frames, EDGE = '#1c1230';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb12p_' + id, B[id], at, strip(scene, 'bb12_' + id, B[id]), EDGE, '#ffe8a0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'disk', 'riders', 'pox', 'fleet', 'heart'].map(n => ['bb12_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb12_body', 'bb12_disk', B.disk, count(B, 'disk'));
    piece(scene, 'riders', [176, 102], [138, 56, 122, 84], 24);
    piece(scene, 'pox', [330, 130], [268, 98, 90, 56], 20);
    piece(scene, 'fleet', [186, 44], [126, 8, 116, 70], 20);
    canvasTex(scene, 'bb_round', 14, 14, p => { ball(p, 7, 7, 5, 5, ramp('#74727e', 5)); outline(p.c, 14, 14, EDGE); });
    chunky(scene, ['bb_round', 'bb_fireball']);
  },
  back: 'bb12_back', body: 'bb12_body', box: B.disk, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb12_heart',
  core: [392, 86],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { riders: ['bb12p_riders', B.riders, [176, 102], 'run', 12, [116, 58]], pox: ['bb12p_pox', B.pox, [330, 130], 'shatter', 11, [306, 50]], fleet: ['bb12p_fleet', B.fleet, [186, 44], 'shatter', 9, [190, 28]] },
  together: [],
  // how each part attacks
  moves: {
    riders: { kind: 'charge', by: 56, from: [[150, 152], [190, 154], [230, 152]], tint: 0xd0a888 },
    pox: { kind: 'cloud', from: [[300, 126]], tint: 0x98a064 },
    fleet: { from: [[118, 126], [140, 127], [162, 127]], smoke: 1, gap: 120, sound: 'explode', ms: 320, tint: 0xe4ccd0, shot: 'bb_round2' },
    core: { from: [[392, 86]], shot: 'bb_fireball2', point: 1, ms: 380 }
  },
  sun: { id: 'pacific', from: [-0.88, -0.35], shade: [0.62, 0.54, 0.76], warm: [1.22, 0.86, 0.62], rim: [1, 0.76, 0.52], edge: [0.11, 0.07, 0.18], shadow: [1.2, 0.12] },
  glow: 0xffd050, light: 0xffe0a0, motes: 0xffc890, shard: 0xd8a03c
};
