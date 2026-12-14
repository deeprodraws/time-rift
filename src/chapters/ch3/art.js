// Chapter 3 (The Mongol Empire): its own tiles and sprites.
//
// The steppe, a walled city of Khwarazm, Karakorum, frozen Rus and the Silk
// Road are painted here, not in core/tiles.js, so this chapter can look like
// its own world without touching the others. Like the core painter, each map
// is painted once into three pictures: the ground (two frames, for water and
// wind), and a "top" picture for the parts of tall things that stand in front
// of whoever walks behind them.
//
// Light comes from the top left. Every tall thing throws a soft shadow to the
// lower right and darkens the ground at its foot, and the ground itself rolls
// in big soft bands of light and shade so a field never reads as flat.
//
// Ground (walkable unless marked *):
//   .  steppe grass   ,  dirt track   :  dry steppe   _  packed earth / brick paving
//   ~  river *        i  ice (slippery on foot)       -  snow    u  spring mud (slow)
//   a  felt carpet (the palace of tents)
// Things (all block walking):
//   T  ger, three tiles wide (T X X)               W  ox wagon with a ger on it (W X)
//   Y  palace of tents with gilded pillars (seven wide, four deep: surround with X)
//   M  rocky hill   K  boulder   F  wooden fence   H  mud-brick city wall   J  city gate
//   Q  wall tower   P  pine      V  log house (V X)  &  cathedral of Saint Sophia (five wide, surround with X)
//   O  signal fire  E  sluice gate in a river   N  market stall   R  relay post (fresh horses)
//   X  nothing drawn, but blocks walking

export const TILE = 16;
const GROUND = new Set([...'.,:_~i-ua']);
const SOLID = new Set([...'~TWYMKFHJQPVOE&NRX']);
const THINGS = new Set([...'TWYMKFHJQPVOE&NR']);
const TALL = new Set([...'TWYMHJQPV&NR']);
export const CH3_TILES = { chars: new Set([...GROUND, ...SOLID]), blocked: ch => SOLID.has(ch) };

// ---------------------------------------------------------------- helpers

function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
// Smooth value noise, for the big rolling light and shade on open ground.
function smooth(x, y, s, i = 0) {
  const fx = x / s, fy = y / s, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const e = t => t * t * (3 - 2 * t);
  const a = rnd(x0, y0, i), b = rnd(x0 + 1, y0, i), c = rnd(x0, y0 + 1, i), d = rnd(x0 + 1, y0 + 1, i);
  return (a + (b - a) * e(tx)) + ((c + (d - c) * e(tx)) - (a + (b - a) * e(tx))) * e(ty);
}
const hex = n => '#' + ((1 << 24) | n).toString(16).slice(1);
function shade(col, f) {
  const n = parseInt(col.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 1) {   // shadows lean cool and purple
    return hex((Math.round(r * f * 0.94) << 16) | (Math.round(g * f * 0.9) << 8) | Math.min(255, Math.round(b * f * 1.08 + 10 * (1 - f))));
  }
  const k = f - 1;   // light leans warm
  return hex((Math.min(255, Math.round(r + (255 - r) * k)) << 16) | (Math.min(255, Math.round(g + (245 - g) * k)) << 8) | Math.min(255, Math.round(b + (200 - b) * k * 0.8)));
}
function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return hex((ch(16) << 16) | (ch(8) << 8) | ch(0));
}
function newCanvas(w, h) {
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  return globalThis.__makeCanvas(w, h);   // the node preview tool
}

// ---------------------------------------------------------------- ground

const GR = { a: '#7aa052', b: '#a2bf6c', d: '#5f8a45', dd: '#4a7040', l: '#c3d98a' };

