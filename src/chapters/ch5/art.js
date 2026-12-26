// Chapter 5's pictures: its people, its buildings (big props that stand on
// X tiles, so you walk behind them), small props, and the boss.
//
// Everything is painted into canvas textures once, when the chapter loads.
// Buildings are lit from the upper left like the map: lit roof edges, shaded
// far ends, recessed windows with their own shadows, cracks and worn plaster.

import { makePerson } from '../../core/people.js';

// ---------- the cast ----------
const W_ = '#f1ece0';
export const CAST = {
  // Yemen
  b5_sufi: { skin: 'brown', robe: '#7a6248', hat: 'cap', hatCol: '#e7dfcc', beard: '#c8c8c8', sash: '#4a3a2a' },
  b5_sufi2: { skin: 'tan', robe: '#8a7458', hat: 'cap', hatCol: '#3f6a4a', beard: '#d8d8d8', beard2: 1, item: 'tray' },
  b5_dervish: { skin: 'tan', robe: '#f1ece0', hat: 'cap', hatCol: '#a8843a', moustache: '#2a1c18', trim: '#c79a2e' },
  b5_healer: { skin: 'brown', robe: '#2f6a6a', hat: 'turban', hatCol: W_, beard: '#3a2a22', item: 'staff', sash: '#e8b84a' },
  b5_moroccan: { skin: 'tan', robe: '#e7dfcc', hat: 'hood', hatCol: '#c9bfa8', beard: '#5a4630', item: 'staff' },
  b5_banner: { skin: 'tan', robe: '#2a2a3a', hat: 'turban', hatCol: '#2a2a3a', beard: '#8a8a8a', beard2: 1, item: 'book', sash: '#8a2a2a' },
  b5_porter: { skin: 'dark', tunic: '#c9b48a', legs: '#7a6a52', hat: 'band', hatCol: '#f4f1e8' },
  // Baghdad
  b5_guard: { skin: 'tan', tunic: '#2a2630', armor: true, legs: '#3a2a30', hat: 'helmet', moustache: '#1e1a24', sash: '#8a1a22', item: 'sword', boots: '#1e1a24' },
  b5_caliph: { skin: 'fair', robe: '#1c1820', vest: '#e8c860', hat: 'turban', hatCol: '#1c1820', beard: '#3a2a22', trim: '#e8c860' },
  b5_buyid: { skin: 'tan', robe: '#7a2a2a', vest: '#e8b84a', hat: 'turban', hatCol: '#f1ece0', moustache: '#2a1c18', item: 'sword', trim: '#e8b84a' },
  b5_khaldun: { skin: 'tan', robe: '#3f5a7a', hat: 'turban', hatCol: W_, beard: '#8a8a8a', beard2: 1, item: 'book' },
  b5_peasant: { skin: 'brown', tunic: '#8a7a5a', legs: '#5a4630', hat: 'band', hatCol: '#e7dfcc', moustache: '#2a1c18' },
  b5_peasant2: { skin: 'tan', robe: '#6a5a8a', hat: 'scarf', hatCol: '#c9b48a' },
  b5_patient: { skin: 'tan', robe: '#f1ece0', hat: 'cap', hatCol: '#e7dfcc' },
  b5_vagabond: { skin: 'tan', tunic: '#6a6a72', legs: '#4a4458', hat: 'band', hatCol: '#8a7a9a', moustache: '#4a3a30' },
  b5_boy: { skin: 'tan', tunic: '#7a6a9a', legs: '#5a4630', hat: 'band', hatCol: '#c9b48a' },
  b5_rioter: { skin: 'tan', tunic: '#a8503a', legs: '#4a4458', hat: 'cap', hatCol: '#e7dfcc', moustache: '#2a1c18' },
  b5_lady: { skin: 'fair', robe: '#6a2a5a', hat: 'scarf', hatCol: '#2a2a3a', trim: '#e8b84a' },
  b5_slavegirl: { skin: 'tan', hatCol: '#e8b84a', hat: 'scarf', robe: '#c8762c', hair: '#2a1c18', collar: '#f4d03f', sash: '#2a6f9a' },
  b5_taxman: { skin: 'fair', robe: '#4a6a3a', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: 'scroll', vest: '#2a2a3a' },
  b5_merchant: { skin: 'tan', robe: '#8a5a36', hat: 'turban', hatCol: '#e7dfcc', beard: '#2a1c18', sash: '#b8242c', item: 'tray' },
  b5_oldmerchant: { skin: 'tan', robe: '#2f7a6a', hat: 'turban', hatCol: '#e8802e', beard: '#c8c8c8', sash: '#e7dfcc', item: 'tray' },
  b5_jewish: { skin: 'fair', robe: '#3a3a52', hat: 'cap', hatCol: '#2a2a3a', beard: '#5a4630', sash: '#c79a2e', item: 'scroll' },
  b5_crusader: { skin: 'pale', tunic: '#f1ece0', armor: true, legs: '#5a5a6a', hat: 'helmet', beard: '#a8703a', sash: '#b8242c', item: 'sword' },
  // Scholars
  b5_razi: { skin: 'tan', robe: '#5a3f8a', hat: 'turban', hatCol: W_, beard: '#a8a0a0', beard2: 1, item: 'scroll', sash: '#2fa66a' },
  b5_biruni: { skin: 'tan', robe: '#2f6a8a', hat: 'turban', hatCol: '#e8c860', beard: '#3a2a22', item: 'book' },
  b5_doctor: { skin: 'brown', robe: '#f1ece0', hat: 'turban', hatCol: '#2f7a5a', beard: '#2a1c18', sash: '#2f7a5a', item: 'book' },
  b5_doctorold: { skin: 'brown', robe: '#f1ece0', hat: 'turban', hatCol: '#e7dfcc', beard: '#d8d8d8', sash: '#2f7a5a', item: 'book' },
  b5_firdawsi: { skin: 'fair', robe: '#2f5a7a', hat: 'turban', hatCol: '#f1ece0', beard: '#d8d8d8', beard2: 1, item: 'book', trim: '#e8b84a' },
  b5_khayyam: { skin: 'fair', robe: '#6a3f2a', hat: 'turban', hatCol: '#e7dfcc', beard: '#3a2a22', item: 'scroll' },
  b5_ulama: { skin: 'tan', robe: '#2a2a3a', hat: 'turban', hatCol: W_, beard: '#d8d8d8', beard2: 1, item: 'book', vest: '#f1ece0' },
  b5_lawscholar: { skin: 'tan', robe: '#5a7090', hat: 'turban', hatCol: W_, beard: '#3a2a22', beard2: 1, item: 'book' },
  b5_ghazali: { skin: 'tan', robe: '#e7dfcc', hat: 'turban', hatCol: '#2f6a4a', beard: '#5a5a5a', beard2: 1, item: 'book', sash: '#2f6a4a' },
  b5_musician: { skin: 'brown', tunic: '#b8242c', legs: '#3a3a52', hat: 'cap', hatCol: '#e8b84a', moustache: '#2a1c18' },
  b5_rugseller: { skin: 'tan', robe: '#a8262e', hat: 'turban', hatCol: '#2a4f7a', moustache: '#2a1c18', sash: '#e8b84a' },
  // Delhi
  b5_aibak: { skin: 'tan', robe: '#3a5a2a', vest: '#e8b84a', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', item: 'sword', trim: '#e8b84a' },
  b5_kabir: { skin: 'brown', tunic: '#e7dfcc', legs: '#c9b48a', hat: 'cap', hatCol: '#f1ece0', beard: '#d8d8d8', beard2: 1 },
  b5_mira: { skin: 'brown', hatCol: '#d8486a', hat: 'scarf', robe: '#e8802e', hair: '#1e1a24', collar: '#f4d03f', trim: '#f4d03f', sash: '#b8242c' },
  b5_brahman: { skin: 'brown', robe: '#f4ead0', hat: 'bald', sash: '#e8802e', collar: '#e8802e', item: 'book' },
  b5_hinduclerk: { skin: 'brown', robe: '#f1ece0', hat: 'pagri', hatCol: '#e8b84a', moustache: '#1e1a24', item: 'scroll', sash: '#b8242c' },
  b5_pilgrim: { skin: 'dark', robe: '#4a7a6a', hat: 'scarf', hatCol: '#e8802e', trim: '#f4d03f' },
  b5_oldpilgrim: { skin: 'tan', robe: '#f1ece0', hat: 'turban', hatCol: '#e7dfcc', beard: '#c8c8c8' },
  b5_student: { skin: 'brown', robe: '#4a7a6a', hat: 'turban', hatCol: '#e8802e' },
  b5_pan: { skin: 'dark', tunic: '#2f7a4a', legs: '#f1ece0', hat: 'pagri', hatCol: '#b8242c', moustache: '#1e1a24', item: 'tray' },
  b5_refugee: { skin: 'fair', tunic: '#7a6a52', legs: '#4a4458', hat: 'fur', moustache: '#3a2a22', sash: '#5a4630' },
  b5_sultsoldier: { skin: 'tan', tunic: '#3a5a2a', armor: true, legs: '#2a2a3a', hat: 'helmet', moustache: '#1e1a24', item: 'bow' },
  b5_dsufi: { skin: 'brown', robe: '#5a4a3a', hat: 'cap', hatCol: '#2f7a4a', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  // Southeast Asia
  b5_gujarati: { skin: 'brown', robe: '#f1ece0', hat: 'pagri', hatCol: '#e8802e', beard: '#1e1a24', sash: '#2f7a4a', item: 'scroll' },
  b5_portmaster: { skin: 'brown', tunic: '#2a6f9a', legs: '#b8242c', hat: 'band', hatCol: '#e8c860', moustache: '#1e1a24', sash: '#e8c860' },
  b5_trader: { skin: 'brown', robe: '#b8242c', hat: 'scarf', hatCol: '#e8c860', trim: '#e8c860' },
  b5_demakruler: { skin: 'tan', robe: '#b8242c', hat: 'turban', hatCol: '#2f7a5a', beard: '#2a1c18', trim: '#f4d03f' },
  b5_malay: { skin: 'tan', robe: '#2f7a6a', hat: 'cap', hatCol: '#5a4a6a', moustache: '#2a1c18' },
  b5_clover: { skin: 'dark', robe: '#b0602a', hat: 'band', hatCol: '#b8242c', moustache: '#1e1a24' },
  b5_bookman: { skin: 'tan', robe: '#8a3a52', hat: 'turban', hatCol: '#c8a050', moustache: '#2a1c18', item: 'book' },
  b5_balinese: { skin: 'brown', beard: '#e4e0dc', tunic: '#f1ece0', legs: '#2a4f7a', hat: 'band', hatCol: '#f1ece0', sash: '#e8c860' },
  b5_dalang: { skin: 'brown', robe: '#3a2a52', hat: 'band', hatCol: '#e8c860', moustache: '#1e1a24' },
  b5_ssufi: { skin: 'tan', robe: '#e7dfcc', hat: 'turban', hatCol: '#2f7a4a', beard: '#c8c8c8', item: 'staff' },
  b5_sailor: { skin: 'dark', tunic: '#e7dfcc', legs: '#2a4f7a', hat: 'band', hatCol: '#b8242c' },
  b5_monk: { skin: 'tan', robe: '#e8802e', hat: 'bald', collar: '#c8762c' },
  b5_hulegu_s: { skin: 'tan', tunic: '#5a3a2a', armor: true, legs: '#2a2a3a', hat: 'fur', moustache: '#1e1a24', item: 'bow', sash: '#e8b84a', boots: '#2a1c18' }
};

// ---------- canvas helpers ----------

function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  // darker leans purple, lighter leans warm
  const k = f < 1 ? [0.94, 0.9, 1.12] : [1.04, 1.0, 0.9];
  const ch = (s, i) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f * k[i])));
  return `rgb(${ch(16, 0)},${ch(8, 1)},${ch(0, 2)})`;
}

