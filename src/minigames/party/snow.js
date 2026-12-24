// Snowball Square (chapter 14). A winter evening in Peter the Great's new city. A fact
// is on the plank the whole time. Blue Western carriages glide along the palace street
// and red troikas along the canal ice: hit the kind the fact belongs to with a snowball.
//
// Everybody has their own facts, so copying a friend does not help. The sleighs follow
// the shared clock P.t, so they are at the same place on every screen. The thrower's
// computer decides about sleighs, and the computer of whoever is hit decides about hits.
import { GOLD, GOOD, BAD, CREAM, INK, vec } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { landTex, propTex, swept, TRACK, UP, DOWN, STEP_W, BRIDGE, WALLS, STALLS, LAMPS } from './snow-art.js';

const TIME = 85, NEED = 8, V = 240, RANGE = 118;                        // how fast and how far a snowball flies
const LAP = 660, SLEIGHS = [0, 215, 430], GLIDE = 44, LONG = 45;        // three sleighs of a kind, and half the length of one
const BIG = [27, 55], WARN = 3, BIG_V = 118, BIG_X = [66, 414], LANES = [156, 188];      // the great snowball
const NAMES = ['Blue sleigh: ', 'Red sleigh: '], TINT = ['#9ad4ff', '#ffb09a'], DOTS = [0x6ab8ff, 0xff7a6a];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const inBand = (i, y) => y > TRACK[i] - 17 && y < TRACK[i] + 8;
export const sleighX = (i, k, t) => { const s = ((t + 40) * GLIDE + SLEIGHS[k] + i * 100) % LAP - 90; return i ? 480 - s : s; };
function free(x, y) {
  if (x < 10 || x > 470) return false;
  if (UP.some(s => Math.abs(x - s) < STEP_W - 1) && y > 118 && y < 150) return true;
  if (DOWN.some(s => Math.abs(x - s) < STEP_W - 1) && y > 198 && y < 228) return true;
  if (y > 104 && y < 126) return true;                                  // the street
  if (y > 221 && y < 240) return x > BRIDGE.x1 + 8;                     // the ice
  if (y < 144 || y > 203 || (y > 187 && x < BRIDGE.x1 + 9)) return false;
  return !WALLS.some(w => Math.abs(x - w[0]) < 21 && y > w[1] - 8 && y < w[1] + 4) && !STALLS.some(w => Math.abs(x - w[0]) < 25 && y > w[1] - 13 && y < w[1] + 4);
}
// Which kind of sleigh a snowball thrown from here would reach: 0, 1 or null.
export function aims(x, y, d) {
  const v = vec(d);
  for (let s = 0; s < RANGE; s += 5) for (const i of [0, 1]) if (inBand(i, y + v[1] * s) && !(inBand(i, y) && (i ? v[1] < 0 : v[1] > 0))) return i;
  return null;
}

