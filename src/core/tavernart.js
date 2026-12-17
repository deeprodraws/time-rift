// The Lost Hour: the tavern on Rift Island.
//
// Two jobs live here. paintTavern() paints the inside of the tavern once,
// the same way hubart.js paints the island: a flat floor-and-walls picture,
// separate sprites for everything tall (so people walk behind tables and the
// bar), a picture laid on top of everything (the front wall), and a list of
// lights. bakeTavernLight() turns those lights into two pictures that
// TavernScene lays over the room: one that darkens it (multiply) and one that
// adds the glow (add). It writes its own keys and never touches the hub's.
//
// paintTavernEntrance() adds the way in to Rift Island itself: the clock
// tower's door stands open, with a sign, a chalkboard and string lights.
//
// Everything is flat rectangles on a canvas, like the rest of the game's art.

import { paintPeople } from './people.js';

export const TAV_W = 480, TAV_H = 336;
// Where you appear inside: at the foot of the stairs down from the clock
// tower. Walking back up the stairs takes you out (see paintTavern's exit).
export const TAV_SPAWN = { x: 232, y: 108 };
export const ARENA_DOOR = { x: 308, y: 106, in: 68 };   // where you come back out, and how far up the hall takes you in

const O = '#1b1226';

function rnd(a, b, i) { const n = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return n - Math.floor(n); }

// ---------- a tiny pixel font for painted signs ----------
const GLYPHS = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], K: ['101', '110', '100', '110', '101'],
  L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'],
  O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
  W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'],
  V: ['101', '101', '101', '101', '010'], F: ['111', '100', '110', '100', '100'],
  '!': ['1', '1', '1', '0', '1'], ' ': ['00', '00', '00', '00', '00'], '.': ['0', '0', '0', '0', '1']
};
const wordWidth = s => [...s].reduce((w, ch) => w + (GLYPHS[ch] || GLYPHS[' '])[0].length + 1, -1);

// ---------- drawing kit ----------
// c: a canvas context. ox, oy: where it sits in the world, so lights land in
// world coordinates when a prop is painted into its own small sprite.
function kit(c, ox = 0, oy = 0, lights = []) {
  const P = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const L = (x, y, r, col, a = 1) => lights.push({ x: x + ox, y: y + oy, r, col, a });
  // a filled ellipse
  const E = (col, cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const t = 1 - ((y + 0.5 - cy) / ry) ** 2;
      if (t <= 0) continue;
      const hw = rx * Math.sqrt(t);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      if (x1 > x0) P(col, x0, y, x1 - x0, 1);
    }
  };
  const k = {
    P, L, E,
    text(s, x, y, col) {
      for (const ch of s) {
        const g = GLYPHS[ch] || GLYPHS[' '];
        g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') P(col, x + i, y + j); }));
        x += g[0].length + 1;
      }
    },
    // Text centred in the box x0..x1 (inclusive), with at least `pad` clear
    // pixels on each side. Throws if it can't fit, so a sign never spills.
    label(s, x0, x1, y, col, pad = 2, shade) {
      const w = wordWidth(s), room = x1 - x0 + 1 - pad * 2;
      if (w > room) throw new Error(`Sign text "${s}" is ${w}px wide but only ${room}px fit`);
      const x = x0 + pad + Math.floor((room - w) / 2);
      if (shade) k.text(s, x + 1, y + 1, shade);
      k.text(s, x, y, col);
      return x;
    },
    shadow(x, y, w, h = 3, a = 0.32) { E(`rgba(20,8,20,${a})`, x + w / 2, y + h / 2, w / 2, h / 2); },
    candle(x, y, h = 5, light = true) {
      P(O, x - 1, y - h - 1, 4, h + 2);
      P('#f4ead0', x, y - h, 2, h); P('#d8c8a0', x + 1, y - h + 1, 1, h - 1);
      P('#ffd75e', x, y - h - 3, 2, 2); P('#fff3b8', x, y - h - 2, 1, 1); P('#ff8a3a', x + 1, y - h - 4, 1, 1);
      if (light) L(x + 1, y - h - 2, 26, [255, 180, 90], 0.75);
    },
    mug(x, y, col = '#8a5a3a') {   // 5 wide, 5 tall, sitting on y
      P(O, x - 1, y - 6, 6, 7); P(O, x + 4, y - 5, 3, 4);
      P(col, x, y - 5, 4, 5); P('#c79a2e', x, y - 4, 4, 1); P('#f4ead0', x, y - 5, 4, 1);
      P(col, x + 4, y - 4, 2, 1); P(col, x + 5, y - 3, 1, 1); P(col, x + 4, y - 2, 2, 1);
      P('rgba(0,0,0,0.25)', x + 3, y - 4, 1, 4);
    },
    bottle(x, y, col, h = 9) {
      P(O, x - 1, y - h - 1, 5, h + 1);
      P(col, x, y - h + 3, 3, h - 3); P(col, x + 1, y - h, 1, 3); P('#c9a07a', x + 1, y - h - 1, 1, 1);
      P('rgba(255,255,255,0.45)', x, y - h + 4, 1, 3); P('rgba(0,0,0,0.25)', x + 2, y - h + 3, 1, h - 3);
    },
    jar(x, y, col) {
      P(O, x - 1, y - 8, 7, 8);
      P('#d8e8f0', x, y - 7, 5, 7); P(col, x, y - 5, 5, 5); P('#8a5a3a', x, y - 8, 5, 2);
      P('rgba(255,255,255,0.55)', x, y - 6, 1, 4); P('rgba(0,0,0,0.2)', x + 4, y - 5, 1, 5);
    },
    plant(x, y, big) {   // a potted fern, feet at y
      const r = big ? 9 : 6;
      P(O, x - 4, y - 7, 9, 8); P('#a8503a', x - 3, y - 6, 7, 6); P('#c86a4a', x - 3, y - 6, 7, 1); P('#7a3a2a', x + 2, y - 5, 2, 5);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i / 8) * Math.PI, len = r * (0.7 + rnd(i, x, 1) * 0.4);
        for (let t = 2; t < len; t++) {
          const px = Math.round(x + Math.cos(a) * t), py = Math.round(y - 7 + Math.sin(a) * t * 0.9 + (t * t) / (len * 2.2));
          P(t < len - 2 ? '#3f7a35' : '#7dbb62', px, py); if (t % 2) P('#5d9c4b', px, py - 1);
        }
      }
    },
    barrel(x, y) {   // standing, 10 wide 13 tall, feet at y
      P(O, x - 1, y - 14, 12, 14);
      P('#8a5230', x, y - 13, 10, 13); P('#a8683e', x + 1, y - 13, 3, 13); P('#6a3c22', x + 7, y - 13, 3, 13);
      P('#3a3440', x, y - 11, 10, 1); P('#3a3440', x, y - 4, 10, 1); P('#7a7488', x + 1, y - 11, 3, 1);
      E('#5a3420', x + 5, y - 13, 4, 1.5); P('#c88a5a', x + 2, y - 14, 5, 1);
    },
    crate(x, y) {    // 12 wide 11 tall
      P(O, x - 1, y - 12, 14, 12);
      P('#a8784a', x, y - 11, 12, 11); P('#c8946a', x, y - 11, 12, 2);
      P('#7a5232', x, y - 9, 12, 1); P('#7a5232', x, y - 1, 12, 1); P('#7a5232', x + 5, y - 9, 2, 8);
      P('#7a5232', x + 1, y - 8, 1, 6); P('#7a5232', x + 10, y - 8, 1, 6);
    },
    stool(x, y) {   // a round stool with a red cushion, centre x, feet at y
      P(O, x - 5, y - 9, 11, 4);
      E('#7a2a26', x + 0.5, y - 7, 5, 2); P('#a83a32', x - 3, y - 8, 5, 1);
      P(O, x - 4, y - 5, 2, 5); P(O, x + 3, y - 5, 2, 5);
      P('#6a4430', x - 3, y - 5, 1, 5); P('#4a2e20', x + 3, y - 5, 1, 5); P('#5a3622', x - 3, y - 3, 7, 1);
    },
    roundTable(x, y, r) {   // centre x, feet at y: a round top on one leg
      const ty = y - 9;
      E(O, x, ty, r + 1, r * 0.5 + 1);
      E('#5a3622', x, ty + 1, r, r * 0.5);
      E('#8a5a3a', x, ty, r, r * 0.5 - 0.5);
      E('#9e6a46', x - 1, ty - 1, r - 3, r * 0.5 - 2);
      P('#b07a52', x - r + 4, ty - 2, r - 2, 1);
      P(O, x - 2, ty + r * 0.5, 5, y - ty - r * 0.5); P('#5a3622', x - 1, ty + r * 0.5, 3, y - ty - r * 0.5);
      P(O, x - 5, y - 1, 11, 2); P('#4a2e20', x - 4, y - 1, 9, 1);
    },
    // a plank floor: rows of boards of random length
    floor(x0, y0, w, h, pal = ['#7a4b30', '#704428', '#835236', '#764a2e', '#6c4126']) {
      for (let y = y0, row = 0; y < y0 + h; y += 7, row++) {
        let x = x0 - Math.floor(rnd(row, 3, 1) * 40);
        let n = 0;
        while (x < x0 + w) {
          const len = 26 + Math.floor(rnd(row, n, 2) * 34);
          const sx = Math.max(x, x0), ex = Math.min(x + len, x0 + w), col = pal[Math.floor(rnd(row, n, 3) * pal.length)];
          if (ex > sx) {
            P(col, sx, y, ex - sx, 7);
            P('rgba(255,220,170,0.10)', sx, y + 1, ex - sx, 1);
            P('rgba(30,10,0,0.16)', sx, y + 5, ex - sx, 1);
            for (let g = 0; g < 3; g++) {   // grain
              const gx = sx + Math.floor(rnd(row, n, 10 + g) * (ex - sx - 6)), gy = y + 2 + Math.floor(rnd(row, n, 20 + g) * 3);
              P(rnd(row, n, 30 + g) > 0.5 ? 'rgba(30,10,0,0.18)' : 'rgba(255,220,170,0.08)', gx, gy, 3 + Math.floor(rnd(row, n, 40 + g) * 5), 1);
            }
            if (x >= x0) { P('#3a2216', x, y, 1, 7); P('#2a1810', x + 2, y + 2); P('#2a1810', x + 2, y + 5); }
          }
          x += len; n++;
        }
        P('#3a2216', x0, y, w, 1);
      }
    },
    // round-ish rug with a border and a simple pattern
    rug(cx, cy, rx, ry, base, border, pat) {
      E('rgba(20,8,20,0.35)', cx + 1, cy + 2, rx, ry);
      E(border, cx, cy, rx, ry);
      E(base, cx, cy, rx - 3, ry - 2);
      E(border, cx, cy, rx - 6, ry - 4.5);
      E(base, cx, cy, rx - 7, ry - 5.5);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, px = Math.round(cx + Math.cos(a) * (rx - 11)), py = Math.round(cy + Math.sin(a) * (ry - 8));
        P(pat, px, py, 2, 1);
      }
      E(pat, cx, cy, rx * 0.22, ry * 0.25); E(base, cx, cy, rx * 0.12, ry * 0.12);
      for (let x = Math.round(cx - rx + 4); x < cx + rx - 4; x += 3) { P(border, x, Math.round(cy + ry), 1, 2); }
    },
    stones(x0, y0, w, h, pal, mortar) {
      P(mortar, x0, y0, w, h);
      for (let y = y0, row = 0; y < y0 + h; y += 6, row++) {
        let x = x0 - (row % 2 ? 5 : 0), n = 0;
        while (x < x0 + w) {
          const len = 7 + Math.floor(rnd(row, n, x0) * 6);
          const sx = Math.max(x + 1, x0), ex = Math.min(x + len, x0 + w), sh = Math.min(5, y0 + h - y - 1);
          if (ex > sx && sh > 0) {
            P(pal[Math.floor(rnd(n, row, y0) * pal.length)], sx, y + 1, ex - sx, sh);
            P('rgba(255,255,255,0.16)', sx, y + 1, ex - sx, 1);
            P('rgba(0,0,0,0.22)', sx, y + sh, ex - sx, 1);
          }
          x += len; n++;
        }
      }
    }
  };
  return k;
}