// A dark rim around anything painted, tinted by what it wraps.
function outline(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data, hit = [];
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3] > 40);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) hit.push(x, y);
  for (let i = 0; i < hit.length; i += 2) {
    const x = hit[i], y = hit[i + 1];
    let r = 27, g = 20, b = 34;
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (a(x + dx, y + dy)) { const j = ((y + dy) * w + x + dx) * 4; r = d[j]; g = d[j + 1]; b = d[j + 2]; break; }
    c.fillStyle = `rgb(${Math.round(r * 0.28 + 8)},${Math.round(g * 0.22 + 4)},${Math.round(b * 0.32 + 16)})`;
    c.fillRect(x, y, 1, 1);
  }
}

function canvasTex(tm, key, w, h, paint, o = {}) {
  if (tm.exists(key)) return;   // already drawn in buildings.js or goods.js
  const tex = tm.createCanvas(key, w, h), c = tex.getContext();
  const R = (col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), rw, rh); };
  paint(R, c);
  if (!o.plain) outline(c, w, h);
  tex.refresh();
}

// A sphere-lit dome: light from the upper left.
function dome(R, cx, baseY, rx, ry, base, o = {}) {
  for (let y = -ry; y <= 0; y++) for (let x = -rx; x <= rx; x++) {
    const nx = x / rx, ny = y / ry;
    if (nx * nx + ny * ny > 1) continue;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let l = (-nx * 0.55 - ny * 0.45 + nz * 0.7);
    if (o.ribs && Math.abs(Math.sin(Math.atan2(nx, nz) * o.ribs)) < 0.12) l -= 0.25;
    const f = l > 0.95 ? 1.35 : l > 0.75 ? 1.15 : l > 0.45 ? 1 : l > 0.2 ? 0.8 : 0.62;
    R(shadeHex(base, f), cx + x, baseY + y);
  }
  if (o.finial) { R('#8a6a2a', cx, baseY - ry - 5, 1, 5); R('#e8c860', cx - 1, baseY - ry - 3, 3, 1); R('#f4e090', cx, baseY - ry - 7, 1, 2); }
}

// A lit cylinder (minaret shaft, pillar).
function cylinder(R, x, y, w, h, base) {
  for (let i = 0; i < w; i++) {
    const t = i / (w - 1 || 1), f = t < 0.25 ? 1.18 : t < 0.55 ? 1 : t < 0.8 ? 0.82 : 0.64;
    R(shadeHex(base, f), x + i, y, 1, h);
  }
}

// Plaster over mud brick, worn, lit from above.
function plasterWall(R, x, y, w, h, wallc, seed, o = {}) {
  R(wallc.face, x, y, w, h);
  R(wallc.faceL, x, y, w, 2);
  for (let yy = y + 2; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    const v = rnd(xx, yy, seed);
    if (v < 0.05) R(wallc.faceD, xx, yy); else if (v > 0.965) R(wallc.faceL, xx, yy);
  }
  // patches where the plaster fell away and the bricks show
  const patches = o.patches ?? 2;
  for (let i = 0; i < patches; i++) {
    const px = x + 2 + Math.floor(rnd(seed, i, 3) * (w - 14)), py = y + 4 + Math.floor(rnd(seed, i, 4) * (h - 12)), pw = 7 + Math.floor(rnd(seed, i, 5) * 6), ph = 5 + Math.floor(rnd(seed, i, 6) * 3);
    R(wallc.brickBg, px, py, pw, ph);
    for (let by = 0; by < ph; by += 3) for (let bx = (by % 6 ? 2 : 0); bx < pw; bx += 5) { R(wallc.brick, px + bx, py + by, 4, 2); R(wallc.brickL, px + bx, py + by, 4, 1); }
    R(wallc.faceL, px, py + ph, pw, 1); R(wallc.faceD, px, py - 1, pw, 1);
  }
  // rain streaks
  for (let i = 0; i < 3; i++) { const sx = x + 3 + Math.floor(rnd(seed, i, 9) * (w - 6)); R('rgba(70,40,30,0.16)', sx, y + 2, 1, Math.floor(h * (0.3 + rnd(seed, i, 10) * 0.5))); }
  // the far (right) end of the wall turns away from the sun
  R('rgba(40,16,50,0.2)', x + w - 4, y, 4, h);
  R('rgba(40,16,50,0.1)', x + w - 8, y, 4, h);
  // dirt and shadow where the wall meets the ground
  R('rgba(60,30,20,0.35)', x, y + h - 3, w, 3); R('rgba(30,10,30,0.4)', x, y + h - 1, w, 1);
}

