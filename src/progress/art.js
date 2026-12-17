// Small painted pictures for the progression system: artifact icons, the two
// old stones, a sealed door, a pedestal and the inside of a sealed room.
// Shaded the way the rest of the game is: cool dark shadows, warm light, a
// dark outline that takes the colour it wraps.

function outline(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data, hit = [];
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) hit.push(x, y);
  }
  for (let i = 0; i < hit.length; i += 2) {
    const x = hit[i], y = hit[i + 1];
    let n = [27, 20, 34];
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (a(nx, ny)) { const j = (ny * w + nx) * 4; n = [d[j], d[j + 1], d[j + 2]]; break; }
    }
    c.fillStyle = `rgb(${Math.round(n[0] * 0.3 + 8)},${Math.round(n[1] * 0.24 + 4)},${Math.round(n[2] * 0.34 + 16)})`;
    c.fillRect(x, y, 1, 1);
  }
}

export function paintTex(scene, key, w, h, fn, noOutline) {
  if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, w, h);
  const c = ct.getContext();
  fn((col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); }, c);
  if (!noOutline) outline(c, w, h);
  ct.refresh();
  return key;
}

const ICONS = {
  scroll: P => { P('#c9b48a', 2, 3, 9, 6); P('#f3ecdc', 3, 3, 7, 5); P('#fffaf0', 3, 3, 7, 1); P('#8a7a5a', 4, 5, 5, 1); P('#8a7a5a', 4, 7, 3, 1); P('#a8743a', 1, 2, 2, 8); P('#a8743a', 10, 2, 2, 8); P('#d9a060', 1, 2, 1, 8); P('#6a4020', 11, 3, 1, 7); P('#b8242c', 6, 8, 2, 2); },
  coin: P => { P('#8a5a10', 2, 2, 8, 8); P('#e8b84a', 2, 3, 8, 6); P('#e8b84a', 3, 2, 6, 8); P('#fff3b0', 4, 3, 3, 1); P('#fff3b0', 3, 4, 1, 2); P('#b07a1c', 5, 5, 2, 2); P('#a06a14', 8, 7, 1, 2); P('#a06a14', 6, 9, 3, 1); },
  book: P => { P('#4a1a24', 2, 1, 9, 10); P('#7a2f3a', 3, 1, 8, 9); P('#a8434e', 3, 1, 8, 1); P('#f3ecdc', 3, 10, 8, 1); P('#e8b84a', 6, 3, 3, 3); P('#fff3b0', 6, 3, 1, 1); P('#2a0c14', 2, 1, 1, 10); },
  box: P => { P('#4a2a14', 1, 3, 10, 8); P('#8a5a2a', 2, 4, 8, 6); P('#a8743a', 2, 4, 8, 1); P('#6a4020', 2, 7, 8, 1); P('#e8b84a', 5, 6, 2, 3); P('#fff3b0', 5, 6, 1, 1); P('#5a3a18', 1, 2, 10, 2); P('#c08a4a', 2, 2, 8, 1); },
  icon: P => { P('#5a3a10', 2, 1, 8, 10); P('#e8b84a', 3, 2, 6, 8); P('#3a2a5a', 4, 3, 4, 6); P('#f0c8a0', 5, 4, 2, 2); P('#6a3fb0', 4, 6, 4, 3); P('#fff3b0', 3, 2, 6, 1); P('#ffd75e', 5, 3, 2, 1); },
  tool: P => { P('#6a4020', 5, 4, 2, 8); P('#a8743a', 5, 4, 1, 7); P('#5a6270', 2, 1, 8, 3); P('#b8c2d0', 2, 1, 8, 1); P('#8a94a0', 3, 2, 6, 1); P('#2a2a3a', 9, 2, 1, 2); },
  jewel: P => { P('#2a1060', 3, 2, 6, 8); P('#2a1060', 2, 3, 8, 6); P('#6a3fd0', 3, 3, 6, 6); P('#a07aff', 3, 3, 3, 2); P('#ffffff', 4, 3, 1, 1); P('#3a1a90', 6, 7, 3, 2); },
  map: P => { P('#8a7a5a', 1, 2, 10, 8); P('#e8dcb8', 2, 3, 8, 6); P('#d0c098', 5, 3, 1, 6); P('#3f8a4a', 3, 4, 2, 2); P('#3f86b5', 7, 6, 2, 2); P('#b8242c', 6, 4, 1, 1); P('#b8242c', 7, 5, 1, 1); P('#fffaf0', 2, 3, 3, 1); }
};

