// The payoff when a rift closes: the tear pulls in light and anything caught
// in it, folds to a thin line, then snaps shut with a white flash, shock rings,
// a column of light and a shower of sparks, on one big layered sound.
//
//   sealRift(scene, layer, x, y, { pull, rift, size, shake, flash, onSealed })
//     pull     a sprite to suck into the rift (the beaten boss)
//     rift     an existing rift prop to fold shut instead of drawing a new one
//     shake    (power, ms) => ...   flash (color, alpha, ms) => ...
//   Returns how many ms the whole effect takes.
//
// Only shapes and one glow texture, so it stays light on school Chromebooks.

import { sfx } from '../core/sfx.js';
import { ensureFx } from './stage.js';

const PULL_MS = 950, FOLD_MS = 320;
export const SEAL_MS = PULL_MS + FOLD_MS + 1100;

export function sealRift(scene, layer, x, y, o = {}) {
  ensureFx(scene);
  const s = o.size || 1;
  const add = obj => { layer.add(obj); return obj; };
  const tw = cfg => scene.tweens.add(cfg);
  const shake = o.shake || ((p, ms) => scene.cameras.main.shake(ms, 0.004 * p));
  const flash = o.flash || ((c, a, ms) => scene.cameras.main.flash(ms, (c >> 16) & 255, (c >> 8) & 255, c & 255));

  // 1. the tear (drawn fresh unless the scene already has one)
  let tear = o.rift;
  const parts = [];
  if (!tear) {
    tear = add(scene.add.container(x, y));
    const glow = scene.add.image(0, 0, 'fx_glow').setTint(0x8a4aff).setBlendMode('ADD').setScale(2.2 * s, 3 * s).setAlpha(0.7);
    const outer = scene.add.ellipse(0, 0, 22 * s, 70 * s, 0x7b3fe4, 0.55);
    const mid = scene.add.ellipse(0, 0, 11 * s, 58 * s, 0xc9b8ff, 0.9);
    const core = scene.add.ellipse(0, 0, 4 * s, 46 * s, 0xffffff, 1);
    tear.add([glow, outer, mid, core]);
    tear.setScale(0.02, 1);
    tw({ targets: tear, scaleX: 1, duration: 260, ease: 'Back.easeOut' });
    tw({ targets: [outer, mid], scaleX: 1.15, duration: 180, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
    parts.push(tear);
  } else {
    scene.tweens.killTweensOf(tear);
  }
  const baseX = tear.scaleX || 1, baseY = tear.scaleY || 1;
  sfx.play('riftpull');
  shake(0.6, PULL_MS);

  // 2. light and dust stream in from all around
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + (i % 2) * 0.2, far = (60 + (i % 4) * 22) * s;
    const p = add(scene.add.rectangle(x + Math.cos(a) * far, y + Math.sin(a) * far * 0.7, 2, 2, i % 3 ? 0xc9b8ff : 0xffffff));
    p.setBlendMode('ADD').setAlpha(0);
    tw({ targets: p, alpha: 1, duration: 120, delay: i * 22 });
    tw({ targets: p, x, y, duration: 520, delay: 80 + i * 22, ease: 'Quad.easeIn', onComplete: () => p.destroy() });
  }

  // 3. the beaten foe is dragged in, spinning
  if (o.pull) {
    scene.tweens.killTweensOf(o.pull);
    tw({ targets: o.pull, x, y: y + o.pull.displayHeight * 0.3, scaleX: 0, scaleY: 0, angle: 220, alpha: 0.2, duration: PULL_MS - 80, ease: 'Cubic.easeIn' });
    if (o.pullGlow) tw({ targets: o.pullGlow, alpha: 0, duration: 400 });
  }

  // 4. fold to a line, then a point
  scene.time.delayedCall(PULL_MS, () => {
    tw({ targets: tear, scaleY: baseY * 0.04, scaleX: baseX * 1.6, duration: FOLD_MS * 0.55, ease: 'Quad.easeIn',
      onComplete: () => tw({ targets: tear, scaleX: 0, alpha: 0, duration: FOLD_MS * 0.45, ease: 'Quad.easeIn' }) });
  });

  // 5. the seal
  const sealAt = PULL_MS + FOLD_MS;
  scene.time.delayedCall(sealAt, () => {
    sfx.play('seal');
    flash(0xffffff, 0.85, 700);
    shake(3, 700);
    const glow = add(scene.add.image(x, y, 'fx_glow').setTint(0xfff3b8).setBlendMode('ADD').setScale(0.5).setAlpha(1));
    tw({ targets: glow, scale: 7 * s, alpha: 0, duration: 1100, ease: 'Quad.easeOut', onComplete: () => glow.destroy() });
    [[0xffffff, 0, 3], [0xffd75e, 120, 2], [0xc9b8ff, 260, 2]].forEach(([c, d, w]) => {
      const ring = add(scene.add.circle(x, y, 6 * s).setStrokeStyle(w, c).setBlendMode('ADD'));
      tw({ targets: ring, scale: 14, alpha: 0, delay: d, duration: 900, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
    });
    const beam = add(scene.add.rectangle(x, y, 4 * s, 600, 0xffffff, 0.9).setBlendMode('ADD'));
    tw({ targets: beam, scaleX: 5, alpha: 0, duration: 900, ease: 'Quad.easeOut', onComplete: () => beam.destroy() });
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2, sp = (40 + Math.random() * 90) * s;
      const p = add(scene.add.rectangle(x, y, 2, 2, [0xffd75e, 0xffffff, 0xc9b8ff][i % 3]).setBlendMode('ADD'));
      tw({ targets: p, x: x + Math.cos(a) * sp, y: y + Math.sin(a) * sp * 0.8, alpha: 0, duration: 700 + Math.random() * 500, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
    }
    // gentle sparkles drifting down after the bang
    for (let i = 0; i < 14; i++) {
      const p = add(scene.add.rectangle(x + (Math.random() - 0.5) * 120 * s, y - 40 * s - Math.random() * 30, 1, 1, i % 2 ? 0xffd75e : 0xffffff).setBlendMode('ADD').setAlpha(0));
      tw({ targets: p, alpha: 1, duration: 200, delay: 300 + i * 60 });
      tw({ targets: p, y: p.y + 70, alpha: 0, duration: 1800, delay: 500 + i * 60, onComplete: () => p.destroy() });
    }
    parts.forEach(c => c.destroy());
    if (o.onSealed) o.onSealed();
  });
  return SEAL_MS;
}