function paintGround(c, g, px, py, tx, ty, nb, f, area) {
  const R = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  const roll = smooth(tx, ty, 5, 3);         // 0..1 big soft bands
  const wind = smooth(tx + (f ? 0.6 : 0), ty, 3, 9);
  switch (g) {
    case '.': {
      R(mix(GR.a, GR.b, roll), 0, 0, 16, 16);
      for (let i = 0; i < 26; i++) {   // dither, a few tones
        const x = Math.floor(rnd(tx, ty, i) * 16), y = Math.floor(rnd(tx, ty, i + 40) * 16);
        R(rnd(tx, ty, i + 80) < 0.5 ? shade(mix(GR.a, GR.b, roll), 0.9) : shade(mix(GR.a, GR.b, roll), 1.06), x, y);
      }
      const n = 2 + Math.floor(rnd(tx, ty, 7) * 3);
      for (let i = 0; i < n; i++) {    // grass tufts: dark root, lit tips that lean with the wind
        const x = 1 + Math.floor(rnd(tx, ty, 100 + i) * 13), y = 3 + Math.floor(rnd(tx, ty, 120 + i) * 11);
        const lean = wind > 0.55 ? 1 : 0;
        R(GR.dd, x, y + 2, 3, 1); R(GR.d, x, y, 1, 2); R(GR.d, x + 2, y, 1, 2); R(GR.d, x + 1, y - 1, 1, 3);
        R(GR.l, x + lean, y - 1); R(shade(GR.l, 1.1), x + 1 + lean, y - 2);
      }
      if (rnd(tx, ty, 9) < 0.12) {     // a few steppe flowers
        const x = 2 + Math.floor(rnd(tx, ty, 10) * 12), y = 2 + Math.floor(rnd(tx, ty, 11) * 12);
        const col = ['#f4f1e8', '#f4d03f', '#c9a3e0'][Math.floor(rnd(tx, ty, 12) * 3)];
        R(GR.d, x, y + 1); R(col, x, y); R(col, x + 2, y + 1); R(GR.d, x + 2, y + 2);
      }
      break;
    }
    case ':': {
      const base = mix('#c6ac72', '#d2bb84', roll);
      R(base, 0, 0, 16, 16);
      for (let i = 0; i < 20; i++) R(rnd(tx, ty, i + 80) < 0.5 ? shade(base, 0.9) : shade(base, 1.08), Math.floor(rnd(tx, ty, i) * 16), Math.floor(rnd(tx, ty, i + 40) * 16));
      if (rnd(tx, ty, 5) < 0.45) {
        const x = 2 + Math.floor(rnd(tx, ty, 6) * 11), y = 4 + Math.floor(rnd(tx, ty, 7) * 9);
        R('#8a8048', x, y + 1, 4, 1); R('#9c9456', x, y - 1, 1, 2); R('#a8a060', x + 2, y - 2, 1, 3); R('#9c9456', x + 3, y - 1, 1, 2);
      }
      break;
    }
    case ',': {
      const base = mix('#a98352', '#b8935e', roll);
      R(base, 0, 0, 16, 16);
      const vert = nb.u === ',' && nb.d === ',' && nb.l !== ',' && nb.r !== ',';
      // two wheel ruts, worn deep by wagons
      if (vert) { R(shade(base, 0.8), 4, 0, 1, 16); R(shade(base, 0.8), 11, 0, 1, 16); R(shade(base, 1.1), 5, 0, 1, 16); R(shade(base, 1.1), 12, 0, 1, 16); }
      else { R(shade(base, 0.8), 0, 4, 16, 1); R(shade(base, 0.8), 0, 11, 16, 1); R(shade(base, 1.1), 0, 5, 16, 1); R(shade(base, 1.1), 0, 12, 16, 1); }
      for (let i = 0; i < 4; i++) { const x = Math.floor(rnd(tx, ty, i + 60) * 15), y = Math.floor(rnd(tx, ty, i + 70) * 15); R('#7d6446', x, y + 1); R('#d8bc8a', x, y); }
      break;
    }
    case '_': {   // sun-dried brick paving
      R('#c9a676', 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) {
        R('#a8865a', 0, y + 3, 16, 1);
        for (let x = (y % 8 ? 4 : 0); x < 16; x += 8) { R('#a8865a', x, y, 1, 3); R('#d8b98a', x + 1, y, 6, 1); }
      }
      if (rnd(tx, ty, 3) < 0.3) R('#b3916a', 2 + Math.floor(rnd(tx, ty, 4) * 10), 1 + Math.floor(rnd(tx, ty, 5) * 12), 3, 1);
      R(`rgba(40,20,60,${(0.12 * (1 - roll)).toFixed(3)})`, 0, 0, 16, 16);
      break;
    }
    case '-': {   // snow, with cool blue hollows
      R(mix('#e8eef4', '#f6f9fb', roll), 0, 0, 16, 16);
      for (let i = 0; i < 10; i++) { const x = Math.floor(rnd(tx, ty, i) * 14), y = Math.floor(rnd(tx, ty, i + 20) * 15); R('#cdd9e6', x, y, 3, 1); R('#dde6ef', x + 1, y - 1); }
      if (rnd(tx, ty, 30 + f) < 0.35) R('#ffffff', Math.floor(rnd(tx, ty, 31 + f) * 16), Math.floor(rnd(tx, ty, 32 + f) * 16));
      break;
    }
    case 'i': {   // ice: pale, glassy, with cracks and a moving glint
      R('#a9d6e6', 0, 0, 16, 16);
      R('#bfe3ef', 0, 0, 16, 8);
      for (let k = 0; k < 3; k++) { const o = Math.floor(rnd(tx, ty, k) * 16); for (let j = 0; j < 6; j++) R('#e8f7fc', o + j - 4, 2 + j + k * 4); }
      if (rnd(tx, ty, 8) < 0.5) { const x = 3 + Math.floor(rnd(tx, ty, 9) * 8); R('#7fb4c8', x, 6, 1, 3); R('#7fb4c8', x + 1, 9, 2, 1); R('#7fb4c8', x + 3, 10, 1, 3); }
      if ((tx + ty + f) % 3 === 0) { R('#ffffff', 6, 4); R('#ffffff', 7, 3); }
      if (nb.u !== 'i' && nb.u !== '~') R('#8ab8c8', 0, 0, 16, 2);
      break;
    }
    case 'u': {   // spring mud
      R(mix('#6a4e36', '#75583e', roll), 0, 0, 16, 16);
      for (let i = 0; i < 12; i++) R(rnd(tx, ty, i + 50) < 0.5 ? '#5a412c' : '#86684a', Math.floor(rnd(tx, ty, i) * 16), Math.floor(rnd(tx, ty, i + 9) * 16));
      if (rnd(tx, ty, 3) < 0.5) {
        const x = 2 + Math.floor(rnd(tx, ty, 4) * 8), y = 3 + Math.floor(rnd(tx, ty, 5) * 9);
        R('#4a3a2e', x, y, 6, 3); R('#8aa6b8', x + 1, y, 3, 1); if (f) R('#c8dce8', x + 2, y);
        R('#3a2c22', x, y + 3, 6, 1);
      }
      break;
    }
    case 'a': {   // felt carpet in the palace of tents
      R('#9a2a2e', 0, 0, 16, 16);
      R('#b8424a', 2, 2, 12, 12); R('#9a2a2e', 4, 4, 8, 8); R('#e8b84a', 6, 6, 4, 4); R('#9a2a2e', 7, 7, 2, 2);
      R('#e8b84a', 1, 7, 2, 2); R('#e8b84a', 13, 7, 2, 2); R('#e8b84a', 7, 1, 2, 2); R('#e8b84a', 7, 13, 2, 2);
      if (nb.u !== 'a') R('#e8b84a', 0, 0, 16, 1);
      if (nb.d !== 'a') R('#e8b84a', 0, 15, 16, 1);
      break;
    }
    case '~': {   // river: dark deep water, lighter where it runs fast, a bank shadow above
      const base = area === 'rus' ? '#3a6f86' : '#2f7090';
      R(base, 0, 0, 16, 16);
      R(shade(base, 0.82), 0, 10, 16, 6);
      for (let i = 0; i < 4; i++) {
        const y = 2 + i * 4, x = Math.floor(((rnd(tx, ty, i) * 16) + (f ? 3 : 0)) % 14);
        R('#5aa0bd', x, y, 3, 1); R('#8fd0e6', x + 1, y);
      }
      if (nb.u && nb.u !== '~' && nb.u !== 'E') { R('#1d4a60', 0, 0, 16, 3); R('#f4f1e8', 1 + (f ? 2 : 0), 3, 3, 1); R('#f4f1e8', 9 + (f ? 0 : 2), 3, 3, 1); }
      if (nb.d && nb.d !== '~' && nb.d !== 'E') { R('#8fd0e6', 0, 15, 16, 1); }
      if (nb.l && nb.l !== '~' && nb.l !== 'E') R('#1d4a60', 0, 0, 2, 16);
      if (nb.r && nb.r !== '~' && nb.r !== 'E') R('#5aa0bd', 15, 0, 1, 16);
      break;
    }
    default: R('#86ab5c', 0, 0, 16, 16);
  }
  // A sandy, pebbly bank on dry land beside the river, wet and dark right at the water.
  if (g !== '~' && g !== 'i') {
    const W = ch => ch === '~';
    const bank = (x, y, w, h) => R('#c9b07a', x, y, w, h);
    const wet = (x, y, w, h) => R('#8a7454', x, y, w, h);
    if (W(nb.d)) { bank(0, 12, 16, 4); wet(0, 15, 16, 1); for (let i = 0; i < 3; i++) R('#a8946a', Math.floor(rnd(tx, ty, 90 + i) * 14), 13, 2, 1); }
    if (W(nb.u)) { bank(0, 0, 16, 3); wet(0, 0, 16, 1); }
    if (W(nb.l)) { bank(0, 0, 3, 16); wet(0, 0, 1, 16); }
    if (W(nb.r)) { bank(13, 0, 3, 16); wet(15, 0, 1, 16); }
  }
  // Soft edge where grass meets other ground, so tiles never butt like squares.
  if (g !== '.' && g !== '~' && g !== 'a') {
    const grassCol = mix(GR.a, GR.b, roll);
    for (let i = 0; i < 16; i++) {
      if (nb.u === '.') R(grassCol, i, 0, 1, rnd(tx * 16 + i, ty, 1) < 0.5 ? 2 : 1);
      if (nb.d === '.') { const d = rnd(tx * 16 + i, ty, 2) < 0.5 ? 2 : 1; R(grassCol, i, 16 - d, 1, d); }
      if (nb.l === '.') R(grassCol, 0, i, rnd(tx, ty * 16 + i, 3) < 0.5 ? 2 : 1, 1);
      if (nb.r === '.') { const d = rnd(tx, ty * 16 + i, 4) < 0.5 ? 2 : 1; R(grassCol, 16 - d, i, d, 1); }
    }
  }
}

// ---------------------------------------------------------------- things
// Each painter draws with (0, 0) at the top-left of its own tile; negative y
// sticks up above the tile (that part ends up on the "top" picture).
// Returns how far up (in px) the thing reaches, for the shadow.

const FELT = '#ece2cc', FELT_D = '#c2b498', FELT_DD = '#9a8a74', ROPE = '#8a6a4a', DOOR = '#c0482c', WOODC = '#7a5234', WOOD_D = '#4e3424', GOLDC = '#e8b84a';

function ger(R, f, small, door = DOOR) {
  const w = small ? 28 : 44, x0 = small ? 10 : 2, h = small ? 12 : 17, top = 16 - h - 1;
  // felt walls: lit on the left, shaded round to the right
  for (let x = 0; x < w; x++) {
    const t = x / w, col = t < 0.25 ? shade(FELT, 1.04) : t < 0.6 ? FELT : t < 0.85 ? FELT_D : FELT_DD;
    R(col, x0 + x, top, 1, h);
  }
  R(ROPE, x0, top + 3, w, 1); R(ROPE, x0, top + h - 4, w, 1);
  R(shade(ROPE, 0.7), x0 + Math.floor(w * 0.7), top + 3, Math.ceil(w * 0.3), 1);
  // the dome roof
  const rh = small ? 10 : 15, cx = x0 + w / 2;
  for (let y = 0; y < rh; y++) {
    const half = Math.round((w / 2 + 1) * Math.sqrt(1 - (y / rh) ** 1.6));
    for (let x = -half; x < half; x++) {
      const t = (x + half) / (2 * half);
      R(t < 0.3 ? '#f6efdf' : t < 0.65 ? '#e4d9c0' : t < 0.88 ? '#c8b99c' : '#a8977a', Math.round(cx + x), top - y);
    }
  }
  // roof ropes running down from the crown
  for (let k = -2; k <= 2; k++) for (let y = 1; y < rh; y++) R(shade(ROPE, 1.1), Math.round(cx + k * (w / 6) * (y / rh)), top - rh + y + 1);
  R('#7a5234', cx - 3, top - rh - 1, 6, 2); R('#a8784a', cx - 2, top - rh - 1, 3, 1); R('#4e3424', cx - 1, top - rh - 3, 2, 2);    // the crown ring
  // the door, painted wood, with its frame
  const dw = small ? 6 : 9, dx = Math.round(cx - dw / 2);
  R(WOOD_D, dx - 1, top + 3, dw + 2, h - 3); R(door, dx, top + 4, dw, h - 4); R(shade(door, 1.15), dx, top + 4, 1, h - 4);
  R(GOLDC, dx + 1, top + 6, dw - 2, 1); R(shade(door, 0.7), dx + dw - 1, top + 4, 1, h - 4);
  // dark ground line where the felt meets the earth
  R('rgba(30,20,40,0.35)', x0, 15, w, 1);
  if (f !== undefined && !small) R('rgba(200,200,200,0.5)', cx + (f ? 1 : -1), top - rh - 3, 2, 1);
  return h + rh + 2;
}

