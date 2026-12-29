// The Iron Admiral: an iron-plated ship giving a broadside in an Asian harbour, with a caravel, a
// harbour fort and a Dutch rival.
// Modelled and lit in Blender, then made into big pixels: tools/blender/admiral.py, ch16_px.py.

import { part, chunky, shared, strip, stripFrames, count } from '../artkit.js';
import B from './ch16boxes.js';

const DIR = 'boss/ch16/', N = B.frames, EDGE = '#141828';
const piece = (scene, id, at, clip, rad) => part(scene, 'bb16p_' + id, B[id], at, strip(scene, 'bb16_' + id, B[id]), EDGE, '#fff0c0', clip, { n: count(B, id), raw: true, rad, px: 2 });

export default {
  files: Object.fromEntries(['back', 'hulk', 'caravel', 'fort', 'dutch', 'heart'].map(n => ['bb16_' + n, DIR + n + '.png'])),
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb16_body', 'bb16_hulk', B.hulk, count(B, 'hulk'));
    piece(scene, 'caravel', [236, 128], [190, 112, 106, 34], 24);
    piece(scene, 'fort', [66, 84], [28, 60, 86, 46], 22);
    piece(scene, 'dutch', [152, 112], [122, 100, 66, 30], 22);
    chunky(scene, ['bb_bullet', 'bb_fireball']);
  },
  back: 'bb16_back', body: 'bb16_body', box: B.hulk, shot: 'bb_fireball2', loop: N, fps: [6, 6, 6], heart: 'bb16_heart',
  core: [374, 122],
  // picture, box, where it gets hit, how it goes when it breaks, depth, where its mark sits
  parts: { caravel: ['bb16p_caravel', B.caravel, [236, 128], 'fall', 12, [214, 56]], fort: ['bb16p_fort', B.fort, [66, 84], 'shatter', 4.5, [62, 54]], dutch: ['bb16p_dutch', B.dutch, [152, 112], 'run', 4.6, [158, 44]] },
  together: [],
  // how each part attacks
  moves: {
    caravel: { from: [[223, 138], [244, 139], [262, 139]], smoke: 1, gap: 90, ms: 280 },
    fort: { from: [[43, 90], [72, 90], [90, 90]], smoke: 1, gap: 90, ms: 320 },
    dutch: { from: [[146, 126], [162, 126], [180, 126]], smoke: 1, gap: 90, ms: 300 },
    core: { from: [[325, 135], [350, 136], [391, 136], [410, 135]], smoke: 1, big: 1.3, gap: 100, sound: 'explode', ms: 320 }
  },
  sun: { id: 'harbour', from: [-0.8, -0.5], shade: [0.66, 0.66, 0.80], warm: [1.16, 1.0, 0.76], rim: [1, 0.90, 0.64], edge: [0.08, 0.08, 0.14], shadow: [1.1, 0.12] },
  glow: 0xffb050, light: 0xffe0a8, motes: 0xffe8b8, shard: 0x5c6884
};