// A window set into a thick wall: dark recess, lit sill, and a carved wooden screen.
function windowAt(R, x, y, w, h, o = {}) {
  R('#24161c', x, y, w, h);
  R('#3a2620', x, y + h - 2, w, 2);
  R('rgba(0,0,0,0.4)', x, y, w, 2); R('rgba(0,0,0,0.3)', x, y, 2, h);
  if (o.glow) { R('#f0b050', x + 2, y + 2, w - 3, h - 4); R('#ffe090', x + 3, y + 3, w - 5, 2); }
  if (o.lattice !== false) {
    const wood = o.wood || '#6a4428';
    for (let yy = y + 1; yy < y + h - 1; yy += 2) for (let xx = x + 1 + ((yy - y) % 4 ? 1 : 0); xx < x + w - 1; xx += 2) R(wood, xx, yy);
    R(wood, x - 1, y - 1, w + 2, 1); R(shadeHex(wood, 1.3), x - 1, y - 1, w + 2, 1);
    R(wood, x - 1, y + h, w + 2, 2); R(shadeHex(wood, 1.25), x - 1, y + h, w + 2, 1);
    R('rgba(30,10,30,0.3)', x, y + h + 2, w + 1, 2);   // its shadow on the wall
  }
  R(o.sill || '#e8d4a8', x - 1, y + h + (o.lattice !== false ? 2 : 0), w + 2, 1);
}

function arched(R, x, y, w, h, col) {
  const r = Math.floor(w / 2);
  for (let yy = 0; yy < h; yy++) {
    let inset = 0;
    if (yy < r) inset = r - Math.round(Math.sqrt(r * r - (r - yy) * (r - yy)));
    R(col, x + inset, y + yy, w - inset * 2, 1);
  }
}

function doorAt(R, x, y, w, h, o = {}) {
  arched(R, x - 2, y - 2, w + 4, h + 2, o.frame || '#e8d4a8');
  arched(R, x, y, w, h, '#2a1810');
  arched(R, x + 1, y + 1, w - 2, h - 1, o.wood || '#7a4a2a');
  for (let i = x + 2; i < x + w - 1; i += 3) R('rgba(30,10,10,0.4)', i, y + 3, 1, h - 3);
  R('#e8c860', x + w - 4, y + Math.floor(h * 0.6), 1, 1);
  R('rgba(0,0,0,0.35)', x + 1, y + 1, 2, h - 1);
  R('#b8a684', x - 3, y + h, w + 6, 2); R('#d8c8a4', x - 3, y + h, w + 6, 1);
}

// Flat roof seen from above, with a parapet and the things people keep up there.
function roofTop(R, x, y, w, h, wallc, seed, o = {}) {
  R(wallc.roof, x, y, w, h);
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { const v = rnd(xx, yy, seed + 1); if (v < 0.06) R(wallc.roofD, xx, yy); else if (v > 0.97) R(wallc.roofL, xx, yy); }
  // parapet: lit back and left edges, shaded right edge, a lip at the front
  R(wallc.capL, x, y, w, 2); R(wallc.capL, x, y, 2, h); R(wallc.capD, x + w - 2, y, 2, h);
  R(wallc.capL, x, y + h - 2, w, 2); R(wallc.faceL, x, y + h - 1, w, 1);
  R('rgba(40,16,50,0.18)', x + 2, y + 2, w - 4, 2);                     // the parapet's shadow on the roof
  if (o.clutter === false) return;
  // jars, a rolled rug, washing on a line, a palm-leaf sunshade
  const n = Math.floor(rnd(seed, 1, 1) * 3);
  R('#a8643c', x + 4, y + 5, 4, 4); R('#c98a5a', x + 4, y + 5, 3, 1); R('rgba(40,16,50,0.3)', x + 8, y + 6, 2, 3);
  if (n !== 1) { R('#8a2a2a', x + w - 14, y + h - 7, 9, 3); R('#e8c860', x + w - 14, y + h - 6, 9, 1); R('rgba(40,16,50,0.3)', x + w - 14, y + h - 4, 9, 1); }
  if (n !== 2 && w > 40) {
    R('#5a4030', x + 10, y + 3, 1, 6); R('#5a4030', x + w - 12, y + 3, 1, 6); R('#8a7a6a', x + 10, y + 3, w - 22, 1);
    ['#f1ece0', '#2a6f9a', '#b8242c', '#e8c860', '#f1ece0'].forEach((col, i) => { const cx = x + 13 + i * Math.floor((w - 28) / 5); R(col, cx, y + 4, 4, 4); R('rgba(40,16,50,0.25)', cx + 1, y + 8, 4, 1); });
  }
  if (n === 1) { for (let i = 0; i < 10; i++) R(i % 2 ? '#a89050' : '#c4ac64', x + w - 20 + i, y + 4, 1, 8); R('#5a4030', x + w - 16, y + 12, 1, 3); R('rgba(40,16,50,0.3)', x + w - 19, y + 12, 10, 2); }
}

const WALLC = {
  mud: { face: '#cfa274', faceL: '#e2bd8e', faceD: '#a97c52', brick: '#9c6444', brickL: '#b47a56', brickBg: '#7a4c32', cap: '#e4c79a', capL: '#f3dcb4', capD: '#b8946a', roof: '#d6b384', roofL: '#e8cba0', roofD: '#b89466' },
  white: { face: '#e8e0cf', faceL: '#f8f2e4', faceD: '#c4b8a0', brick: '#a8846a', brickL: '#c09a7a', brickBg: '#8a6a52', cap: '#f4eee0', capL: '#ffffff', capD: '#cfc4ae', roof: '#ded4c0', roofL: '#eee6d6', roofD: '#c0b49c' },
  stone: { face: '#b8a88c', faceL: '#cfc0a2', faceD: '#94846a', brick: '#8a7a62', brickL: '#a08e74', brickBg: '#6a5c48', cap: '#cfc2a8', capL: '#e4d8c0', capD: '#a49478', roof: '#c4b69c', roofL: '#d6cab2', roofD: '#a4967c' },
  red: { face: '#bd6a4c', faceL: '#d0805e', faceD: '#97503a', brick: '#8a3e2a', brickL: '#a05038', brickBg: '#6a2e20', cap: '#d68a68', capL: '#e8a282', capD: '#a8604a', roof: '#c47a5c', roofL: '#d89070', roofD: '#a0604a' },
  wood: { face: '#8a6440', faceL: '#a47a50', faceD: '#6a4a2e', brick: '#5a3c24', brickL: '#6e4c30', brickBg: '#4a3020', cap: '#a88460', capL: '#c09a72', capD: '#7a5a3c', roof: '#9a7a52', roofL: '#b08e62', roofD: '#7a5e3e' }
};

// ---------- buildings ----------
// Each is { key, w, h } in tiles; the image is w*16 by h*16, its bottom edge
// on the ground. The world builder puts X under all but its top row.

