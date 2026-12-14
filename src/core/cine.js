// Cinematic building blocks for cutscenes: set pieces (props), effects,
// weather and colour grading. Everything is drawn in code.
//
// Props are placed with their feet at (x, GROUND_Y). Effects draw into the
// layer they are given and clean up after themselves.

import { W } from '../config.js';
import { GROUND_Y } from './backdrops.js';
import { txt } from './ui.js';
import { sfx } from './sfx.js';

const TOP = 18, BOTTOM = 196;
const INK = 0x14101f;

// Colour washes laid over the whole picture: [colour, strength].
export const GRADES = {
  night: [0x0c1040, 0.46], dusk: [0xff6a2a, 0.17], dawn: [0xffb0c8, 0.15],
  smoke: [0x4a4a50, 0.26], gold: [0xffd060, 0.13], blood: [0xa01020, 0.2], dark: [0x000000, 0.5]
};

// ---------- props ----------

const PROPS = {
  // A bronze siege gun. Faces right; "flip": true turns it round.
  cannon(s, c) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-15, -17, 32, 11);
    g.fillStyle(0x4a4a58, 1).fillRect(-14, -16, 30, 9);
    g.fillStyle(0x8a8a9c, 1).fillRect(-14, -16, 30, 2);
    g.fillStyle(0x2a2a34, 1).fillRect(13, -17, 4, 11).fillRect(-16, -17, 4, 11).fillRect(-2, -17, 2, 11);
    g.fillStyle(0x5a3d24, 1).fillRect(-20, -8, 14, 4);
    g.fillStyle(INK, 1).fillCircle(-3, -5, 7); g.fillStyle(0x7a5530, 1).fillCircle(-3, -5, 6);
    g.fillStyle(0x3a2814, 1).fillCircle(-3, -5, 2).fillRect(-9, -6, 12, 1).fillRect(-4, -11, 1, 12);
    c.add(g);
  },
  // A stone wall made of loose blocks, so that it can be knocked down.
  wall(s, c, o) {
    const w = o.w || 96, h = o.h || 84, bw = 12, bh = 7;
    c.blocks = [];
    for (let row = 0; row * bh < h; row++) {
      for (let x = -w / 2 - (row % 2 ? bw / 2 : 0); x < w / 2; x += bw) {
        const x0 = Math.max(x, -w / 2), x1 = Math.min(x + bw, w / 2);
        if (x1 - x0 < 2) continue;
        const shade = [0xb8a98c, 0xa89878, 0xc4b69a][(row + Math.floor(x / bw) * 3 + 60) % 3];
        const b = s.add.rectangle((x0 + x1) / 2, -row * bh - bh / 2, x1 - x0, bh, shade).setStrokeStyle(1, 0x6a5c44);
        c.add(b); c.blocks.push(b);
      }
    }
    // battlements
    for (let x = -w / 2; x < w / 2; x += 16) {
      const b = s.add.rectangle(x + 5, -h - 4, 10, 8, 0xb8a98c).setStrokeStyle(1, 0x6a5c44);
      c.add(b); c.blocks.push(b);
    }
  },
  tent(s, c, o) {
    const g = s.add.graphics(), col = o.color ?? 0xb0303a;
    g.fillStyle(INK, 1).fillTriangle(-25, 0, 0, -39, 25, 0);
    g.fillStyle(col, 1).fillTriangle(-23, 0, 0, -37, 23, 0);
    g.fillStyle(0xf4ecd8, 1).fillTriangle(-8, 0, 0, -37, 8, 0);
    g.fillStyle(INK, 1).fillTriangle(-4, 0, 0, -16, 4, 0);
    g.fillStyle(0xe8b84a, 1).fillRect(-1, -45, 2, 8).fillRect(1, -45, 6, 4);
    c.add(g);
  },
  banner(s, c, o) {
    const g = s.add.graphics(), col = o.color ?? 0xb0303a;
    g.fillStyle(INK, 1).fillRect(-1, -64, 3, 64);
    g.fillStyle(0xe8b84a, 1).fillRect(-2, -67, 5, 3);
    c.add(g);
    const f = s.add.graphics();
    f.fillStyle(INK, 1).fillRect(1, -63, 24, 18);
    f.fillStyle(col, 1).fillRect(2, -62, 22, 16);
    f.fillStyle(0xffffff, 0.85).fillRect(9, -57, 8, 2).fillRect(9, -53, 8, 2).fillRect(9, -57, 2, 6);
    c.add(f);
    s.tweens.add({ targets: f, scaleX: 0.86, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  },
  torch(s, c) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-1, -26, 3, 26); g.fillStyle(0x5a3d24, 1).fillRect(-3, -28, 7, 3);
    c.add(g);
    const f = s.add.graphics();
    f.fillStyle(0xff7a1a, 1).fillTriangle(-4, -28, 0, -40, 4, -28);
    f.fillStyle(0xffe27a, 1).fillTriangle(-2, -28, 0, -35, 2, -28);
    c.add(f);
    s.tweens.add({ targets: f, scaleY: 1.18, scaleX: 0.9, y: 5, duration: 170, yoyo: true, repeat: -1 });
    if (s.textures.exists('glow')) c.add(s.add.image(0, -32, 'glow').setScale(1.3).setAlpha(0.5).setTint(0xffb060));
  },
  // A domed mosque or tomb. "color" tints the stone.
  dome(s, c, o) {
    const g = s.add.graphics(), col = o.color ?? 0xf0e8d8, dk = o.dark ?? 0xc8bca4;
    g.fillStyle(INK, 1).fillRect(-31, -41, 62, 41).fillCircle(0, -42, 25);
    g.fillStyle(col, 1).fillRect(-30, -40, 60, 40).fillCircle(0, -42, 24);
    g.fillStyle(dk, 1).fillRect(14, -40, 16, 40).fillRect(-30, -40, 60, 2);
    g.fillStyle(0x3a3558, 1).fillRect(-6, -22, 12, 22).fillCircle(0, -22, 6);
    g.fillStyle(0xe8b84a, 1).fillRect(-1, -76, 2, 10).fillCircle(0, -77, 2);
    g.fillStyle(0x3fb5c4, 1).fillRect(-24, -30, 6, 10).fillRect(18, -30, 6, 10);
    c.add(g);
  },
  minaret(s, c, o) {
    const g = s.add.graphics(), h = o.h || 96;
    g.fillStyle(INK, 1).fillRect(-5, -h, 10, h);
    g.fillStyle(0xf0e8d8, 1).fillRect(-4, -h, 8, h);
    g.fillStyle(0xc8bca4, 1).fillRect(1, -h, 3, h).fillRect(-7, -h * 0.62, 14, 3).fillRect(-7, -h * 0.3, 14, 3);
    g.fillStyle(0x3a6a8a, 1).fillTriangle(-6, -h, 0, -h - 16, 6, -h);
    g.fillStyle(0xe8b84a, 1).fillRect(-1, -h - 21, 2, 6);
    c.add(g);
  },
  throne(s, c) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-17, -47, 34, 47);
    g.fillStyle(0xe8b84a, 1).fillRect(-16, -46, 32, 46);
    g.fillStyle(0xb0303a, 1).fillRect(-12, -42, 24, 28).fillRect(-14, -14, 28, 8);
    g.fillStyle(0xfff3b8, 1).fillRect(-16, -46, 32, 2).fillCircle(-14, -48, 3).fillCircle(14, -48, 3);
    g.fillStyle(0x8a6a1a, 1).fillRect(-16, -6, 32, 6);
    c.add(g);
  },
  chest(s, c) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-11, -15, 22, 15);
    g.fillStyle(0x7a5530, 1).fillRect(-10, -14, 20, 14);
    g.fillStyle(0xe8b84a, 1).fillRect(-10, -9, 20, 2).fillRect(-2, -10, 4, 5).fillRect(-8, -17, 4, 3).fillRect(1, -18, 5, 4);
    g.fillStyle(0xfff3b8, 1).fillRect(-7, -17, 1, 1).fillRect(3, -18, 1, 1);
    c.add(g);
  },
  // A European trading ship with square sails.
  ship(s, c, o) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-27, -13, 54, 13).fillRect(18, -19, 12, 8);
    g.fillStyle(0x6b4a2a, 1).fillRect(-26, -12, 52, 10).fillRect(18, -18, 10, 7);
    g.fillStyle(0x3a2814, 1).fillRect(-26, -5, 52, 3);
    g.fillStyle(INK, 1).fillRect(-11, -58, 2, 46).fillRect(9, -52, 2, 40);
    g.fillStyle(0xf4ecd8, 1).fillRect(-22, -54, 24, 16).fillRect(-20, -35, 20, 14).fillRect(1, -48, 20, 15).fillRect(3, -30, 16, 12);
    g.fillStyle(o.color ?? 0xb0303a, 1).fillRect(-12, -50, 4, 8).fillRect(-14, -47, 8, 2).fillRect(-9, -64, 8, 5);
    c.add(g);
    s.tweens.add({ targets: c, angle: { from: -2, to: 2 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  },
  // An Arab trading dhow: a deep curved hull and one great triangular sail.
  dhow(s, c, o) {
    const g = s.add.graphics(), P = pts => pts.map(([x, y]) => new Phaser.Geom.Point(x, y));
    g.fillStyle(INK, 1).fillPoints(P([[-31, -16], [-22, -9], [20, -9], [31, -21], [35, -20], [26, 0], [-22, 0]]), true);
    g.fillStyle(0x6b4a2a, 1).fillPoints(P([[-28, -13], [-21, -8], [20, -8], [31, -18], [25, -1], [-21, -1]]), true);
    g.fillStyle(0x9a7444, 1).fillRect(-21, -8, 41, 1);
    g.fillStyle(0x3a2814, 1).fillRect(-20, -4, 44, 3);
    g.fillStyle(INK, 1).fillRect(-3, -52, 2, 44);
    g.fillStyle(INK, 1).fillPoints(P([[-28, -21], [17, -65], [20, -62], [17, -11], [12, -12]]), true);
    g.fillStyle(0xf4ecd8, 1).fillPoints(P([[-25, -21], [17, -62], [15, -14]]), true);
    g.fillStyle(0xcfc3a6, 1).fillPoints(P([[5, -50], [17, -62], [15, -14], [7, -17]]), true);
    g.fillStyle(0xffffff, 0.5).fillPoints(P([[-25, -21], [17, -62], [14, -58], [-20, -22]]), true);
    g.fillStyle(o.color ?? 0xb0303a, 1).fillRect(-2, -57, 7, 4);
    c.add(g);
    s.tweens.add({ targets: c, angle: { from: -2, to: 2 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  },
  // A Chinese junk: a high stern and stiff sails ribbed with bamboo battens.
  junk(s, c, o) {
    const g = s.add.graphics(), P = pts => pts.map(([x, y]) => new Phaser.Geom.Point(x, y));
    g.fillStyle(INK, 1).fillPoints(P([[-31, -13], [-24, -9], [17, -9], [21, -24], [33, -24], [27, 0], [-24, 0]]), true);
    g.fillStyle(0x7a4a2a, 1).fillPoints(P([[-28, -11], [-23, -8], [18, -8], [22, -22], [31, -22], [26, -1], [-23, -1]]), true);
    g.fillStyle(0xa8703c, 1).fillRect(-23, -8, 41, 1).fillRect(22, -22, 9, 1);
    g.fillStyle(0x3a2814, 1).fillRect(-22, -4, 47, 3);
    g.fillStyle(0xffd27a, 1).fillRect(25, -17, 3, 3);
    g.fillStyle(INK, 1).fillRect(-11, -58, 2, 50).fillRect(9, -48, 2, 40);
    const sail = (x, y, w, h) => {
      g.fillStyle(INK, 1).fillRect(x - 1, y - 1, w + 2, h + 2);
      g.fillStyle(o.color ?? 0xb8553a, 1).fillRect(x, y, w, h);
      g.fillStyle(0xe08a5a, 1).fillRect(x, y, 5, h);
      g.fillStyle(0x000000, 0.22).fillRect(x + w - 6, y, 6, h);
      g.fillStyle(0x6a2c20, 1); for (let k = 5; k < h; k += 6) g.fillRect(x, y + k, w, 1);
    };
    sail(-23, -54, 25, 37); sail(3, -45, 18, 28);
    g.fillStyle(0xe8b84a, 1).fillRect(-10, -63, 7, 4);
    c.add(g);
    if (s.textures.exists('glow')) c.add(s.add.image(26, -16, 'glow').setScale(0.7).setAlpha(0.45).setTint(0xffb060));
    s.tweens.add({ targets: c, angle: { from: -2, to: 2 }, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  },
  crate(s, c) {
    const g = s.add.graphics();
    g.fillStyle(INK, 1).fillRect(-9, -15, 18, 15);
    g.fillStyle(0x9a7444, 1).fillRect(-8, -14, 16, 14);
    g.fillStyle(0x6b4a2a, 1).fillRect(-8, -14, 16, 2).fillRect(-8, -2, 16, 2).fillRect(-1, -14, 2, 14);
    c.add(g);
  },
  // Bolts of cloth and sacks: trade goods.
  goods(s, c) {
    const g = s.add.graphics();
    [[-12, 0xb0303a], [-4, 0x3b5fc4], [4, 0xe8b84a]].forEach(([x, col]) => {
      g.fillStyle(INK, 1).fillRect(x - 1, -11, 9, 11); g.fillStyle(col, 1).fillRect(x, -10, 7, 10);
      g.fillStyle(0xffffff, 0.3).fillRect(x, -10, 7, 2);
    });
    g.fillStyle(INK, 1).fillCircle(-2, -15, 6); g.fillStyle(0xd8c8a0, 1).fillCircle(-2, -15, 5);
    c.add(g);
  },
  // The tear in time. Starts closed; the "rift" beat opens it.
  rift(s, c, o) {
    const g = s.add.graphics();
    const pts = [[0, -52], [9, -30], [4, -14], [13, 4], [3, 26], [0, 50], [-5, 24], [-12, 6], [-3, -12], [-10, -32]];
    const poly = k => pts.map(([x, y]) => new Phaser.Geom.Point(x * k, y));
    g.fillStyle(0x7b3fe4, 0.5).fillPoints(poly(2.2), true);
    g.fillStyle(0xc9b8ff, 0.9).fillPoints(poly(1.3), true);
    g.fillStyle(0xffffff, 1).fillPoints(poly(0.6), true);
    c.add(g);
    if (s.textures.exists('glow')) c.addAt(s.add.image(0, 0, 'glow').setScale(3.4).setAlpha(0.55).setTint(0x9a6aff), 0);
    if (!o.open) c.setScale(0.02, 1).setAlpha(0);
    c.isRift = true;
  }
};

export function makeProp(scene, o) {
  const c = scene.add.container(o.x, o.y ?? GROUND_Y);
  (PROPS[o.kind] || PROPS.crate)(scene, c, o);
  const sc = o.scale ?? 1;
  if (!c.isRift) c.setScale(o.flip ? -sc : sc, sc);
  if (o.alpha != null) c.setAlpha(o.alpha);
  if (o.hidden) c.setVisible(false);
  return c;
}

// ---------- effects ----------

export function puff(scene, layer, x, y, o = {}) {
  const n = o.n ?? 3;
  for (let i = 0; i < n; i++) {
    const p = scene.add.circle(x + (i - n / 2) * 5, y, 4 + (i % 3) * 2, o.color ?? 0xe8e4dc, o.alpha ?? 0.8);
    layer.add(p);
    scene.tweens.add({
      targets: p, x: p.x + (o.dx ?? 0) + (i - n / 2) * 6, y: y - 14 - i * 5, scale: 2.2, alpha: 0,
      duration: (o.dur ?? 900) + i * 160, ease: 'Quad.easeOut', onComplete: () => p.destroy()
    });
  }
}

export function boom(scene, layer, x, y, size = 1) {
  sfx.play('boom');
  const f = scene.add.circle(x, y, 6 * size, 0xffffff, 1);
  const r = scene.add.circle(x, y, 9 * size, 0xff8a2a, 0.9);
  layer.add([r, f]);
  scene.tweens.add({ targets: f, scale: 2.6, alpha: 0, duration: 220, onComplete: () => f.destroy() });
  scene.tweens.add({ targets: r, scale: 3.2, alpha: 0, duration: 420, ease: 'Quad.easeOut', onComplete: () => r.destroy() });
  for (let i = 0; i < 9; i++) {
    const d = scene.add.rectangle(x, y, 2 + (i % 2), 2 + (i % 3), [0x3a2a2a, 0xb8a98c, 0xff8a2a][i % 3]);
    layer.add(d);
    const a = (i / 9) * Math.PI * 2, far = (18 + (i % 4) * 9) * size;
    scene.tweens.add({ targets: d, x: x + Math.cos(a) * far, duration: 620, ease: 'Quad.easeOut' });
    scene.tweens.add({
      targets: d, y: { from: y, to: y - Math.abs(Math.sin(a)) * far - 8 }, duration: 280, ease: 'Quad.easeOut', yoyo: true,
      onComplete: () => scene.tweens.add({ targets: d, alpha: 0, duration: 200, onComplete: () => d.destroy() })
    });
  }
  puff(scene, layer, x, y - 4, { n: 4, color: 0x5a5560, alpha: 0.75, dur: 1300 });
}

// A cannonball flying in an arc. Calls onHit when it lands.
export function shot(scene, layer, from, to, o = {}) {
  sfx.play('boom');
  const fl = scene.add.circle(from[0], from[1], 7, 0xfff3b8, 1);
  layer.add(fl);
  scene.tweens.add({ targets: fl, scale: 2, alpha: 0, duration: 160, onComplete: () => fl.destroy() });
  puff(scene, layer, from[0], from[1], { n: 3, dx: to[0] > from[0] ? 10 : -10 });
  const ball = scene.add.circle(from[0], from[1], 2.5, INK);
  layer.add(ball);
  const arc = o.arc ?? 26, st = { t: 0 };
  scene.tweens.add({
    targets: st, t: 1, duration: o.dur ?? 520, ease: 'Linear',
    onUpdate: () => {
      ball.x = from[0] + (to[0] - from[0]) * st.t;
      ball.y = from[1] + (to[1] - from[1]) * st.t - Math.sin(st.t * Math.PI) * arc;
    },
    onComplete: () => { ball.destroy(); if (o.onHit) o.onHit(); }
  });
}

// A musket going off: a spark and a little smoke.
export function crack(scene, layer, x, y, dir = 1) {
  sfx.play('crack');
  const fl = scene.add.rectangle(x + dir * 4, y, 7, 3, 0xfff3b8);
  layer.add(fl);
  scene.tweens.add({ targets: fl, scaleX: 2.4, alpha: 0, duration: 130, onComplete: () => fl.destroy() });
  puff(scene, layer, x + dir * 8, y, { n: 2, dx: dir * 12, dur: 700 });
}

// A thought bubble over a head: "!", "?", "...", or any short word.
export function emote(scene, layer, x, y, mark = '!') {
  const c = scene.add.container(x, y);
  const t = txt(scene, 0, -1, mark, { ox: 0.5, oy: 0.5, color: mark === '!' ? '#d6432e' : '#2a2440' });
  const w = Math.max(13, t.width + 8);
  const g = scene.add.graphics();
  g.fillStyle(INK, 1).fillRoundedRect(-w / 2 - 1, -10, w + 2, 19, 5).fillTriangle(-4, 8, 0, 14, 4, 8);
  g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -9, w, 17, 4).fillTriangle(-3, 7, 0, 12, 3, 7);
  c.add([g, t]);
  layer.add(c);
  c.setScale(0);
  scene.tweens.add({ targets: c, scale: 1, y: y - 3, duration: 160, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: c, alpha: 0, y: y - 9, delay: 1300, duration: 250, onComplete: () => c.destroy() });
  sfx.play(mark === '!' ? 'alert' : 'select');
}

export function sparkle(scene, layer, x, y, color = 0xfff3b8) {
  for (let i = 0; i < 10; i++) {
    const p = scene.add.rectangle(x, y, 2, 2, i % 2 ? color : 0xffffff);
    layer.add(p);
    const a = (i / 10) * Math.PI * 2, far = 16 + (i % 3) * 9;
    scene.tweens.add({ targets: p, x: x + Math.cos(a) * far, y: y + Math.sin(a) * far, alpha: 0, angle: 180, duration: 620 + i * 30, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
  }
}

// Things falling or blowing through the whole shot.
export function weather(scene, layer, kind) {
  const defs = {
    embers: { n: 22, col: [0xff8a2a, 0xffd27a], w: 1, h: 1, dx: 26, dy: -70, dur: 3200, a: 0.9 },
    petals: { n: 18, col: [0xf4a9c6, 0xffd6e6], w: 2, h: 1, dx: -50, dy: 80, dur: 5200, a: 0.9 },
    sand: { n: 20, col: [0xe9d7a8, 0xfff2c8], w: 9, h: 1, dx: -150, dy: 6, dur: 1500, a: 0.45 },
    rain: { n: 44, col: [0xc4dcf4], w: 1, h: 6, dx: -18, dy: 120, dur: 520, a: 0.5 },
    ash: { n: 22, col: [0x8a8a92, 0xc4c4cc], w: 1, h: 1, dx: -20, dy: 60, dur: 4600, a: 0.8 },
    stars: { n: 26, col: [0xffffff, 0xc9b8ff], w: 1, h: 1, dx: 0, dy: 0, dur: 1400, a: 0.9, twinkle: true }
  };
  const d = defs[kind];
  if (!d) return;
  for (let i = 0; i < d.n; i++) {
    const x = (i * 97 + 31) % (W + 60) - 30;
    const y = d.twinkle ? TOP + (i * 53) % 70 : d.dy < 0 ? BOTTOM - (i * 37) % 70 : TOP - 10 + (i * 41) % (d.dy > 100 ? 60 : 150);
    const p = scene.add.rectangle(x, y, d.w, d.h, d.col[i % d.col.length], d.a);
    layer.add(p);
    if (d.twinkle) scene.tweens.add({ targets: p, alpha: 0.15, duration: d.dur + i * 90, yoyo: true, repeat: -1 });
    else scene.tweens.add({ targets: p, x: x + d.dx, y: y + d.dy, alpha: d.dy > 100 ? d.a : 0, duration: d.dur + (i % 7) * d.dur * 0.09, repeat: -1, delay: (i * 131) % d.dur });
  }
}

// Speed lines for the close-up band.
export function speedLines(scene, layer, y0, y1, color) {
  for (let i = 0; i < 16; i++) {
    const y = y0 + 3 + ((i * 29) % (y1 - y0 - 6));
    const l = scene.add.rectangle(W + 40 + (i * 61) % 200, y, 40 + (i % 4) * 26, 1 + (i % 2), color, 0.55);
    layer.add(l);
    scene.tweens.add({ targets: l, x: -120, duration: 420 + (i % 5) * 110, repeat: -1, delay: i * 40 });
  }
}
