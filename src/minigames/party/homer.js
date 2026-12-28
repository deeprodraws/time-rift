// Home Run Night (chapter 29). A home run contest in a ballpark between the towers of a harbor city. We look over
// the batter's shoulder at three big stands, one for each land of the Pacific Rim. The top bar tells a story; the
// arrows turn the batter to a stand, SPACE swings, and the stand where the ball comes down is the answer.
//
// A machine throws slow balls to everybody at their own plate, never before there was time to read, and letting one
// go by costs nothing. A ring closes around the ball: a swing just then gives a towering hit, a little early or late a
// low one that bounces, but both reach the stand. Each browser decides only for its own batter.
// Halfway, by the shared clock, the signs fly to another stand. No ball may be in the air then, so the machine waits (clear).
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { propTex, backTex, parkTex, waveTex, haloTex, bandTex, iconTex, pageTex, BINS, SPOTS, SEATS, WAVE, OX, OY, TRACK, SW, SH } from './homer-art.js';

const SWAP = [45], FLIP = 1.9, FIN = 93, TIME = 97.5, NEED = 3;          // when the signs move (once: every move costs a long wait) and for how long; the last ball; the end
const WIND = 0.5, FLY = 1.1, EARLY = 0.3, LATE = 0.26, SHARP = 0.1;      // the lamps count, the ball comes, and how far off a swing may be
const STOP = 0.09, HIGH = 1.3, LOW = 1.05;                                // the tiny pause when bat meets ball, and how long a high and a low ball fly
const HOME = { x: 204, y: 251, s: 2, mx: 240, my: 176, cx: 246, cy: 219 };  // the batter in front of us: feet, size, where the ball comes from and where it is hit
const FAR = [[104, 238], [376, 238], [40, 222]].map(([x, y]) => ({ x: x - 8, y, s: 1, mx: x === 40 ? 64 : x + (240 - x) * 0.3, my: x === 40 ? 190 : 200, cx: x + 9, cy: y - 14 }));
const GOLDEN = 64;
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hex = c => parseInt(c.slice(1), 16), COL = BINS.map(hex), ease = k => k * k * (3 - 2 * k);
const swapAt = t => SWAP.findIndex(s => t >= s && t < s + FLIP);

