// Chapter 30, shot 2: the whole world, then a dive to the Soviet Union, which
// cracks into its fifteen republics, then back out to one golden superpower and
// the three shocks that showed its limits. The map itself is in ch30map.js.

import { rect, oval, stroke, onto, rnd, mix, poly } from '../core/anime.js';
import { W, H } from './kit.js';
import { LANDS, LAKES, COVER, PEAKS, REPUBLICS, AMERICA, ALASKA, shape, coast, miller, toScreen, plotted, print, wide } from './ch30map.js';

const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;
const glide = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const ICE = { ice: '#dce8f0', snow: '#a8bcc4', taiga: '#2c5c50', sand: '#c8a468', jungle: '#3c8448' };
const RED = '#b82c38', sheetOf = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k.getContext('2d', { willReadFrequently: true }); };

const WORLD = { x: 10, y: -14, s: 1.333 }, UNION = { x: 103, y: -72, s: 2.36 }, WEST = { x: 49, y: -51.3, s: 4.5 };
const between = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: a.s * Math.pow(b.s / a.s, k) });

// The sea: deep blue, a chart's grid that moves with the map, and slow glints.
function sea(c, cam, f) {
  for (let y = 0; y < H; y += 3) rect(c, mix('#0c2444', '#143c5c', Math.sin(y / H * Math.PI)), 0, y, W, 3);
  for (let lon = -180; lon <= 210; lon += 15) { const [x] = toScreen(cam, [lon, 0]); if (x > 0 && x < W) for (let y = 0; y < H; y += 4) rect(c, '#1e4868', x, y, 1, 2); }
  for (let lat = -60; lat <= 80; lat += 15) { const [, y] = toScreen(cam, [0, lat]); if (y > 0 && y < H) for (let x = 0; x < W; x += 4) rect(c, '#1e4868', x, y, 2, 1); }
  for (let i = 0; i < 90; i++) {
    const [x, y] = toScreen(cam, [(i * 47.3) % 380 - 175, (i * 29.7) % 135 - 58]), on = (f + i * 5) % 34;
    if (on < 12 && x > 0 && x < W && y > 0 && y < H) rect(c, on > 3 && on < 9 ? '#3c7898' : '#2a5c7c', x, y, 2 + (i % 3) + cam.s, 1);
  }
}

// Every land: a glow of shallow water, a dark cliff below, ground cover and hills on top.
function lands(c, g, cam) {
  for (const l of LANDS) coast(c, '#1c5474', l, cam, 0, 1, 7);
  for (const l of LANDS) coast(c, '#2c7490', l, cam, 0, 1, 4);
  g.clearRect(0, 0, W, H);
  for (const l of LANDS) shape(g, '#5c9058', l, cam);
  onto(g, () => {
    for (const [kind, pts] of COVER) {       // a checkered fringe, then the solid middle
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -2], [0, 2]]) { c.save(); g.globalAlpha = 0.28; shape(g, ICE[kind], pts, cam, dx * cam.s * 0.7, dy * cam.s * 0.7); c.restore(); }
      g.globalAlpha = 1; shape(g, ICE[kind], pts, cam);
    }
    const r = rnd(5);
    for (let i = 0; i < 1500; i++) {         // tufts, dunes, trees
      const [x, y] = toScreen(cam, [r() * 360 - 170, r() * 138 - 56]); if (x < 0 || x > W || y < 0 || y > H) { continue; }
      g.globalAlpha = 0.3; rect(g, i % 2 ? '#173830' : '#f4ecc0', x, y, i % 3 ? 2 : 1, 1); g.globalAlpha = 1;
    }
    for (const p of PEAKS) {
      const [x, y] = toScreen(cam, p), h = 2 + cam.s * 1.1; if (x < -9 || x > W + 9 || y < -9 || y > H + 9) continue;
      poly(g, '#3c4850', [[x - h, y + h * 0.6], [x, y - h * 0.8], [x + h, y + h * 0.6]]); poly(g, '#98a89c', [[x - h, y + h * 0.6], [x, y - h * 0.8], [x + h * 0.15, y + h * 0.6]]); rect(g, '#f4f8fc', x - 1, y - h * 0.8, 2, Math.max(1, h * 0.35));
    }
  });
  for (const l of LAKES) { shape(g, '#245c7c', l, cam); }
  for (const l of LANDS) shape(c, '#12202c', l, cam, 0, 3);
  for (const l of LANDS) shape(c, '#2c4c40', l, cam, 0, 2);
  c.drawImage(g.canvas, 0, 0);
  for (const l of LANDS) coast(c, '#a8d098', l, cam);
}

const middle = REPUBLICS.map(r => { const p = plotted(r.land[0]); return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; });
const HUB = miller([58, 51]);

