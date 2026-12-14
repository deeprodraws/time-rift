// Cutscene backgrounds, painted with rectangles so they need no image files.
// A chapter's cutscene shot picks one with "bg": "<name>".
// The visible stage is the area between the letterbox bars: y 18 .. 196.
// Characters stand on GROUND_Y.

import { W } from '../config.js';

export const GROUND_Y = 168;
const TOP = 18, BOTTOM = 196;

function sky(g, top, bottom) {
  const bands = 6, h = (GROUND_Y - TOP) / bands;
  for (let i = 0; i < bands; i++) {
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(top), Phaser.Display.Color.ValueToColor(bottom), bands - 1, i);
    g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(0, TOP + i * h, W, h + 1);
  }
}
const ground = (g, color) => g.fillStyle(color, 1).fillRect(0, GROUND_Y, W, BOTTOM - GROUND_Y);

function hills(g, color, baseY, seed) {
  g.fillStyle(color, 1);
  for (let x = -20; x < W + 20; x += 40) {
    const h = 18 + ((x * 7 + seed * 53) % 23);
    g.fillTriangle(x - 30, baseY, x + 20, baseY - h, x + 70, baseY);
  }
}

function waves(scene, layer, color, alt) {
  for (let row = 0; row < 5; row++) {
    const y = GROUND_Y - 30 + row * 12;
    const strip = scene.add.graphics();
    strip.fillStyle(row % 2 ? color : alt, 1).fillRect(-20, y, W + 40, 14);
    strip.fillStyle(0xffffff, 0.25);
    for (let x = -20 + row * 9; x < W + 20; x += 34) strip.fillRect(x, y + 2, 12, 1);
    layer.add(strip);
    scene.tweens.add({ targets: strip, x: row % 2 ? 10 : -10, duration: 1500 + row * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

function ships(scene, layer, count, tilt) {
  for (let i = 0; i < count; i++) {
    const s = scene.add.graphics();
    s.fillStyle(0x2a1a12, 1).fillRect(-14, 0, 28, 6).fillRect(-10, 6, 20, 2);
    s.fillStyle(0x5a3d24, 1).fillRect(-1, -18, 2, 18);
    s.fillStyle(0xb0303a, 1).fillRect(-9, -16, 18, 11);
    s.setPosition(W - 150 + i * 46, GROUND_Y - 26 + (i % 3) * 13).setScale(1 + (i % 3) * 0.3);
    layer.add(s);
    scene.tweens.add({ targets: s, x: s.x - 170, duration: 9000, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: s, angle: { from: -tilt, to: tilt }, duration: 700 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

const PAINT = {
  // The Heian court in Kyoto: vermilion pillars under a sunset sky.
  court(scene, layer, g) {
    sky(g, 0xf2a66a, 0xffe2a8);
    hills(g, 0xc98a7a, GROUND_Y, 1);
    g.fillStyle(0x2a2a3a, 1).fillTriangle(60, 86, 240, 40, 420, 86).fillRect(80, 84, 320, 8);
    g.fillStyle(0xe8b84a, 1).fillRect(60, 86, 360, 2);
    g.fillStyle(0xf4ecd8, 1).fillRect(96, 92, 288, GROUND_Y - 92);
    g.fillStyle(0xb0303a, 1);
    for (let x = 96; x <= 376; x += 40) g.fillRect(x, 92, 8, GROUND_Y - 92);
    ground(g, 0x7a4a2a);
    g.fillStyle(0x5a3520, 1);
    for (let x = 0; x < W; x += 24) g.fillRect(x, GROUND_Y, 1, BOTTOM - GROUND_Y);
    [[30, 120], [450, 124]].forEach(([x, y]) => {
      g.fillStyle(0x5a3d24, 1).fillRect(x - 2, y, 4, GROUND_Y - y);
      g.fillStyle(0xf2a0c0, 1).fillCircle(x, y - 6, 20).fillCircle(x - 14, y + 4, 12).fillCircle(x + 14, y + 2, 13);
    });
  },

  // A private estate (shoen): rice paddies far from the capital.
  estate(scene, layer, g) {
    sky(g, 0x7fc4ee, 0xd8f0ff);
    g.fillStyle(0xfff2b0, 1).fillCircle(390, 52, 14);
    hills(g, 0x5a9a6a, 132, 2);
    hills(g, 0x3f8f4a, 150, 5);
    g.fillStyle(0x3f7f8a, 1).fillRect(0, 138, W, GROUND_Y - 138);
    g.fillStyle(0x8fd67a, 1);
    for (let y = 142; y < GROUND_Y; y += 6) for (let x = (y % 12) / 2; x < W; x += 8) g.fillRect(x, y, 2, 3);
    g.fillStyle(0x6b5a3a, 1);
    for (let x = 0; x < W; x += 96) g.fillRect(x, 138, 3, GROUND_Y - 138);
    g.fillStyle(0xe8dcc0, 1).fillRect(40, 112, 60, 30);
    g.fillStyle(0x8a6a3a, 1).fillTriangle(30, 114, 70, 92, 110, 114);
    ground(g, 0x6b5a3a);
  },

  // Dusk on a battlefield, clan banners flying.
  battle(scene, layer, g) {
    sky(g, 0x3a1424, 0xd0503a);
    g.fillStyle(0xffd0a0, 1).fillCircle(240, GROUND_Y - 6, 26);
    hills(g, 0x2a1820, GROUND_Y, 3);
    ground(g, 0x3a2a2a);
    [[40, 0xf4f0ff], [84, 0xf4f0ff], [392, 0xb0303a], [436, 0xb0303a]].forEach(([x, c]) => {
      g.fillStyle(0x14101f, 1).fillRect(x, 96, 2, GROUND_Y - 96);
      g.fillStyle(c, 1).fillRect(x + 2, 98, 12, 30);
    });
  },

  // Kamakura: the shogun's wooden headquarters under the mountains.
  kamakura(scene, layer, g) {
    sky(g, 0x5a7fb8, 0xc4dcf4);
    hills(g, 0x6a7a9a, 130, 4);
    hills(g, 0x4a6a5a, 150, 7);
    g.fillStyle(0x6b4a2a, 1).fillRect(60, 110, 360, GROUND_Y - 110);
    g.fillStyle(0x4a321c, 1);
    for (let x = 60; x < 420; x += 12) g.fillRect(x, 110, 1, GROUND_Y - 110);
    g.fillStyle(0x2a2a3a, 1).fillTriangle(180, 100, 240, 72, 300, 100).fillRect(190, 98, 100, 6);
    g.fillStyle(0x14101f, 1).fillRect(214, 120, 52, GROUND_Y - 120);
    [[120, 0x3b5fc4], [352, 0x3b5fc4]].forEach(([x, c]) => {
      g.fillStyle(0x14101f, 1).fillRect(x, 78, 2, 60);
      g.fillStyle(c, 1).fillRect(x + 2, 80, 14, 34);
      g.fillStyle(0xf4f0ff, 1).fillTriangle(x + 4, 100, x + 9, 90, x + 14, 100);
    });
    ground(g, 0x8a7a5a);
  },

  // The Mongol fleet crossing toward Kyushu.
  sea(scene, layer, g) {
    sky(g, 0x1c2a4a, 0xd88a5a);
    waves(scene, layer, 0x1f3f7a, 0x2a52a0);
    ships(scene, layer, 6, 3);
    g.fillStyle(0x12203a, 1).fillRect(0, GROUND_Y + 28, W, BOTTOM - GROUND_Y - 28);
  },

  // The typhoon.
  storm(scene, layer, g) {
    sky(g, 0x0b0f1c, 0x2a3450);
    waves(scene, layer, 0x14284a, 0x1c3866);
    ships(scene, layer, 6, 16);
    const rain = scene.add.graphics();
    rain.fillStyle(0xc4dcf4, 0.5);
    for (let i = 0; i < 90; i++) rain.fillRect((i * 53) % (W + 60) - 30, TOP - 40 + (i * 37) % 220, 1, 7);
    layer.add(rain);
    scene.tweens.add({ targets: rain, y: 40, x: -14, duration: 260, repeat: -1 });
    scene.time.addEvent({ delay: 1700, loop: true, callback: () => scene.cameras.main.flash(120, 220, 230, 255) });
  },

  // A skyline of domes and minarets at dusk.
  city(scene, layer, g) {
    sky(g, 0x2a2f6a, 0xf2a66a);
    g.fillStyle(0xffe9b0, 1).fillCircle(380, 70, 16);
    const dome = (x, r, col) => { g.fillStyle(col, 1).fillCircle(x, GROUND_Y - 22, r).fillRect(x - r, GROUND_Y - 22, r * 2, 22); g.fillStyle(0xe8b84a, 1).fillRect(x - 1, GROUND_Y - 22 - r - 6, 2, 6); };
    const tower = (x, h, col) => { g.fillStyle(col, 1).fillRect(x, GROUND_Y - h, 5, h).fillTriangle(x - 1, GROUND_Y - h, x + 2.5, GROUND_Y - h - 12, x + 6, GROUND_Y - h); g.fillRect(x - 2, GROUND_Y - h * 0.6, 9, 2); };
    [[60, 70], [118, 96], [200, 60], [282, 100], [362, 96], [430, 66]].forEach(([x, h]) => tower(x, h, 0x3a3558));
    dome(160, 26, 0x4a456a); dome(240, 40, 0x57527a); dome(320, 26, 0x4a456a); dome(90, 16, 0x3a3558); dome(400, 16, 0x3a3558);
    g.fillStyle(0x2a2644, 1).fillRect(0, GROUND_Y - 22, W, 22);
    for (let x = 8; x < W; x += 14) g.fillStyle(0xffd27a, 1).fillRect(x, GROUND_Y - 14 - (x % 3) * 3, 2, 3);
    ground(g, 0xc9b48a);
    for (let x = 0; x < W; x += 24) g.fillStyle(0xb39c72, 1).fillRect(x, GROUND_Y + 8 + (x % 48 ? 8 : 0), 14, 1);
  },
  // An open plain under gun smoke.
  plain(scene, layer, g) {
    sky(g, 0x8a8f9a, 0xe9d7a8);
    hills(g, 0xa89a78, GROUND_Y, 3); hills(g, 0x8f8262, GROUND_Y, 7);
    ground(g, 0xbfa46a);
    for (let i = 0; i < 9; i++) {
      const puff = scene.add.graphics();
      puff.fillStyle(0xe8e4dc, 0.55).fillCircle(0, 0, 9 + (i % 3) * 4).fillCircle(10, -4, 7);
      puff.setPosition(40 + i * 50, GROUND_Y - 30 - (i % 4) * 14);
      layer.add(puff);
      scene.tweens.add({ targets: puff, x: puff.x - 40, y: puff.y - 16, alpha: 0.2, duration: 3600 + i * 300, yoyo: true, repeat: -1 });
    }
    for (let x = 30; x < W; x += 60) { g.fillStyle(0x3a3a44, 1).fillRect(x, GROUND_Y - 6, 18, 5); g.fillStyle(0x5a3d24, 1).fillCircle(x + 5, GROUND_Y + 1, 4); }
  },
  // A walled garden with a white marble tomb and its reflection.
  garden(scene, layer, g) {
    sky(g, 0x8fc7e8, 0xffe6c8);
    g.fillStyle(0xf6f3ec, 1).fillRect(190, GROUND_Y - 60, 100, 60).fillCircle(240, GROUND_Y - 66, 26).fillRect(160, GROUND_Y - 8, 160, 8);
    g.fillStyle(0xd5d0c4, 1).fillRect(270, GROUND_Y - 60, 20, 60).fillTriangle(226, GROUND_Y - 6, 240, GROUND_Y - 40, 254, GROUND_Y - 6);
    [150, 176, 300, 326].forEach(x => { g.fillStyle(0xf6f3ec, 1).fillRect(x, GROUND_Y - 78, 5, 78).fillCircle(x + 2.5, GROUND_Y - 80, 4); });
    g.fillStyle(0xe8b84a, 1).fillRect(239, GROUND_Y - 102, 2, 10);
    ground(g, 0x5d9c4b);
    g.fillStyle(0x3fb5c4, 1).fillRect(214, GROUND_Y + 2, 52, 26); g.fillStyle(0xdff7f8, 0.6).fillRect(226, GROUND_Y + 4, 28, 20);
    [40, 90, 130, 350, 390, 440].forEach(x => { g.fillStyle(0x24552f, 1).fillTriangle(x - 7, GROUND_Y + 2, x, GROUND_Y - 44, x + 7, GROUND_Y + 2); });
  },
  // Outside a great city at first light: water, far domes, open ground for a siege.
  walls(scene, layer, g) {
    sky(g, 0x4a4f8a, 0xffc890);
    g.fillStyle(0xfff0c0, 1).fillCircle(96, GROUND_Y - 34, 13);
    g.fillStyle(0x6a6a9a, 1);
    [[250, 30], [300, 46], [356, 34], [410, 26], [452, 38]].forEach(([x, r]) => { g.fillCircle(x, GROUND_Y - 34, r * 0.55).fillRect(x - r * 0.55, GROUND_Y - 34, r * 1.1, 14); });
    [[226, 56], [276, 70], [330, 62], [386, 54], [436, 64]].forEach(([x, h]) => g.fillRect(x, GROUND_Y - 22 - h * 0.6, 3, h * 0.6));
    g.fillStyle(0x3a5f9a, 1).fillRect(0, GROUND_Y - 22, W, 22);
    g.fillStyle(0xffffff, 0.22); for (let x = 6; x < W; x += 26) g.fillRect(x + (x % 3) * 4, GROUND_Y - 18 + (x % 4) * 4, 10, 1);
    ground(g, 0x9a8f5a);
    g.fillStyle(0x857a48, 1); for (let x = 0; x < W; x += 18) g.fillRect(x + (x % 5), GROUND_Y + 5 + (x % 3) * 7, 8, 1);
  },
  // A palace hall: arches, lamps and a long carpet.
  hall(scene, layer, g) {
    g.fillStyle(0x2a1a3a, 1).fillRect(0, TOP, W, GROUND_Y - TOP);
    for (let x = 0; x < W; x += 80) {
      g.fillStyle(0x3d2850, 1).fillRect(x + 10, TOP + 30, 60, GROUND_Y - TOP - 30).fillCircle(x + 40, TOP + 32, 30);
      g.fillStyle(0x1c2a5a, 1).fillRect(x + 24, TOP + 44, 32, 46).fillCircle(x + 40, TOP + 44, 16);
      g.fillStyle(0xffe9b0, 0.5).fillRect(x + 28, TOP + 50, 2, 34).fillRect(x + 39, TOP + 40, 2, 44).fillRect(x + 50, TOP + 50, 2, 34);
      g.fillStyle(0xe8b84a, 1).fillRect(x + 8, TOP + 100, 64, 2);
      g.fillStyle(0x5a3a6a, 1).fillRect(x - 5, TOP, 10, GROUND_Y - TOP); g.fillStyle(0x7a5a8a, 1).fillRect(x - 5, TOP, 3, GROUND_Y - TOP);
    }
    g.fillStyle(0x2f8f8a, 1).fillRect(0, GROUND_Y - 12, W, 12);
    for (let x = 0; x < W; x += 12) g.fillStyle(x % 24 ? 0xf0e8d8 : 0x3a6ac4, 1).fillRect(x + 2, GROUND_Y - 9, 6, 6);
    ground(g, 0x6a4a3a);
    g.fillStyle(0xa02a34, 1).fillRect(0, GROUND_Y + 6, W, 16);
    g.fillStyle(0xe8b84a, 1).fillRect(0, GROUND_Y + 6, W, 1).fillRect(0, GROUND_Y + 21, W, 1);
    for (let x = 6; x < W; x += 20) g.fillRect(x, GROUND_Y + 12, 6, 4);
  },
  // An army camp at night under the stars.
  camp(scene, layer, g) {
    sky(g, 0x0a0d24, 0x2a2f5a);
    for (let i = 0; i < 46; i++) g.fillStyle(0xffffff, 0.5 + (i % 3) * 0.2).fillRect((i * 97) % W, TOP + (i * 41) % 90, 1, 1);
    g.fillStyle(0xf4f0d8, 1).fillCircle(400, 50, 11); g.fillStyle(0x0a0d24, 1).fillCircle(395, 47, 10);
    hills(g, 0x1a1c3a, GROUND_Y, 5);
    [[50, 0x3a2a4a], [120, 0x4a2a3a], [360, 0x3a2a4a], [430, 0x4a2a3a]].forEach(([x, c]) => { g.fillStyle(c, 1).fillTriangle(x - 20, GROUND_Y, x, GROUND_Y - 30, x + 20, GROUND_Y); g.fillStyle(0xffb060, 0.8).fillRect(x - 2, GROUND_Y - 8, 4, 8); });
    ground(g, 0x3a3428);
  },
  // A limestone rock shelter over a river at dusk, with yucca on the flats (Chapter 1).
  shelter(scene, layer, g) {
    sky(g, 0x2a1f4a, 0xe89a5a);
    g.fillStyle(0xffd59a, 0.9).fillCircle(392, GROUND_Y - 30, 13);
    hills(g, 0x6a4a5a, GROUND_Y, 4); hills(g, 0x5a3e48, GROUND_Y, 9);
    // the cliff: stacked limestone bands, lit on top, with a dark hollow under the overhang
    for (let k = 0; k < 10; k++) {
      const w = 200 - Math.abs(k - 2) * 9, y = TOP + k * 15;
      g.fillStyle(k % 2 ? 0x8a7258 : 0x9c8466, 1).fillRect(0, y, w, 16);
      g.fillStyle(0xc2aa86, 1).fillRect(0, y, w - 4, 2);
      g.fillStyle(0x5a4636, 1).fillRect(w - 3, y, 3, 16);
    }
    g.fillStyle(0x3a2820, 1).fillEllipse(86, GROUND_Y - 22, 170, 66);
    g.fillStyle(0x2a1c18, 1).fillEllipse(86, GROUND_Y - 16, 140, 46);
    ground(g, 0xb08a5a);
    for (let x = 0; x < W; x += 22) g.fillStyle(0x9c7848, 1).fillRect(x + (x % 44 ? 6 : 0), GROUND_Y + 6, 10, 1);
    // the river along the front
    g.fillStyle(0x2f5a74, 1).fillRect(0, GROUND_Y + 16, W, BOTTOM - GROUND_Y - 16);
    for (let x = 4; x < W; x += 30) g.fillStyle(0x8ec0d0, 0.7).fillRect(x, GROUND_Y + 19 + (x % 60 ? 4 : 0), 10, 1);
    // yucca: spiky leaves and a tall white bloom stalk
    [236, 288, 352, 448].forEach((x, i) => {
      g.fillStyle(0x4a6a32, 1).fillTriangle(x - 7, GROUND_Y, x - 1, GROUND_Y - 9, x + 1, GROUND_Y);
      g.fillStyle(0x5f8240, 1).fillTriangle(x - 1, GROUND_Y, x + 1, GROUND_Y - 11, x + 7, GROUND_Y);
      const top = GROUND_Y - 30 - (i % 2) * 8;
      g.fillStyle(0x7a6a3a, 1).fillRect(x, top, 1, GROUND_Y - top - 6);
      g.fillStyle(0xf0ead0, 1).fillRect(x - 1, top - 6, 3, 8);
    });
  },
  // The tear in time itself.
  rift(scene, layer, g) {
    g.fillStyle(0x0b0816, 1).fillRect(0, TOP, W, BOTTOM - TOP);
    for (let i = 0; i < 80; i++) g.fillStyle([0x3a2d6a, 0x7b3fe4, 0xc9b8ff][i % 3], 1).fillRect((i * 97) % W, TOP + (i * 61) % (BOTTOM - TOP), 1, 1);
    [[150, 0x1c1236], [116, 0x2a1b52], [84, 0x3a2470], [50, 0x5a34a8]].forEach(([r, c]) => {
      g.fillStyle(c, 1).fillEllipse(W / 2, 104, r * 2.2, r * 1.05);
    });
  }
};

export const BACKDROPS = Object.keys(PAINT);

export function paintBackdrop(scene, layer, key) {
  const g = scene.add.graphics();
  layer.add(g);
  (PAINT[key] || PAINT.rift)(scene, layer, g);
  return g;
}

// Life and depth on top of a painted backdrop: drifting clouds, a flock of
// birds, dust in the light, and dark shapes close to the "camera" that slide a
// little against the scene behind them. `back` is behind the actors, `front`
// is in front of them.
export function paintAtmosphere(scene, back, front, key, n = 0) {
  const day = ['court', 'estate', 'kamakura', 'city', 'plain', 'garden', 'walls'].includes(key);
  if (day) {
    const tint = key === 'city' ? 0xffc8a8 : key === 'plain' ? 0xd8d2c4 : 0xffffff;
    for (let i = 0; i < 3; i++) {
      const c = scene.add.graphics();
      c.fillStyle(tint, 0.42).fillEllipse(0, 0, 54 + i * 14, 10).fillEllipse(-12, -5, 30, 9).fillEllipse(14, -4, 26, 8);
      c.fillStyle(0xffffff, 0.3).fillEllipse(-10, -7, 18, 4);
      c.setPosition(60 + i * 150 + (n % 2) * 40, TOP + 18 + (i * 17) % 34);
      back.addAt(c, 1);
      scene.tweens.add({ targets: c, x: c.x + 36, duration: 15000 + i * 2500, yoyo: true, repeat: -1 });
    }
  }
  if (['city', 'garden', 'estate', 'court', 'sea'].includes(key)) {
    const flock = scene.add.container(-40, TOP + 30 + (n % 3) * 10);
    for (let i = 0; i < 5; i++) {
      const b = scene.add.graphics();
      b.fillStyle(key === 'sea' ? 0xe8e8f0 : 0x2a2440, 0.9).fillRect(-3, 0, 2, 1).fillRect(-1, 1, 2, 1).fillRect(1, 0, 2, 1);
      b.setPosition(-i * 9 + (i % 2) * 3, (i % 3) * 5 - i);
      flock.add(b);
      scene.tweens.add({ targets: b, scaleY: -1, duration: 260 + i * 30, yoyo: true, repeat: -1 });
    }
    back.add(flock);
    scene.tweens.add({ targets: flock, x: W + 60, y: flock.y - 14, duration: 16000, repeat: -1, repeatDelay: 3000 });
  }
  // where feet meet the ground
  const seat = scene.add.graphics();
  seat.fillStyle(0x180c30, 0.16).fillRect(0, GROUND_Y - 3, W, 5);
  seat.fillStyle(0xffffff, 0.08).fillRect(0, GROUND_Y + 2, W, 1);
  back.add(seat);
  if (key !== 'storm') {
    for (let i = 0; i < 12; i++) {
      const m = scene.add.rectangle((i * 83 + n * 31) % W, GROUND_Y - 10 - (i * 29) % 110, 1, 1, key === 'rift' ? 0xc9b8ff : 0xfff2c8, 0.7);
      front.add(m);
      scene.tweens.add({ targets: m, x: m.x - 18, y: m.y - 22, alpha: 0, duration: 5200 + i * 380, repeat: -1, delay: i * 240 });
    }
  }
  // dark shapes near the camera
  const f = scene.add.graphics(), ink = 0x140c22;
  f.fillStyle(ink, 0.94);
  if (key === 'city') {
    f.fillRect(-16, TOP, 34, BOTTOM - TOP).fillRect(W - 18, TOP, 34, BOTTOM - TOP);
    f.fillTriangle(18, TOP, 62, TOP, 18, TOP + 46).fillTriangle(W - 18, TOP, W - 62, TOP, W - 18, TOP + 46);
    f.fillRect(40, TOP, 1, 26); f.fillStyle(0xffd27a, 1).fillRect(38, TOP + 26, 5, 7); f.fillStyle(0xfff3b8, 1).fillRect(39, TOP + 28, 3, 3);
  } else if (key === 'hall') {
    f.fillRect(-10, TOP, 30, BOTTOM - TOP).fillRect(W - 20, TOP, 30, BOTTOM - TOP).fillRect(0, TOP, W, 5);
    [70, 170, 310, 410].forEach((x, i) => { f.fillStyle(ink, 0.94).fillRect(x, TOP, 1, 14 + (i % 2) * 8); f.fillStyle(0xffd27a, 1).fillRect(x - 2, TOP + 14 + (i % 2) * 8, 5, 7); f.fillStyle(0xfff3b8, 1).fillRect(x - 1, TOP + 16 + (i % 2) * 8, 3, 3); });
  } else if (key === 'plain' || key === 'battle' || key === 'walls' || key === 'camp') {
    for (let x = -6; x < W + 6; x += 9) f.fillTriangle(x, BOTTOM, x + 4, BOTTOM - 8 - (x * 7 % 9), x + 8, BOTTOM);
    [14, 26, W - 22].forEach((x, i) => { f.fillRect(x, TOP + 30 + i * 12, 2, BOTTOM - TOP); f.fillTriangle(x - 2, TOP + 30 + i * 12, x + 1, TOP + 18 + i * 12, x + 4, TOP + 30 + i * 12); });
  } else if (key === 'garden') {
    [[-4, 30], [20, 14], [W - 22, 18], [W + 2, 34]].forEach(([x, w]) => f.fillTriangle(x - w / 2, BOTTOM, x, TOP + 6, x + w / 2, BOTTOM));
    f.fillStyle(0xe8455a, 1); for (let x = 40; x < W - 30; x += 46) f.fillRect(x, BOTTOM - 5, 2, 2);
    f.fillStyle(ink, 0.94); for (let x = 30; x < W - 20; x += 46) f.fillTriangle(x + 6, BOTTOM, x + 11, BOTTOM - 7, x + 16, BOTTOM);
  } else if (key === 'sea' || key === 'storm') {
    f.fillRect(0, BOTTOM - 10, W, 10); for (let x = 20; x < W; x += 70) f.fillRect(x, BOTTOM - 22, 4, 14);
    f.fillRect(0, BOTTOM - 18, W, 2);
  } else if (key !== 'rift') {
    // a branch leaning in from the top corner
    f.fillRect(-4, TOP + 16, 70, 3).fillRect(40, TOP + 10, 40, 2).fillRect(20, TOP + 19, 3, 16);
    const leaf = key === 'court' ? 0xf4a9c6 : key === 'kamakura' ? 0xd9532b : 0x3f8f4a;
    for (let i = 0; i < 16; i++) { f.fillStyle(i % 3 ? leaf : ink, i % 3 ? 0.95 : 0.9); f.fillCircle((i * 23) % 84 - 2, TOP + 6 + (i * 13) % 30, 5 + (i % 3) * 2); }
    f.fillStyle(ink, 0.94); f.fillRect(W - 12, TOP, 12, BOTTOM - TOP); f.fillRect(W - 22, TOP, 10, 6);
  }
  front.add(f);
  if (scene.textures.exists('vignette')) front.add(scene.add.image(0, TOP, 'vignette').setOrigin(0).setDisplaySize(W, BOTTOM - TOP));
}
