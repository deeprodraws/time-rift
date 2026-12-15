// The people of chapter 2's cutscenes, around 1200: sailors, traders and scholars of the
// Indian Ocean, an examiner and craftsmen of Song China, riders of the steppe, and three
// close ups. Built with dress() from ch1people.js and closeup.js. Original art in code.

import { rect, poly, oval, blob, curve, stroke, onto, mix, rnd } from '../core/anime.js';
import { INK } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { HERO_W, HERO_H, part, rim } from './heroes.js';
import { CX, PD, dress, hairdo, beard, hat96, handAt, rimAny, hangArm, once } from './ch1people.js';
import { tones, sheetOf, bigHead, fullBeard, strands } from './closeup.js';
import { paintHorse, horseBob, SADDLE } from './ch2parts.js';

const cutOut = (p, pts) => { p.globalCompositeOperation = 'destination-out'; poly(p, '#000', pts); p.globalCompositeOperation = 'source-over'; };
import { cloth } from './heroes.js';
// an open coat worn over a robe: cut away down the front
const coat = (base, dark, light, hem, y1 = 97) => (c, d, ph) => part(c, p => { cloth(p, { y0: 44, y1, w0: 13, w1: 18, waist: 3, wind: d * 2, phase: ph + 0.6, base, dark, light, hem, folds: 4 }); cutOut(p, PD(d, [[3, 46], [8, 46], [13, 104], [2, 104]])); });
const book = (cover, edge) => (c, d, ph, n, f) => part(c, p => {
  const x = (n[0] + f[0]) / 2 + d, y = (n[1] + f[1]) / 2 - 2;
  poly(p, cover, [[x - 12, y - 4], [x, y], [x + 12, y - 4], [x + 12, y + 6], [x, y + 10], [x - 12, y + 6]]);
  poly(p, '#fff6e0', [[x - 10, y - 7], [x, y - 3], [x + 10, y - 7], [x + 10, y - 2], [x, y + 2], [x - 10, y - 2]]);
  onto(p, () => { stroke(p, '#c8b090', [[x, y - 3], [x, y + 2]], 1); for (const a of [-8, -5, 3, 6]) stroke(p, '#6c5060', [[x + a, y - 5 + Math.abs(a) * -0.1], [x + a + 2, y - 5]], 1); stroke(p, edge, [[x - 12, y + 5], [x, y + 9], [x + 12, y + 5]], 1); });
});

// ================================================================ the Indian Ocean

// act: haul (both hands on a rope), sit (on deck, watching), look
export function sailor(c, dir, ph, act) {
  const g = Math.sin(ph), A1 = { col: '#3f78b0', hi: '#74acd8', cuff: '#f0d8a0' }, A2 = { col: '#2c5888', hi: '#4c80b0', cuff: '#c8a868' };
  dress(c, dir, ph, {
    pose: act === 'haul' ? 'brace' : act === 'sit' ? 'sit' : 'stand', lean: act === 'haul' ? -3 - Math.round(g) : 0,
    leg: { col: '#e8dcc4', hi: '#fff8e8', boot: '#9c6440', cuff: '#c8a878' }, top: ['#3f78b0', '#2c5484'], skin: '#a86c44', shade: '#7c4a30', iris: '#2c1810', brow: '#1c1014', lip: '#84382c',
    far: act === 'haul' ? { ...A2, to: [33, 48], hand: 'fist' } : act === 'sit' ? { ...A2, to: [20, 74], hand: 'grip' } : { ...A2, to: [20, 70], hand: 'open' },
    near: act === 'haul' ? { ...A1, to: [19, 56], hand: 'fist' } : act === 'sit' ? { ...A1, to: [10, 74], hand: 'grip' } : { ...A1, to: [-4, 83], hand: 'hang' },
    skirt: { y0: 66, y1: act === 'sit' ? 80 : 90, w0: 11, w1: 14, base: '#3f78b0', dark: '#2c5484', light: '#74acd8', hem: '#f0d8a0' }, belt: '#c8343c', smile: act !== 'haul',
    mid: (u, d) => part(u, p => { poly(p, '#c8343c', PD(d, [[-8, 70], [-3, 70], [-4, 84], [-9, 82]])); rect(p, '#f0d060', CX - d * 6 - 3, 80, 6, 1); }),
    collar: u => stroke(u, '#f0d8a0', [[CX - 6, 43], [CX, 47], [CX + 6, 43]], 1),
    hair: hairdo.short('#1c1418'), hat: hat96.turban('#d8483c', '#f4d060', true),
    hold: act === 'haul' ? (u, d, p2, n, f) => { const L = [[n[0] - d * 13, n[1] + 8], n, f, [f[0] + d * 13, f[1] - 8]]; stroke(u, INK, L, 4); stroke(u, '#d8b878', L, 2); } : undefined
  });
}

