// Lantern Dragons (chapter 20). A lantern festival at night. Everybody leads a paper
// dragon, a hero at the head and dancers on poles behind. The name on the plank fits one
// of four big lanterns: run the dragon's head to it. A right lantern joins the tail, so
// the dragon grows; long dragons are living walls, and SPACE leaps over them.
//
// Each half of the round asks three names, and all their answers hang there the whole half
// (the fourth lantern has an answer nobody needs), so the right one is always there for everyone. In the middle of a half the lanterns
// change places; at half time four new ones come. All of it on the shared clock P.t.
//
// A dragon remembers where its head went (its trail) and every part of the body follows
// that line. Each screen lays the trail of every dragon itself, from where the heads go,
// so only the head and the length are sent. A head decides for itself when it runs into
// somebody; it never blocks for good: after a bump it may walk through for a moment.
import { GOLD, GOOD, BAD, CREAM, INK, vec } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { dirOf } from '../../core/heroanim.js';
import { CLASS_ORDER } from '../../config.js';
import { farTex, squareTex, coverTex, branchTex, dragonTex, crewTex, folkTex, propTex, iconTex, pageTex, bodyFrame, headFrame, tailFrame, lift, TEAM, SPOTS, FIELD, STAGE, WW, CAM, DIRS } from './dragon-art.js';

const TIME = 94, NEED = 1, SPEED = 132;
// which lanterns hang there: from, to, half. In between they are on the move.
const TURNS = [[0, 21, 0], [23.4, 44, 0], [48, 69, 1], [71.2, TIME + 9, 1]];
const GAP = 20, SEG = 5, START = 2, MOST = 10, HIGH = 32;               // between dancers, between body parts, dancers at first and at most, how high the poles are
const STEP = 2, KEEP = 150;                                             // the trail: one point every 2 steps
const LEAP = 0.56, POP = [32], WARN = 3, RUN = 1.7;                 // the firecrackers: when, how long they are announced, how long they take
// One more plain line for each name, for somebody who never heard of any of this. From the textbook, chapter 20.3.
const MORE = {
  Kangxi: 'He ruled China around 1700, when it was strong and rich.',
  Compradors: 'They grew rich by linking China with traders from abroad.',
  'Lin Zexu': 'Opium is a drug that ruined many lives. The British sold it, and answered him with war.',
  'Hong Xiuquan': 'These rebels fought the emperor. Very many people died.',
  Nanjing: 'They were rebels against the emperor. Nearly 100,000 died as they were crushed.',
  'Zeng Guofan': 'The Taipings were rebels against the emperor.',
  'Self-strengthening': 'The idea: learn from Europe, so that China can stand up to it.',
  Cixi: 'She held the real power behind the throne.',
  Boxers: 'Armies from abroad crushed them by 1901.',
  Triads: 'They met in secret and started many local risings.',
  'Sun Yat-sen': 'He also wanted to help poor farmers and workers.',
  Puyi: 'After him China became a republic, a country without an emperor.',
  'Liang Qichao': 'He wanted China to learn from other nations and grow strong.',
};
const EARLY = ['Kangxi', 'Compradors', 'Lin Zexu', 'Hong Xiuquan', 'Nanjing', 'Zeng Guofan'], ALWAYS = ['Lin Zexu', 'Hong Xiuquan', 'Boxers'];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const turnAt = t => TURNS.findIndex(([a, b]) => t >= a && t < b);   // -1 while the lanterns are on the move
const halfAt = t => (t < TURNS[1][1] ? 0 : 1);

// ---------- the trail ----------
function lay(p, x, y, z) {                                               // forget everything and lie straight behind the head
  const v = vec(p.dir); p.tr = new Float32Array(KEEP * 3); p.ti = 0; p.lx = x; p.ly = y;
  for (let i = 0; i < KEEP; i++) p.tr.set([x - v[0] * (KEEP - 1 - i) * STEP, y - v[1] * (KEEP - 1 - i) * STEP, z], i * 3);
}
function follow(p) {
  let dx = p.x - p.lx, dy = p.y - p.ly, d = Math.hypot(dx, dy);
  for (let n = 0; d >= STEP && n < KEEP; n++) { p.lx += dx / d * STEP; p.ly += dy / d * STEP; p.tr[p.ti * 3] = p.lx; p.tr[p.ti * 3 + 1] = p.ly; p.tr[p.ti * 3 + 2] = p.z; p.ti = (p.ti + 1) % KEEP; dx = p.x - p.lx; dy = p.y - p.ly; d = Math.hypot(dx, dy); }
}
// The place d behind the head, into out: [x, y, z]
const O = [0, 0, 0], A = [0, 0, 0], B = [0, 0, 0];
export function behind(p, d, out = O) {
  const d0 = Math.hypot(p.x - p.lx, p.y - p.ly);
  if (d <= d0) { const k = d0 ? d / d0 : 0; out[0] = p.x + (p.lx - p.x) * k; out[1] = p.y + (p.ly - p.y) * k; out[2] = p.z; return out; }
  const q = Math.min(KEEP - 2, (d - d0) / STEP), i = Math.floor(q), f = q - i, a = ((p.ti - 1 - i + KEEP * 2) % KEEP) * 3, b = ((p.ti - 2 - i + KEEP * 2) % KEEP) * 3, t = p.tr;
  out[0] = t[a] + (t[b] - t[a]) * f; out[1] = t[a + 1] + (t[b + 1] - t[a + 1]) * f; out[2] = t[a + 2] + (t[b + 2] - t[a + 2]) * f; return out;
}
export const long = p => p.len * GAP + 6;

