// Art for the home screen: "the Timestream". All painted in code, once, when
// the menu opens (no image files).
//
//   menu_far      480x270 night sky with a big faint clock face behind the title
//   menu_skyline  a long strip of history's landmarks, oldest on the left
//                 (stone circle, pyramids ... skyscrapers, a rocket). It scrolls
//                 slower than the river, so it reads as far away.
//   menu_stream   the river of time, its colour drifting from violet to gold
//   menu_isle0..3 four floating islands, so neighbours don't look the same
//   menu_arch     a stone portal arch; menu_glow is its inside, tinted per chapter
//   menu_skiff    the little time boat that carries you between chapters

const FAR_W = 480, FAR_H = 270;
export const STREAM_Y = 146;          // middle of the river on screen
export const ISLE_W = 60, ISLE_H = 44;

function rnd(a, b, i) { const n = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return n - Math.floor(n); }
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function canvas(scene, key, w, h) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w, h);
  const c = tex.getContext();
  // whole pixels only, or the browser would blur the edges
  const P = (col, x, y, ww = 1, hh = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  return { tex, c, P };
}

// ---------------------------------------------------------------- sky
function paintFar(scene) {
  const { tex, c, P } = canvas(scene, 'menu_far', FAR_W, FAR_H);
  // sky in hard bands: dark at the top, a violet glow at the horizon, dark again under the river
  for (let y = 0; y < FAR_H; y++) {
    const q = y < STREAM_Y ? y / STREAM_Y : 1 - (y - STREAM_Y) / (FAR_H - STREAM_Y);
    const band = Math.floor(q * 9) / 9;
    P(hex(mix([11, 8, 22], [78, 42, 132], band ** 2.4)), 0, y, FAR_W, 1);
  }
  for (let j = 0; j < 110; j++) {
    const x = Math.floor(rnd(j, 1, 3) * FAR_W), y = Math.floor(rnd(j, 2, 4) * 120);
    P(j % 5 ? '#6f62b0' : '#e8e2ff', x, y);
    if (j % 17 === 0) { P('rgba(232,226,255,0.45)', x - 1, y, 3, 1); P('rgba(232,226,255,0.45)', x, y - 1, 1, 3); }
  }
  tex.refresh();

  // the clock face: rings and hour marks, very faint, turned slowly by the menu
  const R = 104, S = R * 2 + 4, k = canvas(scene, 'menu_clock', S, S), m = S / 2;
  for (let a = 0; a < 720; a++) {
    const t = a / 720 * Math.PI * 2;
    k.P('rgba(160,130,255,0.30)', Math.round(m + Math.cos(t) * R), Math.round(m + Math.sin(t) * R));
    k.P('rgba(160,130,255,0.16)', Math.round(m + Math.cos(t) * (R - 7)), Math.round(m + Math.sin(t) * (R - 7)));
    if (a % 6 === 0) k.P('rgba(160,130,255,0.14)', Math.round(m + Math.cos(t) * (R - 30)), Math.round(m + Math.sin(t) * (R - 30)));
  }
  for (let h = 0; h < 60; h++) {
    const t = h / 60 * Math.PI * 2, big = h % 5 === 0;
    for (let r = R - (big ? 6 : 3); r < R - 1; r++) k.P(big ? 'rgba(255,214,107,0.40)' : 'rgba(160,130,255,0.30)', Math.round(m + Math.cos(t) * r), Math.round(m + Math.sin(t) * r));
  }
  k.tex.refresh();
}