function house(tm, key, wt, ht, wallc, seed, o = {}) {
  const W = wt * 16, H = ht * 16;
  canvasTex(tm, key, W, H, R => {
    const faceH = o.faceH || 34, roofH = H - faceH - 2;
    const x0 = 2, w = W - 4;
    roofTop(R, x0, 2, w, roofH, wallc, seed, o);
    plasterWall(R, x0, 2 + roofH, w, faceH, wallc, seed);
    // beam ends poking through under the roof
    for (let bx = x0 + 4; bx < x0 + w - 4; bx += 9) { R('#5a3c26', bx, roofH + 5, 3, 2); R('#7a5636', bx, roofH + 5, 3, 1); R('rgba(40,16,50,0.3)', bx, roofH + 7, 3, 2); }
    const doorX = o.doorX ?? Math.floor(W / 2) - 5;
    if (o.door !== false) doorAt(R, doorX, H - 17, 10, 15, { wood: o.doorWood });
    const wins = o.windows || [[x0 + 6, roofH + 12], [x0 + w - 16, roofH + 12]];
    wins.forEach(([wx, wy]) => windowAt(R, wx, wy, 8, 9, { glow: o.glow, wood: o.lattice }));
    if (o.awning) {   // striped cloth over the door, with its shadow
      const [a, b] = o.awning, ax = doorX - 6, ay = H - 24;
      for (let i = 0; i < 22; i++) R(Math.floor(i / 3) % 2 ? a : b, ax + i, ay, 1, 4);
      for (let i = 0; i < 22; i += 3) R(a, ax + i, ay + 4, 2, 1);
      R('rgba(40,16,50,0.28)', ax, ay + 5, 22, 4);
      R('#4a3226', ax, ay, 1, 10); R('#4a3226', ax + 21, ay, 1, 10);
    }
    if (o.sign) { R('#5a3c26', o.sign[0], o.sign[1], 14, 8); R('#7a5636', o.sign[0], o.sign[1], 14, 1); R(o.sign[2], o.sign[0] + 3, o.sign[1] + 2, 8, 4); R('rgba(40,16,50,0.3)', o.sign[0] + 1, o.sign[1] + 8, 14, 2); }
    if (o.plant) { R('#a8643c', x0 + 1, H - 9, 6, 7); R('#c98a5a', x0 + 1, H - 9, 6, 1); R('#3f7a38', x0, H - 15, 8, 6); R('#5a9a48', x0 + 1, H - 15, 4, 2); R('#f08fb0', x0 + 2, H - 14, 1, 1); }
    if (o.ruin) {   // a fallen corner: rubble and a sagging roof
      const cx = W - 22;
      for (let yy = 0; yy < roofH + 12; yy++) { const cut = Math.max(0, 22 - Math.floor(yy * 0.5)); R('rgba(0,0,0,1)', W - cut, yy, cut, 1); }
      for (let i = 0; i < 12; i++) { const rx = cx + Math.floor(rnd(seed, i, 1) * 20), ry = H - 4 - Math.floor(rnd(seed, i, 2) * 8); R(i % 2 ? wallc.brick : wallc.faceD, rx, ry, 3, 2); R(wallc.faceL, rx, ry, 2, 1); }
      for (let i = 0; i < 4; i++) R('#5a3c26', cx + 2 + i * 4, roofH + 2 + i * 3, 6, 1);
    }
  });
  if (o.ruin) {   // the "fallen" corner was painted black: make it see-through
    const c = tm.get(key).getSourceImage().getContext('2d'), img = c.getImageData(0, 0, W, H), d = img.data;
    for (let i = 0; i < d.length; i += 4) if (d[i] === 0 && d[i + 1] === 0 && d[i + 2] === 0) d[i + 3] = 0;
    c.putImageData(img, 0, 0); outline(c, W, H); tm.get(key).refresh();
  }
  return { key, w: wt, h: ht };
}

function palace(tm) {
  const key = 'b5_palace', W = 160, H = 128;
  const wc = WALLC.mud;
  canvasTex(tm, key, W, H, R => {
    // the long block, its roof, two corner towers
    roofTop(R, 8, 34, W - 16, 30, wc, 77, { clutter: false });
    plasterWall(R, 8, 64, W - 16, 62, wc, 78, { patches: 3 });
    // a tiled band along the top of the face
    for (let x = 10; x < W - 10; x += 4) { R('#2a6f9a', x, 68, 3, 3); R('#8fd0ee', x, 68, 1, 1); R('#e8c860', x + 3, 69, 1, 1); }
    // the great arched hall (iwan) in the middle, deep in shade
    const ix = W / 2 - 22;
    arched(R, ix - 4, 70, 52, 56, '#e8d4a8');
    arched(R, ix - 2, 72, 48, 54, '#2a6f9a');
    arched(R, ix, 74, 44, 52, '#4a2c30');
    arched(R, ix + 4, 80, 36, 46, '#3a2028');
    for (let i = 0; i < 6; i++) arched(R, ix + 8 + i * 0.5, 84 + i * 3, 28 - i, 3, i % 2 ? '#c79a2e' : '#2a6f9a');   // stalactite carving
    doorAt(R, ix + 14, 106, 16, 18, { wood: '#5a3020', frame: '#e8c860' });
    R('rgba(40,16,50,0.35)', ix, 74, 6, 52);
    // the dome behind
    R(wc.faceD, W / 2 - 20, 26, 40, 10); R(wc.face, W / 2 - 20, 26, 40, 2);
    dome(R, W / 2, 28, 22, 24, '#3f8a5a', { ribs: 6, finial: true });
    for (let x = W / 2 - 20; x < W / 2 + 20; x += 5) windowAt(R, x + 1, 29, 3, 4, { lattice: false });
    // towers at the corners
    [[4, 36], [W - 26, 36]].forEach(([tx, ty]) => {
      cylinder(R, tx, ty, 22, 90, wc.face);
      for (let y = ty + 10; y < ty + 86; y += 14) R('rgba(40,16,50,0.18)', tx, y, 22, 1);
      R(wc.capL, tx - 1, ty - 4, 24, 4); for (let x = tx - 1; x < tx + 23; x += 5) R(wc.capD, x, ty - 8, 3, 4);
      windowAt(R, tx + 8, ty + 18, 6, 8, {}); windowAt(R, tx + 8, ty + 48, 6, 8, {});
    });
    // black banners: the Abbasid colour
    [[44, 70], [W - 48, 70]].forEach(([bx, by]) => { R('#3a2a22', bx, by - 16, 1, 30); for (let y = 0; y < 22; y++) R('#1c1820', bx + 1, by - 15 + y, 9 - (y > 16 ? (y - 16) * 2 : 0), 1); R('#e8c860', bx + 1, by - 15, 9, 1); });
  });
  return { key, w: 10, h: 8 };
}

function mosque(tm, key, wallc, domeCol, o = {}) {
  const W = 112, H = 128;
  canvasTex(tm, key, W, H, R => {
    roofTop(R, 6, 50, 84, 24, wallc, 31, { clutter: false });
    plasterWall(R, 6, 74, 84, 52, wallc, 32, { patches: 1 });
    for (let x = 8; x < 88; x += 4) { R(domeCol, x, 77, 3, 2); R('#e8c860', x + 1, 79, 1, 1); }
    // three arches along the front
    [[14, 88], [38, 84], [64, 88]].forEach(([ax, ay], i) => {
      arched(R, ax - 1, ay - 1, i === 1 ? 22 : 18, 126 - ay, '#e8d4a8');
      arched(R, ax, ay, i === 1 ? 20 : 16, 125 - ay, '#3a2228');
      if (i === 1) doorAt(R, ax + 5, 108, 10, 16, { wood: '#5a3020' });
      else R('rgba(255,210,140,0.18)', ax + 3, ay + 14, 10, 20);
    });
    // drum and dome
    R(wallc.face, 22, 38, 52, 14); R(wallc.faceL, 22, 38, 52, 2); R('rgba(40,16,50,0.2)', 64, 38, 10, 14);
    for (let x = 26; x < 70; x += 8) windowAt(R, x, 42, 4, 6, { lattice: false });
    dome(R, 48, 40, 26, 30, domeCol, { ribs: 8, finial: true });
    // minaret on the right
    const mx = 92;
    cylinder(R, mx, 30, 14, 96, wallc.face);
    R(wallc.capL, mx - 3, 46, 20, 3); R(wallc.capD, mx - 3, 49, 20, 2); for (let x = mx - 3; x < mx + 17; x += 3) R('#5a3c26', x, 51, 1, 3);
    R(wallc.capL, mx - 2, 26, 18, 3);
    cylinder(R, mx + 2, 12, 10, 14, wallc.face);
    dome(R, mx + 7, 12, 6, 8, domeCol, { finial: true });
    windowAt(R, mx + 5, 64, 4, 7, { lattice: false }); windowAt(R, mx + 5, 92, 4, 7, { lattice: false });
    for (let y = 34; y < 126; y += 9) R(domeCol, mx + 1, y, 12, 1);
  });
  return { key, w: 7, h: 8 };
}

