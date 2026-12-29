// The Iron Leviathan: a huge steam warship off a tropical coast, with a fort, a machine-gun post
// and boats of settlers rowing in.
// Modelled and lit in Blender, then made into big pixels: tools/blender/leviathan.py, ch18_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch18boxes.js';

const DIR = 'boss/ch18/', N = B.frames, EDGE = '#141828';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb18p_' + id, B[id], at, strip(scene, 'bb18_' + id, B[id]), EDGE, '#fff0c8', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'hulk', 'fort', 'boats', 'gun', 'heart'].map(n => ['bb18_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb18_body', 'bb18_hulk', B.hulk, count(B, 'hulk'));
    piece(scene, 'fort', [166, 88], [112, 52, 98, 62], 22);
    piece(scene, 'boats', [196, 130], [132, 110, 136, 38], 24);
    piece(scene, 'gun', [414, 132], [362, 84, 118, 76], 24);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb18_back', body: 'bb18_body', box: B.hulk, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb18_heart',
  core: [335, 128],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { fort: ['bb18p_fort', B.fort, [166, 88], 'shatter', 4.5, [150, 56]], boats: ['bb18p_boats', B.boats, [196, 130], 'run', 12, [176, 104]], gun: ['bb18p_gun', B.gun, [414, 132], 'shatter', 12.5, [430, 80]] },
  together: [],
  // how each part attacks
  moves: {
    fort: { from: [[142, 88], [158, 88], [174, 88]], smoke: 1, gap: 90, ms: 300 },
    boats: { kind: 'charge', by: 48, from: [[145, 146], [185, 146], [225, 146]], tint: 0xe4f0f4 },
    gun: { from: [[372, 119], [372, 121], [372, 119], [372, 121], [372, 120]], shot: 'bb_bullet2', point: 1, gap: 80, ms: 200, sound: 'boom' },
    core: { from: [[232, 84]], smoke: 1, big: 1.7, sound: 'explode', ms: 340 }
  },
  sun: { id: 'lagoon', from: [-0.8, -0.5], shade: [0.66, 0.70, 0.82], warm: [1.16, 1.0, 0.80], rim: [1, 0.90, 0.68], edge: [0.08, 0.08, 0.14], shadow: [1.1, 0.12] },
  glow: 0xffa850, light: 0xffe0b0, motes: 0xfff0d0, shard: 0x3c4860
};
