// Real-looking fire for torches and braziers: eight painted flame frames that
// lick and sway, sparks rising off them, and a soft light that flickers on
// whatever is around.

const W = 18, H = 28, FRAMES = 8;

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

function flameFrames(scene) {
  const keys = Array.from({ length: FRAMES }, (_, f) => `flame_${f}`);
  if (scene.textures.exists(keys[0])) return keys;
  keys.forEach((key, f) => {
    const tex = scene.textures.createCanvas(key, W, H), g = tex.getContext();
    const p = f / FRAMES * Math.PI * 2;
    const tall = 21 + 2.5 * Math.sin(p + 1) + 1.5 * Math.sin(2 * p);
    const sway = row => (Math.sin(p - row * 0.42) + 0.5 * Math.sin(2 * p - row * 0.8)) * (row / tall) * 2.6;
    // each layer is narrower, shorter and hotter than the one behind it
    for (const [color, width, reach] of [['#b3260c', 1, 1], ['#ff6a12', 0.78, 0.88], ['#ffb52e', 0.54, 0.68], ['#fff1b8', 0.28, 0.42]]) {
      g.fillStyle = color;
      for (let row = 0; row < tall * reach; row++) {
        const t = row / (tall * reach);
        const half = 6.6 * width * Math.min(1, 0.55 + t * 2.4) * Math.pow(1 - t, 0.8);
        const mid = W / 2 + sway(row);
        const x0 = Math.round(mid - half), x1 = Math.round(mid + half);
        if (x1 > x0) g.fillRect(x0, H - 1 - row, x1 - x0, 1);
      }
    }
    // a tongue of flame breaking off the top
    const up = tall + 1 + (f % 4);
    g.fillStyle = f % 4 < 2 ? '#ff8a1e' : '#b3260c';
    if (up < H - 2) g.fillRect(Math.round(W / 2 + sway(tall) - 1), H - 1 - up, f % 4 < 2 ? 2 : 1, 2);
    tex.refresh();
  });
  return keys;
}

// A fire standing on (x, y). `reach` is how far its light falls.
export function addFire(scene, x, y, { size = 1, reach = 46, into = null } = {}) {
  const keys = flameFrames(scene), light = lightTex(scene);
  if (!scene.anims.exists('fire')) scene.anims.create({ key: 'fire', frames: keys.map(key => ({ key })), frameRate: 12, repeat: -1 });
  const add = o => { if (into) into.add(o); return o; };
  const lamp = (cy, w, h) => add(scene.add.image(x, cy, light).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(w, h));

  const spill = lamp(y - 8 * size, reach * 2, reach * 2);
  const halo = lamp(y - 9 * size, 30 * size, 36 * size);
  add(scene.add.sprite(x, y + 1, keys[0]).setOrigin(0.5, 1).setScale(size))
    .play({ key: 'fire', startFrame: Math.floor(Math.random() * FRAMES) });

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
