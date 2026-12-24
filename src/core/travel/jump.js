// The jump between two Rift Anchors, told as one movement: a clock face opens under the
// hero and winds up, he is drawn into a streak of light, the streak flies over the map
// with the camera on it, and he drops out at the other stone as the clock springs open.
import { W, H } from '../../config.js';
import { txt } from '../ui.js';
import { sfx } from '../sfx.js';

const WIND = 430, LAND = 420, CYAN = 0x6fe6ff, PALE = 0xe8feff, DEEP = 0x2a8fd0;
const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

const lost = S => !S.sys.isActive() || !!(S.peers && S.peers.going);      // pulled into the boss fight

// Run fn(0..1) every frame for ms.
const run = (S, ms, fn) => new Promise(done => {
  S.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: tw => fn(tw.getValue()), onComplete: () => { fn(1); done(); } });
});

// A clock face lying on the ground: twelve ticks and two hands, all in whole pixels.
function clock(g, x, y, r, turn, alpha) {
  if (r < 1 || alpha <= 0) return;
  const at = (a, k) => [Math.round(x + Math.cos(a) * r * k), Math.round(y + Math.sin(a) * r * k * 0.45)];
  g.fillStyle(0x0b1a3a, alpha * 0.55).fillEllipse(x, y, r * 2, r * 0.9);   // a dark face, so it shows on any ground
  for (let i = 0; i < 120; i++) {                      // the rim
    const [px, py] = at(i * Math.PI / 60, 1);
    g.fillStyle(CYAN, alpha).fillRect(px, py, 1, 1);
  }
  for (let i = 0; i < 12; i++) {
    const [px, py] = at(turn * 0.25 + i * Math.PI / 6, 0.86), big = i % 3 === 0;
    g.fillStyle(big ? PALE : CYAN, alpha).fillRect(px - 1, py, big ? 3 : 2, big ? 2 : 1);
  }
  for (const [a, len, c] of [[turn * 3, 0.7, PALE], [turn, 0.45, CYAN]]) for (let k = 0; k <= len; k += 1 / Math.max(6, r)) {
    const [px, py] = at(a, k);
    g.fillStyle(c, alpha).fillRect(px, py, 1, 1);
  }
}

// Sparks round the hero: pulled in along a spiral as t goes to 1, thrown out as it goes to 0.
function sparks(g, x, y, t, seed) {
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + seed + t * 5, r = (1 - t) * (16 + (i * 7) % 13), h = t * (8 + (i * 5) % 22);
    g.fillStyle(i % 3 ? CYAN : PALE, Math.min(1, t * 3) * (t > 0.92 ? 0.4 : 1));
    g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - h + Math.sin(a) * r * 0.45), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
}

const beam = (g, x, y, w, h, alpha) => {
  if (w < 0.5) return;
  const W = Math.round(w);
  g.fillStyle(DEEP, alpha * 0.35).fillRect(Math.round(x - W), Math.round(y - h), W * 2, h);
  g.fillStyle(CYAN, alpha * 0.6).fillRect(Math.round(x - W * 0.6), Math.round(y - h), Math.max(1, Math.round(W * 1.2)), h);
  g.fillStyle(PALE, alpha).fillRect(Math.round(x - W * 0.25), Math.round(y - h), Math.max(1, Math.round(W * 0.5)), h);
};

