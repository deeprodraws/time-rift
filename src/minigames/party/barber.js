// Peter's Beard Shop (chapter 14), for one player. You are the tsar's barber at the
// gate of his new city. Every customer brings one fact, shown at the top:
//   Peter Westernized it: Left, SPACE. Drive the shears through an enormous beard.
//   It stayed the old way: Right, SPACE. Wave the customer through, beard and all.
// History decides who wins: Peter puts up with three mistakes, and five right in
// a row win one back. Skill with the shears only costs or saves time, and earns points.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { FOLK, FINDS, GATE, cardTex, jobs, beardCells } from './barber-art.js';

const TIME = 95, NEED = 10, TEMPER = 4, CHARM = 5;         // seconds, people to serve, mistakes until Peter has had enough, right answers in a row to win one back
const CX = 214, CY = 109, LIP = 20;                        // the middle of the customer's face; the beard hangs from LIP below it
const PX = 341, PY = 253;                                  // Peter's boots
const CUT = 14, WIDE = 27, SPEED = 172;                    // how far the shears reach, and with SPACE; how fast they go
const REST = [112, 196];                                   // where the shears lie when nobody needs them
const SLOT = [100, 70, 40, 10];                            // the line, nearest first
const YELL = { cat: 'Mrrow!', bird: 'Squawk!', pie: 'Hot pie!', hog: 'Prickles!', samovar: 'Bonk!' }, SAFE = { cat: 'A cat! +10', bird: 'A bird! +10', pie: 'Lunch! +10', hog: 'A hedgehog! +10', samovar: 'My teapot! +10' };
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