function wagon(R, f) {
  // a heavy cart with a whole ger riding on it
  R(WOOD_D, 1, 9, 30, 4); R(WOODC, 1, 8, 30, 2); R(shade(WOODC, 1.2), 1, 8, 30, 1);
  [6, 25].forEach(x => { R(WOOD_D, x - 4, 9, 8, 7); R(WOODC, x - 3, 10, 6, 5); R('#3a2a20', x - 1, 12, 2, 1); R(shade(WOODC, 1.25), x - 3, 10, 2, 1); });
  R(WOOD_D, 30, 10, 2, 2);
  // the tent on top (drawn small, as if seen a little from above)
  const top = -7, w = 22, x0 = 5;
  for (let x = 0; x < w; x++) R(x < 6 ? shade(FELT, 1.04) : x < 14 ? FELT : x < 19 ? FELT_D : FELT_DD, x0 + x, top, 1, 15);
  R(ROPE, x0, top + 3, w, 1); R(ROPE, x0, top + 10, w, 1);
  for (let y = 0; y < 8; y++) { const half = Math.round(12 * Math.sqrt(1 - (y / 8) ** 1.6)); for (let x = -half; x < half; x++) R(x < -half / 2 ? '#f6efdf' : x < half / 3 ? '#e4d9c0' : '#bcae90', 16 + x, top - y); }
  R('#7a5234', 14, top - 9, 4, 2);
  R(DOOR, 13, top + 5, 6, 9); R(GOLDC, 14, top + 7, 4, 1);
  return 25;
}

function palace(R, f) {
  // the great tent of the khan: 112 px wide, standing on a 7x4 footprint
  const x0 = -48, top = -46, w = 112;
  for (let x = 0; x < w; x++) { const t = x / w; R(t < 0.2 ? '#fbf5e6' : t < 0.6 ? '#efe4ca' : t < 0.85 ? '#d4c4a2' : '#b4a27e', x0 + x, top + 18, 1, 44); }
  for (let k = 0; k < 3; k++) R('#b8242c', x0, top + 24 + k * 12, w, 2);
  for (let k = 0; k < 3; k++) R('#8f1a22', x0 + Math.floor(w * 0.72), top + 24 + k * 12, Math.ceil(w * 0.28), 2);
  // roof
  for (let y = 0; y < 24; y++) {
    const half = Math.round(60 * Math.sqrt(1 - (y / 24) ** 1.4));
    for (let x = -half; x < half; x++) { const t = (x + half) / (2 * half); R(t < 0.3 ? '#fff8ea' : t < 0.65 ? '#eadfc4' : t < 0.88 ? '#cdbd9b' : '#a99673', 8 + x, top + 18 - y); }
  }
  for (let k = -4; k <= 4; k++) for (let y = 2; y < 24; y++) if (y % 3) R('#c99a3a', Math.round(8 + k * 13 * (y / 24)), top - 6 + y);
  R(GOLDC, 4, top - 8, 9, 3); R('#fff0b0', 6, top - 8, 3, 1); R('#b8242c', 7, top - 16, 2, 8); R('#e8402e', 9, top - 15, 6, 3);
  // the gilded pillars along the front
  for (let k = 0; k < 8; k++) {
    const x = x0 + 6 + k * 14;
    R('#a8781e', x, top + 18, 5, 44); R(GOLDC, x, top + 18, 3, 44); R('#fff0b0', x, top + 18, 1, 44);
    R('#7a5a18', x - 1, top + 16, 7, 3); R('#7a5a18', x - 1, top + 60, 7, 2);
  }
  // the entrance
  R('#3a1a1e', -5, top + 34, 26, 28); R('#b8242c', -3, top + 36, 22, 26); R('#e8b84a', -3, top + 36, 22, 2); R('#7a1a22', 17, top + 36, 2, 26);
  R('#e8b84a', 6, top + 44, 4, 4);
  return 70;
}

function hill(R, nb, f, tx, ty) {
  // A rise of the steppe: a grassy top face, a rock cliff where it drops to the south,
  // rounded corners so it never reads as a grey box, and the light from the top left.
  const M = ch => ch === 'M';
  const top = mix('#aab06a', '#bcbc78', smooth(tx, ty, 3, 5)), topL = shade(top, 1.12), topD = shade(top, 0.84);
  const rock = '#9a8c78', rockL = '#bcae96', rockD = '#6e6258', rockDD = '#4e4654';
  const cliff = !M(nb.d), u = !M(nb.u), l = !M(nb.l), r = !M(nb.r);
  const faceH = cliff ? 11 : 0, rim = u ? -5 : 0;     // the top face rises a little above an open north edge
  const cut = (x, y) => (u && l && x + (y - rim) < 4) || (u && r && (15 - x) + (y - rim) < 4) || (cliff && l && x + (15 - y) < 3) || (cliff && r && (15 - x) + (15 - y) < 3);
  for (let y = rim; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (cut(x, y)) continue;
    let col;
    if (y >= 16 - faceH) {   // the cliff face, with strata and cracks
      const k = y - (16 - faceH);
      col = k === 0 ? rockL : (k % 3 === 2 ? rockD : rock);
      if (r && x > 12) col = rockD;
      if (rnd(tx * 16 + x, ty, 3) < 0.07) col = rockDD;
      if (k === faceH - 1) col = rockDD;
    } else {
      col = top;
      if (u && y < rim + 2) col = topL;
      else if (l && x < 2) col = topL;
      else if (r && x > 13) col = topD;
      else if (rnd(tx * 16 + x, ty * 16 + y, 1) < 0.08) col = topD;
      else if (rnd(tx * 16 + x, ty * 16 + y, 2) < 0.05) col = topL;
    }
    R(col, x, y);
  }
  // a few tufts and a stone poking through the top
  for (let i = 0; i < 2; i++) {
    const x = 3 + Math.floor(rnd(tx, ty, 30 + i) * 9), y = rim + 3 + Math.floor(rnd(tx, ty, 40 + i) * (8 - faceH / 2));
    if (y < 16 - faceH - 1) { R(shade(top, 0.7), x, y + 1, 3, 1); R(shade(top, 1.2), x + 1, y - 1, 1, 2); }
  }
  if (rnd(tx, ty, 50) < 0.3 && !cliff) { const x = 4 + Math.floor(rnd(tx, ty, 51) * 7), y = 5 + Math.floor(rnd(tx, ty, 52) * 6); R(rockD, x, y + 1, 4, 2); R(rockL, x, y, 3, 1); }
  return u ? 5 : 0;
}

function boulder(R) {
  R('#5e566a', 2, 7, 13, 8); R('#8a8276', 2, 5, 12, 8); R('#b6ad9c', 3, 5, 6, 2); R('#d4cbb8', 4, 5, 2, 1); R('#4a4256', 11, 9, 4, 5);
  return 4;
}

function fence(R, nb) {
  const hz = nb.l === 'F' || nb.r === 'F' || !(nb.u === 'F' || nb.d === 'F');
  if (hz) {
    R(WOOD_D, 0, 7, 16, 2); R(WOODC, 0, 6, 16, 1); R(WOOD_D, 0, 11, 16, 2); R(WOODC, 0, 10, 16, 1);
    R(WOOD_D, 3, 3, 3, 12); R(shade(WOODC, 1.2), 3, 3, 1, 12); R(WOOD_D, 11, 3, 3, 12); R(shade(WOODC, 1.2), 11, 3, 1, 12);
  } else {
    R(WOOD_D, 7, 0, 3, 16); R(WOODC, 6, 0, 1, 16); R(WOOD_D, 6, -2, 4, 4); R(shade(WOODC, 1.2), 6, -2, 1, 4);
  }
  return 4;
}