function hinduTemple(tm) {
  const key = 'b5_temple', W = 96, H = 144;
  const wc = WALLC.red;
  canvasTex(tm, key, W, H, R => {
    // plinth, porch with pillars, and the tall curved tower (shikhara)
    R(wc.faceD, 4, 118, 88, 24); R(wc.faceL, 4, 118, 88, 2); for (let x = 6; x < 90; x += 6) R(wc.brick, x, 124, 4, 2);
    R(wc.roof, 8, 92, 80, 26); R(wc.capL, 8, 92, 80, 2);
    for (let i = 0; i < 6; i++) { cylinder(R, 12 + i * 14, 98, 5, 20, '#d8b89a'); R('#e8d4b8', 11 + i * 14, 97, 7, 2); }
    R('#3a2228', 38, 102, 20, 16); arched(R, 40, 100, 16, 18, '#2a1820'); R('#f0b050', 45, 106, 6, 8); R('#ffe090', 46, 107, 4, 3);
    for (let lvl = 0; lvl < 10; lvl++) {
      const y = 90 - lvl * 8, half = Math.round(34 - lvl * 2.2 - (lvl > 6 ? (lvl - 6) * 3 : 0));
      for (let x = -half; x <= half; x++) {
        const t = (x + half) / (2 * half), f = t < 0.3 ? 1.16 : t < 0.6 ? 1 : t < 0.85 ? 0.82 : 0.66;
        R(shadeHex(wc.face, f), 48 + x, y, 1, 8);
      }
      R(shadeHex(wc.face, 1.3), 48 - half, y, half * 2, 1); R('rgba(40,16,50,0.25)', 48 - half, y + 7, half * 2, 1);
      if (lvl % 2) for (let x = -half + 3; x < half - 2; x += 6) R(shadeHex(wc.face, 0.7), 48 + x, y + 3, 3, 3);
    }
    // the ribbed cap stone and pot finial
    for (let x = -10; x <= 10; x++) { const yy = Math.round(Math.sqrt(100 - x * x) * 0.5); R(shadeHex('#d8b89a', x < 0 ? 1.15 : 0.8), 48 + x, 12 - yy, 1, yy + 2); }
    R('#e8c860', 46, 0, 4, 6); R('#f4e090', 46, 0, 2, 3);
    // a saffron pennant
    R('#3a2a22', 70, 2, 1, 20); for (let y = 0; y < 8; y++) R('#e8802e', 71, 3 + y, 8 - y, 1);
  });
  return { key, w: 6, h: 9 };
}

function sufiTomb(tm, key, wallc, domeCol) {
  const W = 64, H = 80;
  canvasTex(tm, key, W, H, R => {
    R(wallc.faceD, 2, 70, 60, 8); R(wallc.faceL, 2, 70, 60, 1);
    plasterWall(R, 8, 38, 48, 34, wallc, 91, { patches: 0 });
    arched(R, 22, 46, 20, 26, '#e8d4a8'); arched(R, 24, 48, 16, 24, '#2a1820');
    R('#2f7a4a', 26, 62, 12, 6); R('#e8c860', 26, 62, 12, 1);   // the green cloth over the grave
    for (let i = 0; i < 5; i++) R(['#f4d03f', '#e8455a', '#ffffff', '#e8802e', '#f08fb0'][i], 26 + i * 3, 61, 2, 1);   // flowers left by visitors
    R(wallc.capL, 6, 34, 52, 4); for (let x = 6; x < 58; x += 4) R(wallc.capD, x, 30, 2, 4);
    dome(R, 32, 36, 18, 22, domeCol, { finial: true });
    R('#f0b050', 12, 58, 3, 4); R('#ffe090', 13, 59, 1, 2); R('#f0b050', 49, 58, 3, 4); R('#ffe090', 50, 59, 1, 2);   // little oil lamps
  });
  return { key, w: 4, h: 5 };
}

function fortGate(tm, key, wallc) {
  const W = 96, H = 112;
  canvasTex(tm, key, W, H, R => {
    [[2, 24], [W - 30, 24]].forEach(([tx, ty]) => {
      cylinder(R, tx, ty, 28, H - ty, wallc.face);
      for (let x = tx; x < tx + 28; x += 5) { R(wallc.capD, x, ty - 6, 3, 6); R(wallc.capL, x, ty - 6, 3, 1); }
      R(wallc.capL, tx, ty, 28, 2);
      for (let y = ty + 12; y < H - 6; y += 10) R('rgba(40,16,50,0.15)', tx, y, 28, 1);
      R('#2a1820', tx + 12, ty + 22, 3, 8); R('#2a1820', tx + 12, ty + 52, 3, 8);
    });
    plasterWall(R, 30, 40, 36, H - 40, wallc, 55, { patches: 1 });
    for (let x = 30; x < 66; x += 5) { R(wallc.capD, x, 34, 3, 6); R(wallc.capL, x, 34, 3, 1); }
    arched(R, 36, 58, 24, H - 58, '#e8d4a8'); arched(R, 38, 60, 20, H - 60, '#20141a');
    R('rgba(255,210,140,0.12)', 40, H - 20, 16, 18);
    R('#e8c860', 46, 48, 4, 4); R('#2f7a4a', 47, 49, 2, 2);
  });
  return { key, w: 6, h: 7 };
}

function lodge(tm) {   // a Yemeni tower house, where the Sufis keep their night prayers
  const key = 'b5_lodge', W = 64, H = 112, wc = WALLC.stone;
  canvasTex(tm, key, W, H, R => {
    roofTop(R, 4, 8, 56, 16, wc, 61, { clutter: false });
    plasterWall(R, 4, 24, 56, 86, wc, 62, { patches: 1 });
    // white bands and window frames, the Yemeni way
    [40, 64, 88].forEach(y => { R('#f4eee0', 4, y, 56, 2); R('rgba(40,16,50,0.2)', 4, y + 2, 56, 1); });
    [[12, 28], [40, 28], [12, 52], [40, 52], [12, 74], [40, 74]].forEach(([x, y]) => {
      R('#f4eee0', x - 2, y - 3, 12, 14); arched(R, x - 1, y - 4, 10, 6, '#f4eee0');
      windowAt(R, x, y, 8, 9, { glow: true, lattice: false, sill: '#ffffff' });
      R('#bfe8f6', x + 1, y - 3, 6, 2);
    });
    doorAt(R, 27, 94, 10, 15, { wood: '#5a3020', frame: '#f4eee0' });
    for (let x = 4; x < 60; x += 6) { R('#f4eee0', x, 4, 3, 5); }
  });
  return { key, w: 4, h: 7 };
}

function stiltHouse(tm, key, roofCol) {
  const W = 64, H = 80;
  canvasTex(tm, key, W, H, R => {
    for (let x = 8; x < 58; x += 12) { R('#5a3c26', x, 52, 3, 26); R('#7a5636', x, 52, 1, 26); }
    R('rgba(40,16,50,0.3)', 6, 56, 52, 6);
    R('#8a6440', 4, 44, 56, 10); for (let x = 4; x < 60; x += 4) R('#6a4a2e', x, 44, 1, 10); R('#a47a50', 4, 44, 56, 1);
    windowAt(R, 12, 46, 6, 5, { lattice: false }); windowAt(R, 46, 46, 6, 5, { lattice: false }); R('#3a2618', 28, 45, 8, 9);
    // a high thatched roof with curved ends
    for (let y = 0; y < 38; y++) {
      const half = Math.round(10 + y * 0.62);
      const sag = Math.round(Math.sin((y / 38) * Math.PI) * 0);
      for (let x = -half; x <= half; x++) {
        const t = (x + half) / (2 * half), f = t < 0.35 ? 1.15 : t < 0.7 ? 1 : 0.75;
        R(shadeHex(roofCol, f * (y % 4 === 3 ? 0.86 : 1)), 32 + x, 6 + y + sag, 1, 1);
      }
    }
    R(shadeHex(roofCol, 1.3), 18, 2, 28, 3); R(roofCol, 12, 0, 6, 4); R(roofCol, 46, 0, 6, 4);
    R('rgba(40,16,50,0.3)', 8, 44, 48, 2);
    R('#7a5636', 30, 54, 4, 2); for (let i = 0; i < 5; i++) R('#7a5636', 31, 56 + i * 4, 2, 1);   // ladder
  });
  return { key, w: 4, h: 5 };
}

