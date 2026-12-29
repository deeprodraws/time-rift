// Live from Space (chapter 25, from 1957 to the 1990s), for one player. The rules are in live-rules.js, the pictures in live-art.js.
// You ride one of the first TV satellites. A clue comes up, you point the dish at the place the show is coming from, and catch it before the
// Earth turns it out of reach. Every show you catch lights up a piece of the sleeping planet.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { newGame, step, spot, PLACES, ACTS, NEED, THINK, COME, HOP, FLY, WRONG, HIT } from './live-rules.js';
import { STEPS, titleTex, titleFill, load, turn, globe, heroPic, CITY, SAT, TIP, SX, SY, TOP } from './live-art.js';
const THE = k => (['ussr', 'usa', 'indies', 'philip'].includes(k) ? 'the ' : '') + PLACES[k][0];
const HX = 58, HY = 76, CYAN = 0x5cd0e8, AMBER = 0xffb840;

export const live = {
  id: 'live', solo: true, name: 'Live from Space', quietNames: true, line: '1957. The whole world is about to be on TV',
  how: [['Left, Right', 'Swing your dish to a place'], ['SPACE', 'Catch the show from there'], ['Up', 'Hop over space rocks'], ['Win', 'Light up the sleeping Earth']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky(S) { STEPS.forEach((f, i) => S.time.delayedCall(150 + i * 60, () => f(S))); const k = titleTex(S); load(S, () => titleFill(S)); return k; },

  build(P) {
    const S = P.S; STEPS.forEach(f => f(S)); P.w = newGame(P.rnd); const add = (box, key, x = 0, y = 0, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor;
    add(F, 'lv_back'); P.tex = globe(S); add(F, 'lv_globe', 0, TOP); P.towns = CITY.map(c => { const im = add(F, `lv_city${c[2]}0`, 0, 0, 20 / 41, 9 / 19).setVisible(false); return { c, im, on: false }; }); P.beam = S.add.graphics(); F.add(P.beam); add(F, 'lv_sun', SX - 45, SY - 30);
    P.pins = [0, 1, 2, 3, 4].map(() => { const g = S.add.container(0, 0), ring = S.add.graphics(), plate = S.add.rectangle(0, 13, 60, 13, 0x120a18).setStrokeStyle(1, 0x5cd0e8), t = P.text(0, 12.5, '', 11, CREAM); g.add([ring, plate, t]); F.add(g); g.ring = ring; g.plate = plate; g.t = t; return g.setVisible(false); });
    P.tv = add(F, 'lv_tv_burger', 0, 0, 0.5, 1).setVisible(false); P.rock = add(F, 'lv_rock0', -40, 0, 0.5, 0.5); P.jets = [-20, 24].map(x => add(F, 'lv_puff', HX + x, 0, 0.5, 0).setVisible(false));
    P.sat = S.add.container(HX, HY); F.add(P.sat); P.sat.add(S.add.image(-SAT[0], -SAT[1], 'lv_sat').setOrigin(0)); const [k, f] = heroPic(S); P.hero = S.add.image(0, 3, k, f).setOrigin(0.5, 1); P.sat.add(P.hero);
    P.clockB = S.add.rectangle(94, 47, 292, 4, 0x120a18).setOrigin(0); P.clock = S.add.rectangle(95, 48, 290, 2, 0x5cd0e8).setOrigin(0); F.add([P.clockB, P.clock]); P.hint = P.text(HX, 178, 'Press UP!', 14, GOLD); P.hint.setStroke('#120a18', 4).setVisible(false); P.fx.add(P.hint);
    Object.assign(P, { ready: false, was: [0, 0, 0], up: 0, press: 0, mv: 0, noteS: null, shownLon: null, awake: new Set(), wave: null, year: 1957, jolt: 0, ph: 0, endT: 0, told: false }); load(S, () => { if (!P.dead) P.ready = true; }); this.count(P);
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act(P) { P.press = 0.15; }, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys, now = [!!(k.ArrowLeft || k.KeyA), !!(k.ArrowRight || k.KeyD), !!(k.ArrowUp || k.KeyW)]; p.x = HX; p.y = HY; p.z = 0; p.stun = 0; if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    if (P.phase === 'play' && P.t >= 0) {
      if (now[0] && !P.was[0]) P.mv = -1; if (now[1] && !P.was[1]) P.mv = 1; if (now[2] && !P.was[2]) P.up = 0.15;
      step(w, dt, { move: P.mv, send: P.press > 0, up: P.up > 0 }); P.mv = 0; P.up -= dt; if (w.hop <= 0) P.press -= dt; for (const [type, a, b, c] of w.out) this.hear(P, type, a, b, c); p.score = w.load; this.count(P); this.words(P); if (w.done) P.endT += dt;
    } P.was = now;
  },
  at(P, key) { const q = PLACES[key]; return spot(q[1], q[2], P.w.lon); },
  hear(P, type, a, b, ok) {
    const w = P.w, S = P.S;
    if (type === 'act') P.fresh = true;
    else if (type === 'spin') { sfx.play('whoosh'); P.noteS = null; P.tv.setVisible(false); P.from = P.year; }
    else if (type === 'ask') { sfx.play('talk'); P.press = 0; P.fresh = false; }
    else if (type === 'turn') sfx.play('tick');
    else if (type === 'send') { sfx.play('select'); }
    else if (type === 'land') {
      const [x, y] = this.at(P, b); if (ok) { sfx.play('ok'); this.wake(P, a.w); P.wave = { k: a.w, t: 0 }; P.tvK = a.w; P.tv.setTexture('lv_tv_' + a.pic).setVisible(true); P.float(x, y - 52, `+${w.gain}`, GOOD, 22); P.noteS = [`Yes! ${PLACES[a.w][0]}, ${a.y}${w.row > 1 ? `. ${w.row} in a row` : ''}`, a.why, GOOD]; }
      else { sfx.play('bad'); P.float(x, y - 14, `-${WRONG}`, BAD, 20); this.miss(P, a, `No. It came from ${THE(a.w)}, ${a.y}`); }
    } else if (type === 'late') { sfx.play('bad'); const [x, y] = this.at(P, a.w); P.float(x, y - 14, 'Lost the signal!', BAD, 15); this.miss(P, a, `It came from ${THE(a.w)}, ${a.y}`); }
    else if (type === 'rock') { sfx.play('alert'); }
    else if (type === 'hop') { sfx.play('whoosh'); }
    else if (type === 'dodged') { sfx.play('pickup'); P.float(HX + 66, 150, 'Phew!', CREAM, 13); }
    else if (type === 'hit') { sfx.play('hit'); P.shake(0.4); P.jolt = 0.5; P.float(HX + 66, 150, `Ouch! -${HIT}`, BAD, 16); P.puff(HX, 150, 0xffb068, 10, 80, 'pt_star', 0.6, 0); }
    else if (type === 'end') { P.lit = w.load >= NEED; P.tv.setVisible(false); sfx.play('phase'); } void S;
  },
  miss(P, a, small) { P.noteS = [small, a.why, BAD]; P.tvK = a.w; P.tv.setTexture('lv_tv_' + a.pic).setVisible(true); P.remember(`${a.t} That was ${THE(a.w)} in ${a.y}. ${a.why}.`); },
  wake(P, k) { const q = PLACES[k]; for (const t of P.towns) if (!t.on && Math.hypot((t.c[0] - q[1]) * 0.75, t.c[1] - q[2]) < 17) this.lamp(t); },
  lamp(t) { t.on = true; t.im.setTexture(`lv_city${t.c[2]}1`); },
  words(P) {
    const w = P.w; if (w.part === 'end') { if (w.partT < 3) P.ask('The 1990s. The World Wide Web', 'Now every place can talk to every place', GOLD); else if (P.lit) P.ask('City by city, screen by screen', 'The whole Earth lights up!', GOOD); else P.ask('Too many shows never got through', `Much of the Earth stays dark: ${w.load} of ${NEED}`, BAD); return; }
    if (w.st === 'spin') P.ask(`${Math.round(P.year)}`, P.fresh ? ACTS[w.act] : 'A live show is coming up...', GOLD); else if (w.st === 'ask' || w.st === 'fly') P.ask(`${w.c.y}. Where is this show coming from?`, w.c.t, CREAM); else if (P.noteS) P.ask(...P.noteS);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me, T = P.t + 9; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false); if (!P.ready) return;
    const end = w.part === 'end', q4 = Math.round(w.lon * 4); if (q4 !== P.shownLon) { P.shownLon = q4; turn(P.tex.getContext('2d'), w.lon); P.tex.refresh(); for (const t of P.towns) { const [x, y, z] = spot(t.c[0], t.c[1], q4 / 4), s = z > 0.08 && y < 272 && Math.hypot(x - SX, y - SY) > 50; t.im.setVisible(s); if (s) t.im.setPosition(Math.round(x), Math.round(y)); } }
    if (w.c) { const u = w.st === 'spin' ? clamp(w.stT / 1.5, 0, 1) : 1; P.year = P.from == null ? w.c.y : P.from + (w.c.y - P.from) * u; }
    // the satellite, its little jets, and the rock
    P.jolt -= dt; const h = w.hop > 0 ? 1 - w.hop / HOP : 0, lift = w.hop > 0 ? Math.min(1, h * 5, (1 - h) * 5) * 46 : 0, sx = HX + (P.jolt > 0 ? Math.round(Math.sin(P.jolt * 60) * 3) : 0), sy = Math.round(HY - lift + Math.sin(T * 1.4) * 2); P.sat.setPosition(sx, sy); const jet = w.hop > 0 && h < 0.45; P.jets.forEach((j, i) => j.setVisible(jet).setPosition(sx + (i ? 24 : -20), sy + 49 + Math.floor(T * 20 + i) % 2 * 2));
    const r = w.rock, u = r.st === 'come' ? r.t / COME : r.t < 0.7 && w.rocks ? 1 + r.t / COME : -1; if (u >= 0) { P.rock.setVisible(true).setPosition(Math.round(500 - u * (500 - HX - 14)), Math.round(104 + u * 40)).setTexture('lv_rock' + Math.floor(T * 7) % 4); } else P.rock.setVisible(false); P.hint.setVisible(r.st === 'come' && r.t > 0.12 && w.hop <= 0 && Math.floor(T * 7) % 3 > 0);
    // places to choose from
    const asking = w.st === 'ask' || w.st === 'fly', showing = w.st === 'show', tip = [sx + TIP[0], sy + TIP[1]], g = P.beam; g.clear(); P.clock.setVisible(w.st === 'ask' && !end); P.clockB.setVisible(w.st === 'ask' && !end); P.clock.scaleX = clamp(w.left / THINK, 0, 1); P.clock.setFillStyle(w.left < 3 ? 0xf0503c : CYAN);
    P.pins.forEach((c, i) => { const k = w.opts[i], good = showing && k === w.c.w, seen = !end && k && (asking || good || (showing && k === w.pick)); c.setVisible(!!seen); if (!seen) return; const [x, y] = this.at(P, k), sel = asking && i === w.sel, col = showing ? (good ? 0x7ef0a0 : 0xf06858) : sel ? AMBER : CYAN; c.setPosition(Math.round(x), Math.round(y)); if (c.k !== k) { c.k = k; c.t.setText(PLACES[k][0]); c.plate.setSize(Math.ceil(c.t.width) + 9, 13); c.plate.setOrigin(0.5); } c.plate.setStrokeStyle(1, col); c.plate.setFillStyle(sel ? 0x5c3418 : 0x120a18); c.t.setColor(sel ? '#fff0b8' : CREAM); c.ring.clear(); c.ring.fillStyle(col); const wob = sel ? Math.floor(T * 5) % 3 : 0; for (let a = 0; a < 6.28; a += 0.24) c.ring.fillRect(Math.round(Math.cos(a) * (8 + wob * 2)), Math.round(Math.sin(a) * (3.6 + wob)), 1, 1); c.ring.fillRect(-1, 0, 3, 1); });
    const dash = (a, b, lo, col, hi, back, from = 0, to = 1) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ph = Math.floor(T * 26) % 12; for (let i = 4; i < n; i += 2) { const t = i / n; if (t < from || t > to) continue; const on = (back ? i + ph : i - ph + 1200) % 12 < 6, x = Math.round(a[0] + (b[0] - a[0]) * t), y = Math.round(a[1] + (b[1] - a[1]) * t); g.fillStyle(on ? col : lo); g.fillRect(x, y - 1, 2, on ? 3 : 2); if (on) { g.fillStyle(hi); g.fillRect(x, y, 2, 1); } } };
    if (!end && w.hop <= 0) { if (w.st === 'ask') dash(tip, this.at(P, w.opts[w.sel]), 0x4c3020, 0xb87830, 0xffd880, false); else if (w.st === 'fly') { const f = w.stT / FLY; dash(tip, this.at(P, w.pick), 0x4c3020, AMBER, 0xfffbe0, false, Math.max(0, f - 0.45), f); } else if (showing && w.ok) dash(tip, this.at(P, w.c.w), 0x1c5c80, CYAN, 0xf0ffff, true); }
    // the show itself on a little television, and rings running out over the ground
    if (showing && !end) { const [x, y] = this.at(P, P.tvK), pop = Math.min(1, w.stT * 6); P.tv.setPosition(Math.round(clamp(x, 128, 450)), Math.round(Math.max(98, y - 8) + (1 - pop) * 8)).setAlpha(pop); }
    if (P.wave && !end) { P.wave.t += dt; const v = P.wave.t; if (v > 1.4) P.wave = null; else { const [x, y] = this.at(P, P.wave.k); for (const o of [0, 0.25]) if (v > o) { const q = (v - o) * 90; g.fillStyle(o ? AMBER : 0xffe8a0); for (let a = 0; a < 6.28; a += 5 / (q + 8)) { const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * 0.5; if (Math.hypot(X - 240, Y - 356) < 260) g.fillRect(Math.round(X), Math.round(Y), 2, 1); } } } }
    // the end: every city wakes up, and lines of light tie them together
    if (end) { if (w.partT > 3 && !P.told) { P.told = true; if (P.lit) { sfx.play('win'); P.shake(0.2); } else sfx.play('lose'); } const n = P.lit ? clamp((w.partT - 0.6) / 3.2, 0, 1) * P.towns.length : 0; for (let i = 0; i < n; i++) if (!P.towns[i * 29 % P.towns.length].on) this.lamp(P.towns[i * 29 % P.towns.length]);
      if (P.lit && w.partT > 2) { const V = P.towns.filter(t => t.im.visible && t.c[2] > 1), max = Math.floor((w.partT - 2) * 9); let m = 0; for (let i = 0; i < V.length && m < Math.min(34, max); i++) for (const j of [i + 3, i + 7]) { const a = V[i].im, b = V[j % V.length].im; if (a === b) continue; m++; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 230 || d < 12) continue; const N = Math.ceil(d / 2), lift = d * 0.2; for (let s = 1; s < N; s++) { const t = s / N, hot = (s - Math.floor(T * 22) + i * 5 + 9000) % 14 < 3; g.fillStyle(hot ? 0xf0ffff : i % 3 ? 0x4cb8d8 : 0xf0a040); g.fillRect(Math.round(a.x + (b.x - a.x) * t), Math.round(a.y + (b.y - a.y) * t - Math.sin(t * 3.14) * lift), hot ? 2 : 1, 1); } } } }
  },

  over(P) { return P.w.done && P.endT > 0.4; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 26 ? 3 : P.w.load >= NEED + 12 ? 2 : 1; },
};