function wall(R, nb, style, tx, ty) {
  const face = style === 'wood' ? '#7a5638' : '#c4a06c', faceD = style === 'wood' ? '#553a28' : '#9a7a50', top = style === 'wood' ? '#9a7048' : '#dcbc88';
  const below = nb.d;
  if (below === 'H' || below === 'J' || below === 'Q') {   // a wall running away from us: we see its top
    R(top, 2, 0, 12, 16); R(shade(top, 1.12), 2, 0, 3, 16); R(faceD, 12, 0, 2, 16);
    if (style !== 'wood') for (let y = 0; y < 16; y += 6) { R(faceD, 1, y, 2, 3); R(faceD, 13, y, 2, 3); }
    return 0;
  }
  // the face, rising one tile above its footprint
  R(face, 0, -14, 16, 30); R(shade(face, 0.82), 0, 10, 16, 6);
  if (style === 'wood') {
    for (let x = 0; x < 16; x += 4) { R(faceD, x + 3, -14, 1, 30); R(shade(face, 1.15), x, -14, 1, 30); }
    for (let x = 0; x < 16; x += 4) { R(face, x, -18, 3, 4); R(shade(face, 1.2), x, -18, 1, 1); }
  } else {
    for (let y = -12; y < 16; y += 5) for (let x = ((y + 12) % 10 ? 4 : 0); x < 16; x += 8) { R(faceD, x, y, 6, 1); R(shade(face, 1.08), x, y + 1, 6, 1); }
    R(top, 0, -18, 16, 4); R(shade(top, 1.12), 0, -18, 16, 1);
    for (let x = 0; x < 16; x += 6) { R(top, x, -22, 4, 4); R(shade(top, 1.15), x, -22, 4, 1); R(faceD, x + 3, -22, 1, 4); }
    if (rnd(tx, ty, 2) < 0.4) { const x = 3 + Math.floor(rnd(tx, ty, 3) * 9); R(faceD, x, -6, 1, 4); R(faceD, x + 1, -3, 1, 3); }
  }
  return 22;
}

function gate(R) {
  R('#c4a06c', 0, -14, 16, 30); R('#dcbc88', 0, -18, 16, 4);
  for (let x = 0; x < 16; x += 6) R('#dcbc88', x, -22, 4, 4);
  R('#3a2418', 2, -8, 12, 24); R('#6a4428', 3, -6, 10, 22);
  for (let y = -6; y < 14; y += 5) R('#4a3020', 3, y, 10, 1);
  R('#2a1a12', 7, -6, 2, 22);
  [[4, -3], [11, -3], [4, 4], [11, 4], [4, 11], [11, 11]].forEach(([x, y]) => { R('#a8a8b0', x, y, 1, 1); });
  for (let y = -8; y <= -6; y++) R('#9a7a50', 2 + (y + 8), y, 12 - 2 * (y + 8), 1);
  return 22;
}

function tower(R) {
  R('#9a7a50', 0, -26, 16, 42); R('#c4a06c', 1, -26, 11, 42); R('#dcbc88', 1, -26, 4, 42);
  for (let x = -1; x < 17; x += 5) { R('#dcbc88', x, -31, 4, 5); R('#efd6a8', x, -31, 4, 1); }
  R('#2a1a12', 6, -18, 3, 5); R('#2a1a12', 6, -4, 3, 5);
  R('#b8242c', 7, -42, 1, 11); R('#e8402e', 8, -41, 6, 4); R('#b8242c', 8, -37, 4, 1);
  return 42;
}

function pine(R, snow, f) {
  R('#4a3226', 7, 10, 3, 6);
  const tiers = [[-14, 3], [-10, 5], [-5, 6], [0, 7], [5, 8]];
  tiers.forEach(([y, hw]) => {
    for (let j = 0; j < 6; j++) {
      const half = Math.round(hw * (j + 1) / 6);
      R('#1f4a3a', 8 - half, y + j, half, 1); R('#2f6648', 8, y + j, half, 1);
      R('#173a2e', 8 + half - 1, y + j, 1, 1);
    }
    if (snow) { R('#f4f8fb', 8 - Math.round(hw * 0.5), y + 1, Math.round(hw * 0.9), 1); R('#d0dce8', 9, y + 2, 2, 1); }
    else R('#4f8a5a', 6, y + 2, 2, 1);
  });
  R(snow ? '#ffffff' : '#4f8a5a', 8, -15, 1, 1);
  return 32;
}

function izba(R, f) {
  // log house: horizontal logs, a steep snowy roof, one warm window
  for (let y = -4; y < 15; y += 3) { R('#6e4a30', 1, y, 30, 3); R('#8a6040', 1, y, 30, 1); R('#4a3020', 1, y + 2, 30, 1); }
  for (let y = 0; y < 14; y++) R('#3a2a22', 16 - y - 1, -18 + y, (y + 1) * 2 + 2, 1);
  for (let y = 0; y < 14; y++) { R('#f4f8fb', 16 - y, -19 + y, y + 1, 1); R('#cfdbe6', 17, -19 + y, y, 1); }
  R('#2a1a12', 12, 2, 8, 6); R(f ? '#ffd27a' : '#f4b85a', 13, 3, 6, 4); R('#6e4a30', 15, 3, 1, 4);
  R('#3a2418', 22, 4, 5, 11);
  return 30;
}

function sophia(R) {
  // the cathedral of Saint Sophia in Kiev: white walls and golden domes
  const x0 = -32, w = 80;
  R('#d8d0c4', x0, -30, w, 46); R('#f4efe6', x0, -30, w * 0.4, 46); R('#b8ae9e', x0 + w * 0.75, -30, w * 0.25, 46);
  for (let k = 0; k < 6; k++) { const x = x0 + 6 + k * 12; R('#4a3a3a', x, -20, 5, 10); R('#2a1e22', x, -20, 5, 2); R('#4a3a3a', x, 0, 5, 10); }
  R('#3a2a22', -6, -2, 12, 18); R('#6a4428', -4, 0, 8, 16);
  const dome = (cx, cy, r) => {
    for (let y = -r; y <= 0; y++) { const half = Math.round(Math.sqrt(r * r - y * y)); for (let x = -half; x <= half; x++) R(x < -half / 3 ? '#ffe9a0' : x < half / 2 ? '#e8b84a' : '#b88a2a', cx + x, cy + y); }
    R('#d8d0c4', cx - r, cy, 2 * r + 1, 6); R('#b8ae9e', cx + r - 2, cy, 3, 6);
    R('#e8b84a', cx, cy - r - 5, 1, 5); R('#e8b84a', cx - 2, cy - r - 3, 5, 1);
  };
  dome(0, -36, 9); dome(-22, -32, 6); dome(22, -32, 6); dome(-11, -34, 5); dome(11, -34, 5);
  return 52;
}

function fire(R, f) {
  R('#4a3a30', 3, 9, 10, 6); R('#6a5444', 3, 9, 10, 1); R('#2a1e1a', 4, 14, 8, 2);
  R('#e8402e', 5, f ? 2 : 3, 6, 7); R('#f4a030', 6, f ? 3 : 4, 4, 6); R('#fff0a0', 7, f ? 5 : 6, 2, 3);
  R('rgba(120,110,110,0.5)', 6 + (f ? 1 : 0), -6, 3, 4); R('rgba(150,140,140,0.35)', 5 + (f ? 0 : 1), -12, 4, 4);
  return 12;
}

function sluice(R, f) {
  R(WOOD_D, 0, 1, 3, 15); R(WOOD_D, 13, 1, 3, 15); R(WOODC, 0, 1, 1, 15); R(WOODC, 13, 1, 1, 15);
  R('#5a3c28', 3, 3, 10, 11); for (let y = 4; y < 14; y += 3) R('#7a5234', 3, y, 10, 1);
  R(WOOD_D, -1, -1, 18, 3); R(WOODC, -1, -1, 18, 1);
  R('#8fd0e6', 4, 14, 8, 1); R('#f4f1e8', 5 + (f ? 2 : 0), 15, 3, 1);
  return 3;
}

