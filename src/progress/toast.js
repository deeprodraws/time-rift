// Small pop-ups in the top right: a new Codex entry, a hidden discovery, an
// achievement. They queue up so two at once never overlap.
import { W } from '../config.js';
import { txt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';

const queue = [];
let showing = 0;
const MAX = 2, BOX_W = 196, HOLD = 2800;
const STYLE = {
  codex: { edge: 0x7df0ff, title: '#7df0ff', icon: 'book' },
  secret: { edge: 0xc98aff, title: '#c98aff', icon: 'eye' },
  ach: { edge: 0xffd75e, title: '#ffd75e', icon: 'star' }
};

function liveScene(scene) {
  if (scene && scene.sys && scene.sys.isActive() && scene.sys.settings.status < 7) return scene;
  const game = (scene && scene.game) || window.timeRift;
  if (!game) return null;
  const list = game.scene.getScenes(true);
  return list.length ? list[list.length - 1] : null;
}

export function toast(scene, t) {
  queue.push({ scene, t });
  pump();
}

function pump() {
  while (showing < MAX && queue.length) {
    const { scene, t } = queue.shift();
    const S = liveScene(scene);
    if (!S) continue;
    try { draw(S, t, showing); } catch (e) { console.warn('[progress] toast', e); continue; }
    showing++;
  }
}

function icon(S, kind, x, y, col) {
  const g = S.add.graphics();
  if (kind === 'book') {
    g.fillStyle(0x2a2050).fillRect(x - 7, y - 6, 14, 12);
    g.fillStyle(0xf3ecdc).fillRect(x - 6, y - 5, 5, 10).fillRect(x + 1, y - 5, 5, 10);
    g.fillStyle(0xb8ad94).fillRect(x - 5, y - 3, 3, 1).fillRect(x - 5, y - 1, 3, 1).fillRect(x + 2, y - 3, 3, 1).fillRect(x + 2, y - 1, 3, 1);
    g.fillStyle(col).fillRect(x - 1, y - 6, 2, 12);
  } else if (kind === 'eye') {
    g.fillStyle(col).fillEllipse(x, y, 14, 8);
    g.fillStyle(0x1a1430).fillCircle(x, y, 3);
    g.fillStyle(0xffffff).fillRect(x - 1, y - 2, 1, 1);
  } else {
    g.fillStyle(col).fillPoints(starPts(x, y, 7, 3), true);
    g.fillStyle(0xfff3b0).fillRect(x - 1, y - 3, 1, 2);
  }
  return g;
}
const starPts = (x, y, R, r) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
  return new Phaser.Math.Vector2(x + Math.cos(a) * d, y + Math.sin(a) * d);
});

function draw(S, t, slot) {
  const st = STYLE[t.kind] || STYLE.codex;
  const h = t.sub ? 42 : 32;
  const x = W - BOX_W - 6, y = 20 + slot * 46;
  const c = S.add.container(x + BOX_W + 10, y).setDepth(450).setScrollFactor(0);
  const bg = S.add.rectangle(0, 0, BOX_W, h, 0x0d0a18, 0.94).setOrigin(0).setStrokeStyle(1, st.edge);
  const glow = S.add.rectangle(0, 0, 3, h, st.edge).setOrigin(0);
  c.add([bg, glow, icon(S, st.icon, 16, h / 2, st.edge)]);
  c.add(txt(S, 30, 1, t.title, { color: st.title, size: 13 }));
  const main = txt(S, 30, 12, t.text, { color: '#ffffff', size: 14 });
  while (main.width > BOX_W - 36 && main.style.fontSize !== '10px') main.setFontSize(parseInt(main.style.fontSize, 10) - 1);
  c.add(main);
  if (t.sub) {
    const sub = txt(S, 30, 26, t.sub, { color: '#9c96c8', size: 12 });
    while (sub.width > BOX_W - 36 && parseInt(sub.style.fontSize, 10) > 9) sub.setFontSize(parseInt(sub.style.fontSize, 10) - 1);
    c.add(sub);
  }
  sfx.play(t.kind === 'ach' ? 'phase' : 'pickup');
  S.tweens.add({ targets: c, x, duration: 260, ease: 'Back.easeOut' });
  S.tweens.add({ targets: glow, alpha: 0.3, duration: 500, yoyo: true, repeat: 3 });
  const done = () => { showing = Math.max(0, showing - 1); pump(); };
  S.time.delayedCall(HOLD, () => {
    S.tweens.add({ targets: c, alpha: 0, x: x + 30, duration: 300, onComplete: () => { c.destroy(true); done(); } });
  });
  // If the scene closes first, free the slot anyway.
  S.events.once('shutdown', () => { if (c.active) done(); });
}