// ---------------------------------------------------------------- skyline
// Each landmark is drawn with plain blocks, standing on the ground line (gy).
const LANDMARKS = [
  // stone circle
  (P, x, gy) => { [0, 7, 14, 21].forEach(d => P(1, x + d, gy - 12, 4, 12)); P(1, x - 1, gy - 15, 13, 3); P(1, x + 13, gy - 15, 12, 3); },
  // ziggurat
  (P, x, gy) => { [[0, 40], [5, 30], [10, 20], [14, 12]].forEach(([d, w], i) => P(1, x + d, gy - 7 * (i + 1), w, 7)); P(3, x + 18, gy - 21, 4, 21); },
  // pyramids
  (P, x, gy) => { for (let i = 0; i < 26; i++) P(1, x + i, gy - 26 + i, 52 - i * 2, 1); for (let i = 0; i < 15; i++) P(1, x + 46 + i, gy - 15 + i, 30 - i * 2, 1); for (let i = 0; i < 26; i++) P(3, x + 26, gy - 26 + i, i, 1); },
  // Greek temple
  (P, x, gy) => { for (let i = 0; i < 6; i++) P(1, x + 18 - i * 3, gy - 34 + i, 6 + i * 6, 1); P(1, x, gy - 28, 42, 3); for (let c = 0; c < 6; c++) P(1, x + 2 + c * 7, gy - 25, 4, 22); P(1, x - 2, gy - 3, 46, 3); },
  // pagoda
  (P, x, gy) => { for (let f = 0; f < 4; f++) { const y = gy - 14 - f * 11, w = 36 - f * 6, x0 = x + f * 3; P(1, x0, y, w, 3); P(1, x0 - 2, y + 1, 2, 1); P(1, x0 + w, y + 1, 2, 1); P(1, x0 + 4, y + 3, w - 8, 8); } P(1, x + 17, gy - 64, 2, 14); P(1, x + 3, gy - 11, 30, 11); },
  // great wall on a hill
  (P, x, gy) => { for (let i = 0; i < 70; i++) { const h = 6 + Math.round(Math.sin(i / 70 * Math.PI) * 14); P(1, x + i, gy - h, 1, h); if (i % 4 < 2) P(1, x + i, gy - h - 2, 1, 2); } P(1, x + 32, gy - 30, 8, 12); },
  // mosque: dome and two minarets
  (P, x, gy) => { for (let r = 0; r < 14; r++) { const w = Math.round(Math.sqrt(196 - (13 - r) ** 2) * 2); P(1, x + 24 - w / 2, gy - 34 + r, w, 1); } P(1, x + 23, gy - 39, 2, 5); P(1, x + 8, gy - 20, 32, 20); P(1, x + 1, gy - 46, 4, 46); P(1, x + 43, gy - 46, 4, 46); P(1, x, gy - 34, 6, 2); P(1, x + 42, gy - 34, 6, 2); P(1, x + 2, gy - 50, 2, 4); P(1, x + 44, gy - 50, 2, 4); },
  // Angkor towers
  (P, x, gy) => { [[0, 26], [14, 40], [28, 26]].forEach(([d, h]) => { for (let i = 0; i < h; i++) { const w = Math.max(2, Math.round(12 - i * 10 / h)); P(1, x + d + 7 - w / 2, gy - i, w, 1); } }); P(1, x - 3, gy - 6, 48, 6); },
  // castle
  (P, x, gy) => { P(1, x, gy - 30, 12, 30); P(1, x + 38, gy - 30, 12, 30); P(1, x + 10, gy - 20, 30, 20); P(1, x + 19, gy - 40, 12, 40); [0, 38, 19].forEach(d => { for (let t = 0; t < 3; t++) P(1, x + d + t * 5, d === 19 ? gy - 44 : gy - 34, 3, 4); }); P(2, x + 22, gy - 8, 6, 8); },
  // Aztec step temple
  (P, x, gy) => { for (let s = 0; s < 6; s++) P(1, x + s * 4, gy - (s + 1) * 6, 52 - s * 8, 6); P(1, x + 21, gy - 46, 10, 10); P(3, x + 24, gy - 36, 4, 36); P(2, x + 24, gy - 43, 4, 3); },
  // Taj-style dome
  (P, x, gy) => { for (let r = 0; r < 18; r++) { const w = Math.round(Math.sqrt(256 - (Math.max(0, 15 - r)) ** 2) * 2 * (r < 15 ? 1 : 0.95)); P(1, x + 30 - w / 2, gy - 44 + r, w, 1); } P(1, x + 29, gy - 50, 2, 6); P(1, x + 12, gy - 26, 36, 26); P(2, x + 25, gy - 16, 10, 16); [0, 56].forEach(d => P(1, x + d, gy - 36, 4, 36)); },
  // sailing ship on the horizon
  (P, x, gy) => { P(1, x, gy - 7, 40, 5); P(1, x + 3, gy - 2, 34, 2); [8, 20, 30].forEach((d, i) => { P(1, x + d, gy - 38 + i * 4, 1, 32 - i * 4); P(1, x + d - 6, gy - 34 + i * 4, 12, 9); P(1, x + d - 5, gy - 23 + i * 4, 10, 8); }); },
  // windmill
  (P, x, gy) => { for (let i = 0; i < 30; i++) P(1, x + 8 + Math.round(i / 6), gy - 30 + i, 14 - Math.round(i / 3), 1); for (let i = 0; i < 18; i++) { P(1, x + 15 + i, gy - 30 - i, 2, 2); P(1, x + 15 - i, gy - 30 + i, 2, 2); P(1, x + 15 - i, gy - 30 - i, 2, 2); P(1, x + 15 + i, gy - 30 + i, 2, 2); } },
  // factory with chimneys
  (P, x, gy) => { for (let s = 0; s < 3; s++) { P(1, x + s * 14, gy - 16, 14, 16); for (let i = 0; i < 6; i++) P(1, x + s * 14 + i * 2, gy - 22 + i, 2, 6 - i); } [10, 30].forEach((d, i) => P(1, x + d, gy - 44 + i * 6, 5, 30)); P(2, x + 4, gy - 10, 3, 3); P(2, x + 20, gy - 10, 3, 3); },
  // iron tower
  (P, x, gy) => { for (let i = 0; i < 60; i++) { const w = Math.round(2 + (i / 60) ** 2 * 26); P(1, x + 15 - w / 2, gy - 60 + i, 1, 1); P(1, x + 15 + w / 2, gy - 60 + i, 1, 1); if (i % 14 === 0) P(1, x + 15 - w / 2, gy - 60 + i, w, 2); } P(1, x + 15, gy - 66, 1, 6); },
  // skyscrapers
  (P, x, gy) => { [[0, 10, 40], [11, 12, 64], [24, 9, 48], [34, 13, 78], [48, 10, 36]].forEach(([d, w, h]) => { P(1, x + d, gy - h, w, h); for (let r = 4; r < h - 2; r += 5) for (let cc = 2; cc < w - 1; cc += 3) if (rnd(d, r, cc) > 0.45) P(2, x + d + cc, gy - h + r, 1, 2); }); P(1, x + 40, gy - 88, 1, 10); },
  // rocket on its tower
  (P, x, gy) => { P(1, x + 10, gy - 54, 8, 46); for (let i = 0; i < 6; i++) P(1, x + 12 + Math.floor(i / 3), gy - 60 + i, 4 - Math.floor(i / 3) * 2, 1); P(1, x + 6, gy - 16, 4, 8); P(1, x + 18, gy - 16, 4, 8); P(1, x + 26, gy - 70, 3, 70); for (let i = 0; i < 70; i += 6) P(1, x + 22, gy - 70 + i, 7, 1); }
];