// act: talk (peppercorns in his palm), read (sitting with a book), want (reaching for the silk), walk
export function trader(c, dir, ph, act) {
  const g = Math.sin(ph), A1 = { col: '#2f8470', hi: '#68b898', cuff: '#f4d060', wide: 7 }, A2 = { col: '#226050', hi: '#3c8470', cuff: '#c8a040', wide: 7 };
  dress(c, dir, ph, {
    pose: act === 'read' ? 'perch' : 'stand', robe: true, leg: { col: '#e0d0b8', hi: '#fff4dc', boot: '#6c3830', cuff: '#a85840' }, skin: '#b87c50', shade: '#8c5838', iris: '#3a2010', brow: '#1c1014', lip: '#8c3834',
    far: act === 'read' ? { ...A2, to: [26, 62], hand: 'grip' } : act === 'want' ? { ...A2, to: [35, 58 + g], hand: 'grip' } : { ...A2, to: [28, 60 - g * 2], hand: 'open' },
    near: act === 'read' ? { ...A1, to: [13, 64], hand: 'grip' } : { ...A1, to: [-4, 83], hand: 'hang' },
    mid0: u => part(u, p => cloth(p, { y0: 45, y1: act === 'read' ? 92 : 103, w0: 12, w1: 15, waist: 3, wind: dir * 2, phase: ph, base: '#f4e8d0', dark: '#ccb498', light: '#ffffff', hem: '#c8403c', trim: '#c8403c' })),
    mid: (u, d) => { coat('#2f8470', '#1c5c50', '#68b898', '#f4d060', act === 'read' ? 90 : 97)(u, d, ph); part(u, p => { rect(p, '#e8a83c', CX - 11, 64, 22, 5); rect(p, '#fff0a0', CX - 11, 64, 22, 1); }); },
    beard: beard('#2c1c24', 0), hat: hat96.turban('#f8f0dc', '#c8922c', true), talk: act === 'talk' && Math.sin(ph * 2) > 0.1, hold: act === 'read' ? book('#2c7054', '#f4d060') : undefined,
    front: act === 'talk' ? (u, d, p2, n, f) => part(u, p => { const [x, y] = [f[0] + d, f[1] - 3]; oval(p, '#54342c', x, y, 4, 2.6); for (let i = 0; i < 5; i++) rect(p, i % 2 ? '#9c6c50' : '#2c1814', x - 3 + i * 1.5, y - 2 + i % 2, 1, 1); }) : undefined
  });
}

// act: read (sitting with a book), teach (writing on a board in front of him)
export function scholar(c, dir, ph, act) {
  const g = Math.sin(ph), teach = act === 'teach', A1 = { col: '#e4d4bc', hi: '#fffaf0', cuff: '#3c6ca0', wide: 7 }, A2 = { col: '#bca890', hi: '#d8c8b0', cuff: '#2c5080', wide: 7 };
  dress(c, dir, ph, {
    pose: teach ? 'stand' : 'perch', robe: true, leg: { col: '#8a6c58', hi: '#b09078', boot: '#5c3428', cuff: '#c8985c' }, skin: '#c88c60', shade: '#9c6444', iris: '#3a2418', brow: '#8c8488', lip: '#8c3c38',
    far: teach ? { ...A2, to: [30, 44 + g * 3], hand: 'pinch' } : { ...A2, to: [26, 63], hand: 'grip' }, near: teach ? { ...A1, to: [14, 66], hand: 'grip' } : { ...A1, to: [13, 65], hand: 'grip' },
    skirt: { y0: 45, y1: teach ? 104 : 92, w0: 12, w1: 17, waist: 3, base: '#ece0cc', dark: '#bca48c', light: '#ffffff', hem: '#3c6ca0', trim: '#e8b84a', folds: 4 }, belt: '#7a3c58',
    mid: (u, d) => part(u, p => { poly(p, '#3c6ca0', PD(d, [[-12, 45], [-6, 43], [-1, 60], [-2, 94], [-8, 94], [-8, 62]])); onto(p, () => { stroke(p, '#80b0d8', PD(d, [[-9, 46], [-4, 62], [-5, 92]]), 1); stroke(p, '#f4d060', PD(d, [[-9, 91], [-1, 91]]), 1); }); }),
    beard: beard('#c8c0c4'), hat: hat96.turban('#fbf6ea', '#2c5aa0', false), talk: teach && Math.sin(ph * 2) > 0.1, hold: teach ? (u, d, p2, n) => part(u, p => { const x = n[0] + d * 2, y = n[1]; poly(p, '#7a3c58', [[x - 5, y - 9], [x + 6, y - 9], [x + 6, y + 3], [x - 5, y + 3]]); rect(p, '#f4d060', x - 5, y - 7, 11, 1); rect(p, '#fff6e0', x + (d > 0 ? 5 : -5), y - 8, 1, 10); }) : book('#8c2c40', '#f4d060')
  });
  if (teach) { const p = handAt(dir, 'far', [30, 44 + g * 3]); rect(c, '#ffffff', p[0] + dir * 4 - 1, p[1] - 2, 3, 2); }
}

// ================================================================ Song China

const SONG = { skin: '#ecb488', shade: '#c4845c', iris: '#2c1810', brow: '#1c1418', lip: '#a84840' };
const crossed = (col, under = '#fffaf0') => u => part(u, p => { stroke(p, col, [[CX - 8, 43], [CX + 2, 55]], 4); stroke(p, col, [[CX + 8, 43], [CX - 2, 55]], 4); stroke(p, under, [[CX - 4, 42], [CX + 1, 48]], 2); stroke(p, under, [[CX + 4, 42], [CX, 48]], 2); });

