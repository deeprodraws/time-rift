// Chapter 30, shot 3: Paris, 2016. The tower at dusk and a street of flags, then a
// delegate inside who sees a purple light, the glass roof breaking over our heads,
// and the heroes dropping into the hall.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, landing } from './smoke.js';
import { W, H, talkFace, riftTear, heroParty } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { reel, look, rays, bloom, little, clamp, glide, span } from './ch30reel.js';
import { flag, flagpole, tower, sparkle, mansion, hall } from './ch30paris.js';
import { watcher, modern } from './ch30people.js';

const DUSK = ['#3c2c6c', '#8c4c88', '#e0786c', '#ffc070', '#ffe8a8'], STONE = ['#d8a88c', '#a87074', '#545078', '#f0cca8', '#ffe090'];

// ---------------------------------------------------------------- scene 0: the river at dusk

const WIDE = 640;                // the street picture is wider than the screen, for the camera to glide along
const skyline = A => A.bake('c30s_sky', W, H, c => {
  wash(c, DUSK, 0, 178);
  const warm = ['#8c4c80', '#e88878', '#ffd0a0'];
  cloud(c, 80, 60, 1.3, warm, 4); cloud(c, 400, 44, 1.1, warm, 9); cloud(c, 250, 96, 0.8, warm, 15); cloud(c, 450, 108, 0.9, warm, 22);
  bloom(c, 330, 160, 130, 70, '#fff0b0', 0.09, 7); oval(c, '#fff4c8', 330, 158, 15, 15);
});
const far = A => A.bake('c30s_far', WIDE, H, c => {
  for (let i = 0; i < 17; i++) mansion(c, i * 40 - 10, 190, 40, 34 + (i * 37) % 18, i + 3, ['#b87c84', '#945c78', '#5c4878', '#d09c90', '#ffd080'], 0.35);
  tower(c, 196, 184, 166, ['#5c2c44', '#b87840', '#ffd078'], 1);
});
const bank = A => A.bake('c30s_bank', WIDE, H, c => {
  // the glass hall by the river, lit from inside
  const gx = 350, gw = 210;
  bloom(c, gx + gw / 2, 150, 170, 80, '#ffd890', 0.05);
  layer(c, g => {
    const roof = curve([[gx, 142], [gx + 24, 104], [gx + gw / 2, 82], [gx + gw - 24, 104], [gx + gw, 142]]); poly(g, '#ffd890', [...roof, [gx + gw, 190], [gx, 190]]);
    onto(g, () => {
      for (let y = 80; y < 190; y++) { g.globalAlpha = 0.5 * clamp((142 - y) / 60); rect(g, '#7c5c9c', gx, y, gw, 1); } g.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const x = gx + 10 + i * 17; oval(g, '#c07850', x, 178, 4, 4); rect(g, '#8c4c48', x - 5, 181, 10, 12); }
      for (let i = 0; i <= 14; i++) stroke(g, '#5c3858', [[gx + i * 15, 190], [gx + i * 15, 142], [gx + gw / 2 + (i - 7) * 10, 80]], i % 2 ? 1 : 2);
      for (const y of [110, 126, 142, 160]) stroke(g, '#5c3858', [[gx, y], [gx + gw, y]], y === 142 ? 4 : 1);
    });
    stroke(g, '#8c5c70', roof, 4); stroke(g, '#ffe8b8', roof.map(([x, y]) => [x, y - 1]), 1);
    rect(g, '#6c3c50', gx + gw / 2 - 18, 152, 36, 38); rect(g, '#fff4c8', gx + gw / 2 - 14, 156, 28, 34); rect(g, '#c08850', gx + gw / 2 - 1, 156, 2, 34);
  }, '#2c1430', WIDE, H);
  for (const [x, w, h, s] of [[-14, 62, 92, 41], [50, 48, 82, 12], [566, 50, 88, 23], [616, 60, 96, 31]]) layer(c, g => mansion(g, x, 190, w, h, s, STONE, 0.55), '#2c1430', WIDE, H);
  // quay wall and street
  rect(c, '#7c5468', 0, 188, WIDE, 10); rect(c, '#e8b898', 0, 188, WIDE, 2); for (let y = 191; y < 198; y += 4) for (let x = (y % 8) * 2; x < WIDE; x += 16) rect(c, '#5c3854', x, y, 1, 3);
  for (let y = 198; y < H; y++) rect(c, mix('#5c4878', '#2c2450', (y - 198) / 72), 0, y, WIDE, 1);
});

// ---------------------------------------------------------------- scene 2: looking straight up

