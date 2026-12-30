// Storm the Bastille (chapter 17), for one player. Paris, July 14, 1789: you and the crowd push a cart of straw at the fortress. Push while the
// guards reload, let go and duck when they aim. People run up and shout why they are here: let in the ones with a true cause of the revolution.
// Five of them are enough to bring down the gate, and it has to be done before the sun is gone. (Textbook PDF pages 500 and 501, section 17.2.2.)
import { GOLD, GOOD, BAD, INK } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { plate } from './art.js';
import { loadSprites, titleTex, pageTex, AT, GATE } from './bastille-art.js';
import { openFilm, playFilm, heaveFx, canHeave, loadFilm, filmReady, HEAVES, LENGTH } from './bastille-end.js';

const NEED = 5, DAY = 118, GAP = 226, STAY = 196, FIRST = 90, CX = 138, CY = 246;
export const SHOUTS = [
  { ok: 1, t: 'The harvests failed. We are hungry!', why: 'Bad harvests in 1787 and 1788 hurt everybody' },
  { ok: 1, t: 'The king has run out of money!', why: 'He called a parliament because he needed taxes' },
  { ok: 1, t: 'Every member should get one vote!', why: 'The old way gave one vote to each whole group' },
  { ok: 1, t: 'The nobles hold on to all the power!', why: 'Nobles, the top families, held on even tighter' },
  { ok: 1, t: 'Free us farmers from the landlords!', why: 'Peasants, poor farmers, wanted more freedom' },
  { ok: 1, t: 'My shop does well. I want a say too!', why: 'The middle class wanted a part in politics' },
  { ok: 1, t: 'I read that a king needs limits!', why: 'Enlightenment writers had said so for years' },
  { ok: 1, t: 'The church has too much power!', why: 'Enlightenment writers wanted to limit it' },
  { ok: 1, t: 'So many more people, so little land!', why: 'The population was growing fast' },
  { t: 'Make Napoleon our emperor!', why: 'Too early! Napoleon only came years later' },
  { t: 'Give the king even more power!', why: 'No, the crowd wanted to limit the king' },
  { t: 'The best harvest ever! Let us party!', why: 'No, the harvests were bad' },
  { t: 'Throw the British out of France!', why: 'No, it was the Americans who fought Britain' },
  { t: 'Thank the nobles for sharing power!', why: 'No, the nobles held on to their power' },
  { t: 'Parliament meets every year. Relax!', why: 'No, it had not met for about 150 years' },
];
const L = FIRST + SHOUTS.length * GAP + 60, lerp = (a, b, k) => a + (b - a) * k;
// where people walk: the first new one takes the free place at the bar, the others follow with pikes and torches
const SPOT = [[CX - 54, 254], [CX - 18, 229], [CX - 44, 227], [CX - 70, 230], [CX - 96, 227], [CX - 30, 218], [CX - 56, 217], [CX - 82, 219], [CX - 108, 217]];
const GUARDS = [[13, -5], [32, -5], [80, -5], [98, -5], [172, -5], [190, -5], [236, -5], [300, -5]];

