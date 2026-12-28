// Race to Sumer (chapter 1). Fields step down from the river to the city. On every
// terrace three water gates carry one event each: open the one that came NEXT and
// ride the water down. A wrong gate bursts and the three are mixed up again, so
// guessing loses the race against the sun. The gates are mixed differently for each
// player: copying a rival does not help. Uses the chains of an "order" chapter spec.
import { GOLD, GOOD, BAD, CREAM, vec } from './shell.js';
import { faceKey } from '../../core/skin.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { TOP, TH, CANAL, GATES, MOUNDS, GATE_Y, topTex, terraceTex, cityTex, waterTex, propTex } from './canals-art.js';

const TIME = 90, ROWS = 8, CITY = TOP + ROWS * TH, END = CITY + 270;
const FLOODS = [13, 29, 45, 61, 77], WARN = 1.9, WAVE_V = 265;
const RIDE = 1.15, STAND = CANAL - 5;       // seconds of sliding; where you stop at the canal
const mix = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rowY = r => TOP + r * TH;
// Anyone whose feet touch the mound or its steps is on it: a little more than you see, never less.
const UP = 15, onMound = p => p.row < ROWS && !p.state && MOUNDS.some(([x, y]) => { const h = p.y - rowY(p.row) - y; return Math.abs(p.x - x) < 42 && h > -14 && h < 24; });

