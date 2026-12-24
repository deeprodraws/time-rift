// Shaky Ground. A question, a floor of answers, and a few seconds: every slab
// but the right one drops. Uses the facts of a "match" or "spot" chapter spec.
// Later rounds swap two slabs around at the last moment or send a boulder through.
import { slab, plate } from './art.js';
import { INK, GOLD, GOOD, BAD, CREAM, vec } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';

const X0 = 60, Y0 = 62, FW = 360, FH = 156, ROUNDS = 8;
const SHOW = 3.5;    // time to read the reason

const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function questions(spec, rnd) {
  if (spec.mode === 'spot') {
    const all = mix(spec.rounds, rnd), out = [];
    for (let i = 0; i < ROUNDS; i++) {
      const r = all[i % all.length], ord = mix(r.opts.map((_, k) => k), rnd);
      out.push({ small: 'Stand on the one that does NOT belong', big: r.q, opts: ord.map(k => r.opts[k]), good: ord.indexOf(r.odd), why: r.why });
    }
    return out;
  }
  const all = mix(spec.pairs, rnd);
  return Array.from({ length: ROUNDS }, (_, i) => {
    const p = all[i % all.length], back = i % 3 === 2, n = i < 3 ? 4 : 6;       // every third round asks the other way round
    const want = back ? 'a' : 'b', from = back ? 'b' : 'a', seen = new Set([p[want]]), others = [];
    for (const q of mix(spec.pairs, rnd)) if (q[from] !== p[from] && !seen.has(q[want]) && others.length < n - 1) { seen.add(q[want]); others.push(q[want]); }
    const opts = mix([p[want], ...others], rnd);
    return { small: back ? `Which ${(spec.left || 'name').toLowerCase()} is it?` : (spec.right || 'What it was') + '?', big: p[from], opts, good: opts.indexOf(p[want]), why: p.why };
  });
}