export function iconTex(scene, sprite) {
  const k = ICONS[sprite] ? sprite : 'scroll';
  return paintTex(scene, 'prog_art_' + k, 12, 12, ICONS[k]);
}

// A tiny four-point glint that flashes on hidden things.
export function glintTex(scene) {
  return paintTex(scene, 'prog_glint', 7, 7, P => { P('#ffffff', 3, 0, 1, 7); P('#ffffff', 0, 3, 7, 1); P('#fff3b0', 2, 2, 3, 3); P('#ffffff', 3, 3, 1, 1); }, true);
}

// One of the two old stones. lit: the rune glows.
export function stoneTex(scene, lit) {
  return paintTex(scene, lit ? 'prog_stone_lit' : 'prog_stone', 14, 16, P => {
    P('#3a3448', 2, 2, 10, 13); P('#3a3448', 3, 1, 8, 1);
    P('#6a6478', 3, 2, 7, 12); P('#8a8498', 3, 2, 4, 1); P('#8a8498', 3, 3, 1, 9);
    P('#4a4458', 9, 3, 1, 11); P('#4a4458', 3, 13, 7, 1);
    P('#4f7a3a', 2, 14, 3, 1); P('#6aa04a', 9, 14, 3, 1);
    const r = lit ? '#7df0ff' : '#2e2a3a', r2 = lit ? '#e8ffff' : '#45405a';
    P(r, 6, 5, 1, 6); P(r, 5, 6, 3, 1); P(r, 5, 9, 1, 1); P(r, 7, 9, 1, 1); P(r2, 6, 5, 1, 1);
  });
}

// The sealed door: closed with a glowing seal, or open with warm light inside.
export function doorTex(scene, open) {
  return paintTex(scene, open ? 'prog_door_open' : 'prog_door', 18, 24, P => {
    P('#3a3040', 0, 4, 18, 20); P('#3a3040', 2, 1, 14, 3); P('#3a3040', 4, 0, 10, 1);
    P('#6a6070', 1, 5, 16, 19); P('#6a6070', 3, 2, 12, 3); P('#8a8090', 1, 5, 1, 19); P('#8a8090', 3, 2, 12, 1);
    if (open) {
      P('#1a0e08', 4, 6, 10, 18); P('#1a0e08', 5, 4, 8, 2);
      P('#5a3010', 5, 14, 8, 10); P('#a8601c', 6, 17, 6, 7); P('#ffb050', 7, 20, 4, 4); P('#fff0c0', 8, 22, 2, 2);
    } else {
      P('#4a2a14', 4, 6, 10, 18); P('#4a2a14', 5, 4, 8, 2);
      P('#7a4a24', 5, 5, 8, 19); P('#8a5a2a', 5, 5, 1, 19); P('#5a3418', 8, 5, 1, 19); P('#5a3418', 11, 5, 1, 19);
      P('#5a6270', 4, 10, 10, 1); P('#5a6270', 4, 18, 10, 1);
      P('#2a1060', 7, 12, 4, 4); P('#b06bff', 7, 12, 4, 4); P('#e8d0ff', 8, 13, 2, 2); P('#6a3fd0', 8, 15, 2, 1);
    }
  });
}

export function pedestalTex(scene) {
  return paintTex(scene, 'prog_pedestal', 16, 14, P => {
    P('#4a4458', 1, 0, 14, 4); P('#8a8498', 2, 0, 12, 1); P('#6a6478', 2, 1, 12, 2);
    P('#3a3448', 4, 4, 8, 7); P('#5a5468', 5, 4, 3, 7); P('#2a2438', 10, 4, 2, 7);
    P('#4a4458', 2, 11, 12, 3); P('#6a6478', 3, 11, 10, 1);
  });
}

