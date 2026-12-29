// Test versions of the other chapter 16 opening shots. Only record.mjs uses them; they are not in the game.
// The backgrounds are Blender picture sheets, 12 pictures a second. The people are the game's own drawings.
const BEAT = 1000 / 12, sstep = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function reel(A, key) {
  const R = window.RIFT[key], im = A.add(A.scene.add.sprite(0, 0, 'blender_' + key, 0).setOrigin(0).setScale(2));
  im.show = f => im.setFrame(f < R.n ? Math.max(0, f) : R.intro + (f - R.intro) % (R.n - R.intro));
  return im;
}

function voyage(A) {
  const cape = reel(A, 'cape'), storm = reel(A, 'storm'), LAST = window.RIFT.storm.n;
  let out = false;
  return {
    tick(t) {
      const f = Math.floor(t / BEAT);
      if (f < LAST) { storm.show(f); return; }
      if (!out) { out = true; storm.setVisible(false); A.scene.cameras.main.flash(260, 255, 214, 160); }      // the storm breaks
      cape.show(f - LAST);
    }
  };
}

function deck(A) {
  const back = reel(A, 'deck');
  const gama = A.image(daGama(A, [0, 0, 0]), 112, 76), guide = A.image(pilot(A, [0, 0, 0]), 252, 74);
  gama.setTint(0xa09cd0, 0xe8b8b0, 0x8880b8, 0xc89898);      // night blue behind them, dawn on the side toward India
  guide.setTint(0xe0b4b4, 0xb0a8d8, 0xc49898, 0x9088c0);
  return {
    tick(t, say) {
      const rock = Math.sin(t / 900);
      back.show(Math.floor(t / BEAT));
      gama.setTexture(daGama(A, face(t, false, 0))).setPosition(Math.round(112 - 30 * (1 - ease(t / 700))), Math.round(76 + rock * 2));
      guide.setTexture(pilot(A, face(t, say.talking, 1))).setPosition(Math.round(252 + 40 * (1 - ease(t / 900))), Math.round(74 - rock * 2));
    }
  };
}

function market(A) {
  const back = reel(A, 'market');
  const boss = A.image(master(A, [0, 0, 0]), 214, 82);
  const gama = A.image(daGama(A, [0, 0, 0]), 54, 92);
  const near = A.image(A.bake('c16_market_front', W, H, c => {
    const sack = (x, y, w, h, spice, hi) => {
      blob(c, '#c8a068', [[x - w, y + h], [x - w * 0.92, y], [x - w * 0.5, y - 6], [x + w * 0.5, y - 6], [x + w * 0.92, y], [x + w, y + h]]);
      stroke(c, '#a07c4c', curve([[x - w * 0.4, y + 8], [x - w * 0.55, y + h * 0.7], [x - w * 0.5, y + h]]), 3, 1);
      oval(c, '#e8c890', x, y - 2, w * 0.82, 8);
      blob(c, spice, [[x - w * 0.7, y - 1], [x - w * 0.3, y - 14], [x, y - 19], [x + w * 0.4, y - 12], [x + w * 0.7, y - 1], [x, y + 3]]);
      const r = rnd(x);
      for (let i = 0; i < 40; i++) rect(c, r() > 0.5 ? hi : '#6a3418', x + (r() - 0.5) * w, y - 14 + r() * 14, 2, 2);
    };
    sack(16, 184, 34, 90, '#e8a820', '#ffe070');
    sack(72, 210, 28, 64, '#c43c28', '#ff8a60');
    // a porter's back, close to us
    blob(c, '#2c7a4c', [[372, 280], [380, 200], [408, 168], [446, 158], [486, 172], [496, 280]]);
    onto(c, () => {
      poly(c, '#1c5838', [[440, 150], [500, 150], [500, 280], [452, 280]]);
      for (const [x, y] of [[398, 214], [430, 190], [424, 246], [462, 224], [390, 258], [466, 182]]) for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) oval(c, '#c8f0c0', x + dx, y + dy, 2.5, 2.5);
    });
    // the head, sized to match the shoulders
    const K = 1.4, X = x => 434 + (x - 434) * K, Y = y => 178 + (y - 178) * K;
    const Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
    oval(c, '#8a5030', X(434), Y(156), 24 * K, 22 * K);
    oval(c, '#a0603c', X(409), Y(160), 5 * K, 8 * K); oval(c, '#ffd75e', X(408), Y(170), 3, 4);
    blob(c, '#24140e', Q([[414, 162], [424, 166], [434, 164], [444, 166], [456, 162], [456, 172], [446, 182], [424, 182], [414, 172]]));
    poly(c, '#8a5030', Q([[433, 150], [437, 150], [440, 162], [430, 162]]));
    stroke(c, '#5a2c18', Q([[436, 152], [440, 162], [433, 164]]), 2);
    eyes(c, X(424), X(446), Y(154), false, { look: -2 });
    stroke(c, '#24140e', Q([[415, 147], [430, 146]]), 3); stroke(c, '#24140e', Q([[439, 146], [454, 147]]), 3);
    stroke(c, '#5a241c', Q([[429, 170], [435, 169], [441, 170]]), 2);
    blob(c, '#e04850', Q([[408, 146], [412, 122], [434, 112], [458, 124], [462, 146], [436, 140]]));
    stroke(c, '#ffb0a0', curve(Q([[412, 134], [434, 122], [458, 134]])), 5);
  }, { outline: true }));
  const petals = A.live((c, f) => {
    const r = rnd(77);
    for (let i = 0; i < 40; i++) {
      const x = (r() * 520 + f * (0.8 + r())) % 520 - 20, y = (r() * 300 + f * (1.2 + r() * 1.6)) % 300 - 20;
      rect(c, ['#ffb43c', '#ff7888', '#fff0d0'][i % 3], x + Math.sin(f / 5 + i) * 4, y, (f + i) % 8 < 4 ? 3 : 1, 2);
    }
  });
  [boss, gama, near].forEach(o => o.setTint(0xfff0dc, 0xffecd0, 0xe0c0b0, 0xe8c8b0));      // low warm sun
  return {
    tick(t, say) {
      const f = Math.floor(t / BEAT), down = Math.round(140 * (1 - sstep(f / 28)));      // the view tilts down from the roofs with the Blender camera
      back.show(f);
      gama.setTexture(daGama(A, face(t, say.talking, 0))).setPosition(54, Math.round(92 + down + Math.sin(t / 700) * 1.5));
      boss.setTexture(master(A, [0, (t % 2600) < 160 ? 1 : 0, Math.floor(t / 650) % 2])).setPosition(214, 82 + down);
      near.setY(down);
      void petals;
    }
  };
}