export const canals = {
  id: 'canals', endWord: 'Sunset!', name: 'Race to Sumer', line: 'Open the gate that came next, and ride the water down',
  how: [['Arrows', 'Run to a gate. Its words show up top'], ['SPACE', 'Open what came NEXT. A wrong gate bursts!'], ['Flood!', 'Get up on a glowing mound, quick']],
  goal: { text: 'reach the city before the sun sets' },
  speed: 128, ownGoal: true, quietNames: true,
  sky: S => { propTex(S); return topTex(S); },

  build(P) {
    const S = P.S, img = (key, x, y) => { const i = S.add.image(x, y, key).setOrigin(0.5, 1); i.sy = y; return i; }, stand = (key, x, y, off = 0) => { const i = img(key, x, y); i.sy = y - off; P.actors.add(i); return i; };
    waterTex(S);
    P.floor.add(S.add.image(0, 0, topTex(S)).setOrigin(0));
    P.rows = Array.from({ length: ROWS }, (_, i) => {
      const y = rowY(i), v = 1 + i % 2, r = { i, y };
      if (i) { P.floor.add(S.add.image(0, y, terraceTex(S, v, false)).setOrigin(0)); r.lush = S.add.image(0, y, terraceTex(S, v, true)).setOrigin(0).setAlpha(0); P.floor.add(r.lush); }
      r.strip = S.add.image(48, y + CANAL + 3, 'canal_strip_0').setOrigin(0).setAlpha(i ? 0 : 1); P.floor.add(r.strip);
      r.crops = [[76, 66], [116, 62], [234, 58], [252, 60], [370, 62], [410, 66], [454, 60], [92, 100], [124, 102], [226, 100], [260, 102], [362, 100], [418, 102], [456, 98]].map(([x, h], k) => { const c = stand('canal_crop', x + ((i * 13 + k * 7) % 9) - 4, y + h, 4); c.setScale(1, i ? 0 : 1); return c; });
      r.gates = GATES.map((x, k) => { const g = { x, y: y + GATE_Y, k }; g.slide = S.add.image(x, y + CANAL + 7, 'canal_slide_0').setOrigin(0.5, 0).setVisible(false); g.im = stand(`canal_gate_${(k + i) % 3}_0`, x, g.y + 4); g.tex = (k + i) % 3; return g; });
      stand('canal_palm', i % 2 ? 60 : 468, y + 66 + (i % 3) * 14, 2); if (i % 2 === 0) stand('canal_palm', 62, y + 122, 2);
      // farms at the top, more and more town toward the city
      if (i === 1 || i === 3) stand('canal_hut', 442, y + 58, 3); if (i === 2 || i === 4) stand('canal_ox', 440, y + 88); if (i === 0 || i === 4 || i === 6) stand('canal_jars', 425, y + 56);
      if (i >= 5) stand('canal_house', 440, y + 62, 3); if (i >= 6) stand('canal_house', 160, y + 52, 3).setFlipX(true); if (i === 7) { stand('canal_house', 300, y + 52, 3); stand('canal_flag', 334, y + 50); stand('canal_flag', 194, y + 50); }
      return r;
    });
    P.rows.forEach(r => r.gates.forEach(g => P.floor.add(g.slide)));
    P.river = Array.from({ length: ROWS }, (_, i) => { const q = S.add.image(0, rowY(i), 'canal_river_0').setOrigin(0); P.floor.add(q); return q; });
    P.floor.add(S.add.image(0, CITY, cityTex(S)).setOrigin(0)); P.rows[ROWS - 1].gates.forEach(g => P.floor.bringToTop(g.slide));
    P.crowd = [[90, 100, 'canal_p0'], [118, 92, 'canal_p1'], [222, 96, 'canal_p2'], [68, 128, 'canal_p3'], [274, 196, 'canal_p1'], [448, 196, 'canal_p0'], [420, 208, 'canal_p3'], [300, 214, 'canal_p2']].map(([x, y, k], i) => { P.shadows.add(S.add.image(x, CITY + y - 1, 'pt_shadow').setScale(0.8)); const im = stand(k, x, CITY + y); return { im, y: CITY + y, i }; });
    P.flags = [[258, 186], [474, 186], [60, 92]].map(([x, y]) => stand('canal_flag', x, CITY + y));
    for (const [x, y] of [[62, 176], [470, 150]]) stand('canal_palm', x, CITY + y);
    // the story: two chains, four "what came next" each
    P.steps = mix(P.facts.chains, P.rnd).slice(0, ROWS / 4).flatMap(c => c.steps.slice(1, 5).map((s, i) => ({ chain: c, prev: c.steps[i], step: s, n: i + 1 })));
    P.wave = [0, 1, 2].map(() => { const w = S.add.image(0, 0, 'canal_wave_0').setOrigin(1, 0).setVisible(false), sheet = S.add.rectangle(0, 0, 10, 80, 0x3f94b4, 0.55).setOrigin(1, 0).setVisible(false); P.shadows.add([sheet, w]); return { w, sheet }; });
    // the mounds lie over the flood water, so they are seen to stay dry
    P.rows.forEach(r => { r.mounds = MOUNDS.map(([x, y]) => { const g = S.add.image(x, r.y + y, 'canal_glow').setAlpha(0), a = S.add.image(x, r.y + y - 34, 'pt_arrow').setVisible(false); P.shadows.add([g, S.add.image(x, r.y + y, 'canal_mound')]); P.signs.add(a); return { g, a }; }); });
    P.floods = FLOODS.map(t => ({ t }));
    P.players.forEach((p, i) => { p.row = 0; p.x = [214, 236, 258, 280][i]; p.y = TOP + 96 - (i % 2) * 10; p.pace = 0.88 + P.rnd() * 0.12; p.skill = 0.5 + P.rnd() * 0.2; p.bursts = 0; this.shuffle(P, p); });
    P.placed = 0; P.camY = 0;
    // evening falls over everything, and the way down is drawn at the side
    P.dusk = S.add.rectangle(0, 0, 480, 270, 0x2a1450, 0).setOrigin(0); P.view.addAt(P.dusk, P.view.getIndex(P.hud));
    P.hud.add(S.add.rectangle(469, 58, 5, 178, 0x120a18, 0.75).setOrigin(0.5, 0)); for (let i = 0; i <= ROWS; i++) P.hud.add(S.add.rectangle(469, 60 + i * 21.6, 9, 2, i === ROWS ? 0xffd75e : 0xf6e8c6));
    P.pins = P.players.map(p => { const c = S.add.container(469, 60, [S.add.rectangle(0, 0, 16, 16, p.me ? 0xffd75e : 0x120a18), S.add.image(0, 0, faceKey(S, p.cls, p.tone)).setDisplaySize(14, 14)]); P.hud.add(c); return c; });
    P.hud.bringToTop(P.pins[P.players.indexOf(P.me)]);
    P.sunIcon = S.add.image(390, 43, 'canal_sun'); P.hud.add(P.sunIcon);
    P.passText.setText(`0/${ROWS}`);
  },

  // what stands on a player's three gates. Only their own computer needs to know.
  shuffle(P, p) {
    const q = P.steps[p.row]; if (!q) { p.opts = null; return; }
    // only events of the same story: later ones, or ones already passed
    const rest = q.chain.steps.filter(s => s !== q.step && s !== q.prev), late = mix(rest.filter(s => q.chain.steps.indexOf(s) > q.n)), old = mix(rest.filter(s => q.chain.steps.indexOf(s) < q.n));
    p.opts = mix([q.step, ...late, ...old].slice(0, 3)); p.plan = null;
  },
  near(P, p) { if (p.row >= ROWS || p.state) return -1; const k = GATES.findIndex(x => Math.abs(p.x - x) < 27); return k >= 0 && p.y > rowY(p.row) + CANAL - 34 ? k : -1; },

  step(P, dt) {
    const left = TIME - P.t, me = P.me, q = P.steps[me.row];
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e); P.sunIcon.x = 89 + 302 * P.bar.scaleX;
    if (left < 15 && !P.rush) { P.rush = true; P.shout('Sun is setting!', '#ff9a5a'); sfx.play('alarm'); }
    // the words
    const k = this.near(P, me);
    if (P.look !== k) { const r = P.rows[me.row]; if (r) r.gates.forEach(g => g.im.setScale(g.k === k ? 1.08 : 1)); P.look = k; if (k >= 0 && P.t > (P.lock || 0)) P.hold = 0; }
    if (P.t > (P.hold || 0)) {
      if (me.state === 2) P.ask('You made it!', 'Welcome to Sumer', GOLD);
      else if (q && k >= 0) P.ask('After:  ' + q.prev.t, me.opts[k].t, GOLD, true);
      else if (q) P.ask('After:  ' + q.prev.t, 'What came next?', '#c9b8ff', true);
    }
    this.flood(P, dt);
    if (P.rowT !== me.row) { P.rowT = me.row; P.passText.setText(`${me.row}/${ROWS}`).setColor(me.row >= ROWS ? GOOD : GOLD); }
  },

  flood(P, dt) {
    let front = null;
    for (const f of P.floods) {
      const k = P.t - f.t;
      if (k > -WARN && !f.told) { f.told = true; if (P.me.state !== 2) P.shout('Flood! Get up high!', '#7fe0ff', 57, 12); sfx.play('rumble'); }
      if (k > -WARN && k < 0) { P.shake(0.06); if (Math.random() < dt * 40) P.puff(40 + Math.random() * 12, P.camY + 60 + Math.random() * 190, 0xe8fff8, 2, 60, 'pt_puff', 0.6, 60); }
      if (k >= 0 && k < 2.6) front = 40 + k * WAVE_V;
    }
    const first = clamp(Math.floor((P.camY - TOP) / TH), 0, ROWS - 1);
    P.wave.forEach((v, i) => {
      const r = first + i, on = front != null && r < ROWS;
      v.w.setVisible(on && front < 545); v.sheet.setVisible(on); if (!on) return;
      const y = rowY(r) + 31; v.w.setTexture('canal_wave_' + Math.floor(P.t * 11) % 3).setPosition(front, y - 4);
      const w = Math.min(front - 48, 190); v.sheet.setPosition(front - 26, y).setSize(Math.max(1, w), 77).setAlpha(0.5);
      if (Math.random() < dt * 14) P.puff(Math.min(front, 478), y + Math.random() * 76, 0xf4fff2, 2, 70, 'pt_px', 0.5, 160);
    });
    if (front == null) return;
    for (const p of P.players) if (P.owns(p) && !p.state && !p.z && p.row < ROWS && Math.abs(p.x - front + 10) < 17 && !onMound(p) && !(p.wetAt > P.t)) {
      p.wetAt = P.t + 2; p.safe = 0; P.hit(p, 1, -0.15, 330); p.stun = 2.15; p.plan = null; P.puff(p.x, p.y - 8, 0xb4e8dc, 12, 90, 'pt_puff', 0.6, 60); if (p.me) P.float(p.x, p.y - 40, 'Splash!', '#8df4ff');
    }
  },

  act(P, p) {
    if (p.stun > 0 || p.state) return;
    const k = this.near(P, p); if (k < 0) { P.shove(p); return; }
    const q = P.steps[p.row], s = p.opts[k];
    if (s === q.step) { P.tell(p, 'ride', p.row, k); this.ride(P, p, p.row, k); }
    else { P.tell(p, 'burst', p.row, k); this.burst(P, p, p.row, k, s); }
  },

  ride(P, p, row, k) {
    const g = P.rows[row].gates[k], q = P.steps[row];
    p.streak++; p.pts = row + 1;
    if (P.owns(p)) { p.state = 1; p.rideT = 0; p.from = [p.x, p.y]; p.gate = k; p.row = row; p.vx = p.vy = p.kx = p.ky = 0; p.dash = 0; const got = 10 + Math.min(10, (p.streak - 1) * 2); p.score += got; P.float(g.x, g.y - 58, '+' + got, p.me ? GOLD : CREAM); }
    P.puff(g.x, g.y - 12, 0xf4fff2, p.me ? 18 : 8, 90, 'pt_puff', 0.6, 60);
    if (!p.me) return;
    sfx.play(p.streak % 4 === 0 ? 'treasure' : 'ok'); g.im.setTexture(`canal_gate_${g.tex}_1`).setScale(1); g.slide.setVisible(true);
    P.ask('Yes!  ' + q.step.t, q.step.why, GOOD); P.hold = P.t + 3.6; P.lock = P.t + 1.6; P.look = -1;
    this.green(P, row + 1, g.x);
  },
  // water reaches a field: it turns green outward from where the slide lands
  green(P, row, x) {
    const r = P.rows[row]; if (!r || r.wet) return; r.wet = true;
    P.tween({ targets: r.lush, alpha: 1, delay: 650, duration: 900 }); P.tween({ targets: r.strip, alpha: 1, delay: 900, duration: 700 });
    for (const c of r.crops) P.tween({ targets: c, scaleY: 1, delay: 800 + Math.abs(c.x - x) * 4, duration: 420, ease: 'Back.easeOut' });
  },

  burst(P, p, row, k, s) {
    const g = P.rows[row].gates[k], q = P.steps[row];
    p.streak = 0; P.puff(g.x, g.y - 22, 0xb4e8dc, 22, 150, 'pt_puff', 0.7, 60); P.puff(g.x, g.y - 22, 0xf4fff2, 12, 170, 'pt_px', 0.7, 160);
    if (!P.owns(p)) return;
    p.bursts++; p.safe = 0; P.hit(p, (p.x - g.x) / 60, -1, 300); p.stun = 1.7; this.shuffle(P, p);
    if (!p.me) return;
    sfx.play('explode'); P.shake(0.4); P.remember(q.step.why);
    P.ask(s.t, q.chain.steps.indexOf(s) > q.n ? 'Too soon! Something came before that.' : 'That already happened. What came next?', BAD); P.hold = P.t + 2.4; P.lock = P.t + 1.1; P.look = -1;
    P.shoutLow = P.S.time.delayedCall(500, () => { if (P.dead) return; P.float(243, rowY(row) + 96, 'The gates got mixed up!', CREAM, 14); for (const o of P.rows[row].gates) P.tween({ targets: o.im, scaleX: 0, yoyo: true, duration: 130 }); });
  },

  event(P, p, type, a) { if (type === 'ride') this.ride(P, p, a[0], a[1]); else if (type === 'burst') this.burst(P, p, a[0], a[1]); },
  pack(p) { return [p.row]; },
  unpack(P, p, a) { p.row = a[0]; },

  mine(P, p, dt) {
    if (p.state === 1) {                                    // on the water
      p.rideT += dt; const g = P.rows[p.row].gates[p.gate], t = p.rideT, last = p.row + 1 >= ROWS, y1 = g.y - 14, y2 = rowY(p.row + 1) + 58;
      if (t < 0.26) { const u = t / 0.26; p.x = p.from[0] + (g.x - p.from[0]) * u; p.y = p.from[1] + (y1 - p.from[1]) * u; p.z = Math.sin(u * Math.PI) * 18; p.dir = 2; }
      else if (t < 0.85) { const u = (t - 0.26) / 0.59; p.x = g.x; p.y = y1 + (y2 - y1) * u * u; p.z = 0; p.dir = Math.floor(t * 16) % 8; if (Math.random() < dt * 60) P.puff(p.x + (Math.random() - 0.5) * 12, p.y, 0xf4fff2, 1, 50, 'pt_puff', 0.4, 60); }
      else if (t < RIDE) { const u = (t - 0.85) / (RIDE - 0.85); p.y = y2 + (last ? 60 : 6) * u; if (last) p.x = g.x + (170 + p.i * 26 - g.x) * u; p.z = Math.sin(u * Math.PI) * 16; p.dir = 2; if (!p.splash) { p.splash = true; P.puff(p.x, p.y, 0xf4fff2, 12, 90, 'pt_puff', 0.5, 60); if (p.me) sfx.play('whoosh'); } }
      else {
        p.z = 0; p.splash = false; p.row++; p.state = 0; p.safe = P.t + 0.6;
        if (last) { p.state = 2; const n = P.players.filter(o => o !== p && o.state === 2).length, got = [50, 30, 20, 10][n]; p.score += got; P.float(p.x, p.y - 42, ['1st! ', '2nd! ', '3rd! ', ''][n] + '+' + got, GOLD, 16); P.puff(p.x, p.y - 20, 0xffe07a, 26, 130, 'pt_star', 1, 60); if (p.me) { sfx.play('win'); P.doneAt = P.t; } }
        else this.shuffle(P, p);
      }
      return;
    }
    if (p.state === 2) { p.z = Math.abs(Math.sin(P.t * 5 + p.i)) * 8; p.dir = 2; return; }
    const y = rowY(p.row); p.x = clamp(p.x, 56, 472); p.y = clamp(p.y, y + 42, y + STAND);
  },

  draw(P, dt) {
    const f = Math.floor((P.t + 9) * 9) % 4, me = P.me;
    for (const p of P.players) p.up = p.state ? 0 : (p.up || 0) + ((onMound(p) ? UP : 0) - (p.up || 0)) * Math.min(1, dt * 16);
    // the picture follows you, looking a little ahead
    const want = clamp(me.y - 142, 0, END - 270); P.camY += (want - P.camY) * Math.min(1, dt * (me.state ? 7 : 4.5));
    P.rows.forEach(r => { const on = r.y + TH > P.camY - 20 && r.y < P.camY + 290; if (on) { r.strip.setTexture('canal_strip_' + f); r.gates.forEach(g => g.slide.visible && g.slide.setTexture('canal_slide_' + f)); P.river[r.i].setTexture('canal_river_' + f); } if (r.on !== on) { r.on = on; [r.strip, P.river[r.i], ...r.crops, ...r.gates.map(g => g.im)].forEach(o => o.setVisible(on)); } });
    // while a flood is coming the mounds glow and point to themselves
    const coming = P.floods.some(o => P.t > o.t - WARN && P.t < o.t + 1.9), safe = onMound(me);
    for (const r of P.rows) for (const m of r.mounds) { const on = coming && r.i === me.row; m.g.setAlpha(on ? 0.7 + 0.3 * Math.sin(P.t * 14) : 0); m.a.setVisible(on && !safe).setY(r.y + 42 + Math.sin(P.t * 10) * 3); }
    if (coming && safe && !P.safeSaid) { P.safeSaid = true; P.float(me.x, me.y - 52, 'Safe!', GOOD, 15); } else if (!coming) P.safeSaid = false;
    P.dusk.setAlpha(clamp((P.t - TIME * 0.35) / (TIME * 0.65), 0, 1) * 0.42);
    P.pins.forEach((c, i) => { const p = P.players[i], y = 60 + clamp((p.y - TOP - 40) / (ROWS * TH), 0, 1) * 172.8; c.y += (y - c.y) * Math.min(1, dt * 6); c.x = 469 - (p.me ? 0 : 6 + (i % 3) * 5); c.setVisible(!p.gone); });
    for (const q of P.crowd) q.im.setY(q.y - (P.doneAt || P.players.some(p => p.state === 2) ? Math.abs(Math.sin(P.t * 6 + q.i)) * 6 : 0));
  },

  // King of the hill: a rival up on a mound may shove whoever shares it into the water. One try per flood.
  push(P, p, f, dt) {
    if (!onMound(p) || p.cool > 0 || p.pushed === f.t) return false;
    const o = P.players.find(z => z !== p && !z.gone && !(z.stun > 0) && z.row === p.row && onMound(z) && Math.hypot(z.x - p.x, z.y - p.y) < 40);
    if (!o || Math.random() > dt * 0.8) return false;
    p.pushed = f.t; p.dir = (Math.round(Math.atan2(o.y - p.y, o.x - p.x) / (Math.PI / 4)) + 8) % 8; P.shove(p); return true;
  },

  // Rivals read, think, sometimes choose wrong, and mostly remember to climb up in a flood.
  bot(P, p, dt) {
    const y = rowY(p.row), go = (x, h) => { const d = Math.hypot(x - p.x, h - p.y); if (d < 4) return true; p.ix = (x - p.x) / d; p.iy = (h - p.y) / d; return false; };
    const f = P.floods.find(o => P.t > o.t - WARN && P.t < o.t + 1.9);
    if (f) { if (p.fl !== f.t) { p.fl = f.t; p.wise = Math.random() < 0.7; } const front = 40 + (P.t - f.t) * WAVE_V; if (p.wise && front < p.x + 30) { const m = MOUNDS[p.x < 243 ? 0 : 1]; if (this.push(P, p, f, dt)) return; go(m[0] + (p.i % 2 ? 9 : -9), y + m[1] - 4); return; } }
    if (!p.plan) { const good = p.opts.indexOf(P.steps[p.row].step), pick = Math.random() < p.skill ? good : Math.floor(Math.random() * 3); p.plan = { list: [...mix([0, 1, 2].filter(k => k !== pick)).slice(0, Math.random() < 0.6 ? 1 : 2), pick], read: 0 }; }
    const k = p.plan.list[0]; if (!go(GATES[k] + (p.i - 1.5) * 9, y + STAND - 3 - p.i * 3)) return;
    p.plan.read += dt; if (p.plan.read < 0.95) return;
    p.plan.read = 0; if (p.plan.list.length > 1) p.plan.list.shift(); else this.act(P, p);
  },

  over(P) { if (P.t >= TIME) return true; const h = P.players.filter(p => !p.bot && !p.gone); if (h.every(p => p.state === 2)) { P.allAt = P.allAt || P.t; if (P.t > P.allAt + 2.6) { this.endWord = 'Finish!'; return true; } } this.endWord = 'Sunset!'; return false; },
  passed(P, p) { return p.state === 2; },
  stars(P, p) { return p.bursts === 0 ? 3 : p.bursts <= 3 ? 2 : 1; },
};
