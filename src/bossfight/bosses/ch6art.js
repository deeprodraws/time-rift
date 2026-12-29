// The Hundred Years' War: an empty suit of armour as tall as a tower, its coat
// half French blue and half English red, with hired pikemen, an early gun and a burning castle.
// Modelled and lit in Blender, then made into pixels: tools/blender/hundred.py, ch6_px.py.

import { part, chunky, shared, strip, stripFrames, ball, outline, ramp, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch6boxes.js';

const DIR = 'boss/ch6/', N = B.frames, EDGE = '#161a2a';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb6p_' + id, B[id], at, strip(scene, 'bb6_' + id, B[id]), EDGE, '#fff0c0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'war', 'home', 'gun', 'men', 'heart'].map(n => ['bb6_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb6_body', 'bb6_war', B.war, count(B, 'war'));
    piece(scene, 'home', [424, 74], [388, 40, 80, 70], 24);
    piece(scene, 'gun', [300, 128], [256, 112, 90, 32], 20);
    piece(scene, 'men', [192, 116], [142, 94, 98, 50], 22);
    canvasTex(scene, 'bb_iron', 34, 34, p => { ball(p, 17, 17, 14, 14, ramp('#74727e', 6)); outline(p.c, 34, 34, EDGE); });
    chunky(scene, ['bb_iron']);
  },
  back: 'bb6_back', body: 'bb6_body', box: B.war, shot: 'bb_iron2', loop: N, fps: [6, 6, 6], heart: 'bb6_heart',
  core: [361, 58],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { home: ['bb6p_home', B.home, [424, 78], 'shatter', 9, [440, 34]], gun: ['bb6p_gun', B.gun, [304, 128], 'shatter', 12.5, [296, 100]], men: ['bb6p_men', B.men, [192, 116], 'run', 12, [176, 84]] },
  // what moves as one, then how each part attacks
  together: [],
  moves: {
    men: { kind: 'charge', by: 30, from: [[150, 154], [190, 156], [230, 154]], tint: 0xb09468 },
    gun: { from: [[250, 117]], smoke: 1, big: 1.5, sound: 'explode', ms: 300, tint: 0xdcd4c8 },
    home: { kind: 'cloud', from: [[396, 34]], tint: 0x8a8284 }, core: { kind: 'wave', from: [[322, 150]], tint: 0xc4a878 }
  },
  sun: { id: 'field', from: [-0.8, -0.6], shade: [0.66, 0.72, 0.84], warm: [1.12, 0.98, 0.74], rim: [1, 0.92, 0.70], edge: [0.08, 0.09, 0.15], shadow: [1.0, 0.13] },
  glow: 0xffc050, light: 0xffe8b0, motes: 0xe8d8a0, shard: 0xa89878
};
