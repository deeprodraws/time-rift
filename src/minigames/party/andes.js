// Over the Andes (chapter 19), for one player. 1817: you walk in front of San Martin's army, over the mountains from Argentina to Chile.
// Two kinds of trouble. The mountain: hold on in a gust, and never leave anybody on a red mark. The people: strangers on the path want to
// come along, and only what they say shows whether they are for a free Chile or for the king. History is the game: whoever takes
// everybody, or nobody, does not bring enough people to Chile. (Textbook PDF pages 560 to 562.)
import { GOLD, GOOD, BAD, INK } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { plate } from './art.js';
import { loadSprites, titleTex, pageTex, AT } from './andes-art.js';

const WALK = 62, PATH = 176, NEED = 7, TIME = 104, SPOT = 1.75, WARN = 1.15, BLOW = 1, FRONT = 43;
const lerp = (a, b, k) => a + (b - a) * k;
// free: is he for independence? why: the reason, shown after you choose
export const PEOPLE = [
  { free: 1, first: 1, t: 'I was born in Chile. Why should Spain rule me?', why: 'Creoles, people of Spanish descent born in America, had begun to doubt Spain' },
  { free: 1, t: 'We want to trade with everyone, not only as Spain allows!', why: "Spain's trade rules made people in Buenos Aires angry" },
  { free: 1, t: 'Our town council says it obeys the king. Really, it rules itself!', why: 'Juntas only pretended to be loyal. They ruled for themselves' },
  { free: 1, t: 'In the north, Bolívar is beating the Spanish. Let me fight here!', why: 'Simón Bolívar led the fight against Spain in the north' },
  { free: 1, t: 'The United States broke away from its king. We can too!', why: 'The American Revolution showed that colonies could break free' },
  { free: 1, t: 'Spain keeps raising our taxes and sending more officials. Enough!', why: 'New taxes and stricter rule from Spain made people angry' },
  { free: 0, t: 'If I stay loyal, King Ferdinand will reward me one day.', why: 'He is for the king. Some stayed loyal and hoped for a reward' },
  { free: 0, t: 'Look at Peru: quiet and obedient. Chile should be like that.', why: 'He is for the king. Spain still held Peru, and its rich liked that' },
  { free: 0, t: "Slaves freed themselves in Haiti. We need the king's soldiers here!", why: 'He is for the king. The revolt in Haiti scared rich slave owners' },
  { free: 0, t: 'These juntas have no right to rule. Only the king does.', why: "He is for the king. Royal officials were against the juntas" },
  { free: 0, t: 'If the poor get weapons, they will rise against us landowners!', why: 'He is against you. Many rich people feared the poor more than Spain' },
];
const BRIDGE = { short: { L: 282, sag: 24 }, long: { L: 462, sag: 34 } };