const EYE = [240, 96];
const roofUp = A => A.bake('c30s_roof', W, H, c => {
  wash(c, ['#3c2c74', '#8c4c90', '#d8707c'], 0, H);
  cloud(c, 130, 60, 1, ['#643c84', '#b4648c', '#f0a898'], 3); cloud(c, 370, 130, 1.2, ['#643c84', '#b4648c', '#f0a898'], 8); cloud(c, 300, 30, 0.7, ['#643c84', '#b4648c', '#f0a898'], 5);
});
const RIBS = 16, ring = (R, i) => { const a = i / RIBS * Math.PI * 2 + 0.1; return [EYE[0] + Math.cos(a) * R * 1.25, EYE[1] + Math.sin(a) * R]; };
const steel = A => A.bake('c30s_steel', W, H, c => {
  for (const R of [60, 104, 156, 220]) { const p = []; for (let i = 0; i <= 48; i++) p.push(ring(R, i / 3)); stroke(c, '#281838', p, R / 18 + 2); stroke(c, '#a87c98', p.map(([x, y]) => [x - 1, y - 1]), 1); }
  for (let i = 0; i < RIBS; i++) { stroke(c, '#281838', [ring(58, i), ring(340, i)], 4, 15); stroke(c, '#9c7090', [ring(58, i), ring(340, i)].map(([x, y]) => [x - 1, y - 1]), 1, 3); }
  // the top of the walls, all round us, with lamps
  const out = []; for (let i = 0; i <= 64; i++) out.push(ring(212 + (i % 2) * 5, i / 4));
  c.save(); c.beginPath(); c.rect(0, 0, W, H); out.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip('evenodd'); rect(c, '#341c40', 0, 0, W, H); for (let i = 0; i < 32; i++) { const [x, y] = ring(226, i / 2); oval(c, '#ffd890', x, y, 4, 4); oval(c, '#fff8d8', x, y, 2, 2); } c.restore();
  stroke(c, '#c89068', out, 3);
});
const PANES = (() => {                 // every pane of glass, with a path of its own when it breaks
  const r = rnd(31), out = [];
  for (const [a, b] of [[0, 60], [60, 104], [104, 156], [156, 220]]) for (let i = 0; i < RIBS; i++) { const p = a ? [ring(a, i), ring(b, i), ring(b, i + 1), ring(a, i + 1)] : [EYE, ring(b, i), ring(b, i + 1)], m = [0, 1].map(k => p.reduce((s, q) => s + q[k], 0) / p.length); for (let j = 0; j < p.length; j++) out.push({ p: [m, p[j], p[(j + 1) % p.length]], m, at: Math.hypot(m[0] - EYE[0], m[1] - EYE[1]) * 2.4 + r() * 130, spin: (r() - 0.5) * 7, fly: 1.2 + r() * 2.4, tone: r() }); }
  return out;
})();

// ---------------------------------------------------------------- the shot

const CROWD = [['p', { suit: 1, do: 'short', hair: '#2c1c20', skin: '#d8a078', coat: '#34384c', act: 'stand' }, 1, -20, 128], ['q', { suit: 1, do: 'bun', hair: '#5c3020', skin: '#f0c8a4', coat: '#8c3c58', act: 'stand' }, 1, 26, 134], ['r', { hat: 'wrap', hatCol: '#e8a830', hair: '#1c1018', skin: '#7c4c34', coat: '#2c7c74', act: 'stand' }, -1, 360, 134], ['s', { suit: 1, do: 'short', hair: '#c8c0cc', skin: '#e8b898', coat: '#3c5484', tie: '#e0a030', act: 'stand' }, -1, 408, 128]];