// ---------- the inside ----------
//
// The room is 480 x 336. It is split into eight places by walls and half
// walls, so it feels like a real old tavern instead of one big hall:
//   1 the stairs down from the clock tower (back wall, middle left)
//   2 the hearth nook (top left): the fire, armchairs, the rug, the cat
//   3 the Codex library (bottom left): a small room behind an arch
//   4 the hall to the Knowledge Arena (back wall, middle right)
//   5 the bar (top right): one step up, behind a half wall
//   6 the main hall (middle): round tables and the board game
//   7 the stage (bottom right): raised, with curtains and a rail
//   8 booths along the front wall
//
// Seen from the front and above, a wall shows its top pushed up by its
// height, and its front face below that. Walls are sprites, so people sort
// in front of or behind them like they do with tables.

const FULL = 30, HALF = 10;   // how tall a wall and a half wall stand

export function paintTavern(scene) {
  const W = TAV_W, H = TAV_H;
  const lights = [], sprites = [], blocks = [], glows = [];
  const make = (key, w, h) => { if (scene.textures.exists(key)) scene.textures.remove(key); return scene.textures.createCanvas(key, w, h); };
  const bg = make('tav_room', W, H), topTex = make('tav_top', W, H);
  const g = bg.getContext(), tp = topTex.getContext();
  const k = kit(g, 0, 0, lights);
  const { P, E, L } = k;

  // A tall thing gets its own sprite, feet at (fx, fy). sortY: when it should
  // sort somewhere other than its feet (wall pieces do).
  const sprite = (key, w, h, fx, fy, draw, block, sortY) => {
    const tex = make('tav_' + key, w, h);
    const ox = Math.round(fx - w / 2), oy = fy - h;
    draw(kit(tex.getContext(), ox, oy, lights), w, h);
    tex.refresh();
    sprites.push({ key: 'tav_' + key, x: fx, y: fy, w, h, sortY });
    if (block) blocks.push(block);
  };

  // --- wall pieces ---
  // A plaster-and-panel face, w wide and fh tall, drawn at (0, y) of a sprite.
  const fullFace = (s, w, y, fh) => {
    const Q = s.P;
    Q('#a88466', 0, y, w, fh);
    for (let i = 0; i < w * fh / 40; i++) Q(rnd(i, w, y) > 0.5 ? '#b08c6e' : '#9c785c', Math.floor(rnd(i, 1, w) * (w - 3)), y + Math.floor(rnd(i, 2, w) * (fh - 14)), 3, 1);
    Q('rgba(30,12,8,0.3)', 0, y, w, 2);
    for (let x = 0; x < w; x += 6) { Q(rnd(x, w, 9) > 0.5 ? '#5e3a26' : '#563522', x, y + fh - 13, 6, 13); Q('#6e4630', x, y + fh - 13, 1, 13); Q('#3a2216', x + 5, y + fh - 13, 1, 13); }
    Q('#3e2618', 0, y + fh - 15, w, 3); Q('#6a4430', 0, y + fh - 15, w, 1); Q('#2a1a12', 0, y + fh - 2, w, 2);
  };
  const halfFace = (s, w, y, fh) => {
    const Q = s.P;
    Q('#5e3a26', 0, y, w, fh); Q('#2a1a12', 0, y + fh - 1, w, 1);
    for (let x = 2; x < w - 4; x += 8) { Q('#4a2c1c', x, y + 2, 6, fh - 4); Q('#6e4630', x, y + 2, 6, 1); }
  };
  const fullCap = (s, w, d) => { s.P(O, 0, 0, w, d); s.P('#3a2418', 1, 0, w - 2, d - 1); s.P('#5a3a28', 1, 0, w - 2, 1); };
  const halfCap = (s, w, d) => { s.P(O, 0, 0, w, d + 1); s.P('#8a5a3a', 0, 1, w, d - 1); s.P('#b07a52', 0, 1, w, 1); };

  // a wall running left-right: footprint x0..x1, y0..y1
  const hwall = (key, x0, x1, y0, y1, fh, face) => {
    const w = x1 - x0, d = y1 - y0;
    sprite(key, w, d + fh, x0 + w / 2, y1, s => {
      (fh === HALF ? halfCap : fullCap)(s, w, d);
      (face || (fh === HALF ? halfFace : fullFace))(s, w, d, fh);
    }, [x0, y0, w, d]);
  };
  // a wall running front-back: cut into short pieces so people beside it
  // sort right. Only its top shows, and its front end at the bottom.
  const vwall = (key, x0, x1, y0, y1, fh) => {
    const w = x1 - x0;
    blocks.push([x0, y0, w, y1 - y0]);
    for (let ys = y0, i = 0; ys < y1; ys += 8, i++) {
      const sh = Math.min(8, y1 - ys), last = ys + sh >= y1, h = sh + (last ? fh : 0);
      const tex = make(`tav_${key}_${i}`, w, h), s = kit(tex.getContext());
      if (fh === HALF) { s.P(O, 0, 0, w, h); s.P('#8a5a3a', 1, 0, w - 2, sh); s.P('#b07a52', 1, 0, 1, sh); }
      else { s.P(O, 0, 0, w, h); s.P('#3a2418', 1, 0, w - 2, sh); s.P('#5a3a28', 1, 0, 1, sh); }
      if (i === 0) s.P(fh === HALF ? '#b07a52' : '#5a3a28', 0, 0, w, 1);
      if (last) {
        if (fh === HALF) halfFace(s, w, sh, fh);
        else { s.P('#4a2e20', 0, sh, w, fh); s.P('#6a4430', 0, sh, 1, fh); s.P('#2e1c14', w - 1, sh, 1, fh); s.P('#2a1a12', 0, sh + fh - 2, w, 2); }
      }
      tex.refresh();
      sprites.push({ key: `tav_${key}_${i}`, x: x0 + w / 2, y: ys + sh - fh + (last ? fh : 0), w, h, sortY: ys + sh });
    }
  };
  // a post on a half wall: taller, with a little cap
  const post = (key, x, y) => sprite(key, 6, 6 + 20, x, y, s => {
    s.P(O, 0, 0, 6, 26); s.P('#5a3622', 1, 1, 4, 24); s.P('#8a5a3a', 1, 1, 1, 24); s.P('#b07a52', 0, 0, 6, 2);
  }, [x - 3, y - 6, 6, 6]);

  // --- floors ---
  P('#1a1014', 0, 0, W, H);
  k.floor(14, 72, W - 28, 250);
  // the library: darker, cooler boards
  k.floor(14, 218, 136, 104, ['#4a3a3a', '#50403e', '#463634', '#4e3c38', '#443232']);
  // the bar: one step up, lighter boards
  k.floor(344, 72, 122, 116, ['#8a5a3a', '#80523a', '#93603e', '#86583a', '#7c5034']);
  P('#3e2618', 340, 118, 4, 74); P('#a8704a', 340, 118, 1, 74); P(O, 339, 118, 1, 75);   // the step along the bar's open side
  P('#3e2618', 344, 188, 36, 4); P('#6a4430', 344, 188, 36, 1); P(O, 344, 192, 36, 1);   // the step down at the bar's mouth
  // the stairs landing and the Arena hall: stone
  k.stones(208, 72, 48, 28, ['#6a6058', '#7a7068', '#706458', '#857a70'], '#3a3230');
  k.stones(284, 72, 48, 28, ['#4a4058', '#544a66', '#463c54', '#5e5470'], '#241c30');
  // floors darken toward the walls
  const edge = (x, y, w, h, dir) => {
    for (let i = 0; i < 10; i++) {
      const a = (0.3 * (1 - i / 10)).toFixed(3);
      if (dir === 'n') P(`rgba(20,8,12,${a})`, x, y + i, w, 1);
      if (dir === 'w') P(`rgba(20,8,12,${a})`, x + i, y, 1, h);
      if (dir === 'e') P(`rgba(20,8,12,${a})`, x + w - 1 - i, y, 1, h);
    }
  };
  edge(14, 72, W - 28, 0, 'n'); edge(14, 72, 0, 250, 'w'); edge(14, 72, W - 28, 250, 'e');
  edge(14, 218, 136, 0, 'n'); edge(156, 218, 0, 104, 'w');

  // --- the back wall ---
  P('#1e1418', 0, 0, W, 10);
  P('#3a2418', 0, 10, W, 5); P('#5a3a28', 0, 10, W, 1); P('#24160e', 0, 14, W, 1);
  P('#a88466', 14, 15, W - 28, 32);
  for (let i = 0; i < 320; i++) {
    const x = 14 + Math.floor(rnd(i, 1, 5) * (W - 32)), y = 15 + Math.floor(rnd(i, 2, 5) * 30);
    P(rnd(i, 3, 5) > 0.5 ? '#b08c6e' : '#9c785c', x, y, 2 + Math.floor(rnd(i, 4, 5) * 4), 1 + Math.floor(rnd(i, 5, 5) * 2));
  }
  P('rgba(30,12,8,0.25)', 14, 15, W - 28, 3);
  [[40, 22], [186, 36], [452, 18]].forEach(([x, y]) => { P('#7a5a44', x, y, 1, 3); P('#7a5a44', x + 1, y + 3, 1, 2); P('#7a5a44', x - 1, y + 5, 1, 2); });
  for (let x = 14; x < W - 14; x += 6) { P(rnd(x, 1, 9) > 0.5 ? '#5e3a26' : '#563522', x, 49, 6, 21); P('#6e4630', x, 49, 1, 21); P('#3a2216', x + 5, 49, 1, 21); }
  P('#3e2618', 14, 45, W - 28, 4); P('#6a4430', 14, 45, W - 28, 1); P('#24160e', 14, 49, W - 28, 1);
  P('#2a1a12', 14, 70, W - 28, 2);
  const beamPost = x => { P(O, x - 1, 10, 8, 62); P('#4a2e20', x, 10, 6, 62); P('#6a4430', x, 10, 1, 62); P('#2e1c14', x + 5, 10, 1, 62); P('rgba(0,0,0,0.3)', x + 6, 15, 2, 55); };
  [166, 336].forEach(beamPost);
  // the side walls
  for (const sx of [0, W - 14]) {
    P('#2e1c14', sx, 0, 14, H); P(sx ? '#3e2618' : '#4a2e20', sx + (sx ? 0 : 2), 0, 12, H);
    P('#5a3a28', sx ? sx : sx + 13, 0, 1, H);
  }

  // ===== 2. the hearth nook (top left) =====
  // the chimney breast, floor to ceiling
  k.stones(56, 10, 68, 62, ['#7a7068', '#8a8078', '#6a6058', '#958a80', '#807468'], '#4a4038');
  P(O, 55, 10, 1, 62); P(O, 124, 10, 1, 62); P('rgba(255,255,255,0.12)', 56, 10, 1, 62); P('rgba(0,0,0,0.3)', 122, 10, 2, 62);
  const fx0 = 72, fx1 = 108, ftop = 46;
  for (let y = ftop - 7; y < 73; y++) for (let x = fx0; x < fx1; x++) {
    const d = ((x + 0.5 - (fx0 + fx1) / 2) / ((fx1 - fx0) / 2)) ** 2 + ((y - ftop) / 7) ** 2;
    if (y >= ftop || d < 1) { const deep = Math.min(1, (y - ftop + 7) / 26); P(y < ftop + 4 ? '#140a08' : `rgb(${40 - deep * 14},${18 - deep * 6},${14})`, x, y); }
  }
  for (let y = ftop + 2; y < 70; y += 5) for (let x = fx0 + 3 + ((y / 5) % 2 ? 3 : 0); x < fx1 - 4; x += 7) P('#3a1a14', x, y, 6, 4);
  P('rgba(10,4,4,0.6)', fx0, ftop - 2, fx1 - fx0, 6);
  P(O, 77, 66, 26, 6); P('#4a2a1a', 78, 67, 24, 4); P('#6a3a22', 78, 67, 24, 1); E('#8a5a3a', 79, 69, 1.5, 2);
  P('#ff8a3a', 84, 71, 3, 1); P('#ffd75e', 90, 71, 2, 1); P('#ff5a2a', 96, 71, 4, 1);
  // the mantel, its candles, and the clock that runs backwards
  P(O, 62, 36, 56, 8); P('#5a3622', 63, 37, 54, 6); P('#8a5a3a', 63, 37, 54, 1); P('#3a2216', 63, 42, 54, 1);
  P('#4a2e20', 65, 43, 3, 3); P('#4a2e20', 112, 43, 3, 3);
  k.candle(68, 37); k.candle(110, 37);
  E(O, 90, 25, 9, 9); E('#c79a2e', 90, 25, 8, 8); E('#f4ead0', 90, 25, 6.3, 6.3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P('#5a4630', Math.round(90 + Math.cos(a) * 5), Math.round(25 + Math.sin(a) * 5)); }
  P('#22202e', 90, 21, 1, 4); P('#22202e', 87, 25, 3, 1); P('#c8262c', 90, 25); P('#c79a2e', 87, 33, 6, 2);
  P('#c79a2e', 99, 30, 5, 1); P('#d8e8f0', 100, 31, 3, 2); P('#e8c86a', 101, 32, 1, 2); P('#d8e8f0', 100, 34, 3, 2); P('#c79a2e', 99, 36, 5, 1);
  k.jar(76, 37, '#c8262c');
  // hearth stones in front
  k.stones(60, 72, 60, 10, ['#7a7068', '#8a8078', '#6a6058'], '#4a4038');
  P(O, 60, 82, 60, 1); P('rgba(255,140,60,0.18)', 70, 72, 40, 6);
  P('#3a3440', 58, 48, 1, 24); P('#5a5468', 57, 47, 3, 2); P('#3a3440', 121, 54, 1, 18); P('#5a5468', 120, 54, 3, 1);
  blocks.push([56, 72, 68, 11]);
  L(90, 66, 150, [255, 140, 60], 1.15);
  L(90, 56, 60, [255, 200, 120], 0.6);
  glows.push({ x: 90, y: 64, tint: 0xff8a3a, sc: 2.4, a: 0.5, speed: 90, fire: true });
  // a little window to the right of the chimney: the sky outside is a rift
  P(O, 134, 18, 28, 26);
  for (let y = 21; y < 41; y++) P(`rgb(${22 + (y - 21)},${18 + (y - 21) * 0.6},${60 + (y - 21) * 1.6})`, 137, y, 22, 1);
  for (let i = 0; i < 8; i++) P(rnd(i, 4, 4) > 0.5 ? '#ffffff' : '#c9b8ff', 138 + Math.floor(rnd(i, 1, 4) * 20), 22 + Math.floor(rnd(i, 2, 4) * 16));
  E('#f4ead0', 154, 25, 2.5, 2.5); E('rgb(30,24,72)', 155.5, 24, 2, 2);
  for (let i = 0; i < 12; i++) P(i % 3 ? '#c98aff' : '#ffffff', 138 + i, 39 - Math.round(i * 1.1));
  P('#3e2618', 137, 30, 22, 2); P('#3e2618', 147, 21, 2, 20); P('#5e3a26', 134, 18, 28, 3); P('#5e3a26', 134, 18, 3, 26); P('#5e3a26', 159, 18, 3, 26);
  P(O, 132, 42, 32, 4); P('#6a4430', 133, 42, 30, 3); P('#8a5a3a', 133, 42, 30, 1);
  k.candle(138, 42, 4); k.plant(154, 42);
  L(148, 30, 30, [140, 150, 255], 0.45);
  // a painting of the island on the left, a shelf of pots under it
  P(O, 20, 18, 30, 22); P('#8a5a3a', 21, 19, 28, 20); P('#c79a2e', 21, 19, 28, 1);
  P('#22305a', 23, 21, 24, 16); E('#3f7a35', 35, 31, 10, 4); P('#e8e0d0', 34, 23, 2, 7); P('#3a2a66', 33, 22, 4, 2); E('#c98aff', 27, 25, 2, 2);
  P('#4a2e20', 20, 42, 30, 2); [[23, '#a8503a'], [31, '#c79a2e'], [40, '#6a7a8a']].forEach(([x, c]) => { P(O, x - 1, 36, 7, 7); P(c, x, 37, 5, 5); P('rgba(255,255,255,0.3)', x, 37, 1, 4); });
  k.rug(92, 132, 44, 17, '#7a2420', '#e8b84a', '#f4d03f');
  // the log pile and a plant by the chimney
  sprite('logs', 18, 18, 38, 88, s => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) {
      const cx = 4 + i * 5 + r * 2.5, cy = 14 - r * 4.5;
      s.E(O, cx, cy, 3, 3); s.E('#8a5a3a', cx, cy, 2.2, 2.2); s.E('#c8946a', cx, cy, 1.2, 1.2); s.P('#6a3a22', Math.round(cx), Math.round(cy));
    }
  }, [29, 82, 18, 6]);
  sprite('plant1', 20, 20, 128, 94, s => s.plant(10, 20, true), [122, 88, 12, 6]);
  // two armchairs either side of the rug, a little table between them
  const armchair = (key, x, y, col = ['#7a2a22', '#9a3a2e', '#8a3026', '#a8463a', '#5a1a16']) => sprite(key, 24, 26, x, y, s => {
    const Q = s.P, [c0, c1, c2, c3, c4] = col;
    Q(O, 2, 0, 20, 14); Q(c0, 3, 1, 18, 12); Q(c1, 3, 1, 18, 2); Q(c4, 18, 1, 3, 12);
    for (let i = 0; i < 3; i++) Q('#c79a2e', 6 + i * 6, 4, 1, 1);
    Q(O, 0, 10, 24, 14); Q(c2, 1, 11, 22, 11); Q(c3, 1, 11, 22, 1);
    Q(c0, 1, 11, 4, 11); Q(c0, 19, 11, 4, 11); Q(c3, 1, 11, 4, 1); Q(c3, 19, 11, 4, 1);
    Q(c4, 5, 19, 14, 3);
    Q(O, 2, 22, 3, 4); Q(O, 19, 22, 3, 4); Q('#3a2216', 3, 22, 1, 3); Q('#3a2216', 20, 22, 1, 3);
  }, [x - 10, y - 8, 20, 8]);
  armchair('chair1', 40, 160);
  armchair('chair2', 144, 160);
  sprite('sidetable', 16, 20, 92, 170, s => {
    s.roundTable(8, 20, 6);
    s.candle(4, 10); s.P(O, 9, 7, 5, 4); s.P('#f4ead0', 10, 8, 3, 2); s.P('#9fcf6a', 10, 8, 3, 1);
  }, [86, 164, 12, 6]);
  sprite('plant2', 20, 20, 22, 120, s => s.plant(10, 20, true), [16, 114, 12, 6]);
  // the half wall between the nook and the main hall
  vwall('hw_hearth', 168, 174, 100, 124, HALF);   // a stub: the nook is wide open to the hall
  post('p_hearth1', 171, 106); post('p_hearth2', 171, 124);
  // a footstool, a basket of yarn and a stack of cushions fill the nook
  sprite('footstool', 14, 10, 66, 170, s => { s.P(O, 1, 0, 12, 7); s.P('#9a3a2e', 2, 1, 10, 4); s.P('#a8463a', 2, 1, 10, 1); s.P('#5a1a16', 2, 5, 10, 1); s.P(O, 2, 7, 2, 3); s.P(O, 10, 7, 2, 3); }, [60, 164, 12, 6]);
  sprite('yarn', 14, 12, 150, 114, s => {
    s.P(O, 1, 4, 12, 8); s.P('#a8704a', 2, 5, 10, 6); for (let x = 3; x < 12; x += 2) s.P('#8a5a3a', x, 5, 1, 6);
    s.E(O, 5, 4, 3, 3); s.E('#3f86b5', 5, 4, 2, 2); s.E(O, 9, 3, 3, 3); s.E('#e8b84a', 9, 3, 2, 2); s.P('#e8b84a', 11, 6, 2, 1);
  }, [144, 108, 12, 6]);
  sprite('cushions', 18, 12, 30, 196, s => {
    s.E(O, 9, 9, 8, 3); s.E('#2f7a5a', 9, 9, 7, 2); s.E(O, 9, 6, 7, 3); s.E('#c79a2e', 9, 6, 6, 2); s.E(O, 9, 3, 6, 3); s.E('#a8463a', 9, 3, 5, 2);
  }, [21, 190, 18, 6]);

  // ===== 3. the Codex library (bottom left) =====
  // the wall between the nook and the library, with an arch in it.
  // From the library you see its face, lined with bookshelves.
  const shelfFace = (s, w, y, fh) => {
    const Q = s.P;
    Q('#3e2618', 0, y, w, fh); Q('#24160e', 0, y + 1, w, fh - 2);
    const cols = ['#8a2a2a', '#2a4f7a', '#2f6b3c', '#6a3f8a', '#a8703a', '#d8c8a0', '#3a3a52', '#b8862e', '#5a2a3a', '#1f6f8a'];
    [y + 10, y + 19, y + 28].forEach((sy, row) => {
      Q('#5e3a26', 0, sy, w, 2); Q('#7a4e34', 0, sy, w, 1);
      let x = 1, n = 0;
      while (x < w - 4) {
        const r = rnd(row, n, w), bw = 2 + Math.floor(rnd(row, n, 8) * 3), bh = 6 + Math.floor(rnd(row, n, 9) * 3), col = cols[Math.floor(rnd(row, n, 6) * cols.length)];
        if (r < 0.07) { Q('#e8d6a0', x, sy - 3, 5, 2); x += 7; n++; continue; }   // a scroll
        Q(col, x, sy - bh, bw, bh); Q('rgba(255,255,255,0.22)', x, sy - bh, 1, bh);
        if (rnd(row, n, 11) > 0.5) Q('#e8c86a', x, sy - bh + 2, bw, 1);
        x += bw + (rnd(row, n, 12) > 0.85 ? 1 : 0); n++;
      }
    });
    for (let x = 0; x < w; x += 24) { Q('#4a2e20', x, y, 2, fh); }
  };
  hwall('lw_left', 14, 94, 202, 218, FULL, shelfFace);
  hwall('lw_right', 152, 156, 202, 218, FULL, shelfFace);
  // the arch over the doorway: only its top, so you walk under it
  sprite('lw_arch', 58, 16 + 10, 123, 202 - FULL + 26, s => {
    const Q = s.P;
    fullCap(s, 58, 16);
    Q('#3e2618', 0, 16, 58, 10);
    for (let x = 0; x < 58; x++) {   // round underside
      const t = Math.abs(x - 28.5) / 29, dy = Math.round((1 - Math.sqrt(1 - t * t)) * 8);
      Q('#2a1a12', x, 16 + 2 + dy, 1, 8 - dy); Q('#c79a2e', x, 16 + 1 + dy, 1, 1);
    }
    // a little plaque on top of the arch: CODEX
    Q(O, 18, 3, 22, 10); Q('#2a4f5a', 19, 4, 20, 8); Q('#7df0ff', 19, 4, 20, 1);
    s.label('CODEX', 19, 38, 6, '#f4d03f', 0);
  }, null, 218);
  vwall('lw_side', 150, 156, 218, 322, FULL);
  // inside: a teal rug, the lectern with the Codex on it, a reading chair, a desk
  k.rug(84, 280, 44, 18, '#1f4f5a', '#c79a2e', '#7df0ff');
  sprite('lectern', 24, 30, 84, 262, s => {
    const Q = s.P;
    Q(O, 9, 12, 7, 18); Q('#5a3622', 10, 12, 5, 17); Q('#7a4e34', 10, 12, 1, 17);
    Q(O, 5, 27, 15, 3); Q('#4a2e20', 6, 27, 13, 2);
    Q(O, 1, 7, 22, 7); Q('#6a4430', 2, 8, 20, 5); Q('#8a5a3a', 2, 8, 20, 1);
    Q(O, 2, 1, 20, 8); Q('#f4ead0', 3, 2, 9, 6); Q('#e8dcc0', 12, 2, 9, 6); Q('#c8b890', 11, 2, 2, 6);
    for (let i = 0; i < 4; i++) { Q('#8a7a9a', 4, 3 + i, 6 - (i % 2) * 2, 1); Q('#2a8ab0', 14, 3 + i, 5 + (i % 2), 1); }
    Q('#c8262c', 12, 7, 1, 5);
    s.L(12, 2, 60, [140, 220, 255], 0.9);
  }, [74, 254, 20, 8]);
  glows.push({ x: 84, y: 236, tint: 0x7df0ff, sc: 0.8, a: 0.45, speed: 900 });
  armchair('chair3', 34, 266, ['#2a4f5a', '#3a6a76', '#2f5a66', '#4a7a86', '#1a3a44']);
  sprite('desk', 30, 22, 128, 254, s => {
    const Q = s.P;
    Q(O, 0, 4, 30, 8); Q('#6a4430', 1, 5, 28, 6); Q('#8a5a3a', 1, 5, 28, 1);
    Q(O, 1, 12, 4, 10); Q(O, 25, 12, 4, 10); Q('#4a2e20', 2, 12, 2, 9); Q('#4a2e20', 26, 12, 2, 9);
    Q('#e8d6a0', 5, 3, 8, 4); Q('#c8b080', 5, 6, 8, 1); Q('#2a2430', 15, 2, 1, 4); Q('#f4ead0', 15, 1, 2, 1);   // a scroll and a quill
    s.candle(23, 6, 4);
  }, [114, 246, 28, 8]);
  sprite('globe', 14, 22, 138, 300, s => {
    const Q = s.P;
    Q(O, 6, 12, 3, 9); Q('#5a3622', 7, 12, 1, 9); Q(O, 3, 20, 9, 2); Q('#4a2e20', 4, 20, 7, 1);
    s.E(O, 7.5, 7, 6, 6); s.E('#3f86b5', 7.5, 7, 5, 5); s.E('#2f7a5a', 6, 6, 2.5, 2); s.P('#2f7a5a', 9, 9, 2, 1); s.P('#9fd0f0', 5, 3, 2, 1);
    for (let i = 0; i < 9; i++) Q('#c79a2e', Math.round(7.5 + Math.cos(Math.PI + i / 8 * Math.PI) * 6.5), Math.round(7 + Math.sin(Math.PI + i / 8 * Math.PI) * 6.5));
  }, [132, 294, 12, 6]);
  sprite('stackbooks', 14, 12, 24, 310, s => {
    [['#8a2a2a', 0], ['#2a4f7a', 1], ['#2f6b3c', 0], ['#b8862e', 2]].forEach(([c, dx], i) => { s.P(O, dx, 11 - i * 3 - 3, 12, 4); s.P(c, dx + 1, 11 - i * 3 - 2, 10, 2); s.P('#f4ead0', dx + 10, 11 - i * 3 - 2, 1, 2); });
  }, null);
  sprite('plant3', 20, 20, 140, 232, s => s.plant(10, 20, false), null);
  L(84, 300, 70, [90, 180, 230], 0.35);

  // ===== 1. the stairs from the clock tower (back wall) =====
  // An opening in the back wall with steps going up toward a warm light.
  P('#1a1014', 208, 14, 48, 58);
  for (let i = 0; i < 11; i++) {
    const y = 66 - i * 5, inset = Math.round(i * 1.2), x0 = 208 + inset, w = 48 - inset * 2, warm = i / 10;
    P(`rgb(${Math.round(90 + warm * 120)},${Math.round(70 + warm * 70)},${Math.round(60 + warm * 20)})`, x0, y, w, 3);
    P(`rgb(${Math.round(50 + warm * 70)},${Math.round(34 + warm * 40)},${Math.round(30 + warm * 10)})`, x0, y + 3, w, 2);
  }
  P('#ffd79a', 222, 14, 20, 4); P('#fff3d0', 228, 14, 8, 2);
  for (const [x, dx] of [[208, 1], [255, -1]]) for (let y = 14; y < 72; y++) P('rgba(20,10,8,0.55)', x + (dx > 0 ? 0 : -Math.round((72 - y) * 0.2)), y, Math.round((72 - y) * 0.2) + 1, 1);
  // three stone steps on the landing
  for (let i = 0; i < 3; i++) { const y = 72 + i * 6; P('#8a8078', 212, y, 40, 4); P('#a89c90', 212, y, 40, 1); P('#4a4038', 212, y + 4, 40, 2); }
  L(232, 22, 70, [255, 190, 110], 0.9); L(232, 76, 50, [255, 180, 100], 0.6);
  // a plaque over the opening
  P(O, 214, 3, 36, 11); P('#3a2216', 215, 4, 34, 9); P('#c79a2e', 215, 4, 34, 1);
  k.label('ISLAND', 215, 248, 6, '#ffd75e', 2);
  P('#ffd75e', 231, 0, 2, 2);
  vwall('stair_l', 200, 208, 72, 100, FULL);
  vwall('stair_r', 256, 264, 72, 100, FULL);

  // ===== 4. the hall to the Knowledge Arena =====
  P('#120a1c', 284, 15, 48, 57);
  for (let i = 0; i < 9; i++) {   // the floor of the hall, going away
    const y = 68 - i * 4, inset = Math.round(i * 1.6);
    P(i % 2 ? '#3a3050' : '#463c5e', 284 + inset, y, 48 - inset * 2, 4);
  }
  for (const side of [0, 1]) for (let y = 15; y < 72; y++) {   // its walls, closing in
    const w = Math.max(1, Math.round((72 - y) * 0.26));
    P(side ? '#2a2040' : '#342a4c', side ? 332 - w : 284, y, w, 1);
  }
  const acx = 308, atop = 28;
  for (let y = atop - 10; y < 50; y++) for (let x = 296; x < 320; x++) {
    const d = Math.hypot(x + 0.5 - acx, Math.max(0, atop - y) * 1.2);
    if (y >= atop || d < 12) { const c = Math.max(0, 1 - Math.hypot(x - acx, (y - 40) * 0.7) / 18); P(`rgb(${40 + c * 120},${20 + c * 70},${70 + c * 150})`, x, y); }
  }
  for (let a = 0; a <= 30; a++) { const t = Math.PI + a / 30 * Math.PI; P('#b5aec4', Math.round(acx + Math.cos(t) * 13), Math.round(atop + Math.sin(t) * 13 / 1.2)); }
  P('#b5aec4', 295, atop, 1, 22); P('#5a5468', 321, atop, 1, 22);
  for (let i = 0; i < 14; i++) P(i % 2 ? '#c98aff' : '#7df0ff', 298 + Math.floor(rnd(i, 7, 7) * 20), 24 + Math.floor(rnd(i, 8, 7) * 24));
  L(acx, 42, 80, [170, 110, 255], 0.95);
  glows.push({ x: acx, y: 40, tint: 0xb070ff, sc: 1.1, a: 0.4, speed: 1400 });
  P(O, 294, 2, 29, 12); P('#3a2a66', 295, 3, 27, 10); P('#6a3fb0', 295, 3, 27, 2); P('#e8b84a', 295, 12, 27, 1);
  k.label('ARENA', 295, 321, 6, '#f4d03f', 2);
  vwall('arena_l', 276, 284, 72, 100, FULL);
  vwall('arena_r', 332, 340, 72, 100, FULL);
  // torches on the front ends of the hall's walls
  for (const tx of [279, 335]) {
    sprite('torch' + tx, 6, 12, tx, 88, s => {
      s.P(O, 1, 4, 4, 8); s.P('#5a5468', 2, 6, 2, 5);
      s.P('#ff8a3a', 1, 0, 4, 6); s.P('#ffd75e', 2, 1, 2, 4); s.P('#fff3b8', 2, 3);
      s.L(3, 3, 44, [255, 160, 80], 0.8);
    }, null, 101);
  }
  // the velvet rope is unhooked: a gold post on each side, its end hanging down
  for (const [i, x] of [286, 330].entries()) sprite('post' + i, 12, 18, x, 94, s => {
    const Q = s.P, r = i ? 2 : 9;
    Q(O, 4, 3, 5, 15); Q('#c79a2e', 5, 4, 3, 13); Q('#f4d03f', 5, 4, 1, 13); Q(O, 3, 16, 7, 2); Q('#8a6a2a', 4, 16, 5, 1); s.E('#f4d03f', 6.5, 3, 2, 2);
    Q('#c8262c', Math.min(r, 6), 6, 4, 1); Q('#c8262c', r, 7, 1, 6); Q('#5a1a16', r + 1, 7, 1, 6); Q('#c79a2e', r, 13, 2, 2);
  }, [x - 3, 88, 6, 6]);

  // ===== between them: a map of the island, a sconce, a plant =====
  P(O, 174, 18, 24, 22); P('#e8d6a0', 175, 19, 22, 20); P('#c8b080', 175, 38, 22, 1);
  E('#9fcf6a', 186, 29, 8, 6); E('#7dbb62', 186, 29, 5, 4); P('#8a5a3a', 185, 23, 2, 7); P('#c8262c', 191, 31, 2, 2);
  P('#3f86b5', 176, 20, 4, 3); P('#c98aff', 194, 34, 2, 2); P('#c79a2e', 174, 18, 24, 1);
  sprite('plant4', 20, 20, 186, 88, s => s.plant(10, 20, true), [180, 82, 12, 6]);
  P(O, 267, 26, 6, 8); P('#c79a2e', 268, 30, 4, 3); P('#ffd75e', 269, 25, 2, 4); P('#fff3b8', 269, 27);
  L(270, 28, 44, [255, 190, 110], 0.7);

  // ===== 5. the bar (top right) =====
  // a chalkboard menu and shelves on the back wall
  P(O, 344, 16, 34, 26); P('#6a4430', 345, 17, 32, 24); P('#1e2a24', 347, 19, 28, 20);
  k.label('MENU', 347, 374, 21, '#f4ead0', 2);
  for (let i = 0; i < 3; i++) { P('#c8d8c8', 350, 29 + i * 3, 10 + (i * 5) % 7, 1); P('#e8b84a', 367, 29 + i * 3, 4, 1); }
  const shelf = (x0, x1, y) => { P('#4a2e20', x0, y, x1 - x0, 3); P('#6a4430', x0, y, x1 - x0, 1); P('rgba(0,0,0,0.35)', x0, y + 3, x1 - x0, 2); P('#3a2216', x0 + 3, y + 3, 2, 3); P('#3a2216', x1 - 5, y + 3, 2, 3); };
  shelf(384, 460, 28); shelf(384, 460, 44);
  const shelfCols = ['#e8b84a', '#c8262c', '#7df0ff', '#9fcf6a', '#e8802e', '#c98aff', '#f4ead0'];
  for (let x = 386, n = 0; x < 454; n++) { if (rnd(n, 1, 13) < 0.5) { k.jar(x, 28, shelfCols[n % shelfCols.length]); x += 7; } else { k.bottle(x, 28, ['#2f6b3c', '#8a5a2a', '#2a4f7a'][n % 3]); x += 5; } }
  for (let x = 386, n = 0; x < 452; n++) { if (n % 3 === 2) { k.mug(x, 44); x += 8; } else { k.jar(x, 44, shelfCols[(n + 3) % shelfCols.length]); x += 7; } }
  for (const [kx, label] of [[386, '#e8b84a'], [410, '#6a3f2a'], [434, '#c8262c']]) {
    E(O, kx + 9, 60, 10, 10); E('#8a5230', kx + 9, 60, 9, 9); E('#3a3440', kx + 9, 60, 9, 9); E('#8a5230', kx + 9, 60, 7.5, 7.5); E('#a8683e', kx + 8, 59, 4.5, 4.5);
    E(label, kx + 9, 60, 2.5, 2.5); P('#c79a2e', kx + 8, 67, 3, 3);
  }
  P('#3e2618', 384, 69, 76, 3);
  for (const sx of [380, 462]) { P(O, sx - 2, 30, 6, 8); P('#c79a2e', sx - 1, 34, 4, 3); P('#ffd75e', sx, 29, 2, 4); P('#fff3b8', sx, 31); L(sx + 1, 32, 46, [255, 190, 110], 0.8); glows.push({ x: sx + 1, y: 32, tint: 0xffc070, sc: 0.5, a: 0.4, speed: 300 }); }
  L(420, 60, 70, [255, 180, 100], 0.5);
  // the counter: a long front, and a short return to the wall on the left
  sprite('bar_ret', 10, 28 + 18, 355, 100, s => {
    const Q = s.P;
    Q(O, 0, 0, 10, 46); Q('#8a5a3a', 1, 0, 8, 28); Q('#a8704a', 1, 0, 2, 28); Q('#5a3622', 1, 28, 8, 17); Q('#4a2c1c', 2, 31, 6, 11);
  }, [350, 72, 10, 28]);
  sprite('bar', 116, 30, 408, 112, (s, w) => {
    const Q = s.P;
    Q(O, 0, 0, w, 14); Q('#8a5a3a', 1, 1, w - 2, 12); Q('#a8704a', 1, 1, w - 2, 1); Q('#6a4430', 1, 12, w - 2, 1);
    for (let i = 0; i < 6; i++) Q('rgba(255,230,190,0.18)', 10 + i * 18, 5, 6, 1);
    Q(O, 0, 13, w, 17); Q('#5a3622', 1, 13, w - 2, 16);
    for (let x = 4; x < w - 8; x += 18) { Q('#4a2c1c', x, 15, 14, 9); Q('#6a4430', x, 15, 14, 1); Q('#6a4430', x, 15, 1, 9); Q('#3a2216', x + 13, 15, 1, 9); }
    Q('#3a2216', 1, 25, w - 2, 4); Q('#c79a2e', 1, 26, w - 2, 1); Q('#f4d03f', 3, 26, 8, 1);
    s.mug(16, 9); s.mug(24, 9, '#6a7a8a');
    Q(O, 40, 0, 9, 10); Q('#c79a2e', 41, 4, 7, 5); Q('#f4d03f', 41, 4, 2, 2); Q('#c79a2e', 43, 1, 3, 3);
    s.E(O, 62, 8, 4, 3); s.E('#c79a2e', 62, 8, 3, 2); Q('#f4d03f', 61, 6, 2, 1); Q('#3a3440', 62, 4, 1, 2);
    s.jar(76, 10, '#c8946a'); Q('#e8c890', 77, 4, 2, 1);
    s.candle(92, 10); s.candle(108, 10, 4);
  }, [350, 100, 116, 12]);
  [368, 388, 408, 428, 448].forEach((x, i) => sprite('stool' + i, 12, 10, x, 124, s => s.stool(6, 10), null));
  // a little table in the bar, barrels by the wall
  sprite('bartable', 26, 26, 420, 164, s => { s.roundTable(13, 26, 10); s.mug(8, 15); s.candle(15, 15, 3); }, [410, 156, 20, 8]);
  sprite('barrels', 24, 16, 452, 150, s => { s.barrel(1, 16); s.barrel(12, 16); }, [440, 142, 24, 8]);
  sprite('crates', 28, 26, 452, 182, s => { s.crate(2, 26); s.crate(14, 26); s.crate(8, 15); }, [438, 174, 28, 8]);
  // its half wall and the rail along its front edge
  vwall('hw_bar', 338, 344, 100, 118, HALF);      // a stub: step up into the bar from the side
  post('p_bar1', 341, 106); post('p_bar2', 341, 118);
  sprite('bartable2', 22, 22, 378, 160, s => { s.roundTable(11, 22, 8); s.mug(5, 12, '#6a7a8a'); s.candle(12, 12, 3); }, [370, 152, 16, 8]);
  hwall('hw_barfront', 380, 466, 184, 190, HALF);
  post('p_bar3', 383, 190);

  // ===== 6. the main hall =====
  const table = (key, x, y, r, extra) => sprite(key, r * 2 + 6, r + 16, x, y, s => { s.roundTable(r + 3, r + 16, r); if (extra) extra(s, r + 3, r + 16); }, [x - r, y - 8, r * 2, 8]);
  k.rug(214, 146, 30, 11, '#2f4a3a', '#c79a2e', '#e8b84a');
  k.rug(300, 146, 30, 11, '#5a2a4a', '#c79a2e', '#f08fb0');
  k.rug(256, 204, 30, 11, '#7a2420', '#e8b84a', '#f4d03f');
  k.rug(214, 250, 30, 11, '#22305a', '#c79a2e', '#7df0ff');
  k.rug(304, 250, 30, 11, '#4a3a1a', '#e8b84a', '#c79a2e');
  sprite('coatrack', 16, 34, 186, 106, s => {
    s.P(O, 7, 4, 2, 28); s.P('#6a4430', 7, 4, 1, 28); s.P(O, 3, 31, 10, 3); s.P('#4a2e20', 4, 31, 8, 2);
    s.P(O, 2, 4, 12, 2); s.P(O, 1, 6, 6, 12); s.P('#2f4a7a', 2, 6, 4, 11); s.P(O, 9, 6, 6, 9); s.P('#8a3026', 10, 6, 4, 8);
    s.E(O, 8, 2, 4, 2); s.E('#5a3a22', 8, 2, 3, 1);
  }, [180, 100, 12, 6]);
  sprite('hallplant', 20, 20, 190, 210, s => s.plant(10, 20, true), [184, 204, 12, 6]);
  sprite('hallkegs', 24, 16, 324, 210, s => { s.barrel(1, 16); s.barrel(12, 16); }, [312, 202, 24, 8]);
  sprite('hallbarrel', 14, 22, 270, 108, s => { s.barrel(1, 22); s.plant(7, 9); }, [264, 100, 12, 8]);
  table('t1', 214, 148, 14, (s, cx, fy) => {   // the board-game table
    const ty = fy - 12;
    s.P(O, cx - 7, ty - 3, 14, 6);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) s.P((i + j) % 2 ? '#e8d6a0' : '#5a3622', cx - 6 + i * 2, ty - 2 + j, 2, 1);
    s.P('#c8262c', cx - 4, ty - 3); s.P('#2a4f7a', cx + 3, ty - 2); s.P('#c8262c', cx - 2, ty);
    s.P('#f4ead0', cx + 6, ty + 1, 2, 2); s.P(O, cx + 7, ty + 1);
  });
  table('t2', 300, 148, 13, (s, cx, fy) => { s.bottle(cx - 3, fy - 10, '#2f6b3c'); s.mug(cx - 10, fy - 9); s.mug(cx + 5, fy - 9, '#6a7a8a'); });
  table('t3', 256, 206, 13, (s, cx, fy) => {
    s.mug(cx - 9, fy - 9);
    for (let i = 0; i < 4; i++) s.P(i % 2 ? '#e8e0d0' : '#f4ead0', cx + 1 + (i % 2), fy - 12 - i * 2, 3, 2);   // a tower of sugar cubes
  });
  table('t4', 214, 252, 13, (s, cx, fy) => { s.mug(cx - 9, fy - 9, '#6a7a8a'); s.P(O, cx, fy - 15, 4, 6); s.P('#3f86b5', cx + 1, fy - 13, 2, 4); s.P('#f08fb0', cx, fy - 17, 2, 2); s.P('#f4d03f', cx + 2, fy - 18, 2, 2); });
  table('t5', 304, 252, 13, (s, cx, fy) => { s.mug(cx - 9, fy - 9); s.mug(cx + 4, fy - 9, '#8a5a3a'); s.candle(cx - 1, fy - 11, 3); });
  // ===== 8. booths along the front wall =====
  [160, 214, 268].forEach((bx, i) => {
    sprite('booth_back' + i, 40, 24, bx + 20, 290, s => {   // a high bench back, padded
      const Q = s.P;
      Q(O, 0, 0, 40, 24); Q('#5a3622', 1, 1, 38, 22); Q('#7a4e34', 1, 1, 38, 2);
      Q('#7a2a22', 3, 5, 34, 12); Q('#9a3a2e', 3, 5, 34, 1); for (let x = 9; x < 36; x += 10) Q('#c79a2e', x, 9, 1, 1);
      Q('#8a3026', 2, 17, 36, 4); Q('#a8463a', 2, 17, 36, 1);
    }, [bx, 284, 40, 6]);
    sprite('booth_table' + i, 32, 14, bx + 20, 304, s => {
      const Q = s.P;
      Q(O, 0, 0, 32, 8); Q('#8a5a3a', 1, 1, 30, 6); Q('#a8704a', 1, 1, 30, 1);
      Q(O, 14, 8, 4, 6); Q('#4a2e20', 15, 8, 2, 6);
      s.candle(15, 4, 3); s.mug(5, 6, i === 1 ? '#6a7a8a' : '#8a5a3a'); if (i !== 2) s.mug(23, 6);
    }, [bx + 6, 296, 28, 8]);
    sprite('booth_front' + i, 40, 10, bx + 20, 322, s => {
      const Q = s.P;
      Q(O, 0, 0, 40, 10); Q('#8a3026', 1, 1, 38, 3); Q('#a8463a', 1, 1, 38, 1); Q('#5a3622', 1, 4, 38, 6);
    }, [bx, 314, 40, 8]);
  });

  // ===== 7. the stage (bottom right) =====
  const sx0 = 352, sy0 = 212, sx1 = 466, sy1 = 322;
  P('rgba(10,4,6,0.45)', sx0 - 3, sy0, sx1 - sx0 + 3, sy1 - sy0);
  for (let y = sy0 - 6; y < sy1; y += 5) { P(y % 10 ? '#7a4e34' : '#6e4630', sx0, y, sx1 - sx0, 5); P('#3a2216', sx0, y, sx1 - sx0, 1); P('rgba(255,220,170,0.1)', sx0, y + 1, sx1 - sx0, 1); }
  for (let x = sx0 + 13; x < sx1; x += 21) P('#3a2216', x, sy0 - 6, 1, sy1 - sy0 + 6);
  P('#8a5a3a', sx0, sy0 - 6, sx1 - sx0, 1);
  P('#3e2618', sx0 - 4, sy0 - 6, 4, sy1 - sy0 + 6); P('#5a3622', sx0 - 4, sy0 - 6, 1, sy1 - sy0 + 6);   // its west edge
  P('#2a1a12', sx0, sy0 - 2, sx1 - sx0, 2);   // the lip at the back
  // two steps up on the west side
  for (let i = 0; i < 2; i++) { const x = 336 + i * 8; P('#5a3622', x, 282, 8, 26); P('#7a4e34', x, 282, 8, 1); P('#7a4e34', x, 282, 1, 26); P(O, x, 308, 8, 1); }
  blocks.push([sx0, sy0 - 8, sx1 - sx0, 6]);
  vwall('hw_stage', 346, 352, 212, 278, HALF);
  post('p_stage1', 349, 214); post('p_stage2', 349, 278);
  // footlights along the stage's west edge
  [226, 246, 266, 314].forEach(y => k.candle(358, y, 3));
  // curtains at its back corners
  for (const [key, cx] of [['curtainL', 360], ['curtainR', 458]]) {
    sprite(key, 14, 66, cx, sy0 + 2, s => {
      const Q = s.P;
      Q(O, 0, 0, 14, 66); Q('#c79a2e', 0, 0, 14, 3);
      for (let i = 0; i < 12; i++) Q(i % 3 === 0 ? '#6a1a1e' : i % 3 === 1 ? '#9a2a2a' : '#8a2226', 1 + i, 3, 1, 62 - (i % 2));
      Q('#e8b84a', 1, 34, 12, 2); Q('#c79a2e', 6, 36, 2, 3);
    }, null);
  }
  sprite('drum', 16, 16, 444, 236, s => {
    s.E(O, 8, 9, 7, 6); s.P('#8a2a2a', 2, 6, 12, 8); s.P('#a83a32', 2, 6, 3, 8); s.P('#5a1a16', 12, 6, 2, 8);
    for (let x = 3; x < 13; x += 3) s.P('#e8b84a', x, 7, 1, 6);
    s.E('#e8dcc0', 8, 6, 6, 2); s.E('#c8b890', 8, 6.5, 4, 1); s.P('#5a3622', 5, 0, 1, 4);
  }, [436, 230, 16, 6]);
  sprite('musicstand', 12, 24, 386, 238, s => {
    s.P(O, 5, 8, 2, 16); s.P('#3a3440', 3, 22, 6, 2);
    s.P(O, 0, 0, 12, 9); s.P('#3a3440', 1, 1, 10, 7); s.P('#f4ead0', 2, 1, 8, 6);
    for (let i = 0; i < 3; i++) s.P('#22202e', 3, 2 + i * 2, 6, 1);
  }, null);
  sprite('piano', 32, 30, 438, 304, s => {
    const Q = s.P;
    Q(O, 0, 0, 32, 30); Q('#4a2418', 1, 1, 30, 28); Q('#6a3424', 1, 1, 30, 2); Q('#2a120c', 27, 1, 4, 28);
    Q('#c79a2e', 4, 4, 22, 1); Q('#3a1a12', 4, 6, 22, 7);
    Q(O, 0, 13, 32, 5); Q('#f4ead0', 2, 14, 26, 3); for (let x = 3; x < 28; x += 3) Q('#22202e', x, 14, 1, 2);
    Q('#3a1a12', 3, 19, 24, 9); Q('#5a2a1c', 3, 19, 24, 1); s.candle(26, 4, 3); s.P('#f4ead0', 8, 2, 8, 3);
  }, [422, 296, 32, 8]);
  sprite('cases', 24, 18, 376, 314, s => {
    s.P(O, 0, 6, 22, 11); s.P('#3a3440', 1, 7, 20, 9); s.P('#5a5468', 1, 7, 20, 1); s.P('#c79a2e', 10, 10, 2, 2);
    s.E(O, 14, 5, 8, 5); s.E('#8a4a2a', 14, 5, 7, 4); s.P('#c98a5a', 9, 3, 8, 1);
  }, [364, 308, 24, 6]);
  L(410, 250, 80, [255, 170, 110], 0.55);

  // --- on top: the front wall, and bunting over the stage ---
  {
    const t = kit(tp, 0, 0, []);
    t.P('#2a1a14', 0, 322, W, 14); t.P('#4a2e20', 0, 322, W, 3); t.P('#6a4430', 0, 322, W, 1); t.P(O, 0, 325, W, 1);
    const flags = ['#c8262c', '#e8b84a', '#2f7a5a', '#3f86b5', '#c98aff'];
    for (let x = 366, i = 0; x < 452; x += 7, i++) {
      const sag = Math.round(Math.sin((x - 366) / 86 * Math.PI) * 7);
      t.P('#c8b890', x, 150 + sag, 7, 1);
      t.P(flags[i % flags.length], x + 1, 151 + sag, 4, 2); t.P(flags[i % flags.length], x + 2, 153 + sag, 2, 2);
    }
  }

  bg.refresh(); topTex.refresh();

  // Seats: where people (and you) can sit. dir: which way you face sitting.
  const seats = [
    // the bar
    ...[368, 388, 408, 428, 448].map(x => ({ x, y: 123, dir: 6, kind: 'stool' })),
    { x: 404, y: 164, dir: 0, kind: 'stool' }, { x: 436, y: 164, dir: 4, kind: 'stool' },
    { x: 364, y: 160, dir: 0, kind: 'stool' }, { x: 392, y: 160, dir: 4, kind: 'stool' },
    // the main hall tables
    { x: 196, y: 148, dir: 0, kind: 'stool' }, { x: 232, y: 148, dir: 4, kind: 'stool' },
    { x: 282, y: 148, dir: 0, kind: 'stool' }, { x: 318, y: 148, dir: 4, kind: 'stool' }, { x: 300, y: 160, dir: 6, kind: 'stool' },
    { x: 238, y: 206, dir: 0, kind: 'stool' }, { x: 274, y: 206, dir: 4, kind: 'stool' },
    { x: 196, y: 252, dir: 0, kind: 'stool' }, { x: 232, y: 252, dir: 4, kind: 'stool' },
    { x: 286, y: 252, dir: 0, kind: 'stool' }, { x: 322, y: 252, dir: 4, kind: 'stool' },
    // the booths
    ...[160, 214, 268].flatMap(bx => [
      { x: bx + 12, y: 292, dir: 2, kind: 'bench' }, { x: bx + 28, y: 292, dir: 2, kind: 'bench' },
      { x: bx + 12, y: 316, dir: 6, kind: 'bench' }, { x: bx + 28, y: 316, dir: 6, kind: 'bench' }
    ]),
    // the hearth nook: two armchairs and the rug
    { x: 40, y: 157, dir: 2, kind: 'chair' }, { x: 144, y: 157, dir: 2, kind: 'chair' },
    { x: 92, y: 126, dir: 6, kind: 'floor' }, { x: 70, y: 138, dir: 6, kind: 'floor' }, { x: 114, y: 138, dir: 6, kind: 'floor' },
    // the library
    { x: 34, y: 263, dir: 2, kind: 'chair' }, { x: 128, y: 262, dir: 6, kind: 'stool' }, { x: 98, y: 286, dir: 6, kind: 'floor' }
  ];
  // stools at tables are drawn by TavernScene, so they sort with the people on them
  const stoolsAt = seats.filter(s => s.kind === 'stool' && s.y !== 123);
  const lanterns = [{ x: 214, y: 118 }, { x: 300, y: 118 }, { x: 256, y: 156 }, { x: 214, y: 200 }, { x: 304, y: 200 }, { x: 84, y: 216 }, { x: 420, y: 112 }];
  lanterns.forEach(l => lights.push({ x: l.x, y: l.y + 16, r: 72, col: [255, 190, 110], a: 0.7 }));

  // where you can stand at all (walls and furniture are in blocks)
  const open = (x, y) => {
    if (x < 14 || x >= W - 14 || y >= 321) return false;
    if (y >= 74) return true;
    return y >= 58 && ((x >= 212 && x < 252) || (x >= 286 && x < 330));   // up the stairs, or into the Arena hall
  };
  const steam = [];
  [[214, 148], [300, 148], [256, 206], [214, 252], [304, 252], [420, 164], [180, 304], [234, 304], [288, 304]].forEach(([x, y]) => steam.push([x - 6, y - 16], [x + 6, y - 16]));

  return {
    width: W, height: H, lights, sprites, blocks, seats, stoolsAt, glows, open,
    spots: {
      fire: { x: 90, y: 92, r: 30 }, codex: { x: 84, y: 270, r: 22 }, arena: { x: 308, y: 104, r: 22 },
      bar: { x: 408, y: 126, r: 44 }, stage: { x: 412, y: 262, r: 34 }, board: { x: 214, y: 154, r: 26 },
      window: { x: 148, y: 86, r: 18 }, map: { x: 186, y: 100, r: 14 }, shelves: { x: 50, y: 228, r: 22 }
    },
    stairs: { x: 232, y: 96, r: 22 },
    exit: { x: 232, y: 66, w: 40 },
    motes: { ember: [78, 102, 48, 66], dust: [20, 460, 80, 316], codex: [76, 92, 232, 240], arena: [296, 320, 22, 70], steam },
    lanterns,
    fire: { x: 90, y: 73 }
  };
}