// The inside of a sealed room, 240 x 144: stone walls with shelves and
// torches, a flagstone floor, a rug, pools of torchlight and dark corners.
export function roomTex(scene, accent = '#b06bff') {
  const key = 'prog_room';
  if (scene.textures.exists(key)) return key;
  const w = 240, h = 144;
  const ct = scene.textures.createCanvas(key, w, h);
  const c = ct.getContext();
  const P = (col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); };
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // Floor: flagstones with a lit top edge and a dark seam.
  P('#2a2230', 0, 0, w, h);
  for (let y = 48; y < h; y += 12) {
    const off = ((y / 12) % 2) * 8;
    for (let x = -off; x < w; x += 16) {
      const v = 0.85 + rnd() * 0.3;
      const base = [Math.round(74 * v), Math.round(64 * v), Math.round(78 * v)];
      P(`rgb(${base})`, x + 1, y + 1, 15, 11);
      P(`rgb(${base.map(n => Math.min(255, n + 18))})`, x + 1, y + 1, 15, 1);
      P(`rgb(${base.map(n => n - 18)})`, x + 1, y + 11, 15, 1);
      if (rnd() < 0.25) P(`rgb(${base.map(n => n - 12)})`, x + 4 + Math.floor(rnd() * 8), y + 4 + Math.floor(rnd() * 5), 2, 1);
    }
  }
  // Back wall: big stone blocks.
  P('#3a3040', 0, 0, w, 48);
  for (let y = 0; y < 48; y += 8) {
    const off = ((y / 8) % 2) * 10;
    for (let x = -off; x < w; x += 20) {
      const v = 0.85 + rnd() * 0.25;
      P(`rgb(${Math.round(78 * v)},${Math.round(68 * v)},${Math.round(84 * v)})`, x + 1, y + 1, 19, 7);
      P(`rgb(${Math.round(98 * v)},${Math.round(88 * v)},${Math.round(104 * v)})`, x + 1, y + 1, 19, 1);
    }
  }
  P('#1e1826', 0, 46, w, 3);  P('#5a5066', 0, 45, w, 1);   // where the wall meets the floor
  // Shelves of books, left and right.
  const shelf = sx => {
    P('#3a2010', sx, 6, 44, 38); P('#6a4020', sx + 2, 8, 40, 34);
    for (let r = 0; r < 3; r++) {
      const sy = 9 + r * 11;
      P('#2a1408', sx + 3, sy, 38, 9);
      for (let b = sx + 4; b < sx + 40;) {
        const bw = 2 + Math.floor(rnd() * 3), bh = 6 + Math.floor(rnd() * 3);
        const cols = ['#7a2f3a', '#2f5a7a', '#3f6a3a', '#8a6a2a', '#5a3a7a', '#a8743a'];
        const col = cols[Math.floor(rnd() * cols.length)];
        P(col, b, sy + 9 - bh, bw, bh); P('rgba(255,240,200,0.25)', b, sy + 9 - bh, 1, bh);
        b += bw + (rnd() < 0.15 ? 2 : 0);
      }
      P('#8a5a2a', sx + 2, sy + 9, 40, 2); P('#a8743a', sx + 2, sy + 9, 40, 1);
    }
  };
  shelf(12); shelf(w - 56);
  // A banner in the accent colour between them.
  P('#1b1422', w / 2 - 13, 4, 26, 32); P(accent, w / 2 - 12, 5, 24, 28);
  P('rgba(255,255,255,0.18)', w / 2 - 12, 5, 3, 28); P('rgba(0,0,0,0.25)', w / 2 + 9, 5, 3, 28);
  P('#e8b84a', w / 2 - 13, 3, 26, 2); P('#e8b84a', w / 2 - 3, 13, 6, 6); P('#fff3b0', w / 2 - 2, 14, 2, 2);
  for (let i = 0; i < 4; i++) P(accent, w / 2 - 12 + i * 6, 33, 5, 2 + (i % 2) * 2);
  // Torches.
  const torch = tx => { P('#3a2a20', tx, 20, 4, 10); P('#6a4a30', tx + 1, 20, 1, 9); P('#5a6270', tx - 1, 20, 6, 2); P('#ff7a2e', tx, 15, 4, 5); P('#ffd75e', tx + 1, 16, 2, 3); P('#fff3b0', tx + 1, 17, 1, 1); };
  torch(64); torch(w - 68);
  // Rug.
  P('#3a1018', 80, 74, 80, 46); P('#7a2030', 82, 76, 76, 42); P('#a8434e', 82, 76, 76, 1);
  P('#e8b84a', 86, 80, 68, 1); P('#e8b84a', 86, 113, 68, 1); P('#e8b84a', 86, 80, 1, 34); P('#e8b84a', 153, 80, 1, 34);
  for (let i = 0; i < 6; i++) P('#e8b84a', 100 + i * 8, 95, 4, 4);
  // Light from the torches, and dark corners.
  const glow = (gx, gy, r, col) => {
    const g = c.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,160,60,0)');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(gx - r, gy - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over';
  };
  glow(66, 18, 70, 'rgba(255,150,60,0.32)'); glow(w - 66, 18, 70, 'rgba(255,150,60,0.32)');
  glow(w / 2, 96, 80, 'rgba(255,200,120,0.12)');
  const vg = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 150);
  vg.addColorStop(0, 'rgba(10,6,20,0)'); vg.addColorStop(1, 'rgba(10,6,20,0.7)');
  c.fillStyle = vg; c.fillRect(0, 0, w, h);
  // The way out, bottom middle.
  P('#120c10', w / 2 - 10, h - 6, 20, 6); P('#5a5066', w / 2 - 11, h - 7, 22, 1);
  ct.refresh();
  return key;
}