function demakMosque(tm) {   // stacked roofs, as in the photo of the Great Mosque at Demak
  const key = 'b5_demak', W = 96, H = 112;
  canvasTex(tm, key, W, H, R => {
    R('#b8a684', 2, 96, 92, 14); R('#d8c8a4', 2, 96, 92, 2);
    plasterWall(R, 12, 74, 72, 24, WALLC.white, 21, { patches: 0 });
    for (let i = 0; i < 4; i++) cylinder(R, 16 + i * 20, 74, 4, 24, '#6a4428');
    doorAt(R, 43, 82, 10, 14, { wood: '#5a3020', frame: '#e8d4a8' });
    [[44, 60, 0], [32, 42, 26], [22, 26, 46], [12, 14, 62]].forEach(([half, h, y]) => {
      const top = y + 4, bot = y + 18;
      for (let yy = top; yy < bot; yy++) {
        const hw = Math.round(half - (bot - yy) * 0.9);
        for (let x = -hw; x <= hw; x++) { const t = (x + hw) / (2 * hw || 1), f = t < 0.35 ? 1.12 : t < 0.7 ? 0.95 : 0.7; R(shadeHex('#4a3a3a', f * (yy % 3 ? 1 : 0.85)), 48 + x, yy + 10, 1, 1); }
      }
      R('#7a5a3a', 48 - half, 28 + y, half * 2, 2); R('rgba(40,16,50,0.3)', 48 - half + 2, 30 + y, half * 2 - 4, 2);
    });
    R('#e8c860', 46, 4, 4, 8); R('#f4e090', 46, 4, 2, 4);
  });
  return { key, w: 6, h: 7 };
}

function candiGate(tm) {   // Bali's split gate: a tower cut in two
  const key = 'b5_candi', W = 64, H = 96, base = '#a85a44';
  canvasTex(tm, key, W, H, R => {
    [[2, 26], [38, 26]].forEach(([x], side) => {
      for (let lvl = 0; lvl < 9; lvl++) {
        const y = 84 - lvl * 9, wdt = 24 - Math.max(0, lvl - 4) * 3;
        const xx = side ? x : x + (24 - wdt);
        for (let i = 0; i < wdt; i++) { const t = i / wdt, f = side ? (t < 0.6 ? 1 : 0.7) : (t < 0.25 ? 1.2 : t < 0.8 ? 1 : 0.85); R(shadeHex(base, f), xx + i, y, 1, 9); }
        R(shadeHex(base, 1.3), xx, y, wdt, 1); R('rgba(40,16,50,0.25)', xx, y + 8, wdt, 1);
        if (lvl % 2 === 0) R('#d8c8a4', xx + 3, y + 3, wdt - 6, 2);
      }
    });
    R('#8a8a6a', 22, 90, 20, 4); R('#b8b896', 22, 90, 20, 1);
    R('#e8455a', 8, 82, 2, 2); R('#f4d03f', 52, 82, 2, 2);
  });
  return { key, w: 4, h: 6 };
}

function waterWheel(tm) {   // a wooden wheel lifting water into the canal
  for (let f = 0; f < 2; f++) {
    const key = 'b5_wheel' + (f ? '_w' : ''), W = 48, H = 56;
    canvasTex(tm, key, W, H, R => {
      R('#6a4428', 4, 20, 4, 36); R('#6a4428', 40, 20, 4, 36);
      for (let a = 0; a < 16; a++) {
        const ang = a / 16 * Math.PI * 2 + f * Math.PI / 16;
        for (let r = 2; r < 20; r++) R(a % 4 === 0 ? '#7a5636' : 'rgba(0,0,0,0)', 24 + Math.cos(ang) * r, 30 + Math.sin(ang) * r);
        const bx = 24 + Math.cos(ang) * 20, by = 30 + Math.sin(ang) * 20;
        R('#8a6440', bx - 1, by - 1, 3, 3); R('#a8643c', bx, by, 2, 2);
        if (Math.sin(ang) < -0.3 && Math.cos(ang) > 0) R('#8fd0ee', bx + 1, by + 2, 1, 2);
      }
      for (let a = 0; a < 64; a++) { const ang = a / 64 * Math.PI * 2; R(Math.sin(ang) < 0 ? '#9a7450' : '#6a4a2e', 24 + Math.cos(ang) * 19, 30 + Math.sin(ang) * 19); }
      R('#4a3226', 22, 28, 4, 4); R('#4a3226', 2, 18, 44, 3); R('#7a5636', 2, 18, 44, 1);
    });
  }
}

function loom(tm) {   // Kabir's loom, with half a length of cloth
  for (let f = 0; f < 2; f++) canvasTex(tm, 'b5_loom' + (f ? '_w' : ''), 32, 28, R => {
    R('#6a4428', 2, 4, 3, 22); R('#6a4428', 27, 4, 3, 22); R('#8a5a34', 2, 4, 28, 3); R('#8a5a34', 2, 20, 28, 3);
    for (let x = 6; x < 26; x += 2) R('#e7dfcc', x, 7, 1, 13);
    R('#f1ece0', 6, 13, 20, 7); for (let x = 6; x < 26; x += 4) R('#b8242c', x, 15, 2, 1);
    R('#c4a46a', 4 + (f ? 18 : 4), 11, 6, 2);   // the shuttle, flying across
    R('rgba(40,16,50,0.3)', 2, 26, 28, 2);
  });
}

function puppetScreen(tm) {   // a shadow play: lamp behind a white screen
  for (let f = 0; f < 2; f++) canvasTex(tm, 'b5_wayang' + (f ? '_w' : ''), 48, 40, R => {
    R('#5a3c26', 2, 4, 3, 34); R('#5a3c26', 43, 4, 3, 34); R('#7a5636', 2, 2, 44, 3);
    R('#fff0c8', 5, 5, 38, 24); R('#ffe090', 14, 8, 20, 18);
    const s = '#2a1c22';
    R(s, 10 + f, 12, 3, 4); R(s, 11 + f, 16, 2, 9); R(s, 8 + f, 17, 7, 1); R(s, 12 + f, 10, 1, 2);   // a hero puppet
    R(s, 32 - f, 13, 3, 4); R(s, 32 - f, 17, 3, 8); R(s, 35 - f, 17, 4, 1); R(s, 30 - f, 11, 4, 2);  // his rival
    R('#7a5636', 2, 29, 44, 4); R('#e8c860', 22, 33, 4, 3); R('#ffbf40', 23, 31, 2, 2);
  });
}

function coffeeBush(tm) {
  canvasTex(tm, 'b5_coffee', 18, 20, R => {
    for (let y = 2; y < 18; y++) for (let x = 1; x < 17; x++) { const dx = (x - 9) / 8, dy = (y - 10) / 8; if (dx * dx + dy * dy <= 1) R(dx + dy < -0.4 ? '#4f8a3e' : dx + dy > 0.6 ? '#244a22' : '#346a30', x, y); }
    [[4, 7], [11, 5], [8, 11], [13, 12], [5, 13]].forEach(([x, y]) => { R('#c8262c', x, y, 2, 2); R('#ff7a6a', x, y, 1, 1); });
  });
  canvasTex(tm, 'b5_berries', 10, 9, R => { [[1, 3], [4, 1], [6, 4], [3, 5]].forEach(([x, y]) => { R('#c8262c', x, y, 3, 3); R('#ff8a7a', x, y, 1, 1); }); R('#3f7a38', 4, 0, 2, 2); });
  canvasTex(tm, 'b5_pot', 14, 16, R => { R('#8a6440', 3, 6, 8, 8); R('#b07c4c', 3, 6, 3, 8); R('#5a3c26', 9, 6, 2, 8); R('#8a6440', 5, 2, 4, 4); R('#8a6440', 11, 5, 3, 2); R('#e8e0cf', 6, 0, 1, 2); });
}