// The moving bits: fire frames, a hanging lantern, emote icons, ember, the
// tavern's own people (barkeep, bard, server) and the instrument.
export function makeTavernBits(scene) {
  const canvas = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w, h);
    draw(kit(tex.getContext()));
    tex.refresh();
  };
  // fire: 4 frames, 30x24, feet on the bottom row
  for (let f = 0; f < 4; f++) canvas('tav_fire_' + f, 30, 24, k => {
    const tongues = [[6, 11], [11, 18], [15, 22], [19, 16], [24, 10]];
    tongues.forEach(([x, h], i) => {
      const hh = Math.round(h * (0.75 + 0.25 * Math.abs(Math.sin(f * 1.7 + i * 2.1))));
      const sway = Math.round(Math.sin(f * 1.3 + i) * 1.5);
      for (let y = 0; y < hh; y++) {
        const t = y / hh, w = Math.max(1, Math.round((1 - t) * 5));
        const xx = x + Math.round(sway * t) - Math.floor(w / 2);
        k.P(t > 0.7 ? '#c8262c' : t > 0.4 ? '#ff8a3a' : '#ffb84a', xx, 23 - y, w, 1);
        if (t < 0.45 && w > 2) k.P('#fff3b8', xx + 1, 23 - y, w - 2, 1);
      }
    });
    k.P('#ffd75e', 4, 22, 22, 2);
  });
  // a hanging lantern (the chain is drawn by the scene as a thin rectangle)
  canvas('tav_lantern', 10, 14, k => {
    k.P(O, 2, 0, 6, 2); k.P(O, 1, 2, 8, 11); k.P('#3a3440', 2, 2, 6, 1);
    k.P('#ffd75e', 2, 3, 6, 8); k.P('#fff3b8', 3, 4, 2, 5); k.P('#ff8a3a', 6, 5, 1, 5);
    k.P('#3a3440', 4, 3, 1, 8); k.P('#3a3440', 2, 11, 6, 1); k.P(O, 3, 13, 4, 1);
  });
  canvas('tav_stoolimg', 12, 10, k => k.stool(6, 10));
  // emote and speech icons
  canvas('tav_note', 5, 7, k => { k.P('#ffffff', 3, 0, 1, 6); k.P('#ffffff', 3, 0, 2, 1); k.P('#ffffff', 1, 4, 3, 3); k.P('#c98aff', 1, 5, 2, 1); });
  canvas('tav_hand', 9, 10, k => {
    k.P(O, 1, 0, 7, 10);
    [[2, 1], [3, 0], [4, 0], [5, 1]].forEach(([x, y]) => k.P('#faba95', x, y + 1, 1, 5));
    k.P('#faba95', 2, 5, 5, 4); k.P('#faba95', 6, 4, 1, 3); k.P('#e09a78', 2, 8, 5, 1);
  });
  canvas('tav_mug', 9, 9, k => {
    k.P(O, 0, 0, 8, 9); k.P(O, 7, 2, 2, 5);
    k.P('#f4ead0', 1, 1, 6, 2); k.P('#8a5a3a', 1, 3, 6, 5); k.P('#c79a2e', 1, 4, 6, 1); k.P('#8a5a3a', 7, 3, 1, 3);
  });
  canvas('tav_spark', 5, 5, k => { k.P('#fff3b8', 2, 0, 1, 5); k.P('#fff3b8', 0, 2, 5, 1); k.P('#ffffff', 2, 2); });
  canvas('tav_zz', 7, 7, k => { k.text('Z', 0, 0, '#c9b8ff'); k.text('Z', 4, 2, '#ffffff'); });
  canvas('tav_lute', 14, 10, k => {
    k.E(O, 4, 5, 4.5, 4.5); k.E('#c8946a', 4, 5, 3.5, 3.5); k.E('#a8703a', 5, 6, 2, 2); k.P('#3a2216', 4, 5);
    k.P(O, 7, 3, 7, 3); k.P('#6a4430', 7, 4, 7, 1); k.P('#3a2216', 12, 3, 2, 3);
  });
  canvas('tav_book', 10, 8, k => { k.P(O, 0, 0, 10, 8); k.P('#f4ead0', 1, 1, 4, 6); k.P('#e8dcc0', 5, 1, 4, 6); k.P('#2a8ab0', 2, 3, 2, 1); k.P('#2a8ab0', 6, 3, 2, 1); k.P('#c8262c', 5, 1, 1, 7); });
  // the tavern cat, curled up asleep (two frames, breathing)
  for (let f = 0; f < 2; f++) canvas('tav_cat_' + f, 14, 9, k => {
    k.E(O, 7, 5 - f * 0.3, 6.5, 4 + f * 0.3); k.E('#e8802e', 7, 5, 5.5, 3 + f * 0.3); k.E('#f4a85e', 6, 4, 3, 1.5);
    k.P('#b85a1e', 4, 3, 1, 4); k.P('#b85a1e', 8, 2, 1, 4);
    k.P(O, 1, 3, 4, 4); k.P('#e8802e', 2, 4, 3, 2); k.P(O, 1, 2); k.P(O, 4, 2); k.P('#f4ead0', 3, 6, 2, 1);
    k.P('#e8802e', 11, 7, 3, 1); k.P('#f4ead0', 13, 7);
  });
  canvas('tav_cat_up', 12, 10, k => {   // sitting up, awake
    k.P(O, 2, 0, 8, 10); k.P(O, 1, 0, 2, 3); k.P(O, 9, 0, 2, 3);
    k.P('#e8802e', 3, 1, 6, 8); k.P('#e8802e', 2, 1, 1, 2); k.P('#e8802e', 9, 1, 1, 2); k.P('#f4ead0', 4, 5, 4, 4);
    k.P('#9fcf6a', 4, 3); k.P('#9fcf6a', 7, 3); k.P('#c8262c', 5, 4, 2, 1); k.P('#e8802e', 10, 7, 2, 1);
  });
  // the tavern's own people, painted like everyone else in the game
  paintPeople(scene, {
    tav_keep: { skin: 'tan', tunic: '#6a3f2a', vest: '#e7dfcc', legs: '#3a2a22', hat: 'band', hatCol: '#c8262c', moustache: '#3a2a22', sash: '#c79a2e', item: 'tray' },
    tav_bard: { skin: 'fair', tunic: '#2f6b5a', legs: '#5a4630', hat: 'plume', hatCol: '#8a2a2a', trim: '#e8b84a', sash: '#c79a2e', boots: '#3a2216' },
    tav_server: { skin: 'brown', robe: '#8a3a4a', hat: 'scarf', hatCol: '#f4d03f', collar: '#f1ece0', item: 'tray' },
    tav_reader: { skin: 'dark', robe: '#3f5f8a', hat: 'cap', hatCol: '#e8b84a', collar: '#f1ece0', item: 'book', beard: '#d8d8d8' }
  });
}

