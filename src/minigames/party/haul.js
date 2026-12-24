// Crate Clash. Crates of history drop into the arena. Grab one, read it, throw it
// through the portal it belongs to. A wrong portal blows up in your face, and a
// shove knocks a rival's crate loose. Uses the facts of a "sort" chapter spec.
import { slab, plate, portalTex, PORTAL_H } from './art.js';
import { INK, GOLD, GOOD, BAD, CREAM, vec } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';

const X0 = 22, Y0 = 62, FW = 436, FH = 172, TIME = 80, NEED = 8;
const COLS = ['#5aa0ff', '#ff9a4a', '#6ad860'];
const SPOTS = { 2: [[62, 158], [418, 158]], 3: [[62, 158], [240, 124], [418, 158]] };      // portal feet
const SLOTS = [[162, 146], [318, 146], [150, 212], [240, 172], [330, 212]];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const haul = {
  id: 'haul', name: 'Crate Clash', line: 'Throw each crate through the right portal',
  how: [['Arrows', 'Run to a crate and read it'], ['SPACE', 'Grab it, then throw it where you face'], ['No crate?', 'SPACE shoves. Rivals drop what they hold']],
  goal: { text: `${NEED} more right than wrong` },
  speed: 116,

  build(P) {
    const S = P.S, bins = P.facts.bins;
    P.floor.add(S.add.image(X0 + FW / 2, Y0 - 1, slab(S, P.land, FW, FH, '', 3)).setOrigin(0.5, 0));
    P.deck = mix(P.facts.items.map((_, i) => i), P.rnd);
    P.spots = SPOTS[bins.length].map(s => s.slice());
    P.gates = bins.map((b, i) => {
      portalTex(S, COLS[i], i);
      const g = { i, x: P.spots[i][0], y: P.spots[i][1], seat: i };
      g.im = S.add.image(g.x, g.y, `pt_portal_${i}_0`).setOrigin(0.5, 1); g.im.sy = g.y - 6; P.actors.add(g.im);
      g.t = P.text(0, 0, b, 15, INK); P.fit(g.t, 104, 26, 15);
      g.pl = S.add.image(0, 0, plate(S, Math.ceil(g.t.width / 2) * 2 + 12, Math.ceil(g.t.height / 2) * 2 + 2, 'gold'));
      g.sign = S.add.container(g.x, g.y - PORTAL_H - 2, [g.pl, g.t]); P.signs.add(g.sign);
      return g;
    });
    P.crates = {};            // id -> crate. An id is slot * 100 + how many fell there before.
    P.slots = SLOTS.map((s, i) => ({ i, x: s[0], y: s[1], n: 0, next: 0.2 + i * 0.35 }));
    P.gold = Array.from({ length: 60 }, () => P.rnd() < 0.13);
    P.wins = 0;
    P.players.forEach((p, i) => { p.x = 165 + i * 50; p.y = 182; p.pace = 0.74 + P.rnd() * 0.1; p.skill = 0.62 + P.rnd() * 0.18; p.right = p.wrong = 0; });
    P.passText.setText(`0/${NEED}`);
    P.swaps = [30, 55];
  },

  fall(P, sl) {
    const S = P.S, id = sl.i * 100 + sl.n, item = P.facts.items[P.deck[(sl.i + sl.n * SLOTS.length) % P.deck.length]], gold = P.gold[(sl.i * 7 + sl.n * 11) % 60];
    const c = { id, item, gold, x: sl.x, y: sl.y, z: 150, st: 'drop', slot: sl };
    c.im = S.add.image(c.x, c.y, gold ? 'pt_crate_gold' : 'pt_crate').setOrigin(0.5, 1); P.actors.add(c.im);
    c.sh = S.add.image(c.x, c.y, 'pt_shadow'); P.shadows.add(c.sh);
    c.t = P.text(0, 0, item.t, 12, INK); P.fit(c.t, 94, 25, 13); if (parseInt(c.t.style.fontSize) < 11) P.fit(c.t, 94, 34, 12);
    c.pl = S.add.image(0, 0, plate(S, Math.ceil(c.t.width / 2) * 2 + 8, Math.ceil(c.t.height / 2) * 2 + 1, gold ? 'gold' : 'paper'));
    c.sign = S.add.container(c.x, c.y - 28, [c.pl, c.t]).setVisible(false); P.signs.add(c.sign);
    P.crates[id] = c; sl.cur = id;
  },
  taken(P, c) { if (c.slot && c.slot.cur === c.id) { c.slot.cur = null; c.slot.n++; c.slot.next = P.t + 1.3; } c.slot = null; },
  gone(P, c) { this.taken(P, c); c.im.destroy(); c.sh.destroy(); c.sign.destroy(); c.st = 'gone'; for (const p of P.players) if (p.carry === c.id) p.carry = null; },

  step(P, dt) {
    const left = TIME - P.t;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (left < 15 && !P.rush) { P.rush = true; P.shout('Double points!'); sfx.play('alarm'); }
    if (P.t > (P.hold || 0)) P.ask(P.rush ? 'Double points!' : 'Where does each crate belong?', P.goal || 'Sort them out', P.rush ? GOLD : CREAM);
    if (P.swaps.length && P.t > P.swaps[0]) { P.swaps.shift(); this.turn(P); }
    for (const s of P.slots) if (s.cur == null && P.t > s.next && left > 3) this.fall(P, s);
    const f = Math.floor(P.t * 9) % 4;
    for (const g of P.gates) {
      g.x += (P.spots[g.seat][0] - g.x) * Math.min(1, dt * 5); g.y += (P.spots[g.seat][1] - g.y) * Math.min(1, dt * 5);
      g.im.setTexture(`pt_portal_${g.i}_${f}`).setPosition(g.x, g.y); g.im.sy = g.y - 6; g.sign.setPosition(g.x, g.y - PORTAL_H - 2);
    }
    for (const id in P.crates) {
      const c = P.crates[id];
      if (c.st === 'gone') { delete P.crates[id]; continue; }
      const who = P.players.find(p => p.carry === c.id && !p.gone);
      if (who) { c.st = 'held'; c.x = who.x; c.y = who.y; c.z = 30 + (who.z || 0); }
      else if (c.st === 'held') { c.st = 'loose'; c.z = 12; }
      if (c.st === 'drop' || c.st === 'loose') { const was = c.z; c.z = Math.max(0, c.z - (c.st === 'drop' ? 260 : 120) * dt); if (was && !c.z) { P.puff(c.x, c.y, 0xe8dcc8, 5, 34, 'pt_puff', 0.35, 0); if (c.st === 'drop' && Math.random() < 0.4) sfx.play('tick'); } }
      if (c.st === 'fly') this.fly(P, c, dt);
      if (c.st === 'gone') { delete P.crates[id]; continue; }
      c.im.setPosition(c.x, c.y - c.z).setAngle(c.st === 'fly' ? (c.spin = (c.spin || 0) + dt * 600 * (c.dx < 0 ? -1 : 1)) : 0); c.im.sy = c.y + (c.st === 'held' ? 1 : 0);
      c.sh.setPosition(c.x, c.y - 1).setVisible(c.st !== 'held').setScale(c.z > 60 ? 0.6 : 1);
      const mine = who && who.me;
      c.sign.setPosition(clamp(c.x, 52, 428), c.y - c.z - 30).setVisible(c.st !== 'fly' && c.z < 60 && (!who || !!mine));
      if (mine) P.signs.bringToTop(c.sign);
    }
    // two people cannot hold one crate: whoever had it first keeps it
    for (const p of P.players) for (const q of P.players) if (p !== q && p.carry != null && p.carry === q.carry && P.owns(p) && (p.got > q.got || (p.got === q.got && p.id > q.id))) { p.carry = null; if (p.me) P.float(p.x, p.y - 34, 'Too slow!', CREAM); }
    if (P.rowT !== P.me.right - P.me.wrong) { P.rowT = P.me.right - P.me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },

  // The portals trade places.
  turn(P) {
    P.shout('Portals move!'); sfx.play('rift'); P.shake(0.2);
    const n = P.gates.length; for (const g of P.gates) { g.seat = (g.seat + 1) % n; P.puff(g.x, g.y - 28, 0xd8b0ff, 10, 70, 'pt_star', 0.6, 0); }
  },

  fly(P, c, dt) {
    c.k += dt / c.dur;
    const k = Math.min(1, c.k); c.x = c.x0 + c.dx * k; c.y = c.y0 + c.dy * k; c.z = 26 * (1 - k) + Math.sin(k * Math.PI) * 26;
    const p = c.by, g = P.gates.find(q => Math.abs(c.x - q.x) < 25 && Math.abs(c.y - (q.y - 4)) < 24 && c.k > 0.15);
    if (g && (P.owns(p))) { P.tell(p, 'in', c.id, g.i); this.arrive(P, p, c, g.i); return; }
    if (k >= 1) { c.x = clamp(c.x, X0 + 14, X0 + FW - 14); c.y = clamp(c.y, Y0 + 24, Y0 + FH - 6); c.st = 'loose'; c.z = 0; c.im.setAngle(0); c.spin = 0; P.puff(c.x, c.y, 0xe8dcc8, 5, 34, 'pt_puff', 0.35, 0); }
  },

  arrive(P, p, c, b) {
    const g = P.gates[b], ok = c.item.b === b, x = g.x, y = g.y - 28;
    this.gone(P, c);
    if (ok) {
      p.streak++; if (P.owns(p)) { p.right++; p.pts = p.right - p.wrong; }
      const far = Math.hypot(c.dx, c.dy) * Math.min(1, c.k) > 62, got = ((c.gold ? 30 : 10) + Math.min(10, (p.streak - 1) * 2) + (far ? 5 : 0)) * (P.rush ? 2 : 1);
      if (P.owns(p)) p.score += got;
      P.puff(x, y, 0xffffff, 12, 90, 'pt_star', 0.6, 0); P.tween({ targets: g.im, scaleX: 1.12, scaleY: 1.12, yoyo: true, duration: 110 });
      P.float(x, y - 16, '+' + got + (far ? ' Long shot!' : ''), p.me ? GOLD : CREAM, p.me ? 16 : 13);
      if (p.me) { sfx.play(c.gold ? 'treasure' : p.streak % 4 === 0 ? 'pickup' : 'ok'); this.why(P, 'Yes!', c.item.why, GOOD); }
    } else {
      p.streak = 0;
      const lost = 10 * (P.rush ? 2 : 1);
      if (P.owns(p)) { p.wrong++; p.pts = p.right - p.wrong; p.score = Math.max(0, p.score - lost); }
      P.puff(x, y, 0xff7a4a, 20, 130, 'pt_puff', 0.6, 0); P.puff(x, y, 0x8a5a30, 10, 120, 'pt_px', 0.8, 240);
      P.float(x, y - 16, '-' + lost, BAD);
      if (P.owns(p)) { const d = Math.hypot(p.x - x, p.y - g.y) || 1; p.safe = 0; P.hit(p, (p.x - x) / d, (p.y - g.y) / d, 260); p.stun = 0.9; }
      if (p.me) { sfx.play('explode'); P.shake(0.4); this.why(P, 'Wrong portal. It is: ' + P.facts.bins[c.item.b], c.item.why, BAD); P.remember(c.item.why); }
    }
  },
  why(P, small, s, col) { P.ask(small, s || '', col); P.hold = P.t + clamp(1.4 + (s || '').length * 0.03, 2, 4); },

  near(P, p) {
    let best = null, bd = 27;
    for (const id in P.crates) { const c = P.crates[id]; if (c.z > 12 || (c.st !== 'drop' && c.st !== 'loose')) continue; const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; best = c; } }
    return best;
  },

  act(P, p) {
    if (p.stun > 0) return;
    if (p.carry != null) {
      const c = P.crates[p.carry]; if (!c) { p.carry = null; return; }
      let v = vec(p.dir), L = 104;
      // a little help: if you face roughly toward a portal in range, the throw goes to it
      let aim = null, bd = 0.62;
      for (const g of P.gates) { const dx = g.x - p.x, dy = g.y - 4 - p.y, d = Math.hypot(dx, dy); if (d > 122) continue; const dot = (dx * v[0] + dy * v[1]) / (d * Math.hypot(...v) || 1); if (dot > bd || d < 26) { bd = d < 26 ? 1 : dot; aim = [dx, dy]; } }
      const [dx, dy] = aim || [v[0] * L, v[1] * L];
      p.carry = null; P.tell(p, 'throw', c.id, Math.round(p.x), Math.round(p.y), Math.round(dx), Math.round(dy));
      this.toss(P, p, c, p.x, p.y, dx, dy); if (p.me) sfx.play('whoosh');
      return;
    }
    const c = this.near(P, p);
    if (c) { p.carry = c.id; p.got = +P.t.toFixed(2); this.taken(P, c); if (p.me) { sfx.play('select'); } return; }
    P.shove(p);
  },
  toss(P, p, c, x, y, dx, dy) { this.taken(P, c); Object.assign(c, { st: 'fly', by: p, x0: x, y0: y, dx, dy, k: 0, dur: 0.22 + Math.hypot(dx, dy) / 420 }); for (const q of P.players) if (q.carry === c.id) q.carry = null; },
  onHit(P, p) { const c = p.carry != null && P.crates[p.carry]; if (!c) return; p.carry = null; c.st = 'loose'; c.x = p.x; c.y = p.y; c.z = 14; P.tell(p, 'drop', c.id, Math.round(p.x), Math.round(p.y)); },

  event(P, p, type, a) {
    const c = P.crates[a[0]]; if (!c || c.st === 'gone') return;
    if (type === 'throw') this.toss(P, p, c, a[1], a[2], a[3], a[4]);
    else if (type === 'in') { if (c.by !== p) c.by = p; c.dx = c.dx || 0; c.dy = c.dy || 0; c.k = c.k || 1; this.arrive(P, p, c, a[1]); }
    else if (type === 'drop') { this.taken(P, c); c.st = 'loose'; c.x = a[1]; c.y = a[2]; if (p.carry === c.id) p.carry = null; p.lost = c.id; }
  },
  pack(p) { return [p.carry ?? -1, p.got || 0]; },
  unpack(P, p, a) {
    const id = a[0] < 0 ? null : a[0]; p.got = a[1];
    if (id === p.carry) return;
    const c = id != null && P.crates[id];
    p.carry = c && c.st !== 'fly' ? id : null; if (c && p.carry === id) this.taken(P, c);
  },

  mine(P, p, dt) {
    p.slow = p.carry != null ? 0.84 : 1;
    p.x = clamp(p.x, X0 + 8, X0 + FW - 8); p.y = clamp(p.y, Y0 + 12, Y0 + FH - 4);
    // portals are solid at the foot
    for (const g of P.gates) { const dx = p.x - g.x, dy = (p.y - (g.y - 4)) * 2.4, d = Math.hypot(dx, dy); if (d < 27 && d > 0.1) { p.x = g.x + dx / d * 27; p.y = g.y - 4 + dy / d * 27 / 2.4; } }
  },

  bot(P, p, dt) {
    if (p.wait > 0) { p.wait -= dt; return; }
    if (p.carry != null) {
      const c = P.crates[p.carry]; if (!c) { p.carry = null; return; }
      if (p.forId !== c.id) { p.forId = c.id; p.wait = 0.5 + Math.random() * 1.1; p.to = Math.random() < p.skill ? c.item.b : Math.floor(Math.random() * P.gates.length); return; }
      const g = P.gates[p.to], dx = g.x - p.x, dy = g.y + 14 - p.y, d = Math.hypot(dx, dy);
      if (d < 64) { p.dir = (Math.round(Math.atan2(g.y - 4 - p.y, g.x - p.x) / (Math.PI / 4)) + 8) % 8; this.act(P, p); p.wait = 0.3 + Math.random() * 0.5; return; }
      p.ix = dx / d; p.iy = dy / d; return;
    }
    // sometimes go after somebody else's crate instead
    if (p.hunt && (p.hunt.carry == null || P.t > p.huntTill)) p.hunt = null;
    if (!p.hunt && p.cool <= 0 && Math.random() < dt * 0.1) { const v = P.players.filter(o => o !== p && o.carry != null); if (v.length) { p.hunt = v[Math.floor(Math.random() * v.length)]; p.huntTill = P.t + 2.5; } }
    let tx, ty;
    if (p.hunt) { tx = p.hunt.x; ty = p.hunt.y; }
    else {
      let c = P.crates[p.want];
      if (!c || (c.st !== 'drop' && c.st !== 'loose')) {
        const taken = P.players.filter(o => o !== p && o.bot).map(o => o.want);
        c = Object.values(P.crates).filter(q => (q.st === 'drop' || q.st === 'loose') && !taken.includes(q.id)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y) + (Math.random() - 0.5) * 60)[0];
        p.want = c ? c.id : null;
      }
      if (!c) return;
      tx = c.x; ty = c.y;
      if (Math.hypot(tx - p.x, ty - p.y) < 14 && c.z < 6) { this.act(P, p); return; }
    }
    const d = Math.hypot(tx - p.x, ty - p.y) || 1;
    p.ix = (tx - p.x) / d; p.iy = (ty - p.y) / d;
    if (p.hunt && d < 30) { p.dir = (Math.round(Math.atan2(ty - p.y, tx - p.x) / (Math.PI / 4)) + 8) % 8; P.shove(p); p.hunt = null; p.wait = 0.5; }
  },

  over(P) { return P.t >= TIME; },
  passed(P, p) { return p.right - p.wrong >= NEED; },
  stars(P, p) { return p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1; },
};
