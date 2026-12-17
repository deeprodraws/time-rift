// The Knowledge Arena's pictures, painted once onto canvases: a round stone
// arena under Rift Island with tiered stands, a crowd of hooded archivists, a
// glowing pit, the pillars the players stand on, and the stairwell you come
// down. Original art, built from small blocks.

import { W, H } from '../config.js';

export const TORCHES = [[22, 80], [120, 58], [360, 58], [458, 80]];
export const PIT = { x: 240, y: 214, rx: 222, ry: 42 };
export const PILLAR_W = 72;
// the two big fire bowls on the near rim
export const BRAZIERS = [22, 458];
export const BRAZIER_Y = 204;

// The same "random" every time, so the room never changes between visits.
function seeded(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// A canvas texture with small drawing helpers. Returns false if it exists.
export function canvas(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const g = tex.getContext();
  const r = seeded(41);
  const P = (c, x, y, pw = 1, ph = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), pw, ph); };
  const pick = a => a[Math.floor(r() * a.length)];
  const oval = (c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const glow = (x, y, rad, col, a) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(${col},${a})`);
    grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  draw({ g, P, pick, r, oval, glow });
  tex.refresh();
  return key;
}

// Stands curve towards you at the sides, the way a round arena looks from inside.
export const rowY = (row, x) => 100 + row * 24 + Math.round(((x - 240) / 240) ** 2 * 36);

export function paintArena(scene) {
  return canvas(scene, 'arena_bg', W, H, ({ P, pick, r, oval, glow }) => {
    P('#0d0a1c', 0, 0, W, H);
    // the vault: stone blocks fading into the dark, with tall arches
    for (let y = 0; y < 104; y += 10) {
      const off = (y / 10) % 2 ? 11 : 0;
      for (let x = -off; x < W; x += 22) {
        P(pick(['#1b1732', '#1e1a37', '#18142d']), x + 1, y + 1, 20, 8);
        P('rgba(255,255,255,0.04)', x + 1, y + 1, 20, 1);
      }
    }
    for (let x = 30; x < W; x += 70) {
      oval('#2c2650', x, 62, 22, 24); P('#2c2650', x - 22, 62, 44, 44);
      oval('#0a0816', x, 64, 17, 19); P('#0a0816', x - 17, 64, 34, 42);
      glow(x, 70, 16, '90,110,255', 0.3);
    }
    // three tiers of stone seats
    for (let row = 0; row < 3; row++) {
      const face = ['#2b2647', '#342e55', '#3d3663'][row];
      const top = ['#4c4576', '#585087', '#655c98'][row];
      for (let x = 0; x < W; x += 2) {
        const y = rowY(row, x);
        P(top, x, y, 2, 3);
        P('rgba(255,255,255,0.18)', x, y, 2, 1);
        P(face, x, y + 3, 2, 25);
        if (x % 26 === 0) P('#1d1933', x, y + 4, 2, 22);
        if (x % 26 === 13) P('rgba(255,255,255,0.05)', x, y + 6, 8, 14);
      }
    }
    // the arena floor, inside the stands
    for (let x = 0; x < W; x += 2) {
      const y = rowY(2, x) + 26;
      P('#0f0b1f', x, y, 2, 3);
      P('#3a3357', x, y + 3, 2, H - y - 3);
    }
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = rowY(2, x) + 32 + r() * 90;
      P(pick(['#433b64', '#322c4c', '#4a426e']), x, y, 6 + r() * 10, 2);
    }
    // the pit: a carved rim, then nothing but a long way down
    const { x, y, rx, ry } = PIT;
    oval('#7a6fae', x, y, rx + 9, ry + 7); oval('#4a4274', x, y + 3, rx + 9, ry + 5); oval('#d9b25a', x, y, rx + 3, ry + 2);
    ['#171232', '#130e2a', '#0f0a22', '#0b0719', '#070511'].forEach((c, i) => oval(c, x, y + i * 4, rx - i * 30, ry - i * 6));
    glow(x, y + 14, 60, '150,90,255', 0.55);
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.28, d = r();
      P(pick(['#6a4ab0', '#4a6ad0', '#9fc4ff']), x + Math.cos(a) * rx * d * 0.8, y + 6 + Math.sin(a) * ry * d * 0.7, 1, 1);
    }
    // banners and torch brackets
    [[64, '#8c2c3a'], [160, '#2c4a8c'], [310, '#2c6a42'], [406, '#7a5a14']].forEach(([bx, c]) => {
      P('rgba(0,0,0,0.4)', bx + 3, 3, 18, 62);
      P('#d9b25a', bx - 2, 0, 22, 3);
      P(c, bx, 3, 18, 52);
      for (let i = 0; i < 9; i++) P(c, bx + i, 55 + i, 1, 1), P(c, bx, 55, 9 - i, i + 1), P(c, bx + 9 + i, 55, 9 - i, 9 - i);
      P('rgba(255,255,255,0.14)', bx + 2, 3, 3, 52); P('rgba(0,0,0,0.25)', bx + 13, 3, 5, 52);
      P('#f0d27a', bx + 7, 20, 4, 14); P('#f0d27a', bx + 4, 24, 10, 4);
    });
    for (const [tx, ty] of TORCHES) {
      P('#8a6a30', tx - 1, ty + 2, 3, 16); P('#d9b25a', tx - 4, ty, 9, 3); P('#5a4220', tx - 3, ty + 3, 7, 2);
    }
    // shade at the edges
    for (let i = 0; i < 14; i++) {
      P('rgba(6,3,16,0.07)', 0, 0, W, 36 - i * 2);
      P('rgba(6,3,16,0.05)', 0, 0, 44 - i * 3, H);
      P('rgba(6,3,16,0.05)', W - 44 + i * 3, 0, 44 - i * 3, H);
    }
  });
}

// The near side of the pit. It is drawn over the pillars, so they sink behind it.
export function paintLip(scene) {
  return canvas(scene, 'arena_lip', W, H, ({ P, pick }) => {
    for (let x = 0; x < W; x += 2) {
      const k = (x - PIT.x) / PIT.rx;
      const y = Math.round(PIT.y + PIT.ry * Math.sqrt(Math.max(0, 1 - k * k)));
      const edge = Math.abs(k) >= 1 ? 214 : Math.min(y, 244);
      P('#8d82c0', x, edge, 2, 2); P('#d9b25a', x, edge + 2, 2, 1);
      P('#453d6c', x, edge + 3, 2, H - edge - 3);
      if (x % 34 === 0) P('#262041', x, edge + 4, 2, H - edge);
    }
    for (let y = 248; y < H; y += 9) for (let x = 0; x < W; x += 34) P(pick(['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.05)']), x + ((y / 9) % 2) * 17, y, 32, 8);
    P('rgba(8,4,20,0.35)', 0, 260, W, 10);
    for (const bx of BRAZIERS) {
      const y = BRAZIER_Y;
      P('rgba(0,0,0,0.4)', bx - 10, y + 32, 24, 4);
      P('#3a3050', bx - 3, y + 6, 6, 24); P('#6a5c88', bx - 3, y + 6, 2, 24);
      P('#4a3818', bx - 9, y + 28, 18, 5); P('#8a6a30', bx - 9, y + 28, 18, 2);
      P('#4a3818', bx - 10, y + 2, 20, 5); P('#4a3818', bx - 7, y + 7, 14, 3);
      P('#d9b25a', bx - 12, y - 1, 24, 3); P('#fff0b0', bx - 12, y - 1, 24, 1); P('#8a6a30', bx - 8, y + 4, 16, 1);
    }
  });
}

// A hooded archivist, sitting (frame a) or on their feet with arms up (frame b).
export function paintFans(scene) {
  const robes = [['#7a3a46', '#a04c58'], ['#2f5a7a', '#3f749a'], ['#4a6a3a', '#63884c'], ['#5a3f7a', '#75549c'], ['#7a6030', '#9c7c40']];
  return robes.map(([dark, light], i) => ['a', 'b'].map(pose => canvas(scene, `arena_fan${i}${pose}`, 14, 18, ({ P }) => {
    const up = pose === 'b' ? 0 : 3;
    P('rgba(0,0,0,0.35)', 2, 15, 11, 3);
    P('#140e24', 3, up, 8, 8); P(dark, 4, up + 1, 6, 6); P(light, 4, up + 1, 3, 2);
    P('#140e24', 5, up + 3, 4, 4); P('#ffd75e', 5, up + 4, 1, 1); P('#ffd75e', 8, up + 4, 1, 1);
    P('#140e24', 2, up + 7, 10, 17 - up - 7); P(dark, 3, up + 8, 8, 17 - up - 9); P(light, 3, up + 8, 3, 17 - up - 9);
    P('#d9b25a', 6, up + 8, 2, 3);
    if (pose === 'b') { P(light, 0, 3, 2, 6); P(light, 12, 3, 2, 6); P('#f0c8a0', 0, 1, 2, 2); P('#f0c8a0', 12, 1, 2, 2); }
  })));
}

// A player's column of carved stone, rising out of the pit.
export function paintPillar(scene) {
  return canvas(scene, 'arena_pillar', PILLAR_W, 110, ({ P, pick, oval }) => {
    P('#140e24', 4, 8, PILLAR_W - 8, 102);
    P('#4a4272', 6, 8, PILLAR_W - 12, 102);
    P('#635a94', 6, 8, 10, 102); P('#302a50', PILLAR_W - 16, 8, 10, 102);
    for (let y = 34; y < 110; y += 14) {
      P('#241f3e', 6, y, PILLAR_W - 12, 2); P('rgba(255,255,255,0.1)', 6, y + 2, PILLAR_W - 12, 1);
      for (let x = 12; x < PILLAR_W - 14; x += 13) P(pick(['#3a3460', '#544b82']), x, y + 5, 8, 5);
    }
    oval('#140e24', PILLAR_W / 2, 9, PILLAR_W / 2, 9);
    oval('#8d82c0', PILLAR_W / 2, 8, PILLAR_W / 2 - 2, 7);
    oval('#6d63a2', PILLAR_W / 2, 8, PILLAR_W / 2 - 10, 4);
    P('#d9b25a', 8, 15, PILLAR_W - 16, 2);
  });
}