// Lighting for the inside: the same recipe as the hub's bake (hubart.js),
// but with its own picture names, a warm dim room instead of a blue night,
// and a little softer bloom.
export function bakeTavernLight(scene, W, H, lights, o = {}) {
  const amb = o.ambient || [0.44, 0.34, 0.42], power = o.power ?? 1.2, bloomK = o.bloom ?? 1.25;
  const lm = new Float32Array(W * H * 3), bl = new Float32Array(W * H * 3);
  for (let i = 0; i < W * H; i++) { lm[i * 3] = amb[0]; lm[i * 3 + 1] = amb[1]; lm[i * 3 + 2] = amb[2]; }
  for (const Lt of lights) {
    const r = Lt.r, a = Lt.a ?? 1, col = Lt.col.map(v => v / 255);
    const x0 = Math.max(0, Math.floor(Lt.x - r)), x1 = Math.min(W - 1, Math.ceil(Lt.x + r));
    const y0 = Math.max(0, Math.floor(Lt.y - r)), y1 = Math.min(H - 1, Math.ceil(Lt.y + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - Lt.x, y - Lt.y) / r;
      if (d >= 1) continue;
      const dither = ((x + y) & 1) * 0.06 - 0.03;
      const f = Math.max(0, Math.min(1, Math.floor(((1 - d) ** 1.5 + dither) * 8) / 8)) * a * power;
      const b = Math.max(0, 1 - d * 2.2) ** 2 * 0.12 * a;
      const i = (y * W + x) * 3;
      for (let j = 0; j < 3; j++) { lm[i + j] += f * col[j]; bl[i + j] += b * col[j]; }
    }
  }
  const make = k => { if (scene.textures.exists(k)) scene.textures.remove(k); return scene.textures.createCanvas(k, W, H); };
  const tl = make('tav_light'), tb = make('tav_bloom');
  const cl = tl.getContext(), cb = tb.getContext();
  const il = cl.getImageData(0, 0, W, H), ib = cb.getImageData(0, 0, W, H);
  for (let p = 0; p < W * H; p++) {
    for (let j = 0; j < 3; j++) {
      const v = lm[p * 3 + j];
      il.data[p * 4 + j] = Math.round(Math.min(1, v) * 255);
      ib.data[p * 4 + j] = Math.round(Math.min(1, (bl[p * 3 + j] + Math.max(0, v - 1) * 0.28) * bloomK) * 255);
    }
    il.data[p * 4 + 3] = 255; ib.data[p * 4 + 3] = 255;
  }
  cl.putImageData(il, 0, 0); cb.putImageData(ib, 0, 0);
  tl.refresh(); tb.refresh();
}