// A soft round glow (torches, pedestals).
export function glowTexture(scene, key, color, w, h) {
  if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, w, h);
  const c = ct.getContext();
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, color + 'cc'); g.addColorStop(0.45, color + '55'); g.addColorStop(1, color + '00');
  c.save(); c.scale(1, h / w); c.fillStyle = g; c.fillRect(0, 0, w, w); c.restore();
  ct.refresh();
  return key;
}

// ---------- the Codex book ----------
// One open leather book that fills the screen: a cover, two parchment pages,
// the shadow of the spine and the edges of the pages underneath.
export const BOOK = { cover: [8, 24, 464, 242], left: [18, 32, 220, 226], right: [242, 32, 220, 226] };

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
}

export function bookTex(scene) {
  const key = 'prog_book';
  if (scene.textures.exists(key)) return key;
  const W = 480, H = 270;
  const ct = scene.textures.createCanvas(key, W, H);
  const c = ct.getContext();
  const P = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const rnd = seeded(7);
  const [cx, cy, cw, ch] = BOOK.cover;

  // Leather cover: a dark rim, grain, a tooled gold line and brass corners.
  P('#2a140a', cx, cy + 1, cw, ch - 2); P('#2a140a', cx + 1, cy, cw - 2, ch);
  P('#5a3320', cx + 2, cy + 2, cw - 4, ch - 4);
  for (let i = 0; i < 2600; i++) {
    const x = cx + 2 + Math.floor(rnd() * (cw - 4)), y = cy + 2 + Math.floor(rnd() * (ch - 4));
    P(rnd() < 0.5 ? '#4a2a18' : '#6a3e26', x, y);
  }
  P('#7a4a2c', cx + 2, cy + 2, cw - 4, 1);
  c.strokeStyle = 'rgba(214,170,80,0.55)'; c.lineWidth = 1;
  c.strokeRect(cx + 4.5, cy + 4.5, cw - 9, ch - 9);
  [[cx, cy], [cx + cw - 7, cy], [cx, cy + ch - 7], [cx + cw - 7, cy + ch - 7]].forEach(([x, y]) => {
    P('#6a4a1a', x, y, 7, 7); P('#c9993a', x + 1, y + 1, 5, 5); P('#f0d080', x + 1, y + 1, 4, 1); P('#8a6420', x + 2, y + 5, 4, 1);
  });

  // The page block underneath: edges of the pages, a little lower each.
  [3, 2, 1].forEach(k => {
    const shade = ['#b8a274', '#c9b484', '#d8c496'][k - 1];
    P(shade, BOOK.left[0] + k, BOOK.left[1] + BOOK.left[3] - 2 + k, BOOK.left[2] - k, 1);
    P(shade, BOOK.right[0], BOOK.right[1] + BOOK.right[3] - 2 + k, BOOK.right[2] - k, 1);
  });

  // Two parchment pages.
  const page = ([px, py, pw, ph], gutterRight) => {
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      // Base colour, a soft mottle, darker toward the outer edges and the spine.
      const n = Math.sin((px + x) * 0.11 + y * 0.07) * 0.5 + Math.sin(x * 0.031 - (py + y) * 0.05) * 0.5;
      const edge = Math.min(x, pw - 1 - x, y, ph - 1 - y);
      const spineD = gutterRight ? pw - 1 - x : x;
      let r = 234, g = 218, b = 178;
      const m = n * 6 + (rnd() - 0.5) * 7;
      r += m; g += m; b += m * 0.8;
      if (edge < 6) { const k = (6 - edge) * 3.2; r -= k; g -= k * 1.15; b -= k * 1.4; }
      if (spineD < 26) { const k = Math.pow((26 - spineD) / 26, 1.7) * 95; r -= k; g -= k * 1.05; b -= k * 1.1; }
      c.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      c.fillRect(px + x, py + y, 1, 1);
    }
    // A few old stains.
    for (let i = 0; i < 4; i++) {
      const sx = px + 20 + rnd() * (pw - 40), sy = py + 20 + rnd() * (ph - 40), sr = 6 + rnd() * 12;
      const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr);
      g.addColorStop(0, 'rgba(150,110,50,0)'); g.addColorStop(0.8, 'rgba(150,110,50,0.07)'); g.addColorStop(1, 'rgba(150,110,50,0)');
      c.fillStyle = g; c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }
  };
  page(BOOK.left, true);
  page(BOOK.right, false);
  // The spine between them.
  P('#3a2010', BOOK.left[0] + BOOK.left[2], BOOK.left[1] - 1, BOOK.right[0] - BOOK.left[0] - BOOK.left[2], BOOK.left[3] + 3);
  P('#5a3a20', BOOK.left[0] + BOOK.left[2] + 1, BOOK.left[1], 2, BOOK.left[3]);
  ct.refresh();
  return key;
}

