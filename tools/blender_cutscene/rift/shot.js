// Test version of chapter 16's rift shot. Only record.mjs uses it; it is not in the game.
// The background and heroes are the game's own drawings. The tear, the falling lights and the sparks are Blender sprites.
function rift(A) {
  A.image(A.bake('c16_rift_bg', W, H, c => {
    wash(c, ['#0c0a2c', '#231856', '#5a2e80', '#b04c8c', '#f08a78'], 0, 164);
    const r = rnd(4);
    for (let i = 0; i < 130; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#a89cd8', r() * W, r() * r() * 110, r() > 0.93 ? 2 : 1, 1);
    const dusk = ['#2c1c50', '#7a3c78', '#d0708c'];
    cloud(c, 54, 92, 1.3, dusk, 2); cloud(c, 430, 74, 1.4, dusk, 9); cloud(c, 380, 132, 0.9, dusk, 14); cloud(c, 110, 140, 0.8, dusk, 22);
    poly(c, '#24143c', curve([[-10, 166], [40, 132], [86, 146], [130, 156], [170, 166]]));
    poly(c, '#24143c', curve([[310, 166], [356, 150], [404, 134], [452, 144], [490, 166]]));
    for (const [x, y] of [[20, 150], [58, 144], [98, 154], [372, 150], [414, 144], [446, 152]]) { rect(c, '#1a0e30', x, y, 26, 18); poly(c, '#1a0e30', [[x - 5, y], [x + 13, y - 11], [x + 31, y]]); rect(c, '#ffc860', x + 8, y + 6, 3, 4); rect(c, '#ffc860', x + 17, y + 6, 3, 4); }
    for (const x of [140, 152, 330, 346]) { rect(c, '#1a0e30', x, 122, 2, 44); poly(c, '#1a0e30', [[x - 9, 130], [x + 11, 130], [x + 8, 148], [x - 6, 148]]); poly(c, '#1a0e30', [[x - 14, 164], [x + 16, 164], [x + 10, 174], [x - 8, 174]]); }
    wash(c, ['#7a3c78', '#2c1c58', '#140e34'], 166, 212);
    wash(c, ['#8a5a68', '#5a3450', '#2c1830'], 210, H);
    stroke(c, '#d8a8c0', curve([[-4, 212], [80, 208], [170, 214], [260, 209], [350, 215], [420, 209], [484, 213]]), 3);
    for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#9a6a74' : '#3c2038', r() * W, 218 + r() * 50, 2 + r() * 3, 1);
  }));
  const R = window.RIFT, BEAT = 1000 / 12, T0 = 5;      // the tear starts on beat 5
  const light = A.image(A.bake('c16_rift_light', W, H, c => {      // its light on the sky, in steps
    for (let i = 0; i < 7; i++) oval(c, ['#0a0418', '#100624', '#180a34', '#201044', '#2a1656', '#341c68', '#40247c'][i], 240, 84, 250 - i * 31, 176 - i * 21);
  })).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
  A.live((c, f) => {                                    // the shock wave running out over the water
    const k = (f - T0 - 4) / 13;
    if (k <= 0 || k >= 1) return;
    for (let i = 0; i < 2; i++) {
      const rx = 30 + 330 * k - i * 26, ry = rx * 0.17;
      if (rx < 10) continue;
      for (let a = 0; a < Math.PI; a += 0.05) { const y = 170 + Math.sin(a) * ry, x = 240 + Math.cos(a) * rx; if (y < 210) rect(c, i ? '#8a68d0' : k < 0.6 ? '#e8dcff' : '#b89cf0', x - 5 - k * 5, y, 10 + k * 10, i || k > 0.6 ? 1 : 2); }
    }
  });
  const tear = A.add(A.scene.add.sprite(R.rift.x, R.rift.y, 'blender_rift', 0).setOrigin(0).setVisible(false));
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1], lands = [33, 31, 29, 35];
  const shade = names.map((n, i) => A.add(A.scene.add.ellipse(spots[i] + 40, 216, 46, 8, 0x0c0620, 0.55).setVisible(false)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0), spots[i] - 8, 214 - HERO_FOOT).setVisible(false));
  const falling = A.add(A.scene.add.sprite(R.comet.x, R.comet.y, 'blender_comet', 0).setOrigin(0).setVisible(false));
  const cam = A.scene.cameras.main, hit = [0, 0, 0, 0];
  let shook = false;
  return {
    tick(t) {
      const b = Math.floor(t / BEAT) - T0;              // beats since the tear began: the same clock the drawings use
      tear.setVisible(b >= 0);
      if (b >= 0) tear.setFrame(b < R.rift.n ? b : R.rift.intro + (b - R.rift.intro) % (R.rift.n - R.rift.intro));
      const c = b - R.comet.first;
      falling.setVisible(c >= 0 && c < R.comet.n); if (c >= 0 && c < R.comet.n) falling.setFrame(c);
      light.setAlpha(b < 0 ? 0 : Math.min(1, b / 14) * [0.9, 1, 0.8, 1, 0.85, 0.95][b % 6] + (b === 3 || b === 4 ? 0.5 : 0));
      heroes.forEach((h, i) => {
        const a = b - lands[i];
        if (a < 0) return;
        h.setVisible(true); shade[i].setVisible(true);
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES)).setY(214 - HERO_FOOT + (a < 1 ? 4 : a < 2 ? 2 : 0));
        if (a < 1) h.setTintFill(0xfffaff); else if (a < 2) h.setTintFill(0xe8c0ff); else if (a < 4) h.setTint(0xd8a0ff); else h.clearTint();
        if (!hit[i]) { hit[i] = 1; cam.shake(140, 0.004); }
      });
      if (!shook && b >= 3) { shook = true; cam.flash(300, 200, 170, 255); cam.shake(650, 0.008); }
      zoomTo(A, 1.16 - 0.16 * ease(t / 4000), 240, 70);
    }
  };
}
