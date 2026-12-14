// Chapter 1 creatures and props, painted pixel by pixel into canvases.
// Every painter takes P(col, x, y, w, h) and a frame number, so the same
// code paints the game's textures and the offline preview pictures.

const OUT = '#1b1422';

// Every empty pixel that touches a painted one becomes outline.
export function outline(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data, solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  ctx.fillStyle = OUT;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid[y * w + x]) continue;
    if ((x > 0 && solid[y * w + x - 1]) || (x < w - 1 && solid[y * w + x + 1]) || (y > 0 && solid[(y - 1) * w + x]) || (y < h - 1 && solid[(y + 1) * w + x])) ctx.fillRect(x, y, 1, 1);
  }
}

// A wild animal on the prowl: a dark four-legged hunter with shining eyes.
// The chapter only says early tools warded off "animal and human enemies",
// so it is never given a species. Side view, facing right. 28 x 18.
export function prowler(P, f) {
  const fur = '#5a4a44', dark = '#3a2e2e', light = '#7e6a5e', belly = '#9a8472';
  P(dark, 0, 7, 3, 2); P(fur, 1, 5, 4, 3); P(light, 1, 5, 2, 1);                 // tail
  P(fur, 4, 5, 15, 7); P(light, 5, 5, 11, 2); P(dark, 4, 10, 15, 2); P(belly, 8, 11, 7, 1);
  P(dark, 6, 4, 10, 1);
  P(dark, 7, 7, 1, 2); P(dark, 10, 6, 1, 3); P(dark, 13, 7, 1, 2);              // stripes of shadow
  const legs = f ? [[5, 12, 0], [8, 12, 1], [15, 12, 1], [18, 12, 0]] : [[6, 12, 1], [9, 12, 0], [14, 12, 0], [17, 12, 1]];
  legs.forEach(([x, y, lift]) => { P(dark, x, y, 2, 4 - lift); P('#241c1e', x, y + 4 - lift, 2, 1); });
  P(fur, 17, 3, 6, 6); P(light, 18, 3, 3, 2); P(fur, 22, 5, 4, 3); P(light, 22, 5, 3, 1);
  P('#241c1e', 25, 6, 2, 1); P(dark, 22, 7, 4, 1);
  P(dark, 18, 1, 2, 3); P(dark, 21, 1, 2, 3);
  P('#ffe27a', 21, 4, 2, 1); P('#fff6c0', 21, 4, 1, 1);
  P('#f1ece0', 24, 8, 1, 1);
}

// A goat, one of the first animals people domesticated. 18 x 16, facing right.
export function goat(P, f) {
  const coat = '#e8dcc8', shade = '#b8a890', dark = '#6e5e4e', horn = '#8a7a62';
  P(coat, 3, 5, 10, 6); P(shade, 3, 9, 10, 2); P('#fff8ea', 4, 5, 7, 1);
  P(coat, 1, 4, 3, 2);                                     // tail
  P(coat, 12, 2, 4, 5); P(shade, 12, 6, 4, 1); P(coat, 15, 4, 2, 3);
  P(horn, 12, 0, 1, 2); P(horn, 13, 0, 2, 1); P(dark, 15, 3, 1, 1); P(dark, 16, 6, 1, 1);
  P(shade, 14, 7, 1, 2);                                   // beard
  const legs = f ? [[4, 0], [6, 1], [10, 1], [12, 0]] : [[4, 1], [6, 0], [10, 0], [12, 1]];
  legs.forEach(([x, lift]) => { P(shade, x, 11, 1, 4 - lift); P(dark, x, 15 - lift, 1, 1); });
}