export const bastille = {
  id: 'bastille', solo: true, name: 'Storm the Bastille', quietNames: true, line: 'Paris, July 14, 1789. Bring down the gate before dark',
  how: [['Hold Right', 'Push the cart. Let go to duck behind it'], ['SPACE', 'Let a person join, if the reason is a real one'], ['Watch', 'When the guards aim, let go!']],
  goal: { text: `reach the gate with ${NEED} people, before dark` }, endWord: 'The Bastille falls!', SHOUTS, NEED, L,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S, add = (box, key, x = 0, y = 0) => { const a = AT[key], i = S.add.image(Math.round(x), Math.round(y), 'bastille_pics', key); i.setOrigin(a[4] / a[2], a[5] / a[3]); box.add(i); return i; };
    P.add = add; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    Object.assign(P, { v: 0, crowd: [], gone: [], bag: 0, right: 0, wrong: 0, missed: 0, hits: 0, next: 0, now: null, mode: 'load', modeT: 2.6, volley: 0, stallT: 0, noteT: 0, gate: 0, heave: 0, home: 0, lost_: 0, fx_: 330, walk: 0, dusk: -1 });
    Object.assign(P.me, { x: 0, y: 200, dir: 0 }); P.passText.setText('');
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; this.setUp(P); P.ready = true; loadFilm(S); });
  },
  setUp(P) {
    const S = P.S, add = P.add, B = P.back; P.sky.setVisible(false); P.sk = add(B, 'sky'); P.sun = add(B, 'sun', 158, 123); P.cl = add(B, 'clouds', -20, 0);
    P.far = [add(B, 'far', 0, 208), add(B, 'far', 0, 208)]; P.near = [add(B, 'near', 0, 208), add(B, 'near', 0, 208)];
    P.fort = S.add.container(330, 208); B.add(P.fort); add(P.fort, 'yard', GATE, 0); P.door = add(P.fort, 'door0', GATE, 0); P.guards = GUARDS.map(([x, y], i) => { const g = add(P.fort, 'guard0', x, -146 + y); g.i = i; g.puff = add(P.fort, 'puff0', x - 13, -146 + y).setVisible(false); return g; }); const f = add(P.fort, 'fort', 0, 0); P.fortPic = f;
    P.fort.moveDown(f); P.fort.sendToBack(f); P.fort.bringToTop(P.door); P.ground = [add(B, 'ground', 0, 208), add(B, 'ground', 0, 208)]; P.glow = add(B, 'glow', 0, 208); P.fort2 = null;
    P.cart = S.add.container(CX, CY); P.actors.add(P.cart); P.cart.sy = 250; P.wheels = [add(P.cart, 'cart'), add(P.cart, 'wheel0', 16, -12), add(P.cart, 'wheel0', 68, -12)].slice(1); P.bar_ = add(P.actors, 'bar', CX - 4, 237); P.bar_.sy = 251;
    P.start = [this.person(P, 0, CX - 80, 254), this.person(P, 2, CX - 7, 254)]; P.start.forEach(q => { q.bar = true; }); P.tag = S.add.container(24, 206); P.fx.add(P.tag); P.tag.add(S.add.image(0, 0, plate(S, 58, 16, 'paper'))); P.tag.add(P.text(0, -1, 'SPACE', 13, INK)); P.tag.setVisible(false);
    P.duck = S.add.container(CX - 30, 200); P.fx.add(P.duck); P.duck.add(S.add.image(0, 0, plate(S, 58, 16, 'paper'))); P.duck.add(P.text(0, -1, 'DUCK!', 13, '#a02820')); P.duck.setVisible(false);
    P.marks = [22, 90].map(x => { const t = P.text(x, -128, '!', 22, '#ff8a6a'); P.fort.add(t); return t.setVisible(false); });
    // who comes running: a true one first, never three of a kind in a row
    const pull = a => a.splice(Math.floor(P.rnd() * a.length), 1)[0], yes = SHOUTS.filter(q => q.ok), no = SHOUTS.filter(q => !q.ok), o = [pull(yes)];
    while (yes.length || no.length) { const a = o[o.length - 1], b = o[o.length - 2]; let ok = P.rnd() < yes.length / (yes.length + no.length); if (b && !!a.ok === !!b.ok) ok = !a.ok; if (yes.length > no.length * 2 + 1) ok = true; if (no.length > yes.length * 2 + 1) ok = false; if (!yes.length) ok = false; if (!no.length) ok = true; o.push(pull(ok ? yes : no)); }
    P.order = o; this.count(P); sfx.play('tick');      // the first sound wakes up the browser's audio, which takes a moment: better now than when the guards aim
  },
  person(P, kind, x, y) { const im = P.add(P.actors, `p${kind}push0`, x, y); return { kind, im, x, y, tx: x, ty: y, step: Math.random() * 9 }; },
  count(P) { P.passText.setText(`Crowd ${P.bag}/${NEED}`).setColor(P.bag >= NEED ? GOOD : GOLD); },
  say(P, a, b, col, T = 2.8) { P.noteT = P.t + T; P.note = [a, b, col]; },

  // ---------- pushing ----------
  move(P, p, dt) {
    if (!P.ready) return; p.mv = false; const live = P.t >= 0 && P.phase === 'play' && !P.lost_ && !P.gate, on = live && p.ix > 0 && P.t > P.stallT;
    P.push = on; const want = on ? 50 + P.bag * 4.5 : 0; P.v += clamp(want - P.v, -320 * dt, 130 * dt); p.x = Math.min(L, p.x + P.v * dt); P.walk += P.v * dt;
  },
  mine() {}, bot() {}, key() { return false; },
  act(P) {
    if (!P.ready || P.lost_ || P.home) return; if (P.gate) { this.pull(P); return; }
    const n = P.now; if (!n || n.state !== 'here') return; const me = P.me;
    if (n.q.ok) { P.bag++; P.right++; me.score += 20; n.state = 'in'; P.crowd.push(n.man); P.now = null; sfx.play('coin'); P.float(n.man.x + 6, 200, '+1', GOOD, 16); this.say(P, 'Welcome! That is a real reason', n.q.why, GOOD); if (P.bag === NEED) P.shout('Enough for the gate!', GOLD, 74); }
    else { P.wrong++; me.score = Math.max(0, me.score - 10); n.state = 'out'; P.stallT = P.t + 0.9; P.gone.push(n.man); P.now = null; sfx.play('bad'); P.shake(0.15); if (P.bag) this.lose(P); P.float(40, 200, 'They argue! -1', BAD, 15); this.say(P, 'That is not why Paris is angry', n.q.why, BAD, 3.2); P.remember(`"${n.q.t}" ${n.q.why}`); }
    this.count(P);
  },
  lose(P) { const m = P.crowd.pop(); if (m) { P.bag--; P.gone.push(m); } },
  pull(P) {
    if (!canHeave(P)) return; P.heave++; P.heaveT = P.t; heaveFx(P); if (P.heave < HEAVES) return;
    P.home = P.t; P.me.score += P.bag * 10; bastille.endWord = 'The Bastille falls!';
  },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const me = P.me, x = me.x, light = clamp(1 - P.t / DAY, 0, 1); if (!P.gate && !P.lost_) { P.bar.scaleX = light; P.bar.setFillStyle(light < 0.25 ? 0xff6a5a : 0xffd75e); }
    if (P.home) return; if (P.lost_) { P.ask(...P.note); return; }
    if (P.gate && !P.film && P.t > P.gate + 9) { P.home = P.t - LENGTH + 2.5; bastille.endWord = 'The Bastille falls!'; P.ask('The gate comes down!', 'The Bastille falls!', GOLD); return; }      // the film never arrived
    if (P.gate) { if (P.film && P.t > (P.heaveT || P.film.at + 1) + 1.9) this.pull(P); P.ask('To the doors! Swing the ram', P.film ? 'Press SPACE to ram them!' : 'Everybody push!', GOLD); return; }
    // the guards: reload, aim, fire
    P.modeT -= dt;
    if (P.mode === 'load' && P.modeT <= 0) { P.mode = 'aim'; P.modeT = P.aimLen = Math.max(0.85, 1.3 - P.volley * 0.03); sfx.play('alert'); }
    else if (P.mode === 'aim' && P.modeT <= 0) {
      P.mode = 'load'; P.modeT = 2.1 + P.rnd() * 2.2; P.volley++; P.fireT = P.t; sfx.play('boom'); P.shake(0.12);
      if (P.v > 14 || P.push) { P.hits++; P.stallT = P.t + 0.8; P.v = 0; me.score = Math.max(0, me.score - 10); sfx.play('hit'); P.shake(0.3); if (P.bag && P.hits > 1) { this.lose(P); this.count(P); P.float(96, 196, 'Somebody ran away! -1', BAD, 14); } else P.float(70, 196, 'That was close!', BAD, 14); if (P.hits < 3) this.say(P, 'You were still pushing', 'Let go when the guards aim!', BAD, 2.2); }
      else { me.score += 2; for (let i = 0; i < 4; i++) P.puff(CX + 60 + Math.random() * 26, CY - 24 - Math.random() * 28, 0xe0b868, 2, 40, 'pt_px', 0.5, 120); }
    }
    // the next person runs up
    const n = P.now; if (!n && P.next < P.order.length && x > FIRST + P.next * GAP) { const q = P.order[P.next], man = this.person(P, 1 + (P.next * 2 + (P.next > 7)) % 5, -24, 262); man.kind = [1, 3, 5, 4, 2][P.next % 5]; man.tx = 24; man.ty = 262; P.now = { q, man, state: 'here', at: x }; P.next++; }
    else if (n && x > n.at + STAY) { P.now = null; P.gone.push(n.man); if (n.q.ok) { P.missed++; this.say(P, 'You sent away a real reason', n.q.why, BAD); P.remember(`"${n.q.t}" ${n.q.why}`); } else { P.right++; me.score += 10; P.float(40, 200, '+10', GOOD, 14); this.say(P, 'Good, that was not the reason', n.q.why, GOOD); } }
    // the end of the road, or of the day
    if (x >= L - 1) { if (P.bag >= NEED) { P.gate = P.t; P.mode = 'load'; P.shout('To the gate!', GOLD, 74); sfx.play('drum'); return; } this.fail(P, 'Too few to move the gate', `You brought ${P.bag} people, and it takes ${NEED}`, 'The gate holds'); return; }
    if (P.t >= DAY) { this.fail(P, 'The sun is gone', 'Push more while the guards reload', 'Night falls'); return; }
    if (P.noteT > P.t) P.ask(...P.note); else if (P.now) P.ask('A real reason? Press SPACE. If not, go on', P.now.q.t, GOLD); else P.ask('Paris, July 14, 1789', x < 60 ? 'Hold the right arrow to push the cart' : 'Push while the guards reload', '#ffd8b0');
  },
  fail(P, a, b, w) { P.lost_ = P.t; P.push = false; bastille.endWord = w; sfx.play('bad'); P.shout(w, BAD, 74); this.say(P, a, b, BAD, 9); },

  // ---------- what you see ----------
  draw(P, dt) {
    const me = P.me; if (me.chip && me.chip.x !== 420) me.chip.x = 420; if (me.mark) me.mark.setVisible(false).setAlpha(0); me.tag.setAlpha(0); me.sh.setVisible(false); if (!P.ready) return;
    P.camX = 0; P.camY = 0; const x = me.x, T = P.t + 9, go = clamp(x / L, 0, 1), day = clamp(P.t / DAY, 0, 1), aim = P.mode === 'aim' && !P.gate && !P.lost_, down = !P.gate && !P.lost_ && P.phase === 'play' && P.t > 0 && !P.push && P.v < 14;
    P.fx_ = P.gate ? lerp(P.fx_, 134, Math.min(1, dt * 1.6)) : 330 - 90 * go; P.fort.x = Math.round(P.fx_); const slide = 240 - Math.min(240, P.fx_), loop = (a, w, s) => a.forEach((q, i) => { q.x = -(Math.round(s) % w) + i * w; });
    loop(P.far, 640, x * 0.05 + slide * 0.3); loop(P.near, 640, x * 0.12 + slide * 0.6); loop(P.ground, 512, x + slide); P.cl.x = -Math.round(6 + T * 0.12); P.sun.y = 123 + Math.round(day * 74);
    const d = Math.round(day * 14); if (d !== P.dusk) { P.dusk = d; const c = (r, g, b) => (Math.round(255 - (255 - r) * d / 14) << 16) + (Math.round(255 - (255 - g) * d / 14) << 8) + Math.round(255 - (255 - b) * d / 14); P.sk.setTint(c(120, 104, 140)); P.cl.setTint(c(140, 110, 140)); P.far.forEach(q => q.setTint(c(118, 104, 140))); P.near.forEach(q => q.setTint(c(160, 150, 180))); P.fortPic.setTint(c(160, 150, 180)); P.ground.forEach(q => q.setTint(c(170, 160, 190))); P.glow.setAlpha(1 - d / 14 * 0.85); }
    // the guards
    const since = P.t - (P.fireT || -9); for (const g of P.guards) { const mine = g.i % 2 === (P.volley % 2) || g.i % 3 === 0, was = g.i % 2 !== (P.volley % 2) || g.i % 3 === 0; g.setFrame(aim && mine || (since < 0.25 && was) ? 'guard1' : 'guard0'); const u = since - (g.i % 4) * 0.04; g.puff.setVisible(was && u >= 0 && u < 0.7 && !P.gate); if (g.puff.visible) g.puff.setFrame(u < 0.12 ? 'puff0' : u < 0.36 ? 'puff1' : 'puff2'); }
    P.marks.forEach((m, i) => { m.setVisible(aim); m.y = -128 - Math.round(Math.abs(Math.sin(T * 10 + i)) * 4); }); P.duck.setVisible(aim && P.volley < 4 && (P.v > 4 || P.push)); P.duck.y = 200 - Math.round(Math.abs(Math.sin(T * 12)) * 3);
    // the cart, and everybody around it
    const w = Math.floor(P.walk / 5) % 4, bob = P.v > 8 ? Math.floor(P.walk / 9) % 2 : 0, all = [...P.start, ...P.crowd]; P.wheels.forEach(q => q.setFrame('wheel' + (w + 4) % 4)); P.cart.y = CY - bob; P.bar_.y = 237 - bob;
    P.crowd.forEach((m, i) => { const s = SPOT[Math.min(i, SPOT.length - 1)]; m.tx = s[0]; m.ty = s[1]; m.bar = i === 0; m.item = i ? (i % 2 ? 'torch' : 'pike') : null; });
    const walkTo = (m, sp) => { const a = m.tx - m.x, b = m.ty - m.y, r = Math.hypot(a, b); if (r > 2) { const k = Math.min(1, sp * dt / r); m.x += a * k; m.y += b * k; m.step += sp * dt * 0.12; return true; } return false; };
    const show = (m, run) => { const moving = run || P.v > 8, f = moving ? Math.floor(run ? m.step : (P.walk / 10 + m.step)) % 2 : 0; m.im.setFrame(`p${m.kind}` + (down && !run && m !== (P.now && P.now.man) ? 'duck' : (m.bar && !run ? 'push' : 'run') + f)).setPosition(Math.round(m.x), Math.round(m.y)).setFlipX(m.tx < m.x - 8); m.im.sy = m.y; if (m.item && !m.hold) m.hold = P.add(P.actors, m.item === 'pike' ? 'pike' : 'torch0', 0, 0); if (m.hold) { const low = down && !run ? 6 : 0; m.hold.setVisible(!m.bar).setPosition(Math.round(m.x + 5), Math.round(m.y - 13 + low)); m.hold.sy = m.y + 0.1; if (m.item === 'torch') m.hold.setFrame('torch' + Math.floor(T * 7 + m.step) % 2); } };
    all.forEach(m => show(m, m.bar && P.start.includes(m) ? false : walkTo(m, 95)));
    if (P.now) { const m = P.now.man; show(m, walkTo(m, 110)); if (Math.hypot(m.tx - m.x, m.ty - m.y) < 3 && !down) m.im.setFrame(`p${m.kind}run` + Math.floor(T * 4) % 2); P.tag.setVisible(P.t > P.noteT - 1).setPosition(Math.max(32, Math.round(m.x) + 4), 210 - Math.round(Math.abs(Math.sin(T * 6)) * 2)); } else P.tag.setVisible(false);
    P.gone = P.gone.filter(m => { m.tx = -40; m.bar = false; if (walkTo(m, 120)) { show(m, true); return true; } m.im.destroy(); if (m.hold) m.hold.destroy(); return false; });
    // you, at the bar
    const h = me.img.frame.height, low = down ? 6 : 0; if (!P.sat) { P.sat = true; } me.img.setOrigin(0.5, 1).setCrop(0, 0, 999, h - low).setPosition(CX - 29, 255 + low - (P.v > 8 ? Math.floor(P.walk / 10) % 2 : 0)).setVisible(true).setTint(0xd8c0c4); me.img.sy = 254.5;
    // the breaking in: four shots of its own (bastille-end.js)
    if (P.gate && (P.film || (P.t > P.gate + 1.25 && filmReady(P.S)))) { if (!P.film) openFilm(P); playFilm(P, dt); }
  },

  over(P) { return (P.home && P.t > P.home + LENGTH) || (P.lost_ && P.t > P.lost_ + 2.8) || P.t > 300; },
  passed(P) { return !!P.home; },
  stars(P) { return P.bag >= 8 ? 3 : P.bag >= 6 ? 2 : 1; },
};
