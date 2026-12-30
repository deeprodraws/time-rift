// Find the Spy (chapter 18), for one to four. Bengal, 1757: the night camp of the young nawab. Clive has paid people in it.
// You walk with a lantern. When the spy learns something, a report says where it happened. Whoever a light showed at another
// place at that moment is cleared, so the game is about where to stand and when to be sure. In a room one player after
// another is the spy, and looks like everybody else. What the game says about history comes from the textbook only.
//
// Every player keeps a notebook, `p.log`, that is sent to all. The rules (spy-rules.js, story) turn the notebooks into the
// same story on every computer. A third kind of note, ['c', night, report, mask], says whom that player's light cleared.
import { INK, GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { canvasTex } from '../../fight/paint.js';
import { plate } from './art.js';
import { PLACES, NIGHTS, SLOT, TELL, LIGHT, FIRE, NEAR, FULL, WRONG, CAP, clears, story } from './spy-rules.js';
import { paintAll, FACES, NAMES, ELES } from './spy-art.js';

const WALK = 96, REACH = 34, SHOW = 14, HOLD = 1.8, REST = 7, r1 = v => Math.round(v * 10) / 10, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), The = s => s[0].toUpperCase() + s.slice(1);
const nightName = n => 'Night ' + (n + 1);
const block = p => { p.x = clamp(p.x, 16, 464); p.y = clamp(p.y, 143, 222); for (const [x0, x1, y0, y1] of [[108, 156, 180, 201], [312, 380, 178, 201]]) if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) { const g = [[p.x - x0, 'x', x0], [x1 - p.x, 'x', x1], [p.y - y0, 'y', y0], [y1 - p.y, 'y', y1]].sort((a, b) => a[0] - b[0])[0]; p[g[1]] = g[2]; } };