// parts: every picture that makes up the hero (and his ride). from, to: the stones.
// place(): puts the hero at the far stone. look(x, y): points the camera. Resolves when done.
export async function jumpBetween(S, { parts, from, to, place, look }) {
  const layer = S.layer, gone = () => S.layer !== layer || lost(S);
  const low = S.add.graphics(), high = S.add.graphics();
  S.shadows.add(low); S.topLayer.add(high);
  const kept = parts.map(p => [p, p.scaleX, p.scaleY]);
  const squash = (sx, sy, tint) => kept.forEach(([p, x, y]) => { if (!p.scene) return; p.setScale(x * sx, y * sy); if (tint) p.setTintFill(tint); else p.clearTint(); });
  const flare = (v, k) => { if (v.glow.scene) v.glow.setScale(1 + k * 1.6); };
  try {
    const x0 = S.px, y0 = S.py;
    sfx.play('riftpull');
    await run(S, WIND, t => {
      if (gone()) return;
      low.clear(); high.clear();
      flare(from, t);
      clock(low, x0, y0 - 1, 24 * Math.min(1, outBack(Math.min(1, t * 2.2))), t * t * 9, Math.min(1, t * 4));
      sparks(high, x0, y0, t, 0);
      const pull = Math.max(0, (t - 0.55) / 0.45);
      beam(high, x0, y0, pull * 5, 26 + pull * 40, pull);
      squash(1 - pull * 0.94, 1 + pull * 0.7, pull > 0.35 ? CYAN : 0);
    });
    if (gone()) return;
    squash(0, 0, 0);
    place();

    const x1 = S.px, y1 = S.py, dist = Math.hypot(x1 - x0, y1 - y0), up = Math.min(46, dist * 0.14), trail = [];
    look(x0, y0);
    sfx.play('whoosh');
    await run(S, Math.min(680, 300 + dist * 0.75), t => {
      if (gone()) return;
      const k = inOut(t), x = x0 + (x1 - x0) * k, ground = y0 + (y1 - y0) * k, y = ground - 14 - Math.sin(k * Math.PI) * up;
      const last = trail[0] || { x: x0, y: y0 - 14 }, n = Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / 3));
      for (let i = 1; i <= n; i++) trail.unshift({ x: last.x + (x - last.x) * i / n, y: last.y + (y - last.y) * i / n });
      trail.length = Math.min(trail.length, 34);
      look(x, ground);
      low.clear(); high.clear();
      low.fillStyle(CYAN, 0.18).fillEllipse(Math.round(x), Math.round(ground), 26, 10);          // its light on the ground
      if (t < 0.4) clock(low, x0, y0 - 1, 24 * (1 - t / 0.4), 9 + t * 8, 1 - t / 0.4);           // the first clock closes
      for (let i = trail.length - 1; i >= 0; i--) {
        const q = trail[i], f = 1 - i / trail.length, s = Math.max(1, Math.round(f * 6));
        high.fillStyle(f > 0.8 ? PALE : f > 0.4 ? CYAN : DEEP, 0.15 + f * 0.75).fillRect(Math.round(q.x - s / 2), Math.round(q.y - s / 2), s, s);
      }
      high.fillStyle(0xffffff, 1).fillRect(Math.round(x) - 2, Math.round(y) - 3, 4, 6).fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 4);
    });
    if (gone()) return;
    look(x1, y1);

    sfx.play('anchorland');
    S.cameras.main.shake(110, 0.0022);
    await run(S, LAND, t => {
      if (gone()) return;
      low.clear(); high.clear();
      flare(to, 1 - t);
      clock(low, x1, y1 - 1, 10 + 22 * (1 - Math.pow(1 - t, 3)), 9 - t * 7, 1 - t * t);
      const fall = Math.min(1, t / 0.4);
      beam(high, x1, y1, (1 - fall) * 6, 66 - fall * 20, 1 - fall);
      sparks(high, x1, y1, 1 - t, 2);
      const s = Math.min(1, t / 0.6);
      squash(Math.max(0.06, outBack(s)), 1.7 - 0.7 * outBack(s), t < 0.22 ? CYAN : 0);
    });
  } finally {
    kept.forEach(([p, x, y]) => { if (p.scene) { p.setScale(x, y); p.clearTint(); } });
    flare(from, 0); flare(to, 0);
    if (low.scene) low.destroy();
    if (high.scene) high.destroy();
  }
}

