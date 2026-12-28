// Rift Run. A course of stone pads over nothing. Each row offers three events:
// only the one that came NEXT holds your weight, the others crumble. Behind you
// the rift eats the course. Uses the chains of an "order" chapter spec.
import { slab, plate } from './art.js';
import { INK, GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';

const PW = 98, PH = 44, GAP = 28, LANES = [62, 125, 188], ISLE = 96, LEDGE = 32;   // pad size, gap to jump, top of each lane
const PACE = 6.4;       // seconds the rift gives you for each row
const HEARTS = 4, AIR = 0.52, ROWS = 8;
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const dash = {
  id: 'dash', endWord: 'Finish!', name: 'Rift Run', line: 'Jump along history in the right order',
  how: [['Arrows', 'Run. You stop safely at an edge'], ['SPACE', 'Jump the gap. Land on what came NEXT'], ['Hearts', 'A wrong pad costs one and crumbles. Get off, quick']],
  goal: { text: 'reach the end before the rift does' },
  speed: 118,

  build(P) {
    const S = P.S, chains = mix(P.facts.chains, P.rnd), rows = [], isles = [];
    let x = 40;
    const isle = (w, title) => { const o = { x, y: LANES[0], w, h: LANES[2] + PH - LANES[0], title, safe: true, isle: true }; isles.push(o); x += w + GAP; return o; };
    P.pads = [];
    const all = chains.flatMap(c => c.steps);
    for (let ci = 0; ci < chains.length && rows.length < ROWS - 1; ci++) {
      const c = chains[ci], at = isle(ISLE, c.title); at.chain = ci; at.after = ci ? chains[ci - 1].after : null; at.row = rows.length; P.pads.push(at);
      for (let i = 0; i < c.steps.length - 1 && rows.length < ROWS + 1; i++) {
        // a ledge between rows: a safe place to read, with every pad in reach
        if (i) { const g = isle(LEDGE, ''); g.row = rows.length; P.pads.push(g); }
        // the traps are mostly things that came later in the same story
        const later = mix(c.steps.slice(i + 1), P.rnd), other = mix(all.filter(s => !c.steps.includes(s)), P.rnd);
        const seen = new Set([c.steps[i].t]), lure = [...later, ...other].filter(s => !seen.has(s.t) && seen.add(s.t)).slice(0, 2), opts = mix([c.steps[i], ...lure], P.rnd), row = { i: rows.length, x, chain: c, step: c.steps[i], n: i, pads: [] };
        opts.forEach((s, l) => { const pad = { id: rows.length * 3 + l, x: x + (l === 1 ? 6 : 0), y: LANES[l], w: PW, h: PH, step: s, safe: s === c.steps[i], row: rows.length }; row.pads.push(pad); P.pads.push(pad); });
        rows.push(row); x += PW + 6 + GAP;
      }
    }
    const end = isle(150, 'Finish'); end.end = true; end.row = rows.length; end.after = null; P.pads.push(end);
    P.rowsN = rows.length; P.rows = rows; P.goalX = end.x + 40; P.endX = end.x + end.w;
    P.players.forEach((p, i) => { p.x = 62 + (i % 2) * 34; p.y = 88 + i * 38; p.on = isles[0]; p.home = isles[0]; p.lives = HEARTS; p.row = 0; p.pace = 0.9 + P.rnd() * 0.12; p.lane = (i - 1.5) * 9; p.skill = 0.52 + P.rnd() * 0.16; });
    for (const q of P.pads) this.paint(P, q);
    // the rift behind: slow at first, then steady. It is where it is for everyone.
    P.riftAt = t => t < 7 ? -90 : -90 + (t - 7) * (end.x + 90) / (P.rowsN * PACE);
    P.par = 7 + P.rowsN * PACE;
    P.rift = S.add.container(0, 0); P.world.add(P.rift);
    P.rift.add(S.add.rectangle(-700, 0, 700, 270, 0x1c0a34).setOrigin(0));
    P.riftBits = [];
    for (let i = 0; i < 26; i++) { const b = S.add.image(0, i * 11, 'pt_puff').setTint([0x1c0a34, 0x3a1668, 0x6a2ab0][i % 3]).setScale(4.2 - (i % 3) * 0.9); P.rift.add(b); P.riftBits.push(b); }
    for (let i = 0; i < 9; i++) { const b = S.add.image(0, i * 31, 'pt_star').setTint(0xe0b0ff).setScale(1.2); P.rift.add(b); P.riftBits.push(b); }
    P.heartIcons = Array.from({ length: HEARTS }, (_, i) => { const h = S.add.image(27 + i * 11, 21, 'pt_heart'); P.hud.add(h); return h; });
    P.finished = 0;
  },

  paint(P, q) {
    const S = P.S, c = q.c = S.add.container(q.x + q.w / 2, q.y + q.h / 2);
    c.add(q.im = S.add.image(0, -q.h / 2 - 1, slab(S, P.land, q.w, q.h, '', (q.id || q.x) % 7 + 1)).setOrigin(0.5, 0));
    P.floor.add(c);
    if (q.isle) {
      if (q.w === LEDGE) return;
      const s = q.end ? 'The rift ends here' : q.title, t = P.text(0, -q.h / 2 + 20, s, 14, INK);
      P.fit(t, q.w - 18, 42, 14);
      c.add(S.add.image(0, -q.h / 2 + 20, plate(S, q.w - 10, Math.ceil(t.height / 2) * 2 + 4, 'gold'))); c.add(t);
      if (q.end) for (let i = 0; i < 28; i++) c.add(S.add.rectangle(-q.w / 2 + 30 + (i % 2) * 6, -q.h / 2 + 40 + i * 4.6, 6, 4.6, i % 4 < 2 ? 0xffffff : 0x2a1828).setOrigin(0));
      return;
    }
    const t = q.t = P.text(0, 0, q.step.t, 14, INK);
    P.fit(t, PW - 14, PH - 12, 14);
    const pw = PW - 8, ph = Math.ceil(t.height / 2) * 2 + 4;
    q.pw = pw; q.ph = ph; c.add([q.pl = S.add.image(0, 1, plate(S, pw, ph, 'paper')), t]);
  },

  padAt(P, x, y) { return P.pads.find(q => !q.gone && x > q.x - 3 && x < q.x + q.w + 3 && y > q.y - 2 && y < q.y + q.h + 4); },

  step(P, dt) {
    const rx = P.riftAt(P.t);
    P.riftX = rx;
    P.bar.scaleX = clamp((P.me.x - rx) / 300, 0, 1);
    P.bar.setFillStyle(P.me.x - rx < 110 ? 0xff6a5a : 0xb888ff);
    const row = P.rows[P.me.row];
    if (P.me.state === 3) P.ask('Home safe', P.players.every(p => p.state || p.gone) ? 'Finish!' : 'Watching the others', GOOD);
    else if (P.me.state === 2) P.ask('The rift got you', 'Watch how the others do', BAD);
    else if (P.t > (P.hold || 0)) {
      if (row) P.ask(`${row.chain.title}  (${row.n + 1}/${row.chain.steps.length - 1})`, row.n ? `What came next after: ${row.chain.steps[row.n - 1].t}?` : 'What came first?');
      else P.ask('The last stretch', 'Run for the line!', GOLD);
    }
    P.passText.setText(`Row ${Math.min(P.me.row, P.rowsN)}/${P.rowsN}`);
    // the rift swallows pads
    for (const q of P.pads) if (!q.eaten && q.x + q.w < rx + 6) { q.eaten = q.gone = true; P.tween({ targets: q.c, alpha: 0, scale: 0.5, duration: 300 }); }
    if (P.me.x - rx < 120 && P.t > 8 && Math.floor(P.t * 1.6) !== P.beat) { P.beat = Math.floor(P.t * 1.6); sfx.play('heartbeat'); }
  },

  draw(P, dt) {
    let f = P.me;
    if (f.state) f = P.players.filter(p => !p.state && !p.gone).sort((a, b) => b.x - a.x)[0] || f;
    const want = clamp(f.x - 175, -10, P.endX - 460);
    P.camX += (want - P.camX) * (1 - Math.exp(-5 * dt));
    P.sky.x = 0;
    P.rift.setPosition(P.riftX ?? -90, 0);
    P.riftBits.forEach((b, i) => { b.x = Math.sin(P.t * 3 + i * 1.7) * 7 + (i > 25 ? 8 : -2); if (i > 25) { b.y = (b.y + dt * 60) % 280; b.setAngle(P.t * 200 + i * 40); } });
  },

  mine(P, p, dt) {
    if (p.state) return;
    if (p.fall) {
      p.fall += dt * 1.5;
      if (p.fall > 1.6) {
        if (p.lives <= 0) { p.state = 2; p.hidden = true; if (p.me) sfx.play('lose'); return; }
        // back on the last pad that held, or the first one the rift has not reached
        let h = p.home; if (h.gone) h = P.pads.find(q => q.safe && !q.gone && q.x > P.riftX + 20) || P.pads[P.pads.length - 1];
        p.fall = 0; p.x = h.x + h.w / 2; p.y = h.y + h.h / 2 + 4; p.on = p.home = h; p.row = h.row + (h.isle ? 0 : 1); p.z = 0; p.air = 0; p.stun = 0.35; p.blink = P.t + 1.2; p.kx = p.ky = 0;
      }
      return;
    }
    if (p.x < P.riftX + 4) {
      if (p.me) P.shake(0.4);
      while (p.lives > 0) this.hurt(P, p); this.drop(P, p); if (p.me) P.remember(P.rows[p.row] && P.rows[p.row].step.why); return;
    }
    if (p.air > 0) {
      p.air -= dt;
      const k = 1 - p.air / AIR; p.z = Math.max(0, Math.sin(k * Math.PI) * 26);
      if (p.air <= 0) { p.z = 0; this.touch(P, p); }
      return;
    }
    // the last heart went: the rift takes you even if you got off the pad
    if (p.lives <= 0) { p.paid = true; this.drop(P, p); return; }
    // on the ground an edge stops you: only a jump leaves a pad
    const q = p.on;
    if (q) { p.x = clamp(p.x, q.x + 6, q.x + q.w - 6); p.y = clamp(p.y, q.y + 9, q.y + q.h - 3); if (q.gone) this.drop(P, p); }
    if (q && q.end && p.x > P.goalX) this.finish(P, p);
  },

  touch(P, p) {
    const q = this.padAt(P, p.x, p.y);
    if (!q) return this.drop(P, p);
    const old = p.on; p.on = q; p.paid = false;
    P.puff(p.x, p.y, 0xe8dcc8, 4, 28, 'pt_puff', 0.3, 0);
    if (q.isle) { p.home = q; if (q.row >= p.row) { p.row = q.row; if (p.me && q !== old && q.after) this.note(P, q.after); } if (p.me && q !== old) sfx.play('find'); return; }
    if (q.safe) {
      p.home = q;
      if (q.row >= p.row) {
        p.row = q.row + 1; p.pts = p.row; p.streak++;
        const got = 10 + Math.min(10, (p.streak - 1) * 2); p.score += got; p.pts = p.row;
        if (p.me) { P.float(p.x, p.y - 38, '+' + got); this.note(P, q.step.why); sfx.play('ok'); }
      }
      this.good(P, q);
    } else {
      p.streak = 0; this.hurt(P, p); p.paid = true;      // no second heart for falling with it
      if (p.me) { sfx.play('crack'); P.shake(0.2); P.remember(P.rows[q.row].step.why); }
      if (!q.crack) { this.crack(P, q); P.tell(p, 'crack', q.id); }
    }
  },

  note(P, why) { if (!why) return; P.ask('Yes!', why, GOOD); P.hold = P.t + clamp(1 + why.length * 0.022, 1.6, 3); },
  good(P, q) { if (q.lit) return; q.lit = true; q.im.setTexture(slab(P.S, P.land, q.w, q.h, 'good', q.id % 7 + 1)); q.pl.setTexture(plate(P.S, q.pw, q.ph, 'green')); P.puff(q.x + q.w / 2, q.y + q.h / 2, 0xfff2b0, 8, 60, 'pt_star', 0.6, 20); },
  crack(P, q) {
    if (q.crack) return;
    q.crack = true;
    q.im.setTexture(slab(P.S, P.land, q.w, q.h, 'bad', q.id % 7 + 1)); q.pl.setTexture(plate(P.S, q.pw, q.ph, 'red'));
    P.tween({ targets: q.c, x: q.c.x + 2, yoyo: true, repeat: 7, duration: 40 });
    P.S.time.delayedCall(680, () => {
      if (P.dead) return;
      q.gone = true;
      for (let i = 0; i < 8; i++) P.puff(q.x + Math.random() * q.w, q.y + q.h, 0x8a6a58, 1, 40, 'pt_px', 0.7, 260);
      P.tween({ targets: q.c, y: q.c.y + 170, alpha: 0, angle: 8, duration: 560, ease: 'Quad.easeIn' });
    });
  },
  event(P, src, type, a) { if (type === 'crack') { const q = P.pads.find(z => z.id === a[0]); if (q) this.crack(P, q); } else if (type === 'done') P.finished++; },

  drop(P, p) {
    if (p.fall) return;
    p.fall = 0.01; p.air = 0; p.z = 0; if (!p.paid && p.lives > 0) this.hurt(P, p); p.paid = false; p.streak = 0; p.vx = p.vy = 0;
    P.puff(p.x, p.y, 0xffffff, 6, 45, 'pt_puff', 0.5, 0);
    if (p.me) sfx.play('bad');
  },
  hurt(P, p) {
    p.lives--;
    if (p.me) P.heartIcons.forEach((h, i) => { if (i >= p.lives && !h.out) { h.out = true; P.tween({ targets: h, scale: 0, duration: 250 }); } });
  },

  finish(P, p) {
    const prize = [50, 35, 25, 15][Math.min(3, P.finished)];
    P.finished++; P.tell(p, 'done');
    p.score += prize + p.lives * 5; p.state = 3; p.mv = false; p.dir = 2;
    P.float(p.x, p.y - 40, '+' + (prize + p.lives * 5)); P.puff(p.x, p.y - 20, 0xffd75e, 14, 90, 'pt_star', 0.9, 40);
    if (p.me) { sfx.play('win'); P.shout(['First!', 'Second!', 'Third!', 'Made it!'][Math.min(3, P.finished - 1)]); P.S.time.delayedCall(3500, () => { P.mercy = true; }); }
  },

  act(P, p) {
    if (p.air > 0 || p.fall || p.stun > 0) return;
    p.air = AIR; p.dash = 0;
    if (p.me) sfx.play('whoosh');
    P.puff(p.x, p.y, 0xe8dcc8, 3, 25, 'pt_puff', 0.3, 0);
  },

  bot(P, p, dt) {
    if (p.air > 0) { if (p.leap) { p.ix = p.leap[0]; p.iy = p.leap[1]; } return; }
    const row = P.rows[p.row], stuck = p.on && p.on.crack && !p.on.gone;
    if (!row) {       // the last island
      const e = P.pads[P.pads.length - 1];
      if (p.on === e) { p.ix = 1; return; }
      p.aim = e;
    } else if (p.on && !(p.on.isle && p.on.row === p.row) && !stuck) {
      p.aim = P.pads.find(q => q.isle && q.row === p.row); p.aimRow = -1;
    } else if (!p.aim || p.aim.isle || p.aim.gone || p.aim.crack || p.aimRow !== p.row) {
      if (p.aimRow !== p.row || !p.pick) { p.aimRow = p.row; p.pick = P.t + (stuck ? 0.1 : 1.5 + Math.random() * 2.6); }
      if (P.t < p.pick) {      // each rival thinks on its own spot of the ledge
        const y = 88 + p.i * 40, d = y - p.y; if (Math.abs(d) > 4 && p.on.isle) p.iy = Math.sign(d) * 0.7;
        return;
      }
      p.pick = 0;
      const left = row.pads.filter(q => !q.gone && !q.crack), right = row.pads.find(q => q.safe);
      p.aim = right.gone || Math.random() < (left.length < 3 ? 0.8 : p.skill) ? right : left[Math.floor(Math.random() * left.length)];
    }
    const a = p.aim, o = p.on; if (!a || !o) return;
    // walk to the edge nearest the pad, then jump at it
    const ty = clamp(a.y + a.h / 2 + p.lane, o.y + 10, o.y + o.h - 6), side = a.x > o.x + o.w - 4, tx = side ? o.x + o.w - 7 : clamp(a.x + a.w / 2, o.x + 8, o.x + o.w - 8);
    const d = Math.hypot(tx - p.x, ty - p.y);
    if (d > 4 && !stuck) { p.ix = (tx - p.x) / d; p.iy = (ty - p.y) / d; return; }
    const gx = side ? a.x + 20 + p.lane : a.x + a.w / 2 + p.lane, gy = clamp(a.y + a.h / 2 + p.lane, a.y + 12, a.y + a.h - 8), dx = gx - p.x, dy = gy - p.y, m = Math.max(Math.hypot(dx, dy), 1), reach = AIR * this.speed * p.pace;
    p.leap = [dx / m * Math.min(1, m / reach), dy / m * Math.min(1, m / reach)]; p.ix = p.leap[0]; p.iy = p.leap[1];
    this.act(P, p);
  },

  over(P) { return P.t > P.par + 6 || P.players.every(p => p.state || p.gone) || (P.players.every(p => p.bot || p.gone || p.state) && (P.mercy || P.me.state === 2 && !P.net)); },
  passed(P, p) { return p.state === 3; },
  stars(P, p) { return p.lives >= HEARTS ? 3 : p.lives === HEARTS - 1 ? 2 : 1; },
};
