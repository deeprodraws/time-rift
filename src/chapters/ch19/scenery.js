// Chapter 19's own ground, walls, skies, houses and crags. Everything is
// painted once into textures and laid over the shared map, so nothing of the
// shared grass and stone is left showing. Light comes from the upper left and
// every standing thing throws a shadow down and to the right.
//
// ground(scene, theme, rows, decor) makes three textures and returns their key:
//   key, key + '_b' (water one step on) and key + '_top' (drawn over the people).
import { PAL, sh, hash, tex } from './art.js';

const SHADOW = '#1c0e30';

// What each place is made of: earth, road, terrace or cliff face, garden wall.
// "sky" is how many rows at the top are sky.
const LAND = {
  hidalgo:     { sky: 6, earth: '#b8804a', road: '#96583a', face: '#c8744a', wall: '#f0dfb8' },
  andes:       { sky: 7, earth: '#857f8c', road: '#b0a096', face: '#6e6272', wall: '#6a6478' },
  mexico:      { sky: 4, earth: '#a58c48', road: '#8c4c3a', face: '#b05e42', wall: '#efd49a' },
  buenosaires: { sky: 0, earth: '#a89a70', road: '#76708a', face: '#a0624a', wall: '#d88a5a' },
  rio:         { sky: 3, earth: '#4c8c40', road: '#c89870', face: '#9a5236', wall: '#2f7a4a' },
  panama:      { sky: 3, earth: '#467a3c', road: '#a85c34', face: '#b4603c', wall: '#2f6a40' },
};

// smooth patches, so the earth never reads as flat squares
function soft(x, y, size, s) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
  const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// irregular boulders: each pixel pair belongs to its nearest rock centre, lit
// from the upper left with a dark crevice where two rocks meet
function rock(R, x0, y0, w, h, base, dim = 0) {
  for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) {
    let best = 1e9, next = 1e9, bx = 0, by = 0, id = 0;
    const gx = Math.floor(x / 14), gy = Math.floor(y / 11);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = (gx + i) * 14 + hash(gx + i, gy + j, 21) * 14, cy = (gy + j) * 11 + hash(gx + i, gy + j, 22) * 11;
      const d = Math.hypot(x - cx, (y - cy) * 1.15);
      if (d < best) { next = best; best = d; bx = cx; by = cy; id = hash(gx + i, gy + j, 23); } else if (d < next) next = d;
    }
    const lit = (bx - x) + (by - y) * 1.4;
    const k = (id - 0.5) * 1.1 + (lit > 5 ? 0.9 : lit < -5 ? -0.8 : 0) - dim;
    R(next - best < 1.7 ? sh(base, -2 - dim) : sh(base, k), x, y, 2, 2);
  }
}

function painter(c) {
  const R = (col, x, y, w = 1, h = 1, a = 1) => {
    if (w <= 0 || h <= 0) return;
    c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.globalAlpha = 1;
  };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    for (let j = -ry; j <= ry; j++) { const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.5)))); R(col, cx - half, cy + j, half * 2 + 1, 1, a); }
  };
  return { R, E };
}

