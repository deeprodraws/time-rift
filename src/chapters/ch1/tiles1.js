// Chapter 1 tiles: the rock shelter by the Pecos River, Lascaux cave, the
// first farming village and the first city between the rivers. Same idea as core/tiles.js (an area's map is
// rows of characters, painted once into textures), but its own alphabet and
// its own look, so this chapter never changes the shared tile file.
//
// Every area picks a palette with "era": shelter, cave, farm or city.
//
// Ground (walkable):
//   .  ground (dry scrub / grass / silt / cave floor, from the era)   ,  path
//   :  river bank       _  mud-brick paving   v  cave floor        r  reeds
//   f  ploughed furrows g  ripe wheat         d  dry cracked earth s  (unused)
// Standing on the ground (blocks walking):
//   ~  water   T  pine   O  oak   Q  date palm   K  boulder   M  cliff rock
//   R  cave wall   H  painted cave wall (animals, like Figure 1.2)   b  berry bush   F  campfire
//   A  brush shelter   B  (unused)   #  mud-brick wall   ^  flat roof
//   E  stone town wall   W  wattle fence   h  canal ditch   J  clay jars
//   N  market stall   S  (unused)   Y  yucca   L  standing stone   y  dead tree
//   P  reed house   o  pots   D  doorway (dark)   X  nothing drawn, blocks
//   n  bone pile   m  drying rack with hides   z  firewood stack   l  sitting log
//   U  round stone tower (3 wide: X either side)
//   Z  ziggurat (7 wide, 5 tall: fill the rest with X)
//
// Any other character is an entity that the scene places.

export const TILE = 16;

const GROUNDS = new Set(['.', ',', ':', '_', 'v', 'r', 'f', 'g', 'd', 's']);
const SOLID = new Set(['n', 'm', 'z', 'l', '~', 'T', 'O', 'Q', 'K', 'M', 'R', 'H', 'b', 'F', 'A', 'B', '#', '^', 'E', 'W', 'h', 'J', 'N', 'S', 'Y', 'L', 'y', 'P', 'o', 'D', 'X', 'U', 'Z']);
const THINGS = new Set([...SOLID].filter(c => c !== '~' && c !== 'X' && c !== 'h'));
export const CH1_CHARS = new Set([...GROUNDS, ...SOLID]);
export const ch1Tiles = { chars: CH1_CHARS, blocked: ch => SOLID.has(ch) };

export const PALETTES = {
  shelter: {   // dry scrubland by the Pecos River, West Texas
    ground: ['#c8a46e', '#c29e68'], groundD: '#a07e4e', groundL: '#e0c48e', tuft: '#8a8a4a',
    path: '#dcc496', pathD: '#b89e70', bank: '#a89a7a', water: '#3a7a8a', waterD: '#2a5e6e', waterL: '#8fd0d8',
    leaf: '#6a7a3a', leafD: '#4a5a2e', leafL: '#9aa45a',
    rock: ['#e0cca0', '#c8b088', '#b0966e', '#6e5a44', '#94785a'], rockTop: '#9aa45a'
  },
  cave: {
    ground: ['#4a3a34', '#463630'], groundD: '#34262a', groundL: '#5e4a40', tuft: '#5e4a40',
    path: '#5a4638', pathD: '#3e2e2a', bank: '#3a2e2c', water: '#1e2a3a', waterD: '#141c2a', waterL: '#3a5a7a',
    leaf: '#2f5a4a', leafD: '#1f3e38', leafL: '#4f7a62'
  },
  farm: {
    ground: ['#79a650', '#74a04c'], groundD: '#5d8a40', groundL: '#9cc466', tuft: '#4f7a36',
    path: '#c9a46a', pathD: '#a8844e', bank: '#d8c08a', water: '#3f8fb0', waterD: '#2f6f92', waterL: '#9fd8ea',
    leaf: '#3f7a3a', leafD: '#2a5a2e', leafL: '#6aa64a'
  },
  city: {
    ground: ['#d9c08a', '#d4ba84'], groundD: '#b89a64', groundL: '#ecd8a8', tuft: '#9aa45a',
    path: '#c49a62', pathD: '#a07a48', bank: '#b8a070', water: '#3f88a8', waterD: '#2f6888', waterL: '#a8e0ee',
    leaf: '#4f8a3a', leafD: '#2f6a2e', leafL: '#7ab65a'
  }
};

// Deterministic noise, so a map looks the same every time.
function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function groundAt(rows, tx, ty) {
  const row = rows[ty];
  if (!row) return '.';
  const ch = row[tx];
  if (GROUNDS.has(ch)) return ch;
  if (ch === '~') return '~';
  if (ch === 'R' || ch === 'H') return 'v';
  for (let x = tx - 1; x >= 0; x--) if (GROUNDS.has(row[x]) || row[x] === '~') return row[x];
  return '.';
}