export const spy = {
  id: 'spy', rivals: 0, quietNames: true, ownGoal: true, name: 'Find the Spy', line: 'Bengal, 1757. Someone in the camp is paid by Robert Clive. Find out who!',
  how: [['Arrows', 'Walk with your lantern'], ['Light', 'Whoever it shows somewhere else is innocent'], ['Watch', 'A letter gives the spy away, if you see it'], ['SPACE', 'Take the person beside you to the ruler']],
  goal: { text: 'catch the spy on all four nights' }, endWord: 'Morning',
  sky: S => { paintAll(S); return canvasTex(S, 'sp_title', 480, 270, p => { const im = k => S.textures.get(k).getSourceImage(); p.c.drawImage(im('sp_camp'), 0, 0); p.c.drawImage(im('sp_pot'), 102, 148); p.c.drawImage(im('sp_fire0'), 117, 176); p.c.drawImage(im('sp_cart'), 304, 146); }); },

  build(P) {
    const { S } = P; paintAll(S); P.sky.setTexture('sp_camp'); const add = (c, x, y, k, o = [0.5, 1]) => { const im = S.add.image(x, y, k).setOrigin(...o); c.add(im); return im; };
    P.nights = P.net ? (P.players.length === 3 ? 3 : 4) : NIGHTS; P.room = !!P.net && P.players.length > 1; P.auto = []; P.cards = null;
    add(P.actors, 132, 204, 'sp_pot').sy = 196; add(P.actors, 347, 206, 'sp_cart').sy = 198;
    P.eles = ELES.map(([x, y, dir]) => { const im = S.add.image(x, y, 'el_ele3', dir * 6).setOrigin(0.5, 46 / 58); P.actors.add(im); im.sy = y; im.dir = dir; return im; });
    P.flames = [0, 1].map(i => { const im = add(P.actors, 132, 196, 'sp_fire' + i); im.sy = 196.2; im.setVisible(!i); return im; }); P.fires = [[132, 190, 1.05], [240, 122, 1.3], [346, 180, 0.6]].map(([x, y, k]) => { const im = S.add.image(x, y, 'sp_glow').setBlendMode('ADD').setScale(k, k * 0.62); im.k = k; P.floor.add(im); return im; });
    P.lamps = P.players.map(p => { const im = S.add.image(0, 0, 'sp_glow').setBlendMode('ADD').setScale(LIGHT / 64, LIGHT / 64 * 0.8); P.floor.add(im); const l = add(P.actors, 0, 0, 'sp_lantern'); const ring = S.add.image(0, 0, 'sp_ring').setAlpha(p.me ? 0.5 : 0.25); P.floor.add(ring); return { im, l, ring }; });
    P.crowd = Array.from({ length: 9 }, () => ({ im: add(P.actors, 0, 0, FACES[0]), sh: add(P.shadows, 0, 0, 'pt_shadow', [0.5, 0.5]), note: add(P.signs, 0, 0, 'sp_note'), ok: add(P.signs, 0, 0, 'sp_ok') }));
    P.placeGlow = PLACES.map(q => { const im = S.add.image(q.x, q.y + 4, 'sp_spot').setAlpha(0); P.floor.add(im); return im; });
    P.aimer = S.add.image(0, 0, 'pt_arrow').setScale(0.9).setVisible(false).setTint(0xff8a70); P.signs.add(P.aimer);
    P.players.forEach((p, i) => { p.log = []; p.logged = ''; p.x = p.rx = 200 + i * 28; p.y = p.ry = 184; });
    // the suspects and the secrets
    const H = P.hud; H.add(S.add.rectangle(0, 226, 480, 44, 0x120a20).setOrigin(0)); H.add(S.add.rectangle(0, 226, 480, 1, 0xffd75e, 0.5).setOrigin(0)); P.news = P.text(240, 236, '', 14, CREAM); H.add(P.news);
    H.add(P.text(8, 258, 'Could be', 12, '#c9b8ff', { ox: 0 })); P.strip = Array.from({ length: 9 }, (_, i) => { const x = 72 + i * 24, bg = S.add.rectangle(x, 258, 21, 20, 0x4a3a70); H.add(bg); const f = S.add.image(x, 249, FACES[0]).setOrigin(0.5, 0); H.add(f); const no = add(H, x, 258, 'sp_no', [0.5, 0.5]); return { bg, f, no }; });
    H.add(P.text(294, 258, 'Clive knows', 12, '#c9b8ff', { ox: 0 })); const n = P.room ? CAP : FULL; P.seals = Array.from({ length: n }, (_, i) => add(H, 362 + i * (P.room ? 14 : 8.6), 258, 'sp_dot0', [0.5, 0.5]));
    P.queue = []; P.saidT = 0; P.passText.setPosition(24, 10); P.key0 = ''; P.nightNow = -1; P.fin = null; P.seenLost = 0; P.mask = {};
  },

  // ---------- whose night is it ----------
  spyOf: (P, n) => (P.room ? P.players[(n + P.seed) % P.players.length] : null),
  imSpy(P) { return P.room && this.spyOf(P, P.st.now.n) === P.me; },
  // Everybody in the camp at this moment.
  people(P, t = P.t) {
    const s = P.st.now, sp = this.spyOf(P, s.n), u = Math.max(0, Math.min(t, s.end == null ? 1e9 : s.end) - s.start);
    return s.w.faces.map((f, i) => { const a = s.w.at(i, u); if (i === s.w.spy && sp && !sp.gone && t >= s.start) return { x: sp.x, y: sp.y, p: -1, mv: sp.mv, dir: sp.face || 1, f, i }; return { ...a, f, i }; });
  },
  lights(P) { const sp = this.spyOf(P, P.st.now.n); return P.players.filter(p => !p.gone && p !== sp); },
  notes(P) { const all = P.auto.slice(); for (const p of P.players) for (const a of p.log) if (a[0] !== 'c') all.push(a); return all; },
  cleared(P) { const s = P.st.now, m = {}; for (const p of P.players) for (const a of p.log) if (a[0] === 'c' && a[1] === s.n) for (let i = 0; i < 9; i++) if (a[3] >> i & 1) m[i] = 1; for (const i of s.taken) m[i] = 2; delete m[s.w.spy]; return m; },

  // ---------- the players ----------
  move(P, p, dt) {
    const s = P.st && P.st.now, sp = s && this.spyOf(P, s.n) === p; if (!s || s.end != null || P.fin != null) p.ix = p.iy = 0; const v = sp ? 62 : WALK, m = Math.hypot(p.ix, p.iy), k = 1 - Math.exp(-15 * dt);
    p.vx += (p.ix / Math.max(1, m) * v - p.vx) * k; p.vy += (p.iy / Math.max(1, m) * v * 0.86 - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; block(p); p.mv = m > 0 && Math.hypot(p.vx, p.vy) > 12; if (m) { p.dir = ((Math.round(Math.atan2(p.iy, p.ix) / 0.7854) % 8) + 8) % 8; if (p.ix) p.face = Math.sign(p.ix); } p.cool = Math.max(0, p.cool - dt);
  },
  mine(P, p, dt) {
    if (!p.me || P.fin != null || !P.st) return; const s = P.st.now; if (s.end != null || P.t < s.start) return;
    if (this.imSpy(P)) {                                                        // stand still at another place for a moment: that is a secret
      const q = PLACES.findIndex(c => dist(c, p) < NEAR - 4), last = s.reports[s.reports.length - 1]; P.where = q; P.tired = last ? Math.max(0, last[3] + REST - P.t) : Math.max(0, s.start + 4 - P.t);
      if (q < 0 || p.mv || P.tired > 0 || (last && last[2] === q)) p.hold = 0; else { p.hold = (p.hold || 0) + dt; if (p.hold > HOLD) { p.hold = 0; p.log.push(['s', s.n, q, r1(P.t)]); } }
    } else p.hold = 0;
  },
  target(P) {
    const s = P.st.now; if (s.end != null || P.fin != null || P.t < s.start || !s.reports.length || this.imSpy(P)) return null; const c = this.cleared(P);
    return this.people(P).filter(q => !c[q.i] && dist(q, P.me) < REACH).sort((a, b) => dist(a, P.me) - dist(b, P.me))[0] || null;
  },
  act(P, p) {
    if (!P.st || P.fin != null || p.cool > 0) return; const q = this.target(P); if (!q) return; const s = P.st.now; p.cool = 1.5; p.log.push(['t', s.n, q.i, r1(P.t), p.i]);
  },
  bot() {},
  pack: p => [p.log || [], p.hold > 0.35 ? 1 : 0],
  unpack: (P, p, a) => { if (Array.isArray(a[0]) && a[0].length >= p.log.length) p.log = a[0]; p.hold = a[1]; if (p.nx != null && Math.abs(p.nx - p.x) > 1.5) p.face = Math.sign(p.nx - p.x); },

  // ---------- telling ----------
  say(P, s, col = CREAM) { P.news.setColor(col).setText(s); P.fit(P.news, 470, 16, 14); P.news.setAlpha(0); P.tween({ targets: P.news, alpha: 1, duration: 220 }); },

  step(P, dt) {
    if (P.fin == null) {
      const s0 = P.st && P.st.now; if (s0 && !P.room && s0.end == null) { const k = P.auto.filter(a => a[1] === s0.n).length; if (P.t - s0.start >= k * SLOT + TELL) P.auto.push(['s', s0.n, s0.w.row(k)[s0.w.spy].p, s0.start + k * SLOT + TELL]); }
      P.st = story(this.notes(P), P.seed, P.room, P.nights, P.t); const st = P.st, s = st.now;
      if (s.n !== P.nightNow) this.dusk(P, s);
      // a new report: my light says whom it clears
      while (P.told < s.reports.length) { const a = s.reports[P.told]; if (!this.imSpy(P)) { const c = clears(this.people(P, a[3]), a[2], [P.me]); let m = 0; c.forEach((v, i) => { if (v && i !== s.w.spy) m |= 1 << i; }); if (m) P.me.log.push(['c', s.n, P.told, m]); } this.report(P, s, a); P.told++; }
      while (P.wrongs < s.taken.length) { const i = s.taken[P.wrongs++], who = NAMES[s.w.faces[i]]; this.say(P, `${The(who)} is innocent! ${P.room ? 'Keep looking.' : `While you argued, Clive learned ${WRONG} more secrets.`}`, BAD); sfx.play('bad'); }
      if (s.end != null && !P.closed) { P.closed = true; this.dawn(P, s); }
      for (const p of P.players) { let v = st.points[p.i] || 0, c = 0; for (const q of st.list) { if (this.spyOf(P, q.n) === p) v += q.stolen * 6; else if (q.how === 'caught') { v += q.by === p.i ? 25 : 15; if (q.by === p.i) c++; } } p.score = Math.max(0, P.room ? v : st.caught * 25 - st.lost); p.pts = c; }
      if (st.over && P.t > st.at + 3.2) { P.fin = P.t; P.ok = P.room || st.caught >= P.nights; this.facts(P); }
      this.top(P); const span = s.end != null ? 0 : P.room ? 1 - (P.t - s.start) / 75 : 1 - ((P.t - s.start + SLOT - TELL) % SLOT) / SLOT; P.bar.scaleX = clamp(span, 0, 1);
    }
  },
  dusk(P, s) {
    P.nightNow = s.n; P.told = 0; P.wrongs = 0; P.closed = false; P.passText.setText(nightName(s.n)); const mine = this.imSpy(P), at = s.w.at(s.w.spy, 0); let k = 0; for (const p of P.players) { p.hold = 0; if (!P.owns(p)) { if (this.spyOf(P, s.n) !== p) k++; continue; } if (this.spyOf(P, s.n) === p) { p.x = at.x; p.y = at.y; } else { p.x = 200 + k++ * 28; p.y = 184; } p.vx = p.vy = 0; }
    this.say(P, mine ? 'You are the spy! Walk like the others and stand still to learn secrets.' : [`Somebody here is paid by Clive. Hold your light where you can see many people.`, 'Another spy! Stand near the people who are not crossed out.', 'Clive has plenty of money for spies. Bankers who are angry at the nawab pay for it.', 'The last night before the battle. More people than ever are in the camp.'][s.n % 4], mine ? '#ffb0a0' : CREAM); if (s.n) sfx.play('alert');
  },
  report(P, s, a) {
    const q = PLACES[a[2]], me = this.imSpy(P); sfx.play(me ? 'ok' : 'alarm'); P.rep = { t: P.t, q: a[2] }; P.placeGlow[a[2]].t0 = P.t;
    this.say(P, me ? `You ${q.secret}. ${CAP - s.reports.length > 0 ? 'Now somewhere else.' : ''}` : `The spy was ${q.say}, and ${q.secret}!`, me ? GOOD : '#ffc890');
  },
  dawn(P, s) {
    const who = NAMES[s.w.faces[s.w.spy]], sp = this.spyOf(P, s.n), c = s.how === 'caught'; sfx.play(c ? 'win' : 'lose');
    this.say(P, c ? `It was ${who}${sp ? ` (${sp.me ? 'you' : sp.name})` : ''}! A purse full of British money falls out.` : `${The(who)} got away${sp ? ` (it was ${sp.me ? 'you' : sp.name})` : ''}. Clive knows ${P.room ? 'plenty' : 'everything'} now.`, c ? GOOD : BAD);
  },
  top(P) {
    const s = P.st.now, me = P.me; if (s.end != null) { P.ask(nightName(s.n), s.how === 'caught' ? 'The spy is caught!' : 'The spy got away', s.how === 'caught' ? GOOD : BAD); return; }
    if (this.imSpy(P)) { const last = s.reports[s.reports.length - 1]; P.ask('You are the spy', P.tired > 0 ? 'Act normal for a moment' : P.where >= 0 && last && last[2] === P.where ? 'Go to another place' : P.where >= 0 ? (me.mv ? 'Stand still here to listen' : 'Listening...') : 'Walk to a place in the camp', '#ffb0a0'); return; }
    const q = this.target(P), c = this.cleared(P), left = s.w.faces.map((f, i) => i).filter(i => !c[i]);
    if (q) P.ask('SPACE: take to the ruler', The(NAMES[s.w.faces[q.i]]), '#ffc890', left.length === 1); else if (left.length === 1) P.ask('Only one is left!', `Go to ${NAMES[s.w.faces[left[0]]]}`, GOOD, true);
    else if (!s.reports.length) P.ask('The spy is about to learn a secret', 'Stand where you see many people', CREAM); else P.ask(P.rep && P.t - P.rep.t < 5 ? `The spy was ${PLACES[P.rep.q].say}` : 'Who could it be?', `${left.length} people are left`, CREAM);
  },

  facts(P) {
    const { S } = P, g = P.page = S.add.container(0, 0); P.hud.add(g); P.ask('', 'Morning', GOLD); g.add(S.add.rectangle(0, 0, 480, 270, 0x120a20, 0.55).setOrigin(0)); g.add(S.add.image(240, 136, plate(S, 400, 190, 'paper')));
    const t = (y, s, z, c) => { const q = P.text(240, y, s, z, c); P.fit(q, 372, 44, z); g.add(q); }; t(58, 'What really happened in 1757', 18, '#7a3fc0');
    t(86, P.ok && !P.room ? 'You caught every spy. The real nawab, Siraj ud-daula, was a teenager, and did not.' : 'It went much like this for the real nawab, the teenage Siraj ud-daula.', 14, INK);
    t(122, 'Clive\'s well-paid spies told him how divided the camp was. Bankers who were angry at the nawab gave the money to buy his chief general. Even his leading spy worked for Clive.', 14, INK);
    t(168, 'So at Plassey fewer than 3,000 men beat nearly 50,000. The battle was over before it began, and Britain\'s rule in India grew from there.', 14, INK); if (!P.net) t(210, 'SPACE to go on', 13, '#7a3fc0'); g.setAlpha(0); P.tween({ targets: g, alpha: 1, duration: 260 }); sfx.play('talk');
  },
  key(P, c) { if (P.page && !P.net && P.t > P.fin + 0.6 && (c === 'Space' || c === 'Enter' || c === 'KeyE')) { P.skip = true; return true; } return !!P.page; },
  over: P => P.fin != null && (P.skip || P.t > P.fin + (P.net ? SHOW : 999)),
  passed: P => { P.finished = true; P.sky.setTexture('sp_title'); if (P.page) P.page.setVisible(false); return !!P.ok; }, stars: P => (P.room ? 3 : P.st.lost <= 7 ? 3 : P.st.lost <= 10 ? 2 : 1),

  // ---------- what you see ----------
  draw(P, dt) {
    const now = P.t; P.players.forEach(p => { if (p.chip) p.chip.setVisible(!!P.room && false); }); if (!P.st || P.finished) return; const s = P.st.now, me = P.me, mine = this.imSpy(P), ppl = this.people(P), clr = this.cleared(P), lights = this.lights(P), ended = s.end != null, sp = this.spyOf(P, s.n), fire = PLACES[4], fl = Math.floor(now * 7) % 2;
    P.flames[0].setVisible(!fl); P.flames[1].setVisible(!!fl); P.fires.forEach((g, i) => g.setAlpha(0.5 + Math.sin(now * (7 + i * 2) + i) * 0.05)); if ((P.smoke = (P.smoke || 0) - dt) <= 0) { P.smoke = 0.3; if (P.parts.length < 60) P.puff(130 + Math.random() * 6, 178, 0xffb060, 1, 9, 'pt_px', 1.1, -20); }
    P.players.forEach((p, i) => { const L = P.lamps[i], on = !p.gone && p !== sp; p.hidden = p === sp && !p.gone; const x = Math.round(p.x), y = Math.round(p.y), side = p.dir > 2 && p.dir < 6 ? -1 : 1; if (p.tag && p.hidden) p.tag.setVisible(false); L.im.setVisible(on).setPosition(x, y - 6).setAlpha(0.62 + Math.sin(now * 9 + i) * 0.03); L.ring.setVisible(on).setPosition(x, y); L.l.setVisible(on).setPosition(x + side * 10, y - 5).setFlipX(side < 0); L.l.sy = p.y + 0.5; });
    const seen = q => ended || mine || dist(q, fire) < FIRE || lights.some(l => dist(l, q) < LIGHT), aim = this.target(P); P.lit = P.lit || [];
    P.crowd.forEach((c, i) => {
      const q = ppl[i]; for (const k of ['im', 'sh']) c[k].setVisible(!!q); if (!q) { c.note.setVisible(false); c.ok.setVisible(false); return; } const see = seen(q), v = P.lit[i] = clamp((P.lit[i] || 0) + (see ? dt : -dt) * 5, 0, 1), x = Math.round(q.x), y = Math.round(q.y), mix = (a, b) => Math.round(a + (b - a) * v);
      const spyHere = i === s.w.spy, step = q.mv && Math.floor(now * 6 + i) % 2; c.im.setTexture(FACES[q.f] + (step ? '_w' : '')).setFlipX(q.dir < 0).setPosition(x, y - (step ? 1 : 0)).setTint(mix(0x4a, 255) << 16 | mix(0x4e, 255) << 8 | mix(0x86, 255)); c.im.sy = q.y; c.sh.setPosition(x, y - 1);
      const u = now - s.start, listening = spyHere && !ended && (sp ? sp.hold > 0.35 || sp.hold === 1 : u % SLOT > TELL - 1.5 && u % SLOT < TELL + 0.3); c.note.setVisible(!!listening && see).setPosition(x + 9 * (q.dir || 1), y - 13);
      c.ok.setVisible(see && (!!clr[i] || (ended && spyHere))).setTexture(ended && spyHere ? 'sp_purse' : 'sp_ok').setPosition(x, y - 34 + (ended && spyHere ? Math.sin(now * 5) * 1.5 : 0)).setAlpha(ended && spyHere ? 1 : 0.8);
    });
    P.aimer.setVisible(!!aim); if (aim) P.aimer.setPosition(Math.round(aim.x), Math.round(aim.y) - 40 + Math.sin(performance.now() / 160) * 2);
    if (mine && P.crowd[s.w.spy]) { P.aimer.setVisible(true).setTint(0x8df4ff).setPosition(Math.round(me.x), Math.round(me.y) - 40 + Math.sin(performance.now() / 160) * 2); } else P.aimer.setTint(0xff8a70);
    P.placeGlow.forEach((g, i) => { const a = g.t0 != null ? clamp(1 - (now - g.t0) / 3.5, 0, 1) : 0, last = s.reports[s.reports.length - 1], call = mine && !ended && !(last && last[2] === i) ? 0.35 + Math.sin(now * 3) * 0.1 : 0; g.setAlpha(Math.max(a, call)); });
    P.eles.forEach((im, i) => { const near = lights.some(l => dist(l, im) < LIGHT + 10); im.v = clamp((im.v || 0) + (near ? dt : -dt) * 4, 0, 1); const m = (a, b) => Math.round(a + (b - a) * im.v); im.setTint(m(0x78, 255) << 16 | m(0x72, 240) << 8 | m(0xb0, 220)); im.setFrame(im.dir * 6 + (Math.sin(now * 0.7 + i * 2) > 0.6 ? 1 + Math.floor(now * 3) % 2 : 0)); });
    P.strip.forEach((c, i) => { const on = i < s.w.n; c.bg.setVisible(on); c.f.setVisible(on); c.no.setVisible(on && !!clr[i]); if (!on) return; const key = FACES[s.w.faces[i]]; if (c.key !== key) { c.key = key; c.f.setTexture(key).setCrop(0, 0, c.f.width, 17); } c.f.setTint(clr[i] ? 0x5a5080 : 0xffffff); c.bg.setFillStyle(ended && i === s.w.spy ? 0xd8483c : clr[i] ? 0x251c3c : aim && aim.i === i ? 0xc87838 : mine && i === s.w.spy ? 0x3a7a9a : 0x5a4888); });
    const n = P.room ? s.stolen : P.st.lost; P.seals.forEach((d, i) => d.setTexture(i < n ? 'sp_dot1' : 'sp_dot0'));
  },
};