export const dragon = {
  id: 'dragon', name: 'Lantern Dragons', line: 'Lead your dragon to the lantern that fits the name',
  how: [['Arrows', 'Run. Your dragon follows you, and grows'], ['SPACE', 'Leap over the other dragons']],
  rivals: 1, ownGoal: true, endWord: 'What a night!',
  goal: { text: 'more right than wrong (glowing lanterns are practice)' },
  quietNames: true,
  sky: S => { propTex(S); folkTex(S); return coverTex(S); },
  // the dragons take a moment to paint: with the first story pages
  picture(S, i) { if (i === 0) crewTex(S); if (i === 1) dragonTex(S); return pageTex(S, i); },

  build(P) {
    const S = P.S, img = (key, x, y, ox = 0.5, oy = 0.5) => S.add.image(x, y, key).setOrigin(ox, oy), box = () => S.add.container(0, 0);
    propTex(S); folkTex(S); crewTex(S); dragonTex(S);
    P.farBox = box(); P.farBox.add(img(farTex(S), 0, 0, 0, 0)); P.floor.add(P.farBox);
    P.skylamps = Array.from({ length: 16 }, (_, i) => { const m = img('dr_skylamp', 0, 0).setScale(i % 3 ? 0.5 : 1).setAlpha(i % 3 ? 0.75 : 0.95); P.farBox.add(m); return m; });
    P.sparks = Array.from({ length: 48 }, () => { const m = img('pt_px', 0, 0).setBlendMode('ADD').setVisible(false); P.farBox.add(m); return { m, t: 0 }; });
    P.floor.add(img(squareTex(S), 0, 0, 0, 0));
    P.mist = S.add.tileSprite(0, 98, WW, 26, 'dr_mist').setOrigin(0).setAlpha(0.55); P.water = S.add.tileSprite(0, 224, WW, 46, 'dr_water').setOrigin(0).setAlpha(0.8); P.floor.add([P.water, P.mist]);
    P.lotus = Array.from({ length: 13 }, (_, i) => { const m = img('dr_lotus', 0, 0); P.floor.add(m); return m; });
    P.steam = Array.from({ length: 5 }, () => { const m = img('dr_steam', 0, 0); P.floor.add(m); return m; });
    P.string = Array.from({ length: 56 }, (_, i) => { const m = img('dr_cracker', FIELD.x0 + 4 + i * 8, 0).setVisible(false); P.floor.add(m); return m; });
    // people around the square
    P.folk = [[1, 36, 113], [3, 60, 110], [6, 152, 112], [0, 168, 113], [4, 210, 111], [2, 222, 113], [7, 286, 111], [5, 300, 113], [6, 338, 112], [3, 350, 110], [1, 436, 112], [2, 448, 114], [5, 19, 182], [2, 10, 192], [0, 487, 190], [4, 495, 200]].map(([f, x, y], i) => { const m = img('dr_folk', x, y - lift(x, Math.min(y, 130)) + 5, 0.5, 1).setFrame(f).setFlipX(x > 240); m.sy = i < 12 ? 0 : y; (i < 12 ? P.floor : P.actors).add(m); return { m, y: m.y, i, hop: 0 }; });

    // The names go in the order of history: the first half has the great days, opium and the Taipings, the second the last emperors.
    // The three gravest are asked in every round.
    const deal = early => { const all = mix(P.facts.pairs.filter(q => EARLY.includes(q.a) === early), P.rnd); return [...all.filter(q => ALWAYS.includes(q.a)), ...all.filter(q => !ALWAYS.includes(q.a))].slice(0, 4); };
    P.sets = [deal(true), deal(false)];
    // hung[turn][spot]: which name's lantern hangs there. After a change nothing hangs where it was.
    P.hung = []; [0, 0, 1, 1].forEach((h, i) => { let a = mix(P.sets[h], P.rnd); if (i % 2) { const old = P.hung[i - 1], k = 1 + Math.floor(P.rnd() * 3); a = old.map((_, j) => old[(j + k) % 4]); } P.hung.push(a); });
    P.pops = POP.map(t => ({ t, y: 152 + P.rnd() * 34 }));

    P.boats = SPOTS.map(s => { const m = img(s.boat ? 'dr_boat' : 'dr_wire', s.bx, s.boat ? s.by + 17 : s.by - 23); P.floor.add(m); return m; });
    P.rings = SPOTS.map(s => { const m = img('dr_ring', s.x, s.y - lift(s.x, s.y)); P.floor.add(m); return m; });
    P.dim = S.add.rectangle(0, 0, WW + 40, 270, 0x0a0c30).setOrigin(0).setAlpha(0); P.signs.add(P.dim); P.quiet = -9;
    P.arms = [img(branchTex(S), 0, 34, 0, 0), img(branchTex(S), 0, 34, 1, 0).setFlipX(true)]; P.signs.add(P.arms);
    // one lantern for each answer of the half; it flies from spot to spot
    const halos = box(); P.signs.add(halos);                              // all glows together, so the graphics card draws them in one go
    P.lamps = [0, 1, 2, 3].map(i => {
      const o = { i, flash: -9, off: -9 }; o.halo = img('dr_halo', 0, 0).setBlendMode('ADD').setAlpha(0.35); o.box = img('dr_box', 0, 0); o.pic = img(iconTex(S, P.sets[0][i].a), -37, 0); iconTex(S, P.sets[1][i].a); o.t = P.text(14, 0, '', 14, INK);
      o.c = S.add.container(0, 0, [o.box, o.pic, o.t]); halos.add(o.halo); P.signs.add(o.c); o.mark = img('dr_arrow', 0, 0).setVisible(false); P.signs.add(o.mark); return o;
    });
    this.fill(P, 0);
    P.note = S.add.container(WW / 2, 231, [S.add.image(0, 0, 'dr_note'), P.text(0, 0, '', 12, INK)]).setVisible(false); P.signs.add(P.note);
    P.flakes = Array.from({ length: 26 }, (_, i) => { const m = img('pt_px', 0, 0).setTint(i % 3 ? 0xcfdcff : 0xffd8e4).setAlpha(0.7).setScale(i % 4 ? 0.5 : 1); P.signs.add(m); return m; });
    
    P.flash = S.add.image(0, 0, 'dr_pool').setBlendMode('ADD').setScale(4, 3).setVisible(false); P.fx.add(P.flash);

    // colors go with the heroes; two of the same hero still get two colors
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [150, 218, 286, 354][i], y: 176, dir: 2, team: used[i], len: START, lit: 0, right: 0, wrong: 0, miss: 0, lock: 0, leap: 0, hop: 0, free: 3, sore: 0, face: 4, wave: 0, cheer: 0, read: 0, shut: -1 });
      p.pace = 0.8 + P.rnd() * 0.05; p.skill = 0.7; lay(p, p.x, p.y, 0);
      p.decks = P.sets.map(s => new Deck(s.slice(0, 3), P.rnd, 3));
      const add = (key, f = 0, sort = P.actors) => { const m = S.add.image(0, 0, key, f).setVisible(false); sort.add(m); return m; };
      p.pools = Array.from({ length: 6 }, () => add('dr_pool', 0, P.shadows).setBlendMode('ADD').setTint(TEAM[p.team].glow).setAlpha(0.42));
      p.crew = Array.from({ length: MOST }, () => add('dr_crew').setOrigin(0.5, 44 / 46)); p.body = Array.from({ length: MOST * GAP / SEG }, () => add('dr_body').setOrigin(0.5, 15 / 26));
      p.lights = Array.from({ length: MOST }, () => add('dr_tiny1')); p.head = add('dr_head').setOrigin(0.5, 30 / 54); p.tail = add('dr_tail').setOrigin(0.5, 21 / 38);
    });

    P.mine0 = img('dr_me', 0, 0); P.shadows.add(P.mine0); P.runners = []; P.half = 0; P.turn = 0; P.passText.setText('Right 0\nWrong 0').setLineSpacing(-3).setY(12);
    P.sky.setVisible(false);                                             // nobody can see it behind the town; it comes back for the last screen
  },

  // Writes the four answers of one half on the lanterns.
  fill(P, h) { P.lamps.forEach((o, i) => { o.item = P.sets[h][i]; o.pic.setTexture(iconTex(P.S, o.item.a)); o.t.setText(o.item.b); P.fit(o.t, 68, 27, 14); }); },
  spotOf: (P, item, turn) => P.hung[turn].indexOf(item),

  step(P, dt) {
    const left = TIME - P.t, me = P.me, turn = turnAt(P.t), t = P.t;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (P.half === 0 && halfAt(t) === 1) { P.half = 1; P.players.forEach(p => { p.q = null; }); P.shout('New lanterns!'); sfx.play('drum'); this.tellAll(P, 'New names now, from the last years of the emperors. Have a look around!', '#5a3a7a', 3.6); }
    if (P.half === 1 && t > TURNS[1][1] + 1.7 && !P.filled) { P.filled = true; this.fill(P, 1); sfx.play('find'); }
    if (turn !== P.turn) { if (turn < 0 && P.half === 0 || turn < 0 && t > 60) { sfx.play('whoosh'); this.tellAll(P, 'The lanterns change places!', '#5a3a7a', 2.2); } P.players.forEach(p => { if (turn >= 0 && P.owns(p)) p.shut = SPOTS.findIndex(s => this.at(p, s)); }); P.turn = turn; }
    this.crackers(P); this.words(P, turn);
    const n = me.right * 100 + me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`Right ${me.right}\nWrong ${me.wrong}`).setColor(me.right - me.wrong >= NEED ? GOOD : GOLD); }
  },

  words(P, turn) {
    const me = P.me;
    if (P.note.visible && P.t > P.noteT) P.note.setVisible(false);
    if (me.q) P.ask(me.hint ? 'New name, just for practice: go to the glowing lantern' : 'Which lantern fits this name?', me.q.a, me.hint ? GOLD : CREAM);
    else if (turn < 0) P.ask('Wait a moment', P.t > TURNS[1][1] && P.t < TURNS[2][0] ? 'New lanterns are coming' : 'The lanterns change places', GOLD);
  },
  tellAll(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 230, 34, 13); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },

  // ---------- moving ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt; if (p.hop > 0) p.hop -= dt;
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    const sp = SPEED * (p.bot ? p.pace : 1);
    if (p.leap > 0) { p.leap = Math.max(0, p.leap - dt); const v = vec(p.dir), k = sp * 1.45; p.vx = v[0] * k; p.vy = v[1] * k; p.z = Math.sin((1 - p.leap / LEAP) * Math.PI) * 27; }
    else { const k = 1 - Math.exp(-15 * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k; if (m) p.dir = dirOf(ix, iy); p.z = p.hop > 0 ? Math.sin(p.hop / 0.4 * Math.PI) * 9 : 0; }
    const kb = Math.exp(-7 * dt); p.kx *= kb; p.ky *= kb;
    p.x = clamp(p.x + (p.vx + p.kx) * dt, FIELD.x0, FIELD.x1); p.y = clamp(p.y + (p.vy + p.ky) * dt, FIELD.y0, FIELD.y1);
    p.mv = (m > 0 || p.leap > 0) && Math.hypot(p.vx, p.vy) > 20;
  },
  act(P, p) {
    if (p.cool > 0 || p.leap > 0) return;
    p.leap = LEAP; p.cool = LEAP + 0.3; if (p.me) sfx.play('whoosh'); P.puff(p.x, p.y - lift(p.x, p.y), 0xcfd8ff, 5, 40, 'pt_puff', 0.35, 0);
  },
  // Does the head of p run into another dragon? Bodies in the air may be passed under.
  meets(P, p) {
    for (const o of P.players) {
      if (o === p || o.gone) continue; const L = long(o); if (Math.abs(o.x - p.x) > L + 12 || Math.abs(o.y - p.y) > L + 12) continue;
      for (let d = 0; d < L; d += 6) { behind(o, d); if (O[2] < 8 && Math.hypot(O[0] - p.x, (O[1] - p.y) * 1.3) < 11) return o; }
    }
    return null;
  },
  bump(P, p, o) {
    const dx = p.x - O[0], dy = p.y - O[1], d = Math.hypot(dx, dy) || 1;
    p.kx = dx / d * 95; p.ky = dy / d * 80; p.vx = p.vy = 0; p.stun = 0.4; p.hop = 0.4; p.free = P.t + 1.9;
    P.tell(p, 'b', o.id); this.bumped(P, p, o);
  },
  bumped(P, p, o) {
    P.puff(p.x, p.y - 26, 0xfff2b0, p.me || o.me ? 7 : 3, 70, 'pt_star', 0.35, 0); if (p.me) { P.float(p.x, p.y - 58, 'Oops!', CREAM, 13); sfx.play('hit'); }
    if (P.owns(o) && P.t > o.sore && o.leap <= 0) { o.sore = P.t + 6; o.hop = 0.4; o.stun = Math.max(o.stun, 0.22); }
  },

  // ---------- each player ----------
  at: (p, s) => Math.hypot((p.x - s.x) / 24, (p.y - s.y) / 14) < 1,
  mine(P, p, dt) {
    if (p.leap <= 0 && P.t > p.free) { const o = this.meets(P, p); if (o) this.bump(P, p, o); }
    const turn = turnAt(P.t);
    if (!p.q && P.t >= p.lock && turn >= 0) this.deal(P, p, TURNS[turn][2]);
    if (p.shut >= 0 && !this.at(p, SPOTS[p.shut])) p.shut = -1;
    if (p.q && turn >= 0) { const i = SPOTS.findIndex((s, k) => k !== p.shut && this.at(p, s)); if (i >= 0) this.take(P, p, i, turn); }
  },
  // The next name.
  deal(P, p, half) {
    const c = p.decks[half].next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.5 + Math.random() * 1.5; p.goal = null;
    if (p.me && P.note) P.note.setVisible(false);                         // one thing to read at a time
  },
  take(P, p, i, turn) {
    const q = p.q, ok = P.hung[turn][i] === q, hint = p.hint, deck = p.decks[TURNS[turn][2]];
    deck.answer(ok); p.q = null; p.shut = i;
    if (ok) { p.score += hint ? 5 : 10; p.miss = 0; if (!hint) p.right++; if (p.len < MOST) { if (p.len >= START) p.lit |= (q.solemn ? 2 : 1) << ((p.len - START) * 2); p.len++; } }
    else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong;
    p.lock = P.t + (ok ? 1.9 : Math.min(4.6, 2.2 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) {
      if (ok && q.solemn) P.quiet = P.t + 3.6;
      P.ask('', (ok ? (q.solemn ? 'Right. ' : 'Yes! ') : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.tellAll(P, q.why + ' ' + (MORE[q.a] || ''), ok ? '#1f5a34' : '#8a2434', 5.4);
      sfx.play(ok ? (q.solemn ? 'select' : 'treasure') : 'bad'); if (!ok) P.remember(q.why);
    }
    P.tell(p, 'a', i, ok ? 1 : 0, hint ? 1 : 0, q.solemn ? 1 : 0); this.show(P, p, i, ok, hint, q.solemn);
    if (!ok) this.lose(P, p);
  },
  // The last dancer runs off with his piece of the tail.
  lose(P, p) {
    if (p.len <= 1) return; behind(p, p.len * GAP); const m = P.S.add.image(O[0], O[1], 'dr_crew', p.team * 8).setOrigin(0.5, 44 / 46); P.actors.add(m); P.runners.push({ m, x: O[0], y: O[1], v: O[0] < WW / 2 ? -150 : 150, t: 0, team: p.team });
    p.len--; if (p.len >= START) p.lit &= ~(3 << ((p.len - START) * 2));
  },
  // solemn: no fireworks and no cheering, only the points, and the square grows dim and still
  show(P, p, i, ok, hint, solemn) {
    const s = SPOTS[i], o = P.lamps.find(l => l.item === P.hung[Math.max(0, turnAt(P.t))][i]), calm = P.t < P.quiet;
    if (o && p.me) o[ok ? 'flash' : 'off'] = P.t;      // only for my own answers: what is wrong for a rival may be right for me
    if (!ok) { P.puff(s.bx, s.by, 0x8a84a8, p.me ? 7 : 3, 46, 'pt_puff', 0.5, 0); return; }
    P.float(clamp(s.bx, 60, 440), s.y - 40, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); if (solemn || calm) return;
    p.cheer = P.t + 1.2; P.puff(s.bx, s.by, TEAM[p.team].glow, p.me ? 8 : 3, 110, 'pt_star', 0.8, 90);
    if (p.me) { this.rocket(P, s.x < WW / 2 ? 46 + Math.random() * 40 : 410 + Math.random() * 50, 26 + Math.random() * 22, TEAM[p.team].glow); }
  },
  rocket(P, x, y, col) { let n = 0; for (const k of P.sparks) { if (k.t > 0) continue; const a = n / 24 * 6.283, v = n % 2 ? 34 : 20; Object.assign(k, { t: 1.5, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85 }); k.m.setTint(n % 2 ? col : 0xfff0b0).setVisible(true); if (++n > 23) break; } },
  event(P, p, type, a) {
    if (type === 'a') { this.show(P, p, a[0], !!a[1], !!a[2], !!a[3]); if (!a[1] && p.len > 1) { const n = p.len, l = p.lit; this.lose(P, p); p.len = n; p.lit = l; } }
    else if (type === 'b') { const o = P.players.find(q => q.id === a[0]); if (o) this.bumped(P, p, o); }
  },
  pack: p => [p.len, p.lit, p.right, p.wrong],
  unpack(P, p, [len, lit, r, w]) { if (!len) return; p.len = len; p.lit = lit; p.right = r; p.wrong = w; },

  // ---------- the firecrackers: the one surprise ----------
  popY: (c, x) => c.y + Math.sin(x * 0.03) * 6,
  crackers(P) {
    let on = null; for (const c of P.pops) { const k = P.t - c.t; if (k > -WARN && k < RUN + 0.2) on = c; }
    if (!on) { if (P.popping) { P.popping = null; P.string.forEach(m => m.setVisible(false)); } return; }
    const k = P.t - on.t, front = FIELD.x0 + clamp(k / RUN, 0, 1) * (FIELD.x1 - FIELD.x0);
    if (P.popping !== on) { P.popping = on; P.string.forEach(m => { m.setVisible(true).setY(this.popY(on, m.x) - lift(m.x, this.popY(on, m.x))); }); P.shout('Firecrackers!', '#ffb45a'); sfx.play('alert'); this.tellAll(P, 'A string of firecrackers! Keep your hero off the red line.', '#8a2434', WARN); }
    if (k < 0) { const lit = Math.floor(P.t * 6) % 2; P.string.forEach(m => m.setTint(lit ? 0xffffff : 0xff9a7a)); if (Math.random() < 0.5) P.puff(FIELD.x0, this.popY(on, FIELD.x0), 0xffe48a, 1, 40, 'pt_px', 0.4, 40); return; }
    P.string.forEach(m => { if (m.visible && m.x < front) { m.setVisible(false); if (m.x % 16 < 8) P.puff(m.x, m.y - 3, m.x % 3 ? 0xffd25a : 0xff6a4a, 2, 70, 'pt_star', 0.3, 60); if (m.x % 32 < 8) sfx.play('tick'); } });
    for (const p of P.players) if (P.owns(p) && p.z < 7 && Math.abs(p.x - front) < 15 && Math.abs(p.y - this.popY(on, p.x)) < 9 && p.popped !== on) { p.popped = on; p.hop = 0.4; p.stun = 0.55; p.vx = p.vy = 0; p.ky = p.y < this.popY(on, p.x) ? -110 : 110; p.free = Math.max(p.free, P.t + 1.4); if (p.me) { sfx.play('hit'); P.float(p.x, p.y - 56, 'Pop!', GOLD, 14); } }
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const S = P.S, t = P.t + 9, now = P.t, cam = clamp(CAM / 2 + (P.me.x - WW / 2) / 200 * CAM / 2, 0, CAM);
    P.camX += (cam - P.camX) * Math.min(1, dt * 4); P.farBox.x = Math.round(P.camX * 0.7); P.arms[0].x = Math.round(P.camX * 0.2) - 4; P.arms[1].x = 480 + Math.round(P.camX * 0.2) + 4;
    const calm = now < P.quiet; P.dim.setAlpha(P.dim.alpha + ((calm ? 0.34 : 0) - P.dim.alpha) * Math.min(1, dt * 3));
    for (const p of P.players) this.paint(P, p, dt, t);
    this.hang(P, t);
    // everything that only moves to be beautiful
    P.skylamps.forEach((m, i) => { const k = (t * (0.012 + i % 3 * 0.004) + i * 0.137) % 1; m.setPosition(20 + (i * 83) % 470 + Math.sin(t * 0.4 + i) * 6, 96 - k * 104); });
    P.lotus.forEach((m, i) => { const x = ((i * 47 + t * (2.4 + i % 3)) % (WW + 40)) - 20; m.setPosition(Math.round(x), 228 + (i * 7) % 24 + Math.round(Math.sin(t * 1.3 + i * 2) * 1)); });
    P.steam.forEach((m, i) => { const k = (t * 0.35 + i / 5) % 1; m.setPosition(6 + i % 2 * 14 + Math.sin(t + i * 2) * 3, 128 - k * 30).setAlpha(Math.sin(k * 3.14)).setScale(0.6 + k); });
    P.flakes.forEach((m, i) => { const v = 7 + i % 5 * 3; m.setPosition((i * 71 + t * v * 0.5 + Math.sin(t * 0.8 + i) * 8) % WW, 44 + (i * 37 + t * v) % 180); });
    P.water.tilePositionX = t * 5; P.water.tilePositionY = Math.sin(t * 0.7) * 2; P.mist.tilePositionX = t * 4;
    for (const f of P.folk) { f.hop = Math.max(0, f.hop - dt); f.m.setY(f.y - (f.hop && f.hop < 1 ? Math.abs(Math.sin(f.hop * 9.4)) * 5 : Math.sin(t * 2 + f.i * 2) > 0.8 ? 1 : 0)); }
    for (const k of P.sparks) if (k.t > 0) { k.t -= dt; k.vx *= 1 - dt * 1.4; k.vy = k.vy * (1 - dt * 1.4) + 12 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.m.setPosition(k.x, k.y).setAlpha(clamp(k.t, 0, 1)); if (k.t <= 0) k.m.setVisible(false); }
    for (let i = P.runners.length - 1; i >= 0; i--) { const r = P.runners[i]; r.t += dt; r.x += r.v * dt; r.m.setFrame(r.team * 8 + Math.floor(r.t * 9) % 2).setFlipX(r.v < 0).setPosition(Math.round(r.x), Math.round(r.y - lift(r.x, r.y))).setAlpha(clamp(1.6 - r.t, 0, 1)); r.m.sy = r.y; if (r.t > 1.6) { r.m.destroy(); P.runners.splice(i, 1); } }
  },

  // The four big lanterns: hanging still, flying to a new place, or going up at half time while new ones come down.
  hang(P, t) {
    const now = Math.max(0, P.t), turn = turnAt(now), me = P.me, ease = k => k * k * (3 - 2 * k);
    P.lamps.forEach((o, i) => {
      let x, y, s;
      if (turn >= 0) { s = P.hung[turn].indexOf(o.item); if (s < 0) return; x = SPOTS[s].bx; y = SPOTS[s].by; }
      else {
        const n = TURNS.findIndex(q => now < q[0]), a0 = TURNS[n - 1][1], k = clamp((now - a0) / (TURNS[n][0] - a0 - 0.3), 0, 1);
        if (n === 2) { const h = P.filled ? 2 : 1, q = SPOTS[P.hung[h].indexOf(o.item)]; if (!q) return; const g = P.filled ? ease(clamp(k * 2 - 1, 0, 1)) : 1 - ease(clamp(k * 2.2, 0, 1)); x = q.bx; y = q.boat ? q.by + (1 - g) * 70 : q.by - (1 - g) * 130; }
        else { const a = SPOTS[P.hung[n - 1].indexOf(o.item)], b = SPOTS[P.hung[n].indexOf(o.item)], e = ease(k); x = a.bx + (b.bx - a.bx) * e; y = a.by + (b.by - a.by) * e - Math.sin(k * Math.PI) * 26; }
      }
      y += Math.sin(t * 1.4 + i * 2) * 1.2; o.c.setPosition(Math.round(x), Math.round(y)); o.halo.setPosition(o.c.x, o.c.y);
      const tip = !!(me.q && me.hint && turn >= 0 && o.item === me.q), pulse = 0.5 + 0.5 * Math.sin(t * 5), lit = P.t - o.flash < 0.9, off = P.t - o.off < 1.3, near = turn >= 0 && Math.hypot(me.x - SPOTS[s].x, (me.y - SPOTS[s].y) * 1.5) < 62 && me.q;
      o.box.setTexture(off ? 'dr_boxoff' : lit || tip && pulse > 0.4 || near ? 'dr_boxon' : 'dr_box'); o.halo.setAlpha(off ? 0 : lit ? 1 : tip ? 0.6 + 0.4 * pulse : near ? 0.6 : 0.3); o.c.setScale(lit ? 1.06 : 1); if (o.dark !== off) { o.dark = off; o.t.setColor(off ? '#d8d0e8' : INK); }
      o.mark.setVisible(tip); if (tip) { const q = SPOTS[s]; o.mark.setPosition(q.x, q.y - lift(q.x, q.y) - 6 - pulse * 6); }
    });
    P.rings.forEach((m, s) => { const tip = turn >= 0 && me.q && me.hint && P.hung[turn][s] === me.q; m.setVisible(turn >= 0).setAlpha(tip ? 0.7 + 0.3 * Math.sin(t * 5) : 0.5); });
    P.boats.forEach((m, s) => { if (SPOTS[s].boat) m.setY(SPOTS[s].by + 17 + Math.sin(t * 1.4 + s) * 0.8); });
  },

  // One dragon: the pool of light under it, the dancers, the body, and the head over the hero.
  paint(P, p, dt, t) {
    const all = [p.head, p.tail, ...p.pools, ...p.crew, ...p.body, ...p.lights];
    if (p.gone) { if (!p.hid) { p.hid = true; all.forEach(m => m.setVisible(false)); } return; }
    if (Math.hypot(p.x - p.lx, p.y - p.ly) > 120) lay(p, p.x, p.y, 0); follow(p);
    p.up = lift(p.x, p.y); if (p.mv) p.wave += dt;
    const w = p.wave * 7, fine = p.len - START, team = p.team, cheer = p.cheer > P.t, L = long(p), n = p.len * GAP / SEG;
    // which way each part looks, from the line it lies on
    const dirOn = d => { behind(p, Math.max(0, d - 5), A); behind(p, d + 5, B); const dx = A[0] - B[0], dy = (A[1] - B[1]) * 1.35; return Math.hypot(dx, dy) < 1 ? null : ((Math.round(Math.atan2(dy, dx) / 6.2832 * DIRS) % DIRS) + DIRS) % DIRS; };
    let last = p.face0 ?? 12;
    for (let i = 0; i < p.body.length; i++) {
      const m = p.body[i]; if (i >= n) { m.setVisible(false); continue; }
      const d = 9 + i * SEG, q = dirOn(d), r = q == null ? last : q; last = r; const x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2; behind(p, d);
      const bob = Math.sin(d * 0.085 - w) * 2.6, size = i > n - 5 ? 2 : i > n - 11 ? 1 : 0, glint = (d * 0.6 - t * 46) % 74; m.setFrame(bodyFrame(team, size, glint > -9 && glint <= 0 || cheer && (i + Math.floor(t * 12)) % 3 === 0, r));
      m.setPosition(Math.round(x), Math.round(y - lift(x, y) - HIGH - O[2] - bob)).setVisible(true); m.sy = y + 0.3;
    }
    for (let i = 0; i < p.crew.length; i++) {
      const m = p.crew[i], li = p.lights[i]; if (i >= p.len) { m.setVisible(false); li.setVisible(false); continue; }
      const d = (i + 1) * GAP, q = dirOn(d), r = q == null ? 12 : q; behind(p, d); const x = O[0], y = O[1], z = O[2], g = lift(x, y), back = r > 8 && r < 16, step = p.mv && Math.floor(p.wave * 8 + i * 0.5) % 2;
      m.setFrame((team * 2 + i % 2) * 4 + (back ? 2 : 0) + (step ? 1 : 0)).setFlipX(r > 4 && r < 12 !== (Math.floor(p.wave * 4 + i) % 2 === 1 && back)).setPosition(Math.round(x), Math.round(y - g - z)).setVisible(true); m.sy = y;
      const kind = i >= START ? (p.lit >> ((i - START) * 2)) & 3 : 0; li.setVisible(kind > 0); if (kind) { li.setTexture('dr_tiny' + kind).setPosition(Math.round(x), Math.round(y - g - z - HIGH - 12 - Math.sin(d * 0.085 - w) * 2.6)); li.sy = y + 0.6; }
    }
    for (let i = 0; i < p.pools.length; i++) { const m = p.pools[i], d = i * L / Math.max(2, Math.ceil(L / 38)); if (d > L) { m.setVisible(false); continue; } behind(p, d); m.setPosition(O[0], O[1] - lift(O[0], O[1]) + 2).setVisible(true); }
    { const d = n * SEG + 9, q = dirOn(d); behind(p, d); p.tail.setFrame(tailFrame(team, q == null ? last : q)).setPosition(Math.round(O[0]), Math.round(O[1] - lift(O[0], O[1]) - HIGH - O[2] - Math.sin(d * 0.085 - w) * 2.6)).setVisible(true); p.tail.sy = O[1] + 0.3; }
    // the head turns smoothly after the hero
    const want = p.dir * 2, turn = ((want - p.face + DIRS * 1.5) % DIRS) - DIRS / 2; p.face = (p.face + turn * Math.min(1, dt * 11) + DIRS) % DIRS; const f = Math.round(p.face) % DIRS, a = p.face / DIRS * 6.2832; p.face0 = f;
    p.head.setFrame(headFrame(team, cheer || p.leap > 0 || (t + p.i) % 5 < 0.5, f)).setPosition(Math.round(p.x + Math.cos(a) * 7), Math.round(p.y - p.up - p.z - HIGH - 6 + Math.sin(a) * 4 + (p.mv ? Math.sin(w * 1.3) * 1.5 : 0))).setVisible(true); p.head.sy = p.y + 0.8;
    if (p.y < 156) p.tag.setVisible(false);
    if (p.mark) { p.mark.y -= 31; P.mine0.setPosition(Math.round(p.x), Math.round(p.y - p.up)); if (p.y < 168 && P.t > 4) p.mark.setVisible(false); } p.tag.y -= 22;      // the arrow must not cover the words on a lantern
    // the longer the dragon, the more it sparkles
    if (fine > 2 && p.mv && Math.random() < dt * fine * 0.9) { behind(p, Math.random() * L); P.puff(O[0], O[1] - HIGH - 6, 0xffe9a0, 1, 14, 'pt_px', 0.7, 20); }
  },

  // ---------- rivals ----------
  bot(P, p) {
    const turn = turnAt(P.t), c = P.popping;
    if (c && P.t < c.t + RUN) { if (p.nerve !== c) { p.nerve = c; p.brave = Math.random() < 0.3; } const d = p.y - this.popY(c, p.x); if (!p.brave && P.t > c.t - 1.4 && Math.abs(d) < 14) { p.iy = d < 0 && p.y > FIELD.y0 + 3 || p.y > FIELD.y1 - 3 ? -1 : 1; return; } }
    if (turn < 0 || !p.q || P.t < p.read) return;
    if (p.goal == null || p.goalTurn !== turn) { if (p.goal == null) { const right = P.sets[TURNS[turn][2]].indexOf(p.q); p.goal = Math.random() < (p.hint ? 0.85 : p.skill) ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4; } p.goalTurn = turn; p.to = this.spotOf(P, P.sets[TURNS[turn][2]][p.goal], turn); }
    const s = SPOTS[p.to]; let dx = s.x - p.x, dy = s.y - p.y; if (p.shut === p.to) { dx = WW / 2 - p.x; dy = 165 - p.y; }
    // not through a wrong lantern on the way
    SPOTS.forEach((o, i) => { if (i === p.to) return; const u = p.x - o.x, w = (p.y - o.y) * 1.7, q = Math.hypot(u, w); if (q < 46) { dx += u / (q || 1) * (46 - q) * 4; dy += w / (q || 1) * (46 - q) * 4; } });
    const d = Math.hypot(dx, dy) || 1; p.ix = dx / d; p.iy = dy / d;
    // a tail in the way: most of the time they leap in time
    if (p.cool <= 0 && P.t > p.free && P.t > (p.look || 0)) { const x = p.x, y = p.y; p.x += p.ix * 24; p.y += p.iy * 24; const o = this.meets(P, p); p.x = x; p.y = y; if (o) { p.look = P.t + 0.5; if (Math.random() < 0.7) { p.dir = dirOf(p.ix, p.iy); this.act(P, p); } } }
  },

  over: P => P.t >= TIME,
  passed: (P, p) => { P.sky.setVisible(true); return p.right - p.wrong >= NEED; },
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