// ---------- ground ----------

function paintGround(c, g, px, py, tx, ty, nb, f, pal) {
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  const dots = (cols, n, seed, w = 1, h = 1) => {
    for (let i = 0; i < n; i++) R(cols[i % cols.length], Math.floor(rnd(tx, ty, seed + i) * (17 - w)), Math.floor(rnd(tx, ty, seed + i + 31) * (17 - h)), w, h);
  };
  const base = pal.ground[(tx + ty) % 2];
  switch (g) {
    case '~': {
      R(pal.water, 0, 0, 16, 16);
      dots([pal.waterD], 6, 3, 3, 1);
      const o = f ? 3 : 0;
      for (let i = 0; i < 2; i++) { const yy = (Math.floor(rnd(tx, ty, 9 + i) * 12) + 2); R(pal.waterL, (Math.floor(rnd(tx, ty, 5 + i) * 10) + o) % 13, yy, 3, 1); }
      // shore foam where water meets land
      if (nb.u !== '~') { R(pal.waterL, 0, 0, 16, 1); R(pal.bank, 0, 0, 16, 1); R(pal.waterL, 0, 1, 16, 1); }
      if (nb.d !== '~') { R(pal.waterD, 0, 14, 16, 2); }
      if (nb.l !== '~') R(pal.waterL, 0, 0, 1, 16);
      if (nb.r !== '~') R(pal.waterD, 15, 0, 1, 16);
      if (pal.snowOn && rnd(tx, ty, 77) < 0.12) {   // an ice floe
        const x = 2 + Math.floor(rnd(tx, ty, 78) * 6), y = 3 + Math.floor(rnd(tx, ty, 79) * 7), w = 4 + Math.floor(rnd(tx, ty, 80) * 4);
        R('#9fbcd0', x, y + 2, w + 1, 1); R('#dbe9f2', x, y, w, 2); R('#dbe9f2', x + 1, y - 1, w - 2, 1); R('#ffffff', x + 1, y - 1, Math.max(1, w - 4), 1);
      }
      return;
    }
    case ',': {
      R(pal.path, 0, 0, 16, 16);
      dots([pal.pathD, pal.groundD], 8, 11);
      dots([pal.groundL], 3, 21);
      edge(R, nb, base, pal, ',');
      return;
    }
    case ':': {
      R(pal.bank, 0, 0, 16, 16); dots([pal.groundD, pal.pathD], 8, 13); dots([pal.groundL], 4, 41); return;
    }
    case '_': {   // sun-baked bricks in rows
      R('#c9a06a', 0, 0, 16, 16);
      for (let row = 0; row < 4; row++) {
        const off = row % 2 ? 4 : 0;
        R('#a47a4a', 0, row * 4 + 3, 16, 1);
        for (let k = -1; k < 3; k++) R('#a47a4a', off + k * 8 + 7, row * 4, 1, 3);
        R('#dcb880', off + 1, row * 4, 5, 1);
      }
      return;
    }
    case 'v': {
      R(pal.ground[0], 0, 0, 16, 16); dots([pal.groundD, '#3a2c2a'], 9, 51, 2, 1); dots([pal.groundL], 3, 61); return;
    }
    case 'r': {   // reeds standing in shallow water
      R(pal.waterD, 0, 0, 16, 16); R(pal.water, 0, 10, 16, 6);
      for (let i = 0; i < 6; i++) {
        const x = 1 + Math.floor(rnd(tx, ty, 70 + i) * 14), h = 6 + Math.floor(rnd(tx, ty, 80 + i) * 7), sw = f && i % 2 ? 1 : 0;
        R('#6a8a3a', x + sw, 14 - h, 1, h); R('#9ab85a', x + sw, 14 - h, 1, 2); R('#6b4a30', x + sw, 13 - h, 1, 2);
      }
      return;
    }
    case 'f': {   // ploughed field
      R('#7a5236', 0, 0, 16, 16);
      for (let row = 0; row < 4; row++) { R('#5e3c28', 0, row * 4 + 3, 16, 1); R('#94684a', 0, row * 4, 16, 1); }
      dots(['#5e3c28', '#a07a56'], 5, 91);
      return;
    }
    case 'g': {   // ripe wheat
      R('#b8923e', 0, 0, 16, 16);
      for (let i = 0; i < 9; i++) {
        const x = Math.floor(rnd(tx, ty, 100 + i) * 15), y = 3 + Math.floor(rnd(tx, ty, 110 + i) * 11), sw = f && i % 3 === 0 ? 1 : 0;
        R('#8a6a2a', x, y, 1, 4); R('#f0cc5a', x + sw, y - 2, 1, 3); R('#ffe9a0', x + sw, y - 2, 1, 1);
      }
      return;
    }
    case 'd': {   // dry, cracked earth
      R('#c9a86e', 0, 0, 16, 16);
      R('#9a7a48', 2, 5, 5, 1); R('#9a7a48', 6, 5, 1, 4); R('#9a7a48', 9, 11, 6, 1); R('#9a7a48', 3, 12, 1, 3); R('#e2c690', 1, 1, 3, 1);
      return;
    }
    case 's': {
      R('#f4f8fd', 0, 0, 16, 16); dots(['#d4e0ee', '#c4d2e6'], 7, 121, 3, 1); dots(['#ffffff'], 4, 131, 2, 1); return;
    }
    default: {
      R(base, 0, 0, 16, 16);
      dots([pal.groundD], 5, 1, 2, 1);
      dots([pal.groundL], 4, 2);
      if (pal.snowOn) {   // dry grass poking through the snow, and blue hollows
        if (rnd(tx, ty, 5) < 0.45) { const x = 2 + Math.floor(rnd(tx, ty, 6) * 11), y = 4 + Math.floor(rnd(tx, ty, 7) * 9); R(pal.tuft, x, y, 1, 2); R(pal.tuft, x + 2, y - 1, 1, 3); R('#c8b48a', x + 1, y, 1, 1); }
        if (rnd(tx, ty, 8) < 0.3) { const x = 3 + Math.floor(rnd(tx, ty, 9) * 8), y = 6 + Math.floor(rnd(tx, ty, 10) * 8); R('#cfdcec', x, y, 5, 2); R('#ffffff', x + 1, y - 1, 3, 1); }
        if (rnd(tx, ty, 13) < 0.06) { R('#8a8690', 5, 9, 3, 2); R('#a8a4ae', 5, 9, 2, 1); R('#ffffff', 5, 8, 2, 1); }   // a stone
        if (rnd(tx, ty, 14) < 0.05) { R('#5a3a28', 3, 11, 6, 1); R('#5a3a28', 7, 10, 1, 1); }   // a twig
        if (rnd(tx, ty, 15) < 0.05) { R('#b8c8de', 4, 4, 2, 1); R('#b8c8de', 8, 7, 2, 1); R('#b8c8de', 5, 10, 2, 1); R('#b8c8de', 9, 13, 2, 1); }   // tracks
      } else if (rnd(tx, ty, 5) < 0.5) {
        const x = 2 + Math.floor(rnd(tx, ty, 6) * 11), y = 4 + Math.floor(rnd(tx, ty, 7) * 9);
        R(pal.tuft, x, y, 1, 2); R(pal.tuft, x + 2, y, 1, 2); R(pal.groundL, x + 1, y - 1, 1, 2);
        if (rnd(tx, ty, 12) < 0.25) { R('#f4e27a', x + 5, y - 3, 1, 1); R('#e86a5a', x - 2, y + 2, 1, 1); }   // a flower or two
      }
    }
  }
}