export const floor = {
  id: 'floor', name: 'Shaky Ground', line: 'Stand on the right answer before the floor drops',
  how: [['Arrows', 'Run to the slab with the right answer'], ['SPACE', 'Shove a rival out of the way'], ['Early', 'Get there first and stay for more points']],
  goal: { text: 'stay up in 5 of the 8 rounds' },
  speed: 112,

  build(P) {
    const qs = questions(P.facts, P.rnd);
    let t = 0;
    P.rounds = qs.map((q, i) => {
      const n = q.opts.length, cols = n > 4 ? 3 : 2, rows = Math.ceil(n / cols);
      const words = q.opts.join(' ').length + q.big.length;
      const len = clamp(4.6 + words / 24 - i * 0.22, 5.2, 10);
      const r = { ...q, i, n, cols, rows, t0: t, drop: t + len, end: t + len + SHOW, cells: q.opts.map((_, k) => k) };
      if (i === 4 || i === 6) {      // two slabs trade places: the right one and another
        r.swap = { t: t + len * 0.5, a: q.good, b: (q.good + 1 + Math.floor(P.rnd() * (n - 1))) % n };
      }
      if (i === 3 || i === 5 || i === 7) r.rocks = Array.from({ length: i === 7 ? 3 : 2 }, (_, k) => ({ t: t + len * (0.24 + k * 0.24), y: Y0 + FH * (0.2 + P.rnd() * 0.62), d: P.rnd() < 0.5 ? 1 : -1 }));
      t = r.end;
      return r;
    });
    P.total = t;
    P.cur = null;
    P.players.forEach((p, i) => { p.x = 170 + i * 46; p.y = Y0 + FH / 2; p.pace = 0.86 + P.rnd() * 0.12; });
    P.rocks = [];
    this.lay(P, P.rounds[0]);
    P.passText.setText('Up 0/5');
  },

  cell(r, k) { const w = FW / r.cols, h = FH / r.rows; return { x: X0 + (k % r.cols) * w, y: Y0 + Math.floor(k / r.cols) * h, w, h }; },
  // which answer lies under a point
  at(r, x, y) {
    if (x < X0 || y < Y0 || x > X0 + FW || y > Y0 + FH) return -1;
    const c = clamp(Math.floor((x - X0) / (FW / r.cols)), 0, r.cols - 1), w = clamp(Math.floor((y - Y0) / (FH / r.rows)), 0, r.rows - 1);
    return r.cells.indexOf(w * r.cols + c);
  },

  lay(P, r) {
    const S = P.S;
    if (P.slabs) P.slabs.forEach(s => s.c.destroy());
    P.slabs = r.opts.map((o, k) => {
      const q = this.cell(r, r.cells[k]), w = Math.floor(q.w) - 4, h = Math.floor(q.h) - 4;
      const c = S.add.container(q.x + q.w / 2, q.y + q.h / 2);
      const im = S.add.image(0, 0, slab(S, P.land, w, h, '', k + 1)).setOrigin(0.5, 0).setY(-h / 2 - 1);
      const lw = Math.min(w - 12, 150), t = P.text(0, 0, o, 15, INK);
      P.fit(t, lw - 6, Math.min(h - 16, 44), 15);
      const pw = Math.ceil(Math.max(44, t.width + 12) / 2) * 2, ph = Math.ceil(Math.max(16, t.height + 4) / 2) * 2, pl = S.add.image(0, 1, plate(S, pw, ph, 'paper'));
      c.add([im, pl, t]);
      P.floor.add(c);
      const s = { c, im, pl, t, w, h, k, pw, ph, x: c.x, y: c.y, drop: 0 };
      if (P.t > 0) { c.setY(c.y + 190).setAlpha(0); P.tween({ targets: c, y: s.y, alpha: 1, delay: k * 45, duration: 380, ease: 'Back.easeOut' }); }
      return s;
    });
    P.laid = r;
  },

  step(P, dt) {
    const r = P.rounds.find(q => P.t < q.end);
    if (!r) return;
    if (P.cur !== r) {
      P.cur = r; r.done = false; r.cells = r.opts.map((_, k) => k); r.swapped = false;
      if (P.laid !== r) this.lay(P, r);
      P.ask(`Round ${r.i + 1} of ${P.rounds.length}.  ${r.small}`, r.big);
      if (r.swap) P.S.time.delayedCall(300, () => !P.dead && P.shout('Swap round!')); else if (r.rocks) P.S.time.delayedCall(300, () => !P.dead && P.shout('Boulders!'));
      for (const p of P.players) { p.early = 0; p.plan = null; if (P.owns(p)) { if (p.fall) this.land(P, p); } }
    }
    const left = r.drop - P.t;
    P.bar.scaleX = clamp(left / (r.drop - r.t0), 0, 1);
    P.bar.setFillStyle(left < 1.6 ? 0xff6a5a : 0xffd75e);
    if (r.swap && !r.swapped && P.t >= r.swap.t) {
      r.swapped = true;
      const { a, b } = r.swap; [r.cells[a], r.cells[b]] = [r.cells[b], r.cells[a]];
      sfx.play('whoosh');
      for (const k of [a, b]) {
        const s = P.slabs[k], q = this.cell(r, r.cells[k]);
        s.x = q.x + q.w / 2; s.y = q.y + q.h / 2;
        P.floor.bringToTop(s.c);
        P.tween({ targets: s.c, x: s.x, duration: 420, ease: 'Cubic.easeInOut' }); P.tween({ targets: s.c, y: s.y, duration: 420, ease: 'Cubic.easeInOut' });
        P.tween({ targets: s.c, scale: 1.08, yoyo: true, duration: 210 });
      }
      // whoever stands on a moving slab rides along
      for (const p of P.players) { p.plan = null; if (!P.owns(p) || p.fall) continue; const k = this.at({ ...r, cells: r.opts.map((_, i) => i === a ? r.cells[b] : i === b ? r.cells[a] : r.cells[i]) }, p.x, p.y); if (k === a || k === b) { const f = this.cell(r, r.cells[k === a ? b : a]), g = this.cell(r, r.cells[k]); P.tween({ targets: p, x: p.x + g.x - f.x, y: p.y + g.y - f.y, duration: 420, ease: 'Cubic.easeInOut' }); } }
    }
    // the last moment: the floor trembles
    if (left > 0 && left < 1.3) {
      for (const s of P.slabs) s.c.setPosition(s.x + (Math.random() - 0.5) * 2 * (1.4 - left), s.y);
      const n = Math.ceil(left * 3); if (n !== P.tk) { P.tk = n; sfx.play('tick'); }
    }
    if (left <= 0 && !r.done) this.fallDown(P, r);
    if (r.rocks) for (const k of r.rocks) if (!k.sent && P.t >= k.t && P.t < r.drop) { k.sent = true; this.rock(P, k); }
    for (let i = P.rocks.length - 1; i >= 0; i--) {
      const k = P.rocks[i];
      k.x += k.d * 165 * dt; k.im.setPosition(k.x, k.y).setAngle(k.x * 4.4 % 360); k.im.sy = k.y + 8; k.sh.setPosition(k.x, k.y + 10);
      if (Math.random() < dt * 20) P.puff(k.x - k.d * 8, k.y + 10, 0xd8c8b0, 1, 20, 'pt_puff', 0.4, 0);
      for (const p of P.players) if (P.owns(p) && !p.fall && Math.hypot(p.x - k.x, p.y - 4 - k.y) < 19) P.hit(p, k.d * 0.75, p.y > k.y ? 0.65 : -0.65, 240);
      if (k.x < -30 || k.x > 510 || P.t > r.drop) { P.puff(k.x, k.y, 0x8f869a, 6, 50); k.im.destroy(); k.sh.destroy(); P.rocks.splice(i, 1); }
    }
  },

  rock(P, k) {
    const x = k.d > 0 ? 34 : 446, a = P.S.add.image(k.d > 0 ? X0 + 12 : X0 + FW - 12, k.y, 'pt_arrow').setAngle(k.d > 0 ? -90 : 90).setTint(0xff8a6a);
    P.fx.add(a); P.tween({ targets: a, alpha: 0.2, yoyo: true, repeat: 2, duration: 110, onComplete: () => a.destroy() });
    P.S.time.delayedCall(600, () => {
      if (P.dead || !P.laid || P.phase !== 'play') return;
      sfx.play('rumble');
      const im = P.S.add.image(x, k.y, 'pt_boulder'), sh = P.S.add.image(x, k.y + 10, 'pt_shadow').setScale(1.2); P.actors.add(im); P.shadows.add(sh);
      P.rocks.push({ ...k, x, im, sh });
    });
  },

  fallDown(P, r) {
    const S = P.S;
    r.done = true;
    P.shake(0.35); sfx.play('boom');
    P.slabs.forEach((s, k) => {
      s.c.setPosition(s.x, s.y);
      if (k === r.good) {
        s.im.setTexture(slab(S, P.land, s.w, s.h, 'good', k + 1)); s.pl.setTexture(plate(S, s.pw, s.ph, 'green'));
        P.puff(s.x, s.y, 0xfff2b0, 16, 90, 'pt_star', 0.8, 40);
      } else {
        P.floor.sendToBack(s.c);
        for (let i = 0; i < 5; i++) P.puff(s.x + (Math.random() - 0.5) * s.w, s.y + s.h / 2, 0x9a8470, 1, 40, 'pt_px', 0.7, 260);
        P.tween({ targets: s.c, y: s.y + 210, angle: (k % 2 ? 1 : -1) * 9, alpha: 0, scale: 0.7, delay: Math.random() * 130, duration: 620, ease: 'Quad.easeIn' });
      }
    });
    const mine = this.at(r, P.me.x, P.me.y) === r.good && !P.me.fall;
    P.ask(mine ? 'Still standing!' : 'It was: ' + r.opts[r.good], r.why || r.big, mine ? GOOD : CREAM);
    if (!mine) P.remember(r.why);
    sfx.play(mine ? 'ok' : 'bad');
    for (const p of P.players) {
      if (!P.owns(p)) continue;
      if (this.at(r, p.x, p.y) === r.good && !p.fall) {
        p.streak++; p.pts++;
        const got = 10 + Math.round(clamp(p.early / (r.drop - r.t0), 0, 1) * 10) + Math.min(10, (p.streak - 1) * 2);
        p.score += got; P.float(p.x, p.y - 40, '+' + got, p.me ? GOLD : CREAM);
      } else { p.streak = 0; if (!p.fall) this.tumble(P, p); }
    }
    P.passText.setText(`Up ${P.me.pts}/5`);
  },

  tumble(P, p) { p.fall = 0.01; p.vx = p.vy = 0; p.dash = 0; if (p.me) sfx.play('lose'); P.puff(p.x, p.y, 0xffffff, 6, 50, 'pt_puff', 0.5, 0); },
  land(P, p) { p.fall = 0; p.kx = p.ky = 0; p.x = X0 + 60 + Math.random() * (FW - 120); p.y = Y0 + FH / 2 + (Math.random() - 0.5) * 50; p.z = 120; p.stun = 0.3; p.safe = P.t + 1; },

  mine(P, p, dt) {
    const r = P.cur;
    if (!r) return;
    if (p.z > 0) { p.z = Math.max(0, p.z - 330 * dt); if (!p.z) P.puff(p.x, p.y, 0xffffff, 4, 30, 'pt_puff', 0.3, 0); }
    if (p.fall) {
      p.fall += dt * 1.4;
      if (p.fall > 1.7 && !r.done && r.drop - P.t > 1.2) this.land(P, p);
      return;
    }
    const kick = Math.hypot(p.kx, p.ky);
    if (r.done) {     // only the good slab is left: stay on it
      const q = this.cell(r, r.cells[r.good]);
      p.x = clamp(p.x, q.x + 7, q.x + q.w - 7); p.y = clamp(p.y, q.y + 9, q.y + q.h - 5);
      return;
    }
    if (kick > 70 && (p.x < X0 - 2 || p.x > X0 + FW + 2 || p.y < Y0 - 2 || p.y > Y0 + FH + 4)) { this.tumble(P, p); return; }     // shoved off the edge
    if (kick <= 70) { p.x = clamp(p.x, X0 + 7, X0 + FW - 7); p.y = clamp(p.y, Y0 + 9, Y0 + FH - 5); }
    if (this.at(r, p.x, p.y) === r.good) p.early += dt; else p.early = 0;
  },

  act(P, p) { P.shove(p); },

  // Rivals think for a moment, are often wrong, and some bluff: they wait on a
  // wrong slab and only run at the end. So following the crowd is a bad plan.
  bot(P, p, dt) {
    const r = P.cur; if (!r || r.done) return;
    const left = r.drop - P.t;
    if (!p.plan) {
      const knows = Math.random() < 0.58, wrong = () => { let k; do k = Math.floor(Math.random() * r.n); while (k === r.good); return k; };
      const swapped = r.swap && r.swapped;
      p.plan = { at: P.t + (swapped ? 0.5 : 0.8) + Math.random() * (swapped ? 0.9 : 2.4), go: knows ? r.good : wrong(), dx: (Math.random() - 0.5) * 0.6, dy: (Math.random() - 0.5) * 0.5 };
      if (Math.random() < 0.3) { p.plan.then = p.plan.go; p.plan.go = wrong(); p.plan.turn = 1.5 + Math.random() * 0.7; }
    }
    const k = p.plan;
    if (P.t < k.at) return;
    if (k.then != null && left < k.turn) { k.go = k.then; k.then = null; }
    const q = this.cell(r, r.cells[k.go]), tx = q.x + q.w * (0.5 + k.dx), ty = q.y + q.h * (0.56 + k.dy), d = Math.hypot(tx - p.x, ty - p.y);
    if (d > 5) { p.ix = (tx - p.x) / d; p.iy = (ty - p.y) / d; }
    else if (left < 1.6 && Math.random() < dt * 0.9) {
      const o = P.players.find(z => z !== p && !z.fall && Math.hypot(z.x - p.x, z.y - p.y) < 34);
      if (o) { const v = Math.atan2(o.y - p.y, o.x - p.x); p.dir = (Math.round(v / (Math.PI / 4)) + 8) % 8; P.shove(p); }
    }
  },

  over(P) { return P.t >= P.total; },
  passed(P, p) { return p.pts >= 5; },
  stars(P, p) { return p.pts >= 8 ? 3 : p.pts >= 7 ? 2 : 1; },
};