export const andes = {
  id: 'andes', solo: true, name: 'Over the Andes', quietNames: true, line: '1817. Lead the army over the mountains and help set Chile free',
  how: [['Right arrow', 'Walk. Let go to stop. The whole line follows you'], ['Hold SPACE', 'Everyone holds on. Do it when the wind blows!'], ['Watch', 'Leave nobody on a red mark, and choose who joins']],
  goal: { text: `bring ${NEED} men and mules to Chile` }, endWord: 'Viva Chile!', PEOPLE, NEED, WALK,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S, add = (box, key, x, y, f) => { const a = AT[key], i = S.add.image(Math.round(x), Math.round(y), 'andes_pics', key + (f ?? '')); if (a) i.setOrigin(a[4] / a[2], a[5] / a[3]); box.add(i); return i; };
    P.add = add; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.front = S.add.container(0, 0); P.world.addAt(P.front, P.world.getIndex(P.fx));
    Object.assign(P, { segs: [], crew: [], folk: [], loose: [], spots: [], drops: [], wind: 0, gust: null, clock: TIME, hzAt: 0, hzN: 0, talk: null, noteT: 0, taken: 0, right: 0, wrong: 0, lost: 0, fin: null, eat: null, how: {}, gusts: 0 });
    Object.assign(P.me, { x: 330, y: PATH + 1, dir: 0 }); P.passText.setText('');
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; this.setUp(P); P.ready = true; });
  },
  setUp(P) {
    const S = P.S, add = P.add; P.sky.setTexture('andes_pics', 'sky');
    P.far = add(P.back, 'far', 0, 0); P.storm = add(P.back, 'storm', -260, 0); P.storm2 = add(P.back, 'storm', 480, -14).setFlipX(true); P.dark = S.add.rectangle(0, 0, 480, 270, 0x1c2058).setOrigin(0).setAlpha(0); P.deep = add(P.back, 'deep', 0, 172); P.valley = add(P.back, 'valley', 0, 140).setAlpha(0); P.back.add(P.dark);
    let x = 0; const kinds = ['ledgeA', 'short', 'ledgeB', 'short', 'ledgeC', 'short', 'ledgeA', 'long', 'cape'];
    kinds.forEach((k, n) => {
      const B = BRIDGE[k], s = { k, n, a: x, b: x + (B ? B.L : 480), bridge: !!B, box: S.add.container(0, 0) }; P.floor.add(s.box); P.segs.push(s); x = s.b;
      if (!B) { s.im = add(s.box, k, s.a, PATH); return; }
      Object.assign(s, B, { fr: S.add.container(0, 0), sl: [], hole: {} }); P.front.add(s.fr);
      for (let i = 0; i * 6 < s.L; i++) s.sl.push({ i, x: s.a + i * 6, b: s.box.add(S.add.image(s.a + i * 6, PATH - 40, 'andes_pics', `${k}back_${i}`).setOrigin(0)).last, f: s.fr.add(S.add.image(s.a + i * 6, PATH - 40, 'andes_pics', `${k}front_${i}`).setOrigin(0)).last });
      add(s.fr, 'post', s.a - 2, PATH + 3); add(s.fr, 'post', s.b + 2, PATH + 3);
    });
    P.endX = x;
    // the line behind you, front to back
    for (const k of ['chief', 'man', 'mule', 'man', 'mule', 'man', 'man']) this.enlist(P, k, 330); this.spread(P); for (const m of P.crew) m.x = m.want;
    // who stands on the path: five for freedom, three for the king
    const pick = (f, n) => { const a = PEOPLE.filter(p => !!p.free === f && !p.first), o = []; while (o.length < n) o.push(a.splice(Math.floor(P.rnd() * a.length), 1)[0]); return o; }, bag = [...pick(true, 4), ...pick(false, 3)]; for (let i = 6; i > 0; i--) { const j = Math.floor(P.rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    [PEOPLE[0], ...bag].forEach((q, i) => { const [g, u] = [[0, 440], [2, 150], [2, 380], [4, 150], [4, 380], [6, 110], [6, 260], [6, 410]][i], k = 'civ' + i % 4; P.folk.push({ q, k, x: P.segs[g].a + u, im: add(P.actors, k + '8', P.segs[g].a + u, PATH + 1).setFlipX(true), t: 0 }); });
    P.snowA = S.add.tileSprite(0, 0, 480, 270, 'andes_snow').setOrigin(0).setAlpha(0.55); P.snowB = S.add.tileSprite(0, 0, 480, 270, 'andes_snow').setOrigin(0).setAlpha(0.9); P.hud.addAt(P.snowB, 0); P.hud.addAt(P.snowA, 0);
    P.lines = []; for (let i = 0; i < 18; i++) { const q = add(P.hud, 'gust', -99, 0).setVisible(false); P.hud.sendToBack(q); P.lines.push({ im: q, x: Math.random() * 520, y: 60 + Math.random() * 190, v: 420 + Math.random() * 260 }); }
    this.count(P);
  },
  enlist(P, k, x, o = {}) { const m = { k, x, y: PATH + 1, d: Math.random() * 20, w: k === 'mule' || k === 'chief' ? 13 : 8, gap: k === 'mule' || k === 'chief' ? 42 : 26, hop: 0, im: P.add(P.actors, k + '8', x, PATH + 1), ...o }; P.crew.push(m); return m; },
  spread(P) { const pack = P.fin ? 0.74 : 1; let o = 6, was = 26; for (const m of P.crew) { o += (was + m.gap) / 2; m.want = P.me.x - o * pack; was = m.gap; } P.long = o + 14; },
  count(P) { const n = P.crew.filter(m => m.k !== 'chief').length; P.n = n; P.passText.setText(`Line ${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); return n; },

  // ---------- the ground ----------
  segAt(P, x) { return P.segs.find(s => x >= s.a && x < s.b) || P.segs[P.segs.length - 1]; },
  sway(P, s, x) { const t = clamp((x - s.a) / s.L, 0, 1), k = Math.sin(t * Math.PI), T = P.t + 9; return Math.round(k * (Math.sin(T * 1.9 + s.n) * 1.2 + P.wind * Math.sin(T * 10 + t * 4) * 3.4)); },
  ground(P, x) { const s = this.segAt(P, x); if (!s.bridge) return PATH + 1; const t = (x - s.a) / s.L; return PATH - 1 + Math.round(s.sag * 4 * t * (1 - t)) + this.sway(P, s, x); },
  hop(P, x) { const s = this.segAt(P, x); if (!s.bridge) return 0; let h = 0; for (const i in s.hole) { const d = Math.abs(x - s.a - i * 6 - 3); if (d < 13) h = Math.max(h, 8 * (1 - (d / 13) ** 2)); } return h; },

  // ---------- walking, holding on, choosing ----------
  move(P, p, dt) {
    if (!P.ready) return; const k = P.keys, live = P.t >= 0 && P.phase === 'play';
    P.hold = live && !P.talk && !P.fin && !!(k.Space || k.Enter || k.KeyE); const go = P.fin ? p.x < P.endX - 216 : live && !P.talk && !P.hold && p.ix > 0 && p.stun <= 0; if (p.stun > 0) p.stun -= dt;
    p.mv = go; p.dir = 0; if (go) { let v = WALK * dt; const q = P.folk[0]; if (q && !P.fin) v = Math.min(v, Math.max(0, q.x - 34 - p.x)); p.x += v; }
    p.y = this.ground(P, p.x); p.z = this.hop(P, p.x);
  },
  mine() {},
  act() {},
  key(P, c) { const T = P.talk; if (!T || T.t < 0.45) return false; const yes = c === 'Space' || c === 'Enter' || c === 'KeyE', no = c === 'ArrowRight' || c === 'KeyD'; if (yes || no) this.choose(P, yes); return yes || no; },
  meet(P, f) {
    P.talk = f; f.t = 0; sfx.play('alert'); const S = P.S, b = P.bubble = S.add.container(clamp(f.x - P.camX - 92, 158, 322), 84); P.hud.add(b);
    b.add(S.add.image(0, 0, plate(S, 296, 46, 'paper'))); const px = clamp(f.x - P.camX - b.x, -130, 130); for (let i = 0; i < 9; i++) b.add(S.add.rectangle(px, 22 + i, 17 - i * 2, 1, i ? 0xfff4d8 : 0xfff4d8)); b.add(P.fit(P.text(0, -1, f.q.t, 15, INK), 280, 40, 15));
    const tag = (x, w, key, s) => { b.add(S.add.image(x, 43, plate(S, w, 14, 'dark'))); b.add(P.text(x, 42, `${key}: ${s}`, 12, GOLD)); }; tag(-76, 142, 'SPACE', 'Come with us'); tag(76, 142, 'Right arrow', 'Walk on'); b.setScale(1, 0.6); P.tween({ targets: b, scaleY: 1, duration: 140, ease: 'Back.easeOut' });
  },
  choose(P, yes) {
    const f = P.talk, q = f.q, ok = yes === !!q.free, me = P.me; P.talk = null; P.bubble.destroy(); P.folk.shift(); P.hzAt = Math.max(P.hzAt, P.t + 3);
    if (ok) { P.right++; me.score += 20; sfx.play('ok'); } else { P.wrong++; me.score = Math.max(0, me.score - 10); P.remember(`"${q.t}" ${q.why}`); }
    if (yes) {
      f.im.destroy(); this.enlist(P, f.k, f.x, { spy: q.free ? null : q, mark: f.x }); this.spread(P); this.count(P); P.float(f.x, PATH - 44, '+1 joins the line', q.free ? GOOD : GOLD, 14);
      if (q.free) this.say(P, 'He joins you', q.why, GOOD); else { this.say(P, 'He joins you', 'But why does he keep looking back?', GOLD); sfx.play('tick'); }
    } else { f.off = 1; P.loose.push(f); if (ok) { P.float(f.x, PATH - 44, '+20 Good choice', GOOD, 14); this.say(P, 'You walk on', q.why, GOOD); } else { sfx.play('bad'); P.float(f.x, PATH - 44, 'He wanted to help!', BAD, 14); this.say(P, 'He was on your side!', q.why, BAD); } }
  },
  say(P, a, b, col, T = 4.2) { P.noteT = P.t + T; P.note = [a, b, col]; },

  // ---------- losing somebody ----------
  drop(P, m, push = 40, how = 'rope') { if (m.gone || m.k === 'chief') return; P.how[how] = (P.how[how] || 0) + 1; m.gone = true; P.lost++; P.crew.splice(P.crew.indexOf(m), 1); P.fx.add(m.im); P.drops.push({ im: m.im, x: m.x, y: m.y, vx: push, vy: -110, r: 0, vr: 3.4 }); this.spread(P); this.count(P); P.float(m.x, m.y - 40, '-1', BAD, 16); P.me.score = Math.max(0, P.me.score - 10); sfx.play('hit'); P.shake(0.2); },
  smash(P, s, i) { if (s.hole[i] || !s.sl[i]) return; s.hole[i] = 1; s.sl[i].f.setFrame(`${s.k}gone_${i}`); const x = s.a + i * 6 + 3; P.drops.push({ im: P.add(P.fx, 'plank', x, PATH + 20), x, y: this.ground(P, x) + 2, vx: 8, vy: -40, r: 0, vr: 5 }); },
  betray(P, m) {
    const s = this.segAt(P, m.x), near = P.crew.filter(q => q !== m && !q.spy && q.k !== 'chief').sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x)).slice(0, 2); P.crew.splice(P.crew.indexOf(m), 1); m.gone = true; P.loose.push({ im: m.im, k: m.k, x: m.x, off: 1, run: 1 });
    P.hzAt = Math.max(P.hzAt, P.t + 3); sfx.play('alarm'); P.shout('He cut the rope!', BAD, 74); this.say(P, 'You brought an enemy along', m.spy.why, BAD, 5.5); for (const q of near) { this.smash(P, s, Math.floor((q.x - s.a) / 6)); this.drop(P, q); } this.spread(P); this.count(P);
  },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const me = P.me, T = P.talk; if (T) T.t += dt; if (!P.fin && (!T || T.t > 12)) P.clock -= dt; P.bar.scaleX = clamp(P.clock / TIME, 0, 1); P.bar.setFillStyle(P.clock < 15 ? 0xff6a5a : 0xffd75e);
    if (P.clock <= 0 && !P.fin) { P.lateAt = P.lateAt || P.t; if (P.lateAt === P.t) { P.shout('Snow closes the way', BAD, 74); this.end(P, false); } return; }
    const f = P.folk[0]; if (f && !T && !P.fin && me.x >= f.x - 35 && !P.gust && !P.spots.length) this.meet(P, f);
    // the line follows, unless everybody holds on
    this.spread(P); const steady = P.hold || P.talk; for (const m of P.crew) { const d = m.want - m.x, v = P.hold ? 0 : clamp(d, 0, (d > 5 ? 92 : WALK + 4) * dt); m.x += v; m.d += v; m.mv = v > 0.1; m.y = this.ground(P, m.x); m.hop = this.hop(P, m.x); if (m.mark !== undefined && m.want > m.mark) delete m.mark; } void steady;
    const spy = P.crew.find(m => m.spy && this.segAt(P, m.x).bridge && m.x > this.segAt(P, m.x).a + 70 && m.x < this.segAt(P, m.x).b - 40); if (spy) this.betray(P, spy);
    this.trouble(P, dt); this.collapse(P, dt);
    // over the last bridge
    if (!P.fin && me.x > P.segs[8].a + 24) { P.fin = P.t; P.gust = null; P.spots.forEach(s => s.im.forEach(i => i.destroy())); P.spots = []; sfx.play('treasure'); P.shout('Chile!', GOLD, 74); this.say(P, 'You crossed the Andes', 'Free Chile! Next, San Martín goes on to Peru', GOLD, 99); }
    if (P.fin && !P.home && P.t > P.fin + 1 && P.crew.every(m => m.x > P.segs[8].a)) { P.home = P.t; me.score += P.n * 10; this.end(P, P.n >= NEED); }
    // the plank
    const s = this.segAt(P, me.x); if (P.noteT > P.t && (P.fin || !(P.gust || P.spots.length))) P.ask(...P.note); else if (T) P.ask('A stranger on the path', 'For a free Chile, or for the king?', GOLD); else if (P.eat) P.ask('The bridge is breaking behind you!', 'Hurry, but hold on in the wind', BAD); else if (P.gust) P.ask('Wind!', 'Hold SPACE until it stops', GOLD); else if (P.spots.length) P.ask(P.spots[0].hole ? 'A board is breaking' : 'Falling rock', 'Leave nobody on the red mark', GOLD); else P.ask(s.bridge ? 'Rope bridge' : 'High in the Andes, 1817', s.bridge ? 'Hold SPACE when the wind comes' : me.x < 420 ? 'Hold the right arrow to walk' : 'Argentina is free. Now help Chile', '#c9b8ff');
  },
  end(P, won) { andes.endWord = won ? 'Viva Chile!' : P.home ? 'Too few made it' : 'The snow wins'; },
  trouble(P, dt) {
    const me = P.me, on = P.crew.filter(m => this.segAt(P, m.x).bridge && this.segAt(P, m.x).n), f = P.folk[0], quiet = P.talk || P.fin || P.gust || P.spots.length || (f && f.x - me.x < 135 && f.x - me.x > -10), s = this.segAt(P, me.x);
    if (!quiet && P.t > P.hzAt && me.x > 520) {
      const many = on.length + (s.bridge ? 2 : 0) >= 3, nr = Math.max(1, ...on.map(m => this.segAt(P, m.x).n), s.bridge ? s.n : 1);
      if (many) { const wind = nr === 1 || P.eat || P.hzN++ % 2 === 0; if (wind) { P.gust = { t: 0, hit: false }; P.gusts++; sfx.play('whoosh'); } else this.aim(P, on.filter(m => !m.gone), true); P.hzAt = P.t + (P.eat ? 2.7 : 3.3) + P.rnd() * 0.6; }
      else if (me.x > P.segs[2].a) { this.aim(P, P.crew.filter(m => !this.segAt(P, m.x).bridge), false); P.hzAt = P.t + 3.4 + P.rnd() * 0.8; }
    }
    // a gust: first the streaks, then the blow. Whoever does not hold on is blown off
    const g = P.gust; P.wind += ((g ? (g.t > WARN ? 1 : 0.28) : P.eat ? 0.2 : 0) - P.wind) * Math.min(1, dt * 7);
    if (g) {
      const was = g.t; g.t += dt; if (was < WARN && g.t >= WARN) { sfx.play('boom'); P.shake(0.25); }
      if (g.t > WARN + 0.12 && !P.hold && !g.hit) { g.hit = true; const v = on.filter(m => m.k !== 'chief' && !m.spy); if (v.length) { this.drop(P, v[Math.floor(P.rnd() * v.length)], 130, 'wind'); this.say(P, 'Blown off the bridge!', 'Hold SPACE until the wind stops', BAD, 2.2); } if (s.bridge) me.stun = 0.4; }
      if (g.t > WARN + BLOW) { if (!g.hit) { me.score += 5; if (P.gusts < 4) P.float(me.x, me.y - 44, '+5 Everyone held on', GOOD, 13); } P.gust = null; }
    }
    for (const q of P.spots) { q.t += dt; if (q.t < SPOT) continue; q.gone = true; q.im.forEach(i => i.destroy()); sfx.play(q.hole ? 'hit' : 'boom'); P.shake(0.2); P.puff(q.x, q.y, q.hole ? 0xb87448 : 0xe0e4ff, 12, 90, 'pt_px', 0.6, 220); if (q.hole) this.smash(P, q.s, Math.floor((q.x - q.s.a) / 6)); else P.drops.push({ im: P.add(P.fx, 'rock', q.x, q.y), x: q.x, y: q.y, vx: 34, vy: -90, r: 0, vr: 4 });
      const hit = P.crew.filter(m => m.k !== 'chief' && Math.abs(m.x - q.x) < m.w + 2).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (hit) this.drop(P, hit, 40, q.hole ? 'board' : 'rock'); else { me.score += 5; P.float(q.x, q.y - 34, '+5', GOOD, 13); } }
    P.spots = P.spots.filter(q => !q.gone);
  },
  // a red mark: half the time it lies where somebody stands, half the time where he will be if you keep walking
  aim(P, L, hole) {
    L = L.filter(m => m.k !== 'chief' && !m.spy && m.x > P.camX + 24); if (!L.length) return; const m = L[Math.floor(P.rnd() * L.length)]; let x = m.x + (P.rnd() < 0.5 ? 0 : WALK * SPOT * 0.9), s = this.segAt(P, x); if (s.bridge !== hole) { x = m.x; s = this.segAt(P, x); } if (s.bridge !== hole || s.hole?.[Math.floor((x - s.a) / 6)]) return; if (hole) x = s.a + Math.floor((x - s.a) / 6) * 6 + 3;
    const y = this.ground(P, x), im = [P.add(P.shadows, 'mark', x, y)]; if (!hole) im.push(P.add(P.fx, 'rock', x, -20)); P.spots.push({ x, y, s, hole, t: 0, im }); sfx.play('tick');
  },
  // the last bridge breaks behind you
  collapse(P, dt) {
    const s = P.segs[7], tail = P.crew[P.crew.length - 1]; if (!P.eat) { if (tail.x > s.a + 24 && P.me.x > s.a + 150) { P.eat = { x: s.a - 26, i: 0 }; P.shout('The bridge is breaking!', BAD, 74); sfx.play('explode'); P.shake(0.5); P.hzAt = Math.max(P.hzAt, P.t + 1.6); } return; }
    if (P.eat.wait > 0) { P.eat.wait -= dt; return; } P.eat.x += FRONT * dt; while (P.eat.i < s.sl.length && s.sl[P.eat.i].x < P.eat.x) { const q = s.sl[P.eat.i++]; q.fall = 0.001; if (P.eat.i % 5 === 0) sfx.play('tick'); }
    for (const m of [...P.crew]) if (m.k !== 'chief' && m.x < P.eat.x && m.x > s.a) { this.drop(P, m, 10, 'end'); P.eat.wait = 1.1; break; }      // one stumble must not take the whole line
  },
  bot() {},

  // ---------- what you see ----------
  draw(P, dt) {
    if (P.me.chip.x !== 420) { P.me.chip.x = 420; if (P.me.mark) P.me.mark.setVisible(false).setAlpha(0); P.me.tag.setAlpha(0); } if (!P.ready) return;
    const me = P.me, t = P.t + 9, go = clamp(me.x / P.endX, 0, 1), fin = P.fin ? clamp((P.t - P.fin) / 2.4, 0, 1) : 0, last = clamp((me.x - P.segs[6].b + 160) / 260, 0, 1) * (1 - fin);
    P.camAt = P.camAt === undefined ? 330 : P.camAt + (clamp(P.long + 36, 330, 402) - P.camAt) * Math.min(1, dt * 1.5); P.camX = Math.round(clamp(me.x - P.camAt, 0, P.endX - 480)); const cam = P.camX;
    P.far.x = -Math.round(cam * 0.034); P.deep.x = -Math.round(cam * 0.14); P.storm.x = Math.round(lerp(-250, -60, go) + last * 70 - fin * 420); P.storm2.x = Math.round(480 - 250 * last); P.dark.setAlpha(last * 0.42); P.valley.setAlpha(fin); P.valley.y = 140 + Math.round((1 - fin) * 26); P.deep.setAlpha(1 - fin);
    const w = 26 + go * 40 + last * 90 + P.wind * 260; P.snowA.tilePositionX -= (w * 0.6) * dt - (cam - (P.camWas || 0)) * 0.4; P.snowB.tilePositionX -= w * dt - (cam - (P.camWas || 0)); P.camWas = cam; P.snowA.tilePositionY -= 34 * dt; P.snowB.tilePositionY -= 52 * dt; P.snowB.setAlpha((0.75 + last * 0.25) * (1 - fin * 0.8)); P.snowA.setAlpha(0.5 * (1 - fin));
    for (const q of P.lines) { q.im.setVisible(P.wind > 0.12); if (P.wind > 0.12) { q.x += q.v * dt * (0.5 + P.wind); if (q.x > 540) { q.x = -50 - Math.random() * 60; q.y = 56 + Math.random() * 200; } q.im.setPosition(Math.round(q.x), Math.round(q.y)).setAlpha(clamp(P.wind * 1.1, 0, 0.9)); } }
    for (const s of P.segs) { const v = s.b > cam - 10 && s.a < cam + 490; s.box.setVisible(v); if (!s.bridge) continue; s.fr.setVisible(v); if (!v) continue; for (const q of s.sl) { if (q.fall) { q.fall += dt; const y = Math.round(PATH - 40 + 240 * q.fall * q.fall + this.sway(P, s, q.x)); if (y > 290) { q.f.setVisible(false); q.b.setVisible(false); } else { q.f.y = q.b.y = y; } } else q.f.y = q.b.y = PATH - 40 + this.sway(P, s, q.x + 3); } }
    for (const q of P.spots) { q.im[0].setAlpha(0.6 + 0.4 * Math.sin(q.t * 16)); if (q.hole) { q.im[0].y = this.ground(P, q.x); const i = Math.floor((q.x - q.s.a) / 6), z = q.s.sl[i]; if (z) z.f.y += Math.round(Math.sin(q.t * 40)); if (Math.random() < dt * 9) P.puff(q.x, q.y + 3, 0xb87448, 1, 16, 'pt_px', 0.4, 120); } else { const u = clamp((q.t - SPOT + 0.55) / 0.55, 0, 1); q.im[1].setPosition(Math.round(q.x), Math.round(lerp(-20, q.y, u * u))); if (Math.random() < dt * 10) P.puff(q.x + (Math.random() - 0.5) * 16, 60 + Math.random() * 60, 0xc8c0d8, 1, 6, 'pt_px', 0.6, 260); } }
    for (const m of P.crew) { const slow = m.k === 'mule' || m.k === 'chief', f = P.hold && !slow ? 9 : m.mv ? Math.floor(m.d / (slow ? 2.7 : 2.3)) % 8 : 8; m.im.setFrame(m.k + f).setFlipX(!!m.spy && !m.mv && P.t % 2 < 1).setPosition(Math.round(m.x), Math.round(m.y - m.hop) + (P.hold && slow ? 1 : 0)); m.im.sy = m.mark !== undefined ? 0 : m.y; }
    for (const f of P.folk) { const v = f.x < cam + 520; f.im.setVisible(v); if (v) { f.im.sy = 1; f.im.y = PATH + 1 - (P.talk === f && f.t < 0.3 ? Math.round(Math.sin(f.t * 10.4) * 5) : 0); } }
    for (const f of P.loose) { if (f.gone) continue; f.off += dt; f.x -= (f.run ? 105 : 42) * dt; f.im.setFrame(f.k + Math.floor(f.off * (f.run ? 15 : 9)) % 8).setFlipX(true).setPosition(Math.round(f.x), Math.round(this.ground(P, f.x)) - (f.run ? 0 : 2)); f.im.sy = 0; if (f.x < cam - 40 || f.off > 7) { f.im.destroy(); f.gone = true; } }
    for (const q of P.drops) { q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.im.setPosition(Math.round(q.x), Math.round(q.y)).setAngle(Math.round(q.r * 57 / 45) * 45); if (q.y > 310) { q.im.destroy(); q.gone = true; } } P.drops = P.drops.filter(q => !q.gone);
    me.sh.setVisible(!me.z); me.img.sy = me.y + 1; me.img.setRotation(P.hold && P.wind > 0.5 ? -0.08 : 0); if (P.bubble && P.talk) P.bubble.x = Math.round(P.bubble.x);
  },

  over(P) { return (P.home && P.t > P.home + 2.4) || (P.lateAt && P.t > P.lateAt + 1.2) || P.t > 260; },
  passed(P) { return !!P.home && P.n >= NEED; },
  stars(P) { return P.n >= 10 ? 3 : P.n >= 8 ? 2 : 1; },
};