// Soft edges where a path meets the ground around it.
function edge(R, nb, base, pal, me) {
  if (nb.u !== me && nb.u !== '_' ) { R(base, 0, 0, 16, 1); R(pal.pathD, 2, 1, 5, 1); R(pal.pathD, 10, 1, 4, 1); }
  if (nb.d !== me && nb.d !== '_') { R(base, 0, 15, 16, 1); }
  if (nb.l !== me && nb.l !== '_') { R(base, 0, 0, 1, 16); }
  if (nb.r !== me && nb.r !== '_') { R(base, 15, 0, 1, 16); }
}

// ---------- things ----------
// R(col, x, y, w, h): y may be negative (drawn on the "top" picture so you walk behind it).

function paintThing(ch, R, tx, ty, nb, f, pal) {
  const snow = !!pal.snowOn;
  switch (ch) {
    case 'T': {   // tall pine
      R('#3a2620', 7, 8, 3, 8); R('#5a3a28', 7, 8, 1, 8);
      const tiers = [[-22, 2], [-18, 4], [-13, 6], [-8, 8], [-3, 9], [2, 10]];
      tiers.forEach(([y, hw]) => {
        R(pal.leafD, 8 - hw, y + 2, hw * 2 + 1, 5);
        R(pal.leaf, 8 - hw + 1, y + 1, hw * 2 - 2, 4);
        R(pal.leafL, 8 - hw + 2, y + 1, Math.max(1, hw - 2), 2);
        R(pal.leafD, 8 + hw - 2, y + 2, 2, 4);
        if (snow) { R('#ffffff', 8 - hw + 1, y, hw + 2, 2); R('#cfe0f0', 8 + 2, y + 1, hw - 2, 1); R('#ffffff', 8 - hw, y + 4, 2, 1); }
      });
      R(snow ? '#ffffff' : pal.leafL, 8, -24, 1, 2);
      return;
    }
    case 'O': {   // broad-leaf tree
      R('#5a3a28', 7, 6, 3, 10); R('#3e2a20', 9, 6, 1, 10);
      R(pal.leafD, 1, -8, 15, 13); R(pal.leaf, 2, -10, 12, 12); R(pal.leafL, 3, -10, 6, 4); R(pal.leafL, 9, -6, 3, 2);
      R(pal.leafD, 4, -1, 9, 2); R(pal.leafD, 12, -6, 2, 6);
      if (snow) { R('#ffffff', 3, -11, 9, 2); }
      return;
    }
    case 'Q': {   // date palm
      const sway = f ? 1 : 0;
      R('#7a5236', 7, -2, 3, 18); for (let y = -2; y < 16; y += 3) R('#5a3a28', 7, y, 3, 1);
      R('#9a6e48', 7, -2, 1, 18);
      [[-7, -10, 7], [1, -11, 8], [-6, -6, 5], [3, -6, 6]].forEach(([dx, y, w]) => { R(pal.leafD, 8 + dx + sway, y + 1, w, 2); R(pal.leaf, 8 + dx + sway, y, w, 2); });
      R(pal.leafL, 6 + sway, -13, 5, 2); R('#c86a2a', 6, -5, 2, 2); R('#c86a2a', 10, -5, 2, 2);
      return;
    }
    case 'K': {   // boulder
      R('#6e6a72', 1, 5, 14, 10); R('#8a8690', 2, 4, 11, 8); R('#a8a4ae', 3, 4, 5, 3); R('#55515c', 10, 9, 5, 6);
      if (snow) { R('#ffffff', 3, 3, 8, 2); R('#dfe8f2', 2, 5, 4, 1); }
      return;
    }
    case 'S': {   // snow-capped rock
      R('#5a6878', 1, 2, 14, 13); R('#7a8898', 2, 2, 10, 8); R('#ffffff', 1, 0, 13, 4); R('#dfe8f2', 2, 4, 9, 2); R('#44505e', 11, 8, 4, 7);
      return;
    }
    case 'M': {   // cliff face, joined to its neighbours: vertical cracks, lit tops
      const top = nb.uc !== 'M', bottom = nb.dc !== 'M';
      const [rl, rm, rd, rx, rb] = pal.rock || ['#8e8290', '#7a6e7a', '#6e6270', '#3e3442', '#4e4252'];
      R(rd, 0, 0, 16, 16);
      const a = Math.floor(rnd(tx, ty, 3) * 6) + 2, b = Math.floor(rnd(tx, ty, 4) * 5) + 9;
      R(rm, 0, 0, a, 16); R(rl, 1, 0, Math.max(1, a - 3), 16); R(rx, a, 0, 1, 16);
      R(rd, a + 1, 0, b - a - 1, 16); R(rx, b, 0, 1, 16); R(rb, b + 1, 0, 15 - b, 16);
      R(rl, a + 2, Math.floor(rnd(tx, ty, 5) * 10), 2, 3); R(rx, 0, Math.floor(rnd(tx, ty, 6) * 14), a, 1);
      if (ty % 2 === 0) R(rx, 0, 7, 16, 1);   // limestone layers
      if (bottom) { R(rx, 0, 13, 16, 3); R('#2e2634', 0, 15, 16, 1); }
      if (top) { const g = snow ? '#ffffff' : (pal.rockTop || '#8a9a6a'); R(g, 0, -4, 16, 5); R(snow ? '#d8e6f4' : pal.leafD, 0, 0, 16, 1); R(snow ? '#ffffff' : pal.leafL, 3, -4, 5, 1); }
      return;
    }
    case 'R': case 'H': {   // cave rock, darker toward the bottom
      R('#2a2026', 0, 0, 16, 16); R('#3e3034', 0, 0, 16, 10); R('#4e3e40', 1 + (tx % 4), 2, 6, 2); R('#1e161c', 0, 13, 16, 3);
      if (nb.dc !== 'R' && nb.dc !== 'H') { R('#5a4846', 0, 8, 16, 2); R('#1a1218', 0, 14, 16, 2); }
      if (ch === 'H') {   // a bison painted in red and black ochre
        R('#5a4846', 1, 1, 14, 10);
        R('#8a2a1e', 3, 4, 9, 4); R('#8a2a1e', 11, 3, 3, 3); R('#2a1416', 10, 3, 2, 2); R('#2a1416', 4, 3, 6, 1);
        R('#8a2a1e', 4, 8, 1, 2); R('#8a2a1e', 10, 8, 1, 2); R('#c84a2a', 5, 5, 3, 1); R('#2a1416', 14, 3, 1, 1);
      }
      return;
    }
    case 'b': {   // berry bush
      R(pal.leafD, 1, 4, 14, 11); R(pal.leaf, 2, 3, 12, 9); R(pal.leafL, 3, 3, 5, 3);
      [[4, 6], [9, 5], [6, 9], [11, 9], [3, 10]].forEach(([x, y]) => { R('#b8243a', x, y, 2, 2); R('#ff6a7a', x, y, 1, 1); });
      if (snow) R('#ffffff', 3, 2, 9, 2);
      return;
    }
    case 'F': {   // hearth: stones and logs (the flames are a sprite on top)
      R('#6e6a72', 2, 11, 12, 4); R('#8a8690', 3, 11, 2, 2); R('#8a8690', 8, 12, 2, 2); R('#8a8690', 12, 11, 2, 2);
      R('#5a3a28', 4, 10, 9, 2); R('#7a5236', 5, 10, 3, 1);
      const h = f ? 1 : 0;
      R('#d6432e', 5, 3 + h, 7, 8 - h); R('#f39a48', 6, 4 + h, 5, 6 - h); R('#ffd75e', 7, 6, 3, 4); R('#fff3c0', 8, 8, 1, 2);
      R('#d6432e', f ? 4 : 11, 6, 1, 3); R('#f39a48', 8, f ? 1 : 2, 1, 2);
      return;
    }
    case 'A': {   // brush shelter of poles, grass and hides, two tiles wide (put X to its right)
      for (let i = 0; i < 26; i++) {
        const w = 4 + Math.floor(i * 1.1), x0 = 16 - Math.floor(w / 2), y = -12 + i;
        R('#a08a50', x0, y, w, 1); R('#c8b070', x0 + 1, y, Math.floor(w * 0.35), 1); R('#6e5a30', x0 + w - Math.floor(w * 0.3), y, Math.floor(w * 0.3), 1);
        for (let k = 2; k < w - 1; k += 3) R(((k + i) % 2) ? '#8a7440' : '#d8c088', x0 + k, y, 1, 1);   // bundled brush
        if (i % 7 === 6) R('#5a4a28', x0, y, w, 1);   // lashings
      }
      R('#2a1810', 12, 6, 8, 10); R('#4a2c1c', 12, 6, 8, 1); R('#7a5236', 11, 6, 1, 10); R('#c8a070', 20, 7, 3, 9);
      R('#4a3226', 15, -17, 1, 6); R('#4a3226', 17, -16, 1, 5); R('#4a3226', 13, -15, 1, 4);
      R('#c84a2a', 6, 0, 2, 2); R('#c84a2a', 24, 3, 2, 2); R('#f1ece0', 7, -1, 1, 1);   // ochre hand prints
      if (snow) { R('#ffffff', 13, -12, 6, 2); R('#ffffff', 9, -3, 3, 1); R('#ffffff', 21, -2, 3, 1); R('#ffffff', 4, 9, 4, 1); }
      return;
    }
    case 'B': {   // dome hut framed with mammoth bones and tusks, two tiles wide (X to its right)
      for (let y = -16; y < 16; y++) {
        const t = (y + 16) / 32, w = Math.round(30 * Math.sqrt(Math.min(1, t * 1.6))), x0 = 16 - Math.floor(w / 2);
        if (w > 0) { R('#7a5a40', x0, y, w, 1); R('#9a7a58', x0 + 2, y, Math.floor(w * 0.4), 1); R('#5a3e2c', x0 + w - 5, y, 5, 1); }
      }
      for (let k = 0; k < 6; k++) R('#e8e0cc', 3 + k * 5, 10, 3, 6);   // jaw bones stacked round the base
      R('#c8bea8', 3, 15, 27, 1);
      R('#f1ece0', 2, -2, 2, 12); R('#f1ece0', 3, -6, 2, 4); R('#f1ece0', 5, -9, 3, 3);   // tusk arch
      R('#f1ece0', 28, -2, 2, 12); R('#f1ece0', 27, -6, 2, 4); R('#f1ece0', 24, -9, 3, 3);
      R('#f1ece0', 8, -12, 16, 3); R('#d8d0bc', 8, -10, 16, 1);
      R('#2a1810', 12, 4, 8, 12); R('#4a2c1c', 12, 4, 8, 1);
      R('#e8e0cc', 14, -16, 4, 3); R('#2a1810', 15, -15, 1, 1);   // a skull over the door
      if (snow) { R('#ffffff', 9, -14, 14, 2); R('#ffffff', 5, -8, 4, 1); R('#ffffff', 23, -8, 4, 1); }
      return;
    }
    case 'n': {   // pile of bones
      R('#e8e0cc', 2, 10, 10, 2); R('#e8e0cc', 1, 9, 2, 4); R('#e8e0cc', 11, 9, 2, 4); R('#c8bea8', 2, 12, 10, 1);
      R('#f1ece0', 5, 6, 8, 3); R('#2a1810', 7, 7, 1, 1); R('#2a1810', 10, 7, 1, 1); R('#c8bea8', 5, 9, 8, 1);
      R('#e8e0cc', 12, 4, 2, 7); R('#e8e0cc', 13, 2, 2, 3);
      return;
    }
    case 'm': {   // drying rack hung with hides and meat
      R('#5a3a28', 1, -6, 2, 22); R('#5a3a28', 13, -6, 2, 22); R('#7a5236', 0, -6, 16, 2);
      R('#b8885a', 2, -4, 5, 11); R('#9a6e46', 3, 2, 3, 4); R('#d8a878', 3, -3, 2, 6);
      R('#8a2a22', 8, -4, 2, 6); R('#b84a3a', 8, -4, 1, 5); R('#8a2a22', 11, -4, 2, 8); R('#b84a3a', 11, -4, 1, 6);
      if (snow) R('#ffffff', 0, -7, 16, 1);
      return;
    }
    case 'z': {   // stacked firewood
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) { const x = 2 + j * 4 + k * 2, y = 11 - k * 4; R('#6b4630', x, y, 4, 4); R('#c89a62', x + 1, y + 1, 2, 2); R('#8a5a36', x + 1, y + 1, 1, 1); }
      if (snow) R('#ffffff', 6, 2, 4, 1);
      return;
    }
    case 'l': {   // a log to sit on
      R('#5a3a28', 0, 8, 16, 6); R('#7a5236', 0, 8, 16, 2); R('#3a2620', 0, 13, 16, 1);
      R('#c89a62', 0, 9, 2, 4); R('#8a5a36', 0, 10, 1, 2); R('#4a3226', 6, 10, 3, 1);
      if (snow) R('#ffffff', 2, 7, 10, 1);
      return;
    }
    case '#': {   // mud-brick wall
      R('#b88a56', 0, 0, 16, 16); R('#d4a870', 0, 0, 16, 2);
      for (let row = 0; row < 3; row++) { R('#946a40', 0, 5 + row * 4, 16, 1); R('#946a40', (row % 2 ? 3 : 9), 2 + row * 4, 1, 3); }
      R('#7a5232', 0, 15, 16, 1);
      return;
    }
    case '^': {   // flat roof of a mud-brick house, with a parapet
      R('#c49a64', 0, 0, 16, 16); R('#a47a4a', 0, 13, 16, 3); R('#dcb47a', 1, 1, 14, 2);
      if (nb.uc !== '^') R('#e4c48a', 0, -2, 16, 3);
      if ((tx + ty) % 4 === 0) { R('#8a6a3a', 5, 6, 6, 3); R('#f0cc5a', 6, 5, 4, 2); }   // grain spread to dry
      return;
    }
    case 'D': {   // dark doorway in a wall
      R('#b88a56', 0, 0, 16, 16); R('#2a1810', 4, 4, 8, 12); R('#4a3020', 4, 4, 8, 1); R('#7a5232', 3, 3, 10, 1);
      return;
    }
    case 'E': {   // the stone town wall
      R('#8e8478', 0, 0, 16, 16); R('#a89e90', 0, -3, 16, 4);
      for (let row = 0; row < 4; row++) { const off = row % 2 ? 0 : 5; R('#6e655c', 0, row * 4 + 3, 16, 1); R('#6e655c', off, row * 4, 1, 3); R('#6e655c', off + 8, row * 4, 1, 3); R('#b8ae9e', off + 1, row * 4, 4, 1); }
      return;
    }
    case 'U': {   // round stone tower, three tiles wide (X either side), like the one at Jericho
      for (let y = -26; y < 16; y++) {
        const w = 34 - Math.max(0, Math.floor((-y - 18) * 0.6));
        const x0 = 8 - Math.floor(w / 2);
        R(y < -22 ? '#a89e90' : '#8e8478', x0, y, w, 1);
        if (y % 4 === 0) { R('#6e655c', x0, y, w, 1); for (let k = 0; k < w; k += 7) R('#b8ae9e', x0 + k + ((y / 4) % 2 ? 3 : 0), y + 1, 4, 1); }
      }
      R('#6e655c', 8 + 12, -26, 4, 42); R('#2a1810', 5, 6, 6, 10); R('#4a3020', 5, 6, 6, 1);
      return;
    }
    case 'Z': {   // ziggurat: stepped temple, 7 wide and 5 tall (the Z sits on the bottom row, middle)
      const steps = [[-64, 30, '#c49a64'], [-48, 54, '#b88a56'], [-30, 82, '#ac7e4c'], [-12, 108, '#a07444']];
      steps.forEach(([y, w, col], i) => {
        const x0 = 8 - Math.floor(w / 2), h = i === 3 ? 28 : 18;
        R(col, x0, y, w, h); R('#d8b07a', x0, y, w, 2); R('#7a5232', x0 + w - 4, y, 4, h);
        for (let k = 4; k < h; k += 5) R('#946a40', x0, y + k, w - 4, 1);
      });
      R('#e8b84a', -3, -78, 22, 14); R('#ffd75e', -3, -78, 22, 2); R('#3a6fb8', 2, -73, 12, 4); R('#2a1810', 4, -70, 8, 6);
      R('#d8b07a', 4, -64, 8, 80); for (let y = -62; y < 16; y += 3) R('#a47a4a', 4, y, 8, 1);   // the great stair
      return;
    }
    case 'W': {   // wattle fence
      R('#6b4630', 1, 3, 2, 12); R('#6b4630', 13, 3, 2, 12);
      if (nb.lc === 'W' || nb.rc === 'W') { for (let k = 0; k < 3; k++) { R('#a07a4a', 0, 5 + k * 3, 16, 2); R('#7a5236', 0, 6 + k * 3, 16, 1); } }
      else { R('#a07a4a', 1, 5, 14, 2); R('#a07a4a', 1, 10, 14, 2); }
      R('#8a5a36', 1, 2, 2, 1); R('#8a5a36', 13, 2, 2, 1);
      return;
    }
    case 'J': {   // clay jars
      [[1, 5, 6, 10], [8, 3, 7, 12]].forEach(([x, y, w, h]) => {
        R('#b8683a', x, y + 2, w, h - 2); R('#d8884a', x + 1, y + 2, 2, h - 4); R('#8a4a2a', x + w - 2, y + 3, 2, h - 3); R('#8a4a2a', x + 1, y, w - 2, 2);
        R('#2a1810', x + 2, y, w - 4, 1); R('#f1ece0', x, y + 5, w, 1);
      });
      return;
    }
    case 'o': {   // stacked pots
      R('#c47a42', 2, 8, 6, 7); R('#e09a5a', 3, 8, 2, 5); R('#8a4a2a', 2, 7, 6, 1);
      R('#a86838', 8, 6, 7, 9); R('#c88a52', 9, 6, 2, 7); R('#6a3a22', 8, 5, 7, 1); R('#2a1810', 10, 5, 3, 1);
      R('#c47a42', 5, 2, 5, 6); R('#e09a5a', 6, 2, 1, 4); R('#2a1810', 6, 1, 3, 1);
      return;
    }
    case 'N': {   // market stall with an awning
      R('#6b4630', 1, 2, 2, 14); R('#6b4630', 13, 2, 2, 14);
      for (let k = 0; k < 4; k++) R(k % 2 ? '#e8e0c8' : '#b8402e', k * 4, -4, 4, 6);
      R('#8a2a1e', 0, 2, 16, 1);
      R('#8a5a36', 0, 9, 16, 4); R('#f0cc5a', 2, 7, 4, 2); R('#b8243a', 7, 7, 2, 2); R('#e8802e', 10, 7, 3, 2); R('#5a3a28', 0, 13, 16, 1);
      return;
    }
    case 'Y': {   // yucca: sword leaves and a tall bloom stalk
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.45; for (let k = 0; k < 7; k++) R(i % 2 ? '#6a8a5a' : '#4f6e48', 8 + Math.round(Math.sin(a) * k), 14 - Math.round(Math.cos(a) * k), 1, 1); }
      R('#9a8a5a', 8, -8, 1, 16); R('#f1ece0', 7, -10, 3, 4); R('#e4dcc0', 6, -7, 2, 2); R('#e4dcc0', 9, -6, 2, 2);
      if (snow) R('#ffffff', 5, 7, 6, 1);
      return;
    }
    case 'L': {   // standing stone
      R('#6e6a72', 4, -6, 8, 21); R('#8a8690', 5, -6, 3, 18); R('#55515c', 10, -4, 2, 19); R('#4a464e', 3, 14, 10, 2);
      R('#3a6fb8', 6, 0, 2, 1); R('#3a6fb8', 7, 2, 2, 1);
      if (snow) R('#ffffff', 4, -7, 8, 2);
      return;
    }
    case 'y': {   // bare dead tree
      R('#5a4a40', 7, -6, 2, 22); R('#5a4a40', 3, -4, 4, 1); R('#5a4a40', 3, -7, 1, 3); R('#5a4a40', 9, -9, 4, 1); R('#5a4a40', 12, -12, 1, 3); R('#5a4a40', 9, 0, 3, 1);
      if (snow) { R('#ffffff', 3, -5, 4, 1); R('#ffffff', 9, -10, 4, 1); }
      return;
    }
    case 'P': {   // reed house with an arched roof of bundled reeds
      R('#c8b070', 1, 2, 14, 14); R('#a8904e', 1, 2, 2, 14); R('#a8904e', 13, 2, 2, 14);
      for (let k = 0; k < 7; k++) R('#e0cc8a', 2 + k * 2, 2, 1, 13);
      R('#d8c47e', 3, -3, 10, 5); R('#e8d898', 5, -5, 6, 2); R('#2a1810', 6, 9, 4, 7);
      return;
    }
    case 'h': return;   // canal ditches are painted with the ground (below)
    default:
  }
}