export function ground(scene, theme, rows, decor = []) {
  const L = LAND[theme] || LAND.hidalgo;
  const key = 'c19_ground_' + theme;
  if (scene.textures.exists(key)) return key;
  const W = rows[0].length, H = rows.length;
  const make = k => scene.textures.createCanvas(k, W * 16, H * 16);
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const at = (x, y) => rows[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))];
  const FLOOR = '.,_vsd';
  const under = (x, y) => {   // what lies beneath a picture or a thing
    const c = at(x, y);
    if (FLOOR.includes(c) || c === '~') return c;
    for (const [sx, sy] of [[1, 0], [0, 1]]) for (let d = 1; d < 10; d++) for (const k of [-d, d]) { const n = at(x + sx * k, y + sy * k); if ('.,_d~'.includes(n)) return n; }
    return '.';
  };

  [texA, texB].forEach((t, f) => {
    const c = t.getContext(), { R, E } = painter(c);
    for (let ty = L.sky; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const x = tx * 16, y = ty * 16, ch = under(tx, ty), n = i => hash(tx, ty, i);
      if (ch === '~') water(R, E, theme, L, at, tx, ty, f);
      else if (ch === 'v') planks(R, theme, at, tx, ty);
      else if (ch === 's') {
        for (let j = 0; j < 16; j += 4) { R(sh(L.face, 1.6), x, y + j, 16, 2); R(L.face, x, y + j + 2, 16, 1); R(sh(L.face, -1.6), x, y + j + 3, 16, 1); }
        if (at(tx - 1, ty) !== 's') { R(sh(L.face, -1), x, y, 3, 16); R(sh(L.face, 1.8), x, y, 1, 16); }
        if (at(tx + 1, ty) !== 's') { R(sh(L.face, -1.6), x + 13, y, 3, 16); R(SHADOW, x + 11, y, 2, 16, 0.3); }
      } else if (ch === '_') paving(R, theme, tx, ty);
      else {
        const base = ch === ',' ? L.road : ch === 'd' ? '#bc7a4c' : L.earth;
        R(base, x, y, 16, 16);
        for (let j = 0; j < 16; j += 2) for (let i = 0; i < 16; i += 2) {
          const v = soft(x + i, y + j, 27, 7) * 0.65 + soft(x + i, y + j, 9, 8) * 0.35;
          if (theme === 'andes' && ch !== ',' && v > 0.52) R(v > 0.6 ? '#eef2fa' : '#c2c8dc', x + i, y + j, 2, 2);
          else if (v > 0.6) R(sh(base, 0.55), x + i, y + j, 2, 2);
          else if (v < 0.38) R(sh(base, -0.55), x + i, y + j, 2, 2);
        }
        for (let i = 0; i < (theme === 'andes' ? 1 : 4); i++) { const px = x + (n(i) * 13 | 0), py = y + (n(i + 20) * 13 | 0); R(sh(base, -1.3), px, py + 1, 3, 1); R(sh(base, 1.3), px, py, 2, 1); }
        if (ch === ',') {
          if (theme === 'buenosaires') paving(R, theme, tx, ty, L.road);
          else if (theme === 'rio') { R('#e8c48c', x, y + 2, 16, 1); R('#a8744c', x, y + 13, 16, 1); }
          else if (theme === 'andes') { E(sh(base, -0.7), x + 4 + (n(50) * 8 | 0), y + 4 + (n(51) * 8 | 0), 3, 2); E(sh(base, 0.9), x + 3 + (n(50) * 8 | 0), y + 3 + (n(51) * 8 | 0), 2, 1); }
          else for (const ry of [4, 11]) { const off = (n(ry) * 6 | 0); R(sh(base, -0.8), x + off, y + ry, 10, 1); R(sh(base, 0.7), x + off, y + ry + 1, 10, 1); }
          for (const [dy, edge] of [[-1, 0], [1, 13]]) {
            const beside = under(tx, ty + dy);
            if (beside !== ',' && beside !== '~') for (let i = 0; i < 16; i += 4) { R(sh(L.road, -1.4), x + i, y + edge + (n(i) * 2 | 0), 4, 2); R(sh(L.road, 1), x + i, y + edge + (n(i) * 2 | 0), 3, 1); }
          }
        } else if (theme === 'panama' && n(40) > 0.6 && at(tx, ty) === '.' && at(tx, ty - 1) === '.' && at(tx, ty + 1) === '.') {
          E(SHADOW, x + 11, y + 12, 9, 4, 0.35);
          for (const [dx, dy, col] of [[-1, 2, '#1f5a34'], [6, 0, '#2f7a3c'], [1, -3, '#58a848']]) E(col, x + 6 + dx, y + 8 + dy, 7, 5);
          for (let i = 0; i < 5; i++) R('#8cd060', x + 2 + (n(i + 41) * 9 | 0), y + 2 + (n(i + 46) * 6 | 0), 3, 1);
        } else if (theme !== 'andes' && n(32) > 0.66) {
          const gx = x + 3 + (n(33) * 8 | 0), gy = y + 5 + (n(34) * 8 | 0), leaf = theme === 'mexico' || theme === 'hidalgo' ? '#7a8a3a' : '#2f6a34';
          R(sh(leaf, 1), gx, gy, 1, 3); R(leaf, gx + 2, gy - 2, 1, 5); R(sh(leaf, -1), gx + 4, gy, 1, 3);
          if (n(35) > 0.6) R(['#f4d27a', '#e8506a', '#f4f1e8', PAL.sun][n(36) * 4 | 0], gx + 2, gy - 3, 2, 2);
        } else if (theme === 'hidalgo' && n(37) > 0.8) { R(sh(base, -1.5), x + 3, y + 7, 6, 1); R(sh(base, -1.5), x + 8, y + 8, 4, 1); R(sh(base, -1.5), x + 11, y + 9, 1, 3); }
      }
    }

    // walls, rocks and cliffs
    for (let ty = L.sky; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const ch = at(tx, ty), x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 70);
      if (ch === 'H') face(R, theme, L, at, tx, ty);
      else if (ch === 'E') {                  // dressed stone embankment with coping and bollards
        R('#a89880', x, y, 16, 16);
        for (let j = 0; j < 3; j++) { R('#6e604e', x, y + 7 + j * 4, 16, 1); R('#6e604e', x + (j % 2) * 7 + 3, y + 4 + j * 4, 1, 3); R('#c8b89c', x, y + 4 + j * 4, 16, 1); }
        R('#f0e4c8', x, y, 16, 3); R(SHADOW, x, y + 3, 16, 2, 0.4);
        if (at(tx, ty + 1) === '~') R('#3a5a50', x, y + 13, 16, 3);
        if (!(tx % 4)) { R(SHADOW, x + 9, y + 2, 7, 3, 0.35); R('#2a2430', x + 6, y - 4, 4, 7); R('#6a6478', x + 6, y - 4, 1, 7); R('#2a2430', x + 5, y - 5, 6, 2); }
      }
      else if (theme === 'andes' && at(tx, ty + 1) === '~' && ch !== 'v' && under(tx, ty) !== '~') {
        R('#4a3424', x, y + 9, 16, 1); R('#d8b878', x, y + 8, 16, 1);
        if (tx % 2) { R(SHADOW, x + 8, y + 13, 7, 3, 0.35); R('#5a3e30', x + 5, y + 4, 3, 11); R('#a07a54', x + 5, y + 4, 1, 11); R('#f8faff', x + 5, y + 3, 3, 2); }
      }
      else if (ch === 'C') {                  // limewashed garden wall with tile coping and bougainvillea
        R(L.wall, x, y, 16, 16); R(sh(L.wall, -0.8), x, y + 12, 16, 4);
        R(PAL.terra, x, y, 16, 5); for (let i = 0; i < 16; i += 4) { R(sh(PAL.terra, 1.2), x + i, y, 2, 4); R(sh(PAL.terra, -1.4), x + i + 3, y, 1, 5); }
        R(SHADOW, x, y + 5, 16, 3, 0.35);
        if ((tx * 7 + ty * 5) % 9 < 3) { E('#2f6a34', x + 8, y + 7, 7, 4); for (let i = 0; i < 9; i++) R(i % 3 ? '#d8306a' : '#f46a90', x + 2 + (n(i + 20) * 11 | 0), y + 3 + (n(i + 30) * 8 | 0), 2, 2); }
      }
    }
  });

  // shadows: from walls on the ground, and long ones from buildings and big things
  [texA, texB].forEach(t => {
    const c = t.getContext(), { R } = painter(c);
    const tall = ch => ch === 'H' || ch === 'M' || ch === 'C';
    for (let ty = L.sky; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      if (tall(at(tx, ty)) || at(tx, ty) === '~') continue;
      const x = tx * 16, y = ty * 16;
      if (ty > L.sky && tall(at(tx, ty - 1))) { R(SHADOW, x, y, 16, 7, 0.4); R(SHADOW, x, y + 7, 16, 6, 0.2); }
      if (tx && tall(at(tx - 1, ty))) { R(SHADOW, x, y, 7, 16, 0.34); R(SHADOW, x + 7, y, 5, 16, 0.16); }
    }
    c.globalAlpha = 0.38; c.fillStyle = SHADOW;
    for (const [sprite, ax, ay, o] of decor) {
      if ((o && o.flat) || /ship|steamer/.test(sprite) || !scene.textures.exists(sprite)) continue;
      const img = scene.textures.get(sprite).getSourceImage();
      const half = img.width * 0.42, cx = ax * 16 + 8 + ((o && o.dx) || 0), base = ay * 16 + 13, reach = Math.min(34, img.height * 0.4), up = img.height * 0.55;
      c.beginPath();
      c.moveTo(cx - half, base); c.lineTo(cx - half + reach * 0.6, base + reach * 0.45); c.lineTo(cx + half + reach, base + reach * 0.45);
      c.lineTo(cx + half + reach, base - up + reach * 0.45); c.lineTo(cx + half, base - up); c.lineTo(cx + half, base);
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  });

  // things that reach above their own square
  const { R: RT, E: ET } = painter(texTop.getContext());
  [texA, texB].forEach((t, f) => {
    const { R, E } = painter(t.getContext());
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const ch = at(tx, ty), x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 90);
      const up = (col, px, py, w, h) => (py < y ? RT : R)(col, px, py, w, h);
      if (ch === 'M' && ty >= L.sky) {        // a rock spire
        R(sh(L.wall, -0.8), x, y, 16, 16);
        const px = x + 4 + (n(1) * 9 | 0), h = 20 + (n(2) * 14 | 0);
        for (let j = 0; j < h; j++) {
          const half = Math.min(11, 1 + j * 0.55) | 0, yy = y + 16 - h + j, lx = Math.max(x - 3, px - half), rx = Math.min(x + 19, px + half);
          up(sh(L.wall, 1), lx, yy, px - lx, 1); up(sh(L.wall, -1.1), px, yy, rx - px, 1);
          if (j < 8) { up('#f8faff', lx, yy, px - lx, 1); up('#a8b8dc', px, yy, rx - px, 1); }
        }
      } else if (ch === 'Q' && (tx === 0 || tx === W - 1) && ty % 4) {
        E('#1f5a30', x + 9, y + 10, 8, 6); E('#3f8a40', x + 7, y + 7, 7, 5); E('#6fc04c', x + 5, y + 5, 3, 2);
        if (n(3) > 0.5) { R('#d8306a', x + 4, y + 8, 2, 2); R('#f46a90', x + 10, y + 5, 2, 2); }
      } else if (ch === 'Q') {                // a tall palm
        const s = f ? 1 : 0;
        R(SHADOW, x + 11, y + 11, 14, 5, 0.3);
        for (let i = 0; i < 11; i++) { up(i % 2 ? '#b08a54' : '#8a6238', x + 7, y + 13 - i * 3, 3, 3); up('#5e4429', x + 9, y + 13 - i * 3, 1, 3); }
        for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.6], [0.8, -0.6], [-0.7, 0.6], [0.7, 0.6]]) for (let i = 1; i < 15; i++) {
          const lx = x + 8 + dx * i + (i > 9 ? s * Math.sign(dx) : 0), ly = y - 19 + dy * i * 0.7 + (i * i) / 18;
          RT(dx < 0 ? '#6fc04c' : '#3f8a40', lx, ly, 2, 3); RT('#1f5a30', lx, ly + 3, 1, 2);
        }
        ET('#a8642a', x + 7, y - 17, 2, 2); ET('#8a4a20', x + 11, y - 16, 2, 2);
      } else if (ch === 'T') {                // a wind-bent mountain tree
        R(SHADOW, x + 9, y + 12, 14, 4, 0.3);
        R('#5a3e30', x + 7, y + 3, 3, 12); RT('#5a3e30', x + 8, y - 5, 2, 5); R('#5a3e30', x + 8, y, 2, 3);
        for (const [dx, dy, rx, ry] of [[9, -8, 9, 4], [14, -3, 6, 3], [4, -3, 5, 3]]) { ET('#3a5448', x + dx, y + dy, rx, ry); ET('#6a8a68', x + dx - 2, y + dy - 2, rx - 4, ry - 2); }
      } else if (ch === 'K') {
        R(SHADOW, x + 7, y + 11, 12, 5, 0.3);
        E(sh(L.wall, -1), x + 8, y + 10, 7, 5); E(sh(L.wall, 0.4), x + 7, y + 8, 6, 4); E(sh(L.wall, 1.6), x + 5, y + 6, 2, 1);
        if (theme === 'andes') R('#f4f6ff', x + 3, y + 4, 8, 3);
      } else if (ch === 'J') {                // a painted pot of geraniums
        R(SHADOW, x + 8, y + 13, 10, 3, 0.3);
        R(PAL.terra, x + 4, y + 9, 9, 6); R(sh(PAL.terra, 1.2), x + 3, y + 8, 11, 2); R(sh(PAL.terra, -1), x + 11, y + 10, 2, 5); R(PAL.sky, x + 4, y + 11, 9, 1);
        E('#2f6a34', x + 8, y + 5, 6, 3); for (const [dx, dy] of [[4, 3], [9, 1], [11, 5], [6, 6]]) { R('#e8343f', x + dx, y + dy, 3, 3); R('#ff9a8a', x + dx, y + dy, 1, 1); }
      } else if (ch === 'F') {                // a glazed tile fountain
        R(SHADOW, x + 4, y + 13, 22, 6, 0.3);
        E(PAL.adobe, x + 8, y + 10, 13, 7); E(PAL.sky, x + 8, y + 9, 10, 5); E('#8fe0e6', x + 6 + f * 3, y + 9, 3, 1);
        for (let i = -11; i <= 11; i += 4) R(PAL.sun, x + 8 + i, y + 14, 2, 3);
        up(PAL.adobe, x + 7, y - 7, 3, 16); ET(PAL.adobe, x + 8, y - 6, 6, 2); ET(PAL.sky, x + 8, y - 7, 4, 1);
        for (const dx of [-5, 5]) { RT('#d8f4ff', x + 8 + dx, y - 5 + f, 1, 9); RT('#d8f4ff', x + 8 + dx / 2, y - 9 + f, 1, 3); }
      } else if (ch === 'N') {                // market stall: a woven awning over fruit
        R(SHADOW, x + 6, y + 12, 18, 6, 0.3);
        up('#6a4630', x + 1, y - 6, 1, 21); up('#6a4630', x + 14, y - 6, 1, 21); R('#8a5a34', x, y + 7, 16, 7); R(sh('#8a5a34', 1.2), x, y + 7, 16, 1);
        for (let i = 0; i < 8; i++) E(['#e8802e', '#d8343f', '#e8c83c', '#63a04c'][(i + tx) % 4], x + 2 + i * 2 - (i > 5 ? 1 : 0), y + 6 - (i % 2), 2, 2);
        for (let i = -3; i < 19; i += 4) { const col = [PAL.terra, PAL.sun, PAL.sky, '#d8306a'][((i + 3) / 4) % 4]; RT(col, x + i, y - 14, 4, 8); RT(sh(col, -1), x + i, y - 8, 4, 2); RT('#f4ead0', x + i + 1, y - 6, 2, 2); }
      }
    }
  });
  skyline(painter(texA.getContext()), theme, W * 16, L.sky * 16);
  skyline(painter(texB.getContext()), theme, W * 16, L.sky * 16);
  texA.refresh(); texB.refresh(); texTop.refresh();
  return key;
}

