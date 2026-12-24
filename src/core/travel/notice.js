// The small sign that floats over a Rift Anchor: a stone for each one here (lit when it
// is awake) and one line saying what to do next. While only one is awake, an arrow on it
// points the way to the nearest sleeping stone. It never stops you.
import { W, H } from '../../config.js';
import { txt } from '../ui.js';

export class Notice {
  constructor(S) {
    this.S = S;
    this.box = S.add.container(0, 0).setDepth(58).setAlpha(0);
    this.g = S.add.graphics();
    this.t = txt(S, 0, 0, '', { ox: 0.5, color: '#e8feff' });
    this.box.add([this.g, this.t]);
    this.left = 0; this.shown = ''; this.nudgeAt = 0;
  }

  // Keep it up for a while even after walking away (just woken).
  hold(v, ms) { this.at = v; this.until = performance.now() + ms; }
  nudge() { this.nudgeAt = performance.now(); }

  update(list, near, hidden, far) {
    const S = this.S, now = performance.now(), v = near || (now < (this.until || 0) ? this.at : null);
    const want = v && !hidden && list.includes(v) ? 1 : 0;
    this.box.alpha += (want - this.box.alpha) * 0.22;
    if (this.box.alpha < 0.02) { this.box.setVisible(false); return; }
    this.box.setVisible(true);
    if (v) this.at = v;
    const a = this.at, awake = list.filter(o => o.a.on).length, ready = awake > 1 || (far && awake > 0);
    const line = ready ? 'SPACE: jump' : 'Wake one more to jump';
    if (this.t.text !== line) this.t.setText(line);
    const w = Math.max(this.t.width + 14, list.length * 12 + 12), h = 27, since = now - this.nudgeAt;
    const shake = since < 320 ? Math.round(Math.sin(since / 22) * 3 * (1 - since / 320)) : 0;
    const x = Math.round(Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, S.sx(a.x)))) + shake;
    const y = Math.round(Math.min(H - 48, Math.max(20, S.sy(a.y - 30) - h - 4)));
    this.box.setPosition(x, y);
    this.t.setPosition(0, 9);
    const g = this.g.clear(), hot = since < 500, edge = hot ? 0xffd75e : ready ? 0x6fe6ff : 0x4a6f9c;
    g.fillStyle(0x0d0a1c, 0.86).fillRect(-w / 2, 0, w, h).lineStyle(1, edge, 1).strokeRect(-w / 2 + 0.5, 0.5, w - 1, h - 1);
    list.forEach((o, i) => {                          // the little stones
      const px = Math.round((i - (list.length - 1) / 2) * 12), beat = !o.a.on && hot;
      g.fillStyle(o.a.on ? 0x6fe6ff : beat ? 0xffd75e : 0x4b4560, 1).fillRect(px - 1, 3, 3, 1).fillRect(px - 2, 4, 5, 5).fillRect(px - 3, 9, 7, 1);
      if (o.a.on) g.fillStyle(0xe8feff, 1).fillRect(px, 5, 1, 3);
    });
    if (ready) return;
    const me = { x: S.px, y: S.py }, asleep = list.filter(o => !o.a.on);
    if (!asleep.length) return;
    const to = asleep.reduce((p, q) => (Math.hypot(q.x - me.x, q.y - me.y) < Math.hypot(p.x - me.x, p.y - me.y) ? q : p));
    // the arrow slides round the edge of the sign, a little push with every beat
    const ang = Math.atan2(to.y - a.y, to.x - a.x), c = Math.cos(ang), s = Math.sin(ang), push = 7 + Math.abs(Math.sin(now / 260)) * 2;
    const k = Math.min((w / 2) / Math.max(0.001, Math.abs(c)), (h / 2) / Math.max(0.001, Math.abs(s))) + push;
    const ax = c * k, ay = h / 2 + s * k, P = (f, r) => [ax + c * f - s * r, ay + s * f + c * r];
    g.fillStyle(0x0d0a1c, 1).fillTriangle(...P(7, 0), ...P(-4, 6), ...P(-4, -6));
    g.fillStyle(0x6fe6ff, 1).fillTriangle(...P(5, 0), ...P(-3, 4), ...P(-3, -4));
  }
}