export const barber = {
  id: 'barber', solo: true, name: "Peter's Beard Shop", line: 'Did Peter Westernize it, or did it stay the old way?',
  how: [['Left', 'Peter Westernized it: shave the beard off'], ['Right', 'Kept the old way: wave them through'], ['SPACE', 'Do it! In a shave, arrows drive the shears']],
  goal: { text: `serve ${NEED} people. ${TEMPER} mistakes and Peter fires you` },
  endWord: 'Time!',
  // the pictures are painted one after another behind the title card
  sky: S => { jobs(S).forEach((f, i) => S.time.delayedCall(60 + i * 45, f)); return cardTex(S); },

  build(P) {
    const S = P.S, img = (c, key, x, y, ox = 0.5, oy = 0.5, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); c.add(i); return i; };
    jobs(S).forEach(f => f());
    this.endWord = 'Time!'; P.sky.setTexture('brb_sky');
    P.me.hidden = true; P.me.x = -60; P.me.y = -60;
    // from far to near: river, street, gate, line, Peter, chair and customer, hair, shears
    P.sleigh = img(P.floor, 'brb_sleigh_0', -80, 152, 0, 1); P.sleighT = 0;
    img(P.floor, 'brb_street', GATE, 180); P.inside = S.add.container(0, 0); P.floor.add(P.inside);
    img(P.floor, 'brb_gate', GATE - 59, 30, 0, 0); P.gateBar = img(P.floor, 'brb_bar', GATE - 38, 196, 8 / 82, 0.5);
    P.flames = [[GATE - 47, 154], [GATE + 44, 154]].map(([x, y]) => img(P.floor, 'brb_flame_0', x, y, 0.5, 1));
    P.line = S.add.container(0, 0); P.floor.add(P.line); P.walk = S.add.container(0, 0); P.floor.add(P.walk);
    const pe = P.peter = { mood: 'calm', until: 0, hop: 0, cheer: 0, shake: 0, a: [0, 0], c: S.add.container(PX, PY) }; P.floor.add(pe.c);
    pe.armR = img(pe.c, 'brb_parm', 33, -134, 0.5, 10 / 74).setFlipX(true); pe.armL = S.add.container(-33, -134); pe.c.add(pe.armL); img(pe.armL, 'brb_cane', -1, 46, 0.5, 6 / 96); img(pe.armL, 'brb_parm', 0, 0, 0.5, 10 / 74);
    pe.body = img(pe.c, 'brb_peter', 0, 0, 0.5, 172 / 176); pe.head = img(pe.c, 'brb_phead', 0, -166, 0.5, 48 / 84, 'calm'); pe.pup = [-1, 1].map(s => img(pe.c, 'brb_ppup', s * 8, -168)); pe.c.bringToTop(pe.armL);
    img(P.floor, 'brb_table', 0, 170, 0, 0); P.chair = img(P.floor, 'brb_chair', CX, CY - 6, 0.5, 20 / 190);
    this.rig(P, img);
    // hair that has come down is stamped into one long picture, so a drift costs nothing
    P.drift = S.add.renderTexture(0, 184, 480, 86).setOrigin(0); P.floor.add(P.drift); P.high = new Float32Array(61);
    P.falls = Array.from({ length: 70 }, () => ({ im: img(P.actors, 'brb_pip', 0, 0).setVisible(false), on: false }));
    P.big = null; P.heap = img(P.actors, 'brb_heap', GATE - 14, 246, 0.5, 1).setVisible(false);
    // the shears
    const sh = P.sh = { x: REST[0], y: REST[1], a: 0.5, vx: 0, vy: 0, open: 0, cool: 0, c: S.add.container(...REST) }; P.fx.add(P.ring = S.add.image(0, 0, 'brb_brush').setVisible(false)); P.fx.add(P.wide = S.add.image(0, 0, 'brb_wide').setVisible(false)); P.fx.add(sh.c);
    sh.h = [1, -1].map(s => { const h = S.add.image(-24, 0, 'brb_shear').setOrigin(34 / 84, 12 / 30).setFlipY(s < 0); if (s < 0) h.setOrigin(34 / 84, 18 / 30); sh.c.add(h); return h; });
    // the two choices, always on screen
    P.signs2 = P.facts.bins.map((b, i) => { const c = S.add.container(i ? 414 : 66, 247), w = img(c, 'brb_sign_0', 0, 0), k = img(c, 'brb_key', i ? 54 : -54, -5, 0.5, 0.5, i ? 'r' : 'l'), a = P.text(i ? -6 : 8, -6, i ? 'Wave through' : 'Shave it off', 15, CREAM), t = P.text(0, 10, b, 13, GOLD); P.fit(t, 124, 16, 13); c.add([a, t]); P.signs.add(c); return { c, w, k, a, t, up: 0 }; });
    P.pips = Array.from({ length: NEED }, (_, i) => { const q = S.add.image(27 + (i % 5) * 12, i < 5 ? 25 : 37, 'brb_pip', 'off'); P.hud.add(q); return q; });
    P.hud.add(P.text(436, 25, "Peter's patience", 11, CREAM).setStroke('#120a18', 3)); P.tempers = Array.from({ length: TEMPER }, (_, i) => { const q = S.add.image(409 + i * 18, 38, 'brb_temper', 'on'); P.hud.add(q); return q; });
    P.tip = S.add.container(66, 72, [S.add.image(0, 0, plate(S, 116, 40, 'paper')), P.text(0, -11, 'Arrows: drive', 13, INK), P.text(0, 0, 'SPACE: wide snip', 13, INK), P.text(0, 11, 'Mind the nose!', 13, '#a83a3a')]).setVisible(false); P.signs.add(P.tip);
    P.snow = S.add.container(0, 0); P.view.addAt(P.snow, P.view.getIndex(P.hud)); P.flakes = Array.from({ length: 46 }, (_, i) => { const im = S.add.image(Math.random() * 480, Math.random() * 270, 'pt_px').setAlpha(0.45 + (i % 3) * 0.22).setScale(i % 3 === 2 ? 1 : 0.5); P.snow.add(im); return { im, v: 18 + (i % 3) * 15 + Math.random() * 8, s: Math.random() * 6 }; });
    P.gusts = Array.from({ length: 9 }, () => { const im = S.add.image(-100, 0, 'brb_gust').setAlpha(0); P.snow.add(im); return im; });
    Object.assign(P, { level: 0, temper: TEMPER, mode: 'enter', clock: 0, right: 0, wrong: 0, shaves: 0, noses: 0, asked: 0, wind: 0, windAt: null, stun: 0, side: null, gate: 0, deck: mix(P.facts.items, P.rnd), folk: [], finds: mix(FINDS, P.rnd), runAt: 4 + Math.floor(P.rnd() * 2), gustAt: 2 });
    while (P.folk.length < 60) { const m = mix(FOLK.map((_, i) => i), P.rnd); if (m[0] === P.folk[P.folk.length - 1]) m.reverse(); P.folk.push(...m); }
    P.queue = SLOT.map((x, i) => ({ who: P.folk[i], x, im: img(P.line, 'brb_line_' + P.folk[i], x, 214 + (i % 2) * 3, 0.5, 97 / 100), hop: 0, i })); P.queue.slice().reverse().forEach(q => P.line.bringToTop(q.im));
    this.wear(P, P.folk[0]); P.cu.c.setVisible(false);
  },

  // one customer, made of parts that change clothes for every new face
  rig(P, img) {
    const c = P.S.add.container(CX, CY), cu = P.cu = { c, x: CX, y: CY, s: 1, eyes: 'calm', mouth: 'flat', look: [0, 0], brow: 0, hop: 0 }; P.floor.add(c);
    cu.wigBack = null; cu.body = img(c, 'brb_old_0', 0, 38, 0.5, 14 / 172); cu.face = img(c, 'brb_face_0', 0, 0, 0.5, 52 / 118); cu.eye = img(c, 'brb_eyes', 0, -6, 0.5, 0.5, 'calm');
    cu.pup = [-1, 1].map(s => img(c, 'brb_pupil', s * 16, -6)); cu.br = [-1, 1].map(s => img(c, 'brb_brow_0', s * 16, -17).setFlipX(s > 0));
    const layer = () => { const q = P.S.add.container(0, LIP); c.add(q); return q; }, pool = (q, n) => Array.from({ length: n }, () => img(q, 'brb_beard_0', 0, 0).setVisible(false));
    cu.hold = [layer(), layer()]; cu.lips = img(c, 'brb_mouth', 0, 31, 0.5, 11 / 24, 'flat'); cu.hold.push(layer(), layer()); cu.pool = [pool(cu.hold[0], 80), pool(cu.hold[1], 80), pool(cu.hold[2], 24), pool(cu.hold[3], 24)];
    cu.nose = img(c, 'brb_nose_0', 0, 0, 0.5, 14 / 40); cu.hat = img(c, 'brb_hat_0', 0, -25, 0.5, 58 / 72); cu.wig = img(c, 'brb_wig_0', 0, 0, 0.5, 66 / 150).setVisible(false);
    cu.zone = img(c, 'brb_zone', 0, 0).setVisible(false); cu.find = img(c, 'brb_finds', 0, 0, 0.5, 0.5, 'cat').setVisible(false);
  },
  wear(P, who) {
    const cu = P.cu; Object.assign(cu, { who, x: CX, y: CY, s: 1, eyes: 'calm', mouth: 'flat', hop: 0, puff: 1, lag: 0, bare: false, west: false });
    cu.body.setTexture('brb_old_' + who); cu.face.setTexture('brb_face_' + who); cu.nose.setTexture('brb_nose_' + who).setScale(1); cu.hat.setTexture('brb_hat_' + who).setVisible(true).setPosition(0, -25).setAngle(0); cu.wig.setVisible(false); cu.br.forEach(b => b.setTexture('brb_brow_' + who)); cu.find.setVisible(false); cu.zone.setVisible(false); cu.c.setVisible(true).setAlpha(1).setScale(1).setAngle(0);
    cu.pool.flat().forEach(i => i.setVisible(false)); const n = [0, 0], key = 'brb_beard_' + who;
    cu.cells = beardCells(who).map(q => { const t = q.tache ? 1 : 0, k = n[t]++, [a, b] = [cu.pool[t * 2][k], cu.pool[t * 2 + 1][k]]; a.setTexture(key, 'b' + q.n).setVisible(true); b.setTexture(key, 'f' + q.n).setVisible(true); return { ...q, a, b, cut: false, jig: 0 }; }); cu.left = cu.all = cu.cells.length;
    this.hang(P, 0);
  },
  // every lock sways, the lower the more: from walking, from the wind, and from being tickled
  hang(P, dt) {
    const cu = P.cu, T = P.t + 9, g = cu.puff, s = Math.max(0, g - 1);
    for (const q of cu.cells) {
      if (q.cut) continue; const k = clamp((q.y + 6) / 90, 0, 1.2) * (q.tache ? 0.5 : 1); q.jig = Math.max(0, q.jig - dt);
      const x = q.ox * g + Math.sin(T * 1.8 + q.y * 0.03) * 1.6 * k + (P.wind * 30 + cu.lag) * k + (P.wind ? Math.sin(T * 17 + q.y * 0.12) * 2.6 * k * P.wind : 0) + (q.jig ? Math.sin(T * 60 + q.n) * 2 : 0), y = q.oy * (1 + s * 0.8) - P.wind * 9 * k + (q.jig ? Math.cos(T * 47 + q.n) * 1.5 : 0);
      q.a.setPosition(x, y).setScale(1 + s * 0.9); q.b.setPosition(x, y).setScale(1 + s * 0.9);
    }
  },

  // ---------- questions ----------
  next(P) {
    if (!P.deck.length) P.deck = mix(P.facts.items.filter(q => q !== P.fact), P.rnd);
    // never more than three of one kind in a row
    let k = 0; if (P.run >= 3) { k = P.deck.findIndex(q => q.b !== P.last); if (k < 0) k = 0; }
    P.fact = P.deck.splice(k, 1)[0]; P.run = P.fact.b === P.last ? P.run + 1 : 1; P.last = P.fact.b;
    P.mode = 'enter'; P.since = P.t; P.side = null; P.heap.setVisible(false); P.cu.shut = false;
    // the line moves up
    const who = P.folk[P.asked]; P.asked++; P.queue.forEach(q => { if (--q.i < 0) { q.i = 3; q.who = P.folk[P.asked + 3]; q.im.setTexture('brb_line_' + q.who); q.x = -28; P.line.sendToBack(q.im); } else q.hop = 0.5; });
    this.wear(P, who); P.cu.y = CY + 190; sfx.play('gulp');
  },
  side(P, i) { if (P.side === i || (P.mode !== 'pick' && P.mode !== 'enter')) return; P.side = i; P.signs2[i].up = 1; sfx.play('select'); if (P.side === 0 && P.mode === 'pick') sfx.play('crack'); },
  key(P, c) {
    if (P.mode === 'pick' || P.mode === 'enter') { if (c === 'ArrowLeft' || c === 'KeyA') { this.side(P, 0); return true; } if (c === 'ArrowRight' || c === 'KeyD') { this.side(P, 1); return true; } }
    return false;
  },
  act(P) {
    if (P.mode === 'shave') { this.snip(P); return; }
    if ((P.mode === 'oops' && P.t - P.since > 1.7) || (P.mode === 'wave' && P.t - P.since > 1)) { this.next(P); return; }
    if (P.mode !== 'pick' || P.t - P.since < 0.15) return;
    if (P.side == null) { P.signs2.forEach(s => { s.up = 1; }); sfx.play('tick'); return; }
    const s = P.side, me = P.me; P.since = P.t;
    if (s !== P.fact.b) { this.oops(P, s); return; }
    P.right++; me.streak++; me.score += 20 + Math.min(20, (me.streak - 1) * 4); sfx.play('ok');
    // five in a row, and he forgives a mistake
    if (me.streak % CHARM === 0 && P.temper < TEMPER) { const q = P.tempers[P.temper++]; q.setFrame('on').setScale(2.6); P.tween({ targets: q, scale: 1, duration: 450 }); P.float(PX - 6, 78, 'One mistake forgiven!', GOOD, 14); sfx.play('heal'); }
    P.ask(s ? 'Right! It stayed the old way' : 'Right! Peter changed it. Off with the beard!', P.fact.why, GOOD);
    if (s) this.wave(P); else this.begin(P);
  },
  // one more served
  count(P) { const q = P.pips[P.level]; P.level = Math.min(NEED, P.level + 1); P.me.pts = P.level; q.setFrame('on').setScale(2.2); P.tween({ targets: q, scale: 1, duration: 280 }); P.passText.setText(`${P.level}/${NEED} served`).setColor(P.level >= NEED ? GOOD : GOLD); },
  mood(P, m, s = 1.4) { P.peter.mood = m; P.peter.until = P.t + s; },
  says(P, s, col = CREAM) { P.float(PX + 2, 76, s, col, 15); },

  // ---------- the old way: through the gate, whiskers and all ----------
  wave(P) {
    const cu = P.cu; P.mode = 'wave'; cu.eyes = 'happy'; cu.mouth = 'grin'; cu.hop = 0.7; sfx.play('find'); this.mood(P, 'smug', 2); this.says(P, pick(['Pass!', 'Go on, then', 'Next!']));
    P.queue.forEach((q, i) => { q.hop = 1.2 + i * 0.1; }); this.count(P);
    this.leave(P, 0.5, () => { const w = cu.who; this.walker(P, 'brb_line_' + w, 0, 1); this.walker(P, 'brb_line_' + (w + 3) % 8, 0.28, 0.8); this.walker(P, 'brb_line_' + (w + 5) % 8, 0.5, 0.56); });
  },
  // the big customer hops off the chair and shrinks to the size of the street
  leave(P, wait, then) { const cu = P.cu; P.tween({ targets: cu, x: GATE - 66, y: 176, s: 0.42, delay: wait * 1000, duration: 380, ease: 'Quad.easeIn', onComplete: () => { if (P.dead || !cu.c.active || P.mode !== 'wave') return; cu.c.setVisible(false); P.puff(GATE - 60, 210, 0xffffff, 8, 60, 'pt_puff', 0.5, 0); then(); } }); },
  walker(P, key, wait, s) {
    const im = P.S.add.image(GATE - 60, 246, key).setOrigin(0.5, 0.97).setScale(s).setVisible(false); P.walk.add(im); (P.walkers = P.walkers || []).push({ im, t: -wait, s });
  },
  walks(P, dt) {
    for (let i = (P.walkers || []).length - 1; i >= 0; i--) {
      const w = P.walkers[i]; w.t += dt; const t = w.t; if (t < 0) continue;
      const a = clamp(t / 0.7, 0, 1), b = clamp((t - 0.7) / 1.1, 0, 1), y = 244 - a * 12 - b * 32; w.im.setVisible(true).setPosition(GATE - 60 + a * 62, y - Math.abs(Math.sin(t * 9)) * 7).setScale(w.s * (1 - b * 0.42)).setAngle(Math.sin(t * 9) * 5);
      if (b > 0 && !w.in) { w.in = true; P.walk.remove(w.im); P.inside.addAt(w.im, 0); } if (b > 0.75) w.im.setAlpha(1 - (b - 0.75) * 4);
      if (b >= 1) { w.im.destroy(); P.walkers.splice(i, 1); }
    }
  },

  // ---------- the shave ----------
  begin(P) {
    const cu = P.cu; P.mode = 'shave'; P.shaves++; P.ouch = 0; P.stun = 0; P.shaveT = 0; P.lastSnip = 0; P.did = 0; cu.eyes = 'wide'; cu.mouth = 'wobble'; sfx.play('whoosh');
    P.sh.x = CX - 4; P.sh.y = 236; P.tip.setVisible(P.shaves <= 2); this.mood(P, 'happy', 1); if (P.shaves !== P.runAt) this.says(P, pick(['Off with it!', 'Ha! Shave!', 'Snip snip!']), GOLD);
    // things live in beards this size: one, later two
    P.hide = [{ at: 0.26, k: P.finds[P.shaves % FINDS.length] }]; if (P.shaves > 3) P.hide.push({ at: 0.62, k: P.finds[(P.shaves + 2) % FINDS.length] }); if (P.shaves === 1) P.hide[0].at = 0.4; P.found = null;
    cu.runs = P.shaves === P.runAt; if (cu.runs) { P.shout("He's running for it!", GOLD, 70, 12); sfx.play('alarm'); }
    if (P.shaves >= P.gustAt && !cu.runs) { P.windAt = P.t + 0.9; P.gustAt = P.shaves + 3; }
  },
  // drop one lock of hair
  drop(P, q, vx = 0, vy = 0) {
    const cu = P.cu, f = P.falls.find(o => !o.on) || P.falls[P.next0 = ((P.next0 || 0) + 1) % P.falls.length]; if (q.cut) return; q.cut = true; cu.left--; q.a.setVisible(false); q.b.setVisible(false);
    if (f.on) this.land(P, f); Object.assign(f, { on: true, x: cu.x + q.a.x * cu.s, y: cu.y + (LIP + q.a.y) * cu.s, vx: vx + (Math.random() - 0.5) * 70 + q.x * 0.5, vy: vy - 30 - Math.random() * 60, r: 0, vr: (Math.random() - 0.5) * 9, d: Math.random() * 13 }); f.im.setTexture('brb_beard_' + cu.who, 'b' + q.n).setVisible(true).setPosition(f.x, f.y).setRotation(0).setAlpha(1);
  },
  land(P, f) { f.on = false; f.im.setVisible(false); const i = clamp(Math.round(f.x / 8), 0, 60); P.drift.stamp(f.im.texture.key, f.im.frame.name, f.x, f.y - 184, { rotation: f.r }); for (let k = -2; k <= 2; k++) if (P.high[i + k] != null) P.high[i + k] = Math.min(i > 17 && i < 36 ? 17 : 44, P.high[i + k] + (k ? 0.9 : 1.5)); },
  falling(P, dt) {
    for (const f of P.falls) {
      if (!f.on) continue; f.vy += 460 * dt; f.vx *= Math.exp(-1.4 * dt); f.x += (f.vx + P.wind * 160) * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.im.setPosition(f.x, f.y).setRotation(f.r);
      if (f.y > 252 + f.d - (P.high[clamp(Math.round(f.x / 8), 0, 60)] || 0)) { if (f.x < -20 || f.x > 500) { f.on = false; f.im.setVisible(false); } else this.land(P, f); }
    }
  },
  near(P, r) { const { cu, sh } = P, x = sh.x - cu.x, y = sh.y - cu.y, out = []; for (const q of cu.cells) if (!q.cut && Math.hypot(cu.x + q.a.x - sh.x, cu.y + LIP + q.a.y - sh.y) < r + Math.min(5, q.size / 60) && !(P.found && P.found.t > 0 && Math.hypot(q.x - P.found.x, q.y - P.found.y) < 15)) out.push(q); return { x, y, out }; },
  // SPACE: open wide and take a great bite, noses and cats included
  snip(P) {
    const sh = P.sh; if (P.stun > 0 || sh.cool > 0) return; sh.cool = 0.62; sh.bite = 0.2; const { out } = this.near(P, WIDE); P.wide.setVisible(true).setPosition(sh.x, sh.y).setScale(0.5).setAlpha(1); P.tween({ targets: P.wide, scale: 1.1, alpha: 0, duration: 260 });
    sfx.play('whoosh'); if (this.touch(P, 7)) return; if (!out.length) return;
    sfx.play('hit'); out.forEach(q => this.drop(P, q, 0, -60)); P.shake(0.1); if (out.length >= 9) { P.float(sh.x + 34, sh.y - 6, pick(['Huge!', 'What a chunk!', 'Timber!']), GOLD, 15); P.me.score += 3; }
  },
  // what must not be cut. more: how much further the wide snip reaches
  touch(P, more = 0) {
    const { cu, sh } = P, x = sh.x - cu.x, y = sh.y - cu.y, f = P.found, ear = FOLK[cu.who].jaw[0] + 4;
    if (f && f.t > 0 && Math.hypot(x - f.x, y - LIP - f.y) < 15 + more) { f.gone = true; P.stun = 0.8; P.ouch++; sh.kx = x < f.x ? -190 : 190; sh.ky = 120; sfx.play('bad'); P.float(sh.x, sh.y - 26, YELL[f.k], BAD, 17); P.shake(0.2); cu.eyes2 = P.t + 0.8; this.off(P, true); this.mood(P, 'wince', 0.9); return true; }
    const nose = Math.hypot(x, y - 9) < 9 + more, e = Math.hypot(Math.abs(x) - ear, (y - 4) * 0.8) < 8 + more * 0.6;
    if (!nose && !e) return false;
    P.stun = 0.6; P.ouch++; P.noses++; const d = Math.hypot(x, y - 9) || 1; sh.kx = nose ? x / d * 120 : Math.sign(x) * 170; sh.ky = nose ? 230 : 90; cu.eyes2 = P.t + 0.75; sfx.play('hit'); P.shake(0.25); P.float(cu.x + (nose ? 0 : Math.sign(x) * 44), cu.y - 30, nose ? 'My nose!' : 'My ear!', BAD, 17); this.mood(P, 'wince', 1);
    if (nose) { cu.nose.setTexture('brb_ow_' + cu.who).setScale(1.7); P.tween({ targets: cu.nose, scale: 1.15, duration: 500, ease: 'Elastic.easeOut' }); }
    return true;
  },
  // something wriggles in there: a warning, then it pops out and must be left alone
  lurk(P, dt) {
    const cu = P.cu, sh = P.sh, f = P.found, done = 1 - cu.left / cu.all;
    if (!f) {
      const h = P.hide[0]; if (!h || done < h.at) return; P.hide.shift();
      const free = cu.cells.filter(q => !q.cut && !q.tache && q.y > 6 && Math.abs(q.x) < 62 && Math.hypot(cu.x + q.x - sh.x, cu.y + LIP + q.y - sh.y) > 46); if (!free.length) return;
      const q = free[Math.floor(P.rnd() * free.length)]; P.found = { k: h.k, x: q.x, y: q.y, t: -0.8 }; cu.zone.setVisible(true).setPosition(q.x, LIP + q.y).setAlpha(1); sfx.play('pulse'); return;
    }
    const was = f.t; f.t += dt; cu.zone.setAngle(P.t * 90).setAlpha(f.t < 0 ? 0.6 + 0.4 * Math.sin(P.t * 26) : 0.9);
    if (f.t < 0) { for (const q of cu.cells) if (Math.hypot(q.x - f.x, q.y - f.y) < 22) q.jig = 0.1; }
    else if (was < 0) { cu.find.setFrame(f.k).setVisible(true).setPosition(f.x, LIP + f.y).setScale(0.2).setAngle(0).setAlpha(1); P.tween({ targets: cu.find, scale: 1.12, duration: 240, ease: 'Back.easeOut' }); P.puff(cu.x + f.x, cu.y + LIP + f.y, 0xffffff, 6, 50, 'pt_puff', 0.4, 0); sfx.play('talk'); cu.eyes2 = 0; }
    else if (f.t > 1.7 || (cu.left < 4 && f.t > 0.6)) { P.float(cu.x + f.x, cu.y + LIP + f.y - 22, SAFE[f.k], GOOD, 15); P.me.score += 10; sfx.play('pickup'); this.off(P, false); }
    else cu.find.setY(LIP + f.y + Math.sin(P.t * 9) * 1.5);
  },
  off(P, cross) { const cu = P.cu, f = P.found, x = f.x + (f.x < 0 ? -70 : 70); P.found = null; cu.zone.setVisible(false); P.tween({ targets: cu.find, x, angle: f.x < 0 ? -160 : 160, duration: 650 }); P.tween({ targets: cu.find, y: LIP + f.y - (cross ? 60 : 40), duration: 260, ease: 'Quad.easeOut', yoyo: true, onComplete: () => cu.find.setVisible(false) }); },

  shave(P, dt) {
    const { cu, sh } = P, me = P.me; P.shaveT += dt; if (P.stun > 0) P.stun -= dt; sh.cool = Math.max(0, sh.cool - dt);
    const go = P.stun <= 0, m = Math.hypot(me.ix, me.iy) || 1, busy = P.t - P.lastSnip < 0.12 ? 0.8 : 1, k = 1 - Math.exp(-15 * dt);
    sh.vx += ((go ? me.ix / m : 0) * SPEED * busy - sh.vx) * k; sh.vy += ((go ? me.iy / m : 0) * SPEED * busy - sh.vy) * k; sh.kx = (sh.kx || 0) * Math.exp(-6 * dt); sh.ky = (sh.ky || 0) * Math.exp(-6 * dt);
    sh.x = clamp(sh.x + (sh.vx + sh.kx + P.wind * 58) * dt, 96, 332); sh.y = clamp(sh.y + (sh.vy + sh.ky) * dt, 82, 246);
    // the eyes and brow are a soft wall, never a hazard
    const fx = sh.x - cu.x, fy = sh.y - cu.y; if (Math.abs(fx) < 30 && fy < 0) sh.y = cu.y;
    if (cu.runs) { const a = P.shaveT * 2.1, want = CX + Math.sin(a) * 46; cu.lag += (-(want - cu.x) / Math.max(dt, 0.001) * 0.12 - cu.lag) * Math.min(1, dt * 8); cu.x = want; cu.lift = Math.abs(Math.sin(a * 3)) * 6; if (Math.random() < dt * 10) P.puff(cu.x + (Math.random() - 0.5) * 60, 248, 0xffffff, 1, 40, 'pt_puff', 0.4, 0); }
    else if (P.level > 5) { cu.x = CX + Math.sin(P.shaveT * 3.4) * 7; }      // later customers cannot sit still
    if (go && !this.touch(P)) {
      const { out } = this.near(P, CUT); if (out.length) { out.forEach(q => this.drop(P, q, sh.vx * 0.35, sh.vy * 0.25)); P.lastSnip = P.t; if (!(P.click > P.t)) { P.click = P.t + 0.07; sfx.play('crack'); } P.puff(sh.x, sh.y, parseInt(FOLK[cu.who].hair.slice(1), 16), 2, 60, 'pt_px', 0.4, 160); }
    }
    this.lurk(P, dt);
    if (P.shaveT > 8 && !P.nag) { P.nag = true; this.says(P, 'Faster!', '#ffb060'); this.mood(P, 'annoyed', 1.5); }
    if (cu.left <= cu.all * 0.13 && !P.found) this.bare(P);
  },
  // the last wisps drop by themselves, and out comes a gentleman
  bare(P) {
    const cu = P.cu, me = P.me; P.mode = 'reveal'; P.since = P.t; P.nag = false; cu.runs = false; cu.lift = 0; cu.cells.forEach(q => this.drop(P, q, 0, -80)); cu.bare = true; P.tip.setVisible(false); P.hide = [];
    const clean = !P.ouch; if (clean) { me.score += 15; P.clean = (P.clean || 0) + 1; } const quick = Math.max(0, Math.round((6 - P.shaveT) * 5)); me.score += quick; cu.glad = clean || Math.random() < 0.4;
    sfx.play('treasure'); P.float(cu.x, cu.y + 86, clean ? 'Perfect shave! +15' : 'Shaved!', clean ? GOOD : GOLD, 18); this.mood(P, 'happy', 2); P.peter.cheer = 1.1; this.says(P, pick(['Ha! Splendid!', 'Magnificent!', 'What a chin!']), GOLD);
    cu.eyes = 'wide'; cu.mouth = 'o';
    const h = cu.hat; P.tween({ targets: h, y: -190, x: 90, angle: 300, duration: 600, ease: 'Quad.easeOut', onComplete: () => h.setVisible(false) });
    P.S.time.delayedCall(260, () => { if (P.dead || P.mode !== 'reveal') return; cu.wig.setTexture('brb_wig_' + cu.who % 3).setVisible(true).setY(-170); P.tween({ targets: cu.wig, y: 0, duration: 260, ease: 'Bounce.easeOut' }); });
    P.S.time.delayedCall(430, () => { if (P.dead || P.mode !== 'reveal') return; cu.body.setTexture('brb_new_' + cu.who); cu.west = true; P.puff(cu.x, cu.y + 20, 0xffffff, 26, 130, 'pt_puff', 0.7, 0); P.puff(cu.x, cu.y - 30, 0xffe9a0, 12, 110, 'pt_star', 0.6, 0); sfx.play('hit'); cu.eyes = cu.glad ? 'happy' : 'angry'; cu.mouth = cu.glad ? 'grin' : 'grit'; cu.hop = cu.glad ? 0.8 : 0; cu.mad = !cu.glad; P.float(cu.x - 84, cu.y - 14, cu.glad ? pick(['Ooh la la!', 'So smooth!', 'I love it!']) : pick(['My beard!', 'Thirty years!', 'It is so cold!']), CREAM, 14); });
    this.count(P);
  },

  // ---------- the wrong choice ----------
  oops(P, s) {
    const cu = P.cu, me = P.me; P.mode = 'oops'; P.oopsSide = s; P.wrong++; me.streak = 0; P.temper--; P.flop = { t: 0 }; sfx.play('bad'); P.remember(P.fact.why);
    P.ask(`Wrong! ${P.facts.bins[P.fact.b]}`, P.fact.why, BAD); P.deck.splice(Math.min(P.deck.length, 4), 0, P.fact);      // it comes round again
    const q = P.tempers[P.temper]; q.setFrame('off').setScale(2.4); P.tween({ targets: q, scale: 1, duration: 350 });
    cu.eyes = 'wide'; cu.mouth = s ? 'smile' : 'o'; if (!s) { P.sh.x = CX - 60; P.sh.y = 210; }
  },
  flop(P, dt) {
    const f = P.flop, cu = P.cu, sh = P.sh, t0 = f.t, t = (f.t += dt), when = q => t0 < q && t >= q;
    if (when(0.7)) { this.mood(P, 'furious', 2.6); P.peter.shake = 1.8; sfx.play('boom'); P.shake(0.5); this.says(P, pick(['No, no, NO!', 'Not that!', 'What is this?']), '#ff8a70'); }
    if (P.oopsSide === 0) {      // the beard fights back
      if (t < 0.35) { sh.x += (CX + 10 - sh.x) * dt * 9; sh.y += (CY + 78 - sh.y) * dt * 9; }
      if (when(0.35)) { sfx.play('explode'); P.shake(0.5); sh.kx = -260; sh.ky = 0; cu.eyes = 'angry'; cu.mouth = 'grit'; P.puff(CX, CY + 60, parseInt(FOLK[cu.who].hair.slice(1), 16), 26, 190, 'pt_px', 0.9, 200); P.float(CX - 70, CY - 34, 'BOING!', GOLD, 24); f.fly = true; }
      cu.puff = t < 0.35 ? 1 - t * 0.25 : t < 2 ? 1 + 0.75 * (1 - Math.exp(-(t - 0.35) * 9)) + Math.sin(t * 13) * 0.07 * Math.exp(-(t - 0.35) * 1.2) : 1 + 0.75 * Math.max(0, 1 - (t - 2) * 3);
      if (f.fly) { sh.x -= 230 * dt; sh.y += (-190 + (t - 0.35) * 420) * dt; sh.a += dt * 14; }
    } else {                     // too much beard for one gate
      if (when(0.01)) P.tween({ targets: cu, x: GATE - 2, y: 168, s: 0.52, duration: 500, ease: 'Quad.easeIn' });
      if (when(0.55)) { cu.puff = 1.12; cu.eyes = 'wide'; cu.mouth = 'o'; sfx.play('hit'); P.shake(0.3); P.float(GATE - 16, 92, 'Stuck!', GOLD, 20); }
      if (t > 0.55 && t < 1.25) cu.x = GATE - 2 + Math.sin(t * 50) * 2;
      if (when(1.2)) { sfx.play('rumble'); for (let k = 0; k < 16; k++) P.puff(GATE - 50 + k * 7, 52 + Math.random() * 20, 0xffffff, 1, 20, 'pt_puff', 0.8, 620); }
      if (when(1.45)) { P.heap.setVisible(true).setScale(1, 0.2); P.tween({ targets: P.heap, scaleY: 1.25, duration: 240, ease: 'Back.easeOut' }); P.shake(0.4); sfx.play('boom'); cu.eyes = 'sad'; P.puff(GATE - 10, 200, 0xffffff, 18, 120, 'pt_puff', 0.7, 80); P.float(GATE - 16, 120, 'FLUMP!', CREAM, 18); }
    }
    if (t > (P.temper > 0 ? 3.4 : 2.2)) { if (P.temper > 0) this.next(P); else { P.mode = 'fired'; P.fin = 0; this.endWord = 'Fired!'; P.ask('Peter has run out of patience', 'You are fired!', BAD); P.peter.c.parent; P.floor.bringToTop(P.peter.c); } }
  },
  // Peter comes over for a word
  fired(P, dt) { const f0 = P.fin, f = (P.fin += dt), pe = P.peter; this.mood(P, 'furious', 1); pe.shake = 1; pe.c.x += (CX + 26 - pe.c.x) * Math.min(1, dt * 2.6); pe.big = Math.min(1.5, (pe.big || 1) + dt * 0.5); pe.c.y += (330 - pe.c.y) * Math.min(1, dt * 2); if (Math.floor(f0 / 0.35) !== Math.floor(f / 0.35) && f < 1.8) { sfx.play('boom'); P.shake(0.4); } P.cu.eyes = 'sad'; },

  // ---------- all served ----------
  win(P) { P.mode = 'finale'; P.fin = 0; this.endWord = 'Bravo!'; P.side = null; P.ask('The tsar is delighted!', 'Everybody through the gate!', GOLD); sfx.play('win'); P.peter.cheer = 9; this.mood(P, 'happy', 9); P.shout('Bravo!', GOLD, 74, 20); P.me.score += Math.max(0, Math.round(TIME - P.clock)) * 2; P.queue.forEach((q, i) => { q.hop = 9; P.S.time.delayedCall(300 + i * 260, () => { if (P.dead || P.phase === 'results') return; q.im.setTexture('brb_west_' + q.who); P.puff(q.x, 170, 0xffffff, 10, 80, 'pt_puff', 0.5, 0); sfx.play('pickup'); }); }); },
  // one new gentleman after another dances on the chair
  dance(P, who) { const cu = P.cu; this.wear(P, who); cu.cells.forEach(q => { q.cut = true; q.a.setVisible(false); q.b.setVisible(false); }); Object.assign(cu, { bare: true, eyes: 'happy', mouth: 'grin', hop: 9 }); cu.hat.setVisible(false); cu.body.setTexture('brb_new_' + who); cu.wig.setTexture('brb_wig_' + who % 3).setVisible(true).setY(0); P.puff(CX, CY + 10, 0xffffff, 18, 130, 'pt_puff', 0.6, 0); sfx.play('pickup'); },
  finale(P, dt) {
    if (P.fin === 0 || Math.floor(P.fin / 1.15) !== Math.floor((P.fin + dt) / 1.15)) this.dance(P, P.folk[P.asked + Math.floor((P.fin + dt) / 1.15)]);
    P.cu.x = CX + Math.sin(P.fin * 5) * 12;
    const f0 = P.fin, f = (P.fin += dt); if (Math.floor(f0 / 0.4) !== Math.floor(f / 0.4) && f < 3.4) { const x = 40 + Math.random() * 300, y = 56 + Math.random() * 50; P.puff(x, y, pick([0xffd75e, 0xff8a70, 0x8df4ff, 0xffffff]), 16, 110, 'pt_star', 0.9, 60); sfx.play('pass'); P.falls.forEach(q => { if (!q.on && Math.random() < 0.08) { const c = Math.floor(Math.random() * 8); Object.assign(q, { on: true, x: (Math.random() < 0.5 ? 128 : 290) + Math.random() * 26, y: 246, vx: (Math.random() - 0.5) * 60, vy: -330 - Math.random() * 120, r: 0, vr: 6, d: 8 }); q.im.setTexture('brb_beard_' + c, 'b' + Math.floor(Math.random() * 30)).setVisible(true); } }); }
    if (Math.floor(f0 / 0.7) !== Math.floor(f / 0.7) && f < 2.8) this.walker(P, 'brb_west_' + Math.floor(Math.random() * 8), 0, 0.95);
  },

  // ---------- every frame ----------
  step(P, dt) {
    if (!P.fact) { P.passText.setText(`0/${NEED} served`); this.next(P); }
    const end = P.mode === 'finale' || P.mode === 'fired', cu = P.cu; if (!end) P.clock += dt;
    const left = TIME - P.clock; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (!P.rush && !end && (left < 24 || P.level >= 7)) { P.rush = true; P.shout('They all want in at once!', GOLD, 70, 12); sfx.play('alarm'); }
    if (P.mode === 'enter') { const t = (P.t - P.since) / (P.rush ? 0.36 : 0.46); cu.y = CY + 190 * (1 - clamp(t, 0, 1)) ** 3; if (t >= 1) { cu.y = CY; cu.hop = 0.24; P.mode = 'pick'; P.since = P.t; sfx.play('drum'); } }
    if (P.mode === 'pick' || P.mode === 'enter') {
      const s = P.side; if (s == null) P.ask(P.asked < 3 ? 'Left or Right, then SPACE' : 'Westernized, or the old way?', P.fact.t, CREAM, true); else P.ask(P.fact.t, 'SPACE: ' + P.facts.bins[s], GOLD, true);
      cu.eyes = s === 0 ? 'wide' : s === 1 ? 'calm' : 'calm'; cu.mouth = s === 0 ? 'wobble' : s === 1 ? 'smile' : 'flat';
      if (P.t - P.since > 6 && !P.nag) { P.nag = true; this.says(P, 'Well?', '#ffb060'); this.mood(P, 'annoyed', 2); }
    } else if (P.mode === 'shave') this.shave(P, dt);
    else if (P.mode === 'reveal') { const t = P.t - P.since; if (cu.mad && Math.random() < dt * 22) P.puff(cu.x + (Math.random() < 0.5 ? -46 : 46), cu.y - 4, 0xffffff, 1, 40, 'pt_puff', 0.5, -90); if (t > (P.level >= NEED ? 1.7 : 1.45)) { cu.mad = false; const w = cu.who; this.walker(P, 'brb_west_' + w, 0, 1); P.puff(GATE - 62, 214, 0xffffff, 8, 60, 'pt_puff', 0.5, 0); if (P.level >= NEED) this.win(P); else this.next(P); } }
    else if (P.mode === 'wave') { if (P.t - P.since > 2.5) { if (P.level >= NEED) this.win(P); else this.next(P); } }
    else if (P.mode === 'oops') this.flop(P, dt); else if (P.mode === 'finale') this.finale(P, dt); else if (P.mode === 'fired') this.fired(P, dt);
    if (P.mode !== 'shave' && P.mode !== 'pick') P.nag = P.nag && P.mode === 'pick';
    // wind: streaks first, then a push on the shears and every beard in town
    if (P.windAt != null) { const t = P.t - P.windAt; if (t > -0.9 && !P.blew) { P.blew = true; P.float(60, 118, 'Wind!', CREAM, 16); sfx.play('whoosh'); } P.wind = t < 0 ? 0 : clamp(t * 4, 0, 1) * clamp((2.3 - t) * 3, 0, 1); if (t > 2.4) { P.windAt = null; P.wind = 0; P.blew = false; } }
    this.falling(P, dt); this.walks(P, dt);
  },
  move() {}, mine() {}, bot() {},

  // things that only show
  draw(P, dt) {
    const T = P.t + 9, { cu, sh, peter: pe } = P, k = q => Math.min(1, dt * q), shaving = P.mode === 'shave';
    // the customer: breathing, hopping, eyes on whatever is most frightening
    cu.hop = Math.max(0, cu.hop - dt); const y = cu.y + Math.round(Math.sin(T * 2.4)) - (cu.hop ? Math.abs(Math.sin(cu.hop * 9)) * 9 : 0) - (cu.lift || 0); cu.c.setPosition(cu.x, y).setScale(cu.s);
    const hurt = cu.eyes2 > P.t, e = hurt ? 'shut' : cu.eyes, blink = e === 'calm' && T % 3.1 < 0.12; cu.eye.setFrame(e).setScale(1, blink ? 0.2 : 1); const open = !blink && e !== 'happy' && e !== 'shut';
    const to = shaving || (P.mode === 'pick' && P.side === 0) ? [sh.x - cu.x, sh.y - cu.y] : P.side === 1 && P.mode === 'pick' ? [160, 10] : P.mode === 'oops' ? [120, -30] : [Math.sin(T * 0.7) * 30, 24], d = Math.hypot(...to) || 1; cu.look[0] += (to[0] / d * 4 - cu.look[0]) * k(12); cu.look[1] += (to[1] / d * 3 - cu.look[1]) * k(12);
    cu.pup.forEach((q, i) => q.setVisible(open).setPosition((i ? 16 : -16) + Math.round(cu.look[0]), -5 + Math.round(cu.look[1])));
    const b = hurt ? 3 : { wide: -5, sad: -2, angry: 3, happy: -3, calm: 0 }[e] || 0, tilt = { wide: -10, sad: -16, angry: 18, happy: -6 }[e] || 0; cu.brow += (b - cu.brow) * k(16); cu.br.forEach((q, i) => q.setPosition(i ? 16 : -16, -15 + cu.brow).setAngle(i ? -tilt : tilt));
    cu.lips.setFrame(hurt ? 'o' : cu.mouth).setVisible(true); cu.hat.y += ((cu.hat.x ? cu.hat.y : -25 - (e === 'wide' ? 5 : 0)) - cu.hat.y) * k(14); if (!cu.runs) cu.lag *= Math.exp(-6 * dt);
    if (!cu.bare) this.hang(P, dt);
    // Peter: watches the shears, cheers with his cane, shakes with rage
    if (P.t > pe.until) pe.mood = P.temper <= 1 ? 'annoyed' : 'calm'; pe.cheer = Math.max(0, pe.cheer - dt); pe.shake = Math.max(0, pe.shake - dt);
    const up = pe.cheer > 0, bob = up ? Math.abs(Math.sin(T * 9)) * 6 : pe.mood === 'annoyed' ? Math.abs(Math.sin(T * 8)) * 1.5 : Math.sin(T * 2) * 0.8, jit = pe.shake ? Math.sin(T * 55) * 1.6 : 0; if (P.mode !== 'fired') pe.c.setPosition(PX + jit, PY - Math.max(0, bob)); else pe.c.setScale(pe.big || 1);
    pe.a[0] += ((up ? 150 + Math.sin(T * 14) * 14 : pe.shake ? 120 + Math.sin(T * 30) * 18 : P.wind > 0.3 ? 158 : 3 + Math.sin(T * 2) * 1.5) - pe.a[0]) * k(12); pe.a[1] += ((up ? -140 - Math.sin(T * 14) * 14 : P.side === 1 && P.mode === 'pick' ? -58 : -3) - pe.a[1]) * k(12); pe.armL.setAngle(pe.a[0]); pe.armR.setAngle(pe.a[1]);
    pe.head.setFrame(pe.mood).setPosition(jit, -166 + Math.sin(T * 2 + 1) * 0.8); const px = shaving ? sh.x - PX : P.mode === 'wave' ? 60 : cu.x - PX, py = shaving ? sh.y - 90 : 20, pd = Math.hypot(px, py) || 1, eye = pe.mood === 'calm' || pe.mood === 'annoyed' || pe.mood === 'furious' || pe.mood === 'smug'; pe.pup.forEach((q, i) => q.setVisible(eye).setPosition((i ? 8.5 : -7.5) + Math.round(px / pd * 2), pe.head.y - 2 + Math.round(py / pd * 1.4) * (pe.mood === 'smug' ? 0 : 1)));
    // the shears: on the table, held up as a threat, or at work
    if (!shaving && !(P.mode === 'oops' && P.oopsSide === 0)) { const up2 = P.side === 0 && (P.mode === 'pick' || P.mode === 'enter'), tx = up2 ? CX - 62 : REST[0], ty = up2 ? CY + 104 : REST[1]; sh.x += (tx - sh.x) * k(9); sh.y += (ty - sh.y) * k(9); sh.a += ((up2 ? -1.1 : 0.12) - sh.a) * k(9); }
    else if (shaving) { const want = P.stun > 0 ? sh.a + dt * 13 : -1.57 + clamp(sh.vx / SPEED, -1, 1) * 0.75; sh.a += (want - sh.a) * (P.stun > 0 ? 1 : k(10)); if (P.stun <= 0 && Math.abs(sh.a) > 3.2) sh.a = -1.57; }
    sh.bite = Math.max(0, (sh.bite || 0) - dt); const active = shaving || (P.side === 0 && P.mode === 'pick'), o = sh.bite ? 0.85 * (sh.bite / 0.2) : active ? 0.12 + 0.3 * Math.abs(Math.sin(T * (P.t - P.lastSnip < 0.15 ? 26 : 8))) : 0.12;
    sh.c.setPosition(sh.x, sh.y).setRotation(sh.a).setScale(sh.bite ? 1.25 : 1); sh.h[0].setRotation(-o); sh.h[1].setRotation(o); P.ring.setVisible(shaving && P.stun <= 0).setPosition(sh.x, sh.y).setAlpha(sh.cool > 0 ? 0.35 : 0.85).setAngle(T * 40).setScale(0.84);
    // signs, gate and the line
    const ask = P.mode === 'pick' || P.mode === 'enter'; P.signs2.forEach((s, i) => { const on = P.side === i && ask; s.up = Math.max(0, s.up - dt * 4); if (s.on !== on) { s.on = on; s.w.setTexture('brb_sign_' + (on ? 1 : 0)); s.a.setColor(on ? INK : CREAM); s.t.setColor(on ? '#7a2a3a' : GOLD); } s.c.setScale(1 + s.up * 0.09); if (s.ask !== ask) { s.ask = ask; s.w.setTint(ask ? 0xffffff : 0xa89cb8); s.a.setAlpha(ask ? 1 : 0.7); s.t.setAlpha(ask ? 1 : 0.7); } s.k.setScale(ask && P.side == null ? 1 + 0.12 * Math.max(0, Math.sin(T * 6 + i * 3)) : 1); });
    const lift = P.mode === 'wave' || P.mode === 'reveal' || P.mode === 'finale' || (P.walkers && P.walkers.length) || (P.side === 1 && P.mode === 'pick') || (P.mode === 'oops' && P.oopsSide); P.gate += ((lift ? -72 : 0) - P.gate) * k(9); P.gateBar.setAngle(P.gate);
    for (const q of P.queue) { q.hop = Math.max(0, q.hop - dt); if (P.rush && Math.random() < dt * 1.6) q.hop = Math.max(q.hop, 0.4); const x = SLOT[q.i] + (P.rush ? q.i * 3 + Math.sin(T * 7 + q.who * 2) * 3 : 0); q.x += (x - q.x) * k(5); q.im.setPosition(q.x, 214 + (q.i % 2) * 3 - (q.hop ? Math.abs(Math.sin(q.hop * 10)) * 9 : Math.sin(T * 2 + q.who) > 0.6 ? 1 : 0)).setAngle(P.wind * 5); }
    P.flames.forEach((f, i) => f.setTexture('brb_flame_' + (Math.floor(T * 9 + i) % 4)).setAngle(P.wind * 38)); if (Math.random() < dt * 5) P.puff(GATE - 47 + (Math.random() < 0.5 ? 0 : 91), 134, 0xffb050, 1, 12, 'pt_px', 1, -30);
    P.sleighT += dt; const sx = -80 + (P.sleighT % 11) * 56; P.sleigh.setPosition(Math.round(sx), 153 + (Math.floor(T * 7) % 2)).setTexture('brb_sleigh_' + (Math.floor(T * 7) % 2));
    for (const q of P.flakes) { q.im.y += q.v * dt; q.im.x += (Math.sin(T + q.s) * 7 - 6 + P.wind * 330) * dt; if (q.im.y > 272) { q.im.y = -3; q.im.x = Math.random() * 500; } if (q.im.x < -4) q.im.x = 484; else if (q.im.x > 486) q.im.x = -3; }
    const blow = P.windAt != null; P.gusts.forEach((g, i) => { if (!blow) { if (g.alpha) g.setAlpha(0); return; } g.x += (330 + i * 34) * dt; if (g.x > 540) { g.x = -90; g.y = 60 + Math.random() * 190; } g.setAlpha(P.wind ? 0.75 : 0.4); });
  },

  over(P) {
    const end = P.mode === 'finale' ? P.fin > 4.2 : P.mode === 'fired' ? P.fin > 2.4 : P.clock >= TIME && P.mode === 'pick';
    if (end) P.S.time.delayedCall(1280, () => { if (!P.dead) P.sky.setTexture('brb_card'); });
    return end;
  },
  passed(P) { return P.level >= NEED; },
  stars(P) { return P.wrong === 0 ? 3 : P.wrong === 1 ? 2 : 1; },
};
