// Real-looking fire for torches and braziers: sixteen painted flame frames
// that loop, sparks rising off them, and a soft light that flickers on
// whatever is around.

const W = 18, H = 30, FRAMES = 16;

// A smooth round light, white hot in the middle, fading to nothing.
export function lightTex(scene, key = 'light_fire', rgb = '255,150,60') {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, 128, 128), g = tex.getContext();
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${rgb},0.85)`);
  grad.addColorStop(0.3, `rgba(${rgb},0.34)`);
  grad.addColorStop(0.65, `rgba(${rgb},0.09)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  tex.refresh();
  return key;
}

// Smooth noise that repeats every `py` cells upwards, so the flames can loop.
function noise(x, y, py, salt) {
  const at = (i, j) => { const n = Math.sin(i * 127.1 + (((j % py) + py) % py) * 311.7 + salt) * 43758.5453; return n - Math.floor(n); };
  const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

// Coolest to hottest.
const HEAT = [[122, 22, 14, 150], [176, 36, 14, 225], [222, 68, 16, 255], [250, 112, 24, 255], [255, 160, 44, 255], [255, 206, 88, 255], [255, 240, 172, 255], [255, 253, 232, 255]];

// Hot gas rising: noise scrolls up through a flame shape and is coloured by its
// heat, so tongues form, tear off and die the way they do in a real fire. Each
// size is painted at its own size, so its pixels match the room's.
function flameFrames(scene, size) {
  const w = Math.round(W * size), h = Math.round(H * size);
  const keys = Array.from({ length: FRAMES }, (_, f) => `flame_${w}_${f}`);
  if (scene.textures.exists(keys[0])) return keys;
  keys.forEach((key, f) => {
    const tex = scene.textures.createCanvas(key, w, h), g = tex.getContext(), img = g.createImageData(w, h);
    const go = f / FRAMES;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const up = (h - 1 - y) / h, ny = up * 5;
      const sway = (noise(3, up * 2 - go * 4, 4, 9) - 0.5) * up * 0.4 + Math.sin((up * 1.2 - go) * Math.PI * 2) * up * 0.07;
      const across = Math.abs((x + 0.5) / w - 0.5 - sway) * 2;
      const wide = 0.8 * Math.min(1, 0.7 + up * 2.2) * (1 - up) ** 0.62;
      const n = noise(x / size / 3.6, ny - go * 6, 6, 1) * 0.65 + noise(x / size / 1.9, ny * 2 - go * 12, 12, 5) * 0.35;
      const heat = (1 - across / Math.max(0.05, wide)) * 0.8 + (n - 0.5) * (0.6 + up * 1.5) + 0.14 - up * 0.42;
      if (heat <= 0.02) continue;
      const c = HEAT[Math.min(7, Math.floor(heat * 8.6))], i = (y * w + x) * 4;
      for (let k = 0; k < 4; k++) img.data[i + k] = c[k];
    }
    g.putImageData(img, 0, 0);
    tex.refresh();
  });
  return keys;
}

// A fire standing on (x, y). `reach` is how far its light falls.
export function addFire(scene, x, y, { size = 1, reach = 46, into = null } = {}) {
  const keys = flameFrames(scene, size), anim = 'fire_' + keys[0], light = lightTex(scene);
  if (!scene.anims.exists(anim)) scene.anims.create({ key: anim, frames: keys.map(key => ({ key })), frameRate: 16, repeat: -1 });
  const add = o => { if (into) into.add(o); return o; };
  const lamp = (cy, w, h) => add(scene.add.image(x, cy, light).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(w, h));

  const spill = lamp(y - 8 * size, reach * 2, reach * 2);
  const halo = lamp(y - 9 * size, 30 * size, 36 * size);
  add(scene.add.sprite(x, y + 1, keys[0]).setOrigin(0.5, 1))
    .play({ key: anim, startFrame: Math.floor(Math.random() * FRAMES) });

  for (let i = 0; i < 5; i++) {
    const spark = add(scene.add.rectangle(x, y, 1, 1, i % 2 ? 0xffd75e : 0xff7a1a).setAlpha(0));
    scene.tweens.add({
      targets: spark,
      x: { from: x + (Math.random() - 0.5) * 5 * size, to: x + (Math.random() - 0.5) * 20 * size },
      y: { from: y - 12 * size, to: y - (30 + Math.random() * 18) * size },
      alpha: { from: 1, to: 0 },
      duration: 650 + Math.random() * 800, delay: Math.random() * 1200, repeat: -1
    });
  }

  const flicker = () => {
    const f = Math.random();
    spill.setAlpha(0.5 + f * 0.24).setDisplaySize(reach * (1.92 + f * 0.16), reach * (1.92 + f * 0.16));
    halo.setAlpha(0.55 + f * 0.35);
  };
  flicker();
  scene.time.addEvent({ delay: 85, loop: true, callback: flicker });
}