export function summit(A) {
  const R = reel(A);
  const shadows = [];
  let line = -1, shook = false, broke = false;

  // scene 0
  R.img(0, skyline(A));
  const fars = R.img(0, far(A)); let sx = 0;
  R.live(0, (c, f) => { sparkle(c, f, 196 + fars.x, 184, 166); for (let i = 0; i < 7; i++) { const x = ((i * 83 + f * (1.3 + i * 0.1)) % 560) - 40, y = 50 + (i * 29) % 46 + Math.sin(f / 7 + i) * 3, u = Math.sin(f / 1.6 + i * 2) * 3; stroke(c, '#4c2850', [[x - 5, y - u], [x, y], [x + 5, y - u]], 1); } });
  const banks = R.img(0, bank(A));
  R.live(0, (c, f) => {
    for (let i = 0; i < 42; i++) { const y = 200 + (i * 13) % 70, x = ((i * 71 + sx * 1.1 + f * (i % 2 ? 0.7 : -0.5)) % 520 + 520) % 520 - 20; rect(c, ['#ffd890', '#e88c78', '#8c70a8', '#ffc070'][i % 4], x, y, 5 + (y - 198) / 3, 1); }
    for (let i = 0; i < 22; i++) little(c, 14 + i * 30 + sx + Math.sin(i) * 9 + (i % 2 ? 1 : -1) * ((f * 0.5) % 30), 191, 0.72, f, i, { dark: 0.2, night: '#5c2c50' });
    for (let i = 0; i < 12; i++) { const x = -60 + i * 78 + sx * 1.9; if (x > -90 && x < W + 10) flagpole(c, f, x, 262, 168 + (i % 2) * 12, 52, 32, i); }
  });

  // scene 1
  R.img(1, () => hall(A, 'dusk', DUSK));
  R.live(1, (c, f, t) => {
    for (let i = 0; i < 10; i++) { const s = i < 5 ? -1 : 1, k = i % 5, z = 1 + k * 0.5; flagpole(c, f, 240 + s * 225 / z, 138 + 100 / z, 130 / z, 34 / z, 21 / z, i * 5 + 2, { dir: -s }); }
    for (let i = 0; i < 16; i++) little(c, 150 + i * 12 + (i % 3) * 4, 172 + (i % 4) * 5, 0.9 + (i % 4) * 0.12, f, i, { still: 1, back: i % 2 });
    const p = glide(span(t, 1300, 2600)); if (p > 0) { c.globalAlpha = 0.42 * p; rect(c, '#3c1470', 0, 0, W, H); c.globalAlpha = 1; rays(c, f, 400, -30, 8, 420, '#c090ff', 0.2 * p, Math.PI * 0.45, Math.PI * 0.95); if (f % 9 < 2 && t < 2600) { c.globalAlpha = 0.35; rect(c, '#0c0420', 0, 0, W, H); c.globalAlpha = 1; } }
  });
  const her = R.img(1, () => watcher(A, [0, 0], 0), 70, 34);
  R.live(1, (c, f, t) => { const p = glide(span(t, 1300, 2600)); for (let i = 0; i < 26 * p; i++) { const x = (i * 53 + Math.sin(f / 6 + i) * 12) % W, y = (H - (f * (1.5 + i % 3) + i * 37) % H); poly(c, i % 3 ? '#c8a0ff' : '#fff0c0', [[x, y - 3], [x + 2, y], [x, y + 3], [x - 2, y]]); } });

  // scene 2
  R.img(2, () => roofUp(A));
  const open = t => glide(span(t, 750, 2100));
  R.live(2, (c, f, t) => { const k = open(t); bloom(c, ...EYE, 220 * k, 150 * k, '#a060ff', 0.1, 7); rays(c, f, ...EYE, 18, 400, '#d0a8ff', 0.26 * k); riftTear(c, f, ...EYE, k * 1.45); });
  R.img(2, () => steel(A));
  R.live(2, (c, f, t) => {
    for (const q of PANES) {
      const u = (t - 700 - q.at) / 900; if (u > 1.3) continue;
      const cold = u < 0; if (cold) { c.globalAlpha = 0.16 + q.tone * 0.12; poly(c, q.tone > 0.5 ? '#ffd8c0' : '#a8b0f0', q.p); c.globalAlpha = 1; if (t > 250 && q.at < (t - 250) * 1.1) for (const p of q.p.slice(1)) stroke(c, '#fff4ff', [q.m, p], 1); continue; }
      const s = 1 + u * q.fly, a = q.spin * u, X = EYE[0] + (q.m[0] - EYE[0]) * (1 + u * 1.5), Y = EYE[1] + (q.m[1] - EYE[1]) * (1 + u * 1.5) + u * u * 50, pts = q.p.map(([x, y]) => { const dx = (x - q.m[0]) * s * 0.7, dy = (y - q.m[1]) * s * 0.7 * Math.cos(a * 1.4); return [X + dx * Math.cos(a) - dy * Math.sin(a), Y + dx * Math.sin(a) + dy * Math.cos(a)]; });
      poly(c, mix('#8c70d8', '#f4ecff', 0.5 + 0.5 * Math.sin(a * 3 + q.tone * 6)), pts); stroke(c, '#ffffff', [pts[0], pts[1]], 1); stroke(c, '#4c2c84', [pts[1], pts[2]], 1);
    }
    for (let i = 0; i < 9; i++) {          // flags and faces at the edge, leaning in over us
      const a = i / 9 * Math.PI * 2 + 0.5, x = EYE[0] + Math.cos(a) * 262, y = 118 + Math.sin(a) * 148, tx = EYE[0] + Math.cos(a) * 158, ty = 108 + Math.sin(a) * 84;
      stroke(c, '#180c24', [[x, y], [tx, ty]], 7, 4); stroke(c, '#c8a860', [[x, y], [tx, ty]], 4, 2); if (Math.sin(a) < 0.75) flag(c, f, tx, ty, 34, 22, i * 5 + 1, { dir: Math.cos(a) > 0 ? -1 : 1, dark: 0.18, sag: 0.2 });
    }
  });

  // scene 3
  R.img(3, () => hall(A, 'rift', ['#24145c', '#5c2c90', '#a858b0', '#e89cc0']));
  R.live(3, (c, f) => {
    c.globalAlpha = 0.3; rect(c, '#2c1060', 0, 0, W, H); c.globalAlpha = 1;
    bloom(c, 240, 66, 220, 110, '#a868ff', 0.09, 7); rays(c, f, 240, 66, 14, 380, '#d8b8ff', 0.2); riftTear(c, f, 240, 66, 1); bloom(c, 240, 218, 190, 24, '#d8b0ff', 0.08);
    for (let i = 0; i < 10; i++) { const s = i < 5 ? -1 : 1, z = 1 + (i % 5) * 0.5; flagpole(c, f * 1.6, 240 + s * 225 / z, 138 + 100 / z, 130 / z, 34 / z, 21 / z, i * 5 + 2, { dir: -s }); }
  });
  const folk = CROWD.map(([n, o, dir, x, y]) => ({ n, o, dir, im: R.img(3, () => modern(A, 's' + n, o, dir, 0, '#e0c0ff'), x, y) })), step = { scene: A.scene, layer: A.layer, bake: A.bake, add: o => A.add(o), image: (k, x, y) => R.img(3, k, x, y) };
  const party = heroParty({ ...step, add: o => { o.setVisible(false); shadows.push(o); return A.add(o); } }, { light: '#e8d0ff', ground: 212, land: 500 });
  R.live(3, (c, f, t) => {
    for (let i = 0; i < 4; i++) landing(c, (t - 930 - i * 190) / 800, [136, 208, 304, 376][i], 214, { w: 40, cols: ['#5c3c8c', '#9070c0', '#c8b0ec', '#f4ecff'] });
    const r = rnd(9); for (let i = 0; i < 34; i++) { const x = (r() * W + Math.sin(f / 5 + i) * 10) % W, y = (r() * H + f * (2 + r() * 2)) % H, s = 2 + r() * 2; poly(c, i % 3 ? '#e8dcff' : '#a890f0', [[x - s, y], [x, y - s * Math.cos(f / 2 + i)], [x + s, y], [x, y + s]]); }
  });

  return {
    tick(t, say) {
      if (say.line >= 1 && line < 0) { line = t; if (R.on < 2 && R.cut(2, t)) A.scene.cameras.main.flash(260, 200, 160, 255); }
      if (R.on === 0 && t > 4300) R.cut(1, t);
      if (R.on === 2 && t - R.since > 2700 && R.cut(3, t)) A.scene.cameras.main.flash(260, 220, 190, 255);
      shadows.forEach(o => o.setVisible(R.on === 3));
      R.now = t; const s = t - R.since;
      if (R.on === 0) {
        const g = glide(s / 4300), push = glide(span(s, 2900, 4300)); sx = Math.round(-150 * g); fars.setX(Math.round(sx * 0.45)); banks.setX(sx); look(A, 1 + 0.9 * push * push, 305, 172);
      } else if (R.on === 1) {
        const glow = s < 1300 ? 0 : s < 1750 ? 1 : s < 2300 ? 2 : 3, blink = talkFace(s, false, 1)[1];
        her.setTexture(watcher(A, [glow > 1 ? 1 : 0, glow ? 0 : blink], glow, glow ? { light: '#d8a8ff', tint: ['#6c30c0', 0.07 * glow] } : {})).setPosition(150 - Math.round(22 * glide(s / 5000)), 34 + Math.round(Math.sin(s / 520) * 1.6) - (glow ? 3 : 0));
        look(A, 1 + 0.2 * glide(s / 4200), 246, 92, glow && s < 2500 ? Math.sin(s) * 1.5 : 0, 0);
      } else if (R.on === 2) {
        const q = s > 700 ? Math.max(0, 1 - (s - 700) / 900) : 0; look(A, 1.02 + 0.22 * glide(s / 2800), ...EYE, Math.sin(s) * 7 * q, Math.cos(s * 1.4) * 5 * q);
        if (!broke && s > 700) { broke = true; A.scene.cameras.main.flash(220, 255, 240, 255); A.scene.cameras.main.shake(700, 0.01); }
      } else {
        party.tick(s); folk.forEach((m, i) => m.im.setTexture(modern(A, 's' + m.n, m.o, m.dir, (Math.floor(s / 110) + i * 3) % 8, '#e0c0ff')));
        const q = s > 900 && s < 1700 ? (1700 - s) / 800 : 0; look(A, 1.16 - 0.14 * glide(s / 1600) + 0.06 * glide((s - 2000) / 6000), 240, 140, Math.sin(s) * 4 * q, Math.cos(s * 1.2) * 4 * q);
        if (!shook && s > 900) { shook = true; A.scene.cameras.main.shake(500, 0.006); }
      }
    }
  };
}