export const snow = {
  id: 'snow', name: 'Snowball Square', line: 'Which kind of sleigh does the fact belong to?',
  how: [['Arrows', 'Run, and face the kind of sleigh that fits the fact'], ['SPACE', 'Throw a snowball. Rivals can be hit too!']],
  goal: { text: `${NEED} more right than wrong` },
  speed: 116, quietNames: true,
  sky: S => { propTex(S); return landTex(S); },

  build(P) {
    const S = P.S, img = (key, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, key).setOrigin(ox, oy), stand = (key, x, y, off = 0) => { const i = img(key, x, y); i.sy = y - off; P.actors.add(i); return i; };
    P.floor.add(S.add.image(0, 0, landTex(S)).setOrigin(0));
    // the river, the building site: small quiet movements far away
    P.skate = [0, 1].map(i => { const k = img('snow_skate' + i, 60, 88 + i * 6); P.floor.add(k); return k; });
    P.block = S.add.image(402, 26, 'snow_block').setOrigin(0.5, 0); P.floor.add(P.block);
    // footprints and splashes stay in the snow until the end of the round
    P.marks = S.add.renderTexture(0, 98, 480, 172).setOrigin(0); P.floor.add(P.marks);
    P.lane = S.add.tileSprite(240, 0, BIG_X[1] - BIG_X[0], 34, 'snow_lane').setVisible(false); P.floor.add(P.lane);
    P.dots = [0, 1, 2, 3].map(i => { const d = S.add.image(0, 0, 'pt_px').setScale(i === 3 ? 1.6 : 1.1); P.shadows.add(d); return d; });
    LAMPS.forEach(([x, y]) => { stand('snow_lamp', x, y); P.signs.add(S.add.image(x, y - 34, 'snow_glow').setBlendMode('ADD')); });
    WALLS.forEach(([x, y]) => stand('snow_wall', x, y + 3, 2)); STALLS.forEach(([x, y], i) => stand('snow_stall' + i, x, y + 3, 3));
    const b = img('snow_bridge', BRIDGE.x0 - 8, 190, 0, 0); b.sy = 262; P.actors.add(b);
    P.signs.add(img('snow_near', 484, 276, 1, 1));
    P.folk = [[76, 106, 2, 0], [150, 105, 1, 0], [232, 106, 4, 0], [300, 105, 1, 0], [343, 106, 5, 0], [436, 105, 3, 0], [37, 236, 6, 1], [57, 250, 7, 1]].map(([x, y, k, side], i) => { const im = stand('snow_p' + k, x, y); if (side) im.sy = 263 + i; im.setFlipX(i % 2 === 1); return { im, y, side, hop: 0, i }; });
    P.sleds = [0, 1].map(i => SLEIGHS.map((_, k) => { const im = S.add.image(0, 0, `snow_sl${i}_0`).setOrigin(0.5, 1).setFlipX(!!i); im.sy = TRACK[i]; P.actors.add(im); return { im, hop: 0, k }; }));
    P.flakes = S.add.tileSprite(0, 0, 480, 270, 'snow_fall').setOrigin(0); P.signs.add(P.flakes);
    // the two names, off the square: one on the scaffolding by the street, one below the ice
    P.facts.bins.forEach((s, i) => { const [x, y] = [[436, 60], [240, 246]][i], t = P.text(x, y - 1, s, 14, '#ffffff', i ? {} : { wrap: 82 }); t.setLineSpacing(-3); P.signs.add([S.add.image(x, y, 'snow_board' + i), t]); });
    // the why, on a strip under the plank, so that the next fact is never hidden
    P.note = S.add.container(240, 60, [S.add.image(0, 0, 'snow_note').setDisplaySize(304, 28), P.text(0, 0, '', 13, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    const items = P.facts.items.map((_, i) => i);
    P.players.forEach((p, i) => {
      p.x = [196, 236, 276, 316][i]; p.y = 178; p.pace = 0.85; p.skill = 0; p.right = p.wrong = p.n = p.miss = 0; p.lock = 0; p.steps = 0; p.atk = 9 + i * 4 + P.rnd() * 5;
      p.deck = [...mix(items, P.rnd), ...mix(items, P.rnd), ...mix(items, P.rnd)]; p.read = 1 + P.rnd() * 1.5;
      p.cap = S.add.image(0, 0, 'snow_splat').setVisible(false); P.fx.add(p.cap);
    });
    mix([0.7, 0.62, 0.55], P.rnd).forEach((k, i) => { const b = P.players.filter(p => p.bot)[i]; if (b) b.skill = k; });      // one good rival, one fair, one poor
    P.rolls = BIG.map(t => ({ t: t + P.rnd() * 3, d: P.rnd() < 0.5 ? 1 : -1, y: LANES[P.rnd() < 0.5 ? 0 : 1] }));
    P.balls = []; P.count = 0; P.calm = 0;
    P.passText.setText(`0/${NEED}`);
  },

  item(P, p) { return P.facts.items[p.deck[p.n % p.deck.length]]; },

  step(P, dt) {
    const left = TIME - P.t, me = P.me;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    for (const b of P.balls) this.fly(P, b);
    P.balls = P.balls.filter(b => !b.gone || (b.im.destroy(), b.sh.destroy(), false));
    this.big(P, dt);
    this.words(P);
    if (P.rowT !== me.right - me.wrong) { P.rowT = me.right - me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },

  // The fact, and under it the kind of sleigh I am facing. Turning changes only the
  // second line, without the plank's little jump: that would be restless.
  words(P) {
    const me = P.me, a = aims(me.x, me.y, me.dir), v = vec(me.dir), bins = P.facts.bins;
    if (P.t >= me.lock) { P.ask(this.item(P, me).t, ' ', CREAM, true); const s = a == null ? 'Face a blue or a red sleigh' : NAMES[a] + bins[a]; if (P.plankB.text !== s) { P.plankB.setText(s).setColor(a == null ? '#c9b8ff' : TINT[a]); P.fit(P.plankB, 292, 25, 16); P.plankB.setY(28); } }
    if (P.note.visible && P.t > P.noteT) P.note.setVisible(false);
    P.dots.forEach((d, i) => d.setPosition(me.x + v[0] * (15 + i * 8), me.y - 2 + v[1] * (13 + i * 7)).setTint(a == null ? 0xffffff : DOTS[a]).setAlpha(me.stun > 0 ? 0 : 0.95 - i * 0.12));
  },
  why(P, head, s, good) {
    const t = P.note.list[1]; t.setText(s).setColor(good ? '#1f5a34' : '#8a2434'); P.fit(t, 292, 26, 13);
    P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + (good ? 3.2 : 4); P.tween({ targets: P.note, scaleY: 1, duration: 160 });
    P.ask('', head, good ? GOOD : BAD);
  },

  // ---------- throwing ----------
  act(P, p) {
    if (p.cool > 0 || p.stun > 0 || P.t < p.lock) return;
    const n = ++P.count, a = [Math.round(p.x), Math.round(p.y), p.dir, +P.t.toFixed(2), n];
    p.cool = 0.5; P.tell(p, 'b', ...a); this.toss(P, p, a, p.play);
    if (p.me) sfx.play('whoosh');
  },
  toss(P, p, [x, y, d, t0, n], play) {
    const S = P.S, im = S.add.image(x, y - 16, 'snow_ball'), sh = S.add.image(x, y, 'pt_shadow').setScale(0.45); P.actors.add(im); P.shadows.add(sh);
    P.balls.push({ by: p, x0: x, y0: y, d, t0, n, im, sh, last: 0, aim: play ? null : aims(x, y, d) });
  },
  splat(P, b, x, y, z, mark) {
    b.gone = true; P.puff(x, y - z, 0xffffff, 6, 60, 'pt_puff', 0.35, 60);
    if (mark) P.marks.draw('snow_splat', x - 9, y - 5 - 98, 0.8);
  },
  // Moves a ball along its line in small steps, so that a slow computer misses nothing.
  fly(P, b) {
    if (b.gone) return;
    const v = vec(b.d), to = (P.t - b.t0) * V;
    while (b.last < to && !b.gone) {
      const s = b.last = Math.min(to, b.last + 6), x = b.x0 + v[0] * s, y = b.y0 + v[1] * s, z = 14 + 9 * Math.sin(Math.min(1, s / RANGE) * Math.PI);
      b.im.setPosition(x, y - z); b.im.sy = y + 2; b.sh.setPosition(x, y);
      for (const o of P.players) {
        if (o === b.by || o.gone || o.safe > P.t || Math.abs(o.x - x) > 13 || Math.abs(o.y - y) > 11) continue;
        if (P.owns(o)) { P.tell(o, 'o', b.by.id, b.n); this.struck(P, o, b.by, v); this.splat(P, b, x, y, z); return; }
      }
      // a wall keeps the snow off whoever stands behind it
      if (s > 24 && WALLS.some(w => Math.abs(x - w[0]) < 19 && Math.abs(y - w[1]) < 8 && P.players.some(o => { const dx = o.x - w[0], dy = o.y - w[1]; return o !== b.by && Math.abs(dx) < 34 && Math.abs(dy) < 24 && dx * v[0] + dy * v[1] > 3; }))) { this.splat(P, b, x, y, 8); return; }
      if (b.aim != null && inBand(b.aim, y)) {
        const k = SLEIGHS.findIndex((_, i) => Math.abs(sleighX(b.aim, i, P.t) - x) < LONG);
        if (k >= 0) { if (P.owns(b.by)) { const ok = this.item(P, b.by).b === b.aim; P.tell(b.by, 'a', b.aim, k, ok ? 1 : 0); this.answer(P, b.by, b.aim, k, ok); } this.splat(P, b, x, y, z); return; }
      }
      if (s >= RANGE || x < 0 || x > 480 || y < 100 || y > 246) { this.splat(P, b, x, y, 0, true); return; }
    }
  },
  struck(P, o, by, v) {
    if (P.owns(o)) { P.hit(o, v[0], v[1], 150); o.safe = P.t + 2.5; }
    o.snowy = P.t + 1; P.puff(o.x, o.y - 16, 0xffffff, 9, 70, 'pt_puff', 0.45, 60);
    if (by.me) { P.float(o.x, o.y - 38, 'Splat!', CREAM); sfx.play('ok'); }
  },
  answer(P, p, i, k, ok) {
    const s = P.sleds[i][k], x = s.im.x, y = TRACK[i] - 26, it = P.owns(p) ? this.item(P, p) : null;
    if (ok) {
      s.hop = 0.9; for (const q of P.folk) if (q.side === i) q.hop = 0.8 + q.i * 0.05;
      // smaller for the others, to keep it calm
      P.puff(x, y, 0xffe48a, p.me ? 20 : 8, 120, 'pt_star', 1, 60); P.puff(x, y, i ? 0xff9a6a : 0x9ad4ff, p.me ? 14 : 6, 120, 'pt_px', 1, 140);
      if (it) { p.streak++; p.miss = 0; p.right++; p.score += 10; P.float(x, TRACK[i] - 8, '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); }
      if (p.me) { sfx.play(i ? 'find' : 'treasure'); this.why(P, 'Yes! ' + P.facts.bins[i], it.why, true); }
    } else {
      // the driver throws one back
      const b = P.S.add.image(x, y - 6, 'snow_ball').setScale(1.4), h = { k: 0 }, x0 = x; P.fx.add(b);
      P.tween({ targets: h, k: 1, duration: 420, onUpdate: () => b.setPosition(x0 + (p.x - x0) * h.k, y - 6 + (p.y - 16 - y + 6) * h.k - Math.sin(h.k * Math.PI) * 18), onComplete: () => { b.destroy(); if (P.dead || P.phase === 'results') return; p.snowy = P.t + 1.3; P.puff(p.x, p.y - 16, 0xffffff, 12, 70, 'pt_puff', 0.5, 60); if (p.me) sfx.play('hit'); } });
      if (it) { p.streak = 0; p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); p.stun = Math.max(p.stun, 1.5); }
      if (p.me) { sfx.play('bad'); this.why(P, 'No: ' + P.facts.bins[it.b], it.why, false); P.remember(it.why); }
    }
    // guessing on and on costs more and more time
    if (it) { p.pts = p.right - p.wrong; p.n++; p.lock = P.t + (ok ? 0.9 : Math.min(4.5, 1.3 + 0.9 * p.miss)); p.goal = null; p.read = p.lock + 1.5 + Math.random() * 1.2; }
  },
  event(P, p, type, a) {
    if (type === 'b') this.toss(P, p, a);
    else if (type === 'a') this.answer(P, p, a[0], a[1], !!a[2]);
    else if (type === 'o') { const by = P.players.find(q => q.id === a[0]), b = P.balls.find(q => q.by === by && q.n === a[1]); if (b) this.splat(P, b, p.x, p.y, 14); if (by) this.struck(P, p, by, [0, 0]); }
  },

  // ---------- the great snowball ----------
  big(P) {
    P.lane.setVisible(false);
    for (const r of P.rolls) {
      const k = P.t - r.t, len = BIG_X[1] - BIG_X[0];
      if (k < -WARN || r.over) continue;
      if (!r.im) { r.im = P.S.add.image(0, 0, 'snow_big_0').setOrigin(0.5, 0.96); r.sh = P.S.add.image(0, 0, 'pt_shadow').setScale(1.6, 1.4); P.actors.add(r.im); P.shadows.add(r.sh); P.shout('Big snowball!', '#ffb27a'); sfx.play('rumble'); }
      const s = Math.max(0, k) * BIG_V, x = r.d > 0 ? BIG_X[0] + s : BIG_X[1] - s, size = k < 0 ? 0.35 + 0.35 * (1 + k / WARN) : 0.7 + 0.3 * s / len, hop = WALLS.reduce((h, w) => (Math.abs(w[1] - r.y) < 16 ? Math.max(h, 13 * (1 - Math.abs(x - w[0]) / 34)) : h), 0);
      if (k < 0) { P.lane.setVisible(true).setPosition(240, r.y).setFlipX(r.d < 0).setAlpha(0.72 + 0.25 * Math.sin(P.t * 7)); P.lane.tilePositionX = -P.t * 34; }
      if (s >= len) { r.over = true; P.puff(x, r.y - 16, 0xffffff, 20, 110, 'pt_puff', 0.7, 90); r.im.destroy(); r.sh.destroy(); if (P.me) sfx.play('boom'); continue; }
      r.im.setTexture('snow_big_' + (((Math.floor(s / 13) * r.d) % 4) + 4) % 4).setPosition(x + (k < 0 ? Math.sin(P.t * 22) * 1.2 : 0), r.y + 6 - hop).setScale(size); r.im.sy = r.y + 4; r.sh.setPosition(x + 3, r.y + 4);
      if (k > 0 && s - (r.cut || 0) > 5) { r.cut = s; P.marks.draw('snow_rut', x - 3, r.y - 12 - 98, 0.45); if (Math.random() < 0.5) P.puff(x - r.d * 14, r.y + 4, 0xffffff, 1, 30, 'pt_puff', 0.4, 30); }
      if (k > 0) for (const p of P.players) if (P.owns(p) && !(p.safe > P.t) && Math.abs(p.x - x) < 19 * size && Math.abs(p.y - r.y) < 14) { P.hit(p, r.d * 0.7, p.y > r.y ? 0.6 : -0.6, 240); p.stun = 0.7; p.safe = P.t + 2; p.snowy = P.t + 1.4; }
    }
  },

  // ---------- each player ----------
  mine(P, p, dt) {
    const ox = p.lx ?? p.x, oy = p.ly ?? p.y;
    if (!free(p.x, p.y)) { if (free(p.x, oy)) p.y = oy; else if (free(ox, p.y)) p.x = ox; else { p.x = ox; p.y = oy; } }
    // a passing sleigh nudges you out of its way, nothing worse
    for (const i of [0, 1]) if (Math.abs(p.y - TRACK[i]) < 9 && SLEIGHS.some((_, k) => Math.abs(sleighX(i, k, P.t) - p.x) < 44) && free(p.x, p.y - 70 * dt)) p.y -= 70 * dt;
    p.lx = p.x; p.ly = p.y;
  },
  look(P, p, dt) {
    p.steps += p.mv ? dt * 100 : 0;
    if (p.steps > 9) { p.steps = 0; p.foot = !p.foot; const bare = p.y > 144 && p.y < 204 && swept(p.x, p.y) < 0; P.marks.draw('snow_foot', p.x - 3, p.y - 2 + (p.foot ? 1 : -1) - 98, p.y > 218 ? 0.25 : bare ? 0.35 : 0.8); }
    const on = p.snowy > P.t; p.cap.setVisible(on && !p.gone); if (on) p.cap.setPosition(Math.round(p.x), Math.round(p.y - 29));
  },
  pack: p => [p.right, p.wrong],
  unpack(P, p, [r, w]) { p.right = r; p.wrong = w; },

  draw(P, dt) {
    const t = P.t + 9;
    P.sleds.forEach((row, i) => row.forEach(s => { const x = sleighX(i, s.k, P.t); s.hop = Math.max(0, s.hop - dt); s.im.setTexture(`snow_sl${i}_` + Math.floor(t * 7 + s.k) % 4).setPosition(Math.round(x), TRACK[i] + 4 - Math.round(Math.abs(Math.sin(s.hop * 10)) * 5)); if (Math.random() < dt * 2) P.puff(x + (i ? 40 : -40), TRACK[i], 0xffffff, 1, 14, 'pt_puff', 0.5, -4); }));
    for (const q of P.folk) { q.hop = Math.max(0, q.hop - dt); q.im.setY(q.y - (q.hop ? Math.abs(Math.sin(q.hop * 9)) * 6 : Math.sin(t * 1.8 + q.i * 2) > 0.7 ? 1 : 0)); }
    P.skate.forEach((k, i) => { const a = t * (0.22 + i * 0.07) + i * 2; k.setX(70 + Math.sin(a) * 54).setFlipX(Math.cos(a) < 0); });
    P.block.setY(27 + Math.sin(t * 0.5) * 8);
    P.flakes.tilePositionX = Math.sin(t * 0.3) * 20 - t * 5; P.flakes.tilePositionY = -t * 17;
    if (Math.random() < dt * 3) { const [x, y] = [[160, 46], [196, 46], [222, 42], [306, 42], [362, 48]][Math.floor(Math.random() * 5)]; P.puff(x, y, 0xd8c8e4, 1, 9, 'pt_puff', 2.2, -9); }
  },

  // ---------- rivals ----------
  bot(P, p) {
    const it = this.item(P, p), v = (x, y) => { const d = Math.hypot(x - p.x, y - p.y); p.ix = d < 3 ? 0 : (x - p.x) / d; p.iy = d < 3 ? 0 : (y - p.y) / d; };
    const roll = P.rolls.find(r => !r.over && P.t > r.t - 1.2);
    if (roll && Math.abs(p.y - roll.y) < 17 && p.nerve !== roll) { if (Math.random() < 0.02) p.nerve = Math.random() < 0.3 ? roll : null; p.iy = p.y > 172 ? (roll.y > 172 ? -1 : 1) : roll.y > 172 ? -1 : p.y > roll.y ? 1 : -1; if (roll.y < 172) p.iy = 1; return; }
    // now and then a snowball at somebody who stands in line; at a person only rarely
    if (P.t > p.atk && p.cool <= 0) {
      for (const o of P.players) {
        const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (o === p || o.gone || o.safe > P.t || d < 26 || d > 100 || (!o.bot && P.t < P.calm)) continue;
        const dir = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8, w = vec(dir); if (Math.abs(dx * w[1] - dy * w[0]) > 8) continue;
        p.dir = dir; p.play = true; this.act(P, p); p.play = false; p.atk = P.t + 11 + Math.random() * 7; if (!o.bot) P.calm = P.t + 13; return;
      }
    }
    if (P.t < p.read) { if (p.at !== p.n) { p.at = p.n; p.idle = [clamp(p.x + (Math.random() - 0.5) * 110, 50, 430), 158 + Math.random() * 30]; } if (P.t > p.lock && P.t < p.lock + 0.8) v(...p.idle); this.round(p); return; }
    if (!p.goal) p.goal = { i: Math.random() < p.skill ? it.b : 1 - it.b, off: (Math.random() - 0.5) * 24, y: 0 };
    const g = p.goal, y = g.i ? 192 : 152, reach = P.t + 0.2;
    if (p.cool > 0) return;
    let best = null, bt = 99;
    for (let k = 0; k < 3; k++) for (let w = 0; w < 5; w += 0.25) { const x = sleighX(g.i, k, reach + w); if (x > 44 && x < 436 && Math.abs(x - p.x) / 96 <= w + 0.3 && w < bt) { bt = w; best = x; } }
    if (SLEIGHS.some((_, k) => Math.abs(sleighX(g.i, k, reach) - p.x + g.off) < 22) && Math.abs(p.y - y) < 14) { g.wait = (g.wait || P.t) ; if (P.t - g.wait > 0.15) { p.dir = g.i ? 2 : 6; g.wait = 0; this.act(P, p); g.off = (Math.random() - 0.5) * 24; } else p.dir = g.i ? 2 : 6; return; }
    g.wait = 0; v(best == null ? 240 : best + g.off, y); this.round(p);
  },
  // walk around the snow walls
  round(p) { for (const w of WALLS) if (Math.abs(p.x - w[0]) < 30 && Math.abs(p.y - w[1] + 2) < 11 && p.ix * (w[0] - p.x) > 0) { p.iy = p.y > w[1] - 2 ? 1 : -1; p.ix *= 0.4; } },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