function paintCanal(c, px, py, nb, pal) {
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  R('#8a6a42', 0, 0, 16, 16);
  const run = nb.u === 'h' || nb.d === 'h';
  if (run) { R('#5e4428', 4, 0, 8, 16); R('#a8845a', 3, 0, 1, 16); R('#a8845a', 12, 0, 1, 16); }
  if (nb.l === 'h' || nb.r === 'h' || !run) { R('#5e4428', nb.l === 'h' ? 0 : 4, 4, nb.l === 'h' && nb.r === 'h' ? 16 : 12, 8); R('#a8845a', 0, 3, 16, 1); R('#a8845a', 0, 12, 16, 1); }
  void pal;
}

// Paint a whole map. ctxA / ctxB are the two water frames of the ground,
// ctxTop the picture drawn over the characters.
export function paintCh1(ctxA, ctxB, ctxTop, rows, era) {
  const pal = PALETTES[era] || PALETTES.farm;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const raw = (tx, ty) => (rows[ty] && rows[ty][tx]) || '.';
  const gAt = (tx, ty) => groundAt(rows, Math.max(0, Math.min(w - 1, tx)), Math.max(0, Math.min(h - 1, ty)));
  ctxTop.clearRect(0, 0, w * TILE, h * TILE);
  [ctxA, ctxB].forEach((c, f) => {
    c.clearRect(0, 0, w * TILE, h * TILE);
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty);
      const nbG = { u: gAt(tx, ty - 1), d: gAt(tx, ty + 1), l: gAt(tx - 1, ty), r: gAt(tx + 1, ty) };
      if (ch === 'h') paintCanal(c, tx * TILE, ty * TILE, { u: raw(tx, ty - 1), d: raw(tx, ty + 1), l: raw(tx - 1, ty), r: raw(tx + 1, ty) }, pal);
      else paintGround(c, gAt(tx, ty), tx * TILE, ty * TILE, tx, ty, nbG, f, era === 'cave' && ch !== 'v' && GROUNDS.has(ch) ? PALETTES.cave : pal);
    }
    // Soft shadows to the south-east of walls, rocks and trees.
    const TALL = '#^EMRHU', TREES = 'TOQKSbABLy';
    const dark = (a, x, y, rw, rh) => { c.fillStyle = `rgba(30,16,48,${a})`; c.fillRect(x, y, rw, rh); };
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty), px = tx * TILE, py = ty * TILE;
      if (TALL.includes(ch)) {
        const below = raw(tx, ty + 1), right = raw(tx + 1, ty);
        if (!TALL.includes(below) && !THINGS.has(below)) { dark(0.28, px, py + 16, 16, 3); dark(0.14, px, py + 19, 16, 3); }
        if (!TALL.includes(right) && !THINGS.has(right)) { dark(0.2, px + 16, py + 3, 3, 13); }
      } else if (TREES.includes(ch)) { dark(0.16, px + 4, py + 12, 16, 4); dark(0.08, px + 8, py + 16, 14, 2); }
    }
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty);
      if (!THINGS.has(ch)) continue;
      const px = tx * TILE, py = ty * TILE;
      const R = (col, x, y, rw, rh) => {
        if (y < 0) {
          const upper = Math.min(rh, -y);
          if (f === 0) { ctxTop.fillStyle = col; ctxTop.fillRect(px + x, py + y, rw, upper); }
          if (rh > upper) { c.fillStyle = col; c.fillRect(px + x, py, rw, rh - upper); }
        } else { c.fillStyle = col; c.fillRect(px + x, py + y, rw, rh); }
      };
      paintThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, f, pal);
    }
  });
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}
