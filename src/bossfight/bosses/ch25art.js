// The Yellow Dragon: stacked out of steel shipping boxes on a night dock, with a dock crane, a satellite
// dish and a coal power house.
// Modelled and lit in Blender, then made into big pixels: tools/blender/dragonyard.py, ch25_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch25boxes.js';

const DIR = 'boss/ch25/', N = B.frames, EDGE = '#241c28';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb25p_' + id, B[id], at, strip(scene, 'bb25_' + id, B[id]), EDGE, '#fff4d8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'dragon', 'crane', 'dish', 'smog', 'heart'].map(n => ['bb25_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb25_body', 'bb25_dragon', B.dragon, count(B, 'dragon'));
    piece(scene, 'crane', [64, 96], [0, 30, 162, 112], 22);
    piece(scene, 'dish', [186, 100], [150, 66, 102, 90], 24);
    piece(scene, 'smog', [424, 120], [378, 44, 102, 114], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb25_back', body: 'bb25_body', box: B.dragon, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb25_heart',
  core: [313, 87],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { crane: ['bb25p_crane', B.crane, [64, 96], 'fall', 4.5, [62, 42]], dish: ['bb25p_dish', B.dish, [186, 100], 'shatter', 12, [186, 62]], smog: ['bb25p_smog', B.smog, [424, 120], 'shatter', 12.5, [424, 46]] },
  together: [],
  // how each part attacks
  moves: {
    crane: { from: [[98, 92]], shot: 'bb_iron2', big: 1.7, smoke: 1, sound: 'boom', ms: 340 },
    dish: { kind: 'ring', from: [[178, 92]], tint: 0x80e0d0 },
    smog: { kind: 'cloud', from: [[404, 46], [442, 58]], tint: 0xb89c50 },
    core: { from: [[210, 80], [206, 88], [214, 74]], shot: 'bb_fireball2', big: 1.3, gap: 100, sound: 'explode', ms: 320 }
  },
  sun: { id: 'nightdock', from: [-0.8, -0.5], shade: [0.62, 0.70, 0.84], warm: [1.10, 1.02, 0.86], rim: [0.76, 0.90, 1], edge: [0.08, 0.09, 0.16], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xe8d898, shard: 0xe0a83c
};