function canalPieces(tm) {
  // 32x32 floor pieces: a dry channel or a wet one. Turned by setAngle.
  const piece = (key, shape, wet) => canvasTex(tm, key, 32, 32, R => {
    const bank = '#b89466', bed = wet ? '#3c7c80' : '#a07a52', lip = '#d6b384';
    const run = (x, y, w, h) => { R(lip, x - 2, y - 2, w + 4, h + 4); R(bank, x - 1, y - 1, w + 2, h + 2); R(bed, x, y, w, h); if (wet) { R('#5d9a95', x + 1, y + 1, Math.max(1, w - 6), 1); R('#a9d6c8', x + 2, y + 1, 2, 1); } else for (let i = 0; i < 4; i++) R('#8a6a48', x + (i * 5) % Math.max(1, w), y + (i * 7) % Math.max(1, h), 1, 1); };
    if (shape === 'I') run(12, 0, 8, 32);
    if (shape === 'L') { run(12, 0, 8, 20); run(12, 12, 20, 8); }
    if (shape === 'T') { run(0, 12, 32, 8); run(12, 12, 8, 20); }
    R('rgba(40,16,50,0.15)', 0, 30, 32, 2);
  }, { plain: true });
  ['I', 'L', 'T'].forEach(s => { piece('b5_canal' + s, s, false); piece('b5_canal' + s + '_wet', s, true); });
  canvasTex(tm, 'b5_greenfield', 16, 16, R => {
    R('#88a54e', 0, 0, 16, 16);
    for (let y = 1; y < 16; y += 4) { R('#6f8c3e', 0, y, 16, 2); for (let x = (y % 8 === 1 ? 0 : 2); x < 16; x += 4) { R('#9bb65e', x, y - 1, 1, 2); R('#c4c46a', x, y - 2, 1, 1); } }
  }, { plain: true });
}

function dhow(tm) {   // your boat, seen from above at an angle
  for (let f = 0; f < 2; f++) canvasTex(tm, 'b5_dhow' + (f ? '_w' : ''), 40, 36, R => {
    R('rgba(20,40,60,0.35)', 2, 30, 36, 4);
    for (let y = 0; y < 10; y++) { const inset = Math.max(0, 6 - y) + Math.max(0, y - 6); R(y < 3 ? '#9a6a40' : '#6a4428', 2 + inset, 22 + y, 36 - inset * 2, 1); }
    R('#c8a070', 6, 24, 28, 1); R('#4a2e1c', 4, 30, 32, 1);
    R('#4a3226', 19, 4, 2, 22);
    for (let y = 0; y < 18; y++) { const w = Math.round(y * 0.9) + (f ? 1 : 0); R(y % 5 === 0 ? '#e0d4bc' : '#f4ead8', 21, 4 + y, Math.min(w, 15), 1); R('#c9bca2', 21 + Math.min(w, 15) - 2, 4 + y, 2, 1); }
    R('#4a3226', 12, 3, 22, 1); R('#b8242c', 19, 0, 4, 3);
    R('#8fd0ee', 0, 27 + f, 3, 1); R('#8fd0ee', 37, 28 - f, 3, 1);
  });
}

function arrows(tm) {
  canvasTex(tm, 'b5_arrow', 5, 14, R => { R('#5a3c26', 2, 0, 1, 11); R('#dfe6ee', 1, 11, 3, 3); R('#e8e0cf', 1, 0, 3, 2); });
  canvasTex(tm, 'b5_target', 28, 14, (R, c) => {
    c.fillStyle = 'rgba(200,40,40,0.35)'; c.beginPath(); c.ellipse(14, 7, 13, 6, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,90,70,0.85)'; c.lineWidth = 1; c.beginPath(); c.ellipse(14, 7, 12.5, 5.5, 0, 0, Math.PI * 2); c.stroke();
  }, { plain: true });
  canvasTex(tm, 'b5_stuck', 5, 9, R => { R('#5a3c26', 2, 0, 1, 7); R('#e8e0cf', 1, 0, 3, 2); R('rgba(40,16,50,0.4)', 2, 7, 3, 2); });
}