// An examining official: red round collared robe, a black cap with two long stiff wings.
export function examiner(c, dir, ph, act) {
  const A1 = { col: '#c83440', hi: '#f07068', cuff: '#f4ecd8', wide: 9 }, A2 = { col: '#942838', hi: '#b84048', cuff: '#c8bcac', wide: 9 };
  dress(c, dir, ph, {
    ...SONG, pose: act === 'walk' ? 'walk' : 'stand', robe: true, leg: { col: '#f0e8dc', hi: '#ffffff', boot: '#241c2c', cuff: '#54485c' },
    far: { ...A2, to: [25, 62], hand: 'grip' }, near: { ...A1, to: [15, 64], hand: 'grip' },
    skirt: { y0: 44, y1: 103, w0: 13, w1: 17, waist: 2, base: '#c83440', dark: '#8c2034', light: '#f07068', hem: '#6c1830', folds: 4 }, belt: '#241c2c', buckle: '#f4d060',
    mid: u => { for (let i = -9; i < 10; i += 6) rect(u, '#f4d060', CX + i, 67, 2, 3); },
    collar: u => part(u, p => { stroke(p, '#fffaf0', curve([[CX - 7, 42], [CX, 46], [CX + 7, 42]]), 2); stroke(p, '#8c2034', curve([[CX - 8, 44], [CX, 48], [CX + 8, 44]]), 1); }),
    beard: (u, d) => { part(u, p => blob(p, '#3c3440', PD(d, [[6, 41], [12, 39], [13, 44], [10, 55], [7, 50]]))); stroke(u, '#3c3440', PD(d, [[6, 36], [11, 34], [16, 38]]), 1); },
    hair: hairdo.short('#1c1620'),
    hold: (u, d, p2, n, f) => part(u, p => { const x = (n[0] + f[0]) / 2, y = n[1] - 1; poly(p, '#f8ecd0', [[x - 11, y - 3], [x + 11, y - 3], [x + 11, y + 4], [x - 11, y + 4]]); oval(p, '#b83c34', x - 11, y, 2, 4); oval(p, '#b83c34', x + 11, y, 2, 4); rect(p, '#b83c34', x - 1, y - 3, 2, 7); }),
    hat: (u, d) => { part(u, p => { poly(p, '#2c2434', [[CX - 40, 18], [CX - 12, 15], [CX - 12, 19], [CX - 40, 22]]); poly(p, '#2c2434', [[CX + 40, 18], [CX + 12, 15], [CX + 12, 19], [CX + 40, 22]]); rect(p, '#6c607c', CX - 38, 18, 24, 1); rect(p, '#6c607c', CX + 14, 18, 24, 1); }); part(u, p => { poly(p, '#1c1824', [[CX - 14, 22], [CX - 14, 10], [CX - 10, 2], [CX + 9, 2], [CX + 12, 10], [CX + 15, 13], [CX + 15, 21], [CX, 18]]); onto(p, () => { stroke(p, '#6c607c', PD(d, [[2, 4], [8, 5], [10, 11]]), 2, 1); stroke(p, '#4c4258', [[CX - 14, 12], [CX + 14, 12]], 1); }); }); }
  });
}

// act: dip (lifting a bamboo screen from the vat)
export function papermaker(c, dir, ph) {
  const up = Math.round((1 - Math.sin(ph)) * 5), A1 = { col: '#7c9468', hi: '#b0c890', cuff: '#e8e0c0', wide: 6 }, A2 = { col: '#5c7050', hi: '#7c9468', cuff: '#b8b090', wide: 6 };
  dress(c, dir, ph, {
    ...SONG, lean: 2, leg: { col: '#6c5c54', hi: '#947c6c', boot: '#3c2c30', cuff: '#c8b898' }, top: ['#7c9468', '#54684c'],
    far: { ...A2, to: [33, 68 - up], hand: 'grip' }, near: { ...A1, to: [20, 70 - up], hand: 'grip' }, farOver: true,
    skirt: { y0: 66, y1: 88, w0: 11, w1: 15, base: '#7c9468', dark: '#54684c', light: '#b0c890', hem: '#3c4c40' }, belt: '#4c3c44', mid: u => part(u, p => { poly(p, '#e8dcc0', [[CX - 8, 68], [CX + 8, 68], [CX + 10, 92], [CX - 9, 92]]); onto(p, () => { rect(p, '#c0ac94', CX + 3, 68, 2, 26); rect(p, '#c0ac94', CX - 5, 72, 1, 22); }); }),
    collar: crossed('#3c4c40'), hair: hairdo.topknot('#1c1620'),
    hold: (u, d, p2, n, f) => part(u, p => {
      const a = [n[0] - d * 5, n[1] - 1], b = [f[0] + d * 12, f[1] - 1], y = (a[1] + b[1]) / 2;
      poly(p, '#b88848', [[a[0], y - 2], [b[0], y - 2], [b[0], y + 4], [a[0], y + 4]]); onto(p, () => { rect(p, '#fffaf0', Math.min(a[0], b[0]) + 2, y - 2, 26, 2); for (let i = 0; i < 9; i++) rect(p, '#7c5028', Math.min(a[0], b[0]) + 2 + i * 3, y + 1, 1, 2); });
      for (let i = 0; i < 4; i++) rect(p, '#b8e0ec', Math.min(a[0], b[0]) + 5 + i * 7, y + 6 + ((ph * 3 + i * 3) % 6), 1, 3);
    })
  });
}

// Sets clay type into an iron frame.
export function printer(c, dir, ph) {
  const g = Math.sin(ph), A1 = { col: '#5c6ca0', hi: '#94a8d8', cuff: '#f4ecd8', wide: 8 }, A2 = { col: '#445078', hi: '#5c6ca0', cuff: '#c8bcac', wide: 8 };
  dress(c, dir, ph, {
    ...SONG, robe: true, leg: { col: '#3c3850', hi: '#5c5478', boot: '#241c2c', cuff: '#6c607c' }, lean: 1,
    far: { ...A2, to: [30, 67], hand: 'grip' }, near: { ...A1, to: [22 + g * 3, 60 + Math.abs(g) * 4], hand: 'pinch' },
    skirt: { y0: 45, y1: 103, w0: 12, w1: 16, waist: 3, base: '#5c6ca0', dark: '#3c4874', light: '#94a8d8', hem: '#2c3458', folds: 4 }, belt: '#c8a050', collar: crossed('#2c3458'),
    hair: hairdo.short('#1c1620'), hat: hat96.softcap('#2c2434'), beard: (u, d) => stroke(u, '#2c2430', PD(d, [[7, 35], [11, 34], [15, 36]]), 1),
    front: (u, d, p2, n) => part(u, p => { rect(p, '#d88c58', n[0] + d * 4 - 2, n[1] + 2, 4, 4); rect(p, '#ffc898', n[0] + d * 4 - 2, n[1] + 2, 4, 1); })
  });
}

