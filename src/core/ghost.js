// Echoes of people from another time look like ghosts: washed to a pale blue,
// see-through, lit round the edge, fading away at the feet and floating.
// Any character whose name starts with "Echo" gets this.

export const isEcho = def => /^echo\b/i.test(def.name || '');

const RAMP = [[36, 58, 128], [70, 120, 188], [128, 190, 232], [200, 236, 255], [244, 254, 255]];
const RIM = [190, 250, 255];

// The ghost version of a character frame, drawn once and kept.
export function ghostKey(scene, key) {
  const name = 'ghost_' + key;
  if (scene.textures.exists(name)) return name;
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
  const tex = scene.textures.createCanvas(name, w + 2, h + 1);
  const c = tex.getContext();
  c.drawImage(src, 1, 1);
  const from = c.getImageData(0, 0, w + 2, h + 1), to = c.createImageData(w + 2, h + 1);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w + 2 && y < h + 1 && from.data[(y * (w + 2) + x) * 4 + 3] > 40;
  for (let y = 0; y < h + 1; y++) {
    const fade = Math.min(1, (h + 1 - y) / (h * 0.32));   // the feet dissolve
    for (let x = 0; x < w + 2; x++) {
      const i = (y * (w + 2) + x) * 4;
      let col = null, a = 0;
      if (solid(x, y)) {
        const light = (from.data[i] * 0.3 + from.data[i + 1] * 0.55 + from.data[i + 2] * 0.15) / 255;
        col = RAMP[Math.min(RAMP.length - 1, Math.floor(Math.pow(light, 0.75) * RAMP.length))];
        a = y % 3 === 0 ? 0.48 : 0.7;                     // faint bands, like a bad memory
      } else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
        col = RIM; a = 0.95;
      }
      if (!col) continue;
      to.data[i] = col[0]; to.data[i + 1] = col[1]; to.data[i + 2] = col[2];
      to.data[i + 3] = Math.round(255 * a * fade);
    }
  }
  c.putImageData(to, 0, 0);
  tex.refresh();
  return name;
}

// Called every frame for an echo. It swaps the usual shadow for a cold glow and
// rising motes the first time, then keeps them with the character as it floats.
export function hover(scene, n, frameKey) {
  if (!n.aura) {
    if (n.sh) { n.sh.destroy(); n.sh = null; }
    const glow = scene.add.image(0, 0, 'glow').setTint(0x7fe0ff).setBlendMode('ADD');
    const motes = [0, 1, 2, 3].map(() => scene.add.rectangle(0, 0, 1, 2, 0xcffaff));
    scene.shadows.add(glow);
    scene.layer.add(motes);
    n.aura = { glow, motes };
  }
  const t = scene.time.now, x = Math.round(n.x), y = Math.round(n.y), on = n.img.visible;
  const lift = 3 + Math.round(Math.sin(t / 420 + n.x) * 2);
  n.img.setTexture(ghostKey(scene, frameKey)).setPosition(x, y - lift);
  const beat = (Math.sin(t / 500) + 1) / 2;
  n.aura.glow.setVisible(on).setPosition(x, y - 12).setScale(1 + beat * 0.25).setAlpha(0.25 + beat * 0.3);
  n.aura.motes.forEach((m, i) => {
    const u = (t / 1700 + i / 4) % 1;
    m.setVisible(on).setPosition(x - 8 + i * 5 + Math.sin(u * 5 + i) * 2, y - 2 - u * 30).setAlpha(0.95 * (1 - u));
  });
}