export const homer = {
  id: 'homer', name: 'Home Run Night', line: 'Hit the ball into the stand that fits the story',
  how: [['Left Up Right', 'Turn to one of the three stands'], ['SPACE', 'Swing when the ring closes on the ball']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Good night!',
  sky(S) {                                                                 // the picture behind the title card: the same park, cut to the screen
    const k = 'hr_title'; if (S.textures.exists(k)) return k; const t = S.textures.createCanvas(k, 480, 270), c = t.getContext();
    for (const n of [backTex(S, 0), parkTex(S, 0)]) c.drawImage(S.textures.get(n).getSourceImage(), -OX, -OY); t.refresh(); return k;
  },
  picture(S, i) { if (i === 0) propTex(S); if (i === 1) backTex(S, 1); if (i === 2) parkTex(S, 1); return pageTex(S, i); },      // the art is painted in small helpings, one with each page

  build(P) {
    const S = P.S, img = (k, x, y, ox = 0.5, oy = 0.5) => S.add.image(x, y, k).setOrigin(ox, oy), F = o => { P.floor.add(o); return o; };
    propTex(S); P.sky.setVisible(false);
    P.back = F(S.add.container(0, 0)); P.city = [0, 1].map(i => { const m = img(backTex(S, i), -OX, -OY, 0, 0).setAlpha(i ? 0 : 1); P.back.add(m); return m; });
    P.train = img('hr_train', -300, TRACK - 1, 0, 1); P.back.add(P.train);
    P.park = [0, 1].map(i => F(img(parkTex(S, i), -OX, -OY, 0, 0).setAlpha(i ? 0 : 1)));
    // each answer has a sign, a cloth on its stand and its own color of lights
    P.stands = SPOTS.map(([x, y], i) => ({ i, x, y, cheer: -9, moan: -9, band: F(img(bandTex(S, i), ...WAVE[i], 0, 0)), halo: F(img(haloTex(S, i), ...WAVE[i], 0, 0).setAlpha(0)), wave: [0, 1].map(f => F(img(waveTex(S, i, f), ...WAVE[i], 0, 0).setVisible(false))) }));
    P.signs3 = P.facts.bins.map((name, b) => {
      const hot = img('hr_hot', 0, 0).setVisible(false), aim = img('hr_aim', 0, 0).setVisible(false), t = P.text(17, 0, name, 14, INK); P.fit(t, 98, 28, b < 2 ? 16 : 14); const box = S.add.container(0, 0, [hot, aim, img('hr_sign' + b, 0, 0), t]); P.signs.add(box); return { b, box, hot, aim };
    });
    P.keycaps = SPOTS.map(([x, y], i) => { const k = img('hr_key' + i, x, y + SH / 2 + 7); P.signs.add(k); return k; });
    P.mark = img('pt_arrow', 0, 0).setScale(1.4).setVisible(false); P.signs.add(P.mark);
    // which answer hangs over which stand, before and after: every sign moves
    const turn = P.rnd() < 0.5 ? [1, 2, 0] : [2, 0, 1]; P.orders = [mix([0, 1, 2], P.rnd)]; SWAP.forEach((_, k) => P.orders.push(turn.map(i => P.orders[k][i]))); P.set = 0; this.hang(P, 0);
    P.dots = Array.from({ length: 9 }, () => { const d = img('hr_dot', 0, 0).setVisible(false); P.signs.add(d); return d; });
    P.ring = img('hr_ring', HOME.cx, HOME.cy).setVisible(false); P.spot = img('hr_spot', HOME.cx, HOME.cy).setAlpha(0.5); P.flash = img('hr_flash', HOME.cx, HOME.cy).setVisible(false); P.swoosh = img('hr_swoosh', HOME.x + 8, HOME.y - 26).setVisible(false);
    P.note = S.add.container(240, 62, [img('hr_note', 0, 0), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    P.card2 = S.add.container(66, 29, [img('hr_card', 0, 0), P.cardIm = img('hr_dot', -0.5, -0.5)]).setVisible(false); P.hud.add(P.card2);
    let far = 0;
    // Six stories an evening, two from each land, dealt alike to everybody
    const by = [0, 1, 2].map(b => mix(P.facts.items.filter(q => q.b === b), P.rnd).slice(0, 2)), six = by.flat(); six.forEach(q => iconTex(S, q.t));
    P.players.forEach((p, i) => {
      const at = p.me ? HOME : FAR[far++];
      Object.assign(p, { at, x: at.x, y: at.y, aim: 1, dir: 6, skill: 0.64, right: 0, wrong: 0, ok: 0, miss: 0, lock: 0.2, swing: -9, sharp: 0, deck: new Deck(six, P.rnd, 6), n: 0 });
      p.mach = img('hr_mach0', at.mx, at.my + (at.s > 1 ? 21 : 13), 0.5, 1).setScale(at.s > 1 ? 1 : 0.6); P.actors.add(p.mach); p.mach.sy = at.my;
      p.bat = img(at.s > 1 ? 'hr_bat' : 'hr_batS', 0, 0, 0.5, 0.84); P.actors.add(p.bat);
      p.ball = { st: 'none', t: 0, x: 0, y: 0 }; p.ghost = [0, 1, 2].map(k => { const g = img('hr_ball2_0', 0, 0).setAlpha(0.42 - k * 0.12).setVisible(false); P.fx.add(g); return g; }); p.im = img('hr_ball2_0', 0, 0).setVisible(false); p.bsh = S.add.image(0, 0, 'pt_shadow').setVisible(false); P.shadows.add(p.bsh); P.fx.add(p.im);
    });
    P.fx.add([P.swoosh, P.spot, P.ring, P.flash]); P.glow = img('hr_glow', 0, 0).setBlendMode('ADD').setVisible(false); P.fx.add(P.glow);
    P.passText.setText(`0/${NEED}`);
  },

  pack: p => [p.ok, p.right, p.wrong, p.aim],
  unpack(P, p, [ok, right, wrong, aim]) { p.ok = ok; p.right = right; p.wrong = wrong; p.aim = aim; p.nx = p.x = p.at.x; p.ny = p.y = p.at.y; },      // on every screen the others stand at the side

  // ---------- the signs ----------
  hang(P, set) { P.set = set; P.order = P.orders[set]; P.order.forEach((b, i) => { P.signs3[b].box.setPosition(...SPOTS[i]).setScale(1); P.stands[i].band.setTint(COL[b]); P.stands[i].halo.setTint(COL[b]); P.stands[i].wave.forEach(w => w.setTint(COL[b])); }); },
  flying(P) {                                                              // the signs on their way, by the shared clock
    const k = swapAt(P.t); if (k < 0) { const set = SWAP.filter(s => P.t >= s + FLIP).length; if (P.set !== set || P.fly) { P.fly = false; this.hang(P, set); if (set) sfx.play('ok'); } return; }
    if (!P.fly) { P.fly = true; sfx.play('find'); }
    if (P.told !== k && P.t >= P.me.lock - 0.4) { P.told = k; this.say(P, 'The signs move to other stands, so read them again! Later one golden ball comes. It gives double points.', '#5a3a7a', 4); }
    const q = ease(clamp((P.t - SWAP[k] - 0.3) / (FLIP - 0.6), 0, 1)), a = P.orders[k], b = P.orders[k + 1];
    for (const s of P.signs3) { const f = SPOTS[a.indexOf(s.b)], to = SPOTS[b.indexOf(s.b)], w = Math.sin(q * Math.PI); s.box.setPosition(f[0] + (to[0] - f[0]) * q, f[1] + (to[1] - f[1]) * q + w * (Math.abs(to[0] - f[0]) > 200 ? 46 : 4)); }
  },

  // ---------- the clock and the words ----------
  // May a ball be thrown now? It must have landed before the signs move and before the end.
  clear(t) { const end = t + WIND + FLY + LATE + STOP + HIGH + 0.1; return end < FIN && !SWAP.some(s => t < s + FLIP && end > s); },
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 418, 28, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  picOf(P, q) { P.card2.setVisible(!!q); if (q) P.cardIm.setTexture(iconTex(P.S, q.t)); },
  step(P) {
    const t = P.t, me = P.me; P.bar.scaleX = clamp((TIME - t) / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e); this.flying(P);
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    if (t >= FIN && !P.closed) { P.closed = true; me.q = null; this.picOf(P, null); sfx.play('win'); this.say(P, 'After World War II baseball became more and more popular in Japan, and its professional teams did very well.', '#5a3a7a', 9); P.stands.forEach((s, i) => { s.cheer = t + i * 0.2; }); }
    if (t >= FIN) P.ask('', 'That was the last ball. Good night!', GOLD);
    else if (P.fly && t >= me.lock) P.ask('The signs move to other stands', me.q ? me.q.t : 'Wait a moment', me.q ? CREAM : GOLD);
    else if (me.q) this.tellStory(P, me);
    else if (t >= me.lock && t > FIN - 9) P.ask('', 'The last balls are in the air', GOLD);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },
  mine(P, p) {
    const t = P.t, b = p.ball;
    if (!p.q && t >= p.lock && t < FIN - 5.6 && swapAt(t) < 0 && !SWAP.some(s => t < s && t > s - 1.2)) {
      this.deal(P, p);
    }
    if (swapAt(t) >= 0) p.from = Math.max(p.from || 0, SWAP[swapAt(t)] + FLIP + 0.6);
    if (p.q && b.st === 'none' && t >= p.from && this.clear(t)) { const gold = t > GOLDEN && !p.goldDone; this.wind(P, p, gold); P.tell(p, 'p', gold ? 1 : 0); }
  },
  deal(P, p) {
    const t = P.t, c = p.deck.next(); p.q = c.item; p.hint = c.hint; p.n++; p.pick = null; p.from = t + 1 + c.item.t.length * 0.024; p.read = t + 1.5 + Math.random() * 1.5; if (p.me) { P.note.setVisible(false); this.picOf(P, p.q); sfx.play('talk'); }      // one thing to read at a time
  },
  tellStory(P, me) { P.ask(me.hint ? 'New story, just for practice: hit the glowing stand' : 'Which stand fits this story?', me.q.t, me.hint ? GOLD : CREAM); },
  wind(P, p, gold) { Object.assign(p.ball, { st: 'wind', t: 0, gold, lamp: 0 }); if (gold && p.me) { sfx.play('find'); P.shout('Golden ball!', GOLD, 78, 12); } },

  // ---------- turning and swinging ----------
  key(P, c) { const i = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowRight: 2, KeyD: 2 }[c]; if (i != null && P.me.aim !== i) { P.me.aim = i; sfx.play('tick'); } return false; },
  move(P, p, dt) { if (p.cool > 0) p.cool -= dt; p.x = p.at.x; p.y = p.at.y; p.mv = false; },
  act(P, p) {
    if (p.cool > 0 || P.t < 0) return; const b = p.ball, d = b.t - FLY; p.cool = 0.34; p.swing = P.t;
    if (b.st !== 'pitch' || d < -EARLY || d > LATE || !p.q) { P.tell(p, 's'); if (p.me) sfx.play('whoosh'); return; }
    const sharp = Math.abs(d) <= SHARP ? 1 : 0, [x, y] = SEATS[p.aim], tx = Math.round(x + (Math.random() - 0.5) * 70), ty = Math.round(y + (Math.random() - 0.5) * 16);
    this.crack(P, p, p.aim, sharp, tx, ty, p.q, d); P.tell(p, 'h', p.aim, sharp, tx, ty);
  },
  crack(P, p, i, sharp, tx, ty, q, d = 0) {
    const b = p.ball, a = p.at; Object.assign(b, { st: 'hit', t: 0, i, sharp, tx, ty, q, hx: a.cx, hy: a.cy, T: sharp ? HIGH : LOW, up: false }); p.aim = i; p.swing = P.t; p.sharp = sharp; if (b.gold && P.owns(p)) p.goldDone = true;
    if (!p.me) return; P.flash.setVisible(true).setScale(sharp ? 1.2 : 0.75).setAlpha(1).setAngle(Math.random() * 90); P.tween({ targets: P.flash, scale: sharp ? 1.7 : 1, alpha: 0, delay: 70, duration: 170, onComplete: () => P.flash.setVisible(false) });
    sfx.play('crack'); sfx.play(sharp ? 'drum' : 'hit'); if (sharp) { P.shake(0.12); P.puff(a.cx, a.cy, 0xffe890, 6, 90, 'pt_star', 0.4, 40); } P.float(a.cx + 44, a.cy - 6, sharp ? 'Perfect!' : d < 0 ? 'A bit early' : 'A bit late', sharp ? GOLD : CREAM, sharp ? 16 : 12);
  },
  // Where a hit ball is at part k of its way: [x, y on the screen, height over the ground]
  path(b, k, sharp = b.sharp) {
    const e = 1 - (1 - k) ** 1.35, x = b.hx + (b.tx - b.hx) * e, y = b.hy + (b.ty - b.hy) * e; if (sharp) return [x, y, Math.sin(k ** 0.82 * Math.PI) * (b.big || 128)];
    return [x, y, k < 0.55 ? Math.sin(k / 0.55 * Math.PI) * 42 : Math.sin((k - 0.55) / 0.45 * Math.PI) * 30];      // a low one bounces once and hops in
  },
  roll(P, p, dt) {
    const b = p.ball, a = p.at, big = a.s > 1; b.t += dt; let r = 0, z = 0;
    if (b.st === 'wind') { const n = Math.min(3, 1 + Math.floor(b.t / WIND * 3)); if (n > b.lamp) { b.lamp = n; if (p.me) sfx.play('tick'); } if (b.t >= WIND) { b.st = 'pitch'; b.t = 0; if (p.me) sfx.play('pulse'); } }
    else if (b.st === 'pitch') {
      const k = b.t / FLY, e = k * (0.6 + 0.4 * k); b.x = a.mx + (a.cx - a.mx) * e; b.y = a.my + (a.cy - a.my) * e - Math.sin(Math.min(1, k) * Math.PI) * (big ? 15 : 7); r = big ? 1.6 + 3.6 * e : 1.4 + 0.8 * e;
      if (b.t > FLY + LATE + 0.05) { b.st = 'none'; if (P.owns(p)) { p.from = P.t + 0.3; p.pick = null; if (p.me && !P.calm) { P.calm = true; P.float(a.cx + 50, a.cy - 4, 'No hurry. Here comes another', CREAM, 12); } } }
    } else if (b.st === 'hit') {
      if (b.t < STOP) { b.x = a.cx; b.y = a.cy; r = big ? 6 : 2.4; }
      else { const k = Math.min(1, (b.t - STOP) / b.T), [x, y, h] = this.path(b, k); b.big = big ? 128 : 92; b.x = x; b.y = y - h; z = y; r = big ? 5.4 - 3 * k ** 0.6 : 2; if (k >= 1) { b.st = 'sit'; b.t = 0; this.arrive(P, p); } }
    } else if (b.st === 'sit') { b.x = b.tx; b.y = b.ty - Math.abs(Math.sin(b.t * 9)) * 7 * Math.exp(-b.t * 4); r = big ? 2.4 : 2; if (b.t > 0.55) b.st = 'none'; }
    const on = r > 0 && !p.gone; b.turn = (b.turn || 0) + dt * 14; p.im.setVisible(on); if (on) p.im.setTexture(`hr_${b.gold ? 'gold' : 'ball'}${clamp(Math.round(r), 1, 6)}_${Math.floor(b.turn) % 4}`).setPosition(Math.round(b.x), Math.round(b.y)).setAlpha(big ? 1 : 0.85);
    p.bsh.setVisible(on && z > 176).setPosition(b.x, z).setScale(big ? 0.55 : 0.35);
    p.ghost.forEach((g, i) => { const k = b.st === 'hit' && b.t > STOP ? (b.t - STOP) / b.T - 0.035 * (i + 1) : -1; g.setVisible(k > 0 && !p.gone); if (k > 0) { const [x, y, h] = this.path(b, k); g.setTexture(`hr_${b.gold ? 'gold' : 'ball'}${clamp(Math.round(r) - 1 - (i >> 1), 1, 6)}_0`).setPosition(Math.round(x), Math.round(y - h)); } });
  },
  arrive(P, p) { const b = p.ball; if (P.owns(p) && b.q && b.q === p.q) this.deliver(P, p, b.i, b.gold); },

  // ---------- one answer ----------
  deliver(P, p, i, gold) {
    const q = p.q, ok = P.order[i] === q.b, hint = p.hint, pts = ((hint ? 5 : 10) + (p.sharp ? 2 : 0)) * (gold ? 2 : 1); p.deck.answer(ok); p.q = null;
    if (ok) { p.score += pts; p.ok++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; if (!hint) { p.wrong++; p.score = Math.max(0, p.score - 5); } }                             // practice costs nothing
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? 2 : Math.min(4.2, 2 + 0.7 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask(q.t, (ok ? 'Yes! ' : 'No. It was ') + (q.place || P.facts.bins[q.b]), ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 9); sfx.play(ok ? 'treasure' : 'gulp'); if (!ok) { P.remember(q.why); P.tip = { b: q.b, till: P.t + 1.8 }; } }
    P.tell(p, 'a', i, ok ? pts : 0); this.show(P, p, i, ok ? pts : 0);
  },
  show(P, p, i, pts) {
    const s = P.stands[i], [x, y] = p.ball.st === 'sit' ? [p.ball.tx, p.ball.ty] : SEATS[i]; if (!pts) { if (p.me) { s.moan = P.t; P.float(clamp(x, 40, 440), y + 14, 'Ohh', CREAM, 13); } return; }
    P.float(clamp(x, 40, 440), y + 14, '+' + pts, p.me ? GOLD : CREAM, p.me ? 18 : 12); if (!p.me) { P.puff(x, y, 0xffffff, 2, 40, 'pt_star', 0.4, 40); return; } s.cheer = P.t; p.cheer = P.t; P.puff(x, y, COL[P.order[i]], 7, 70, 'pt_star', 0.6, 60);
  },
  event(P, p, type, a) { if (type === 'p') this.wind(P, p, !!a[0]); else if (type === 's') p.swing = P.t; else if (type === 'h') this.crack(P, p, a[0], a[1], a[2], a[3], null); else if (type === 'a') this.show(P, p, a[0], a[1]); },

  // ---------- rivals ----------
  bot(P, p) {
    const b = p.ball; if (!p.q || P.fly || b.st !== 'pitch' || P.t < p.read) return;
    if (p.pick == null) { const k = P.order.indexOf(p.q.b); p.pick = Math.random() < (p.hint ? 0.9 : p.skill) ? k : (k + 1 + Math.floor(Math.random() * 2)) % 3; p.off = (Math.random() + Math.random() - 1) * 0.24; p.aim = p.pick; }
    if (b.t >= FLY + p.off) this.act(P, p);
  },

  // ---------- the picture ----------
  draw(P, dt) {
    if (P.t < 0 && P.t > -2.4) { for (const p of P.players) if (P.owns(p) && !p.q) this.deal(P, p); if (P.me.q) this.tellStory(P, P.me); }      // the first story can be read during the countdown
    const t = P.t + 9, me = P.me, b = me.ball, night = clamp((P.t - 24) / 14, 0, 1), pulse = 0.5 + 0.5 * Math.sin(t * 5);
    P.city[1].setAlpha(night).setVisible(night > 0); P.park[1].setAlpha(night).setVisible(night > 0); if (night >= 1) { P.city[0].setVisible(false); P.park[0].setVisible(false); }
    P.train.x = Math.round(((t * 62) % 900) - 200);
    for (const p of P.players) this.roll(P, p, dt);
    // the view goes up after a high ball and leans a little to its side; the city, far away, moves less
    const up = b.st === 'hit' ? clamp((74 - b.y) * 0.75, 0, 50) : 0, side = b.st === 'hit' || (b.st === 'sit' && b.t < 0.4) ? clamp((b.x - 240) * 0.05, -6, 6) : 0, q = 1 - Math.exp(-dt * 7); P.cy = (P.cy || 0) + (up - (P.cy || 0)) * q; P.cx = (P.cx || 0) + (side - (P.cx || 0)) * q; P.camY = -P.cy; P.camX = P.cx; P.back.setPosition(Math.round(P.cx * 0.55), -Math.round(P.cy * 0.45));
    // the signs: gold when the answer is given away, white around the one the batter faces
    const live = P.t < FIN && P.t > -2.4, tip = me.q && me.hint && !P.fly ? P.order.indexOf(me.q.b) : -1, late = P.tip && P.t < P.tip.till && !P.fly ? P.order.indexOf(P.tip.b) : -1, busy = b.st === 'hit' || b.st === 'sit';
    P.signs3.forEach(s => { const i = P.order.indexOf(s.b), h = i === tip || i === late; s.hot.setVisible(h).setAlpha(0.6 + 0.4 * pulse); s.aim.setVisible(live && !h && !P.fly && i === me.aim); });
    P.keycaps.forEach((k, i) => { k.setVisible(!P.fly && live).setY(SPOTS[i][1] + SH / 2 + 7 + (i === me.aim ? 1 : 0)).setAlpha(i === me.aim ? 1 : 0.75); });
    P.mark.setVisible(tip >= 0 && !busy); if (tip >= 0) P.mark.setPosition(SPOTS[tip][0] + SW / 2 - 12, SPOTS[tip][1] - SH / 2 - 8 - pulse * 4);
    P.stands.forEach((s, i) => {
      const c = P.t - s.cheer, on = c > 0 && c < (P.closed ? 9 : 1.9), f = Math.floor(t * 5.5) % 2; s.wave.forEach((w, k) => w.setVisible(on && k === f).setAlpha(clamp((P.closed ? 9 : 1.9) - c, 0, 0.35) / 0.35));
      s.halo.setAlpha(on ? 0.34 : i === tip ? 0.16 + 0.16 * pulse : live && !P.fly && i === me.aim ? 0.13 : 0); s.halo.setVisible(s.halo.alpha > 0);
    });
    // the soft line: where a good hit would go now
    const line = live && !P.fly && !busy && !!me.q, way = { hx: HOME.cx, hy: HOME.cy, tx: SEATS[me.aim][0], ty: SEATS[me.aim][1], big: me.aim === 1 ? 26 : 44 }; P.dots.forEach((d, i) => { d.setVisible(line); if (line) { const [x, y, h] = this.path(way, (i + 1.5) / 10.5, 1); d.setPosition(Math.round(x), Math.round(y - h)).setAlpha(0.75 - i * 0.05); } });
    // the ring closes on the ball; gold: now
    const k = b.t - FLY, near = b.st === 'pitch' && Math.abs(k) <= SHARP; P.ring.setVisible(b.st === 'pitch' && k < SHARP).setScale(clamp(0.5 - k * 0.95, 0.42, 1.6)).setTint(near ? 0xffe860 : 0xffffff).setAlpha(near ? 1 : clamp(1.15 + k, 0.25, 0.9)); P.spot.setVisible(live && (b.st === 'wind' || b.st === 'pitch')).setTint(near ? 0xffe860 : 0xffffff);
    P.glow.setVisible(!!b.gold && b.st !== 'none').setPosition(b.st === 'wind' ? HOME.mx : b.x, b.st === 'wind' ? HOME.my : b.y).setTint(0xffc040).setScale(0.6 + 0.1 * pulse).setAlpha(0.6);
    for (const p of P.players) this.batter(P, p, t);
  },
  // The batter from behind. The bat waits over the shoulder, sweeps through the plate and ends over the other shoulder.
  batter(P, p, t) {
    const a = p.at, s = a.s, w = P.t - p.swing, held = p.ball.st === 'hit' && p.ball.t < STOP, on = w < 0.62, c = P.t - (p.cheer == null ? -9 : p.cheer), ready = p.ball.st === 'wind' || p.ball.st === 'pitch'; let ang = 24 + Math.sin(t * (ready ? 6 : 2.4) + p.i) * (ready ? 5 : 3), hx = 9, hy = -13, front = true, step = 0, dir = [5, 6, 7][p.aim], len = 1;
    if (on) { const k = w / 0.62; if (held || w < 0.05) { ang = 84; hx = 11; hy = -12; step = 1; } else if (k < 0.32) { ang = 112 - (k - 0.08) * 900; hx = 8 - k * 26; hy = -13; front = false; len = 0.72; step = 1; dir = Math.max(4, dir - 1); } else { ang = -62 + (k - 0.32) * 24; hx = -8; hy = -17; front = false; step = 3; dir = Math.max(4, dir - 1); } }
    const hop = c < 0.8 ? Math.round(Math.abs(Math.sin(c / 0.8 * 6.28)) * 5 * s) : 0, x = a.x, y = a.y - hop + (ready && !on ? Math.round(Math.sin(t * 6 + p.i) * 0.6) : 0);
    if (p.sheet) p.img.setFrame(dir * 5 + step); p.img.setPosition(x, y).setScale(s).setVisible(!p.gone); p.img.sy = a.y; p.sh.setPosition(x, a.y - 1).setScale(s * 1.05);
    p.bat.setPosition(Math.round(x + hx * s), Math.round(y + hy * s)).setAngle(ang).setScale(1, len).setVisible(!p.gone); p.bat.sy = a.y + (front ? 0.2 : -0.2); p.mach.setVisible(!p.gone).setTexture('hr_mach' + (p.ball.st === 'wind' ? p.ball.lamp : p.ball.st === 'pitch' ? 3 : p.me && p.q && (P.fly || P.t >= p.from) ? 4 : 0));
    p.tag.setPosition(x, y - 32 * s - 5); if (p.mark) p.mark.setVisible(false); if (p.me) { P.swoosh.setVisible(w < 0.26).setAlpha(held ? 0.85 : clamp(1 - w / 0.26, 0, 1)); }
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