function water(R, E, theme, L, at, tx, ty, f) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i);
  const wet = (a, b) => at(a, b) === '~' || at(a, b) === 'X';
  if (theme === 'andes') {   // a gorge: the walls fall away into blue shadow
    let d = 0; while (d < 4 && at(tx, ty - d - 1) === '~') d++;
    R(['#5a4c62', '#362e4c', '#201c38', '#16142c', '#16142c'][d], x, y, 16, 16);
    if (d < 2) {
      rock(R, x, y, 16, 16, d ? '#4a3e62' : '#7c6a7c', d * 0.3);
      if (!d) { R('#f4f6ff', x, y, 16, 2); R('#b8a8ac', x, y + 2, 16, 3); }
    }
    if (d === 2) { const mid = y + 7 + Math.round(Math.sin(tx / 3) * 4); R('#3a6a94', x, mid, 16, 4); R('#a8d8f0', x + f * 5 + 2, mid + 1, 6, 1); }
    if (d === 1 && n(9) > 0.55) E('#aab4d8', x + 8, y + 12, 12, 4, 0.22);
    if (at(tx, ty + 1) !== '~') { R('#c8c0cc', x, y + 13, 16, 2); R('#f4f6ff', x, y + 15, 16, 1); }
    return;
  }
  const sea = theme === 'buenosaires' ? '#5a7c86' : theme === 'hidalgo' ? '#3a98a4' : theme === 'panama' ? '#2a8088' : '#2478a8';
  R(sea, x, y, 16, 16);
  for (let j = 0; j < 16; j += 4) if (soft(x, y + j, 22, 3) > 0.52) R(sh(sea, -0.7), x, y + j, 16, 4, 0.6);
  for (let i = 0; i < 3; i++) R(i ? sh(sea, 1.4) : '#e8faff', x + (((n(i) * 10) | 0) + f * 4) % 11, y + 2 + i * 5, i ? 5 : 3, 1);
  if (!wet(tx, ty - 1) && ty > L.sky) { R(sh(L.face, -1.2), x, y, 16, 5); R(SHADOW, x, y + 5, 16, 4, 0.35); R('#f4f8ff', x + f * 2, y + 6, 13, 1); }
  if (!wet(tx, ty + 1)) R('#e8f8ff', x + 1 - f, y + 14, 13, 2);
}

