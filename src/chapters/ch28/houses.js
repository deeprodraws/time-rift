// The ordinary houses of chapter 28: they stand where the map has a plain solid block (see wallTexture in world.js).
//   sandstone  Delhi: red brick and plaster, carved window frames, a roof terrace
//   mudwall    Accra: painted plaster under a wavy iron roof
//   cairo      Cairo: tall plaster houses with wooden lattice windows
import { brick, plaster, wood, plain, round } from '../../core/facade.js';
import { hash } from '../../core/land.js';
import { make, awning } from '../ch15/buildings.js';
import { rail } from '../ch18/buildings.js';
import { bay, washing } from '../ch5/buildings.js';

const CREAM = '#dccdb0', PANE = '#c8c0b0';
const wavy = hex => (X, Y, i, j) => plain(hash(i >> 4, 1, 7) > 0.7 ? '#a86a4c' : hex, i % 4 === 0 ? 0.85 : i % 4 === 2 ? 0.25 : 0.55)(X, Y, i, j);
export function HOUSE(kind, w, h, seed) {
  const s = seed + w + h, o = { sandstone: [['#c88a68', '#b87058', '#d0a078'][s % 3], '#b85a48', '#4a7a78'], mudwall: [['#c8a068', '#7a9a90'][s % 2], '#8a5a44', '#3f6a5a'], cairo: [['#cfb48c', '#c49c78', '#d4bfa0'][s % 3], '#9a7458', '#6a4a38'] }[kind];
  if (!o) return null;
  return make(w, h, (b, F) => {
    const top = kind === 'mudwall' ? 18 : 13, m = plaster(o[0], { worn: 0.16, seed: s, under: brick('#a8624a', 6, 4) }), n = Math.max(1, Math.floor((w - 6) / 16)), g = (w - 6) / n, q = n >> 1, fl = Math.max(0, Math.floor((F - top - 28) / 20)), at = k => Math.round(3 + g * (k + 0.5));
    b.box(2, top, w - 4, F - top, 0, m); b.box(2, F - 8, w - 4, 8, 2, brick(o[1], 7, 4));
    if (kind === 'mudwall') { b.fill(0, 6, w, 13, 9, wavy('#8c96a0'), (i, j) => i >= (12 - j) * 0.4 && i < w - (12 - j) * 0.4); b.box(0, 18, w, 2, 10, plain('#6a727c', 0.5)); } else { b.box(0, 9, w, 5, 6, plain(CREAM, 0.6)); rail(b, 1, 3, w - 2, 7, 5, kind === 'cairo' ? '#b89c78' : '#c8a080', 4); if (w > 44) { b.box(w - 18, 0, 12, 10, 2, kind === 'cairo' ? wood('#8a6a4c', 3) : round('#5a6a7a')); washing(b, 6, 10, 20, ['#c8584a', '#e0d4bc', '#4a7a9a']); } }
    for (let r = 0; r < fl; r++) { const y = top + 7 + r * 20; for (let k = 0; k < n; k++) { if (kind === 'cairo' && k === q && r === 0) bay(b, at(k) - 7, y - 1, 14, 14, '#7a5238', 7); else b.win(at(k) - 4, y, 8, 12, { frame: CREAM, panes: PANE, arch: kind === 'sandstone', shut: kind === 'mudwall' && w > 50 ? o[2] : null, lit: hash(k, r, s) > 0.6 }); } b.box(2, y + 16, w - 4, 2, 3, plain(CREAM, 0.5)); }
    for (let k = 0; k < n; k++) { const x = at(k); if (k === q) { b.door(x - 5, F - 22, 10, 21, { frame: CREAM, col: o[2], d: 2, z: 1, arch: kind !== 'mudwall' }); } else { b.win(x - 4, F - 21, 8, 11, { frame: CREAM, panes: PANE, bars: '#4a4450', lit: hash(k, 9, s) > 0.5 }); if ((k + s) % 3 === 0) awning(b, x - 7, F - 28, 14, 6, 8, ['#b84a3c', '#3f7a6a', '#c8883a'][s % 3], CREAM, 3); } } b.pot(w - 10, F, '#b8623f', '#d8586a');
  });
}
