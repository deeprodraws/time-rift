// The Stone Calendar, standing on the temple court above the lake city, with eagle
// and jaguar warriors in front. The outer ring turns.
// Modelled and lit in Blender, then made into pixels: tools/blender/calendar_stone.py, ch8_px.py.

import { part, chunky, shared, strip, stripFrames, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch8boxes.js';

const DIR = 'boss/ch8/', N = B.frames, EDGE = '#1a1820';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb8p_' + id, B[id], at, strip(scene, 'bb8_' + id, B[id]), EDGE, '#fff0c0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'calendar', 'ring', 'sun', 'war', 'heart'].map(n => ['bb8_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb8_body', 'bb8_calendar', B.calendar, count(B, 'calendar'));
    piece(scene, 'ring', [370, 40], [318, 24, 104, 42], 22);
    piece(scene, 'sun', [368, 78], [348, 60, 42, 38], 18);
    piece(scene, 'war', [192, 114], [136, 86, 116, 58], 24);
    canvasTex(scene, 'bb_tile', 22, 18, p => { p.P('#a08c74', [[2, 3], [19, 1], [21, 15], [3, 17]]); p.P('#c8b494', [[4, 4], [18, 3], [18, 7], [4, 8]]); p.P('#a8483a', [[7, 9], [16, 8], [16, 13], [7, 14]]); outline(p.c, 22, 18, EDGE); });
    chunky(scene, ['bb_fireball', 'bb_tile']);
  },
  back: 'bb8_back', body: 'bb8_body', box: B.calendar, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb8_heart',
  core: [368, 77],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { ring: ['bb8p_ring', B.ring, [326, 60], 'shatter', 11, [312, 40]], sun: ['bb8p_sun', B.sun, [368, 78], 'shatter', 11.2, [368, 50]], war: ['bb8p_war', B.war, [192, 114], 'run', 12, [172, 72]] },
  // what moves as one, then how each part attacks
  together: [],
  moves: {
    ring: { from: [[322, 96], [318, 82], [326, 108]], shot: 'bb_tile2', gap: 100, ms: 340 },
    sun: { from: [[356, 82]], shot: 'bb_fireball2', point: 1, ms: 380 }, core: { from: [[356, 78]], shot: 'bb_fireball2', point: 1, ms: 380 },
    war: { kind: 'charge', by: 48, from: [[150, 156], [190, 158], [230, 156]], tint: 0xb8a48c }
  },
  sun: { id: 'lake', from: [-0.75, -0.6], shade: [0.62, 0.70, 0.82], warm: [1.18, 0.95, 0.66], rim: [1, 0.86, 0.58], edge: [0.09, 0.09, 0.12], shadow: [1.0, 0.12] },
  glow: 0xffc040, light: 0xffe0a0, motes: 0xffe0a0, shard: 0x9a8c7c
};