// A little ink drawing for each kind of entry, inside a double ring.
const INK = '#4a2c16', INK2 = '#7a5230';
const EMBLEM = {
  person: (dot, inside) => {
    inside((x, y) => Math.hypot(x - 15.5, y - 11) < 4.6, INK);
    inside((x, y) => y >= 16 && y <= 23 && Math.hypot((x - 15.5) / 8.5, (y - 23.5) / 7.5) < 1, INK);
    inside((x, y) => x >= 14 && x <= 17 && y >= 14 && y <= 16, INK);
    dot(14, 9, INK2); dot(15, 9, INK2);
  },
  event: (dot, inside) => {   // an hourglass
    inside((x, y) => y >= 7 && y <= 8 && x >= 9 && x <= 22, INK);
    inside((x, y) => y >= 23 && y <= 24 && x >= 9 && x <= 22, INK);
    inside((x, y) => (y >= 9 && y <= 22) && (x === 10 || x === 21), INK2);
    inside((x, y) => y >= 9 && y <= 15 && Math.abs(x - 15.5) <= (15.5 - y) * 0.85 + 0.5 && Math.abs(x - 15.5) >= (15.5 - y) * 0.85 - 0.8, INK);
    inside((x, y) => y >= 16 && y <= 22 && Math.abs(x - 15.5) <= (y - 15.5) * 0.85 + 0.5 && Math.abs(x - 15.5) >= (y - 15.5) * 0.85 - 0.8, INK);
    inside((x, y) => y >= 19 && y <= 22 && Math.abs(x - 15.5) < (y - 15.5) * 0.85 - 0.6, '#b07a3a');
    inside((x, y) => y >= 15 && y <= 18 && x >= 15 && x <= 16, '#b07a3a');
  },
  concept: (dot, inside) => {  // an oil lamp
    inside((x, y) => Math.hypot((x - 14) / 7, (y - 20) / 3.5) < 1, INK);
    inside((x, y) => y >= 18 && y <= 19 && x >= 20 && x <= 24, INK);
    inside((x, y) => y >= 23 && y <= 24 && x >= 10 && x <= 18, INK);
    inside((x, y) => Math.hypot(x - 6, y - 19) < 2.6 && Math.hypot(x - 6, y - 19) > 1.2, INK);
    inside((x, y) => Math.hypot((x - 23.5) / 1.8, (y - 13.5) / 3.6) < 1, '#c8642a');
    inside((x, y) => Math.hypot((x - 23.5) / 0.9, (y - 14.5) / 1.8) < 1, '#e8b84a');
  },
  artifact: (dot, inside) => { // an amphora
    inside((x, y) => y >= 6 && y <= 7 && x >= 13 && x <= 18, INK);
    inside((x, y) => y >= 8 && y <= 11 && x >= 14 && x <= 17, INK);
    inside((x, y) => Math.hypot((x - 15.5) / 6, (y - 17) / 6.5) < 1, INK);
    inside((x, y) => y >= 23 && y <= 25 && x >= 14 && x <= 17, INK);
    inside((x, y) => (Math.hypot(x - 10, y - 11) < 2.6 && Math.hypot(x - 10, y - 11) > 1.3 && x < 11) || (Math.hypot(x - 21, y - 11) < 2.6 && Math.hypot(x - 21, y - 11) > 1.3 && x > 20), INK);
    inside((x, y) => y === 15 && x >= 11 && x <= 20, '#b07a3a');
    inside((x, y) => y === 18 && x >= 10 && x <= 21, '#b07a3a');
  },
  place: (dot, inside) => {    // a tower on a hill
    inside((x, y) => x >= 12 && x <= 19 && y >= 10 && y <= 23, INK);
    inside((x, y) => y >= 8 && y <= 9 && (x === 12 || x === 14 || x === 17 || x === 19), INK);
    inside((x, y) => x >= 15 && x <= 16 && y >= 19 && y <= 23, '#e9d8ae');
    inside((x, y) => x >= 15 && x <= 16 && y >= 13 && y <= 14, '#e9d8ae');
    inside((x, y) => y >= 24 && y <= 25 && Math.abs(x - 15.5) < 10 - (y - 24) * 2, INK2);
    inside((x, y) => x === 16 && y >= 3 && y <= 7, INK);
    inside((x, y) => y >= 3 && y <= 4 && x >= 17 && x <= 20, '#8e2a2a');
  }
};