// The jump to another era: the same clock winds up, the streak shoots off into a tunnel of
// ticking rings while the other era opens behind it, and he drops out there.
// parts(): the hero's pictures now. arrive(): opens the era, puts him there, returns his stone or null.
export async function jumpToEra(S, { parts, from, name, arrive }) {
  let layer = S.layer, low, high, kept = [], stone = null;
  const gone = () => S.layer !== layer || lost(S);
  const begin = () => {
    low = S.add.graphics(); high = S.add.graphics();
    S.shadows.add(low); S.topLayer.add(high);
    kept = parts().map(p => [p, p.scaleX, p.scaleY]);
  };
  const end = () => {
    kept.forEach(([p, x, y]) => { if (p.scene) { p.setScale(x, y); p.clearTint(); } });
    kept = [];
    if (low.scene) low.destroy();
    if (high.scene) high.destroy();
  };
  const squash = (sx, sy, tint) => kept.forEach(([p, x, y]) => { if (!p.scene) return; p.setScale(x * sx, y * sy); if (tint) p.setTintFill(tint); else p.clearTint(); });
  const cover = S.add.container(0, 0).setDepth(95), g = S.add.graphics(), title = txt(S, W / 2, H / 2 + 34, name, { ox: 0.5, oy: 0.5, color: '#e8feff' }).setStroke('#0b1a3a', 4).setAlpha(0);
  cover.add([g, title]);
  let turned = 0;
  // Clock face after clock face rushing past, each turning the other way, with its hands spinning.
  const CX = W / 2, CY = H / 2 - 8, FLAT = 0.66, DEEPS = [0x0a1433, 0x10224f, 0x0c1a40, 0x143063];
  const tunnel = (shade, fast) => {
    g.clear();
    g.fillStyle(0x070d24, shade).fillRect(0, 0, W, H);
    const flow = turned * 1.5, first = Math.floor(flow), faces = [];
    for (let i = 0; i < 6; i++) { const d = (i + (flow - first)) / 6; faces.push({ d, r: 10 + d * d * 330, no: first - i + 60 }); }
    for (const f of faces.slice().reverse()) {             // the biggest, nearest face first
      const { r, no, d } = f, way = no % 2 ? 1 : -1, spin = turned * 1.1 * way, light = shade * Math.min(1, d * 4);
      g.fillStyle(DEEPS[no % 4], shade).fillEllipse(CX, CY, r * 2, r * 2 * FLAT, 48);
      const at = (a, k) => [Math.round(CX + Math.cos(a) * r * k), Math.round(CY + Math.sin(a) * r * k * FLAT)], px = Math.max(1, Math.round(r / 90));
      for (let k = 0, n = Math.min(220, Math.max(40, Math.round(r * 2.2))); k < n; k++) {
        const [x, y] = at(k * 2 * Math.PI / n, 1);
        g.fillStyle(CYAN, light * 0.75).fillRect(x, y, px, px);
      }
      for (let k = 0; k < 60; k++) {
        const hour = k % 5 === 0, a = spin + k * Math.PI / 30;
        if (!hour && r < 60) continue;
        for (let m = 0; m < (hour ? 3 : 1); m++) {
          const [x, y] = at(a, 0.94 - m * 0.035), s = hour ? px + 1 : px;
          g.fillStyle(hour ? (k % 15 ? PALE : 0xffd75e) : DEEP, light).fillRect(x, y, s, s);
        }
      }
      if (d > 0.12 && d < 0.75) for (const [a, len, c] of [[spin * 7, 0.8, PALE], [spin * 2, 0.55, 0xffd75e]]) {   // its hands, hidden by the next face in the middle
        for (let k = 0.3; k < len; k += 1.2 / Math.max(8, r)) { const [x, y] = at(a, k); g.fillStyle(c, light * 0.8).fillRect(x, y, px, px); }
      }
    }
    // the hero, a streak of light in the middle of it
    const beat = Math.round(Math.sin(turned * 40) * 1);
    g.fillStyle(CYAN, shade * 0.35).fillEllipse(CX, CY, 34, 24, 24);
    g.fillStyle(CYAN, shade * 0.9 * fast).fillRect(CX - 3, CY - 9 - beat, 6, 18 + beat * 2).fillRect(CX - 6, CY - 4, 12, 8);
    g.fillStyle(0xffffff, shade).fillRect(CX - 1, CY - 7 - beat, 2, 14 + beat * 2).fillRect(CX - 3, CY - 3, 6, 6);
  };
  try {
    begin();
    const x0 = S.px, y0 = S.py;
    sfx.play('riftpull');
    await run(S, WIND, t => {
      if (gone()) return;
      low.clear(); high.clear();
      if (from.glow.scene) from.glow.setScale(1 + t * 1.6);
      clock(low, x0, y0 - 1, 24 * Math.min(1, outBack(Math.min(1, t * 2.2))), t * t * 9, Math.min(1, t * 4));
      sparks(high, x0, y0, t, 0);
      const pull = Math.max(0, (t - 0.55) / 0.45);
      beam(high, x0, y0, pull * 5, 26 + pull * 40, pull);
      squash(1 - pull * 0.94, 1 + pull * 0.7, pull > 0.35 ? CYAN : 0);
    });
    if (gone()) return;
    squash(0, 0, 0);
    sfx.play('eraWhoosh');
    await run(S, 300, t => {
      if (gone()) return;
      turned = t * 0.3;
      low.clear(); high.clear();
      beam(high, x0, y0 - t * t * 260, 5, 66 + t * 60, 1 - t * 0.4);          // off it goes, upward
      clock(low, x0, y0 - 1, 24 * (1 - t), 9 + t * 8, 1 - t);
      tunnel(t, t); title.setAlpha(t);
    });
    if (gone()) return;
    end();
    stone = arrive();                      // the other era, opened behind the tunnel
    layer = S.layer;
    await new Promise(r => S.time.delayedCall(30, r));                        // a ride of that era may need a moment to come along
    if (gone()) return;
    begin(); squash(0, 0, 0);
    await run(S, 620, t => { if (gone()) return; turned = 0.3 + t * 0.9; tunnel(1, 1); });
    await run(S, 260, t => { if (gone()) return; turned = 1.2 + t * 0.2; tunnel(1 - t, 1 - t); title.setAlpha(1 - t); });
    if (gone()) return;
    cover.setVisible(false);
    const x1 = S.px, y1 = S.py;
    sfx.play('anchorland');
    S.cameras.main.shake(110, 0.0022);
    await run(S, LAND, t => {
      if (gone()) return;
      low.clear(); high.clear();
      if (stone && stone.glow.scene) stone.glow.setScale(1 + (1 - t) * 1.6);
      clock(low, x1, y1 - 1, 10 + 22 * (1 - Math.pow(1 - t, 3)), 9 - t * 7, 1 - t * t);
      const fall = Math.min(1, t / 0.4);
      beam(high, x1, y1, (1 - fall) * 6, 66 - fall * 20, 1 - fall);
      sparks(high, x1, y1, 1 - t, 2);
      const s = Math.min(1, t / 0.6);
      squash(Math.max(0.06, outBack(s)), 1.7 - 0.7 * outBack(s), t < 0.22 ? CYAN : 0);
    });
  } finally {
    end();
    for (const v of [from, stone]) if (v && v.glow.scene) v.glow.setScale(1);
    if (cover.scene) cover.destroy(true);
  }
}
