// The Steppe Storm: a wall of dust rolling over the grasslands, with three
// riders charging out of it. Timur waits at the back until another rider falls.
// The pictures are modelled and lit in Blender, then made into pixels:
// tools/blender/steppe.py and tools/blender/pixels.py.

import { part, chunky, shared, strip, stripFrames, ball, outline, count } from '../artkit.js';
import { canvasTex } from '../../fight/paint.js';
import B from './ch2boxes.js';

const DIR = 'boss/ch2/', N = B.frames;
const rider = (scene, id, at, clip, light) => part(scene, 'bb_' + id, B[id], at, strip(scene, 'bb2_' + id, B[id]), '#1a1020', light, clip, { n: count(B, id), raw: true, rad: 24, px: 2 });

export default {
  files: { bb2_back: DIR + 'back.png', bb2_storm: DIR + 'storm.png', bb2_dust: DIR + 'dust.png', bb2_heart: DIR + 'heart.png', bb2_jurchen: DIR + 'jurchen.png', bb2_seljuk: DIR + 'seljuk.png', bb2_timur: DIR + 'timur.png' },
  paint(scene) {
    shared(scene);
    stripFrames(scene, 'bb_steppe_body', 'bb2_storm', B.storm, count(B, 'storm'));
    stripFrames(scene, 'bb_steppe_dust', 'bb2_dust', B.dust, count(B, 'dust'));
    rider(scene, 'jurchen', [204, 70], [188, 50, 40, 46], '#ffe0a8');
    rider(scene, 'seljuk', [316, 72], [300, 52, 34, 46], '#ffe0a8');
    rider(scene, 'timur', [410, 66], [394, 46, 36, 46], '#ffe0a8');
    canvasTex(scene, 'bb_gust', 34, 26, p => { ball(p, 17, 13, 15, 11, ['#ffd9a0', '#e8a468', '#b86f48', '#7c4840', '#46304a']); p.P('#fff0d0', [[8, 9], [18, 5], [13, 11]]); outline(p.c, 34, 26, '#1a1020'); });
    chunky(scene, ['bb_gust', 'bb_arrow']);
  },
  back: 'bb2_back', body: 'bb_steppe_body', box: B.storm, shot: 'bb_gust2', loop: N, heart: 'bb2_heart', front: ['bb_steppe_dust', B.dust],
  core: [360, 62],
  parts: { jurchen: ['bb_jurchen', B.jurchen, [206, 78], 'run', 12, [228, 40]], seljuk: ['bb_seljuk', B.seljuk, [318, 80], 'run', 11, [296, 44]], timur: ['bb_timur', B.timur, [410, 76], 'run', 9, [436, 34]] },
  // how each rider attacks
  moves: { jurchen: { kind: 'charge', by: 46, from: [[190, 152], [215, 154], [240, 152]], tint: 0xd8a470 }, seljuk: { from: [[300, 70], [302, 72], [300, 68]], shot: 'bb_arrow2', point: 1, gap: 90, ms: 300 }, timur: { kind: 'wave', from: [[392, 140]], tint: 0xd8a470 } },
  sun: { id: 'steppe', from: [-0.86, -0.5], shade: [0.74, 0.62, 0.82], warm: [1.25, 0.88, 0.55], rim: [1, 0.74, 0.42], edge: [0.10, 0.06, 0.13], shadow: [1.15, 0.16], grass: ['#c48c4a', '#78542c', '#543824', '#9a6c38'] },
  glow: 0xffb060, light: 0xffc890, motes: 0xffc080, shard: 0xc08050
};