export function emblemTex(scene, type) {
  const key = 'prog_emblem_' + (EMBLEM[type] ? type : 'concept');
  if (scene.textures.exists(key)) return key;
  const S = 31;
  const ct = scene.textures.createCanvas(key, S, S);
  const c = ct.getContext();
  const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  const inside = (fn, col) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (fn(x, y)) dot(x, y, col); };
  inside((x, y) => { const d = Math.hypot(x - 15, y - 15); return d <= 15.2 && d > 14; }, INK);
  inside((x, y) => { const d = Math.hypot(x - 15, y - 15); return d <= 12.6 && d > 11.8; }, INK2);
  // Little ticks around the ring, like an engraved seal.
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; dot(Math.round(15 + Math.cos(a) * 13.3), Math.round(15 + Math.sin(a) * 13.3), INK2); }
  EMBLEM[EMBLEM[type] ? type : 'concept'](dot, inside);
  ct.refresh();
  return key;
}

// A red wax seal, pressed when a chapter's collection is complete.
export function sealTex(scene) {
  return paintTex(scene, 'prog_seal', 22, 22, (P, c) => {
    const rnd = seeded(3);
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) {
      const a = Math.atan2(y - 11, x - 11), d = Math.hypot(x - 11, y - 11);
      const rim = 9.6 + Math.sin(a * 5) * 0.7 + Math.sin(a * 9) * 0.4;
      if (d < rim) P(d > rim - 1.5 ? '#6a1416' : d < 6.5 ? '#a8262a' : '#8e1e22', x, y);
    }
    for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; P('#c8484a', Math.round(11 + Math.cos(a) * 5), Math.round(11 + Math.sin(a) * 5)); }
    // A pressed hourglass in the middle.
    P('#6a1416', 8, 7, 6, 1); P('#6a1416', 8, 14, 6, 1);
    P('#6a1416', 9, 8, 4, 1); P('#6a1416', 10, 9, 2, 2); P('#6a1416', 9, 13, 4, 1); P('#6a1416', 10, 11, 2, 2);
    P('#e06a6a', 7, 5, 3, 1); P('#e06a6a', 6, 6, 1, 2);
    rnd();
  }, true);
}