// ================================================================ the steppe

const MONGOL = { skin: '#d49a6c', shade: '#a46c48', iris: '#2c1810', brow: '#1c1216', lip: '#94403a' };
const stache = (u, d) => { stroke(u, '#1c1216', PD(d, [[5, 39], [8, 35], [11, 34], [14, 35], [15, 38]]), 1); part(u, p => blob(p, '#1c1216', PD(d, [[8, 41], [12, 39], [12, 44], [10, 48]]))); };
const helm = (steel, plume) => (c, dir, ph) => part(c, p => {
  stroke(p, plume, curve([[CX, 4], [CX - dir * 6, -1 + Math.sin(ph)], [CX - dir * 14, 6 + Math.sin(ph) * 2]]), 4, 2);
  blob(p, '#5c4438', PD(dir, [[-14, 18], [-16, 36], [-8, 42], [-2, 36], [-3, 22]]));
  poly(p, steel, [[CX - 15, 20], [CX - 13, 12], [CX - 3, 5], [CX - 1, 1], [CX + 1, 1], [CX + 3, 5], [CX + 13, 12], [CX + 15, 20]]);
  onto(p, () => { poly(p, mix(steel, '#2a1440', 0.4), PD(-dir, [[0, 0], [18, 0], [18, 21], [3, 21]])); stroke(p, '#ffffff', PD(dir, [[3, 6], [9, 14]]), 2, 1); stroke(p, '#e8b840', [[CX - 16, 19], [CX + 16, 19]], 3); for (const a of [-12, -6, 0, 6, 12]) rect(p, '#8c5c20', CX + a, 18, 1, 2); for (let y = 24; y < 40; y += 4) stroke(p, '#8c6c58', PD(dir, [[-15, y], [-4, y]]), 1); });
});
// a coat of small plates laced in rows
const plates = (col, lace) => u => part(u, p => {
  poly(p, col, [[CX - 13, 45], [CX - 5, 43], [CX + 5, 43], [CX + 13, 45], [CX + 11, 66], [CX - 11, 66]]);
  onto(p, () => { for (let y = 47; y < 66; y += 4) { stroke(p, lace, [[CX - 14, y], [CX + 14, y]], 1); for (let x = CX - 13 + (y % 8 ? 0 : 2); x < CX + 14; x += 4) { rect(p, mix(col, '#1c1030', 0.4), x, y + 1, 1, 3); rect(p, mix(col, '#fff0d8', 0.4), x + 1, y + 1, 1, 1); } } });
});

// who(deel colours): act ride (reins in one hand, lance in the other), guard (standing with a spear), pole
export const mongol = (deel, armour) => (c, dir, ph, act) => {
  const dark = mix(deel, '#1c1030', 0.4), light = mix(deel, '#ffe0c0', 0.35), A1 = { col: deel, hi: light, cuff: '#e8b040', wide: 6 }, A2 = { col: dark, hi: deel, cuff: '#b08030', wide: 6 }, ride = act === 'ride';
  const shaft = (u, d, p2, f) => { const x = f[0]; stroke(u, INK, [[x, 10], [x, 112]], 4); stroke(u, '#a87848', [[x, 14], [x, 112]], 2); part(u, p => { poly(p, '#d0d8e8', [[x - 4, 14], [x, 1], [x + 4, 14]]); rect(p, '#d8383c', x - 2, 14, 5, 3); stroke(p, '#d8383c', [[x - d * 2, 17], [x - d * 6, 25 + Math.sin(p2) * 2]], 3, 1); }); };
  dress(c, dir, ph, {
    ...MONGOL, pose: ride ? 'ride' : 'stand', dy: 0, leg: { col: '#5c4438', hi: '#8c6c54', boot: '#3c2820', cuff: '#c8a060' }, top: [deel, dark],
    far: { ...A2, to: ride ? [27, 52] : [27, 60], hand: 'fist' }, near: ride ? { ...A1, to: [19, 67], hand: 'fist' } : { ...A1, to: [-4, 83], hand: 'hang' },
    skirt: { y0: 66, y1: ride ? 90 : 99, w0: 11, w1: ride ? 14 : 16, base: deel, dark, light, hem: '#e8b040', folds: ride ? 2 : 3 }, belt: '#e89838', buckle: '#fff0a0', smile: false,
    mid: (u, d) => { if (armour) plates('#8c8494', '#c83c3c')(u); else part(u, p => { stroke(p, '#e8b040', PD(d, [[-6, 43], [8, 50], [9, 64]]), 2); }); part(u, p => { poly(p, '#7c4a30', PD(d, [[-12, 66], [-5, 68], [-9, 88], [-17, 84]])); onto(p, () => { stroke(p, '#c88c50', PD(d, [[-11, 70], [-14, 84]]), 1); oval(p, '#e8b040', CX - d * 11, 75, 2, 2); }); }); if (ride) stroke(u, '#d8b878', curve(PD(d, [[-8, 68], [-17, 58], [-15, 46]])), 2); },
    beard: stache, hair: hairdo.short('#1c1418'), hat: armour ? helm('#a8acc0', '#d83c3c') : hat96.fur('#6c4c38', '#c03838'), holdFar: ride ? undefined : act === 'pole' ? (u, d, p2, f) => { const L = [[f[0] - d * 4, 112], f, [f[0] + d * 5, 2]]; stroke(u, INK, L, 4); stroke(u, '#b08850', L, 2); } : shaft
  });
};