function stall(R, f, tx) {
  const cols = [['#b8242c', '#f4d03f'], ['#2f7a5a', '#f1ece0'], ['#3f6fa8', '#e8b84a']][tx % 3];
  R(WOOD_D, 1, -4, 2, 20); R(WOOD_D, 13, -4, 2, 20);
  for (let x = 0; x < 16; x++) R(cols[Math.floor(x / 4) % 2], x, -8, 1, 5);
  R(shade(cols[0], 0.7), 0, -3, 16, 1);
  R(WOODC, 1, 7, 14, 4); R(shade(WOODC, 1.2), 1, 7, 14, 1);
  R('#e8b84a', 3, 5, 3, 2); R('#f1ece0', 8, 4, 4, 3); R('#b8242c', 9, 5, 2, 1);
  return 12;
}

function relay(R, f) {
  // a relay post: a hitching rail, a trough and a tall flag the riders can see from far off
  R(WOOD_D, 1, 6, 14, 2); R(WOODC, 1, 5, 14, 1); R(WOOD_D, 2, 5, 2, 10); R(WOOD_D, 12, 5, 2, 10);
  R('#5a3c28', 3, 11, 10, 4); R('#5aa0bd', 4, 11, 8, 1);
  R(WOOD_D, 7, -24, 2, 30); R('#e8402e', 9, -24 + (f ? 1 : 0), 7, 5); R('#ffd75e', 9, -24 + (f ? 1 : 0), 2, 5);
  return 26;
}

// ---------------------------------------------------------------- the map

const STYLE = { steppe: 'mud', khwarazm: 'mud', rus: 'wood', karakorum: 'mud', silk: 'mud' };

export function paintCh3Map(scene, key, rows, o = {}) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  // Reuse a canvas of the right size (images on screen keep pointing at it), else make one.
  const make = k => {
    if (scene.textures.exists(k)) {
      const t = scene.textures.get(k), c = t.getContext && t.getContext();
      if (c && c.canvas.width === w * TILE && c.canvas.height === h * TILE) { c.clearRect(0, 0, w * TILE, h * TILE); return t; }
      scene.textures.remove(k);
    }
    return scene.textures.createCanvas(k, w * TILE, h * TILE);
  };
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const raw = (tx, ty) => (rows[ty] && rows[ty][tx]) || o.fill || '.';
  const ground = (tx, ty) => {
    tx = Math.max(0, Math.min(w - 1, tx)); ty = Math.max(0, Math.min(h - 1, ty));
    const row = rows[ty], ch = row[tx];
    if (GROUND.has(ch)) return ch;
    if (ch === 'E') return '~';
    for (let x = tx - 1; x >= 0; x--) if (GROUND.has(row[x])) return row[x];
    return o.fill || '.';
  };
  const area = o.area || 'steppe';
  const snowy = area === 'rus';
  const top = texTop.getContext();

  // Paint one thing on a scratch canvas, then split it: what lies inside its
  // own row goes on the ground, what sticks up goes on the top picture.
  const scratch = newCanvas(160, 120), sc = scratch.getContext('2d');
  const thing = (c, ch, tx, ty, f, withTop) => {
    sc.clearRect(0, 0, 160, 120);
    const ox = 56, oy = 80;   // where the tile's top-left sits on the scratch canvas
    const R = (col, x, y, rw = 1, rh = 1) => { sc.fillStyle = col; sc.fillRect(ox + Math.round(x), oy + Math.round(y), Math.round(rw), Math.round(rh)); };
    const nb = { u: raw(tx, ty - 1), d: raw(tx, ty + 1), l: raw(tx - 1, ty), r: raw(tx + 1, ty) };
    let rise = 0;
    switch (ch) {
      case 'T': rise = ger(R, f, false, ['#c0482c', '#2f6fa8', '#2f8a5a', '#b8862c'][(tx * 3 + ty) % 4]); break;
      case 'W': rise = wagon(R, f); break;
      case 'Y': rise = palace(R, f); break;
      case 'M': rise = hill(R, nb, f, tx, ty); break;
      case 'K': rise = boulder(R); break;
      case 'F': rise = fence(R, nb); break;
      case 'H': rise = wall(R, nb, STYLE[area], tx, ty); break;
      case 'J': rise = gate(R); break;
      case 'Q': rise = tower(R); break;
      case 'P': rise = pine(R, snowy, f); break;
      case 'V': rise = izba(R, f); break;
      case '&': rise = sophia(R); break;
      case 'O': rise = fire(R, f); break;
      case 'E': rise = sluice(R, f); break;
      case 'N': rise = stall(R, f, tx); break;
      case 'R': rise = relay(R, f); break;
    }
    const px = tx * TILE, py = ty * TILE;
    // below the tile's top edge: ground picture
    c.drawImage(scratch, 0, oy, 160, 40, px - ox, py, 160, 40);
    if (withTop) top.drawImage(scratch, 0, 0, 160, oy, px - ox, py - oy, 160, oy);
    return rise;
  };

  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext();
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const nb = { u: ground(tx, ty - 1), d: ground(tx, ty + 1), l: ground(tx - 1, ty), r: ground(tx + 1, ty) };
      paintGround(c, ground(tx, ty), tx * TILE, ty * TILE, tx, ty, nb, f, area);
    }
    // Shadows first, so things stand in them: long and soft to the lower right,
    // plus a dark contact band right at the foot (it is what makes things sit).
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty), px = tx * TILE, py = ty * TILE;
      if (!THINGS.has(ch)) continue;
      const tall = TALL.has(ch), below = raw(tx, ty + 1), right = raw(tx + 1, ty);
      const openBelow = !THINGS.has(below) && below !== 'X', openRight = !THINGS.has(right) && right !== 'X';
      const dark = (a, x, y, rw, rh) => { c.fillStyle = `rgba(30,14,56,${a})`; c.fillRect(x, y, rw, rh); };
      if (ch === 'M' || ch === 'H' || ch === 'J' || ch === 'Q') {
        if (openBelow) { dark(0.3, px, py + 16, 16, 3); dark(0.16, px + 2, py + 19, 16, 3); dark(0.07, px + 4, py + 22, 16, 2); }
        if (openRight) { dark(0.2, px + 16, py + 4, 4, 14); dark(0.1, px + 20, py + 7, 3, 12); }
      } else if (ch === 'T') {
        dark(0.2, px + 4, py + 13, 44, 4); dark(0.11, px + 10, py + 17, 42, 3); dark(0.05, px + 16, py + 20, 36, 2);
      } else if (ch === 'Y') {
        dark(0.2, px - 46, py + 13, 116, 5); dark(0.1, px - 40, py + 18, 116, 4);
      } else if (ch === '&') {
        dark(0.2, px - 30, py + 13, 84, 5); dark(0.1, px - 24, py + 18, 84, 3);
      } else if (ch === 'W' || ch === 'V') {
        dark(0.2, px + 3, py + 13, 32, 4); dark(0.1, px + 9, py + 17, 30, 3);
      } else if (tall) {
        dark(0.18, px + 4, py + 12, 20, 4); dark(0.1, px + 8, py + 16, 18, 3);
      } else if (ch !== 'E') {
        dark(0.16, px + 3, py + 13, 14, 3);
      }
    }
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty);
      if (THINGS.has(ch)) thing(c, ch, tx, ty, f, f === 0);
    }
    // Low evening haze toward the top of the map: the far side looks further away.
    if (o.haze !== false) {
      const g = c.createLinearGradient(0, 0, 0, h * TILE);
      g.addColorStop(0, 'rgba(255,236,200,0.10)'); g.addColorStop(0.5, 'rgba(255,236,200,0)'); g.addColorStop(1, 'rgba(40,20,70,0.10)');
      c.fillStyle = g; c.fillRect(0, 0, w * TILE, h * TILE);
    }
    tex.refresh();
  });
  texTop.refresh();
  return { cols: w, rows: h, width: w * TILE, height: h * TILE };
}

// ---------------------------------------------------------------- sprites

function outlined(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h), c = tex.getContext();
  paint((col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), rw, rh); }, c);
  const img = c.getImageData(0, 0, w, h), d = img.data, hit = [];
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) hit.push([x, y]);
  hit.forEach(([x, y]) => {
    let col = [27, 20, 34];
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (a(x + dx, y + dy)) { const i = ((y + dy) * w + x + dx) * 4; col = [d[i], d[i + 1], d[i + 2]]; break; }
    c.fillStyle = `rgb(${Math.round(col[0] * 0.3 + 8)},${Math.round(col[1] * 0.24 + 4)},${Math.round(col[2] * 0.34 + 16)})`;
    c.fillRect(x, y, 1, 1);
  });
  tex.refresh();
}
function plain(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h), c = tex.getContext();
  paint((col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), rw, rh); }, c);
  tex.refresh();
}