function cone(tm) {   // a guard's field of view, drawn on the ground
  canvasTex(tm, 'b5_cone', 96, 96, (R, c) => {
    const g = c.createRadialGradient(48, 48, 4, 48, 48, 48);
    g.addColorStop(0, 'rgba(255,230,150,0.55)'); g.addColorStop(0.7, 'rgba(255,200,110,0.3)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(48, 48); c.arc(48, 48, 48, -0.5, 0.5); c.closePath(); c.fill();
  }, { plain: true });
  canvasTex(tm, 'b5_alert', 7, 11, R => { R('#ffd75e', 2, 0, 3, 7); R('#ffd75e', 2, 8, 3, 3); }, {});
}

function hulegu(tm) {   // the boss: a Mongol khan in a storm of arrows and rift light
  canvasTex(tm, 'b5_hulegu', 64, 64, R => {
    // horse
    R('#4a3228', 10, 38, 40, 14); R('#6a4a38', 10, 38, 40, 3); R('#2a1c18', 10, 50, 40, 2);
    R('#4a3228', 44, 26, 10, 16); R('#6a4a38', 44, 26, 4, 14); R('#4a3228', 50, 22, 8, 8); R('#2a1c18', 56, 26, 2, 2); R('#e8e0cf', 52, 24, 1, 1);
    R('#2a1c18', 46, 20, 4, 8);   // mane
    [[12, 50], [20, 50], [38, 50], [46, 50]].forEach(([x, y], i) => { R('#3a2820', x, y, 4, 10 - (i % 2)); R('#1a1210', x, y + 9, 4, 2); });
    R('#2a1c18', 4, 38, 7, 12);   // tail
    R('#b8242c', 18, 36, 22, 4); R('#e8c860', 18, 36, 22, 1);   // saddle cloth
    // rider
    R('#5a3a2a', 22, 16, 14, 22); R('#7a5038', 22, 16, 4, 22); R('#b5c7d8', 22, 20, 14, 8); R('#dfe6ee', 23, 21, 4, 2);
    R('#e8b84a', 22, 30, 14, 2);
    R('#eca97c', 25, 8, 9, 8); R('#1e1a24', 25, 13, 9, 1); R('#1e1a24', 27, 10, 2, 1); R('#1e1a24', 31, 10, 2, 1); R('#c98a5e', 25, 14, 9, 2);
    R('#7a5a38', 22, 2, 16, 7); R('#b8242c', 25, 0, 10, 4); R('#e8c860', 29, -1, 2, 2); R('#a08058', 23, 4, 3, 2);
    // bow raised
    for (let i = 0; i < 18; i++) R('#8a5230', 40 + Math.round(Math.sin(i / 17 * Math.PI) * 4), 6 + i);
    R('#e8e0cf', 40, 6, 1, 18); R('#5a3a2a', 36, 14, 5, 3);
    // rift glow and arrows behind him
    for (let i = 0; i < 7; i++) { const x = 4 + i * 9, y = 4 + (i % 3) * 5; R('#b06bff', x, y, 1, 8); R('#f4f0ff', x, y, 1, 2); }
  });
}


// Little pictures for al-Razi's sorting table, 16x16.
function sortIcons(tm) {
  const I = (k, f) => canvasTex(tm, 'b5_i_' + k, 16, 16, f);
  I('wool', R => { R('#e7dfcc', 2, 5, 12, 8); R('#f8f2e4', 2, 5, 12, 2); for (let x = 3; x < 14; x += 3) R('#c9bfa8', x, 8, 2, 4); R('#b8242c', 2, 11, 12, 2); });
  I('yogurt', R => { R('#a8643c', 3, 6, 10, 8); R('#c98a5a', 3, 6, 4, 8); R('#f8f4ec', 3, 4, 10, 3); R('#ffffff', 4, 4, 4, 1); });
  I('silk', R => { R('#2a6f9a', 2, 4, 12, 9); R('#5aa0d0', 2, 4, 12, 2); R('#e8c860', 2, 9, 12, 1); for (let x = 3; x < 14; x += 4) R('#8fd0ee', x, 6, 2, 1); });
  I('coffee', R => { [[3, 6], [7, 4], [10, 7], [6, 9], [9, 11]].forEach(([x, y]) => { R('#5a3420', x, y, 3, 4); R('#8a5a36', x, y, 1, 2); R('#2a160e', x + 1, y + 1, 1, 2); }); });
  I('cane', R => { [3, 7, 11].forEach(x => { R('#a8b65a', x, 2, 3, 13); R('#d6e08a', x, 2, 1, 13); R('#6f7a30', x, 6, 3, 1); R('#6f7a30', x, 11, 3, 1); }); R('#4f8a3e', 10, 1, 5, 2); });
  I('cotton', R => { R('#5a4030', 7, 9, 2, 6); [[3, 4], [8, 2], [11, 6], [6, 7]].forEach(([x, y]) => { R('#f8f4ec', x, y, 5, 4); R('#ffffff', x, y, 2, 1); }); });
  I('cloves', R => { [[3, 3], [8, 5], [5, 9], [10, 10]].forEach(([x, y]) => { R('#5a2e1c', x, y + 2, 2, 5); R('#8a4a2a', x - 1, y, 4, 3); R('#b06a3a', x, y, 1, 1); }); });
  I('gems', R => { [[2, 7, '#c8262c'], [8, 4, '#2a8ad0'], [9, 10, '#2fa66a']].forEach(([x, y, c]) => { R(c, x, y + 1, 5, 3); R(c, x + 1, y, 3, 5); R('#ffffff', x + 1, y + 1, 1, 1); }); });
  I('bronze', R => { R('#8a5a2a', 4, 3, 8, 3); R('#b8843a', 3, 6, 10, 7); R('#e0b060', 3, 6, 4, 2); R('#6a4220', 10, 6, 3, 7); R('#8a5a2a', 5, 13, 6, 2); });
  I('glass', R => { R('#8fd0ee', 5, 2, 6, 2); R('#6ab4d8', 6, 4, 4, 3); R('#8fd0ee', 3, 7, 10, 7); R('#d6f2ff', 4, 8, 2, 4); R('#4a90b8', 11, 8, 2, 6); });
}


// A port's flag: plain cloth before the port turns to Islam, green after.
function portFlags(tm) {
  [['b5_flag', '#e7dfcc', '#c9bfa8'], ['b5_flag_on', '#2f8a4a', '#1f6a36']].forEach(([key, a, b]) => canvasTex(tm, key, 16, 40, R => {
    R('#5a3c26', 3, 4, 2, 36); R('#7a5636', 3, 4, 1, 36); R('#e8c860', 2, 2, 4, 2);
    for (let y = 0; y < 13; y++) { const w = 10 - Math.max(0, y - 9) * 2; R(y % 4 === 3 ? b : a, 5, 5 + y, w, 1); }
    R('rgba(40,16,50,0.3)', 5, 18, 8, 1);
  }));
}

// The mosque at Demak while it is still being raised: posts, scaffold, half a roof.
function demakBuilding(tm) {
  const key = 'b5_demak_build', W = 96, H = 112;
  canvasTex(tm, key, W, H, R => {
    R('#b8a684', 2, 96, 92, 14); R('#d8c8a4', 2, 96, 92, 2);
    for (let i = 0; i < 4; i++) cylinder(R, 16 + i * 20, 70, 4, 28, '#6a4428');
    R('#7a5a3a', 10, 68, 76, 3); R('#9a7a52', 10, 68, 76, 1);
    for (let y = 0; y < 14; y++) { const hw = 40 - y; R(shadeHex('#4a3a3a', y % 3 ? 1 : 0.85), 48 - hw, 54 + y, hw, 1); }
    for (let x = 8; x < 90; x += 10) { R('#b89a5a', x, 30, 2, 68); R('#d4b878', x, 30, 1, 68); }
    for (let y = 36; y < 96; y += 14) { R('#b89a5a', 8, y, 82, 2); R('#d4b878', 8, y, 82, 1); }
    for (let i = 0; i < 30; i++) R('#b89a5a', 8 + i * 2.7, 92 - i * 2, 2, 2);
    R('#c4a46a', 60, 98, 14, 4); R('#8a6a3a', 62, 96, 10, 2);   // stacked timber
  });
}

export function makeCh5Art(game) {
  const tm = game.textures;
  const scene = { textures: tm };
  Object.entries(CAST).forEach(([k, d]) => { if (!tm.exists(k)) makePerson(scene, k, d); });
  if (tm.exists('b5_cone')) return;
  const mud = WALLC.mud, white = WALLC.white;
  house(tm, 'b5_house1', 4, 5, mud, 11, { awning: ['#b8242c', '#f4ead0'], plant: true });
  house(tm, 'b5_house2', 4, 5, mud, 12, { doorX: 8, windows: [[30, 30], [46, 30]], lattice: '#4a6a3a' });
  house(tm, 'b5_house3', 5, 5, white, 13, { awning: ['#2a6f9a', '#f4ead0'], windows: [[10, 30], [56, 30]] });
  house(tm, 'b5_house4', 3, 4, mud, 14, { door: true, windows: [[6, 26]], clutter: true, faceH: 30 });
  house(tm, 'b5_ruin', 4, 4, mud, 15, { ruin: true, windows: [[8, 26]], faceH: 30 });
  house(tm, 'b5_ruin2', 3, 4, mud, 16, { ruin: true, door: false, windows: [[6, 26]], faceH: 28 });
  house(tm, 'b5_hospital', 6, 5, white, 17, { awning: ['#2f7a5a', '#f4ead0'], windows: [[10, 30], [26, 30], [62, 30], [78, 30]], sign: [70, 50, '#c8262c'] });
  house(tm, 'b5_lab', 4, 5, mud, 18, { windows: [[8, 30]], sign: [42, 46, '#2fa66a'], glow: true });
  house(tm, 'b5_shop', 4, 5, white, 19, { awning: ['#a8262e', '#e8c860'], windows: [[8, 30], [46, 30]] });
  house(tm, 'b5_redhouse', 4, 5, WALLC.red, 20, { awning: ['#2f7a4a', '#f4ead0'], plant: true });
  house(tm, 'b5_redhouse2', 4, 5, WALLC.red, 21, { windows: [[8, 30], [46, 30]], lattice: '#3a2a22' });
  house(tm, 'b5_yhouse', 4, 5, WALLC.stone, 22, { glow: true, lattice: false });
  palace(tm);
  mosque(tm, 'b5_mosque', mud, '#3f8a7a');
  mosque(tm, 'b5_mosque_d', WALLC.red, '#e8e0cf');
  hinduTemple(tm);
  sufiTomb(tm, 'b5_tomb', white, '#e8e0cf');
  fortGate(tm, 'b5_fort', WALLC.red);
  fortGate(tm, 'b5_citygate', mud);
  lodge(tm);
  stiltHouse(tm, 'b5_stilt', '#a8905a');
  stiltHouse(tm, 'b5_stilt2', '#8a7a4a');
  demakMosque(tm);
  candiGate(tm);
  waterWheel(tm); loom(tm); puppetScreen(tm); coffeeBush(tm); canalPieces(tm); dhow(tm); arrows(tm); cone(tm); hulegu(tm); sortIcons(tm); portFlags(tm); demakBuilding(tm);
}

// Building sizes in tiles, for the world builder (it puts X under them).
export const BUILDINGS = {
  b5_house1: [4, 5], b5_house2: [4, 5], b5_house3: [5, 5], b5_house4: [3, 4], b5_ruin: [4, 4], b5_ruin2: [3, 4],
  b5_hospital: [6, 5], b5_lab: [4, 5], b5_shop: [4, 5], b5_redhouse: [4, 5], b5_redhouse2: [4, 5], b5_yhouse: [4, 5],
  b5_palace: [10, 8], b5_mosque: [7, 8], b5_mosque_d: [7, 8], b5_temple: [6, 9], b5_tomb: [4, 5], b5_fort: [6, 7], b5_citygate: [6, 7],
  b5_lodge: [4, 7], b5_stilt: [4, 5], b5_stilt2: [4, 5], b5_demak: [6, 7], b5_demak_build: [6, 7], b5_candi: [4, 6]
};