// Someone of hero size on a steppe horse, 210 x 184, hooves at (96, 176).
export const RIDE = { w: 210, h: 184, x: 92, y: 176 };
export function mounted(A, name, deel, armour, dir, frame, o = {}) {
  const run = o.run !== false;
  return A.bake(`c2_mounted_${name}_${dir}_${run}_${frame}`, RIDE.w, RIDE.h, c => {
    if (dir < 0) { c.translate(RIDE.w, 0); c.scale(-1, 1); }
    const k = document.createElement('canvas'); k.width = RIDE.w; k.height = RIDE.h;
    const g = k.getContext('2d', { willReadFrequently: true }), ph = frame / 8 * Math.PI * 2, s = 1.12, X = RIDE.x, Y = RIDE.y;
    const ox = X + Math.round(SADDLE[0] * s) - CX, oy = Y - Math.round((SADDLE[1] + (run ? horseBob(ph) : 0)) * s) - 80;
    paintHorse(g, X, Y, s, run ? ph : null, { ...o, sway: Math.sin(ph) * 1.5 });
    const f = handAt(1, 'far', [27, 52]), n = handAt(1, 'near', [19, 67]), L = [[ox + f[0] - 12, oy + f[1] + 44], [ox + f[0], oy + f[1]], [ox + f[0] + 15, oy + f[1] - 56]];
    if (o.lance !== false) {
      stroke(g, INK, L, 4); stroke(g, '#b08050', L, 2); layer(g, q => { const [lx, ly] = L[2]; poly(q, '#dce4f4', [[lx - 4, ly + 4], [lx + 4, ly - 14], [lx + 5, ly + 5]]); poly(q, '#d8383c', [[lx - 2, ly + 8], [lx - 24, ly + 8 + Math.sin(ph) * 3], [lx - 14, ly + 14], [lx - 25, ly + 20 + Math.sin(ph) * 3], [lx - 4, ly + 20]]); }, INK, RIDE.w, RIDE.h);
    }
    const mouth = [X + 47 * s, Y - (69 + (run ? horseBob(ph) : 0)) * s], hand = [ox + n[0], oy + n[1]], rein = curve([hand, [(hand[0] + mouth[0]) / 2, (hand[1] + mouth[1]) / 2 + 5], mouth]);
    stroke(g, INK, rein, 3); stroke(g, '#b06840', rein, 1);
    const r = document.createElement('canvas'); r.width = HERO_W; r.height = HERO_H; mongol(deel, armour)(r.getContext('2d', { willReadFrequently: true }), 1, ph, 'ride');
    g.drawImage(r, ox, oy); rimAny(g, o.light ?? '#ffc890', RIDE.w, RIDE.h, o.from ?? 1);
    c.drawImage(k, 0, 0);
  });
}

// ================================================================ close ups, 250 x 264, painted facing right

function bigTurban(sheet, col, band, jewel) {
  const lo = mix(col, '#4c2c58', 0.35), hi = mix(col, '#ffffff', 0.6);
  sheet(g => { poly(g, col, curve([[60, 52], [48, 70], [40, 104], [34, 132], [50, 140], [58, 112], [66, 80]], true)); onto(g, () => strands(g, [lo, hi], [[[58, 62], [48, 92], [42, 130]], [[62, 68], [54, 98], [48, 132]]], 2, 1)); });
  sheet(g => {
    poly(g, col, curve([[54, 62], [48, 42], [58, 22], [82, 10], [108, 11], [128, 24], [133, 42], [127, 56], [106, 48], [84, 49], [66, 60]], true));
    onto(g, () => {
      poly(g, lo, curve([[44, 66], [44, 34], [60, 18], [74, 16], [62, 36], [66, 64]], true));
      for (const l of [[[52, 52], [78, 30], [124, 26]], [[58, 60], [86, 40], [130, 40]], [[58, 30], [84, 18], [112, 14]], [[66, 22], [96, 34], [130, 52]]]) { stroke(g, lo, curve(l), 2, 1); stroke(g, hi, curve(l.map(([a, b]) => [a, b - 3])), 2, 1); }
      stroke(g, band, curve([[52, 64], [76, 49], [104, 46], [130, 56]]), 6); stroke(g, mix(band, '#fff0d0', 0.5), curve([[52, 62], [76, 47], [104, 44], [130, 54]]), 1);
    });
    if (jewel) { oval(g, '#e8b840', 112, 30, 6, 7); oval(g, jewel, 112, 30, 4, 5); rect(g, '#ffffff', 110, 27, 2, 2); }
  });
}