function planks(R, theme, at, tx, ty) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i), rope = theme === 'andes';
  R(rope ? '#1a1630' : '#4a2c1c', x, y, 16, 16);
  for (let j = 0; j < 16; j += 4) { R(sh('#a8743f', n(j) - 0.5), x + 1, y + j, 14, rope ? 2 : 3); R('#e0b878', x + 1, y + j, 14, 1); }
  const side = (px, right) => {
    R('#3a2418', px, y, 2, 16);
    if (rope) { R('#d8b878', px + (right ? 1 : 0), y, 1, 16); R('#3a2418', px, y + 6, 2, 5); }
    else { R('#c9a070', px, y + 2, 2, 4); R(SHADOW, px + (right ? 2 : -3), y, 3, 16, 0.35); }
  };
  if (at(tx - 1, ty) !== 'v') side(x, false);
  if (at(tx + 1, ty) !== 'v') side(x + 14, true);
}

function paving(R, theme, tx, ty, tint) {
  const x = tx * 16, y = ty * 16;
  if (theme === 'buenosaires' && !tint) {   // broad chequered flagstones
    const alt = ((tx >> 1) + (ty >> 1)) % 2, col = alt ? '#d8c4a0' : '#c49a84';
    R(col, x, y, 16, 16);
    if (!(tx % 2)) { R(sh(col, -0.9), x, y, 1, 16); R(sh(col, 0.9), x + 1, y, 1, 16); }
    if (!(ty % 2)) { R(sh(col, -0.9), x, y, 16, 1); R(sh(col, 0.9), x, y + 1, 16, 1); }
    if (hash(tx, ty, 8) > 0.8) R(sh(col, -0.6), x + 4, y + 5 + (hash(tx, ty, 9) * 6 | 0), 7, 1);
  } else if (theme === 'buenosaires') rock(R, x, y, 16, 16, tint);
  else if (theme === 'rio' && !tint) {   // black and white wave paving
    R('#ece4d0', x, y, 16, 16);
    for (let i = 0; i < 16; i++) { const w = Math.round(Math.sin((x + i) / 32 * Math.PI * 2) * 3); R('#3a3448', x + i, y + 3 + w, 1, 4); R('#3a3448', x + i, y + 11 + w, 1, 4); }
  } else if (theme === 'mexico' && !tint) {   // wide flagstones with glazed insets
    R(sh('#d8a878', (hash(tx >> 1, ty >> 1, 4) - 0.5) * 1.2), x, y, 16, 16);
    if (!(tx % 2)) R('#8a6a5a', x, y, 1, 16);
    if (!(ty % 2)) R('#8a6a5a', x, y, 16, 1);
    if (tx % 2 && ty % 2) { for (let i = 0; i < 4; i++) R(PAL.sky, x - i, y - 3 + i, 1 + i * 2, 7 - i * 2); R('#f4f1e8', x - 1, y - 1, 2, 2); }
  } else if (theme === 'hidalgo' && !tint) {   // worn cobbles laid in rings round the middle of the plaza
    for (let j = 0; j < 16; j += 2) for (let i = 0; i < 16; i += 2) {
      const dx = x + i - 360, dy = (y + j - 248) * 1.5, r = Math.hypot(dx, dy), ring = Math.floor(r / 11);
      const step = 12 / Math.max(12, r), a = Math.floor((Math.atan2(dy, dx) + ring) / step);
      const seam = r % 11 < 1.6 || Math.floor((Math.atan2(dy + 2, dx + 2) + ring) / step) !== a;
      const col = ring % 6 === 3 ? '#c4745a' : ['#cda888', '#c09878', '#d8b898', '#b89484'][Math.floor(hash(ring, a, 5) * 4)];
      R(seam ? '#8a6458' : col, x + i, y + j, 2, 2);
    }
  } else {   // rounded cobbles, each lit on top with a dark seam below
    const tones = tint ? [tint, sh(tint, 0.6), sh(tint, -0.5)] : theme === 'buenosaires' ? ['#c8a880', '#b89878', '#d8b890'] : ['#b8a084', '#c8b094', '#a89078'];
    R(sh(tones[0], -1.8), x, y, 16, 16);
    for (let j = 0; j < 3; j++) for (let i = -1; i < 3; i++) {
      const px = x + i * 6 + (j % 2) * 3, a = Math.max(px, x), b = Math.min(px + 5, x + 16), py = y + j * 5 + 1;
      if (b <= a) continue;
      const col = tones[Math.floor(hash(tx * 3 + i, ty * 3 + j, 5) * tones.length)];
      R(col, a, py, b - a, 4); R(sh(col, 1.1), a, py, b - a, 1); R(sh(col, -0.8), a, py + 3, b - a, 1);
    }
    if (hash(tx, ty, 3) > 0.9) R('#7a9a4a', x + 5, y + 5, 3, 1);
  }
}