// A cloth bookmark that sticks out of the book's edge.
export function ribbonTex(scene, color, on) {
  const key = `prog_ribbon_${color}_${on ? 1 : 0}`;
  return paintTex(scene, key, 24, 20, P => {
    const w = on ? 24 : 20;
    P(color, 0, 1, w - 3, 18);
    P(color, w - 3, 3, 3, 14);
    P('rgba(255,255,255,0.22)', 0, 1, w - 3, 1);
    P('rgba(0,0,0,0.28)', 0, 18, w - 3, 1);
    P('rgba(0,0,0,0.35)', 0, 1, 3, 18);   // tucked under the cover
    for (let y = 3; y < 17; y += 2) P('rgba(255,255,255,0.06)', 4, y, w - 8, 1);
  });
}

// The folded-up corner of a page, for turning it.
export function cornerTex(scene) {
  return paintTex(scene, 'prog_corner', 14, 14, P => {
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
      if (x + y > 13) { P('#4a2a18', x, y); continue; }   // the cover shows where the corner lifted
      P(x + y > 11 ? '#a8925e' : x + y > 8 ? '#cdb88a' : '#dcc89a', x, y);
    }
    for (let i = 0; i < 14; i++) P('#8a7448', i, 13 - i);
  }, true);
}

// The Lantern Keeper who reads out your deeds at the Memory Tree: a hooded
// head and shoulders with a lit lantern. No hands on show.
export function keeperTex(scene) {
  return paintTex(scene, 'prog_keeper', 32, 34, P => {
    P('#4a2a63', 9, 2, 14, 3); P('#4a2a63', 7, 4, 18, 16); P('#6a3f8a', 9, 3, 12, 2);
    P('#2a1838', 10, 7, 12, 14); P('#e0b090', 11, 9, 10, 11); P('#c99070', 11, 18, 10, 2);
    P('#f1ece0', 11, 8, 10, 2); P('#f1ece0', 10, 9, 2, 6); P('#f1ece0', 20, 9, 2, 6);
    P('#2a1a14', 13, 12, 2, 2); P('#2a1a14', 18, 12, 2, 2); P('#8e4a4a', 14, 16, 4, 1);
    P('#4a2a63', 5, 21, 22, 13); P('#6a3f8a', 8, 21, 4, 13); P('#d8a84a', 13, 21, 6, 2); P('#d8a84a', 15, 23, 2, 11);
    P('#8a6a2a', 24, 17, 1, 5); P('#8a6a2a', 21, 22, 8, 1); P('#ffd75e', 22, 23, 6, 6); P('#fff3b0', 24, 25, 2, 3); P('#8a6a2a', 21, 29, 8, 1);
  });
}