// The dhow's captain at his post, arms down in a long red coat over a white robe.
const CT = tones('#a86c44', '#784630', '#d89c6c');
export function captainBig(A, [talk, blink, sway], light = '#ffe0a0') {
  return A.bake(`c2_captain_${talk}${blink}${light.slice(1)}`, 250, 264, c => {
    const sheet = sheetOf(c, 250, 264), r = '#a8404c', d = '#6c2440', l = '#e07c70', gold = '#f0c050';
    once(c, 'captain', 250, 264, c => {      // the body never changes with the face, so it is painted one time
    const sheet = sheetOf(c, 250, 264);
    sheet(g => {
      poly(g, r, curve([[2, 270], [8, 196], [18, 156], [44, 130], [78, 115], [114, 115], [146, 126], [166, 150], [174, 196], [178, 270]], true));
      onto(g, () => {
        poly(g, d, [[0, 150], [30, 132], [20, 190], [24, 270], [0, 270]]);
        for (let y = 142, j = 0; y < 270; y += 17, j++) for (let x = 20 + (j % 2) * 10; x < 182; x += 20) { rect(g, '#c8604c', x, y - 3, 1, 7); rect(g, '#c8604c', x - 3, y, 7, 1); rect(g, gold, x, y, 1, 1); }       // small stars woven in the silk
        poly(g, '#f4e8d0', curve([[92, 112], [122, 112], [136, 150], [140, 200], [144, 270], [98, 270], [104, 200], [102, 156]], true));                 // white robe under the coat
        for (const x of [112, 125]) stroke(g, '#ccb498', curve([[x - 2, 134], [x + 3, 170], [x + 2, 230]]), 3, 1);
        stroke(g, '#7c5420', [[96, 200], [146, 197]], 15); stroke(g, '#2c7c8c', [[96, 200], [146, 197]], 13); stroke(g, '#80c8c8', [[96, 195], [146, 192]], 1); for (let x = 102; x < 146; x += 8) { rect(g, gold, x, 198, 3, 3); rect(g, '#1c5464', x + 4, 194, 1, 12); }        // a striped sash
        for (const e of [[[88, 114], [100, 156], [102, 200], [97, 268]], [[126, 114], [140, 150], [143, 200], [148, 268]]]) { stroke(g, '#7c5420', curve(e), 9); stroke(g, gold, curve(e), 7); curve(e).forEach(([x, y], i) => { if (i % 3 === 1) poly(g, '#a83040', [[x, y - 2], [x + 2, y], [x, y + 2], [x - 2, y]]); }); }
        for (const p of [[[158, 150], [162, 196], [160, 264]]]) { stroke(g, d, curve(p), 4, 2); stroke(g, l, curve(p.map(([x, y]) => [x + 4, y])), 1); }
        stroke(g, l, curve([[150, 134], [164, 162], [168, 220]]), 3, 1);
      });
    });
    hangArm(c, 64, 150, d, l, { w: 46 });
    onto(c, () => {        // a band of woven writing round the arm, the mark of a rich man
      const band = curve([[10, 170], [26, 181], [46, 183], [65, 174]]);
      stroke(c, gold, band, 17); stroke(c, '#1c3c54', band, 13); band.forEach(([x, y], i) => { if (i % 2 && i < band.length - 1) { rect(c, '#fff0b0', x, y - 3, 1, 6); rect(c, '#fff0b0', x, y + 2, 4, 1); if (i % 4 === 1) rect(c, '#fff0b0', x + 2, y - 1, 1, 3); } });
    });
    });
    bigHead(c, sheet, { t: CT, blink, look: [2.2, -0.4], iris: '#4a2c14', brow: '#2c1c1c', browW: 5, earring: '#f0c050', old: 1 });
    fullBeard(c, sheet, { col: '#34241f', hi: '#7c5c50', lo: '#180e14', talk, long: 8, lip: '#9c5040' });
    bigTurban(sheet, '#f0e4cc', '#3c74b0', '#2c9c84');
    rimAny(c, light, 250, 264, 1);
  });
}