// THE PAINTED BEAST, the boss. Figure 1.2 shows the animal paintings on the
// cave wall at Lascaux. The rift has pulled one of them off the stone: a great
// horned animal still drawn in red ochre and black outline, its body showing
// the rock behind it. 64 x 52, facing left.
export function beast(P, f) {
  const W = 64, H = 52, lift = f ? 1 : 0;
  const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const n = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
  // legs swing between two poses
  const legs = f ? [[18, 2, -1], [26, 0, 1], [42, 0, 1], [49, 2, -1]] : [[18, 0, 1], [26, 2, -1], [42, 2, -1], [49, 0, 1]];
  const inLeg = (x, y) => legs.some(([lx, up, lean]) => {
    if (y < 30 || y > 47 - up) return false;
    const k = (y - 30) / 17, cx = lx + 2 + lean * k * 2, half = 2.6 - k * 1.1;
    return Math.abs(x - cx) <= half;
  });
  const shape = (x, y) => {
    y += lift;
    return ell(x, y, 35, 25, 20, 10) || ell(x, y, 25, 17, 11, 7) || ell(x, y, 15, 25, 8, 9) ||
      ell(x, y, 8, 27, 6, 5) || ell(x, y, 4, 30, 3, 2.4) || inLeg(x, y - lift) || (x >= 54 && x <= 56 && y >= 18 && y <= 30);
  };
  const ochre = ['#e09a5a', '#c8683a', '#a84e2c', '#7e3622'], rock = ['#d8c49a', '#c0aa80', '#9e8862'];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!shape(x, y)) continue;
    const up = !shape(x, y - 1), up2 = !shape(x, y - 2), left = !shape(x - 1, y), down = !shape(x, y + 1);
    // the cave artist's thick black line along the back and the front edge
    if (up || (up2 && x < 50) || (left && x < 14)) { P('#2a1a1c', x, y); continue; }
    const t = Math.min(3, Math.floor((y - 8) / 9));          // light from above
    const worn = n(x, y) > 0.72 && y > 18 && y < 34 && x > 20 && x < 50;   // the rock wall shows through the paint
    let col = worn ? rock[Math.max(0, Math.min(2, t - 1))] : ochre[Math.max(0, t)];
    if (down) col = '#5e2a1c';
    if (x > 30 && x < 40 && y > 22 + lift && y < 28 + lift && n(x * 3, y) > 0.4) col = '#2a1a1c';   // a painted black blotch
    P(col, x, y);
  }
  // eye: rift light in a dark socket
  P('#2a1a1c', 6, 25 - lift, 3, 2); P('#7df0ff', 7, 25 - lift, 2, 1); P('#e6fbff', 7, 25 - lift, 1, 1);
  P('#5e2a1c', 2, 31 - lift, 2, 1);                       // mouth line
  // horns sweeping up and forward
  const horn = ['#f4ead2', '#d8cbb0'];
  [[9, 20], [8, 18], [7, 16], [5, 14], [3, 13], [2, 11]].forEach(([x, y], i) => P(horn[i % 2], x, y - lift, 2, 2));
  [[13, 19], [14, 17], [15, 15], [16, 13], [16, 11]].forEach(([x, y], i) => P(horn[i % 2], x, y - lift, 2, 2));
  // tail with a tuft
  P('#2a1a1c', 56, 30 - lift, 2, 6); P('#7e3622', 55, 35 - lift, 4, 3);
  // cracks of rift light running through the painted body
  const crack = [[30, 17], [31, 18], [31, 19], [32, 20], [33, 21], [33, 22], [34, 23], [36, 24], [37, 25], [44, 20], [45, 21], [45, 22], [46, 23], [46, 24]];
  crack.forEach(([x, y]) => P('#7df0ff', x, y - lift));
  P('#e6fbff', 33, 21 - lift); P('#e6fbff', 45, 22 - lift);
  // flakes of paint falling off
  (f ? [[22, 50], [38, 49], [31, 51]] : [[27, 49], [44, 51], [35, 50]]).forEach(([x, y], i) => P(i % 2 ? '#c8683a' : '#2a1a1c', x, y));
}

// A small flaming torch: a stick with a flickering head. 6 x 12.
export function torch(P, f) {
  P('#6e4a2e', 2, 5, 2, 7); P('#8a6040', 2, 5, 1, 7);
  P('#d9532b', 1, f ? 1 : 2, 4, 4); P('#f39a48', 1, 3, 4, 2); P('#ffd75e', 2, f ? 2 : 3, 2, 2); P('#fff3c0', 2, 4, 1, 1);
}

// Campfire flames for the hearth tile. 16 x 12, two frames.
export function fire(P, f) {
  const a = f ? 1 : 0;
  P('#d9532b', 3, 4, 10, 7); P('#d9532b', 5, 2 - a, 3, 3); P('#d9532b', 9, 1 + a, 3, 4);
  P('#f39a48', 4, 5, 8, 6); P('#f39a48', 6, 3 - a, 2, 3); P('#f39a48', 9, 3 + a, 2, 3);
  P('#ffd75e', 5, 7, 6, 4); P('#ffd75e', 7, 5 - a, 2, 3);
  P('#fff3c0', 6, 9, 4, 2);
}

// A wall sconce for the cave: a stone ledge with a fat lamp, unlit or lit. 10 x 14.
export function sconce(P, f) {
  P('#5a4a42', 1, 9, 8, 3); P('#7a6658', 1, 9, 8, 1); P('#3a2e2c', 2, 12, 6, 2);
  P('#8a6a4a', 3, 7, 4, 2); P('#b08a60', 3, 7, 4, 1);
  if (f) { P('#d9532b', 3, 2, 4, 5); P('#f39a48', 4, 1, 2, 5); P('#ffd75e', 4, 3, 2, 3); P('#fff3c0', 4, 5, 1, 1); }
  else { P('#4a3a30', 4, 6, 2, 1); }
}

