// The Rift Storm: a cracked globe on an iron stand with the last rift inside, an ice cliff, a red star and a gunship.
// Modelled and lit in Blender, then made into big pixels: tools/blender/riftstorm.py, ch30_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch30boxes.js';

const DIR = 'boss/ch30/', N = B.frames, EDGE = '#241c3c';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb30p_' + id, B[id], at, strip(scene, 'bb30_' + id, B[id]), EDGE, '#f4ecff', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'globe', 'ice', 'star', 'heli', 'heart'].map(n => ['bb30_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb30_body', 'bb30_globe', B.globe, count(B, 'globe'));
    piece(scene, 'ice', [90, 108], [38, 60, 150, 84], 24);
    piece(scene, 'star', [190, 104], [136, 30, 120, 126], 26);
    piece(scene, 'heli', [424, 120], [366, 88, 114, 74], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb30_back', body: 'bb30_body', box: B.globe, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb30_heart',
  core: [349, 59],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { ice: ['bb30p_ice', B.ice, [90, 108], 'shatter', 4.5, [96, 70]], star: ['bb30p_star', B.star, [190, 104], 'fall', 12, [190, 52]], heli: ['bb30p_heli', B.heli, [424, 120], 'fall', 12.5, [424, 94]] },
  together: [],
  // how each part attacks
  moves: {
    ice: { kind: 'wave', from: [[120, 138]], tint: 0xb8d0f0 },
    star: { from: [[166, 72], [160, 80], [170, 76]], shot: 'bb_rock2', big: 1.1, gap: 110, ms: 340 },
    heli: { from: [[408, 129], [408, 133]], shot: 'bb_iron2', smoke: 1, gap: 120, sound: 'explode', ms: 280 },
    core: { kind: 'ring', from: [[349, 60]], tint: 0xb080ff }
  },
  sun: { id: 'lastshore', from: [-0.8, -0.5], shade: [0.68, 0.66, 0.90], warm: [1.08, 0.98, 0.98], rim: [0.90, 0.80, 1], edge: [0.12, 0.08, 0.20], shadow: [1.1, 0.13] },
  glow: 0xb070ff, light: 0xe8d8ff, motes: 0xe0d0ff, shard: 0x74688c
};