// A candidate in the examination hall, reading what he has written. His arms are down and
// his wide sleeves fall in folds. His desk stands in front of him.
const ST = tones('#f0bc90', '#c88c68', '#ffe0bc');
export function candidateBig(A, [talk, blink]) {
  return A.bake(`c2_cand_${blink}`, 250, 264, c => {
    const sheet = sheetOf(c, 250, 264), b = '#6c94c0', d = '#3c5c8c', l = '#a8ccec', navy = '#243458';
    once(c, 'candidate', 250, 264, c => {      // the body never changes with the face, so it is painted one time
    const sheet = sheetOf(c, 250, 264);
    sheet(g => { stroke(g, '#1c1620', curve([[66, 60], [50, 86], [44, 122]]), 9, 6); stroke(g, '#1c1620', curve([[70, 64], [62, 92], [58, 126]]), 8, 5); onto(g, () => stroke(g, '#584c68', curve([[62, 66], [50, 92], [46, 118]]), 1)); });   // the tails of his cap
    sheet(g => {           // the far sleeve, falling on the other side of him
      poly(g, '#5478a8', curve([[124, 124], [146, 128], [164, 152], [174, 196], [182, 270], [138, 270], [136, 190]], true));
      onto(g, () => { for (const p of [[[150, 140], [158, 190], [152, 264]], [[162, 156], [170, 200], [170, 264]]]) { stroke(g, '#2c4470', curve(p), 4, 3); stroke(g, b, curve(p.map(([x, y]) => [x + 4, y])), 2, 1); } });
    });
    sheet(g => {
      poly(g, b, curve([[26, 270], [30, 170], [48, 134], [78, 116], [112, 116], [136, 126], [150, 156], [156, 270]], true));
      onto(g, () => {
        for (const p of [[[98, 178], [102, 206], [96, 264]], [[120, 176], [126, 206], [120, 264]], [[142, 150], [146, 200], [142, 264]]]) { stroke(g, d, curve(p), 5, 2); stroke(g, l, curve(p.map(([x, y]) => [x + 4, y])), 2, 1); }
        for (let y = 148, j = 0; y < 270; y += 20, j++) for (let x = 84 + (j % 2) * 13; x < 152; x += 26) { oval(g, '#8cb0d8', x, y, 4, 3); oval(g, b, x, y + 1, 2, 1.4); }             // cloud scrolls in the weave
        stroke(g, '#fffaf0', curve([[72, 112], [90, 134], [104, 152]]), 13); stroke(g, navy, curve([[64, 114], [88, 146], [112, 176], [118, 270]]), 10); stroke(g, '#4c6498', curve([[61, 115], [85, 147], [109, 177], [115, 268]]), 1);
        stroke(g, '#fffaf0', curve([[120, 112], [112, 132], [100, 150]]), 8); stroke(g, navy, curve([[128, 114], [120, 136], [104, 160]]), 9);
        stroke(g, '#1c2440', [[60, 200], [156, 198]], 13); stroke(g, '#4c6498', [[60, 195], [156, 193]], 1); rect(g, '#e8dcc0', 124, 194, 11, 9); rect(g, '#8cc4a8', 126, 196, 7, 5);       // a dark sash with a jade plate
      });
    });
    sheet(g => {           // the near sleeve, as wide as a sail, from shoulder to lap
      poly(g, b, curve([[58, 130], [70, 148], [78, 186], [92, 226], [98, 270], [-8, 270], [2, 214], [12, 166], [30, 138]], true));
      onto(g, () => {
        poly(g, d, curve([[-10, 180], [14, 160], [10, 220], [14, 270], [-10, 270]], true));
        for (const p of [[[46, 146], [34, 190], [26, 266]], [[56, 148], [52, 196], [48, 266]], [[64, 156], [68, 200], [72, 266]]]) { stroke(g, d, curve(p), 4, 7); stroke(g, l, curve(p.map(([x, y]) => [x + 5, y])), 2, 2); }
        for (const p of [[[74, 184], [58, 194], [40, 190]], [[78, 197], [62, 205], [48, 203]]]) stroke(g, d, curve(p), 3, 1);          // where the elbow bends inside it
        stroke(g, l, curve([[34, 142], [20, 166], [14, 200]]), 3, 1);
      });
    });
    onto(c, () => { const q = [[40, 135], [50, 133], [58, 135]]; stroke(c, b, q, 5); stroke(c, l, q.map(([x, y]) => [x - 2, y - 1]), 1); });     // sleeve and robe are one garment at the shoulder
    });
    bigHead(c, sheet, { t: ST, blink, look: [1.6, 3], iris: '#2c1810', brow: '#1c1620', browW: 3, jaw: 'soft', nose: 0, lip: '#b8584c', mood: 'grave', stern: 1, blush: 0.22, eye: 5.6 });
    sheet(g => { poly(g, '#1c1620', curve([[64, 52], [74, 46], [80, 58], [76, 74], [70, 84], [64, 70]], true)); });                  // hair at the temple
    sheet(g => {         // the soft black cap, two low crowns and a band
      poly(g, '#2c2438', curve([[56, 60], [50, 34], [60, 12], [84, 4], [104, 10], [108, 24], [122, 34], [125, 50], [104, 44], [78, 46]], true));
      onto(g, () => { poly(g, '#141018', [[46, 66], [46, 20], [64, 12], [60, 40], [68, 62]]); stroke(g, '#6c5f84', curve([[74, 12], [90, 10], [102, 18]]), 4, 1); stroke(g, '#141018', curve([[62, 32], [86, 26], [110, 28]]), 3, 1); stroke(g, '#54486c', curve([[90, 32], [110, 32], [120, 42]]), 3, 1); stroke(g, '#54486c', curve([[56, 60], [78, 47], [104, 45], [125, 52]]), 3); });
    });
    rimAny(c, '#fff0d0', 250, 264, 1);
  });
}