// A steppe pony from the side, facing right: short legs, thick neck, big head,
// a shaggy mane. f: 0 standing, 1 and 2 the two halves of a gallop. 34 x 26.
function pony(P, f, coat, saddle = '#b8242c') {
  const d = shade(coat, 0.72), dd = shade(coat, 0.55), l = shade(coat, 1.2), m = shade(coat, 0.42);
  const oy = f === 1 ? -1 : 0;
  // far legs first (darker), then body, then near legs
  const legs = f === 0 ? [[7, 0], [11, 0], [21, 0], [25, 0]] : f === 1 ? [[4, -3], [10, 2], [20, 3], [26, -2]] : [[8, 2], [12, -2], [19, -3], [24, 2]];
  const leg = (x, k, col) => { const sx = x + Math.sign(k), len = 7 - (Math.abs(k) > 2 ? 1 : 0); P(col, sx, 15 + oy, 3, len); P('#2a1e1a', sx, 15 + oy + len - 1, 3, 2); };
  leg(legs[1][0], legs[1][1], dd); leg(legs[3][0], legs[3][1], dd);
  // body: a barrel, lit along the back
  P(coat, 5, 8 + oy, 22, 8); P(coat, 6, 7 + oy, 20, 1); P(l, 7, 7 + oy, 15, 2); P(d, 5, 13 + oy, 22, 3); P(dd, 7, 16 + oy, 18, 1);
  // neck and head, pushed forward like a galloping pony's
  P(coat, 23, 3 + oy, 6, 9); P(l, 24, 3 + oy, 3, 4); P(coat, 26, 1 + oy, 6, 6); P(coat, 29, 4 + oy, 4, 4);
  P(d, 30, 7 + oy, 3, 1); P('#1b1422', 32, 6 + oy, 1, 1); P('#1b1422', 28, 3 + oy, 1, 1); P('#f4f1e8', 28, 2 + oy, 1, 1);
  P(m, 26, 0 + oy, 2, 2);   // ears
  P(m, 22, 1 + oy, 3, 10); P(m, 21, 3 + oy, 1, 6); P(shade(m, 1.3), 23, 2 + oy, 1, 6);   // mane
  // tail streaming back
  const tl = f === 0 ? [[3, 8, 2, 9], [2, 10, 1, 7]] : [[1, 7, 4, 3], [0, 8, 2, 5], [3, 9, 2, 3]];
  tl.forEach(([x, y, w, h]) => P(m, x, y + oy, w, h));
  // saddle cloth and saddle
  P(saddle, 11, 7 + oy, 10, 6); P(shade(saddle, 1.3), 11, 7 + oy, 10, 1); P(shade(saddle, 0.7), 11, 12 + oy, 10, 1);
  P('#e8b84a', 11, 9 + oy, 10, 1); P('#5a3c28', 12, 5 + oy, 8, 2); P('#7a5234', 13, 4 + oy, 2, 2); P('#7a5234', 18, 4 + oy, 2, 2);
  P('#3a2a20', 15, 13 + oy, 1, 4);   // stirrup strap
  leg(legs[0][0], legs[0][1], d); leg(legs[2][0], legs[2][1], d);
}

function sheep(P, f) {
  P('#f4efe2', 2, 3, 9, 5); P('#ffffff', 3, 3, 5, 1); P('#d8d0bc', 2, 7, 9, 1); P('#f4efe2', 3, 2, 6, 1);
  P('#3a2e2a', 10, 3, 3, 3); P('#1b1422', 12, 4, 1, 1); P('#3a2e2a', 9, 3, 1, 1);
  P('#3a2e2a', f ? 3 : 4, 8, 1, 2); P('#3a2e2a', f ? 9 : 8, 8, 1, 2);
}
function goat(P, f) {
  P('#8a6448', 2, 4, 9, 4); P('#a8805c', 3, 4, 6, 1); P('#6a4a34', 2, 7, 9, 1);
  P('#8a6448', 10, 2, 3, 4); P('#1b1422', 11, 3, 1, 1); P('#d8d0bc', 10, 0, 1, 2); P('#d8d0bc', 12, 0, 1, 2); P('#f4efe2', 12, 6, 1, 2);
  P('#4a3424', f ? 3 : 4, 8, 1, 3); P('#4a3424', f ? 9 : 8, 8, 1, 3); P('#6a4a34', 1, 3, 2, 2);
}
function ox(P, f) {
  P('#5a3a28', 2, 4, 15, 8); P('#7a5238', 3, 4, 11, 2); P('#3e2a20', 2, 10, 15, 2);
  P('#5a3a28', 16, 3, 5, 6); P('#1b1422', 18, 5, 1, 1); P('#d8d0bc', 15, 1, 2, 2); P('#d8d0bc', 20, 1, 2, 2); P('#7a5238', 19, 7, 2, 2);
  [[3, 0], [6, 1], [12, 0], [15, 1]].forEach(([x, k]) => P('#3e2a20', x, 12, 2, f === k ? 3 : 4));
  P('#3e2a20', 1, 5, 1, 5);
}
function antelope(P, f) {
  P('#c8984e', 2, 4, 10, 4); P('#f4efe2', 3, 7, 8, 1); P('#e0b46a', 3, 4, 6, 1);
  P('#c8984e', 11, 1, 3, 4); P('#1b1422', 12, 2, 1, 1); P('#3a2a22', 11, -1, 1, 2); P('#3a2a22', 13, -1, 1, 2);
  const legs = f ? [[2, -1], [4, 1], [9, -1], [11, 1]] : [[3, 0], [5, 0], [9, 0], [11, 0]];
  legs.forEach(([x, k]) => P('#8a6438', x + k, 8, 1, 4));
  P('#f4efe2', 1, 4, 1, 2);
}
function rat(P, f) {
  P('#6a6470', 2, 3, 8, 4); P('#8a8494', 3, 3, 5, 1); P('#4a4452', 2, 6, 8, 1);
  P('#6a6470', 9, 3, 3, 3); P('#ff4a4a', 10, 4, 1, 1); P('#f0a0b0', 12, 5, 1, 1); P('#8a8494', 9, 2, 2, 1);
  P('#f0a0b0', 0, f ? 4 : 5, 2, 1); P('#f0a0b0', -0, f ? 3 : 6, 1, 1);
  P('#4a4452', f ? 3 : 4, 7, 1, 1); P('#4a4452', f ? 8 : 7, 7, 1, 1);
}
function camel(P, f) {
  P('#c8a26a', 3, 7, 15, 6); P('#e0be86', 4, 7, 10, 1); P('#a8824e', 3, 11, 15, 2);
  P('#c8a26a', 6, 4, 4, 4); P('#c8a26a', 12, 4, 4, 4); P('#e0be86', 6, 4, 3, 1); P('#e0be86', 12, 4, 3, 1);
  P('#c8a26a', 17, 4, 2, 6); P('#c8a26a', 18, 2, 4, 3); P('#1b1422', 20, 3, 1, 1);
  [[4, 0], [7, 1], [13, 0], [16, 1]].forEach(([x, k]) => P('#8a6438', x, 13, 2, f === k ? 4 : 5));
  P('#b8242c', 8, 3, 5, 2); P('#2f6fa8', 9, 2, 3, 1);
}