// ---------- the way in, on Rift Island ----------

// The Lost Hour is in the cellar under the clock tower. The tower's own door
// on the plaza is the way in: it stands open, warm light spills out, a sign
// hangs beside it and strings of lights run from the tower to the lamps.
// TAV_DOOR is the doorstep on the hub map: walk up into it to go inside.
export const TAV_DOOR = { x: 284, y: 158 };

// Paints all that into the hub's pictures and adds the sign and the
// chalkboard to `art` (from paintHub). Call it after paintHub and before
// bakeLight, so the new lights are baked in.
export function paintTavernEntrance(scene, art) {
  const D = TAV_DOOR;
  const sprite = (key, w, h, fx, fy, draw, block) => {
    const k2 = 'hub_' + key;
    if (scene.textures.exists(k2)) scene.textures.remove(k2);
    const tex = scene.textures.createCanvas(k2, w, h);
    draw(kit(tex.getContext(), Math.round(fx - w / 2), fy - h, art.lights), w, h);
    tex.refresh();
    art.sprites.push({ key: k2, x: fx, y: fy, w, h });
    if (block) art.blocks.push(block);
  };

  // The tower door, opened: warm light and the top of the cellar stairs.
  const tower = scene.textures.get('hub_tower');
  const twSprite = art.sprites.find(sp => sp.key === 'hub_tower');
  if (tower && twSprite) {
    const ox = Math.round(twSprite.x - twSprite.w / 2), oy = twSprite.y - twSprite.h;
    const t = kit(tower.getContext(), ox, oy, art.lights);
    const x0 = D.x - 6 - ox, y0 = D.y - 21 - oy, w = 12, h = 18;   // inside the frame
    for (let y = 0; y < h; y++) {
      const k = y / h;
      t.P(`rgb(${Math.round(255 - 60 * k)},${Math.round(178 - 100 * k)},${Math.round(80 - 50 * k)})`, x0, y0 + y, w, 1);
    }
    // stairs going down and away, in the light
    for (let i = 0; i < 4; i++) {
      const sy = y0 + 7 + i * 3;
      t.P('#5a2a14', x0 + 2, sy, w - 3, 1);
      t.P('#ffd79a', x0 + 2, sy + 1, w - 3, 1);
    }
    t.P('rgba(255,250,230,0.9)', x0 + 4, y0 + 2, 4, 3);       // a lamp far below
    // the door itself, swung open against the left of the frame
    t.P(O, x0 - 1, y0 - 1, 4, h + 1); t.P('#6a4430', x0, y0, 2, h); t.P('#8a5a3a', x0, y0, 1, h); t.P('#c79a2e', x0 + 1, y0 + 9, 1, 1);
    // a little lantern over the door
    t.P(O, x0 + 4, y0 - 6, 5, 6); t.P('#ffd75e', x0 + 5, y0 - 5, 3, 4); t.P('#fff3b8', x0 + 5, y0 - 5, 1, 2);
    tower.refresh();
    t.L(x0 + 6, y0 + 24, 56, [255, 160, 80], 0.8);
  }

  // A welcome mat and a pool of warm light on the cobbles.
  for (const key of ['hub', 'hub_b']) {
    if (!scene.textures.exists(key)) continue;
    const g = kit(scene.textures.get(key).getContext());
    g.E('rgba(255,190,100,0.18)', D.x, D.y + 10, 18, 9);
    g.E('rgba(255,200,120,0.18)', D.x, D.y + 7, 11, 5);
    g.P('#3a2216', D.x - 7, D.y + 1, 14, 5); g.P('#a83a32', D.x - 6, D.y + 2, 12, 3); g.P('#d8b05a', D.x - 5, D.y + 3, 10, 1);
    scene.textures.get(key).refresh();
  }

  // The hanging sign, on an iron bracket out of the left side of the tower.
  // The board is 30x22 inside its gold trim. The words sit in the left part,
  // the mug in the right part, each with clear space around it.
  sprite('tv_sign', 40, 46, 250, D.y + 4, s => {
    const Q = s.P;
    Q('#2a2430', 16, 2, 24, 2); Q('#4a4458', 17, 2, 22, 1); Q('#2a2430', 37, 0, 2, 6);      // the bracket
    Q('#2a2430', 18, 4, 1, 4); Q('#2a2430', 34, 4, 1, 4);                                    // chains
    const bx0 = 1, by0 = 8, bw = 38, bh = 24;
    Q(O, bx0, by0, bw, bh); Q('#3a2216', bx0 + 1, by0 + 1, bw - 2, bh - 2); Q('#2a160e', bx0 + 1, by0 + bh - 3, bw - 2, 2);
    Q('#c79a2e', bx0 + 1, by0 + 1, bw - 2, 1); Q('#c79a2e', bx0 + 1, by0 + bh - 2, bw - 2, 1);
    Q('#c79a2e', bx0 + 1, by0 + 1, 1, bh - 2); Q('#c79a2e', bx0 + bw - 2, by0 + 1, 1, bh - 2);
    // inside the trim: x 3..35, y 10..29. Words in x 3..24, mug in x 26..35.
    s.label('LOST', 3, 24, 12, '#ffd75e', 2, '#120a06');
    s.label('HOUR', 3, 24, 20, '#ffd75e', 2, '#120a06');
    s.mug(27, 25, '#a8683e');                                                                // a little mug
    Q('rgba(255,240,180,0.55)', 28, 17, 1, 1); Q('rgba(255,240,180,0.55)', 30, 15, 1, 1);      // steam
  }, null);

  // A chalkboard on the plaza: the first thing you pass when you land.
  // The slate is 26 wide; WARM is 19 wide, so it has room on both sides.
  sprite('tv_board', 32, 28, D.x + 24, D.y + 22, s => {
    const Q = s.P;
    Q(O, 1, 0, 30, 24); Q('#5a3622', 2, 1, 28, 22); Q('#7a4e34', 2, 1, 28, 1); Q('#2e3a34', 3, 3, 26, 18);
    s.label('WARM', 3, 28, 5, '#f4ead0', 2);
    s.mug(17, 19, '#f4ead0'); Q('#ffd75e', 18, 12, 1, 1); Q('#ffd75e', 20, 11, 1, 1);         // a mug, steaming
    Q('#f4ead0', 7, 15, 6, 1); Q('#f4ead0', 8, 14, 1, 3); Q('#f4ead0', 9, 13, 1, 1); Q('#f4ead0', 9, 17, 1, 1);   // an arrow to the door
    Q(O, 3, 23, 2, 5); Q(O, 27, 23, 2, 5); Q('#4a2e20', 4, 23, 1, 4); Q('#4a2e20', 27, 23, 1, 4);
  }, [D.x + 10, D.y + 19, 28, 3]);

  // Strings of little lights from the tower to the two lamps beside it.
  if (scene.textures.exists('hub_top')) {
    const top = kit(scene.textures.get('hub_top').getContext(), 0, 0, art.lights);
    const strand = (ax, ay, bx, by, sag) => {
      const n = Math.round(Math.hypot(bx - ax, by - ay));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k + Math.sin(k * Math.PI) * sag);
        top.P('#2a2430', x, y);
        if (i % 7 === 3) {
          const col = ['#ffd75e', '#ff9a5a', '#fff3b8', '#ff7a8a'][(i / 7 | 0) % 4];
          top.P(col, x, y + 1, 2, 2); top.P('#fffbe8', x, y + 1);
          top.L(x + 1, y + 2, 12, [255, 200, 120], 0.45);
        }
      }
    };
    strand(265, 104, 216, 124, 3);   // over the top of the sign
    strand(308, 112, 360, 133, 9);
    scene.textures.get('hub_top').refresh();
  }
}