// A leader of the steppe in silk and sable, arms down. Baked flipped, so he looks left.
const MT = tones('#cc9064', '#985e40', '#f0bc8c');
export function khanBig(A, [talk, blink, sway]) {
  return A.bake(`c2_khan_${talk}${blink}`, 250, 264, out => {
    const k = document.createElement('canvas'); k.width = 250; k.height = 264;
    const c = k.getContext('2d', { willReadFrequently: true });
    const sheet = sheetOf(c, 250, 264), b = '#34548c', d = '#1c2c5c', l = '#6c94c8', gold = '#f0c050';
    const SABLE = ['#a07c60', '#3c2824', '#c8a080', '#54382e'];
    once(c, 'khan', 250, 264, c => {      // the body never changes with the face, so it is painted one time
    const sheet = sheetOf(c, 250, 264);
    for (const [x, q] of [[62, 0], [54, 3]]) sheet(g => { for (let i = 0; i < 7; i++) oval(g, i % 2 ? '#34242c' : '#1c1218', x - i * 0.8 + (i % 2 ? 2 : -2), 88 + q + i * 8, 6, 5.5); rect(g, '#d8383c', x - 12, 141 + q, 13, 4); });        // looped braids
    sheet(g => {
      poly(g, b, curve([[0, 270], [6, 196], [16, 158], [40, 132], [74, 116], [116, 116], [148, 126], [168, 152], [176, 196], [178, 270]], true));
      onto(g, () => {
        for (let y = 148, j = 0; y < 270; y += 19, j++) for (let x = 20 + (j % 2) * 13; x < 184; x += 26) { oval(g, '#c89838', x, y, 7, 7); oval(g, x < 40 ? d : b, x, y, 5, 5); stroke(g, gold, curve([[x - 3, y + 1], [x - 1, y - 2], [x + 2, y - 1], [x + 1, y + 2]]), 1); }
        g.globalAlpha = 0.5; poly(g, '#0c1440', [[0, 150], [28, 132], [18, 190], [22, 270], [0, 270]]); g.globalAlpha = 1;
        for (const p of [[[92, 212], [86, 240], [88, 266]], [[128, 212], [134, 240], [130, 266]]]) { stroke(g, d, curve(p), 4, 2); stroke(g, l, curve(p.map(([x, y]) => [x + 4, y])), 1); }
        const hem = curve([[82, 112], [108, 138], [140, 150], [160, 168], [166, 196]]); stroke(g, '#7c4420', hem, 14); stroke(g, '#e89c38', hem, 10); stroke(g, '#fff0a0', hem.map(([x, y]) => [x - 3, y + 2]), 1); hem.forEach(([x, y], i) => { if (i % 4 === 2) { rect(g, '#b83038', x - 2, y - 2, 4, 4); rect(g, '#fff0a0', x - 1, y - 1, 1, 1); } });
        stroke(g, l, curve([[154, 134], [168, 160], [172, 196]]), 3, 1);
        // the belt: red leather and gold plates set with stones
        stroke(g, '#3c1418', [[56, 203], [184, 200]], 19); stroke(g, '#a83038', [[56, 203], [184, 200]], 16); stroke(g, '#e07060', [[56, 196], [184, 193]], 1);
        for (let x = 74; x < 182; x += 21) { const y = 203 - (x - 56) * 0.023; rect(g, '#7c4420', x - 7, y - 6, 15, 13); rect(g, gold, x - 6, y - 5, 13, 11); rect(g, '#fff4b8', x - 6, y - 5, 13, 1); oval(g, '#c88028', x, y + 0.5, 4, 3.4); oval(g, x % 2 ? '#2c9c84' : '#c83048', x, y + 0.5, 2.4, 2.2); }
      });
    });
    hangArm(c, 62, 156, d, l, { w: 46, elbow: 200 });
    onto(c, () => { const band = curve([[6, 190], [22, 200], [44, 202], [64, 194]]); stroke(c, '#7c4420', band, 12); stroke(c, '#e89c38', band, 9); stroke(c, '#fff0a0', band.map(([x, y]) => [x, y - 3]), 1); band.forEach(([x, y], i) => { if (i % 4 === 2) rect(c, '#b83038', x - 2, y - 1, 4, 4); }); });
    sheet(g => {         // sable over his shoulders, cut as one broad collar
      poly(g, '#6c4c3c', curve([[4, 184], [16, 154], [38, 128], [70, 110], [84, 124], [108, 126], [124, 110], [152, 124], [172, 146], [178, 170], [152, 164], [126, 148], [96, 148], [70, 154], [58, 172], [34, 184]], true));
      onto(g, () => { const r = rnd(4); for (let i = 0; i < 420; i++) { const x = 2 + r() * 178, y = 106 + r() * 82; stroke(g, SABLE[i % 4], [[x, y], [x - 2 + i % 3, y + 7]], 2, 1); } stroke(g, '#3c2824', curve([[60, 170], [72, 153], [96, 147], [126, 147]]), 2); });
    });
    });
    bigHead(c, sheet, { t: MT, blink, look: [2.6, -0.6], iris: '#3c2414', brow: '#1c1218', browW: 4, jaw: 'strong', nose: 1, lip: '#a0504a', mood: 'grave', stern: 1, talk, eye: 5.4, earring: '#f0c050' });
    sheet(g => { poly(g, '#1c1218', curve([[106, 92], [114, 88], [123, 91], [128, 100], [126, 108], [122, 98], [114, 94], [106, 97], [102, 106], [100, 98]], true)); }, null);      // moustache
    sheet(g => { poly(g, '#1c1218', curve([[106, 108], [114, 107], [116, 116], [110, 128], [105, 118]], true)); onto(g, () => stroke(g, '#5c4450', [[110, 109], [110, 124]], 1)); });
    sheet(g => {         // the crown of his hat, blue silk with a gold knob
      poly(g, '#c03840', curve([[62, 40], [70, 18], [90, 4], [100, 4], [118, 20], [126, 40]], false)); onto(g, () => { poly(g, '#7c2038', [[58, 44], [66, 16], [86, 4], [80, 44]]); stroke(g, '#f08070', curve([[104, 10], [114, 22], [118, 36]]), 3, 1); for (const x of [78, 92, 106]) stroke(g, '#e8b840', curve([[95, 4], [x, 20], [x - 2, 40]]), 1); });
      oval(g, '#f0c050', 95, 4, 5, 5); oval(g, '#fff0b0', 94, 2, 2, 2);
    });
    sheet(g => {         // and its broad band of fur, with a flap behind the ear
      poly(g, '#8c6448', curve([[130, 58], [134, 42], [120, 30], [92, 26], [64, 32], [50, 48], [46, 74], [48, 104], [60, 108], [66, 86], [66, 66], [78, 54], [104, 50]], true));
      onto(g, () => { poly(g, '#5c3c30', [[40, 40], [58, 34], [60, 70], [56, 112], [40, 112]]); const r = rnd(9); for (let i = 0; i < 210; i++) { const x = 44 + r() * 92, y = 24 + r() * 86; stroke(g, ['#c09870', '#5c3c30', '#e0bc90', '#74503c'][i % 4], [[x, y], [x + 1 - i % 3, y + 6]], 2, 1); } });
    });
    rimAny(c, '#ffe8c0', 250, 264, 1);
    out.translate(250, 0); out.scale(-1, 1); out.drawImage(k, 0, 0);
  });
}

// Bakes one frame of a hero sized person. light comes from the side `from` points at.
export function folk(A, name, who, dir, frame, act = '', light = '#ffe0a0', from = dir) {
  return A.bake(`c2p_${name}_${act}_${dir}_${frame}_${light.slice(1)}${from}`, HERO_W, HERO_H, c => { who(c, dir, frame / 8 * Math.PI * 2, act, frame); rim(c, from, light); });
}
