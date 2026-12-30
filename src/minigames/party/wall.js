// Wall Breakers (chapter 30). Berlin, the nights after November 9, 1989: the Wall is open, and people come with
// hammers. The top bar shows a country; four painted slabs each say what happened in one country. Walk to the slab
// that fits and swing. Only the fourth blow is an answer, so one blow on the wrong slab costs nothing.
//
// The street has three stretches. When the time of one is over everybody walks on to the next, by the shared clock,
// where four new answers are painted. Cracks are your own; holes, and narrow slabs that fall as all of you get more
// right, are seen by everybody. Each browser decides only for its own hammer.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { heroFrame } from '../../core/heroanim.js';
import { propTex, wallParts, skyTex, farTex, backTex, groundTex, titleTex, iconTex, pageTex, PART, TOP, FOOT, SH, SW, CX } from './wall-art.js';

const START = [0, 31.4, 62.8], STOP = [28.4, 59.8, 91], FIN = 91, TIME = 98, NEED = 3, SNOW = 72;
const BLOWS = 4, BEAT = 0.23, RUN = 132, NEAR = 176, FAR = 206;             // blows for a slab, time between two, walking speed, from where to where people stand
const SIDE = [-11, 13, -27, 29];                                          // two people at one slab stand beside each other
const OUT = [0.55, 0.9, 2.6];                                             // somebody from the other side: when they step out, and how long they walk
// Answers that a fair person could mix up: harsh Stalin-like rule, and the uprisings of 1956. They never hang together.
const ALIKE = [['Albania', 'Romania'], ['Hungary', 'Poland']];
const clash = set => ALIKE.some(g => g.every(n => set.some(q => q.a === n)));
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const partAt = t => { for (const k of [0, 1, 2]) if (t >= START[k] && t < STOP[k]) return k; return -1; };
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const camAt = t => PART * (ease((t - STOP[0] - 0.4) / 2.3) + ease((t - STOP[1] - 0.4) / 2.3));       // how far the street has scrolled
// who already stands on our side: x and y in a stretch, which person, what they hold
const CROWD = [[8, 180, 1, 'candle'], [462, 184, 4, 'spark'], [474, 200, 7, 'candle']];
const TOPS = [[1, 118, 4], [1, 243, 0], [2, 116, 3], [2, 364, 7]];           // who sits on the Wall: stretch, x, person
const NOTES = [
  'Berlin, November 1989. This wall has kept East Germans in since 1961. Now it is open!',
  'After 1945 the Soviet Union controlled most of Eastern Europe. Only the communist party could rule. Walk on!',
  'In 1989 the Soviet leader Gorbachev sent no army to stop the change. Walk on! Later it may snow.',
];