// the face of a cliff or terrace: two or more squares high read as one wall
function face(R, theme, L, at, tx, ty) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 40), topRow = at(tx, ty - 1) !== 'H', foot = at(tx, ty + 1) !== 'H';
  R(L.face, x, y, 16, 16);
  if (theme === 'andes') {   // a cliff of broken rock under a lip of snow
    rock(R, x, y, 16, 16, L.face);
    if (topRow) { R('#f8faff', x, y, 16, 3); for (let i = 0; i < 16; i += 2) R(i % 4 ? '#f8faff' : '#c0cce8', x + i, y + 3, 2, 1 + (n(i) * 6 | 0)); }
  } else {                   // a retaining wall of big dressed blocks under a pale coping
    for (let j = 0; j < 2; j++) {
      const off = (j + ty) % 2 ? 8 : 0;
      R(sh(L.face, -1.5), x, y + j * 8 + 7, 16, 1); R(sh(L.face, -1.5), x + off + 3, y + j * 8, 1, 7);
      R(sh(L.face, 0.9), x + off + 4, y + j * 8, 7, 1); R(sh(L.face, n(j) - 0.5), x + off + 4, y + j * 8 + 1, 7, 5);
    }
    if (topRow) { R(sh(PAL.adobe, 0.8), x, y, 16, 4); R(sh(L.face, -1.8), x, y + 4, 16, 2); }
    if (n(5) > 0.66) { R(PAL.coffee, x + 2, y + (topRow ? 1 : 0), 9, 4); R(sh(PAL.coffee, 0.8), x + 3, y + 1, 5, 1); R(PAL.coffee, x + 4, y + 4, 1, 4 + (n(6) * 6 | 0)); R(PAL.coffee, x + 8, y + 4, 1, 3); if (n(7) > 0.4) R('#e8506a', x + 5, y + 2, 2, 2); }
  }
  if (foot) { R(sh(L.face, -1.8), x, y + 13, 16, 3); for (let i = 0; i < 16; i += 6) R(sh(L.face, 0.2), x + i + (n(i) * 3 | 0), y + 12, 3, 3); }
}

