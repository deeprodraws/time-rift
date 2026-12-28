// Paris Paperboy (chapter 22). Paris, spring 1919: the whole world has come to make peace after the First
// World War. Everybody is a newspaper kid on a bicycle in a square with four doors. The top bar shows a
// name; each door has a picture and an answer. Ride, and throw the paper at the door that fits.
//
// Three editions (morning, noon, evening), each with four new answers by the shared clock. Where a paper
// will land is worked out at the moment it is thrown (land), so the dots that show the aim never lie, and
// each browser decides only for its own papers. A wrong paper drops on the stones and the dog fetches it.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { CLASS_ORDER } from '../../config.js';
import { propTex, sceneTex, iconTex, pageTex, bikeTex, wallAt, DOORS, DOOR, FOUNT, FRONT, SW, SH, BW, BH, BX, BY } from './paper-art.js';

const START = [0, 31, 61], STOP = [28.6, 58.6, 90], FIN = 90, TIME = 95, NEED = 3;
const RAIN = [38, 51];                                                   // the spring shower
const RIDE = 122, FLAT = 0.8, RANGE = 112;                               // speed, how much shorter a step up or down looks, how far a paper flies
const TAU = Math.PI * 2, FOLK = [[123, 141, 3], [185, 140, 1], [17, 174, 5], [289, 140, 6], [357, 140, 2], [464, 175, 7]];
const DOVES = [[176, 176], [188, 182], [168, 184], [318, 178], [330, 172]], PUDDLES = [[118, 196], [196, 160], [306, 212], [372, 178]];
// These three all mean "nobody would listen". Two of them never hang in the square together, or a name would have two right doors.
const ALIKE = ['German delegates', 'Ho Chi Minh', 'Russian Bolsheviks'];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const editionAt = t => (t < STOP[0] ? 0 : t < START[1] ? -1 : t < STOP[1] ? 1 : t < START[2] ? -1 : t < STOP[2] ? 2 : -2);      // -1 between two editions, -2 the finish