// A tall mud granary for the village's stored surplus. 20 x 28.
export function granary(P, f) {
  const mud = '#b88a5a', mudD = '#8a6440', mudL = '#d8aa76', thatch = '#c8a858', thatchD = '#9a8040';
  P(mud, 2, 10, 16, 17); P(mudL, 3, 10, 4, 16); P(mudD, 14, 10, 4, 17); P(mudD, 2, 25, 16, 2);
  P(thatch, 1, 5, 18, 6); P(thatch, 4, 2, 12, 3); P(thatch, 7, 0, 6, 2); P(thatchD, 1, 10, 18, 1); P('#e0c878', 5, 3, 5, 1);
  P('#4a3022', 8, 18, 4, 6); P(mudD, 7, 17, 6, 1);           // little hatch
  if (f) { P('#e8d070', 8, 22, 4, 2); P('#c8a840', 9, 21, 2, 1); }   // full: grain spills at the hatch
}

// A clay tablet with wedge marks. 10 x 12.
export function tablet(P, f) {
  P('#c49a6a', 0, 0, 10, 12); P('#d8b080', 0, 0, 10, 1); P('#9a7448', 0, 11, 10, 1);
  for (let y = 2; y < 10; y += 3) for (let x = 1 + (y % 2); x < 9; x += 3) { P('#7a5634', x, y, 2, 1); P('#7a5634', x, y + 1, 1, 1); }
}

// The yucca fire-starter kit: a bloom stalk, a fire-starting stick with worn holes, dried leaves. 14 x 10.
export function firekit(P, f) {
  P('#8a6a46', 0, 7, 14, 2); P('#a8845a', 0, 7, 14, 1); P('#4a3424', 3, 7, 1, 1); P('#4a3424', 7, 7, 1, 1); P('#4a3424', 11, 7, 1, 1);
  P('#c8b070', 9, 0, 1, 7); P('#e0cc88', 9, 0, 1, 2);
  P('#7a8a3a', 1, 5, 4, 2); P('#a0a04a', 2, 4, 3, 1); P('#9a8a4a', 4, 6, 3, 1);
}

// A basket of gathered seeds, nuts and berries. 12 x 10.
export function basket(P, f) {
  P('#a8844e', 1, 4, 10, 6); P('#c8a062', 1, 4, 10, 1); P('#7a5a34', 1, 9, 10, 1);
  for (let x = 2; x < 11; x += 2) P('#8a6a3e', x, 5, 1, 4);
  P('#b8343a', 3, 2, 2, 2); P('#6a3a2a', 6, 2, 2, 2); P('#d8c070', 8, 3, 2, 1); P('#b8343a', 5, 3, 1, 1);
}

// A sack of grain seed. 10 x 12.
export function seeds(P, f) {
  P('#c8b080', 1, 3, 8, 9); P('#e0cc98', 2, 3, 3, 8); P('#9a8458', 7, 4, 2, 8); P('#8a6a3e', 3, 1, 4, 2); P('#e8d070', 4, 0, 2, 1);
}

export const CREATURES = {
  ch1_prowler: { w: 28, h: 18, paint: prowler, frames: 2, oy: 0 },
  ch1_goat: { w: 18, h: 16, paint: goat, frames: 2, oy: 0 },
  ch1_beast: { w: 64, h: 52, paint: beast, frames: 2, oy: 0 },
  ch1_torch: { w: 6, h: 12, paint: torch, frames: 2, oy: 0, plain: true },
  ch1_fire: { w: 16, h: 12, paint: fire, frames: 2, oy: 0, plain: true },
  ch1_sconce: { w: 10, h: 14, paint: sconce, frames: 2, oy: 0 },
  ch1_granary: { w: 20, h: 28, paint: granary, frames: 2, oy: 0 },
  ch1_tablet: { w: 10, h: 12, paint: tablet, frames: 1, oy: 0 },
  ch1_firekit: { w: 14, h: 10, paint: firekit, frames: 1, oy: 0 },
  ch1_basket: { w: 12, h: 10, paint: basket, frames: 1, oy: 0 },
  ch1_seeds: { w: 10, h: 12, paint: seeds, frames: 1, oy: 0 }
};

// Paint one creature frame into a 2D context (with a one pixel border for the outline).
export function paintCreature(ctx, spec, f) {
  const P = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1 + spec.oy, w, h); };
  spec.paint(P, f);
  if (!spec.plain) outline(ctx, spec.w + 2, spec.h + 2);
}

export function makeCreatures(scene) {
  Object.entries(CREATURES).forEach(([key, spec]) => {
    for (let f = 0; f < spec.frames; f++) {
      const k = f ? key + '_' + f : key;
      if (scene.textures.exists(k)) continue;
      const tex = scene.textures.createCanvas(k, spec.w + 2, spec.h + 2);
      paintCreature(tex.getContext(), spec, f);
      tex.refresh();
    }
  });
}