// ---------------------------------------------------------------- the sky and what stands against it

function skyline({ R }, theme, w, h) {
  if (!h) return;
  const cols = theme === 'andes' ? ['#1f3a78', '#3c64a0', '#7c9cc8', '#c8d8ec'] : theme === 'rio' ? ['#3a80c0', '#6ab0d8', '#f4c890', '#f8e0b0']
    : theme === 'panama' ? ['#4a6a8a', '#7a98a8', '#b0c0bc', '#d0d4c4'] : ['#3a70b0', '#70a8c8', '#f0b880', '#f8d8a0'];
  for (let y = 0; y < h; y++) { const k = y / h * 3, i = Math.min(2, k | 0); R(cols[i], 0, y, w, 1); if ((k - i) > 0.55) for (let x = y % 2; x < w; x += 2) R(cols[i + 1], x, y); }
}

// Mountains and hills far behind, slid at different speeds by the mod:
// [colour, height of the picture, tallest point, shape, spacing].
// shape 0 rolling hills, 1 sharp snowy peaks, 2 steep domes.
const FAR = {
  andes:   [['#8aa0c8', 112, 104, 1, 34], ['#566a9a', 112, 82, 1, 47], ['#35406a', 112, 54, 1, 29]],
  hidalgo: [['#9a86b4', 96, 62, 0, 61], ['#8a6a80', 96, 38, 0, 43], ['#6a7a4a', 96, 20, 0, 23]],
  mexico:  [['#8a90b8', 64, 58, 1, 88], ['#8a6a78', 64, 30, 0, 45], ['#6a7a4a', 64, 14, 0, 23]],
  rio:     [['#6a8ab8', 80, 72, 2, 74], ['#3f6a78', 80, 50, 2, 57], ['#2f6a48', 80, 22, 0, 31]],
  panama:  [['#6a90a0', 48, 38, 0, 53], ['#40746a', 48, 28, 0, 31], ['#2a5a3a', 48, 16, 0, 19]],
};
export const DRAG = [0.55, 0.38, 0.2];

