// Coffeehouse Rush (chapter 11). A big idea is ordered up top: carry coffee to the thinker
// whose idea it is. The cup stays on their table and they tip you: the tips pile up on your
// tray and make the next order worth more. A wrong one, or a shove from a rival, and they spill.
//
// Kept calm on purpose (D found the first version too confusing): six thinkers at a time,
// plain walking, and one surprise, when some of them go home and others take their tables.
import { GOLD, GOOD, BAD, INK, vec } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { roomTex, propTex, peopleTex, titleTex, nameOf, UP, inPit, SEATS, COUNTER, HEARTH, FIRE, WALL, FRONT, STAIR_A, STAIR_B, RAIL } from './coffee-art.js';

const TIME = 85, NEED = 10, MAX = 8;                           // seconds, right minus wrong, most tips that show
const SPEED = 112;
const SWAPS = [30, 58], SWAP_WARN = 2.6, FLY = 1.1;            // when new thinkers come in
const worth = n => 10 + Math.min(n, 5) * 2;                    // an order, with n tips already on the tray
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- the lie of the room ----------
const BOX = [[COUNTER.x, 111, COUNTER.w, 17], [HEARTH.x, 109, HEARTH.w, 9], [28, 248, 36, 18], [452, 248, 36, 18], ...SEATS.map(([x, d]) => [x, d + 6, 27, 9])];   // x, depth, half width, half depth
const solid = (x, d) => x < 8 || x > 472 || d < WALL + 6 || d > 250 || BOX.some(b => Math.abs(x - b[0]) < b[2] && Math.abs(d - b[1]) < b[3]);
// can somebody go from here to there? A small step up is fine, any drop is.
const pass = (x0, d0, x1, d1) => !solid(x1, d1) && UP(x1, d1) - UP(x0, d0) < 9 && !((x1 < RAIL || (x1 >= STAIR_A && x1 < STAIR_B)) && d0 < FRONT !== d1 < FRONT);
const clear = (x0, d0, x1, d1) => { for (let k = 1, x = x0, d = d0; k < 7; k++) { const a = x0 + (x1 - x0) * k / 6, b = d0 + (d1 - d0) * k / 6; if (!pass(x, d, a, b)) return false; x = a; d = b; } return true; };
const nearFree = (x, d) => { for (let r = 0; r < 80; r += 4) for (let a = 0; a < 6.28; a += 0.5) { const u = x + Math.cos(a) * r, v = d + Math.sin(a) * r; if (!solid(u, v)) return [u, v]; } return [240, 160]; };