export function skylineWidth(worldW, parallax) { return Math.ceil(480 + Math.max(0, worldW - 480) * parallax) + 40; }

function paintSkyline(scene, width) {
  const H = 100, gy = H - 4;
  const { tex, P } = canvas(scene, 'menu_skyline', width, H);
  // two rows: a far, lighter row of hills, and the landmarks in front
  for (let x = 0; x < width; x++) {
    const h = 8 + Math.round((Math.sin(x * 0.013) + Math.sin(x * 0.031 + 1) * 0.6 + 1.6) * 5);
    P('#241850', x, gy - h, 1, h + 4);
    P('#33246a', x, gy - h, 1, 1);
  }
  const body = '#100a22', lit = '#7a62c8', face = '#1e1440';
  const pen = (k, x, y, w, h) => P(k === 3 ? face : body, x, y, w, h);
  const step = Math.max(64, (width - 40) / LANDMARKS.length);
  LANDMARKS.forEach((draw, i) => {
    const x = Math.round(20 + i * step + (rnd(i, 7, 1) - 0.5) * step * 0.3);
    // a soft rim of light on the left side: draw the shape once offset in the lit colour
    draw((k, xx, yy, w, h) => { if (k === 1) P(lit, xx - 1, yy - 1, w, h); }, x, gy);
    draw((k, xx, yy, w, h) => { if (k === 2) P('rgba(255,214,107,0.55)', xx, yy, w, h); else pen(k, xx, yy, w, h); }, x, gy);
  });
  P(body, 0, gy, width, 4);
  tex.refresh();
}

