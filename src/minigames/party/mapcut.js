// The Map Cutters (chapter 22, Paris, 1919), for one player. The rules are in mapcut-rules.js, the lands in mapcut-land.js, the pictures in mapcut-art.js.
// The map is as big as the floor. A leader gives a clue, you walk to the right land and cut it free along its border, and the sun goes down on the old empires.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { dirOf } from '../../core/heroanim.js';
import { loop } from './mapcut-land.js';
import { newGame, step, NAMES, ACTS, NEED, THINK, CUT, WRONG, LATE } from './mapcut-rules.js';
import { STEPS, PIECES, TINT, LEADERS, FEET, titleTex, heroPic } from './mapcut-art.js';
const WHO = ['President Wilson', 'Clemenceau of France', 'Lloyd George of Britain'], TAKEN = [['syr', 'mc_fr'], ['irq', 'mc_gb'], ['pal', 'mc_gb']];
const mixC = (a, b, t) => [16, 8, 0].reduce((o, s) => o | Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t) << s, 0);

export const mapcut = {
  id: 'mapcut', solo: true, name: 'The Map Cutters', quietNames: true, line: 'Paris, 1919. The war is over, and the map must change',
  how: [['Arrows', 'Walk across the map'], ['Hold SPACE', 'Cut around the land you stand on'], ['Let go', 'Back at the flag, for a clean cut'], ['Win', 'Finish the new map by dark']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky(S) { return titleTex(S); },

  build(P) {
    const S = P.S; STEPS.forEach(f => f(S)); P.w = newGame(P.rnd); const add = (box, key, x = 0, y = 0, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor;
    add(F, 'mc_day'); P.night = add(F, 'mc_night').setAlpha(0); P.men = LEADERS.map(([k, x]) => { const g = S.add.ellipse(x, FEET - 1, 20, 5, 0x24142a), im = add(F, k + '_r', x, FEET, 0.5, 1); F.add(g); F.moveBelow(g, im); return { im, g, x }; });
    P.bits = {}; for (const k of Object.keys(TINT)) { const [x, y] = PIECES[k]; P.bits[k] = { im: add(F, 'mc_p_' + k, x, y).setVisible(false), dim: add(F, 'mc_n_' + k, x, y).setVisible(false), t: -1 }; }
    P.gx = S.add.graphics(); F.add(P.gx); P.glows = Object.keys(TINT).map(k => { const m = loop(k).mid; return add(F, 'mc_glow', m[0], m[1] - 4, 0.5, 0.5).setVisible(false); }); P.flags = TAKEN.map(([k, f]) => { const m = loop(k).mid; return { m, im: add(F, f, m[0], m[1] - 2, 0.1, 1).setVisible(false) }; });
    P.pin = add(F, 'mc_pin', 0, 0, 0.15, 1).setVisible(false); P.shade = S.add.ellipse(0, 0, 22, 6, 0x1c0c20, 0.6); F.add(P.shade); const [hk, hf] = heroPic(S); P.hf = hf; P.hero = add(F, hk, 0, 0, 0.5, 1, hf(2, 0)); P.top = S.add.graphics(); F.add(P.top);
    P.plate = S.add.container(0, 0); const pb = S.add.rectangle(0, 0, 60, 14, 0x120a18).setStrokeStyle(1, 0xffd75e), pt = P.text(0, -0.5, '', 12, CREAM); P.plate.add([pb, pt]); P.plate.b = pb; P.plate.t = pt; F.add(P.plate); P.plate2 = S.add.container(0, 0); const qb = S.add.rectangle(0, 0, 60, 14, 0x120a18).setStrokeStyle(1, 0x7ef0a0), qt = P.text(0, -0.5, '', 12, CREAM); P.plate2.add([qb, qt]); P.plate2.b = qb; P.plate2.t = qt; F.add(P.plate2.setVisible(false));
    P.clockB = S.add.rectangle(94, 47, 292, 4, 0x120a18).setOrigin(0); P.clock = S.add.rectangle(95, 48, 290, 2, 0x5cd0e8).setOrigin(0); F.add([P.clockB, P.clock]); P.hint = P.text(0, 0, 'Let go!', 14, GOLD); P.hint.setStroke('#120a18', 4).setVisible(false); P.fx.add(P.hint);
    Object.assign(P, { hold: false, noteS: null, face: 2, ms: 0, dusk: 0, endT: 0, told: 0, sp: [], sparkT: 0 }); this.count(P);
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act() {}, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys; p.x = w.x; p.y = w.y; p.z = 0; p.stun = 0; if (P.phase !== 'play' || P.t < 0) return;
    const x = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), y = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0), px = w.x, py = w.y;
    step(w, dt, { x, y, hold: !!k.Space }); const go = Math.hypot(w.x - px, w.y - py); if (go > 0.2 && go < 30) { P.face = dirOf(w.x - px, w.y - py); P.ms += dt * 1000; } else P.ms = 0;
    for (const [type, a, b] of w.out) this.hear(P, type, a, b); p.score = w.load; this.count(P); this.words(P); if (w.over) P.endT += dt;
  },
  hear(P, type, a, b) {
    const w = P.w;
    if (type === 'ask') { sfx.play('talk'); P.noteS = null; }
    else if (type === 'on') sfx.play('tick');
    else if (type === 'start') sfx.play('whoosh');
    else if (type === 'back') sfx.play('alert');
    else if (type === 'stop') { sfx.play('tick'); P.float(clamp(w.x, 60, 420), w.y - 40, 'Keep holding SPACE!', GOLD, 14); }
    else if (type === 'cut') {
      const [x, y] = loop(a).mid, X = clamp(x, 60, 420);
      if (b) { sfx.play('ok'); this.pop(P, a); P.float(X, y - 30, `+${w.gain}`, GOOD, 22); if (w.clean) P.float(X, y - 48, 'Clean cut!', GOLD, 14); P.noteS = [`Yes! ${NAMES[a]}${w.row > 1 ? `. ${w.row} in a row` : ''}`, w.c.why, GOOD]; } else { sfx.play('bad'); P.float(X, y - 26, `-${WRONG}`, BAD, 20); this.miss(P, `No, that is ${NAMES[a]}. It was ${NAMES[w.c.k]}`); }
    } else if (type === 'late') { sfx.play('bad'); P.float(240, 120, `Too slow! -${LATE}`, BAD, 16); this.miss(P, `The leaders lost patience. It was ${NAMES[w.c.k]}`); }
    else if (type === 'end') { P.lit = w.load >= NEED; sfx.play('phase'); if (P.lit) for (const k of Object.keys(TINT)) if (P.bits[k].t < 0) this.pop(P, k, true); }
  },
  pop(P, k, soft) { const b = P.bits[k]; b.t = 0; b.im.setVisible(true); if (!soft) { const [x, y] = loop(k).mid; P.puff(x, y, 0xe8d0a8, 9, 70, 'pt_puff', 0.5, 0); } },
  miss(P, small) { const c = P.w.c; P.noteS = [small, c.why, BAD]; P.remember(`${c.t}. That is ${NAMES[c.k]}. ${c.why}.`); this.pop(P, c.k); },
  words(P) {
    const w = P.w; if (w.part === 'end') { const e = w.partT; if (!P.lit) P.ask('The leaders walk out, and the map is not done', `They needed more from you: ${w.load} of ${NEED}`, BAD); else if (e < 3.2) P.ask('The sun goes down on the old empires', 'The new map is finished!', GOOD); else if (e < 6) P.ask('But look at the Middle East...', 'The Arabs were promised freedom', GOLD); else P.ask('France and Britain kept these lands', 'That promise was broken', BAD); return; }
    if (w.st === 'ask') P.ask(`${WHO[w.c.who]}${w.n === 0 || w.list[w.n - 1].act !== w.act ? `. ${ACTS[w.act]}` : ''}`, w.c.t, CREAM); else if (P.noteS) P.ask(...P.noteS); else P.ask('Paris, 1919', 'The leaders look at the map...', GOLD);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me, T = P.t + 9; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false);
    const end = w.part === 'end', e = w.partT, asking = !end && w.st === 'ask', show = !end && w.st === 'show', g = P.gx, u = P.top; g.clear(); u.clear();
    // the light goes with every clue, and at the end night falls
    const goal = end ? 1 : clamp(w.n / w.list.length, 0, 1) * 0.62; P.dusk += clamp(goal - P.dusk, -dt * 0.4, dt * 0.4); P.night.setAlpha(P.dusk); const tint = mixC(0xffffff, 0x9484b4, P.dusk);
    for (const k of Object.keys(P.bits)) { const b = P.bits[k]; if (b.t < 0) continue; b.t += dt; const v = Math.min(1, b.t * 2.6), hop = Math.round(Math.sin(v * Math.PI) * 9); b.im.setPosition(PIECES[k][0], PIECES[k][1] - hop).setTint(tint); b.dim.setVisible(true).setPosition(b.im.x, b.im.y).setAlpha(P.dusk).setTint(tint); }
    P.men.forEach((m, i) => { const talk = asking && w.c.who === i && w.stT < 2.4, mad = asking && w.left < 4, x = m.x + (end && !P.lit ? Math.max(0, e - 0.6 - i * 0.3) * 46 : 0), y = FEET - (talk || mad ? Math.floor(T * 6) % 2 : 0) - (end && !P.lit && e > 0.6 ? Math.floor(T * 7 + i) % 2 : 0); m.im.setPosition(Math.round(x), y).setTint(mixC(0xffffff, 0x9c90b8, P.dusk)); m.g.setX(Math.round(x)); if (talk || mad) { const c = mad ? 0xf0503c : 0xfff4dc; u.fillStyle(0x120a18).fillRect(m.x + 9, 57, 11, 9); u.fillStyle(c).fillRect(m.x + 10, 58, 9, 7).fillRect(m.x + 9, 66, 2, 2); u.fillStyle(0x3c2430); if (mad) u.fillRect(m.x + 14, 59, 1, 3).fillRect(m.x + 14, 63, 1, 1); else for (let j = 0; j < 3; j++) if (Math.floor(T * 5) % 4 > j) u.fillRect(m.x + 12 + j * 2, 61, 1, 1); } });
    // the border of the land you stand on, or the cut you are making
    const dash = (k, col, sp = 14) => { const L = loop(k).pts, ph = Math.floor(T * sp); g.fillStyle(col); for (let i = 0; i < L.length; i++) if ((i + ph) % 6 < 3) g.fillRect(L[i][0], L[i][1], 1, 1); };
    const c = w.cut; if (c) { const L = c.pts, n = Math.min(L.length, Math.floor(c.t / CUT * L.length)); dash(c.k, 0xfff0d0, 0); g.fillStyle(0x2c1420); for (let i = 0; i < n; i++) { const q = L[(c.from + i) % L.length]; g.fillRect(q[0], q[1], 2, 3); } for (let i = 0; i < n; i++) { const q = L[(c.from + i) % L.length]; g.fillStyle(n - i < 26 ? 0xffffff : 0xffd878).fillRect(q[0], q[1], 1, 1); } P.sparkT -= dt; if (P.sparkT < 0 && c.t < CUT) { P.sparkT = 0.03; P.sp.push({ x: w.x, y: w.y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 60, t: 0 }); } P.pin.setVisible(true).setPosition(L[c.from][0], L[c.from][1] + 1); }
    else { P.pin.setVisible(false); if (asking && w.on) dash(w.on, 0xfff0d0); if (show) { if (!w.ok && w.pick) dash(w.pick, 0xf06858, 0); } }
    P.sp = P.sp.filter(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 240 * dt; if (q.t < 0.4) u.fillStyle(q.t < 0.15 ? 0xfff8dc : 0xffb04c).fillRect(Math.round(q.x), Math.round(q.y), q.t < 0.15 ? 2 : 1, 1); return q.t < 0.4; });
    P.hint.setVisible(!!(c && c.back)).setPosition(clamp(w.x, 40, 440), Math.max(110, w.y - 42));
    const hx = Math.round(w.x), hy = Math.round(w.y); P.shade.setPosition(hx, hy + 1); P.hero.setPosition(hx, hy + 3).setFrame(P.hf(end && w.partT > 1.6 ? 2 : P.face, end && w.partT > 1.6 ? 0 : P.ms));
    // names: the land under you, and after a mistake the right one too
    const tag = (b, k, col, x, y) => { b.setVisible(true); if (b.k !== k) { b.k = k; b.t.setText(NAMES[k]); b.b.setSize(Math.ceil(b.t.width) + 12, 15); b.b.setOrigin(0.5); } b.b.setStrokeStyle(1, col); b.setPosition(Math.round(clamp(x, 48, 432)), Math.round(clamp(y, 104, 260))); }, m = k => loop(k).mid;
    P.plate.setVisible(false); P.plate2.setVisible(false); if (asking && (c || w.on)) { if (c) tag(P.plate, c.k, 0xffd75e, m(c.k)[0], m(c.k)[1]); else tag(P.plate, w.on, 0xffd75e, hx, hy + 13); } else if (show) { const k = w.c.k; tag(P.plate2, k, 0x7ef0a0, m(k)[0], m(k)[1] + 14); if (!w.ok && w.pick) { const q = m(w.pick), r = m(k), near = Math.abs(q[0] - r[0]) < 80 && Math.abs(q[1] - r[1]) < 16; tag(P.plate, w.pick, 0xf06858, q[0], q[1] + 14 + (near ? (q[1] < r[1] ? -17 : 17) : 0)); } }
    // the end: lamps on every new country, then the flags that should not be there
    if (end) { P.glows.forEach((q, i) => { const on = P.lit && e > 0.7 + i * 0.16; q.setVisible(on); if (on) q.setAlpha(0.85 + Math.sin(T * 5 + i * 2) * 0.15); }); if (P.lit) P.flags.forEach((f, i) => { const v = (e - 3.6 - i * 0.45) * 5; f.im.setVisible(v > 0); if (v > 0) { f.im.setPosition(f.m[0], f.m[1] - Math.round(Math.max(0, 1 - v) * 40)); if (v > 1 && P.told < i + 1) { P.told = i + 1; sfx.play('hit'); P.shake(0.12); } } }); if (e > 1.2 && !P.sang) { P.sang = true; sfx.play(P.lit ? 'win' : 'lose'); } }
    P.clock.setVisible(asking); P.clockB.setVisible(asking); P.clock.scaleX = clamp(w.left / THINK, 0, 1); P.clock.setFillStyle(w.left < 4 ? 0xf0503c : 0x5cd0e8);
  },

  over(P) { return P.w.over && P.endT > 0.3; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 24 ? 3 : P.w.load >= NEED + 11 ? 2 : 1; },
};