export function farLayers(scene, theme) {
  return (FAR[theme] || []).map(([col, h, tall, kind, span], n) => {
    const key = `c19_far_${theme}_${n}`;
    tex(scene, key, 704, h, ({ R }) => {
      const top = new Array(704).fill(h);
      for (let i = -1; i * span < 704 + span; i++) {
        const cx = i * span + hash(i, n, 51) * span * 0.6, ph = tall * (0.6 + hash(i, n, 52) * 0.4);
        const half = kind === 2 ? span * 0.34 : kind ? ph * 0.62 : span * 0.85;
        for (let x = Math.max(0, Math.floor(cx - half)); x < Math.min(704, cx + half); x++) {
          const d = Math.abs(x - cx) / half;
          const rise = kind === 2 ? ph * Math.sqrt(Math.max(0, 1 - d * d * d * d))
            : kind ? ph * (1 - d) + (hash(x >> 2, n, 53) - 0.5) * 5
              : ph * (1 - d * d);
          const y = Math.round(h - rise);
          if (y >= top[x]) continue;
          const end = top[x];
          top[x] = y;
          R(x < cx ? sh(col, 0.5) : sh(col, -0.6), x, y, 1, end - y);
          if (kind === 1) {   // snow on the high tips, ragged at its lower edge
            const line = h - ph + Math.max(7, ph * 0.32) + (hash(x >> 1, i + 9, 54) * 7 | 0);
            if (line > y) R(x < cx ? '#f8faff' : '#b0c0e4', x, y, 1, Math.min(line, end) - y);
          } else R(sh(col, 1.3), x, y, 1, 1);
        }
      }
    }, { noLine: true });
    return key;
  });
}

// ---------------------------------------------------------------- houses and crags

// colour, and for the adobe houses the roof: 0 clay tiles, 1 flat with beams
const ADOBE_HOUSES = [['c19_h0', '#d86a6a', 0], ['c19_h1', '#e8a83c', 1], ['c19_h2', '#4a98b0', 0], ['c19_h3', '#efdcae', 1]];
const TILED_FRONTS = [['c19_a0', '#2f6aa8'], ['c19_a1', '#2f8a6a'], ['c19_a2', '#c8862a']];
const PORT_HOUSES = [['c19_b0', '#c8586a'], ['c19_b1', '#e0a040'], ['c19_b2', '#4a8a90']];