// ---------------------------------------------------------------- river
const STREAM_COLS = [[123, 63, 228], [64, 120, 255], [47, 212, 224], [120, 230, 140], [255, 200, 74], [255, 95, 143]];
export function streamColor(t) {
  const f = Math.max(0, Math.min(0.999, t)) * (STREAM_COLS.length - 1), i = Math.floor(f);
  return mix(STREAM_COLS[i], STREAM_COLS[i + 1], f - i);
}
export const STREAM_H = 40;
function paintStream(scene, width) {
  const { tex, P } = canvas(scene, 'menu_stream', width, STREAM_H);
  const m = STREAM_H / 2;
  for (let x = 0; x < width; x++) {
    const col = streamColor(x / width);
    const top = Math.round(m - 9 - Math.sin(x * 0.045) * 2 - Math.sin(x * 0.11) * 1);
    const bot = Math.round(m + 9 + Math.sin(x * 0.037 + 2) * 2);
    P(hex(mix(col, [255, 255, 255], 0.65)), x, top - 1, 1, 1);          // bright lip
    P(hex(mix(col, [20, 10, 40], 0.1)), x, top, 1, 3);
    P(hex(mix(col, [20, 10, 40], 0.35)), x, top + 3, 1, bot - top - 6);
    P(hex(mix(col, [20, 10, 40], 0.6)), x, bot - 3, 1, 3);
    P(`rgba(${col.map(Math.round).join(',')},0.25)`, x, bot, 1, 4);   // glow under the water
    P(`rgba(${col.map(Math.round).join(',')},0.12)`, x, top - 5, 1, 4);
    // current lines
    if ((x + Math.round(Math.sin(x * 0.2) * 3)) % 23 < 9) P(hex(mix(col, [255, 255, 255], 0.35)), x, m - 2 + Math.round(Math.sin(x * 0.07) * 3), 1, 1);
    if ((x + 11) % 31 < 6) P(hex(mix(col, [255, 255, 255], 0.2)), x, m + 4 + Math.round(Math.sin(x * 0.05 + 1) * 2), 1, 1);
  }
  tex.refresh();
}