function catapult(P, f) {
  // a throwing engine: a frame, a long arm and a sling
  P(WOOD_D, 2, 16, 20, 3); P(WOODC, 2, 15, 20, 1);
  P(WOOD_D, 6, 6, 3, 10); P(WOOD_D, 15, 6, 3, 10); P(WOODC, 6, 6, 1, 10); P(WOODC, 15, 6, 1, 10);
  P(WOOD_D, 5, 5, 14, 2);
  const up = f === 1;
  for (let i = 0; i < 16; i++) P(i < 2 ? '#3a2a20' : WOODC, up ? 11 + Math.round(i * 0.5) : 3 + i, up ? 5 - i : 9 - Math.round(i * 0.35), 2, 1);
  P('#6a6470', up ? 18 : 2, up ? -10 : 10, 3, 3);
  P('#8a8494', 13, 8, 4, 4); P('#6a6470', 13, 11, 4, 1);
  [4, 19].forEach(x => { P('#3a2a20', x - 2, 17, 5, 5); P(WOODC, x - 1, 18, 3, 3); });
}
function ram(P) {
  P('#5a3c28', 2, 4, 22, 3); P('#8a5230', 1, 2, 24, 3); P('#a87048', 3, 2, 18, 1);
  for (let x = 3; x < 24; x += 4) P('#4a3020', x, 2, 1, 3);
  P(WOOD_D, 4, 6, 18, 2); P('#6a6470', 23, 8, 4, 4); P('#8a8494', 23, 8, 3, 1); P('#4a3020', 6, 8, 16, 3);
  [6, 18].forEach(x => { P('#3a2a20', x - 2, 11, 5, 5); P(WOODC, x - 1, 12, 3, 3); });
}
function rockets(P, f) {
  P(WOOD_D, 1, 9, 12, 4); P(WOODC, 1, 9, 12, 1); P(WOOD_D, 2, 13, 2, 3); P(WOOD_D, 10, 13, 2, 3);
  for (let k = 0; k < 4; k++) { P('#c8b46a', 2 + k * 3, 1, 2, 9); P('#a8944a', 3 + k * 3, 1, 1, 9); P('#b8242c', 2 + k * 3, 0, 2, 2); }
  if (f) { P('#f4a030', 4, -2, 2, 2); P('#fff0a0', 4, -2, 1, 1); }
}
function platter(P) {
  P('#a8781e', 1, 3, 12, 2); P('#e8b84a', 0, 2, 14, 2); P('#fff0b0', 2, 2, 6, 1); P('#7a5a18', 2, 5, 10, 1);
  P('#f4f1e8', 4, 0, 2, 2); P('#b8242c', 7, 0, 3, 2); P('#2fa66a', 10, 1, 2, 1);
}
function brokenGate(P) {
  P('#2a1a12', 2, 4, 12, 24); P('#c9a676', 2, 22, 12, 6);
  P('#6a4428', 1, 18, 6, 3); P('#6a4428', 9, 20, 7, 2); P('#4a3020', 3, 21, 4, 1);
  P('#c4a06c', 0, 12, 4, 4); P('#9a7a50', 11, 14, 5, 3); P('#dcbc88', 1, 12, 2, 1);
}
function rubble(P) {
  P('#9a7a50', 1, 6, 6, 4); P('#c4a06c', 2, 5, 4, 2); P('#9a7a50', 8, 7, 7, 3); P('#dcbc88', 9, 6, 3, 1); P('#7a5a38', 5, 9, 6, 2);
}
function arrow(P) { P('#e8e0d0', 0, 1, 2, 1); P(WOODC, 2, 1, 7, 1); P('#b5c7d8', 9, 0, 2, 3); P('#e8402e', 0, 0, 1, 1); P('#e8402e', 0, 2, 1, 1); }
function banner(P, f) {
  P(WOOD_D, 3, 2, 2, 22); P(GOLDC, 2, 0, 4, 2);
  P('#1f2a5a', 5, 3 + (f ? 1 : 0), 9, 7); P('#3f5fb0', 5, 3 + (f ? 1 : 0), 9, 1); P(GOLDC, 8, 5 + (f ? 1 : 0), 3, 3);
}
function scrollItem(P) { P('#f4ead0', 2, 2, 8, 7); P('#c9b48a', 1, 1, 2, 9); P('#c9b48a', 9, 1, 2, 9); P('#3a2a22', 4, 4, 4, 1); P('#3a2a22', 4, 6, 3, 1); }
function lever(P, f) {
  P('#6a6470', 2, 9, 9, 4); P('#8a8494', 2, 9, 9, 1);
  if (f) { P(WOODC, 7, 1, 2, 9); P('#b8242c', 6, 0, 4, 2); } else { P(WOODC, 3, 2, 2, 8); P('#b8242c', 2, 1, 4, 2); }
}

// The final boss: the Black Death, a rat king of the saddlebags, wrapped in plague fog.
function plagueBoss(c) {
  const R = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const d = Math.hypot(x - 32, y - 36) / 30;
    if (d < 1 && rnd(x, y, 1) < 0.55 * (1 - d)) R(`rgba(120,170,60,${(0.25 * (1 - d)).toFixed(2)})`, x, y);
  }
  const E = (col, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) R(col, cx + x, cy + y); };
  E('#4a4452', 32, 42, 20, 14); E('#6a6470', 30, 39, 17, 11); E('#8a8494', 26, 35, 8, 5);
  // a saddlebag slung over its back
  R('#7a5234', 18, 30, 12, 12); R('#a87048', 18, 30, 12, 2); R('#4e3424', 18, 41, 12, 1); R('#e8b84a', 23, 34, 2, 3);
  E('#6a6470', 47, 30, 9, 8); E('#8a8494', 45, 27, 5, 4);
  R('#ff3030', 48, 27, 3, 3); R('#ffd0d0', 48, 27, 1, 1); R('#ff3030', 53, 27, 2, 2);
  R('#f0a0b0', 55, 32, 4, 3); R('#f4f1e8', 50, 35, 2, 3); R('#f4f1e8', 53, 35, 2, 3);
  E('#8a8494', 42, 21, 4, 4); E('#f0a0b0', 42, 21, 2, 2); E('#8a8494', 52, 21, 3, 3);
  // crown of the rat king
  R('#e8b84a', 41, 14, 12, 4); R('#e8b84a', 41, 11, 2, 3); R('#e8b84a', 46, 10, 2, 4); R('#e8b84a', 51, 11, 2, 3); R('#b8242c', 46, 15, 2, 2);
  // tail and feet
  for (let i = 0; i < 18; i++) R('#f0a0b0', 12 - i * 0.6, 48 - Math.sin(i / 3) * 5, 2, 2);
  [20, 28, 38, 44].forEach(x => { R('#4a4452', x, 53, 4, 5); R('#f0a0b0', x - 1, 57, 6, 2); });
  // fleas, glowing
  [[10, 20], [14, 12], [24, 18], [58, 44], [8, 36], [36, 8], [60, 14]].forEach(([x, y]) => { R('#c8f070', x, y, 2, 2); R('#3a5a1a', x + 1, y + 1); });
}

