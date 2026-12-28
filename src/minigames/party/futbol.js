// Street Football (chapter 27). A small square on a steep hill above a bay, on a warm evening. Everybody has a
// ball of their own at their feet. The top bar shows a leader or a group; four goals stand around the square,
// each with a picture and an answer. Dribble, look where the keeper is, and kick the ball into the goal that fits.
//
// Three times of the evening, each with four new answers by the shared clock. The keepers walk by that clock
// too, so they stand in the same place on every screen. Where a kick goes is worked out when it is kicked
// (land), so the dots never lie, and each browser decides only for its own ball. A stopped shot is no answer.
// Facts marked solemn are asked in the second and third part, and the street stays quiet for them.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { CLASS_ORDER } from '../../config.js';
import { propTex, sceneTex, iconTex, pageTex, GOALS, HALF, TOP, LOW, BACK, FRONT, SW, SH, mouth } from './futbol-art.js';

const START = [0, 31, 62], STOP = [28.6, 59.6, 91], FIN = 91, TIME = 96, NEED = 3;
const DARK = [70, 76];                                                    // the street lamps go out for a moment
const RUN = 126, FLAT = 0.8, RANGE = 235, TAU = Math.PI * 2;               // speed, how much shorter a step up or down looks, how far a kick goes
// Names whose answers could be mixed up with good reason (populists, socialists, enemies of the U.S., Argentina). They never hang together.
const ALIKE = [['Juan Peron', 'Getulio Vargas'], ['Juan Peron', 'Hugo Chavez'], ['Getulio Vargas', 'Hugo Chavez'], ['Hugo Chavez', 'Fidel Castro'], ['Hugo Chavez', 'Salvador Allende'], ['Hugo Chavez', 'The Sandinistas'],
  ['Fidel Castro', 'Salvador Allende'], ['Fidel Castro', 'The Sandinistas'], ['Juan Peron', 'Lula'], ['Juan Peron', "Argentina's generals"]];
