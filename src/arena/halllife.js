// What moves in the Knowledge Arena besides its people and fires: books that
// fly over the well, lanterns twinkling down in it, banners stirring by the
// torches, and the beam of light on whoever must answer. Everything is painted
// once; a frame only moves or fades a few small pictures.

import { canvas, LANTERNS, PIT } from './archiveart.js';
import { lightTex } from './fire.js';

const COVERS = [['#a8483e', '#6a2824'], ['#3f6f9e', '#234264'], ['#4f8a56', '#2c5434'], ['#8a5aa8', '#543468']];
const WINGS = [[-3, -5], [-1, -2], [2, 1], [-1, -2]];       // how high the pages are at mid wing and tip

// An open book, beating its covers like wings.
export function paintBooks(scene) {
  return COVERS.map(([cover, dark], c) => WINGS.map(([near, tip], f) => canvas(scene, `hall_book${c}_${f}`, 17, 13, ({ P }) => {
    for (let k = 1; k <= 8; k++) {
      const lift = Math.round(k < 5 ? near * k / 4 : near + (tip - near) * (k - 4) / 4);
      for (const x of [8 - k, 8 + k]) {
        P(dark, x, 7 + lift, 1, 3); P(cover, x, 7 + lift, 1, 2);
        if (k < 8) { P('#fff6da', x, 5 + lift, 1, 2); if (k % 3) P('#b8a888', x, 6 + lift, 1, 1); }
      }
    }
    P(dark, 8, 6, 1, 4); P('#ecc868', 8, 9, 1, 2);
  })));
}

// A long banner with an open book on it. The wave runs down the cloth.
function paintBanner(scene, c, [mid, dark, light]) {
  return Array.from({ length: 6 }, (_, f) => canvas(scene, `hall_banner${c}_${f}`, 18, 58, ({ P }) => {
    P('#ecc868', 1, 0, 16, 2); P('#7a5a28', 1, 2, 16, 1);
    for (let y = 3; y < 56; y++) {
      const wave = Math.sin(y / 7 - f / 6 * Math.PI * 2), x = 3 + Math.round(wave * y / 50);
      const cut = Math.max(0, y - 48);                  // a swallowtail end
      for (let k = 0; k < 12; k++) {
        if (Math.abs(k - 5.5) < cut * 0.8) continue;
        const fold = Math.sin(k / 2.2 + y / 11 - f / 6 * Math.PI * 2);
        P(k === 0 || k === 11 ? '#c09648' : fold > 0.55 ? light : fold < -0.5 ? dark : mid, x + k, y, 1, 1);
      }
      if (y > 17 && y < 24) { P('#f6e6b0', x + 2, y, 3, 1); P('#f6e6b0', x + 7, y, 3, 1); if (y > 18) P('#ecc868', x + 5, y, 2, 1); }
      if (y === 28 || y === 31) P('#ecc868', x + 3, y, 6, 1);
    }
  }));
}

export function makeHallLife(scene) {
  const add = (x, y, key) => scene.add.image(x, y, key);
  const banners = [[38, ['#8c2c3a', '#561a28', '#b84a54']], [442, ['#2c4a8c', '#1a2c58', '#4a70b8']]]
    .map(([x, cols], i) => { const keys = paintBanner(scene, i, cols); return { img: add(x, 15, keys[0]).setOrigin(0.5, 0).setTint(0xb8a4b4), keys }; });
  const lanterns = LANTERNS.map((l, i) => ({
    ph: i * 1.7, base: 0.75 - l.ring * 0.12,
    img: add(l.x, l.y, lightTex(scene)).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(26 - l.ring * 4, 20 - l.ring * 3)
  }));
  const glow = add(PIT.x, PIT.y + 22, lightTex(scene, 'light_pit', '150,90,255')).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(420, 120).setAlpha(0);
  const books = paintBooks(scene).map((keys, i) => ({ keys, img: add(0, 0, keys[0]), ph: i * 1.65, rx: 120 + i * 24, y: 176 + i * 7, speed: 0.00016 + i * 0.00002 }));

  return {
    update(time) {
      banners.forEach((b, i) => b.img.setTexture(b.keys[Math.floor(time / 170 + i * 2) % 6]));
      for (const l of lanterns) l.img.setAlpha(l.base + 0.16 * Math.sin(time / 230 + l.ph) + 0.09 * Math.sin(time / 71 + l.ph * 3));
      for (const b of books) {
        const a = time * b.speed + b.ph, near = Math.sin(a);      // round the well: far side is smaller in light, not size
        b.img.setTexture(b.keys[Math.floor(time / 130 + b.ph * 3) % 4])
          .setPosition(Math.round(PIT.x + Math.cos(a) * b.rx), Math.round(b.y + near * 16 + Math.sin(time / 420 + b.ph) * 3))
          .setAlpha(0.82 + 0.18 * near);
      }
    },
    // The well answers a good answer: brighter for a rarer one.
    flare(rarity) {
      scene.tweens.killTweensOf(glow);
      glow.setTint(rarity === 'deep' ? 0x9ff4ff : 0xffffff).setAlpha(rarity === 'deep' ? 1 : rarity === 'uncommon' ? 0.7 : 0.4);
      scene.tweens.add({ targets: glow, alpha: 0, duration: rarity === 'deep' ? 1500 : 700, ease: 'Quad.easeOut' });
    }
  };
}

// The beam from the vault: soft at its edges, with dust hanging in it.
export function makeBeam(scene) {
  const key = canvas(scene, 'hall_beam', 96, 180, ({ g, r }) => {
    const img = g.createImageData(96, 180);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 96; x++) {
      const half = 7 + y / 180 * 33, k = Math.abs(x - 47.5) / half;
      if (k >= 1) continue;
      const streak = 0.85 + 0.15 * Math.sin((x - 47.5) / half * 9);
      const a = (1 - k * k) ** 2 * streak * (0.42 + 0.25 * (1 - y / 180)) * Math.min(1, (180 - y) / 14);
      const i = (y * 96 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = 255 * (r() < 0.006 ? Math.min(1, a * 2.6) : a);
    }
    g.putImageData(img, 0, 0);
  });
  const cone = scene.add.image(0, 0, key).setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
  const pool = scene.add.image(0, 0, lightTex(scene, 'light_white', '255,255,255')).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(96, 30).setVisible(false);
  return {
    clear() { cone.setVisible(false); pool.setVisible(false); },
    aim(x, y, color, pulse) {
      cone.setVisible(true).setPosition(x, y + 6).setDisplaySize(96, y + 6).setTint(color).setAlpha(0.8 + pulse * 0.2);
      pool.setVisible(true).setPosition(x, y).setTint(color).setAlpha(0.6 + pulse * 0.3);
    }
  };
}