export function makeCh3Sprites(scene) {
  const coats = { bay: '#8a5a36', grey: '#a8a2a0', black: '#3a3038', dun: '#c4a06a' };
  Object.keys(coats).forEach(name => {
    [0, 1, 2].forEach(f => outlined(scene, `pony_${name}${f ? '_' + f : ''}`, 36, 26, P => pony((c, x, y, w, h) => P(c, x + 1, y + 2, w, h), f, coats[name])));
  });
  [0, 1].forEach(f => {
    const s = f ? '_w' : '';
    outlined(scene, 'sheep' + s, 15, 12, P => sheep((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
    outlined(scene, 'goat' + s, 15, 13, P => goat((c, x, y, w, h) => P(c, x + 1, y + 2, w, h), f));
    outlined(scene, 'ox' + s, 24, 18, P => ox((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
    outlined(scene, 'game' + s, 16, 15, P => antelope((c, x, y, w, h) => P(c, x + 1, y + 2, w, h), f));
    outlined(scene, 'plaguerat' + s, 15, 10, P => rat((c, x, y, w, h) => P(c, x + 2, y + 1, w, h), f));
    outlined(scene, 'camel' + s, 24, 19, P => camel((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
    outlined(scene, 'rockets' + s, 16, 18, P => rockets((c, x, y, w, h) => P(c, x + 1, y + 3, w, h), f));
    outlined(scene, 'catapult' + s, 25, 34, P => catapult((c, x, y, w, h) => P(c, x, y + 11, w, h), f));
    outlined(scene, 'lever' + s, 14, 15, P => lever((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
    outlined(scene, 'tug' + s, 16, 26, P => banner((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
  });
  outlined(scene, 'ram', 29, 18, P => ram((c, x, y, w, h) => P(c, x + 1, y + 1, w, h)));
  outlined(scene, 'platter', 16, 8, P => platter((c, x, y, w, h) => P(c, x + 1, y + 1, w, h)));
  outlined(scene, 'gate_broken', 16, 30, P => brokenGate((c, x, y, w, h) => P(c, x, y, w, h)));
  outlined(scene, 'rubble', 16, 12, P => rubble((c, x, y, w, h) => P(c, x, y + 1, w, h)));
  outlined(scene, 'scroll3', 12, 11, P => scrollItem((c, x, y, w, h) => P(c, x, y, w, h)));
  plain(scene, 'arrow3', 11, 3, P => arrow(P));
  plain(scene, 'stone3', 4, 4, P => { P('#4a4452', 0, 1, 4, 3); P('#8a8494', 1, 0, 2, 2); });
  if (!scene.textures.exists('boss_plague')) {
    const tex = scene.textures.createCanvas('boss_plague', 64, 64);
    plagueBoss(tex.getContext());
    tex.refresh();
  }
}

// People of this chapter, drawn by core/people.js from these descriptions.
export const CH3_PEOPLE = {
  temujin: { skin: 'tan', tunic: '#3f6fa8', legs: '#3a3a52', hat: 'fur', sash: '#e8b84a', item: 'bow', boots: '#2a1c18' },
  chinggis: { skin: 'tan', robe: '#2a4f7a', vest: '#e8b84a', hat: 'fur', beard: '#3a2a22', beard2: 1, sash: '#b8242c', trim: '#e8b84a', item: 'sword' },
  hoelun: { skin: 'tan', robe: '#7a2f3a', hat: 'scarf', hatCol: '#e7dfcc', trim: '#e8b84a' },
  chief: { skin: 'brown', tunic: '#7a4a2a', legs: '#3a3a52', hat: 'fur', moustache: '#1e1a24', sash: '#e8b84a', item: 'bow', boots: '#2a1c18' },
  chief2: { skin: 'tan', tunic: '#2f6b4a', legs: '#4a3a30', hat: 'fur', beard: '#2a1c18', sash: '#b8242c', boots: '#2a1c18' },
  chief3: { skin: 'brown', tunic: '#6a3f8a', legs: '#3a3a52', hat: 'fur', moustache: '#2a1c18', sash: '#f4d03f', item: 'sword', boots: '#2a1c18' },
  herder: { skin: 'brown', robe: '#a8503a', hat: 'scarf', hatCol: '#e8b84a', trim: '#3f86b5' },
  herdboy: { skin: 'tan', tunic: '#c9a24a', legs: '#5a4630', hat: 'cap', hatCol: '#7a4a2a' },
  jebe: { skin: 'brown', tunic: '#5a5a66', armor: true, legs: '#3a3a52', hat: 'helmet', moustache: '#1e1a24', item: 'bow' },
  scout: { skin: 'tan', tunic: '#8a6a3a', legs: '#4a3a30', hat: 'fur', item: 'bow', boots: '#2a1c18' },
  messenger: { skin: 'tan', tunic: '#e7dfcc', legs: '#3a3a52', hat: 'band', hatCol: '#b8242c', sash: '#b8242c', boots: '#2a1c18' },
  artisan: { skin: 'fair', tunic: '#5a7a8a', legs: '#3a3a52', hat: 'cap', hatCol: '#2a2a3a', item: 'hammer' },
  artisan2: { skin: 'fair', tunic: '#8a6a4a', legs: '#4a4458', hat: 'topknot', item: 'hammer' },
  artisan3: { skin: 'fair', tunic: '#3f5f4a', legs: '#3a3a52', hat: 'cap', hatCol: '#5a3a28', item: 'scroll' },
  shah: { skin: 'tan', robe: '#2f7a5a', vest: '#e8b84a', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', trim: '#e8b84a', sash: '#b8242c' },
  khw_scholar: { skin: 'tan', robe: '#f1ece0', hat: 'turban', hatCol: '#f1ece0', beard: '#d8d8d8', beard2: 1, item: 'book', sash: '#3f86b5' },
  khw_weaver: { skin: 'tan', robe: '#3f86b5', hat: 'scarf', hatCol: '#e8b84a', trim: '#f4d03f', item: 'tray' },
  ogedei: { skin: 'tan', robe: '#7a2f3a', vest: '#e8b84a', hat: 'fur', moustache: '#2a1c18', trim: '#e8b84a', sash: '#2a4f7a', item: 'scroll' },
  confucian: { skin: 'fair', robe: '#2a2a3a', hat: 'cap', hatCol: '#1e1a24', beard: '#d8d8d8', beard2: 1, item: 'book', collar: '#f1ece0' },
  daoist: { skin: 'fair', robe: '#3f6f8a', hat: 'topknot', beard: '#f1ece0', beard2: 1, item: 'staff', sash: '#e8b84a' },
  engineer: { skin: 'tan', robe: '#7a6a52', hat: 'turban', hatCol: '#3f86b5', beard: '#2a1c18', item: 'scroll', sash: '#e8b84a' },
  shaman: { skin: 'brown', robe: '#4a3a52', hat: 'fur', moustache: '#d8d8d8', item: 'staff', trim: '#c79a2e' },
  policeman: { skin: 'brown', tunic: '#2a2a3a', legs: '#3a3a52', hat: 'helmet', moustache: '#1e1a24', item: 'sword', sash: '#b8242c' },
  thief: { skin: 'tan', tunic: '#4a3a30', legs: '#2a2a3a', hat: 'hood', hatCol: '#3a2a22', sash: '#6a4a34' },
  scribe: { skin: 'tan', robe: '#c9a24a', hat: 'cap', hatCol: '#7a2f3a', item: 'brush', moustache: '#2a1c18' },
  batu: { skin: 'tan', tunic: '#b8862c', armor: true, legs: '#3a3a52', hat: 'helmet', moustache: '#2a1c18', item: 'sword', boots: '#2a1c18' },
  rus_prince: { skin: 'fair', robe: '#3f5fb0', vest: '#e8b84a', hat: 'fur', beard: '#a8703a', beard2: 1, trim: '#f1ece0', item: 'sword' },
  nevsky: { skin: 'fair', robe: '#b8242c', vest: '#e8b84a', hat: 'fur', beard: '#c9a24a', beard2: 1, trim: '#e8b84a', item: 'sword' },
  rus_priest: { skin: 'fair', robe: '#1e1a24', hat: 'cap', hatCol: '#1e1a24', beard: '#8a8a8a', beard2: 1, item: 'book', collar: '#e8b84a' },
  rus_woman: { skin: 'pale', robe: '#3f86b5', hat: 'scarf', hatCol: '#b8242c', trim: '#f4d03f' },
  friar: { skin: 'pale', robe: '#6a4a30', hat: 'bald', beard: '#a8703a', item: 'book', sash: '#e7dfcc' },
  bela: { skin: 'fair', robe: '#2f7a5a', vest: '#e8b84a', hat: 'cap', hatCol: '#e8b84a', beard: '#7a4a2a', trim: '#e8b84a', item: 'sword' },
  kubilai: { skin: 'tan', robe: '#e8b84a', vest: '#b8242c', hat: 'fur', beard: '#2a1c18', moustache: '#2a1c18', trim: '#b8242c', sash: '#2a4f7a' },
  polo: { skin: 'pale', tunic: '#7a2f3a', legs: '#2a2a3a', hat: 'brim', hatCol: '#2a2a3a', beard: '#7a4a2a', collar: '#f1ece0', item: 'book' },
  battuta: { skin: 'brown', robe: '#f1ece0', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', item: 'staff', sash: '#2f7a5a' },
  merchant3: { skin: 'tan', robe: '#2f7a5a', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: 'tray', sash: '#b8242c' },
  innkeeper: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'fur', moustache: '#2a1c18', item: 'tray' },
  baibars: { skin: 'brown', tunic: '#c8262c', armor: true, legs: '#2a2a3a', hat: 'helmet', moustache: '#2a1c18', item: 'sword' },
  hulegu: { skin: 'tan', tunic: '#3a3a52', armor: true, legs: '#2a2a3a', hat: 'helmet', beard: '#2a1c18', item: 'sword' },
  raider: { skin: 'tan', tunic: '#5a3a2a', legs: '#2a2a3a', hat: 'hood', hatCol: '#2a1c18', moustache: '#1e1a24', item: 'sword', boots: '#2a1c18' },
  defender: { skin: 'tan', tunic: '#2f6b6b', armor: true, legs: '#3a3a52', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', item: 'sword' },
  rusguard: { skin: 'fair', tunic: '#8a2f2a', armor: true, legs: '#3a3a4a', hat: 'helmet', hatCol: '#9aa4ad', beard: '#c8a060', item: 'sword', boots: '#3a2418' }
};
