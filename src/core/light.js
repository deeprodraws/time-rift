// Warm, soft light for fires and lamps (chapters 1 to 15).
//
// The older shared 'glow' picture has five hard steps and was stretched over
// people, which gave rings and a pale fog. Here the light falls on the ground
// under everybody, and only a small halo sits on the flame itself, so faces and
// floor keep their colours. At night the dark is painted once with holes where
// the lamps are: things near a lamp show their own colours again.
//
//   lamp(S, x, y, {r, a, tint, flicker})   x, y: the flame, in map pixels
//   nightLight(S, lights, colour, alpha)   lights: [{x, y, r}], one still picture

const SOFT = 96;

// a round light with a smooth edge, for tinting
export function softKey(scene) {
  if (scene.textures.exists('light_soft')) return 'light_soft';
  const t = scene.textures.createCanvas('light_soft', SOFT, SOFT), c = t.getContext(), img = c.createImageData(SOFT, SOFT);
  for (let y = 0; y < SOFT; y++) for (let x = 0; x < SOFT; x++) {
    const d = Math.hypot(x + 0.5 - SOFT / 2, y + 0.5 - SOFT / 2) / (SOFT / 2), i = (y * SOFT + x) * 4;
    if (d >= 1) continue;
    const k = (1 - d * d) * (1 - d * d);
    img.data.set([255, 244, 222, Math.round(k * 200)], i);
  }
  c.putImageData(img, 0, 0);
  t.refresh();
  t.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return 'light_soft';
}

export function lamp(S, x, y, o = {}) {
  const key = softKey(S), r = o.r || 38, a = o.a ?? 0.17, ADD = Phaser.BlendModes.ADD;
  const pool = S.add.image(x, y + (o.drop ?? 14), key).setScale(r * 2 / SOFT, r * 1.3 / SOFT).setTint(o.tint || 0xff9a40).setAlpha(a).setBlendMode(ADD);
  const halo = S.add.image(x, y, key).setScale((o.halo || 9) * 2 / SOFT).setTint(o.tint || 0xffa040).setAlpha(0.55).setBlendMode(ADD);
  (o.under || S.shadows).add(pool);
  (o.over || S.topLayer).add(halo);
  if (o.flicker !== false) S.tweens.add({ targets: halo, alpha: 0.38, duration: 520 + (Math.round(x) % 5) * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return { pool, halo };
}

// The whole map's darkness as one small picture, stretched smoothly.
export function nightLight(S, lights, colour, alpha) {
  const Q = 4, w = Math.ceil(S.map.width / Q), h = Math.ceil(S.map.height / Q), key = 'light_night';
  if (S.textures.exists(key)) S.textures.remove(key);
  const t = S.textures.createCanvas(key, w, h), c = t.getContext(), img = c.createImageData(w, h);
  const dark = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255], warm = [255, 140, 50];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let left = 1;
    for (const l of lights) {
      const dx = (x * Q + 2 - l.x) / l.r, dy = (y * Q + 2 - l.y) / (l.r * 0.8), d = dx * dx + dy * dy;
      if (d < 1) left *= 1 - 0.85 * (1 - d) * (1 - d);
    }
    const L = 1 - left, a = alpha * left + 0.09 * L, k = 0.09 * L / a;   // k: how much of the colour is lamplight
    img.data.set([0, 1, 2].map(i => Math.round(dark[i] * (1 - k) + warm[i] * k)).concat(Math.round(a * 255)), (y * w + x) * 4);
  }
  c.putImageData(img, 0, 0);
  t.refresh();
  t.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return S.add.image(0, 0, key).setOrigin(0).setScale(Q);
}