// Ways for rivals: steps from every 6-pixel square to a goal, filled outward from it.
const G = 6, GW = 80, GH = 43;
let fields = new Map();
let open = null;
function field(tx, td) {
  const at = (i, j) => [i * G + 3, j * G + 3];
  if (!open) { open = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const [x, d] = at(i, j); open[j * GW + i] = [[-3, -3], [3, -3], [-3, 3], [3, 3]].every(([u, v]) => !solid(x + u, d + v)) ? 1 : 0; } }
  const key = Math.floor(td / G) * GW + Math.floor(tx / G), had = fields.get(key); if (had) return had;
  tx = Math.floor(tx / G) * G + 3; td = Math.floor(td / G) * G + 3;
  let c = 0, b = 1e9; for (let q = 0; q < open.length; q++) if (open[q]) { const e = Math.hypot(q % GW * G + 3 - tx, Math.floor(q / GW) * G + 3 - td) + (Math.abs(UP(...at(q % GW, Math.floor(q / GW))) - UP(tx, td)) > 6 ? 99 : 0); if (e < b) { b = e; c = q; } }
  const f = new Uint16Array(GW * GH).fill(9999), q = [c]; f[c] = 0;
  for (let h = 0; h < q.length; h++) { const a = q[h], i = a % GW, j = Math.floor(a / GW); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + u, n = j + v, k = n * GW + m; if (m < 0 || n < 0 || m >= GW || n >= GH || !open[k] || f[k] !== 9999 || !pass(...at(m, n), ...at(i, j))) continue; f[k] = f[a] + 1; q.push(k); } }
  if (fields.size > 150) fields = new Map();
  fields.set(key, f); return f;
}
// which way to push, from where p is and how fast it slides, to get to a spot
export function steer(p, tx, td) {
  const f = field(tx, td); let i = clamp(Math.floor(p.x / G), 0, GW - 1), j = clamp(Math.floor(p.y / G), 0, GH - 1), u = tx, v = td, far = Math.hypot(tx - p.x, td - p.y);
  if (f[j * GW + i] === 9999) { let b = 1e9; for (let n = -2; n < 3; n++) for (let m = -2; m < 3; m++) { const k = (j + n) * GW + i + m; if (f[k] < 9999 && Math.hypot(m, n) < b) { b = Math.hypot(m, n); u = (i + m) * G + 3; v = (j + n) * G + 3; } } far = 99; }
  else if (far > 14) {
    for (let k = 0; k < 4; k++) {                                         // look a few squares ahead, so corners come out round
      let b = f[j * GW + i], m = 0, n = 0; if (!b) break;
      for (const [w, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + w, c = j + q; if (a < 0 || c < 0 || a >= GW || c >= GH) continue; const e = f[c * GW + a] + (w && q ? 0.1 : 0); if (w && q && (f[j * GW + a] === 9999 || f[c * GW + i] === 9999)) continue; if (e < b && pass(i * G + 3, j * G + 3, a * G + 3, c * G + 3)) { b = e; m = w; n = q; } }
      if ((!m && !n) || (k && !clear(p.x, p.y, (i + m) * G + 3, (j + n) * G + 3))) break; i += m; j += n; u = i * G + 3; v = j * G + 3;
    }
    far = Math.max(far, 20);
  }
  const d = Math.hypot(u - p.x, v - p.y) || 1, sp = Math.min(SPEED, far * 4.5), wx = (u - p.x) / d * sp, wy = (v - p.y) / d * sp;
  const ax = wx + (wx - p.vx) * 0.9, ay = wy + (wy - p.vy) * 0.9, m = Math.hypot(ax, ay);
  return m < 14 ? [0, 0] : [ax / m, ay / m];
}
// where to stand to serve each seat
const SPOT = SEATS.map(([x, d], i) => (i === 5 ? [x - 34, d + 2] : [x, d + 22]));

export const coffee = {
  id: 'coffee', name: 'Coffeehouse Rush', line: 'Bring coffee to the thinker who had each big idea', ownGoal: true, quietNames: true,
  how: [['Arrows', 'Walk to the thinker whose idea is up top'], ['SPACE', 'Serve the coffee. Away from a table: shove a rival']],
  goal: { text: `${NEED} more right than wrong` }, endWord: 'Closing time!',
  steer, SEATS, SPOT, COUNTER,
  sky: S => titleTex(S),

  build(P) {
    const S = P.S, pairs = P.facts.pairs, names = pairs.map(q => q.a);
    roomTex(S); propTex(S); peopleTex(S, names);
    const put = (key, x, y, sy, ox = 0.5, oy = 1) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); i.sy = sy; P.actors.add(i); return i; };
    const f = P.floor;
    f.add(S.add.image(0, 0, 'cof_street').setOrigin(0)); P.coach = S.add.image(-90, 90, 'cof_carriage').setOrigin(0.5, 1); f.add(P.coach);
    P.rain = S.add.tileSprite(96, 10, 384, 86, 'cof_rain').setOrigin(0); f.add(P.rain); f.add(P.flash = S.add.rectangle(96, 10, 384, 86, 0xe8f0ff).setOrigin(0).setVisible(false));
    f.add(S.add.image(0, 0, 'cof_room').setOrigin(0));
    // fire and candles
    P.glows = [[FIRE[0], 104, 1.5], [240, 176, 0.8], [250, 98, 1], [150, 54, 0.5], [359, 54, 0.5], [308, 54, 0.4]].map(([x, y, k], i) => { const g = S.add.image(x, y, 'cof_glow').setBlendMode('ADD').setScale(k); (i > 1 ? f : P.fx).add(g); g.k = k; return g; });
    f.add(P.flame = S.add.image(FIRE[0], FIRE[1] - 1, 'cof_flame_0').setOrigin(0.5, 1));
    // furniture and the people nobody wrote a book about
    P.barista = put('cof_barista', 232, 108, 112); put('cof_counter', COUNTER.x, 129, 127); put('cof_rail', 0, FRONT - 21, FRONT - 0.5, 0); put('cof_banister', STAIR_A - 3, FRONT + 1, FRONT - 0.5, 0);
    P.guests = [['cof_g0', 14, 238], ['cof_g1', 44, 236], ['cof_g2', 438, 236], ['cof_g3', 466, 238]].map(([k, x, y], i) => { const g = put(k, x, y, y); g.y0 = y; g.i = i; g.setTint(0xc8b0b8); g.setFlipX(i % 2 === 1); return g; });
    put('cof_chess', 28, 262, 249); put('cof_chess', 452, 262, 249).setFlipX(true);
    // tables stay, thinkers move between them with everything they own
    SEATS.forEach(([x, d], i) => { const y = d - UP(x, d); put(i === 4 ? 'cof_round' : 'cof_table', x, y + 16, d + 13); });
    P.who = names.map((full, i) => {
      const n = nameOf(full), t = P.text(0, 0, n, 12, '#fff0c8'); t.setStroke('#2a1218', 3);
      const w = { i, full, n, idea: pairs[i].b, why: pairs[i].why, seat: -1, mood: 0, im: put('cof_p_' + n, 0, 0, 0), stuff: put('cof_t_' + n, 0, 0, 0), t, drip: put('cof_drip', 0, 0, 0).setVisible(false), fume: put('cof_fume', 0, 0, 0).setVisible(false), cup: put('cof_full', 0, 0, 0).setVisible(false), hint: S.add.image(0, 0, 'pt_arrow').setVisible(false) };
      P.signs.add(t); P.signs.add(w.hint); return w;
    });
    // who sits where, and every change of seats, from the shared dice
    const deal = mix(names.map((_, i) => i), P.rnd); let seat = deal.slice(0, SEATS.length), out = deal.slice(SEATS.length);
    seat.forEach((w, s) => this.sit(P, P.who[w], s)); out.forEach(w => this.sit(P, P.who[w], -1));
    P.swaps = SWAPS.map(t => {
      // three go home, three others take their tables
      const s = mix(SEATS.map((_, i) => i), P.rnd).slice(0, Math.min(3, out.length)), come = out.splice(0, s.length), moves = [];
      s.forEach((a, i) => { moves.push({ w: seat[a], from: a, to: -1 }, { w: come[i], from: -1, to: a }); out.push(seat[a]); seat[a] = come[i]; });
      return { t, moves, st: 0 };
    });
    // the words explaining the last answer hang on the wall under the plank, clear of the floor
    P.whyBox = S.add.container(270, 60).setVisible(false); P.hud.add(P.whyBox);
    P.whyBox.add([P.whyG = S.add.image(0, 1, plate(S, 234, 27, 'green')), P.whyR = S.add.image(0, 1, plate(S, 234, 27, 'red')), P.whyT = P.text(0, 0, '', 12, INK)]);
    P.players.forEach((p, i) => {
      p.x = [172, 214, 268, 312][i]; p.y = 158; p.skill = 0.6 + P.rnd() * 0.16; p.pace = 0.84 + P.rnd() * 0.08;
      p.right = p.wrong = p.tower = 0; p.lx = p.ly = 0; p.ovx = p.ovy = 0; p.deck = []; p.order = null;
      const im = k => { const q = S.add.image(0, 0, k); P.actors.add(q); return q; };
      p.tray = im('cof_tray'); p.cups = Array.from({ length: MAX }, () => im('cof_tip')); p.full = im('cof_full');
      p.bang = P.text(0, 0, '!', 18, '#ff6a5a').setStroke('#fff4d8', 4).setVisible(false); P.signs.add(p.bang);      // a rival who is coming for a tower
      p.mirror = S.add.image(0, 0, 'pt_px').setOrigin(0.5, 0).setFlipY(true).setAlpha(0.2).setVisible(false); P.shadows.add(p.mirror);
    });
    P.passText.setText(`0/${NEED}`);
  },

  // ---------- thinkers ----------
  sit(P, w, s) {
    w.seat = s; w.fly = null; w.cup.setVisible(false); w.cupTill = 0; const on = s >= 0;
    w.im.setVisible(on).setAngle(0); w.stuff.setVisible(on); w.t.setVisible(on); w.hint.setVisible(false);
    if (!on) { w.drip.setVisible(false); w.fume.setVisible(false); w.mood = 0; return; }
    const [x, d] = SEATS[s], y = d - UP(x, d); w.x = x; w.d = d; w.y = y;
    w.im.setPosition(x, y + 1); w.im.sy = d; w.stuff.setPosition(x, y + 3); w.stuff.sy = d + 13.1; w.t.setPosition(clamp(x, w.t.width / 2 + 2, 478 - w.t.width / 2), y + 8);
  },
  swap(P) {
    for (const s of P.swaps) {
      const k = P.t - s.t; if (k < -SWAP_WARN || s.st === 3) continue;
      if (s.st === 0) { s.st = 1; P.shout('New guests!', '#8df4ff', 88, 14); sfx.play('alarm'); }
      if (k < 0) { for (const m of s.moves) if (m.from >= 0) { const w = P.who[m.w]; w.hint.setVisible(Math.floor(P.t * 6) % 2 === 0).setPosition(w.x, w.y - 42 + Math.sin(P.t * 10) * 2); w.hop = 0.1; } continue; }
      if (s.st === 1) {
        s.st = 2; sfx.play('whoosh');
        for (const m of s.moves) { const w = P.who[m.w], a = m.from < 0 ? [240, 290] : SEATS[m.from], b = m.to < 0 ? [240, 300] : SEATS[m.to]; w.seat = -1; w.fly = [a[0], a[1] - UP(...a), b[0], b[1] - UP(...b)]; w.im.setVisible(true); w.cup.setVisible(false); w.stuff.setVisible(false); w.t.setVisible(false); w.hint.setVisible(false); w.drip.setVisible(false); w.fume.setVisible(false); w.mood = 0; if (m.from >= 0) P.puff(a[0], w.y - 10, 0xfff0d0, 8, 50, 'pt_puff', 0.5, 0); }
      }
      const q = Math.min(1, k / FLY);
      for (const m of s.moves) { const w = P.who[m.w]; if (!w.fly) continue; const [x0, y0, x1, y1] = w.fly; w.im.setPosition(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 52).setAngle((x1 > x0 ? 360 : -360) * q); w.im.sy = 400; }
      if (q >= 1) { s.st = 3; for (const m of s.moves) { const w = P.who[m.w]; this.sit(P, w, m.to); if (m.to >= 0) { P.puff(w.x, w.y - 6, 0xfff0d0, 8, 50, 'pt_puff', 0.5, 0); w.hop = 0.4; } } sfx.play('hit'); }
    }
  },
  // Somebody new to serve: whoever sits here now and is not about to leave. Missed ideas come back.
  next(P, p) {
    const going = P.swaps.filter(s => s.st < 3 && s.t - P.t < 9).flatMap(s => s.moves.filter(m => m.to < 0).map(m => m.w)), ok = i => P.who[i].seat >= 0 && !going.includes(i) && i !== p.order;
    let k = p.deck.findIndex(ok);
    if (k < 0) { p.deck = p.deck.concat(mix(P.who.map(w => w.i), Math.random)); k = p.deck.findIndex(ok); }
    if (k < 0) { p.order = null; return; }
    p.order = p.deck.splice(k, 1)[0]; p.since = P.t;
  },
  near(P, p) {
    let best = null, b = 17;
    for (const w of P.who) { if (w.seat < 0) continue; const d = Math.hypot(Math.max(0, Math.abs(p.x - w.x) - 26), Math.max(0, Math.abs(p.y - w.d - 6) - 10)); if (d < b && Math.abs(UP(p.x, p.y) - UP(w.x, w.d)) < 9) { b = d; best = w; } }
    return best;
  },

  // ---------- every frame ----------
  step(P, dt) {
    const left = TIME - P.t, me = P.me;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 12 ? 0xff6a5a : 0xffd75e);
    this.swap(P);
    for (const p of P.players) if (P.owns(p) && !p.gone && (p.order == null || P.who[p.order].seat < 0 && !P.who[p.order].fly)) this.next(P, p);
    const at = this.near(P, me), o = me.order != null && P.who[me.order];
    if (o) P.ask(o.idea, at ? `SPACE: serve ${at.full}?` : 'Which thinker is it?', at ? GOLD : '#a8d8ff', true);
    if (P.lit !== at) { P.lit = at; for (const w of P.who) w.t.setColor(w === at ? '#ffe45a' : '#fff0c8'); }
    if (P.whyT.text && P.t > P.whyTill) { P.whyBox.setVisible(false); P.whyT.setText(''); }
    if (P.rowT !== me.right - me.wrong) { P.rowT = me.right - me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },

  explain(P, s, good) { P.whyG.setVisible(good); P.whyR.setVisible(!good); P.fit(P.whyT.setText(s), 228, 28, 13); P.whyBox.setVisible(true).setScale(1, 0.6); P.tween({ targets: P.whyBox, scaleY: 1, duration: 150, ease: 'Back.easeOut' }); P.whyTill = P.t + (good ? 3.2 : 4.6); },

  // ---------- serving ----------
  act(P, p) {
    if (p.stun > 0) return;
    const w = this.near(P, p);
    if (!w) { P.shove(p); return; }
    if (p.order == null || P.t < (p.served || 0)) return;
    p.served = P.t + 0.35;
    const ok = w.i === p.order;
    if (p.me) this.explain(P, ok ? w.why : `Not ${w.n}. ${P.who[p.order].why}`, ok);
    if (ok) { p.right++; p.streak++; p.pts = p.right - p.wrong; p.score += worth(p.tower); p.tower = Math.min(MAX, p.tower + 1); }
    else { p.wrong++; p.streak = 0; p.pts = p.right - p.wrong; if (p.me) P.remember(P.who[p.order].why); p.deck.splice(2, 0, p.order); p.stun = 0.3; p.vx *= 0.2; p.vy *= 0.2; }
    const lost = ok ? 0 : p.tower; p.tower -= lost;
    P.tell(p, 'serve', w.i, ok ? 1 : 0, lost); this.served(P, p, w, ok, lost);
    this.next(P, p);
  },
  // what everybody sees when an order lands
  served(P, p, w, ok, lost) {
    const y = w.y - 30; w.mood = ok ? 1 : -1; w.till = P.t + (ok ? 1.6 : 3.4); w.from = P.t;
    // the cup goes from the tray to the table (or over the wrong head), and a fresh one is poured
    const f = P.S.add.image(p.x + 5, p.y - UP(p.x, p.y) - 37, 'cof_full'); f.sy = 420; P.actors.add(f); p.pour = P.t + 0.7;
    P.tween({ targets: f, x: w.x, y: ok ? w.y : w.y - 24, angle: ok ? 0 : 180, duration: 230, ease: 'Quad.easeOut', onComplete: () => { f.destroy(); if (ok && w.seat >= 0) { w.cupTill = P.t + 7; w.cup.setPosition(w.x, w.y + 5).setVisible(true); w.cup.sy = w.d + 13.2; } } });
    if (ok) { P.S.time.delayedCall(260, () => { if (P.dead) return; const c = P.S.add.image(w.x, w.y - 12, 'cof_coin'); c.sy = 421; P.actors.add(c); P.tween({ targets: c, x: p.x, y: p.y - UP(p.x, p.y) - 38, duration: 260, onComplete: () => c.destroy() }); }); P.puff(w.x, y, 0xffe48a, 10, 70, 'pt_star', 0.6, 40); P.float(p.x, p.y - UP(p.x, p.y) - 46, '+' + worth(Math.max(0, p.tower - 1)), GOLD); if (p.me) sfx.play('ok'); }
    else { P.puff(w.x, y - 2, 0x7a3e22, 22, 110, 'pt_px', 0.8, 260); P.float(w.x, y - 16, 'Splash!', BAD); if (p.me) { sfx.play('bad'); P.shake(0.3); } this.spray(P, p, lost); }
  },
  spray(P, p, n) { const y = p.y - UP(p.x, p.y) - 36; for (let i = 0; i < n; i++) P.puff(p.x, y - i * 3, 0xffffff, 1, 110, 'cof_coin', 0.9, 330); },
  // A shove spills the tips.
  crash(P, p, how) {
    if (!p.tower) return;
    const n = p.tower, x = Math.round(p.x), d = Math.round(p.y);
    P.tell(p, 'crash', n, x, d); this.crashed(P, p, n, x, d);
    p.streak = 0; p.lx = p.ly = 0; p.safe = P.t + 4; p.blink = P.t + 1.5; p.stun = Math.max(p.stun, 0.4);
    if (p.me && !how) P.float(p.x, p.y - UP(p.x, p.y) - 58, 'Your tips!', BAD, 18);
  },
  crashed(P, p, n, x, d) {
    this.spray(P, p, n); p.tower = 0;
    const y = d - UP(x, d); P.puff(x, y - 24, 0xffffff, 8, 90, 'pt_star', 0.4, 0);
    if (p.me) P.shake(0.15); sfx.play('crack');
  },
  event(P, p, type, a) {
    if (type === 'serve') this.served(P, p, P.who[a[0]], !!a[1], a[2]);
    else if (type === 'crash') this.crashed(P, p, ...a);
  },
  onHit(P, p) { p.vx = p.kx; p.vy = p.ky; p.kx = p.ky = 0; this.crash(P, p); },

  // ---------- walking ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    p.ovx = p.vx; p.ovy = p.vy;
    if (p.dash > 0) { p.dash -= dt; const v = vec(p.dir); p.vx = v[0] * 235; p.vy = v[1] * 235; P.shoves(p); }
    else if (!p.z) { const k = 1 - Math.exp(-dt * (m ? 13 : 16)), sp = SPEED * (p.bot ? p.pace : 1); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k; }
    if (m && p.dash <= 0) p.dir = (Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) + 8) % 8;
    // walls and tables bounce you back a little; walking off the gallery drops you
    const u0 = UP(p.x, p.y), nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (solid(p.x, p.y)) [p.x, p.y] = nearFree(p.x, p.y);
    let bump = 0;
    if (pass(p.x, p.y, nx, p.y)) p.x = nx; else { bump = Math.abs(p.vx); p.vx = 0; }
    if (pass(p.x, p.y, p.x, ny)) p.y = ny; else { bump = Math.max(bump, Math.abs(p.vy)); p.vy = 0; }
    if (bump > 150) { P.puff(p.x + p.ovx * 0.05, p.y - UP(p.x, p.y) - 10 + p.ovy * 0.05, 0xfff0d0, 3, 40, 'pt_puff', 0.3, 0); if (p.me) sfx.play('hit'); p.dash = 0; }
    const u1 = UP(p.x, p.y); if (u0 - u1 > 5) { p.z += u0 - u1; p.vz = 0; if (u0 - u1 > 12) { p.vz = 60; if (p.me) sfx.play('whoosh'); } }
    if (p.z > 0) { p.vz = (p.vz || 0) - 420 * dt; p.z += p.vz * dt; if (p.z <= 0) { p.z = 0; p.thud = Math.min(1, -p.vz / 150); if (p.thud > 0.6) P.puff(p.x, p.y - u1, 0xffffff, 5, 40, 'pt_puff', 0.3, 0); } }
    const v = Math.hypot(p.vx, p.vy); p.mv = m > 0 && v > 12;
  },
  mine(P, p, dt) {
    // waiters who touch bounce apart
    for (const o of P.players) { if (o === p || o.gone || p.dash > 0 || p.stun > 0) continue; const dx = p.x - o.x, dy = (p.y - o.y) * 1.3, d = Math.hypot(dx, dy); if (d < 13 && d > 0.1 && P.t > (p.bumped || 0)) { p.bumped = P.t + 0.5; p.vx += dx / d * 70; p.vy += dy / d * 70; if (p.me) sfx.play('hit'); } }
    // the pile leans back a little as you walk: only for looks
    const k = Math.min(1, dt * 7); p.lx += (-p.vx / SPEED * 0.3 - p.lx) * k; p.ly += (-p.vy / SPEED * 0.1 - p.ly) * k;
  },

  // ---------- drawing ----------
  look(P, p) { p.up = UP(p.x, p.y); },
  draw(P, dt) {
    const t = P.t + 9; P.sky.setVisible(P.phase !== 'play');       // the title picture is behind everything
    P.flame.setTexture('cof_flame_' + Math.floor(t * 9) % 4); P.glows.forEach((g, i) => g.setAlpha(0.72 + Math.sin(t * (7 + i) + i * 2) * 0.1 + Math.sin(t * 17 + i) * 0.05));
    P.rain.tilePositionY = -t * 210; P.rain.tilePositionX = t * 60; P.coach.setX((t * 58) % 900 - 100).setY(90 + (Math.sin(t * 13) > 0.4 ? 1 : 0));
    if (Math.random() < dt * 5) P.puff(FIRE[0] + (Math.random() - 0.5) * 22, FIRE[1] - 14, 0xffb04a, 1, 14, 'pt_px', 0.8, -30); if (Math.random() < dt * 4) P.puff(211, 90, 0xffffff, 1, 8, 'cof_steam', 0.9, -26);
    P.barista.hop = Math.max(0, (P.barista.hop || 0) - dt); P.barista.setX(231 + Math.sin(t * 0.7) * 7).setY(108 - Math.abs(Math.sin(P.barista.hop * 12)) * 5).setFlipX(Math.cos(t * 0.7) > 0);
    for (const g of P.guests) g.setY(g.y0 + (Math.sin(t * 2.3 + g.i * 1.7) > 0.5 ? 1 : 0));
    // thinkers: nod while they wait, jump for joy, or sit there with the cup on their head
    for (const w of P.who) {
      if (w.seat < 0) continue;
      w.hop = Math.max(0, (w.hop || 0) - dt); if (w.mood && P.t > w.till) w.mood = 0;
      const joy = w.mood === 1 || w.hop > 0, wet = w.mood === -1, y = w.y + 1 - (joy ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 1.9 + w.i * 1.3) > 0.7 ? 1 : 0), x = w.x + (wet ? Math.sin(t * 34) * 1.4 : 0);
      w.im.setPosition(x, y).setFlipX(w.i !== 6 && Math.sin(t * 0.4 + w.i * 2.1) > 0.2 && !wet);
      if (w.cupTill && P.t > w.cupTill) { w.cupTill = 0; w.cup.setVisible(false); }
      w.drip.setVisible(wet); w.fume.setVisible(wet && P.t - w.from > 0.5); if (wet) { w.drip.setPosition(x, y - 12); w.drip.sy = w.d + 0.2; w.fume.setPosition(w.x + (w.x > 430 ? -22 : 22), y - 27 - (Math.sin(t * 9) > 0 ? 1 : 0)); w.fume.sy = 420; }
    }
    for (const p of P.players) this.tower(P, p, dt);
    const me = P.me, x = Math.round(me.x), top = me.y - me.up - (me.z || 0) - 47 - me.tower * 5;
    if (me.mark) me.mark.setPosition(x + me.lx * 8, Math.max(10, top + Math.sin(t * 6) * 1.5)).setAlpha(me.tower > 3 ? 0 : 1);
  },
  tower(P, p, dt) {
    const hide = !!p.gone, n = p.tower; if (!P.owns(p)) { const k = Math.min(1, dt * 12); p.lx += ((p.nlx || 0) - p.lx) * k; p.ly += ((p.nly || 0) - p.ly) * k; }
    const u = UP(p.x, p.y), x = p.x, y = p.y - u - (p.z || 0) - 31 + (p.mv && Math.floor(p.walkT / 130) % 2 ? 1 : 0), l = Math.hypot(p.lx, p.ly), sy = p.y + 0.1, shake = l > 0.55 && n ? Math.sin(P.t * 60) * (l - 0.55) * 2.4 : 0;
    p.tray.setVisible(!hide).setPosition(Math.round(x), Math.round(y)).setAngle(p.lx * 7); p.tray.sy = sy;
    // each cup leans a little more than the one under it
    const reach = 4 + n * 1.5; let cx = x, cy = y;
    const spot = k => { const f = n ? (k + 1) / (n + 1) : 1, b = f ** 1.5; cx = x - 6 + p.lx * reach * b + shake * f; cy = y - 5 - k * 3; };
    p.cups.forEach((c, k) => { const on = k < n && !hide; c.setVisible(on); if (!on) return; spot(k); c.setPosition(Math.round(cx), Math.round(cy)).setAngle(p.lx * 14); c.sy = sy + 0.01 * (k + 1); });
    cx = x + 5; cy = y - 6; p.full.setVisible(!hide && P.phase === 'play' && !(p.pour > P.t)).setPosition(Math.round(cx), Math.round(cy)).setAngle(p.lx * 30); p.full.sy = sy + 0.2;
    if (p.me && Math.random() < dt * 5) P.puff(cx, cy - 8, 0xffffff, 1, 6, 'cof_steam', 0.6, -24);
    p.bang.setVisible(!hide && !!p.hunt && Math.floor(P.t * 8) % 3 > 0).setPosition(x + 16, y + 6);
    // the polish shows you upside down
    const shine = !hide && inPit(p.x, p.y); p.mirror.setVisible(shine); if (shine && p.sheet) p.mirror.setTexture(p.sheet, p.img.frame.name).setPosition(Math.round(x), Math.round(p.y - u + (p.z || 0)) - 2);
  },

  // ---------- rivals ----------
  bot(P, p, dt) {
    if (p.wait > 0) { p.wait -= dt; const [x, y] = steer(p, p.x, p.y); p.ix = x; p.iy = y; return; }
    if (p.hunt) {
      const o = p.hunt, d = Math.hypot(o.x - p.x, o.y - p.y); if (P.t > p.huntTill || !o.tower) { p.hunt = null; return; }
      [p.ix, p.iy] = steer(p, o.x, o.y); if (d < 34 && P.t > p.huntAt) { p.dir = (Math.round(Math.atan2(o.y - p.y, o.x - p.x) / (Math.PI / 4)) + 8) % 8; P.shove(p); p.hunt = null; p.wait = 0.4; } return;
    }
    // now and then a rival comes for your tips, with a "!" over its head, and then leaves you alone
    if (P.t > 20 && p.cool <= 0 && Math.random() < dt * 0.05) { const v = P.players.filter(o => o !== p && !o.gone && o.tower > 1 && !(o.safe > P.t) && (o.bot || P.t > (o.peace || 0)) && Math.hypot(o.x - p.x, o.y - p.y) < 120); if (v.length) { p.hunt = v[Math.floor(Math.random() * v.length)]; if (!p.hunt.bot) p.hunt.peace = P.t + 15; p.huntTill = P.t + 3.2; p.huntAt = P.t + 1.3; } }
    if (p.order == null) return;
    if (p.forOrder !== p.since) { p.forOrder = p.since; p.wait = 1.3 + Math.random() * 1.5; const all = P.who.filter(w => w.seat >= 0 && w.i !== p.order); p.pick = Math.random() < p.skill || !all.length ? p.order : all[Math.floor(Math.random() * all.length)].i; return; }
    const w = P.who[p.pick]; if (w.seat < 0) { if (!w.fly) p.pick = p.order; return; }
    if (this.near(P, p) === w && Math.hypot(p.vx, p.vy) < 90) { this.act(P, p); return; }
    [p.ix, p.iy] = steer(p, ...SPOT[w.seat]);
  },

  pack: p => [p.tower, Math.round(p.lx * 50), Math.round(p.ly * 50), p.hunt ? 2 : 0, p.right, p.wrong],
  unpack(P, p, a) { p.tower = a[0] || 0; p.nlx = (a[1] || 0) / 50; p.nly = (a[2] || 0) / 50; if (p.bot) p.hunt = a[3] & 2 ? p : null; p.right = a[4] || 0; p.wrong = a[5] || 0; },
  over(P) { return P.t >= TIME; },
  passed(P, p) { return p.right - p.wrong >= NEED; },
  stars(P, p) { return p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1; },
};