export function paintScenery(scene) {
  const T = (key, w, h, fn) => tex(scene, key, w, h, fn);
  for (const [key, col, roof] of ADOBE_HOUSES) T(key, 80, 80, p => {
    const { R, A, wall, door, win } = p;
    wall(col, 3, 26, 74, 52, 4);
    if (roof) {
      R(sh(col, 0.6), 1, 20, 78, 7); R(sh(col, 1.4), 1, 20, 78, 2); R(sh(col, -1.2), 1, 26, 78, 2);
      for (let x = 8; x < 74; x += 10) { R('#5a3622', x, 31, 3, 3); R('#c89060', x, 31, 3, 1); A(SHADOW, 0.35, x + 2, 34, 3, 4); }
    } else p.tiles(PAL.terra, 0, 8, 80, 21, { top: 0.78 });
    R(sh(col, -1), 32, 49, 18, 3); R(sh(col, 1), 32, 49, 18, 1);
    door(34, 52, 14, 26, '#2f5a70', key === 'c19_h2');
    for (const x of [10, 56]) {
      win(x, 42, 13, 16, '#f4f1e8', '#2a2440');
      R(PAL.coffee, x - 4, 42, 3, 17); R(PAL.coffee, x + 14, 42, 3, 17);
      R('#8a5a34', x - 1, 59, 15, 3); for (let i = 0; i < 14; i += 3) { R('#2f6a34', x + i, 57, 3, 2); R(i % 2 ? '#e8343f' : '#f46a90', x + i + 1, 56, 2, 2); }
    }
    for (let i = 0; i < 9; i++) R(i % 2 ? '#d8432e' : '#e8802e', 52, 33 + i * 2, 2, 3);
    A(SHADOW, 0.34, 66, 28, 11, 50); R(sh(col, -1.8), 3, 75, 74, 3);
  });
  for (const [key, col] of TILED_FRONTS) T(key, 80, 88, p => {
    const { R, A, block, arch, door } = p;
    block('#eee8da', 3, 18, 74, 68);
    for (let y = 21; y < 80; y += 6) for (let x = 6; x < 72; x += 6) { R(col, x + 2, y, 1, 5); R(col, x, y + 2, 5, 1); R(sh(col, 1.4), x + 2, y + 2); R(col, x + 5, y + 5); }
    p.tiles(PAL.terra, 0, 4, 80, 16, { top: 0.82 });
    R('#d8c8a8', 1, 19, 78, 4); R('#f8f0e0', 1, 19, 78, 1); A(SHADOW, 0.3, 3, 23, 74, 3);
    for (const x of [10, 33, 56]) {   // tall arched windows over iron balconies
      arch(x - 1, 27, 16, 25, '#d8c8a8'); arch(x + 1, 29, 12, 23, '#2a3a5a'); R('#f4f1e8', x + 6, 30, 1, 21); A('#cfe8ff', 0.5, x + 2, 34, 2, 16);
      R('#22202e', x - 3, 46, 20, 2); for (let i = -2; i < 17; i += 3) R('#22202e', x + i, 48, 1, 6); R('#22202e', x - 3, 53, 20, 2); A(SHADOW, 0.3, x - 2, 55, 20, 3);
    }
    R('#d8c8a8', 3, 58, 74, 3);
    arch(32, 63, 18, 23, '#d8c8a8'); door(35, 68, 12, 18, col);
    for (const x of [10, 58]) { arch(x - 1, 64, 13, 18, '#d8c8a8'); arch(x + 1, 66, 9, 16, '#2a3a5a'); R('#d8c8a8', x - 2, 82, 15, 2); }
    A(SHADOW, 0.32, 66, 23, 11, 63); R('#8a8090', 3, 83, 74, 3);
  });
  for (const [key, col] of PORT_HOUSES) T(key, 80, 88, p => {
    const { R, A, wall, door, win } = p;
    wall(col, 3, 18, 74, 68, 3);
    R('#3a3a58', 6, 6, 68, 11); for (let x = 8; x < 72; x += 5) R('#56567c', x, 7, 2, 10); R('#8a8aa8', 6, 6, 68, 2);
    R('#f4ecd8', 0, 15, 80, 5); R(sh('#f4ecd8', -1), 0, 19, 80, 1);
    for (const x of [9, 34, 59]) {
      win(x, 27, 12, 20, '#f4f1e8', '#2a3a5a'); R('#f4ecd8', x - 2, 24, 16, 3);
      R('#22202e', x - 3, 45, 18, 1); for (let i = -2; i < 15; i += 3) R('#22202e', x + i, 46, 1, 5); R('#22202e', x - 3, 51, 18, 2); A(SHADOW, 0.3, x - 2, 53, 18, 3);
    }
    for (let x = 4; x < 76; x += 8) { R(PAL.sun, x, 56, 4, 7); R('#f4f1e8', x + 4, 56, 4, 7); R(sh(PAL.sun, -1), x, 62, 8, 1); }
    A(SHADOW, 0.4, 4, 63, 72, 5);
    door(34, 65, 12, 21, '#5a3622', true); win(10, 67, 14, 14, '#f4f1e8', '#d89848'); win(56, 67, 14, 14, '#f4f1e8', '#d89848');
    A(SHADOW, 0.32, 66, 20, 11, 66);
  });
  // a granite dome rising out of the bay, forest round its foot
  T('c19_isle', 112, 92, ({ R, E }) => {
    for (const [cx, half, top, col] of [[40, 27, 4, '#8a7a8a'], [80, 28, 36, '#6a7a6a']]) for (let y = top; y < 84; y++) {
      const t = (y - top) / (84 - top), w = Math.round(half * Math.pow(Math.min(1, t * 2.2), 0.5) * (0.75 + 0.25 * t));
      R(col, cx - w, y, w, 1); R(sh(col, -1.1), cx, y, w, 1); R(sh(col, 1.2), cx - w, y, 3, 1);
      if (hash(y, cx, 3) > 0.7) R(sh(col, -0.6), cx - w + 4 + (hash(y, cx, 4) * w | 0), y, 2, 5);
    }
    for (let i = 0; i < 70; i++) { const x = 8 + hash(i, 1, 12) * 96, y = 68 + hash(i, 2, 12) * 16; E(i % 3 ? '#2f6a3a' : '#4a9044', x, y, 6, 4); }
    R('#f4f8ff', 4, 86, 100, 2);
  });
  // a crag taller than a house, snow on its crown
  T('c19_crag', 88, 120, ({ R }) => {
    const peak = (cx, tipY, half, seed) => {
      for (let y = tipY; y < 116; y += 2) {
        const t = (y - tipY) / (116 - tipY);
        const edge = side => Math.max(2, Math.round(half * Math.pow(t, 0.65) + (hash(y >> 3, seed, side) - 0.5) * 16 * t + (hash(y >> 1, seed, side + 2) - 0.5) * 5));
        const lx = Math.max(2, cx - edge(4)) & ~1, rx = Math.min(86, cx + edge(5)) & ~1, mid = (cx + Math.round((hash(y >> 4, seed, 6) - 0.5) * 12 * t)) & ~1;
        rock(R, lx, y, mid - lx, 2, '#8a7c92'); rock(R, mid, y, rx - mid, 2, '#8a7c92', 1);
        for (let x = lx; x < rx; x += 2) {
          const depth = 16 + hash(x >> 2, seed, 7) * 30 + hash(x >> 1, seed, 8) * 6;
          if (y - tipY < depth) R(x < mid ? '#f8faff' : '#a8b8e0', x, y, 2, 2);
        }
      }
    };
    peak(60, 34, 28, 2); peak(34, 2, 36, 1);
  });
}