const clash = set => ALIKE.some(g => g.every(n => set.some(q => q.a === n)));
const WATCH = [[24, 84, 3, 0], [66, 84, 6, 0], [220, 138, 5, 1], [348, 140, 4, 1], [370, 140, 7, 1]];      // neighbors: x, y, who, on the ground or on the balcony
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const partAt = t => { for (const k of [0, 1, 2]) if (t >= START[k] && t < STOP[k]) return k; return -1; };
const near = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export const futbol = {
  id: 'futbol', name: 'Street Football', line: 'Kick the ball into the goal that fits the name',
  how: [['Arrows', 'Run. The ball stays at your feet'], ['SPACE', 'Kick the way you face, past the keeper']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Good night!',
  sky: S => sceneTex(S, 0),
  picture(S, i) { if (i === 0) propTex(S); if (i === 1) sceneTex(S, 1); if (i === 2) sceneTex(S, 2); return pageTex(S, i); },      // the art is painted in small helpings, one with each page

  build(P) {
    const S = P.S, F = o => { P.floor.add(o); return o; }, A = (o, y) => { P.actors.add(o); o.sy = y; return o; }, img = (k, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, k).setOrigin(ox, oy);
    propTex(S);
    P.scenes = [0, 1, 2].map(i => F(img(sceneTex(S, i), 0, 0, 0, 0).setAlpha(i ? 0 : 1))); P.sky.setTexture(sceneTex(S, 2)).setVisible(false);
    // the neighbors, and the balcony that two of them lean on
    P.folk = WATCH.map(([x, y, k, down], i) => ({ i, k, down, x, y, cheer: -9, im: (down ? A : F)(img(`fb_man${k}_f0`, x, y), y - 9), wax: null }));
    F(img('fb_rail', 45, 87)); F(img('fb_flower', 45, 74)); P.folk.forEach(f => { f.wax = img('fb_candle', f.x + 7, f.y - 14, 0.5, 0.5).setBlendMode('ADD').setVisible(false); });
    P.goals = GOALS.map((g, i) => {
      const o = { ...g, i, hit: -9, soft: 1, shake: 0 }, back = !g.side;
      o.im = back ? F(img(`fb_goal${i}_0`, g.x, BACK + 3)) : A(img(`fb_goal${i}_0`, g.side < 0 ? 0 : 480, 220, g.side < 0 ? 0 : 1, 1), 150);
      o.gleam = F(img(back ? 'fb_gleam1' : 'fb_gleam0', back ? g.x : g.x - 8 * g.side * -1, back ? BACK - 14 : 178, 0.5, 0.5).setBlendMode('ADD').setVisible(false));
      // who keeps this goal: the kid, the dog, the grandmother, the baker
      o.keep = { save: -9, im: A(img('fb_dog0', 0, 0), 0), sh: S.add.image(0, 0, 'pt_shadow') }; P.shadows.add(o.keep.sh); if (i === 2) o.broom = A(img('fb_broom', 0, 0, 0.3, 1), 0); if (i === 3) o.loaf = A(img('fb_loaf', 0, 0), 0);
      o.hot = img('fb_hot', 0, 0, 0.5, 0.5).setVisible(false); o.aim = img('fb_aim', 0, 0, 0.5, 0.5).setVisible(false); o.pic = img('fb_dot', -SW / 2 + 18, 0, 0.5, 0.5); o.t = P.text(16, 0, '', 14, INK);
      o.box = S.add.container(g.sx, g.sy, [img('fb_rope', 0, -SH / 2 - 8, 0.5, 0), o.hot, o.aim, img('fb_sign' + i, 1, 1, 0.5, 0.5), o.pic, o.t]); o.mark = img('pt_arrow', 0, 0).setScale(1.4).setVisible(false); P.signs.add([o.box, o.mark]); return o;
    });
    P.palm = A(img('fb_palm', 482, 233, 0.69, 1), 160);
    P.hens = [[112, 172], [352, 196]].map(([x, y], i) => ({ i, x, y, hx: x, hy: y, tx: x, ty: y, flip: i > 0, im: A(img('fb_hen0', x, y), y) }));
    P.dim = S.add.rectangle(0, 0, 480, 270, 0x070c30, 0).setOrigin(0); P.fx.add(P.dim); P.folk.forEach(f => P.fx.add(f.wax));
    P.dots = Array.from({ length: 6 }, () => { const d = img('fb_dot', 0, 0, 0.5, 0.5).setVisible(false); P.signs.add(d); return d; }); P.spot = img('fb_spot', 0, 0, 0.5, 0.5).setVisible(false); P.shadows.add(P.spot);
    // Six names an evening; the second and the third part bring some of them back. The fourth goal is nobody's question.
    // The two facts that need quiet are always asked, side by side. One more name (star) is sure of its place, or those with many look-alikes would hardly ever come.
    let a, sets; const all = P.facts.pairs, sad = all.filter(q => q.solemn), rest = all.filter(q => !q.solemn), star = mix(rest, P.rnd).slice(0, 2);
    const other = set => mix(all, P.rnd).find(q => !set.includes(q) && !clash([...set, q]));      // an answer that nobody asks for
    for (let n = 0; n < 3000; n++) { const s = mix(sad, P.rnd), r = mix(rest, P.rnd), who = star[n < 1500 ? 0 : 1]; a = [r[0], r[1], r[2], s[0], s[1], r[3]]; if (!a.includes(who)) continue; P.asked = [[a[0], a[1], a[2]], [a[0], a[3], a[4]], [a[3], a[1], a[5]]]; if (P.asked.some(clash)) continue; sets = P.asked.map(q => [...q, other(q)]); if (sets.every(q => q[3])) break; }
    P.sets = sets.map(s => mix(s, P.rnd)); sets.flat().forEach(q => iconTex(S, q.a)); P.set = -1; this.place(P, 0);
    P.note = S.add.container(240, 231, [img('fb_note', 0, 0, 0.5, 0.5), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [196, 284, 128, 352][i], y: [190, 190, 206, 206][i], h: i % 2 ? Math.PI : 0, dir: i % 2 ? 4 : 0, pace: 0.83 + P.rnd() * 0.04, skill: 0.66, right: 0, wrong: 0, ok: 0, miss: 0, lock: 0, read: 0, still: 0 });
      p.decks = P.asked.map(s => new Deck(s, P.rnd, 3)); p.bsh = S.add.image(0, 0, 'pt_shadow').setScale(0.55); P.shadows.add(p.bsh);
      p.ghost = [0, 1].map(k => { const g = S.add.image(0, 0, `fb_ball${used[i]}_0`).setAlpha(0.28 - k * 0.12).setVisible(false); P.fx.add(g); return g; });
      p.ball = { st: 'feet', x: p.x + 9, y: p.y, z: 0, t: 0, roll: 0, key: `fb_ball${used[i]}_`, im: A(S.add.image(0, 0, `fb_ball${used[i]}_0`).setOrigin(0.5, 1), 0) }; p.thump = S.add.image(0, 0, 'fb_thump').setVisible(false); P.fx.add(p.thump);
    });
    P.passText.setText(`0/${NEED}`);
  },

  pack: p => [p.ok, p.right, p.wrong, Math.round(p.h * 100)],
  unpack(P, p, [ok, right, wrong, h]) { p.ok = ok; p.right = right; p.wrong = wrong; p.h = h / 100; },

  // ---------- the signs and the words ----------
  place(P, set) { P.set = set; P.goals.forEach((g, i) => { g.item = P.sets[set][i]; g.pic.setTexture(iconTex(P.S, g.item.a)); g.t.setText(g.item.b); P.fit(g.t, 62, 28, 14); g.box.setScale(1).setAlpha(1).setVisible(true); }); },
  step(P) {
    const t = P.t, me = P.me; P.bar.scaleX = clamp((TIME - t) / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e);
    for (const k of [0, 1, 2]) if (P.set === k && t >= STOP[k] + 0.3) { P.set = -1; P.players.forEach(p => { p.q = null; }); P.goals.forEach((g, i) => P.tween({ targets: g.box, scaleY: 0.05, alpha: 0, delay: i * 60, duration: 220, onComplete: () => g.box.setVisible(false) })); }
    for (const k of [1, 2]) if (P.set === -1 && P.had !== k && t >= START[k] - 0.8 && t < STOP[k]) { P.had = k; P.goals.forEach(g => P.S.tweens.killTweensOf(g.box)); this.place(P, k); P.goals.forEach((g, i) => { g.box.setScale(1, 0.05); P.tween({ targets: g.box, scaleY: 1, delay: i * 110, duration: 300, ease: 'Back.easeOut' }); }); sfx.play('find'); }
    this.words(P);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 416, 28, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  words(P) {
    const me = P.me, t = P.t, part = partAt(t), once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    once('two', STOP[0] + 0.3, () => { sfx.play('drum'); this.say(P, 'The sun goes down. Four new signs go up!', '#5a3a7a', 2.8); });
    once('three', STOP[1] + 0.3, () => { sfx.play('drum'); this.say(P, 'Night. Four new signs go up. The street lamps are old: soon they may go out for a moment!', '#5a3a7a', 2.8); });
    once('off', DARK[0], () => { sfx.play('pulse'); P.shout('The lamps go out! The keepers stand still', '#cfe0ff', 58, 11); });
    once('fin', FIN + 0.4, () => { sfx.play('win'); this.say(P, 'From the 1980s on, more and more countries in Latin America chose their leaders by voting again.', '#5a3a7a', 9); P.folk.forEach(f => { f.cheer = t; }); });
    if (t >= FIN) P.ask('', 'The game is over. Good night!', GOLD);
    else if (part < 0) P.ask(t < 40 ? 'The sun goes down' : 'Now it is night', 'New answers over every goal', GOLD);
    else if (me.q) P.ask(me.hint ? 'New name, just for practice: kick into the glowing goal' : 'Which goal fits this name?', me.q.a, me.hint ? GOLD : CREAM);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5), b = me.ball, to = b.st === 'feet' ? this.land(...this.foot(me), me.h) : null;
    for (const g of P.goals) {
      const tip = !!(me.q && me.hint && g.item === me.q && P.set >= 0); g.hot.setVisible(tip).setAlpha(0.55 + 0.45 * pulse); g.gleam.setVisible(tip).setAlpha(0.6 + 0.4 * pulse); g.mark.setVisible(tip).setPosition(g.side ? (g.side < 0 ? 60 : 420) : g.x, (g.side ? 146 : BACK - 20) - pulse * 4);
      g.aim.setVisible(!tip && !!to && to.g === g.i && P.set >= 0); g.box.x = g.sx + (g.shake > t ? Math.round(Math.sin(t * 60) * 1.4) : 0);
    }
    // the dots: where a kick would go right now
    const on = !!to && t < FIN; P.dots.forEach((o, i) => { o.setVisible(on); if (on) { const [x, y, z] = this.arc(to, (i + 1.2) / 7); o.setPosition(Math.round(x), Math.round(y - z - 5)).setAlpha(0.85 - i * 0.08); } }); P.spot.setVisible(on && to.g < 0); if (on) P.spot.setPosition(to.x, to.y - 2);
  },

  // ---------- the keepers ----------
  // Where the keeper of goal i stands at time t: [x, y, which way he walks]. They walk by the shared clock.
  keeper(i, t) {
    const w = (t < DARK[0] ? t : t < DARK[1] ? DARK[0] : t - DARK[1] + DARK[0]) * TAU / [7.5, 10, 8.4, 9][i] + [0.4, 2, 4.4, 5.2][i], g = GOALS[i], s = Math.sin(w), v = t > DARK[0] && t < DARK[1] ? 0 : Math.cos(w);
    if (!g.side) return [g.x + s * 21, BACK + 7, v]; const y = (TOP + LOW) / 2 + s * 23; return [mouth(g.side, y) - g.side * 9, y, v];
  },
  stops(i, x, y, t) { const [kx, ky] = this.keeper(i, t); return GOALS[i].side ? Math.abs(y - ky) < 10 : Math.abs(x - kx) < 10; },

  // ---------- running and kicking ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    if (m > 0.1) { const to = Math.atan2(iy, ix), d = near(to, p.h), s = 19 * dt; p.h = Math.abs(d) <= s ? to : p.h + Math.sign(d) * s; }
    p.dir = ((Math.round(p.h / (Math.PI / 4)) % 8) + 8) % 8;
    const sp = RUN * (p.bot ? p.pace : 1), k = 1 - Math.exp(-13 * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp * FLAT - p.vy) * k; p.x = clamp(p.x + p.vx * dt, 62, 418); p.y = clamp(p.y + p.vy * dt, 154, FRONT); p.mv = m > 0.1;
  },
  foot: p => [p.x + Math.cos(p.h) * 9, p.y + Math.sin(p.h) * 6],
  // Where a kick from here goes: { x0, y0, x, y, g: the goal or -1, s: how much of the whole kick }.
  land(x0, y0, h) {
    const dx = Math.cos(h) * RANGE, dy = Math.sin(h) * RANGE * FLAT, out = (x, y, g, s) => ({ x0, y0, x, y, g, s, up: Math.abs(Math.sin(h)) });
    for (let s = 0.02; s <= 1; s += 0.0125) {
      const x = x0 + dx * s, y = y0 + dy * s;
      for (const i of [1, 2]) if (y <= BACK + 5 && Math.abs(x - GOALS[i].x) < HALF + 2) return out(x, BACK + 5, i, s);
      for (const i of [0, 3]) { const m = mouth(GOALS[i].side, y); if (y > TOP - 3 && y < LOW + 3 && (i ? x >= m : x <= m)) return out(m, y, i, s); }
      if (y <= BACK + 5 || y > FRONT + 6 || x < 14 || x > 466) return out(x, clamp(y, BACK + 5, FRONT + 6), -1, s);
    }
    return out(x0 + dx, y0 + dy, -1, 1);
  },
  // The curve of the ball through the air at part k of the way: [x, y on the ground, height]. It bends outward and comes back.
  arc(to, k) { const w = Math.sin(k * Math.PI); return [to.x0 + (to.x - to.x0) * k + (to.x < 240 ? -1 : 1) * w * 13 * to.s * to.up, to.y0 + (to.y - to.y0) * k, w * (5 + 26 * to.s) + (to.g >= 0 ? k * 7 : 0)]; },
  air: to => 0.16 + 0.5 * to.s,
  act(P, p) {
    if (p.cool > 0 || p.ball.st !== 'feet' || P.t < 0 || P.t >= FIN) return; const [x, y] = this.foot(p); p.cool = 0.3; this.kick(P, p, x, y, p.h, p.q); P.tell(p, 'k', Math.round(x), Math.round(y), Math.round(p.h * 100));
  },
  kick(P, p, x, y, h, q) {
    const b = p.ball; Object.assign(b, { st: 'fly', t: 0, to: this.land(x, y, h), q: P.owns(p) ? q : null, set: P.set }); b.T = this.air(b.to); p.kicked = P.t; p.still = 0;
    p.thump.setPosition(x, y - 4).setVisible(true).setScale(0.5).setAlpha(0.9); P.tween({ targets: p.thump, scale: 1.25, alpha: 0, duration: 190, onComplete: () => p.thump.setVisible(false) }); P.puff(x, y - 1, 0xf0d8b8, p.me ? 4 : 2, 34, 'pt_puff', 0.3, 0); if (p.me) { sfx.play('drum'); sfx.play('hit'); }
  },
  // The ball, wherever it is: at the feet, in the air, in a net, or rolling back to its owner.
  roll(P, p, dt) {
    const b = p.ball, x0 = b.x, y0 = b.y; b.t += dt; let show = true;
    if (b.st === 'feet') {
      // little touches: the ball runs ahead and the foot catches up
      p.tap = (p.tap || 0) + dt * (p.mv ? 10.5 : 0); p.still = p.mv || P.t < 0 ? 0 : p.still + dt; const go = p.mv ? 9 + 8 * Math.abs(Math.sin(p.tap)) : 9, side = (Math.sin(p.tap * 0.5) > 0 ? 3 : -3) * Math.abs(Math.cos(p.h)) - 9 * Math.sin(p.h) * Math.abs(Math.sin(p.h)), k = Math.min(1, dt * 17);
      b.x += (p.x + Math.cos(p.h) * go - Math.sin(p.h) * side - b.x) * k; b.y += (p.y + 1 + Math.sin(p.h) * go * 0.62 - b.y) * k; b.z = p.mv ? Math.abs(Math.sin(p.tap)) * 2 : p.still > 1.3 ? Math.abs(Math.sin((p.still - 1.3) * 5.2)) * 15 : 0;      // standing still, they keep the ball up
    } else if (b.st === 'fly') {
      const k = Math.min(1, b.t / b.T), [x, y, z] = this.arc(b.to, k); b.x = x; b.y = y; b.z = z; if (k >= 1) this.arrive(P, p);
    } else if (b.st === 'net') {                                           // in the net for a moment, then it drops
      const g = GOALS[b.g], k = clamp(b.t / 0.12, 0, 1); b.x = b.at[0] + g.side * 14 * k; b.y = b.at[1] - (g.side ? 0 : 4 * k); b.z = Math.max(0, 9 - Math.max(0, b.t - 0.16) ** 2 * 90); if (b.t > b.stay) this.back(b, 34);
    } else if (b.st === 'back') {                                          // it bounces and rolls home
      const dx = p.x - b.x, dy = p.y + 1 - b.y, m = Math.hypot(dx, dy) || 1, sp = Math.min(250, 60 + b.t * 330); b.vx *= Math.exp(-4 * dt); b.vy *= Math.exp(-4 * dt); b.x += (dx / m * sp + b.vx) * dt; b.y += (dy / m * sp + b.vy) * dt; b.z = Math.abs(Math.sin(b.t * 9)) * 8 * Math.exp(-b.t * 3); if (m < 13 || b.t > 3) { b.st = 'feet'; b.t = 0; }
    }
    b.roll += (Math.hypot(b.x - x0, b.y - y0) + (b.z > 3 ? dt * 60 : 0)) * 0.24; const X = Math.round(b.x), Y = Math.round(b.y); show = !p.gone;
    b.im.setVisible(show).setPosition(X, Y - Math.round(b.z)).setTexture(b.key + Math.floor(b.x < x0 ? 999 - b.roll % 999 : b.roll) % 4); b.im.sy = b.st === 'net' ? BACK : b.y + (b.z > 5 && b.st === 'feet' ? 2 : 0.3); p.bsh.setVisible(show).setPosition(X, Y - 1).setScale(0.55 - Math.min(0.2, b.z * 0.008));
    p.ghost.forEach((g, i) => { const on = show && b.st === 'fly' && b.t > 0.05 + i * 0.03; g.setVisible(on); if (on) { const [x, y, z] = this.arc(b.to, Math.max(0, b.t / b.T - 0.13 * (i + 1))); g.setPosition(Math.round(x), Math.round(y - z - 5)); } });
  },
  back(b, push = 0, x = 0, y = 0) { b.st = 'back'; b.t = 0; const g = GOALS[b.g]; b.vx = push ? -(g ? g.side : 0) * push : x; b.vy = push ? (g && !g.side ? push * 1.4 : 0) : y; },
  arrive(P, p) {
    const b = p.ball, to = b.to; b.g = to.g; b.at = [to.x, to.y];
    if (to.g < 0) { const wall = to.s < 1; P.puff(to.x, to.y - 3, 0xf0d8b8, 2, 24, 'pt_puff', 0.3, 0); if (p.me) sfx.play('tick'); this.back(b, 0, wall ? (to.x < 20 || to.x > 460 ? (to.x < 240 ? 90 : -90) : 0) : 0, wall && to.y < 160 ? 90 : 0); return; }
    if (!P.owns(p)) { b.st = 'net'; b.t = 0; b.stay = 0.5; return; }
    if (this.stops(to.g, to.x, to.y, P.t)) { P.tell(p, 's', to.g); this.saved(P, p, to.g); return; }
    if (b.q && b.q === p.q && P.set === b.set && P.set >= 0) this.deliver(P, p, to.g); else { P.tell(p, 'n', to.g); this.netted(P, p, to.g, 0.4, true); }
  },
  saved(P, p, i) { const g = GOALS[i], b = p.ball, k = P.goals[i].keep; b.g = i; k.save = P.t; this.back(b, 80); const [x, y] = this.keeper(i, P.t); P.puff(x - g.side * 6, y - 8, 0xffffff, 3, 40, 'pt_puff', 0.3, 0); if (p.me) { sfx.play('ok'); P.float(clamp(x, 76, 404), y - 24, i === 1 ? 'Woof! Stopped' : 'Stopped! Again', CREAM, 13); } },
  netted(P, p, i, stay, soft) { const b = p.ball, g = P.goals[i]; Object.assign(b, { st: 'net', t: 0, g: i, stay }); if (!b.at) b.at = [g.x, g.side ? 184 : BACK + 5]; g.hit = P.t; g.soft = soft; if (p.me) sfx.play('whoosh'); },

  // ---------- one answer ----------
  deliver(P, p, i) {
    const g = P.goals[i], q = p.q, ok = g.item === q, hint = p.hint, quiet = !!q.solemn; p.decks[P.set].answer(ok); p.q = null;
    if (ok) { p.score += hint ? 5 : 10; p.ok++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? (quiet ? 2.7 : 2) : Math.min(4.4, 1.8 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask(q.a, (ok ? (quiet ? 'Right: ' : 'Yes! ') : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 8); if (quiet) P.hush = P.t + 3; sfx.play(quiet ? 'select' : ok ? 'treasure' : 'bad'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', P.set, i, ok ? 1 : 0, hint ? 1 : 0, quiet ? 1 : 0); this.show(P, p, P.set, i, ok, hint, quiet);
  },
  // quiet: no cheering, only the points and the explanation
  show(P, p, set, i, ok, hint, quiet) {
    this.netted(P, p, i, ok ? 0.75 : 0.3, !ok || quiet); if (set !== P.set) return; const g = P.goals[i]; if (!ok) { g.shake = P.t + 0.3; return; }
    P.float(g.side ? (g.side < 0 ? 72 : 408) : g.x, g.side ? 160 : BACK - 4, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); if (quiet || P.t < (P.hush || 0)) return;
    p.cheer = P.t; P.puff(...p.ball.at, 0xffffff, p.me ? 5 : 2, 55, 'pt_star', 0.5, 60); if (p.me) P.folk.forEach(f => { f.cheer = P.t + f.i * 0.07; });
  },
  event(P, p, type, a) {
    const b = p.ball; if (type === 'k') this.kick(P, p, a[0], a[1], a[2] / 100, null); else if (type === 's') this.saved(P, p, a[0]);
    else if (type === 'n') this.netted(P, p, a[0], 0.4, true); else if (type === 'a') { if (!b.at || b.st === 'fly') b.at = b.to ? [b.to.x, b.to.y] : null; if (!b.at) b.at = [GOALS[a[1]].x, 184]; this.show(P, p, a[0], a[1], !!a[2], !!a[3], !!a[4]); }
  },
  mine(P, p) {
    const part = partAt(P.t); if (part < 0 || P.set !== part || p.q || P.t < p.lock) return;
    const dk = p.decks[part];
    if (p.part !== part) {                                                 // a name learned earlier this evening comes back without the glow
      p.part = part; p.known = p.known || new Set(); for (const o of p.decks) for (const c of o.cards) if (o !== dk && c.met && !c.hint) p.known.add(c.item); for (const c of dk.cards) if (p.known.has(c.item)) { c.hint = false; c.met = 1; c.due = 0; }
    }
    const c = dk.next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.6 + Math.random() * 1.5; p.goalAt = null;
    if (p.me) P.note.setVisible(false);                                    // one thing to read at a time
  },

  // ---------- rivals ----------
  // Runs p to a place from which a kick reaches goal i beside its keeper, in the eight directions of the arrow keys.
  // True when a kick right now would go in. The test robots use it too.
  steer(P, p, i) {
    const g = GOALS[i], l = this.land(...this.foot(p), p.h); p.ix = p.iy = 0;
    if (l.g === i && Math.abs(near(p.h, Math.round(p.h / (Math.PI / 4)) * Math.PI / 4)) < 0.05 && !this.stops(i, l.x, l.y, P.t + this.air(l)) ) { const [kx, ky] = this.keeper(i, P.t + this.air(l)); if (g.side ? Math.abs(l.y - ky) > 13 : Math.abs(l.x - kx) > 13) return true; }
    const [kx, ky] = this.keeper(i, P.t + 0.8);
    if (g.side) { const ty = ky > 184 ? 166 : 204, dy = ty - p.y, far = Math.abs(p.x - g.x) > 190; if (Math.abs(dy) > 5) p.iy = Math.sign(dy); if (far || Math.abs(dy) <= 5) p.ix = g.side; }
    else { const tx = g.x + (kx > g.x ? -19 : 19), dx = tx - p.x; if (Math.abs(dx) > 5) p.ix = Math.sign(dx); else p.iy = -1; }
    return false;
  },
  bot(P, p) {
    if (P.set < 0 || !p.q || P.t < p.read || p.ball.st !== 'feet') return;
    if (p.goalAt == null) { const k = P.goals.findIndex(g => g.item === p.q); p.goalAt = Math.random() < (p.hint ? 0.9 : p.skill) ? k : (k + 1 + Math.floor(Math.random() * 3)) % 4; }
    if (this.steer(P, p, p.goalAt)) this.act(P, p);
  },

  // ---------- the picture ----------
  draw(P, dt) {
    const t = P.t + 9, eve = clamp((P.t - 24) / 9, 0, 1), night = clamp((P.t - 54) / 10, 0, 1);
    P.scenes[0].setVisible(eve < 1); P.scenes[1].setAlpha(eve).setVisible(eve > 0 && night < 1); P.scenes[2].setAlpha(night).setVisible(night > 0); P.sky.setVisible(P.phase !== 'play');
    // what stands in the street takes the color of the hour
    const c = (a, b, d) => Math.round((a + (b - a) * eve) * (1 - night) + d * night), hue = c(255, 255, 178) << 16 | c(250, 214, 178) << 8 | c(240, 214, 226);
    const off = P.t > DARK[0] && P.t < DARK[1], flick = P.t > DARK[0] - 1.4 && P.t < DARK[0] && Math.sin(P.t * 23) > 0.75; P.dark = (P.dark || 0) + ((off ? 0.4 : 0) - (P.dark || 0)) * Math.min(1, dt * 5); P.dim.setFillStyle(0x070c30, flick ? 0.18 : P.dark).setVisible(flick || P.dark > 0.01);
    for (const p of P.players) {
      this.roll(P, p, dt); if (p.gone) continue; const s = P.t - (p.kicked == null ? -9 : p.kicked), j = P.t - (p.cheer == null ? -9 : p.cheer);
      if (p.sheet && s < 0.2) { p.img.setFrame(p.dir * 5 + (s < 0.07 ? 3 : 1)); p.img.x += Math.round(Math.cos(p.h) * 4 * Math.sin(s / 0.2 * Math.PI)); p.img.y += Math.round(Math.sin(p.h) * 2 * Math.sin(s / 0.2 * Math.PI)); } if (j < 0.7) p.img.y -= Math.round(Math.abs(Math.sin(j / 0.7 * TAU)) * 6);
    }
    P.goals.forEach((g, i) => {
      const s = P.t - g.hit, f = s < 0.1 ? (g.soft ? 2 : 1) : s < 0.32 ? (g.soft ? 3 : 1) : s < 0.5 ? (g.soft ? 0 : 2) : s < 0.68 && !g.soft ? 3 : 0; if (g.f !== f) { g.f = f; g.im.setTexture(`fb_goal${i}_${f}`); } g.im.setTint(hue);
      const [x, y, v] = this.keeper(i, P.t), k = g.keep, on = Math.abs(v) > 0.25, st = Math.floor(t * 4.5) % 2, up = P.t - k.save < 0.5, X = Math.round(x), Y = Math.round(y), q = up ? 3 : on ? 1 + st : 0;
      k.im.setPosition(X, Y).setTint(hue); k.im.sy = y; k.sh.setPosition(X, Y - 1).setScale(i === 1 ? 1.3 : 1);
      if (i === 1) k.im.setTexture('fb_dog' + (up || (!on && Math.sin(t * 0.7) > 0) ? 2 : on ? st : 0)).setFlipX(v < 0);
      else if (i === 2) { k.im.setTexture(`fb_man1_${on || up ? 's' : 'f'}${q}`).setFlipX(v < 0); const d = v < 0 ? -1 : 1; g.broom.setPosition(X + d * (up ? 9 : 7 + st * 2), Y + (up ? -5 : 0)).setAngle(d * (up ? 24 : -6 + st * 9)).setFlipX(d < 0).setTint(hue); g.broom.sy = y + 0.1; }
      else { k.im.setTexture(`fb_man${i === 0 ? 0 : 2}_${v < -0.25 && !up ? 'b' : 'f'}${q}`); if (i === 3) { g.loaf.setPosition(X, Y - (up ? 38 : 35)).setTint(hue); g.loaf.sy = y + 0.1; } }
    });
    P.folk.forEach(f => { const s = P.t - f.cheer, on = s > 0 && s < (P.t > FIN ? 9 : 1.1); f.im.setTexture(`fb_man${f.k}_f${on ? 3 : 0}`).setY(f.y - (on ? Math.round(Math.abs(Math.sin(t * 9 + f.i)) * 2) : 0)).setTint(hue); f.wax.setVisible(P.dark > 0.1).setAlpha(clamp(P.dark * 3, 0, 1) * (0.85 + 0.15 * Math.sin(t * 11 + f.i * 2))); });
    P.palm.setTint(hue).setAngle(Math.sin(t * 0.8) * 1.1);
    // two hens look for crumbs and step aside for the ball
    P.hens.forEach(h => { for (const p of P.players) if (!p.gone && Math.hypot(p.ball.x - h.x, (p.ball.y - h.y) * 1.4) < 24 && t > (h.till || 0)) { h.till = t + 0.7; h.tx = clamp(h.x + (h.x < p.ball.x ? -44 : 44), 84, 396); h.ty = clamp(h.y + (h.y < p.ball.y ? -20 : 20), 160, 216); } if (t > (h.till || 0) + 5 && Math.sin(t * 0.4 + h.i * 3) > 0.96) { h.tx = h.hx; h.ty = h.hy; } const dx = h.tx - h.x, dy = h.ty - h.y, m = Math.hypot(dx, dy), s = Math.min(m, dt * (t < (h.till || 0) + 0.2 ? 95 : 22)); if (m > 1) { h.x += dx / m * s; h.y += dy / m * s; h.flip = dx < 0; } h.im.setTexture('fb_hen' + (m > 1 ? (Math.floor(t * 9) % 2 ? 2 : 0) : Math.sin(t * 2 + h.i * 2) > 0.5 && Math.sin(t * 9) > 0 ? 1 : 0)).setFlipX(h.flip).setPosition(Math.round(h.x), Math.round(h.y)).setTint(hue); h.im.sy = h.y; });
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