export function map(A) {
  const base = sheetOf(), scratch = sheetOf(), union = sheetOf();
  let now = 0, turned = -1, key = '', cam = WORLD;
  // how far republic i has broken away, 0..1
  const broke = i => turned >= 0 && now - turned > 300 ? 1 : glide((now - 6900 - i * 110) / 700);

  A.live((c, f) => {
    sea(c, cam, f);
    const k = [cam.x, cam.y, cam.s].map(v => v.toFixed(2)).join();
    if (k !== key) { key = k; base.clearRect(0, 0, W, H); lands(base, scratch, cam); }
    c.drawImage(base.canvas, 0, 0);

    const red = glide((now - 3300) / 1100), focus = Math.min(red, turned < 0 ? 1 : 1 - glide((now - turned) / 1500));
    if (focus > 0) { c.globalAlpha = 0.42 * focus; rect(c, '#080c24', 0, 0, W, H); c.globalAlpha = 1; }
    if (red <= 0) return;

    // the union: one red slab, then fifteen pieces
    const any = broke(0), g = union;
    g.clearRect(0, 0, W, H);
    for (const r of REPUBLICS) for (const l of r.land) { shape(c, '#160a1c', l, cam, 0, 4); shape(c, '#2a0c20', l, cam, 0, 0); }
    const order = [...REPUBLICS.keys()].reverse();      // Russia first, the small ones over it
    const slide = i => {
      if (i === 14) return [0, 0];
      const dx = middle[i][0] - HUB[0], dy = middle[i][1] - HUB[1], d = Math.hypot(dx, dy) || 1, b = broke(i), far = cam.s * 0.62 * b;
      return [dx / d * far, dy / d * far - Math.sin(b * Math.PI) * 5];
    };
    for (const i of order) {
      const r = REPUBLICS[i], b = broke(i), [dx, dy] = slide(i), col = b > 0.15 ? r.col : RED;
      for (const l of r.land) { if (b > 0) shape(g, mix(col, '#180820', 0.62), l, cam, dx, dy + 2); shape(g, b > 0.15 && b < 0.45 ? '#fff4d0' : col, l, cam, dx, dy); }
    }
    onto(g, () => {
      const r = rnd(8);
      for (let i = 0; i < 520; i++) { const [x, y] = toScreen(cam, [18 + r() * 172, 36 + r() * 42]), l = r(); g.globalAlpha = 0.16; rect(g, i % 2 ? '#ffffff' : '#200820', x, y, 2 + l * 3, 1); }
      g.globalAlpha = 0.5;
      for (const p of PEAKS) { const [x, y] = toScreen(cam, p), h = 2 + cam.s * 1.1; poly(g, '#2c1028', [[x, y - h * 0.8], [x + h, y + h * 0.6], [x, y + h * 0.6]]); poly(g, '#fff0e0', [[x - h, y + h * 0.6], [x, y - h * 0.8], [x, y + h * 0.6]]); }
      g.globalAlpha = 1;
    });
    if (!any && red > 0.5) for (const r of REPUBLICS) for (const l of r.land) coast(c, '#ff9080', l, cam, 0, 0, 3);      // one unbroken edge round the whole union
    c.globalAlpha = red; c.drawImage(g.canvas, 0, 0); c.globalAlpha = 1;
    for (const i of order) for (const l of REPUBLICS[i].land) {
      const b = broke(i), [dx, dy] = slide(i);
      if (b > 0.15) coast(c, mix(REPUBLICS[i].col, '#fff8e0', 0.55), l, cam, dx, dy); else if (i === 14 && any) coast(c, '#f09080', l, cam);
    }
    for (const l of LAKES.slice(0, 2)) { shape(c, '#1c4c6c', l, cam); coast(c, '#5c9cb0', l, cam); }

    // the cracks: fire running along the borders before they part
    const burn = clamp((now - 5000) / 1700);
    if (burn > 0 && any < 1 && turned < 0) REPUBLICS.slice(0, 14).forEach((r, i) => {
      if (broke(i) > 0.5) return;
      const p = plotted(r.land[0]), n = Math.floor(p.length * burn), from = (i * 7) % p.length, hot = (f + i) % 3;
      for (const [col, w] of [['#e84820', 3], [hot ? '#ffb040' : '#fff0b0', 1]]) for (let q = 0; q < n; q++) {
        const a = p[(from + q) % p.length], b = p[(from + q + 1) % p.length], S = v => [(v[0] - cam.x) * cam.s + W / 2, (v[1] - cam.y) * cam.s + 124];
        stroke(c, col, [S(a), S(b)], w);
      }
      for (let q = 0; q < 3; q++) { const v = p[(from + n + q * 5) % p.length], u = ((f * 2 + q * 7 + i * 3) % 14) / 14; rect(c, u < 0.5 ? '#fff0b0' : '#ff8030', (v[0] - cam.x) * cam.s + W / 2 + (q - 1) * u * 14, (v[1] - cam.y) * cam.s + 124 - u * 16, 2 - u, 2 - u); }
    });

    // names
    if (now > 4300 && now < 6700 && turned < 0) { const [x, y] = toScreen(cam, [100, 62]); print(c, 'SOVIET UNION', x, y, '#ffe080', '#4c0c1c', 2); }
    if (cam.s > 4.2 && turned < 0) REPUBLICS.forEach((r, i) => {
      if (now < 8700 + i * 120) return;
      const [x, y] = toScreen(cam, r.tag);
      if (r.at) {
        const [u, v] = toScreen(cam, r.at), [dx, dy] = slide(i), side = u > x ? 1 : -1, sx = Math.abs(u - x) < wide(r.name) / 2 ? x : x + side * (wide(r.name) / 2 + 4), sy = Math.abs(u - x) < wide(r.name) / 2 ? y + (v > y ? 10 : -3) : y + 3;
        stroke(c, '#0a0c1c', [[sx, sy], [u + dx, v + dy]], 3); stroke(c, '#f8f0d8', [[sx, sy], [u + dx, v + dy]], 1); rect(c, '#ffffff', u + dx - 1, v + dy - 1, 3, 3);
      }
      print(c, r.name, x, y, r.at ? mix(r.col, '#ffffff', 0.45) : '#ffffff');
    });
  });

  // America in gold, then the shocks
  A.live((c, f) => {
    if (turned < 0) return;
    const t = now - turned, gold = glide((t - 900) / 1100); if (gold <= 0) return;
    const hit = Math.max(0, ...[2600, 4500, 6400].map(s => t > s ? 1 - (t - s) / 900 : 0)), strong = gold * (1 - 0.16 * [2600, 4500, 6400].filter(s => t > s + 300).length);
    const dark = hit > 0 && f % 2, col = mix('#8c6830', '#ffd050', dark ? 0.15 : strong);
    for (const l of [AMERICA, ALASKA]) {
      for (let i = 4; i > 0; i--) { c.globalAlpha = 0.11 * strong * (dark ? 0.4 : 1); coast(c, '#ffd870', l, cam, 0, 0, i * 4); }
      c.globalAlpha = gold; shape(c, '#5c3c18', l, cam, 0, 2); shape(c, col, l, cam); c.globalAlpha = 1;
    }
    onto(c, () => { const u = (f * 5) % 170; c.globalAlpha = 0.5 * strong; poly(c, '#fffbe0', [[30 + u, 60], [40 + u, 60], [20 + u, 130], [10 + u, 130]]); c.globalAlpha = 1; });
    for (const l of [AMERICA, ALASKA]) coast(c, mix('#c89840', '#fffbe0', strong), l, cam);
    const shocks = [[2600, [-74, 40.7], '2001', 'TERROR', 1], [4500, [-74, 40.7], '2008', 'CRISIS', 1], [6400, [31.2, 30], '2011', 'PROTEST', 1]];
    shocks.forEach(([s, at, year, word], i) => {
      const q = t - s; if (q < 0 || (i === 0 && t > 4500)) return;
      const [x, y] = toScreen(cam, at);
      for (let j = 0; j < 3; j++) {      // rings running out from the place
        const k = ((q / 1500 + j / 3) % 1), R = 3 + k * 34; if (q / 1500 < 1 - j / 3 && q / 1500 + j / 3 < 1 && j) continue;
        for (let a = 0; a < 60; a++) if (a % 4 < 3) rect(c, k < 0.5 ? '#ff5040' : '#b83848', x + Math.cos(a / 60 * Math.PI * 2) * R, y + Math.sin(a / 60 * Math.PI * 2) * R * 0.8, 2 - k, 2 - k);
      }
      oval(c, '#7c1020', x, y, 5, 5); oval(c, '#ff5040', x, y, 4, 4); rect(c, '#fff0d0', x - 1, y - 1, 2, 2);
      const lx = i === 2 ? x + 2 : x + 44, ly = i === 2 ? y + 14 : y - 8, w = wide(word) + 10;
      if (i < 2) stroke(c, '#fff0d0', [[x + 5, y - 1], [lx - w / 2, ly + 5]], 1);
      rect(c, '#ff6050', lx - w / 2 - 1, ly - 4, w + 2, 24); rect(c, '#2c0c1c', lx - w / 2, ly - 3, w, 22);
      print(c, year, lx, ly, '#ffd870', null); print(c, word, lx, ly + 10, '#ffffff', null);
    });
  });

  let snapped = false;
  return {
    tick(t, say) {
      now = t;
      if (say.line >= 1 && turned < 0) turned = t;
      const dive = glide((t - 2700) / 1700), west = glide((t - 7000) / 1700);
      cam = between(between(WORLD, UNION, dive), WEST, west);
      if (turned >= 0) cam = between(cam, WORLD, glide((t - turned) / 1800));
      const shake = turned < 0 && t > 5000 && t < 7000 ? (t - 5000) / 900 : 0;
      A.layer.setScale(1).setPosition(Math.round(Math.sin(t * 0.9) * shake), Math.round(Math.cos(t * 1.3) * shake));
      if (!snapped && t > 6900 && turned < 0) { snapped = true; A.scene.cameras.main.flash(260, 255, 220, 180); A.scene.cameras.main.shake(420, 0.008); }
    }
  };
}