// ---------------------------------------------------------------- islands
export function paintIsles(scene) {
  for (let v = 0; v < 4; v++) {
    const { tex, P } = canvas(scene, 'menu_isle' + v, ISLE_W, ISLE_H);
    const top = 12, cx = ISLE_W / 2;
    // the rock underneath, tapering to a point, lit from the left
    for (let y = top + 4; y < ISLE_H; y++) {
      const q = (y - top - 4) / (ISLE_H - top - 4);
      const half = Math.round((ISLE_W / 2 - 3) * (1 - q ** (0.8 + v * 0.15)) + Math.sin(y * 1.7 + v) * 1.5);
      if (half < 1) continue;
      const sway = Math.round(Math.sin(q * 3 + v) * 2);
      for (let x = cx - half + sway; x < cx + half + sway; x++) {
        const side = (x - (cx + sway)) / half;
        const strata = (y + Math.round(Math.sin(x * 0.5 + v) * 1)) % 5 === 0;
        let col = side < -0.5 ? '#8a6b86' : side < 0.2 ? '#6a5070' : '#4a3654';
        if (strata) col = side < 0.2 ? '#563f60' : '#3a2846';
        if (q > 0.7) col = side < 0 ? '#4a3654' : '#33233f';
        P(col, x, y);
      }
    }
    // roots and a crystal hanging under it
    for (let r = 0; r < 4; r++) { const x = 10 + Math.floor(rnd(v, r, 3) * (ISLE_W - 20)); P('#3d6b3a', x, top + 8, 1, 4 + Math.floor(rnd(v, r, 4) * 8)); }
    const kx = cx - 8 + v * 5;
    P('#7df0ff', kx, ISLE_H - 12, 2, 4); P('#c8fbff', kx, ISLE_H - 12, 1, 2); P('#3aa6c4', kx + 1, ISLE_H - 9, 1, 2);
    // grass top: an oval with a lit rim and a dark front edge
    for (let y = 0; y < 9; y++) {
      const half = Math.round((ISLE_W / 2 - 1) * Math.sqrt(1 - ((y - 4) / 5) ** 2));
      for (let x = cx - half; x < cx + half; x++) {
        let col = y < 2 ? '#a7e07a' : y < 6 ? '#7dbb62' : '#5d9c4b';
        if (x < cx - half + 2) col = '#a7e07a';
        if (x > cx + half - 3 && y > 2) col = '#4c8640';
        if (rnd(x, y, v + 9) > 0.9 && y > 1 && y < 6) col = '#94d26e';
        P(col, x, top - 4 + y);
      }
    }
    // a few flowers and a stone, different on each island
    for (let f = 0; f < 5; f++) {
      const x = 6 + Math.floor(rnd(v, f, 11) * (ISLE_W - 12)), y = top - 2 + Math.floor(rnd(v, f, 12) * 4);
      if (Math.abs(x - cx) < 12) continue;   // keep the middle clear for the portal
      P(['#ffd66b', '#ff8ad8', '#ffffff'][f % 3], x, y);
    }
    tex.refresh();
  }

  // the portal arch: stone with a key-stone, lit on the left
  const A = canvas(scene, 'menu_arch', 28, 34);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 28; x++) {
    const dx = (x - 13.5) / 13.5, dy = y < 14 ? (y - 14) / 14 : 0;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= 1 && d > 0.7) A.P(x < 11 ? '#c9bde0' : x < 18 ? '#8f82ad' : '#5d5280', x, y);
  }
  A.P('#ffd66b', 12, 0, 4, 3); A.P('#b8902e', 14, 1, 2, 2);
  A.P('#5d5280', 0, 32, 6, 2); A.P('#5d5280', 22, 32, 6, 2); A.P('#c9bde0', 0, 32, 2, 1); A.P('#c9bde0', 22, 32, 2, 1);
  A.tex.refresh();
  // its inside: a light swirl in greys, tinted with the chapter's colour
  const G = canvas(scene, 'menu_glow', 28, 34);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 28; x++) {
    const dx = (x - 13.5) / 13.5, dy = y < 14 ? (y - 14) / 14 : 0;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0.72) continue;
    // rings, brightest in the middle, with a few sparks
    const v = d < 0.18 ? 255 : Math.floor(d * 11) % 2 ? 150 : 215;
    if (rnd(x, y, 21) > 0.93) { G.P('#ffffff', x, y); continue; }
    G.P(`rgb(${v},${v},${v})`, x, y);
  }
  G.tex.refresh();
  // a soft halo for the chosen portal
  const L = canvas(scene, 'menu_halo', 64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const d = Math.hypot(x - 31.5, y - 31.5) / 32;
    if (d < 1) L.P(`rgba(255,255,255,${d < 0.4 ? 0.22 : d < 0.7 ? 0.12 : 0.05})`, x, y);
  }
  L.tex.refresh();
}

// ---------------------------------------------------------------- boat
function paintSkiff(scene) {
  const { tex, P } = canvas(scene, 'menu_skiff', 30, 20);
  // hull, curved up at both ends
  for (let x = 0; x < 30; x++) {
    const lift = Math.round(((x - 14.5) / 14.5) ** 4 * 5);
    P(x < 4 || x > 25 ? '#d8a25a' : '#a8703a', x, 13 - lift, 1, 2 + lift);
    P('#6a4022', x, 15, 1, x > 2 && x < 27 ? 2 : 0);
  }
  P('#ffd66b', 3, 11, 24, 1);                    // brass trim
  // the traveller: a hooded figure with a lantern on a pole
  P('#3b2c73', 12, 4, 6, 9); P('#5c48a8', 12, 4, 2, 9); P('#2a1f52', 17, 5, 1, 8);
  P('#3b2c73', 13, 1, 4, 4); P('#5c48a8', 13, 1, 1, 3); P('#ffd9b0', 15, 3, 2, 1);
  P('#8a6b4a', 22, 0, 1, 12); P('#8a6b4a', 19, 0, 3, 1); P('#ffd66b', 19, 1, 2, 3); P('#fff3c4', 19, 2, 1, 1);
  tex.refresh();
}

export function paintMenu(scene, worldW, parallax) {
  paintFar(scene);
  paintSkyline(scene, skylineWidth(worldW, parallax));
  paintStream(scene, worldW);
  paintIsles(scene);
  paintSkiff(scene);
}