export const wall = {
  id: 'wall', name: 'Wall Breakers', line: 'Break the slab that tells what happened in each country',
  how: [['Arrows', 'Walk along the Wall'], ['SPACE', `Swing your hammer. ${BLOWS} blows break a slab`]],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Free!',
  sky: S => titleTex(S, 0),
  picture(S, i) { if (i === 1) skyTex(S, 1); if (i === 2) { titleTex(S, 1); iconTex(S, 'Poland'); iconTex(S, 'Latvia'); } return pageTex(S, i); },      // what the round needs later is painted a little with each page

  build(P) {
    const S = P.S, F = o => { P.floor.add(o); return o; }, A = (o, y) => { P.actors.add(o); o.sy = y; return o; }, img = (k, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, k).setOrigin(ox, oy);
    propTex(S); wallParts(S);
    P.skies = [0, 1, 2].map(i => F(img(skyTex(S, i), 0, 0, 0, 0).setAlpha(i ? 0 : 1)));
    P.sky.setTexture(titleTex(S, 1)).setVisible(false); P.far = F(img(farTex(S), 0, 30, 0, 0)); P.back = F(img(backTex(S), 0, 104, 0, 0));
    F(img('wl_tower', PART + 196, 166)); P.lamps = [150, 390, 630, 870, 1110, 1350].map(x => { F(img('wl_lamp', x, 166)); return F(img('wl_halo', x, 47, 0.5, 0.5).setBlendMode('ADD')); });
    P.car = F(img('wl_car', PART - 80, 166).setVisible(false)); P.yard = F(S.add.container(0, 0)); P.hook = F(img('wl_hook', 0, -40, 0.5, 1).setVisible(false));
    F(img(groundTex(S), 0, FOOT, 0, 0)); P.beams = F(S.add.container(0, 0));
    // narrow slabs between the answers. The ones on the border of two stretches stay.
    P.thin = Array.from({ length: 13 }, (_, i) => { const o = { x: i * 120, set: Math.floor(i / 4), k: i % 4, down: false }; o.im = F(img('wl_thin' + (i * 3) % 4, o.x, FOOT)); return o; });
    // Six countries a night; the second and third stretch bring some of them back. The fourth slab is nobody's question.
    // East Germany is always one of them, and Romania (told quietly) never opens the night.
    let sets = null; const all = P.facts.pairs, home = all.find(q => q.a === 'East Germany'), other = set => mix(all, P.rnd).find(q => !set.includes(q) && !clash([...set, q]));
    for (let n = 0; n < 4000; n++) { const a = mix(all, P.rnd).slice(0, 6); if (!a.includes(home)) continue; P.asked = [[a[0], a[1], a[2]], [a[0], a[3], a[4]], [a[3], a[1], a[5]]]; if (P.asked[0].some(q => q.solemn) || P.asked.some(clash)) continue; sets = P.asked.map(q => [...q, other(q)]); if (sets.every(q => q[3])) break; }
    P.sets = sets.map(s => mix(s, P.rnd)); P.set = 0; P.hushed = q => q < (P.quiet || 0);
    P.walls = P.sets.map((s, k) => s.map((item, i) => {
      const x = k * PART + CX[i], o = { set: k, i, x, item, hole: 0, shake: -9, hard: 1, down: false }, add = (key, X, y, ox = 0.5, oy = 0.5) => { const m = img(key, X, y, ox, oy); o.box.add(m); return m; };
      o.box = F(S.add.container(x, FOOT)); o.im = add('wl_slab' + (k * 4 + i), 0, 0, 0.5, 1); o.gap = add('wl_hole1', 0, 0, 0.5, 1).setVisible(false); o.patch = add('wl_patch', 0, -22).setVisible(false); o.crack = add('wl_crack0_1', 0, -23).setVisible(false);
      add('wl_slab' + (k * 4 + i), 0, -SH, 0.5, 0).setCrop(0, 0, SW, 47); add(iconTex(S, item.a), -28, -SH + 26.5); o.t = P.text(17, -SH + 26, item.b, 14, INK); P.fit(o.t, 53, 40, 14); o.t.setText(o.t.getWrappedText().map(q => q.trim())); o.box.add(o.t); o.hot = add('wl_hot', 0, -SH / 2).setVisible(false); o.aim = add('wl_aim', 0, 1, 0.5, 1).setVisible(false);
      o.beam = img('wl_beam', x, FOOT - 1, 0.5, 0).setBlendMode('ADD').setAlpha(0); P.beams.add(o.beam); return o;
    }));
    P.mark = img('pt_arrow', 0, 0).setScale(1.3).setVisible(false); P.signs.add(P.mark);
    // people: a small crowd on our side, some on top of the Wall, and those who will come through
    P.glows = []; const hold = (what, x, y) => { const g = img('wl_' + (what === 'spark' ? 'spark0' : what), x, y, 0.5, 0.5).setBlendMode('ADD'); P.fx.add(g); P.glows.push({ g, what, x }); };
    P.folk = []; for (const k of [0, 1, 2]) CROWD.forEach(([x, y, w, what], i) => { const X = k * PART + x; P.folk.push({ k: w, x: X, y, i: P.folk.length, cheer: -9, im: A(img(`wl_man${w}_0`, X, y + 2), y) }); hold(what, X + 9, y - 14); });
    P.tops = TOPS.map(([k, x, w], i) => ({ i, x: k * PART + x, im: F(img('wl_sit' + w, k * PART + x, TOP + 18)) })); P.guests = []; P.yardMen = [];
    P.flakes = Array.from({ length: 30 }, (_, i) => { const m = img('wl_flake', 0, 0).setVisible(false).setAlpha(0.55 + (i % 3) * 0.15); P.fx.add(m); return m; });
    P.note = S.add.container(240, 231, [img('wl_note', 0, 0, 0.5, 0.5), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [200, 284, 130, 350][i], y: [194, 190, 202, 200][i], dir: 6, pace: 0.83 + P.rnd() * 0.04, skill: 0.72, right: 0, wrong: 0, ok: 0, miss: 0, lock: i ? 1.5 : 1.3, read: 0, got: [0, 0, 0], hits: [0, 0, 0, 0], swing: -9 });
      p.decks = P.asked.map(s => new Deck(s, P.rnd, 3)); p.ham = A(S.add.image(0, 0, 'wl_hammer').setOrigin(0.5, 0.94), 0); p.bang = S.add.image(0, 0, 'wl_bang').setVisible(false); p.fog = S.add.image(0, 0, 'pt_puff').setVisible(false); P.fx.add([p.bang, p.fog]);
    });
    P.passText.setText(`0/${NEED}`); this.say(P, NOTES[0], '#3a4a8a', 9); P.noteT = 1.4;
  },

  pack: p => [p.ok, p.right, p.wrong, ...p.got],
  unpack(P, p, [ok, right, wrong, ...got]) { p.ok = ok; p.right = right; p.wrong = wrong; p.got = got; },

  // ---------- the clock and the words ----------
  step(P) {
    const t = P.t, me = P.me, n = me.right - me.wrong; P.bar.scaleX = clamp((TIME - t) / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e);
    const part = partAt(t); if (part !== P.set) { P.set = part; if (part < 0) P.players.forEach(p => { p.q = null; }); }
    this.words(P); if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
    // the more all players get right, the more narrow slabs fall
    if (part >= 0) { const sum = P.players.reduce((a, p) => a + p.got[part], 0), want = Math.min(3, Math.floor(sum / Math.max(1, P.players.length * 0.85))); let have = 0; for (const o of P.thin) if (o.set === part && o.k > 0 && o.down) have++; if (have < want) { const o = P.thin.find(q => q.set === part && q.k === [2, 1, 3][have]); if (o && !P.hushed(t)) this.fall(P, o); } }
    if (t >= FIN) this.finale(P, t - FIN);
  },
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 416, 28, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  words(P) {
    const me = P.me, t = P.t, once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    for (const k of [0, 1]) once('walk' + k, STOP[k] + 0.2, () => { sfx.play('find'); this.say(P, NOTES[k + 1], '#3a4a8a', 4.6); });
    once('snow', SNOW - 2, () => P.shout('It begins to snow', '#cfe0ff', 58, 11));
    once('fin', FIN + 0.2, () => { sfx.play('rumble'); this.say(P, 'In 1990 East and West Germany became one country. In 1991 the Soviet Union itself broke apart.', '#3a4a8a', 9); });
    if (t >= FIN) P.ask('', 'Morning. The Wall is open!', GOLD);
    else if (P.set < 0) P.ask('Walk on along the Wall', 'Four new slabs, four new answers', GOLD);
    else if (me.q) P.ask(me.hint ? 'New country, just for practice: break the glowing slab' : 'What happened in this country?', me.q.a, me.hint ? GOLD : CREAM);
    else if (t < 1.4) P.ask('', 'Grab your hammer!', GOLD);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5), at = this.nearest(me); P.mark.setVisible(false);
    P.walls.forEach((row, k) => row.forEach(o => {
      const on = k === P.set, tip = on && !!me.q && me.hint && o.item === me.q; o.hot.setVisible(tip).setAlpha(0.6 + 0.4 * pulse); if (tip) P.mark.setVisible(true).setPosition(o.x, TOP - 8 - pulse * 4);
      o.aim.setVisible(on && at === o.i && !tip); const h = on ? me.hits[o.i] : 0;
      if (o.lev !== h || o.was !== o.hole) { o.lev = h; o.was = o.hole; o.crack.setVisible(h > 0); if (h > 0) o.crack.setTexture(`wl_crack${o.hole ? 1 : 0}_${Math.min(3, h)}`); }
    }));
  },

  // ---------- walking and hammering ----------
  nearest: p => { const x = (((p.x % PART) + PART) % PART); return clamp(Math.floor(x / 120), 0, 3); },
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    const cam = camAt(P.t), step = cam - (p.cam || 0); p.cam = cam; let { ix, iy } = p; const m = Math.hypot(ix, iy), busy = P.t - p.swing < 0.2; if (m > 1) { ix /= m; iy /= m; }
    const sp = RUN * (p.bot ? p.pace : 1) * (busy ? 0.3 : 1), k = 1 - Math.exp(-14 * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp * 0.7 - p.vy) * k;
    if (busy && p.at != null && P.set >= 0 && !m) p.x += clamp(P.set * PART + CX[p.at] + SIDE[p.i % 4] - p.x, -90 * dt, 90 * dt);      // a small step so that the blow lands well
    p.x = clamp(p.x + p.vx * dt + step, cam + 24, cam + 456); p.y = clamp(p.y + p.vy * dt, NEAR + 6, FAR); p.mv = m > 0.1 || step > 0.3;
    if (step > 0.3) p.dir = 0; else if (m > 0.1 && !busy) p.dir = ((Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) % 8) + 8) % 8; else if (!m) p.dir = 6;
  },
  act(P, p) { if (p.cool > 0 || P.t < 0 || P.set < 0) return; const i = this.nearest(p); p.cool = BEAT; this.swing(P, p, i); P.tell(p, 'h', i); },
  swing(P, p, i) { p.swing = P.t; p.at = i; p.blow = { t: P.t + 0.075, i, set: P.set, q: P.owns(p) ? p.q : null }; if (p.me) sfx.play('whoosh'); },
  // The hammer meets the Wall.
  thud(P, p) {
    const b = p.blow; p.blow = null; if (b.set < 0) return; const o = P.walls[b.set][b.i], x = clamp(p.x + 3, o.x - 36, o.x + 36), y = FOOT - 24, n = p.me ? 4 : 2; o.shake = P.t + 0.13; o.hard = p.me ? 2 : 1;
    p.bang.setPosition(x, y).setVisible(true).setScale(0.45).setAlpha(p.me ? 0.95 : 0.6).setAngle(p.score * 7 + b.i * 20 + P.t * 90); P.tween({ targets: p.bang, scale: p.me ? 1 : 0.7, alpha: 0, duration: 150, onComplete: () => p.bang.setVisible(false) });
    for (let k = 0; k < n; k++) P.puff(x, y, 0xffffff, 1, 95, 'wl_chip' + k % 3, 0.55, 330); P.puff(x, y + 4, 0xb8b4c8, 1, 22, 'pt_puff', 0.35, 0); if (p.me) { sfx.play('drum'); sfx.play('hit'); }
    if (!P.owns(p) || !p.q || p.q !== b.q || P.set !== b.set) return;
    const h = ++p.hits[b.i]; if (p.me && h < BLOWS) sfx.play('crack'); if (h >= BLOWS) this.deliver(P, p, b.i);
  },

  // ---------- one answer ----------
  deliver(P, p, i) {
    const o = P.walls[P.set][i], q = p.q, ok = o.item === q, hint = p.hint, quiet = !!q.solemn; p.decks[P.set].answer(ok); p.q = null; p.hits = [0, 0, 0, 0];
    if (ok) { p.score += hint ? 5 : 10; p.ok++; p.got[P.set]++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? (quiet ? 2.8 : 2.1) : Math.min(4.4, 1.9 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask(q.a, (ok ? (quiet ? 'Right: ' : 'Yes! ') : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 8); if (quiet) P.quiet = P.t + 3; sfx.play(quiet ? 'select' : ok ? 'treasure' : 'bad'); if (ok && !quiet) sfx.play('boom'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', P.set, i, ok ? 1 : 0, hint ? 1 : 0, quiet ? 1 : 0); this.show(P, p, P.set, i, ok, hint, quiet);
  },
  // quiet: no cheering, only the light, the points and the explanation
  show(P, p, set, i, ok, hint, quiet) {
    const o = P.walls[set] && P.walls[set][i]; if (!o || set !== P.set) return;
    if (!ok) { P.puff(o.x, FOOT - 22, 0x8c8a9c, p.me ? 4 : 2, 30, 'pt_puff', 0.6, -10); if (p.me) { o.patch.setVisible(!o.hole).setAlpha(1); o.mend = P.t + 4; } return; }
    P.float(clamp(o.x, set * PART + 40, set * PART + 440), TOP - 2, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12);
    o.hole = Math.min(2, o.hole + 1); o.gap.setTexture('wl_hole' + o.hole).setVisible(true); o.patch.setVisible(false); o.flash = P.t; if (quiet || P.hushed(P.t)) return;
    p.cheer = P.t; for (let k = 0; k < (p.me ? 7 : 3); k++) P.puff(o.x, FOOT - 24, 0xffffff, 1, 90, 'wl_chip' + k % 3, 0.7, 300); if (p.me) { P.shake(0.1); P.folk.forEach(f => { if (Math.abs(f.x - p.x) < 300) f.cheer = P.t + 0.3 + (f.i % 4) * 0.08; }); }
    // somebody comes through and is welcomed
    const n = P.guests.filter(g => g.o === o).length; if (n > 1) return; const w = (set * 5 + i * 3 + n * 2 + 2) % 8, im = P.S.add.image(o.x, FOOT, `wl_man${w}_0`).setOrigin(0.5, 1).setVisible(false); P.actors.add(im); P.guests.push({ o, im, w, t: P.t, side: n ? 1 : -1 });
  },
  fall(P, o, thin = true) {                                                 // a slab tips slowly back, away from us
    o.down = true; const im = thin ? o.im : o.box; P.tween({ targets: im, scaleY: 0.02, duration: 620, ease: 'Quad.easeIn', onComplete: () => { im.setVisible(false); P.puff(o.x, FOOT - 3, 0xd8c0b0, 3, 26, 'pt_puff', 0.5, 0); } }); sfx.play('rumble');
    const w = (Math.round(o.x / 60) * 3 + 1) % 8, f = P.S.add.image(o.x, FOOT - 2, `wl_man${w}_3`).setOrigin(0.5, 1); P.yard.add(f); P.yardMen.push({ im: f, w, i: P.yardMen.length });
  },
  // Morning at the Gate: slab after slab goes, as many as all of you have earned, and a crane takes the last.
  finale(P, s) {
    if (P.last == null) { const sum = P.players.reduce((a, p) => a + p.ok, 0) / P.players.length; P.last = clamp(Math.round(sum / 2.6), 1, 3); P.folk.forEach(f => { f.cheer = P.t + 0.8; }); const row = P.walls[2], thin = P.thin.filter(o => o.set === 2 && o.k > 0 && !o.down); P.plan = [[0.5, row[1]], [1.2, thin.find(o => o.k === 2)], [1.7, P.last > 1 && row[2]], [2.2, thin.find(o => o.k === 1)], [2.5, thin.find(o => o.k === 3)]].filter(a => a[1]); P.tops.forEach(o => { if (o.x > 1200) o.im.setVisible(o.x < 1090); }); P.above = [0, 1].map(i => { const x = 960 + [40, 74][i], im = P.S.add.image(x, TOP + 2, `wl_man${[2, 5][i]}_3`).setOrigin(0.5, 1); P.floor.addAt(im, P.floor.getIndex(P.beams)); return { im, i }; }); }
    while (P.plan.length && s > P.plan[0][0]) { const o = P.plan.shift()[1]; this.fall(P, o, !!o.im && !o.box); if (o.box) o.beam.setVisible(false); }
    const o = P.walls[2][3]; if (P.last > 2 && s > 1.6) { const k = ease((s - 1.6) / 0.9), up = ease((s - 2.7) / 2.2) * 190; o.beam.setVisible(false); P.hook.setVisible(true).setPosition(o.x, -40 + k * (TOP + 42) - up); o.box.y = FOOT - up; }
  },
  event(P, p, type, a) { if (type === 'h') this.swing(P, p, a[0]); else if (type === 'a') { p.blow = null; this.show(P, p, a[0], a[1], !!a[2], !!a[3], !!a[4]); } },
  mine(P, p) {
    const part = partAt(P.t); if (part < 0 || P.set !== part || p.q || P.t < p.lock || P.t < START[part] + (part ? 0.7 : 0)) return;
    const dk = p.decks[part];
    if (p.part !== part) {                                                 // a country learned earlier tonight comes back without the glow
      p.part = part; p.known = p.known || new Set(); for (const o of p.decks) for (const c of o.cards) if (o !== dk && c.met && !c.hint) p.known.add(c.item); for (const c of dk.cards) if (p.known.has(c.item)) { c.hint = false; c.met = 1; c.due = 0; }
    }
    const c = dk.next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.hits = [0, 0, 0, 0]; p.read = P.t + 1.4 + Math.random() * 1.3; p.goalAt = null; if (p.me) P.note.setVisible(false);      // one thing to read at a time
  },

  // ---------- rivals ----------
  // Walks p to slab i. True when a swing right now would hit it. The test robots use it too.
  steer(P, p, i) { const dx = P.set * PART + CX[i] + SIDE[p.i % 4] - p.x; p.ix = Math.abs(dx) > 7 ? Math.sign(dx) : 0; p.iy = 0; return !p.ix; },
  bot(P, p) {
    if (P.set < 0 || !p.q || P.t < p.read) return;
    if (p.goalAt == null) { const row = P.walls[P.set], k = row.findIndex(o => o.item === p.q); p.goalAt = Math.random() < (p.hint ? 0.9 : p.skill) ? k : (k + 1 + Math.floor(Math.random() * 3)) % 4; }
    if (this.steer(P, p, p.goalAt) && P.t > (p.beat || 0)) { p.beat = P.t + 0.34; this.act(P, p); }
  },

  // ---------- the picture ----------
  draw(P, dt) {
    const T = P.t, t = T + 9, cam = camAt(T); P.camX = cam; P.sky.setVisible(P.phase !== 'play'); const seen = (x, w) => x + w > cam - 2 && x - w < cam + 482;
    const late = ease((T - 18) / 26), dawn = ease((T - 60) / 32), X = Math.round(cam);
    P.skies[0].setVisible(late < 1); P.skies[1].setAlpha(late).setVisible(late > 0 && dawn < 1); P.skies[2].setAlpha(dawn).setVisible(dawn > 0); P.skies.forEach(s => { s.x = X; }); P.far.x = Math.round(cam * 0.5);
    // the color of the hour lies on everything
    const c = (a, b) => Math.round(a + (b - a) * dawn), hue = c(176, 255) << 16 | c(182, 222) << 8 | c(232, 222), city = c(200, 255) << 16 | c(205, 214) << 8 | c(255, 226);
    if (P.hue !== hue) { P.hue = hue; P.far.setTint(city); P.back.setTint(hue); P.thin.forEach(o => o.im.setTint(hue)); P.walls.forEach(r => r.forEach(o => { o.im.setTint(hue); })); P.tops.forEach(o => o.im.setTint(hue)); }
    P.lamps.forEach((g, i) => g.setAlpha((0.95 - dawn * 0.5) * (0.94 + 0.06 * Math.sin(t * 3 + i * 2))));
    for (const p of P.players) {
      if (p.blow && T >= p.blow.t) this.thud(P, p); const gone = p.gone; p.ham.setVisible(!gone); if (gone) { p.fog.setVisible(false); continue; }
      const s = T - p.swing, up = s < 0.24, j = T - (p.cheer == null ? -9 : p.cheer), x = Math.round(p.x), y = Math.round(p.y);
      if (up && p.sheet) { p.img.setFrame(heroFrame(6, s < 0.1 ? 130 : 0)); p.img.y -= s > 0.04 && s < 0.14 ? 3 : 0; } else if (j < 0.7) p.img.y -= Math.round(Math.abs(Math.sin(j / 0.7 * 6.283)) * 6);
      // the hammer rests on the shoulder; for a blow it goes far back and comes down on the Wall
      const left = p.dir > 2 && p.dir < 6, d = left ? -1 : 1, bob = p.mv ? Math.round(Math.sin(t * 14)) : 0, a = !up ? 38 * d : s < 0.075 ? 95 - 105 * (s / 0.075) ** 2 : -10 + 48 * Math.max(0, (s - 0.13) / 0.11); p.ham.setPosition(x + (up ? 5 : 7 * d), y - (up ? 17 : 10) + bob - (j < 0.7 ? 5 : 0)).setAngle(a); p.ham.sy = p.y + (up || p.dir > 4 ? 0.2 : -0.2) + 0.01;
      const f = (t * 0.45 + p.i * 0.4) % 1, fog = f < 0.42 && !up; p.fog.setVisible(fog); if (fog) p.fog.setPosition(x + 6 * d + f * 10 * d, y - 23 - f * 9).setScale(0.35 + f).setAlpha(0.42 - f);
    }
    P.walls.forEach(r => r.forEach(o => {
      const on = seen(o.x, 60) && !o.down; if (!o.down) o.box.setVisible(on); if (!on) { o.beam.setVisible(false); return; } o.box.x = o.x + (o.shake > T ? Math.round(Math.sin(T * 90) * o.hard) : 0); if (o.mend) { const k = clamp((o.mend - T) / 0.8, 0, 1); o.patch.setAlpha(k); if (!k) { o.mend = 0; o.patch.setVisible(false); } }
      const lit = o.hole ? 0.55 + 0.05 * Math.sin(t * 2 + o.i) + Math.max(0, 0.45 - (T - o.flash) * 0.5) : 0; if (T < FIN) o.beam.setVisible(lit > 0); o.beam.setAlpha(lit);
    }));
    P.thin.forEach(o => { if (!o.down) o.im.setVisible(seen(o.x, 12)); }); P.yardMen.forEach(f => f.im.setTexture(`wl_man${f.w}_${Math.sin(t * 2.4 + f.i * 1.9) > 0.1 ? 3 : 0}`));
    const wave = (q, base) => { const s = T - q, on = s > 0 && s < (T > FIN ? 9 : 1.2); return [on ? 3 : 0, base - (on ? Math.round(Math.abs(Math.sin(t * 8)) * 2) : 0)]; };
    P.folk.forEach(f => { const on = seen(f.x, 16); f.im.setVisible(on); if (!on) return; const [st, y] = wave(f.cheer, f.y + 2); f.im.setTexture(`wl_man${f.k}_${st}`).setY(y); });
    P.glows.forEach((o, i) => { const on = seen(o.x, 14); o.g.setVisible(on); if (!on) return; if (o.what === 'spark') o.g.setTexture('wl_spark' + Math.floor(t * 7) % 2); else o.g.setAlpha(0.85 + 0.15 * Math.sin(t * 9 + i * 2)); });
    P.tops.forEach(o => { o.im.y = TOP + 18 - (Math.sin(t * 1.3 + o.i * 2) > 0.8 ? 1 : 0); });
    P.guests.forEach(g => { const s = T - g.t, on = s > OUT[0] && seen(g.o.x, 60), k = clamp((s - OUT[0]) / OUT[1], 0, 1); g.im.setVisible(on); if (!on) return; const side = clamp((s - OUT[0] - 0.35) / 0.7, 0, 1), y = FOOT + 1 + ease(k) * 6, hi = s > 1.6 && s < 3.2; g.im.setPosition(Math.round(g.o.x + g.side * ease(side) * 37), Math.round(y) + 1).setTexture(`wl_man${g.w}_${k < 1 ? 1 + Math.floor(s * 7) % 2 : hi || T > FIN ? 3 : 0}`); g.im.sy = y; });
    // a small car from the East drives past behind the Wall now and then: look through the gaps
    const r = (t * 0.075) % 1; P.car.setVisible(r < 0.6 && T < FIN + 9).setPosition(Math.round(cam - 60 + r / 0.6 * 600), 163); if (P.above) P.above.forEach(o => { o.im.y = TOP + 2 - Math.round(Math.abs(Math.sin(t * 5 + o.i)) * 3); });
    const snow = T > SNOW; if (snow || P.flakes[0].visible) P.flakes.forEach((m, i) => { const v = 20 + (i % 5) * 5, y = (T - SNOW) * v - (i * 53) % 190; m.setVisible(snow && y > 0); if (snow) m.setPosition(cam + ((i * 97 + Math.sin(t * 0.8 + i) * 9) % 480 + 480) % 480, 40 + y % 212); }); void dt;
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