export const paper = {
  id: 'paper', name: 'Paris Paperboy', line: 'Throw the paper to the door that fits the name',
  how: [['Arrows', 'Ride your bicycle'], ['SPACE', 'Throw a paper the way you ride. The dots show where']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'All sold!',
  sky: S => sceneTex(S, 0),
  picture(S, i) { if (i === 0) propTex(S); if (i === 1) sceneTex(S, 1); if (i === 2) sceneTex(S, 2); return pageTex(S, i); },      // the art is painted in small helpings, one with each page

  build(P) {
    const S = P.S, F = o => { P.floor.add(o); return o; }, A = (o, y) => { P.actors.add(o); o.sy = y; return o; }, img = (k, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, k).setOrigin(ox, oy);
    propTex(S);
    P.scenes = [0, 1, 2].map(i => F(img(sceneTex(S, i), 0, 0, 0, 0).setAlpha(i ? 0 : 1))); P.sky.setTexture(sceneTex(S, 2)).setVisible(false);
    P.tram = F(img('pp_tram', -200, 133, 0, 1));
    P.lamps = [206, 274].map(x => [0, 1].map(k => F(img('pp_lamp' + k, x, 138).setAlpha(k ? 0 : 1))));
    P.puddles = PUDDLES.map(([x, y]) => { const im = F(img('pp_puddle', x, y, 0.5, 0.5).setAlpha(0)); im.at = {}; return im; });
    // the doors, the light that falls out of them, and the signs
    P.doors = DOORS.map((d, i) => {
      const o = { i, ...d, open: -9, shake: 0 }, D = DOOR[i]; o.beam = F(img('pp_beam', d.x, d.y - 1, 0.5, 0).setBlendMode('ADD').setVisible(false)); o.im = F(img(D.k + 0, D.ox, D.oy, 0, 0));
      o.gleam = F(img('pp_gleam', d.x, d.y - (d.side ? 22 : 16), 0.5, 0.5).setBlendMode('ADD').setVisible(false));
      o.guest = F(img('pp_man0_0', d.x, d.y + 1).setVisible(false));
      o.hot = img('pp_hot', 0, 0, 0.5, 0.5).setVisible(false); o.aim = img('pp_aim', 0, 0, 0.5, 0.5).setVisible(false); o.pic = img(iconTex(S, 'Japan'), -SW / 2 + 18, 0, 0.5, 0.5); o.t = P.text(16, 0, '', 14, '#fff8e8');
      o.box = F(S.add.container(d.x, d.sy, [img('pp_chain', 0, -SH / 2 - 10, 0.5, 0), o.hot, o.aim, img('pp_sign', 1, 1, 0.5, 0.5), o.pic, o.t])); o.mark = img('pt_arrow', d.x, 0).setScale(1.4).setVisible(false); P.signs.add(o.mark); return o;
    });
    P.folk = FOLK.map(([x, y, k], i) => ({ im: A(img(`pp_man${k}_0`, x, y).setFlipX(x > 240), y - 9), umb: A(img('pp_umb' + i % 3, x + (x > 240 ? -5 : 5), y - 25, 0.5, 1).setVisible(false), y - 8.9), k, i, y, wave: 0 }));
    P.fount = A(img('pp_fount0', FOUNT.x, FOUNT.y + 17), FOUNT.y);
    P.trees = [[18, 0], [462, 1]].map(([x, i]) => A(img('pp_tree' + i, x, 236), 232));
    P.doves = DOVES.map(([x, y], i) => ({ x, y, i, up: -99, im: A(img('pp_dove0', x, y), y) }));
    P.dog = { x: 296, y: 214, hx: 296, hy: 214, st: 'sit', im: A(img('pp_dog0', 296, 214), 214), roll: A(img('pp_roll0', 0, 0, 0.5, 0.5).setScale(0.7).setVisible(false), 0) };
    P.dusk = S.add.rectangle(0, 0, 480, 270, 0xff9050, 0).setOrigin(0); P.fx.add(P.dusk);
    P.drops = Array.from({ length: 30 }, () => { const d = S.add.rectangle(0, 0, 1, 8, 0xe0f0ff, 0.55).setVisible(false); P.fx.add(d); return d; });
    P.sheets = Array.from({ length: 12 }, (_, i) => { const d = img('pp_flat', 0, 0, 0.5, 0.5).setVisible(false); d.i = i; P.fx.add(d); return d; });
    P.papers = []; P.rolls = [];
    P.dots = Array.from({ length: 4 }, () => { const d = img('pp_dot', 0, 0, 0.5, 0.5).setAlpha(0.75).setVisible(false); P.signs.add(d); return d; }); P.spot = img('pp_spot', 0, 0, 0.5, 0.5).setVisible(false); P.shadows.add(P.spot);
    // small things to pick up on the way
    P.things = []; for (let n = 0; n < 200 && P.things.length < 8; n++) { const x = Math.round(40 + P.rnd() * 400), y = Math.round(172 + P.rnd() * 46), a = (x - FOUNT.x) / 66, b = (y - FOUNT.y) / 28; if (a * a + b * b > 1 && !P.things.some(q => Math.hypot(q.x - x, q.y - y) < 52)) { const k = P.things.length % 5; P.things.push({ x, y, k, id: P.things.length, im: A(img('pp_t' + k, x, y), y) }); } }
    // Six names a round; each edition brings some of them back. The fourth door is nobody's question.
    let a, sets; for (let n = 0; n < 300; n++) { a = mix(P.facts.pairs, P.rnd); P.asked = [[a[0], a[1], a[2]], [a[0], a[3], a[4]], [a[3], a[1], a[5]]]; sets = [[...P.asked[0], a[6]], [...P.asked[1], a[7]], [...P.asked[2], a[2]]]; if (sets.every(s => s.filter(q => ALIKE.includes(q.a)).length < 2)) break; }
    P.sets = sets.map(s => mix(s, P.rnd)); a.slice(0, 8).forEach(q => iconTex(S, q.a)); P.set = -1; this.place(P, 0);
    P.note = S.add.container(240, 234, [img('pp_note', 0, 0, 0.5, 0.5), P.text(0, -1, '', 14, '#2a1828')]).setVisible(false); P.hud.addAt(P.note, 0);
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [150, 330, 110, 370][i], y: [206, 206, 176, 176][i], h: i % 2 ? Math.PI : 0, dir: i % 2 ? 4 : 0, pace: 0.84 + P.rnd() * 0.04, skill: 0.76, right: 0, wrong: 0, ok: 0, miss: 0, lock: 0, steps: 0, read: 0 });
      p.decks = P.asked.map(s => new Deck(s, P.rnd, 3)); const key = bikeTex(S, used[i], p.cls);
      p.ref = S.add.image(0, 0, key, 0).setOrigin(BX / BW, (BH - BY) / BH).setFlipY(true).setAlpha(0.2); P.shadows.add(p.ref);
      p.bk = A(S.add.image(0, 0, key, 0).setOrigin(BX / BW, BY / BH), 0); p.fr = A(S.add.image(0, 0, key, 4).setOrigin(BX / BW, BY / BH), 0);
    });
    P.passText.setText(`0/${NEED}`);
  },

  pack: p => [p.ok, p.right, p.wrong, Math.round(p.h * 100)],
  unpack(P, p, [ok, right, wrong, h]) { p.ok = ok; p.right = right; p.wrong = wrong; p.h = h / 100; },

  // ---------- the signs ----------
  place(P, set) {
    P.set = set; P.doors.forEach((d, i) => { d.item = P.sets[set][i]; d.pic.setTexture(iconTex(P.S, d.item.a)); d.t.setText(d.item.b.replace(/-(?=\S{9})/, '-\n')).setScale(1); P.fit(d.t, 60, 28, 14); d.box.setScale(1).setAlpha(1).setVisible(true); });
  },
  step(P, dt) {
    const t = P.t, left = TIME - t, me = P.me; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e);
    for (const k of [0, 1, 2]) if (P.set === k && t >= STOP[k] + 0.3) { P.set = -1; P.players.forEach(p => { p.q = null; }); P.doors.forEach((d, i) => P.tween({ targets: d.box, scaleY: 0.05, alpha: 0, delay: i * 60, duration: 220, onComplete: () => d.box.setVisible(false) })); }
    for (const k of [1, 2]) if (P.set === -1 && P.had !== k && t >= START[k] - 0.8 && t < STOP[k]) { P.had = k; P.doors.forEach(d => P.S.tweens.killTweensOf(d.box)); this.place(P, k); P.doors.forEach((d, i) => { d.box.setScale(1, 0.05); P.tween({ targets: d.box, scaleY: 1, delay: i * 110, duration: 300, ease: 'Back.easeOut' }); }); sfx.play('find'); }
    this.words(P);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 414, 28, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  words(P) {
    const me = P.me, ed = editionAt(P.t), t = P.t, once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    once('noon', STOP[0] + 0.3, () => { sfx.play('drum'); this.say(P, 'Four new signs go up. And look, gray clouds: a spring shower is coming!', '#5a3a7a', 2.8); });
    once('eve', STOP[1] + 0.3, () => { sfx.play('drum'); this.say(P, 'Four new signs go up for the evening paper.', '#5a3a7a', 2.8); });
    once('fin', FIN + 0.4, () => { sfx.play('win'); this.say(P, 'In 1919 the peace is signed. But many people go home angry, and new trouble will grow from that.', '#5a3a7a', 9); P.folk.forEach(f => { f.wave = t + 3; }); });
    if (ed === -2) P.ask('', 'Extra! Extra! The peace is signed', GOLD);
    else if (ed < 0) P.ask(t < 40 ? 'The noon paper' : 'The evening paper', 'New signs on every door', GOLD);
    else if (me.q) P.ask(me.hint ? 'New name, just for practice: throw to the glowing door' : 'Which door fits this name?', me.q.a, me.hint ? GOLD : CREAM);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5), aim = me.q && t >= me.lock ? this.land(me.x, me.y, me.h) : null;
    for (const d of P.doors) {
      const tip = !!(me.q && me.hint && d.item === me.q && P.set >= 0); d.hot.setVisible(tip).setAlpha(0.55 + 0.45 * pulse); d.mark.setVisible(tip).setY(d.y - (d.side ? 32 : 22) - pulse * 5); d.gleam.setVisible(tip).setAlpha(0.6 + 0.4 * pulse);
      d.aim.setVisible(!tip && !!aim && aim.door === d.i && P.set >= 0); d.box.x = d.x + (d.shake > t ? Math.round(Math.sin(t * 60) * 1.4) : 0);
    }
    // the dots: where a paper would go right now
    const on = !!aim && P.set >= 0; P.dots.forEach((o, i) => { o.setVisible(on); if (on) { const [x, y] = this.arc(me.x, me.y, aim, (i + 1.4) / 5.4); o.setPosition(Math.round(x), Math.round(y)); } }); P.spot.setVisible(on && aim.door < 0); if (on) P.spot.setPosition(aim.x, aim.y);
  },

  // ---------- riding ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    if (m > 0.1) { const to = Math.atan2(iy, ix); let d = (to - p.h) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const s = 17 * dt; p.h = Math.abs(d) <= s ? to : p.h + Math.sign(d) * s; }
    p.dir = ((Math.round(p.h / (Math.PI / 4)) % 8) + 8) % 8;
    // it picks up speed fast, turns at once, and rolls on a little when nobody pedals
    const sp = RIDE * (p.bot ? p.pace : 1), k = 1 - Math.exp(-(m > 0.1 ? 7.5 : 3.8) * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp * FLAT - p.vy) * k;
    p.x += p.vx * dt; p.y += p.vy * dt; p.pedal = m > 0.1; p.mv = Math.hypot(p.vx, p.vy) > 9;
    p.x = clamp(p.x, 14, 466);
    // around the fountain; riding straight at it slides to the nearer side
    const rx = FOUNT.rx + 13, ry = FOUNT.ry + 7, a = (p.x - FOUNT.x) / rx, b = (p.y - FOUNT.y) / ry, d = Math.hypot(a, b);
    if (d < 1) { const q = d || 1, side = a < 0 ? -1 : 1; p.x = FOUNT.x + (d ? a / q : side) * rx + (Math.abs(a) < 0.7 && Math.abs(iy) > 0.1 ? side * 90 * dt : 0); p.y = FOUNT.y + (d ? b / q : 0) * ry + (Math.abs(a) >= 0.7 && Math.abs(ix) > 0.1 ? (b < 0 ? -1 : 1) * 60 * dt : 0); }
    const top = wallAt(p.x) + 13; if (p.y < top) { p.y = top; if (p.vy < 0) p.vy = 0; } if (p.y > FRONT) { p.y = FRONT; if (p.vy > 0) p.vy = 0; }
  },
  // Where a paper thrown from here goes: { x, y, door (or -1), s: how much of the whole flight }.
  land(x, y, h) {
    const dx = Math.cos(h) * RANGE, dy = Math.sin(h) * RANGE * FLAT;
    for (let s = 0.05; s <= 1; s += 0.025) {
      const X = x + dx * s, Y = y + dy * s;
      for (let i = 0; i < 4; i++) { const d = DOORS[i], w = Math.abs(X - d.x); if ((Y <= wallAt(X) + 5 && w < 29) || (w < 20 && Y < d.y + 15)) return { x: d.x, y: d.y - (d.side ? 22 : 16), door: i, s }; }
      if (Y <= wallAt(X) + 5) return { x: X, y: Y + 5, door: -1, s, wall: true }; if (X < 8 || X > 472 || Y > FRONT + 2) return { x: X, y: Y, door: -1, s };
    }
    return { x: x + dx, y: y + dy, door: -1, s: 1 };
  },
  arc(x, y, to, k) { return [x + (to.x - x) * k, y - 24 + (to.y - (y - 24)) * k - Math.sin(k * Math.PI) * (7 + 15 * to.s)]; },
  // SPACE: throw.
  act(P, p) { if (p.cool > 0 || P.t >= FIN || P.set < 0) return; p.cool = 0.5; this.toss(P, p, p.x, p.y, p.h, p.q); P.tell(p, 't', Math.round(p.x), Math.round(p.y), Math.round(p.h * 100)); },
  toss(P, p, x, y, h, q) {
    const to = this.land(x, y, h), T = 0.2 + 0.34 * to.s, im = P.S.add.image(x, y - 24, 'pp_roll0'); P.fx.add(im); p.threw = P.t;
    P.papers.push({ p, x, y, to, T, t: 0, im, set: P.set, q: P.owns(p) ? q : null }); if (p.me) sfx.play('whoosh');
  },
  flights(P, dt) {
    for (let i = P.papers.length - 1; i >= 0; i--) {
      const f = P.papers[i], k = Math.min(1, (f.t += dt) / f.T), [x, y] = this.arc(f.x, f.y, f.to, k); f.im.setPosition(Math.round(x), Math.round(y)).setTexture('pp_roll' + Math.floor(f.t * 22) % 4);
      if (k < 1) continue; f.im.destroy(); P.papers.splice(i, 1);
      const { to, p } = f; if (to.door >= 0) { if (f.q && f.q === p.q && P.set === f.set && P.set >= 0) this.deliver(P, p, to.door); else if (P.owns(p)) this.drop(P, to.x, DOORS[to.door].y + 12); continue; }
      const a = (to.x - FOUNT.x) / FOUNT.rx, b = (to.y - FOUNT.y) / FOUNT.ry;
      if (a * a + b * b < 1) { P.puff(to.x, to.y - 6, 0xd8f6ff, 7, 60, 'pt_px', 0.5, 140); if (p.me) P.float(to.x, to.y - 14, 'Splash!', CREAM, 12); } else { this.drop(P, to.x, to.y); if (p.me) sfx.play('tick'); }
    }
    for (let i = P.rolls.length - 1; i >= 0; i--) { const r = P.rolls[i]; r.t -= dt; if (r.t < 0.4) r.im.setAlpha(Math.max(0, r.t / 0.4)); if (r.t <= 0) { r.im.destroy(); P.rolls.splice(i, 1); } }
  },
  // A paper lies on the stones for a moment.
  drop(P, x, y) { const im = P.S.add.image(Math.round(x), Math.round(y), 'pp_flat').setOrigin(0.5, 0.7); P.floor.add(im); P.puff(x, y, 0xe8e4f8, 3, 26, 'pt_puff', 0.3, 0); const r = { im, x, y, t: 1.6 }; P.rolls.push(r); return r; },

  // ---------- one door ----------
  deliver(P, p, i) {
    const d = P.doors[i], q = p.q, ok = d.item === q, hint = p.hint; p.decks[P.set].answer(ok); p.q = null;
    if (ok) { p.score += hint ? 5 : 10; p.ok++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? 1.9 : Math.min(4.4, 1.6 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask(q.a, (ok ? 'Yes! ' : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 7); sfx.play(ok ? 'treasure' : 'bad'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', P.set, i, ok ? 1 : 0, hint ? 1 : 0); this.show(P, p, P.set, i, ok, hint);
  },
  show(P, p, set, i, ok, hint) {
    if (set !== P.set) return; const d = P.doors[i];
    if (!ok) { d.shake = P.t + 0.3; const side = d.x < 240 ? 1 : -1, r = this.drop(P, d.x + side * 16, d.y + 17); if (P.dog.st === 'sit') { P.dog.st = 'go'; P.dog.to = r; r.t = 6; } return; }
    d.open = P.t; d.guest.setTexture(`pp_man${(i * 3 + set * 2 + 1) % 8}_0`).setFlipX(d.x > 240);
    P.float(d.x, d.y - (d.side ? 14 : 4), hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); P.puff(d.x, d.y - 20, 0xffffff, p.me ? 6 : 3, 70, 'pp_coin', 0.8, 170);
    if (p.me) for (const f of P.folk) if (Math.abs(f.im.x - d.x) < 70) f.wave = P.t + 1.4;
  },
  event(P, p, type, a) { if (type === 'a') this.show(P, p, a[0], a[1], !!a[2], !!a[3]); else if (type === 't') this.toss(P, p, a[0], a[1], a[2] / 100, null); else if (type === 'f') this.found(P, p, P.things[a[0]]); },
  found(P, p, q) { if (!q || q.gone) return; q.gone = true; P.tween({ targets: q.im, y: q.y - 22, alpha: 0, duration: 700, ease: 'Quad.easeOut' }); if (p.me) { P.float(q.x, q.y - 16, '+1', '#fff6c0', 13); sfx.play('pickup'); } },

  mine(P, p) {
    for (const q of P.things) if (!q.gone && Math.hypot(q.x - p.x, (q.y - p.y) * 1.3) < 16) { p.score += 1; P.tell(p, 'f', q.id); this.found(P, p, q); }
    const ed = editionAt(P.t); if (ed < 0 || P.set !== ed || p.q || P.t < p.lock) return;
    const dk = p.decks[ed];
    if (p.shift !== ed) {                                                // a name learned in an earlier edition comes back without the glow
      p.shift = ed; p.known = p.known || new Set(); for (const o of p.decks) for (const c of o.cards) if (o !== dk && c.met && !c.hint) p.known.add(c.item); for (const c of dk.cards) if (p.known.has(c.item)) { c.hint = false; c.met = 1; c.due = 0; }
    }
    const c = dk.next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.5 + Math.random() * 1.5; p.goalAt = null;
    if (p.me) P.note.setVisible(false);                                  // one thing to read at a time
  },

  // ---------- rivals ----------
  // Rides p toward door i, in the eight directions of the arrow keys. True when a throw would get there. Also used by the test robots.
  steer(p, i) {
    const d = DOORS[i], tx = d.x + (d.side ? -d.side * 22 : 0), ty = d.y + 34, side = p.x < FOUNT.x ? -1 : 1, block = Math.abs(p.x - FOUNT.x) < 58 && Math.abs(p.y - FOUNT.y) < 24;
    let dx = tx - p.x, dy = ty - p.y; const l = this.land(p.x, p.y, p.h); if (l.door === i) { p.ix = Math.cos(p.h); p.iy = Math.sin(p.h); return true; }
    if (Math.abs(dx) < 10 && dy > -40) { p.ix = 0; p.iy = -1; return false; }           // under the door: turn to it
    if (block && Math.sign(dx) !== side) { p.ix = 0; p.iy = p.y < FOUNT.y ? -1 : 1; if (Math.abs(p.y - FOUNT.y) > 19) p.ix = Math.sign(dx); return false; }
    p.ix = Math.abs(dx) > 7 ? Math.sign(dx) : 0; p.iy = Math.abs(dy) > 7 ? Math.sign(dy) : 0; return false;
  },
  bot(P, p) {
    if (P.set < 0 || !p.q || P.t < p.read) return;
    if (p.goalAt == null) { const k = P.doors.findIndex(d => d.item === p.q); p.goalAt = Math.random() < (p.hint ? 0.9 : p.skill) ? k : (k + 1 + Math.floor(Math.random() * 3)) % 4; }
    if (this.steer(p, p.goalAt) && p.cool <= 0) { this.act(P, p); p.cool = 0.9; }
  },

  // ---------- the picture ----------
  draw(P, dt) {
    const t = P.t + 9; this.flights(P, dt);
    for (const p of P.players) {
      if (p.gone) { [p.bk, p.fr, p.ref].forEach(o => o.setVisible(false)); continue; }
      if (!P.owns(p)) p.dir = ((Math.round(p.h / (Math.PI / 4)) % 8) + 8) % 8;
      const d = p.dir, flip = d > 2 && d < 6, pose = [2, 3, 4, 3, 2, 1, 0, 1][d], v = P.owns(p) ? (p.pedal ? 1 : 0) : p.mv ? 1 : 0; p.steps += v * dt * 9; const f = Math.floor(p.steps) % 4, x = Math.round(p.x), y = Math.round(p.y), up = v && f % 2 ? 1 : 0, thr = P.t - (p.threw == null ? -9 : p.threw) < 0.16 ? 2 : 0;
      p.bk.setFrame(pose * 8 + f).setPosition(x, y).setFlipX(flip); p.fr.setFrame(pose * 8 + 4 + f).setPosition(x, y).setFlipX(flip); p.ref.setFrame(pose * 8 + f).setPosition(x, y + 1).setFlipX(flip);
      for (const o of [p.bk, p.fr, p.ref]) o.setOrigin(flip ? 1 - BX / BW : BX / BW, o.originY);
      if (!p.cut) { p.cut = true; p.img.setCrop(0, 0, p.img.width, p.img.height - 7); }      // the rider sits: legs belong to the bicycle picture
      if (p.sheet) p.img.setFrame(d * 5); p.img.setPosition(x + (pose === 2 ? (flip ? 2 : -2) : 0), y - 7 - up - thr).setAlpha(1).setVisible(true);
      p.bk.sy = p.y; p.img.sy = p.y + 0.1; p.fr.sy = p.y + 0.2; p.sh.setScale(1.5, 1.1); p.tag.setY(y - 47); if (p.mark) p.mark.setY(y - 49 + Math.sin(P.t * 6) * 1.5);
      // through a puddle: a small splash
      P.puddles.forEach(q => { if (q.alpha > 0.3 && p.mv && Math.abs(q.x - p.x) < 26 && Math.abs(q.y - p.y) < 8 && t > (q.at[p.id] || 0)) { q.at[p.id] = t + 0.22; P.puff(p.x, p.y - 2, 0xe0f4ff, p.me ? 3 : 1, 55, 'pt_px', 0.4, 170); } });
    }
    // morning, noon, evening
    const noon = clamp((P.t - 25) / 8, 0, 1), eve = clamp((P.t - 54) / 14, 0, 1); P.scenes[1].setAlpha(noon).setVisible(noon > 0 && eve < 1); P.scenes[2].setAlpha(eve).setVisible(eve > 0); P.scenes[0].setVisible(noon < 1); P.lamps.forEach(l => l[1].setAlpha(eve));
    const wet = P.t > RAIN[0] && P.t < RAIN[1], cloud = P.t > RAIN[0] - 5 && P.t < RAIN[1]; P.gloom = (P.gloom || 0) + ((cloud ? 0.2 : 0) - (P.gloom || 0)) * Math.min(1, dt * 1.2); P.dusk.setFillStyle(P.gloom > 0.02 ? 0x34407a : 0xff9050, P.gloom > 0.02 ? P.gloom : eve * 0.09).setVisible(P.gloom > 0.02 || eve > 0);
    P.drops.forEach((d, i) => { d.setVisible(wet); if (wet) { const k = (t * (1.3 + i % 5 * 0.11) + i * 0.37) % 1; d.setPosition((i * 67 + k * -26 + 500) % 480, 100 + k * (50 + (i * 41) % 90)); } });
    P.puddles.forEach(q => q.setAlpha(clamp(q.alpha + dt * (wet ? 0.3 : -0.05), 0, 0.85)));
    // doors: open for a moment after a right paper, with somebody in the light
    for (const d of P.doors) { const s = P.t - d.open, on = s < 1.7; if (d.was !== on) { d.was = on; d.im.setTexture(DOOR[d.i].k + (on ? 1 : 0)); d.beam.setVisible(on); d.guest.setVisible(on); } if (on) { d.beam.setAlpha(clamp(s * 6, 0, 1) * clamp((1.7 - s) * 3, 0, 1)); d.guest.setTexture(d.guest.texture.key.replace(/_\d$/, '_' + (Math.floor(s * 5) % 2))); } }
    P.fount.setTexture('pp_fount' + Math.floor(t * 7) % 3);
    P.folk.forEach(f => { const w = f.wave > P.t; f.im.setTexture(`pp_man${f.k}_${w && Math.floor(t * 5 + f.i) % 2 ? 1 : 0}`); f.umb.setVisible(cloud && P.t > RAIN[0] - 1 + f.i * 0.15); });
    // the trees move aside, almost, for somebody behind them
    P.trees.forEach(q => { const hid = P.me && Math.abs(P.me.x - q.x) < 48 && P.me.y < 228; q.setAlpha(q.alpha + ((hid ? 0.4 : 1) - q.alpha) * Math.min(1, dt * 6)).setAngle(Math.sin(t * 0.9 + q.x) * 0.8); });
    // the tram crosses at the end of the square: only the part between the two houses is seen
    const run = (t % 15) / 6, tx = Math.round(200 - 96 + run * 176), a = Math.max(0, 200 - tx), b = Math.min(96, 280 - tx); P.tram.setVisible(run < 1 && b > a); if (b > a) P.tram.setX(tx).setCrop(a, 0, b - a, 34);
    P.doves.forEach(q => {
      const s = t - q.up; if (s > 7) { if (P.players.some(p => !p.gone && p.mv && Math.hypot(p.x - q.x, (p.y - q.y) * 1.4) < 24)) { q.up = t + q.i % 3 * 0.05; q.way = q.x < 240 ? -1 : 1; } q.im.setTexture('pp_dove0').setPosition(q.x, q.y - ((t * 0.8 + q.i * 0.7) % 2 < 0.12 ? 1 : 0)).setVisible(true).setFlipX(q.i % 2 > 0); q.im.sy = q.y; return; }
      const k = s < 1.6 ? clamp(s / 1.6, 0, 1) : clamp((7 - s) / 1.6, 0, 1); q.im.setVisible(k < 1).setTexture('pp_dove' + (1 + Math.floor(t * 9 + q.i) % 2)).setFlipX((s < 1.6 ? q.way : -q.way) < 0).setPosition(Math.round(q.x + q.way * k * 70), Math.round(q.y - k * 130)); q.im.sy = 400;
    });
    this.fetch(P, dt, t); P.sky.setVisible(P.phase !== 'play');
    const fin = P.t - FIN; if (fin > 0) P.sheets.forEach(o => { const k = (fin * 0.16 + o.i / 12) % 1; o.setVisible(fin * 0.16 > o.i / 24).setPosition((o.i * 97) % 460 + 10 + Math.sin(t * 2 + o.i) * 14, 30 + k * 190).setAngle(Math.sin(t * 2.4 + o.i * 2) * 30); });
  },
  // The dog brings home what nobody wanted.
  fetch(P, dt, t) {
    const g = P.dog; if (g.st === 'sit') { g.im.setTexture('pp_dog0').setFlipX(true); if (t > (g.keep || 0)) g.roll.setVisible(false); return; }
    const [tx, ty] = g.st === 'go' ? [g.to.x, g.to.y + 1] : [g.hx, g.hy], dx = tx - g.x, dy = ty - g.y, m = Math.hypot(dx, dy), s = 165 * dt;
    if (m <= s + 1) { g.x = tx; g.y = ty; if (g.st === 'go') { g.st = 'home'; g.to.t = 0; g.roll.setVisible(true); } else { g.st = 'sit'; g.keep = t + 1.5; } } else { g.x += dx / m * s; g.y += dy / m * s; }
    const a = (g.x - FOUNT.x) / (FOUNT.rx + 6), b = (g.y - FOUNT.y) / (FOUNT.ry + 4), d = Math.hypot(a, b); if (d < 1 && d > 0) { g.x = FOUNT.x + a / d * (FOUNT.rx + 6); g.y = FOUNT.y + b / d * (FOUNT.ry + 4) + (dy > 0 ? 1 : -1) * s * 0.6; }
    const f = g.st === 'sit' ? true : dx < 0; g.im.setTexture(g.st === 'sit' ? 'pp_dog0' : 'pp_dog' + (1 + Math.floor(t * 10) % 2)).setFlipX(f).setPosition(Math.round(g.x), Math.round(g.y)); g.im.sy = g.y; g.roll.setPosition(Math.round(g.x + (f ? -11 : 11)), Math.round(g.y - 10)); g.roll.sy = g.y + 0.1;
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
