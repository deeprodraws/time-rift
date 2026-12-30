// Harbor Crane (chapter 25), for one player. You drive the big crane of a container harbor.
//
// A little train brings a container with a picture of something China, India or Brazil became
// known for. SPACE grabs it, LEFT and RIGHT roll the trolley, SPACE sets it down on a ship.
// UP and DOWN wind the cable: a box set down gently earns a little more, but nobody needs it.
// Nothing hurries: a round is 14 containers, not a number of seconds, and the reason stays on
// the screen until you fetch the next one. New things come with the right ship glowing (points,
// but no pass mark) and return without the glow (teach.js).
//
// P.hx: the trolley. P.yl: the top of the load (or of the empty grip), P.sway: how far it swings.
// P.mode: free (fetch the next), grab, carry, fall (let go, on its way down), sail (the end).
import { GOLD, GOOD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { snap } from '../../core/pixel.js';
import { heroFrame } from '../../core/heroanim.js';
import { BITES, paintAll, titleTex, pageTex, boxKey, shipX, skyTex, WW, SEA, FAR, MID, SW, DECK, ROW, PIERY } from './crane-art.js';

const NEED = 6, TOTAL = 14, SPEED = 178, HIGH = 74, FLOOR = 160, CAR = 62, FOG = [7, 9];   // the fog lies there from the 7th box to the 9th
const COL = [63.5, 121.5], HALF = 28.5;                          // the middle of the two stacks on a ship, half a box
const DAY = [[255, 240, 224], [255, 255, 255], [255, 222, 186], [160, 142, 204]];
const played = new Set();                                         // things already met, so that another round brings others
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = t => t * t * (3 - 2 * t);

export const crane = {
  id: 'crane', solo: true, name: 'Harbor Crane', line: 'Each box shows something China, India or Brazil became known for. Load it on that ship!',
  how: [['LEFT, RIGHT', 'Drive the crane (UP and DOWN: the cable)'], ['SPACE', 'Grab the container, and set it down']],
  goal: { text: `${NEED} containers right with no glowing ship to help` },
  endWord: 'All aboard!',
  // everything is painted piece by piece behind the first page, so the start does not stutter
  sky: S => { BITES.forEach((f, i) => S.time.delayedCall(90 + i * 45, () => f(S))); return titleTex(S); },
  picture: pageTex,

  build(P) {
    const S = P.S; paintAll(S); P.sky.setVisible(false);
    P.tinted = [];
    const put = (key, sy, x = 0, y = 0, k = 1) => { const i = S.add.image(x, y, key).setOrigin(0); i.sy = sy; P.actors.add(i); if (k) P.tinted.push([i, k]); return i; };
    const back = (key, y, k = 1) => { const i = S.add.image(0, y, key).setOrigin(0); P.floor.add(i); if (k) P.tinted.push([i, k]); return i; };
    P.put = put;
    P.skyA = back('cr_sky0', 0, 0); P.skyB = back('cr_sky1', 0, 0); P.sun = back('cr_sun', 0, 0).setOrigin(0.5);
    P.farIm = back('cr_far', SEA - FAR.h + 2); P.farLit = back('cr_farlit', SEA - FAR.h + 2, 0);
    P.water = back('cr_water', SEA + 1);
    P.ferries = [['cr_sail', 152, 0.32, -3], ['cr_ferry', 157, 0.42, 7]].map(([k, y, f, v], i) => ({ im: back(k, y - (i ? 27 : 33)), f, v, x: i ? 60 : 330 }));
    P.midIm = back('cr_mid', SEA + 12 - MID.h); P.midLit = back('cr_midlit', SEA + 12 - MID.h, 0);
    P.gulls = [0, 1, 2, 3].map(k => ({ im: back('cr_gull0', 0, 0).setOrigin(0.5), k }));
    P.glints = Array.from({ length: 22 }, (_, k) => ({ im: back('pt_px', 0, 0).setOrigin(0.5), k }));
    // the three ships
    P.ships = P.spec.cats.map((c, n) => {
      const x = shipX(n), refl = put('cr_hull' + n, 4, x, 229).setFlipY(true).setAlpha(0.3).setScale(1, 0.85), body = put('cr_ship' + n, 10), flag = put(`cr_flag${n}_0`, 11, 0, 0, 0.5), man = put(`cr_man${n}_0`, 27), hull = put('cr_hull' + n, 30), lit = put('cr_shiplit' + n, 12, 0, 0, 0);
      const name = P.text(0, 0, c.name.toUpperCase(), 17, '#fff8e4').setStroke('#1a1026', 4); name.sy = 31; P.actors.add(name);
      return { n, x, dx: 0, dy: 0, vy: 0, cols: [[], []], refl, body, flag, man, hull, lit, name, cheer: 0, shy: 0 };
    });
    P.ripple = put('cr_ripple', 5, 0, 228).setAlpha(0.5);
    P.halo = put('cr_glow', 6, 0, 0, 0).setVisible(false);
    P.shine = put('cr_hull0', 30.5, 0, 0, 0).setBlendMode('ADD').setVisible(false);
    // the pier with the train, the crane over everything
    P.legL = put('cr_leg', 7, 0, 60); P.pier = put('cr_pier', 8, 0, PIERY); P.guide = put('cr_man3_0', 9, 86, PIERY - 21, 0.6); P.footL = put('cr_foot', 9, -8, 226 - 40 + 2);
    P.car = put('cr_car', 33); P.loco = put('cr_loco', 33); P.legR = put('cr_leg', 34, 604, 60); P.footR = put('cr_foot', 34, 597, 226);
    P.buoy = put('cr_buoy', 36, 0, 0).setOrigin(0.5, 1); P.sit = put('cr_sit', 48, 0, 0).setOrigin(0.5, 1);
    P.tug = put('cr_tug', 40, 0, 0, 0.7).setVisible(false); P.wake = put('cr_wake', 39, 0, 0).setVisible(false);
    P.fog = [0, 1, 2, 3].map(i => put('cr_fog', 45, 0, 0).setAlpha(0).setFlipX(i % 2 === 1));
    P.beam = put('cr_beam', 47, -10, 45); P.lamp = put('cr_beamlight', 46, 0, 0, 0).setOrigin(0.5, 0).setBlendMode('ADD').setAlpha(0);
    P.ropes = [0, 1].map(() => put('pt_px', 49, 0, 0, 0).setOrigin(0.5, 0).setTint(0x2a2438));
    P.dots = Array.from({ length: 9 }, () => put('cr_dot', 44, 0, 0, 0)); P.slot = put('cr_slot', 43, 0, 0, 0);
    P.grip = put('cr_grip', 51, 0, 0, 0.5); P.trolley = put('cr_trolley', 55, 0, 0, 0.5); P.cab = put('cr_cab', 57, 0, 0, 0.5);
    P.arrow = S.add.image(0, 0, 'cr_arrow').setVisible(false); P.signs.add(P.arrow);
    this.desk(P);
    // two things for each country, new ones before those of the last round
    const six = P.facts.cats.flatMap((c, n) => { const items = c.items.map(q => ({ ...q, n })); if (items.every(q => played.has(q.t)) || items.filter(q => !played.has(q.t)).length < 2) items.forEach(q => played.delete(q.t)); return mix(items, P.rnd).sort((a, b) => played.has(a.t) - played.has(b.t)).slice(0, 2); });
    six.forEach(q => { played.add(q.t); boxKey(S, q.t, 1); boxKey(S, q.t, 2); });
    P.deck = new Deck(six, P.rnd, 6);
    Object.assign(P, { mode: 'free', hx: 150, hv: 0, yl: HIGH, ang: 0, av: 0, sway: 0, load: null, falling: null, k: 0, done: 0, right: 0, wrong: 0, soft: 0, train: -170, trainTo: 0, trainBox: null, sendAt: 0, day: -1, noteAt: 0, sailT: 0, job: null, first: 0 });
    P.me.hidden = true; P.passText.setText(`0/${NEED}`); P.camX = 8;
    this.send(P); this.view(P, 0);
  },
  // the strip with the reason, and the points under Quit
  desk(P) {
    const S = P.S;
    P.noteT = P.text(-170, 0, '', 14, INK, { ox: 0, align: 'left' }); P.noteB = S.add.rectangle(-180, -1, 5, 36, 0x1f6b3a);
    P.note = S.add.container(240, 300, [S.add.image(0, 0, 'cr_note'), P.noteB, P.noteT]).setVisible(false); P.hud.add(P.note);
    P.points = P.text(474, 27, '0', 15, GOLD, { ox: 1, align: 'right' }).setStroke('#120a18', 3); P.count = P.text(474, 40, '', 12, CREAM, { ox: 1, align: 'right' }).setStroke('#120a18', 3); P.sign = P.text(240, 256, '', 14, CREAM).setStroke('#120a18', 4).setAlpha(0); P.hud.add([P.points, P.count, P.sign]);
  },
  tell(P, why, col) { P.noteT.setText(why); P.fit(P.noteT, 344, 35, 14); P.noteB.setFillStyle(col); P.sign.setAlpha(0); P.S.tweens.killTweensOf(P.note); P.note.setVisible(true).setPosition(240, 292); P.tween({ targets: P.note, y: 246, duration: 220, ease: 'Quad.easeOut' }); P.noteAt = P.t; },
  say(P, s, secs = 2.2) { if (P.note.visible) return; P.S.tweens.killTweensOf(P.sign); P.sign.setText(s).setAlpha(1); P.tween({ targets: P.sign, alpha: 0, delay: secs * 1000, duration: 400 }); },
  box(P, item, again) { const im = P.put(boxKey(P.S, item.t, again), 32, 0, 0, 0.4); this.tintOne(P, im, 0.4); return { item, im, x: 0, y: 0 }; },
  drop(P, b) { P.tinted = P.tinted.filter(q => q[0] !== b.im); b.im.destroy(); },

  // ---------- the rules ----------
  // the train goes for the next container. again: the same one once more, after a bath
  send(P, again) { if (!again) { P.now = P.deck.next(); P.k++; } P.trainBox = this.box(P, P.now.item, P.now.met - 1); P.train = -170; P.trainTo = 0; P.sendAt = 0; sfx.play('pass'); },
  // which place the load hangs over: { s: ship, c: stack, row } or null. Between two ships is a wide strip
  // that belongs to neither, so that a slip of the hand never puts a box on the neighbor's deck
  under(P, x) {
    const s = P.ships.find(q => x >= q.x + 10 && x < q.x + 146); if (!s) return null;
    let c = x < s.x + 92.5 ? 0 : 1; if (s.cols[c].length >= 3 && s.cols[1 - c].length < 3) c = 1 - c;
    return { s, c, row: Math.min(3, s.cols[c].length) };
  },
  act(P) {
    if (P.mode === 'free') {
      if (P.trainBox && P.train > -8 && Math.abs(P.hx - CAR) < 46) { P.mode = 'grab'; P.gt = 0; P.gx = P.hx; P.gy = P.yl; sfx.play('tick'); } else { sfx.play('tick'); if (P.hx > CAR + 46) this.say(P, 'The next container is at the train, on the left', 1.8); }
    } else if (P.mode === 'carry') {
      const x = P.hx + P.sway, u = this.under(P, x), b = P.load;
      if (!u && x < shipX(2) + 150) { sfx.play('tick'); this.say(P, x < shipX(0) + 10 ? 'Take it to a ship first' : 'Between two ships: move a little more', 1.6); return; }
      P.falling = { b, u, vy: 46, soft: !!u && P.yl > FLOOR - u.row * ROW - 17 }; P.load = null; P.mode = 'fall'; sfx.play('whoosh');
    }
  },
  grabbed(P) {
    const b = P.load = P.trainBox; P.trainBox = null; b.im.sy = 50; P.trainTo = -170; P.mode = 'carry'; P.lift = true; P.S.tweens.killTweensOf(P.note); P.note.setVisible(false); sfx.play('drum'); sfx.play('crack'); P.askT = P.t; P.hint = P.now.hint; P.first++;
    if (P.first === 1) this.say(P, 'Drive to the glowing ship, then press SPACE', 3.4); else if (P.first === 2) this.say(P, 'Hold DOWN before SPACE for a soft landing: +5', 3.2);
    if (P.k === FOG[0] - 1) this.say(P, 'Fog is on its way. The ships will light their lamps', 3.2);
  },
  // a box has reached the deck, or the water
  landed(P, f) {
    const { b, u } = f; P.falling = null; P.mode = 'free';
    if (!u) { sfx.play('gulp'); sfx.play('whoosh'); P.puff(b.x, 226, 0xe8f8fc, 9, 46, 'pt_px', 0.7); b.y = 206; b.wet = P.t; P.ask(b.item.t, 'Splash! The tug brings it back', GOLD, true); this.fetch(P, b, null, true); return; }
    const s = u.s; if (s.cols[u.c].length >= 3) { P.ships[s.n].cols.forEach(c => { const low = c.shift(); if (low) this.drop(P, low); }); s.vy += 20; u.row = s.cols[u.c].length; }      // a full ship: the lowest row goes down into the hold
    Object.assign(b, { ship: s, col: u.c, row: u.row, sq: 1 }); s.cols[u.c].push(b); b.im.sy = 20 + u.row; s.vy += f.soft ? 16 : 34;
    sfx.play('boom'); sfx.play('drum'); for (const q of [-24, 24]) P.puff(b.x + q, b.y + 29, 0xe8dcc8, f.soft ? 1 : 3, 20, 'pt_puff', 0.4, 0);
    this.judge(P, b, s, f.soft);
  },
  judge(P, b, s, soft) {
    const it = b.item, ok = s.n === it.n, me = P.me, home = P.ships[it.n]; P.deck.answer(ok); P.done++; P.sendAt = P.t + (ok ? 1.3 : 2.8);
    if (ok) {
      const got = (P.hint ? 10 : 20) + (soft ? 5 : 0); me.score += got; P.right++; if (soft) P.soft++; if (!P.hint) me.pts++; P.passText.setText(`${me.pts}/${NEED}`); s.cheer = P.t + 2.4;
      P.float(b.x, b.y - 6, soft ? `Soft landing! +${got}` : `+${got}`, GOLD, 16); P.S.time.delayedCall(230, () => { if (!P.dead) sfx.play(P.hint ? 'ok' : 'find'); });
    } else { P.wrong++; s.shy = P.t + 2.4; P.remember(`${home.name.text[0]}${home.name.text.slice(1).toLowerCase()}: ${it.why}`); P.S.time.delayedCall(230, () => { if (!P.dead) sfx.play('bad'); }); this.fetch(P, b, s); }
    P.ask(it.t, (ok ? 'Yes! ' : 'No. This belongs to ') + P.spec.cats[it.n].name, ok ? GOOD : '#ff9a90', true); P.show = ok ? null : home; P.showTill = P.t + 3.4;
    this.tell(P, it.why, ok ? 0x1f8f42 : 0xc02a2a);
    if (ok && !P.hint && me.pts === NEED) P.S.time.delayedCall(900, () => { if (!P.dead) P.float(P.camX + 240, 92, 'You have passed! The rest is for fun', GOOD, 15); });
  },
  // the tugboat comes for a box that lies wrong, and takes it away on its barge
  fetch(P, b, s, again) { const x = b.x - 30, left = x - P.camX < 240; P.job = { b, s, again, t: 0, x, from: left ? P.camX - 116 : P.camX + 496 }; },

  step(P, dt) {
    P.me.chip.setVisible(false); P.points.setText(String(Math.round(P.me.shown))); P.count.setText(`${P.done} of ${TOTAL}`); P.bar.scaleX = clamp(P.done / TOTAL, 0, 1);
    if (P.mode === 'carry') { const u = this.under(P, P.hx + P.sway), want = P.hint ? 'New! Take it to the glowing ship' : 'Which country is it from?'; P.over_ = u; P.ask(P.now.item.t, u ? P.ships[u.s.n].name.text : want, u ? CREAM : P.hint ? GOLD : '#c9b8ff', true); } else P.over_ = null;
    if (P.k === 1 && P.mode === 'free' && !P.done) P.ask('Here comes the first container', 'Press SPACE above it to grab it', GOLD, true);
    if (P.sendAt && P.t > P.sendAt && !P.job) { if (P.done < TOTAL) this.send(P); else if (P.t > P.noteAt + 4.5) this.sail(P); }
    if (P.sailT) { const a = P.t - P.sailT; [2, 1, 0].forEach((n, i) => { const s = P.ships[n], q = a - 0.5 - i * 1.2; if (q > 0 && !s.gone) { s.gone = true; sfx.play('rumble'); sfx.play('phase'); s.cheer = P.t + 9; } if (q > 0) s.dx = q * q * 9 + q * 3; }); }
  },
  sail(P) { P.mode = 'sail'; P.sendAt = 0; P.sailT = P.t; P.note.setVisible(false); titleTex(P.S, true); P.ask('The ships are loaded', 'Off they sail, into the evening', GOLD, true); },
  mine() {}, bot() {},

  // the crane: the trolley follows the keys, the load swings a little behind it
  move(P, p, dt) {
    const free = P.mode === 'free' || P.mode === 'carry' || P.mode === 'fall', v0 = P.hv, want = free ? p.ix * SPEED : 0;
    P.hv += (want - P.hv) * (1 - Math.exp(-(p.ix && free ? 6 : 9) * dt)); if (free) P.hx = clamp(P.hx + P.hv * dt, 44, 596); if (P.hx <= 44 || P.hx >= 596) P.hv = 0;
    const L = P.yl - 18, ax = dt ? (P.hv - v0) / dt : 0;
    for (let i = 0; i < 2; i++) { P.av += (-(620 / L) * Math.sin(P.ang) - 3.1 * P.av - ax * 0.3 / L) * dt / 2; P.ang = clamp(P.ang + P.av * dt / 2, -0.32, 0.32); }
    P.sway = clamp(Math.sin(P.ang) * L, -15, 15);
    if (P.mode === 'grab') {
      P.gt += dt; const a = ease(clamp(P.gt / 0.42, 0, 1)); P.hx = P.gx + (CAR - P.gx) * a; P.yl = P.gy + (FLOOR - 1 - P.gy) * a; if (P.gt > 0.5) this.grabbed(P); return;
    }
    // the cable: it winds itself up after a grab or a landing, and lifts the load over whatever stands in its way
    if (p.iy) P.lift = false; let y = P.yl + (P.lift || P.mode === 'fall' || P.mode === 'sail' ? -190 : p.iy * 105) * dt;
    const x = P.hx + P.sway, low = P.load ? this.lowest(P, x) : 150; if (y > low) y = Math.max(low, Math.min(y, P.yl - 230 * dt)); P.yl = clamp(y, HIGH, FLOOR); if (P.yl <= HIGH) P.lift = false;
  },
  lowest(P, x) {
    let y = x < shipX(0) + 6 ? FLOOR - 1 : FLOOR + 8; const l = x - HALF, r = x + HALF;
    for (const s of P.ships) { if (r > s.x + 8 && l < s.x + 30) y = Math.min(y, HIGH + 20); s.cols.forEach((c, i) => { const m = s.x + COL[i]; if (r > m - HALF + 9 && l < m + HALF - 9) y = Math.min(y, FLOOR - Math.min(3, c.length) * ROW); }); }
    return Math.max(HIGH, y);
  },

  // ---------- everything moves by its depth ----------
  draw(P, dt) { this.view(P, dt); },
  tintOne(P, im, k) { const c = P.light || DAY[0], q = i => Math.round(255 + (c[i] - 255) * k); im.setTint((q(0) << 16) | (q(1) << 8) | q(2)); },
  view(P, dt) {
    const t = P.t + 10, want = P.sailT ? 90 : clamp(P.hx - 215, 8, 160); P.camX += (want - P.camX) * (dt ? 1 - Math.exp(-3.2 * dt) : 1); const cx = snap(P.camX, 1), slide = (im, f, x) => im.setX(cx - snap(cx * f, 1) + x);
    // the hour: from morning at the first box to evening at the last
    const goal = clamp(P.done / (TOTAL - 1), 0, 1) * 3; P.day = P.day < 0 ? 0 : Math.min(goal, P.day + dt * 0.16); const d = P.sailT ? P.day = Math.min(3, P.day + dt * 0.4) : P.day, i = Math.min(2, Math.floor(d)), f = d - i, dusk = clamp(d - 1.9, 0, 1);
    P.skyA.setTexture('cr_sky' + i).setX(cx); P.skyB.setTexture('cr_sky' + (i + 1)).setX(cx).setAlpha(f).setVisible(f > 0.01);
    const step = Math.round(d * 30); if (step !== P.step_) { P.step_ = step; P.light = DAY[i].map((a, k) => a + (DAY[i + 1][k] - a) * f); P.tinted.forEach(([im, k]) => this.tintOne(P, im, k)); }
    P.sun.setPosition(cx + 60 + d * 118, 118 - Math.sin(d / 3 * Math.PI) * 74 + d * 7).setAlpha(1 - dusk * 0.25);
    slide(P.farIm, FAR.f, -8); slide(P.farLit, FAR.f, -8).setAlpha(dusk); slide(P.midIm, MID.f, -10); slide(P.midLit, MID.f, -10).setAlpha(dusk);
    P.water.setX(0); P.ripple.setX(snap(-20 + Math.sin(t * 0.32) * 18, 1));
    P.ferries.forEach(q => { q.x += q.v * dt; if (q.x > 600) q.x = -90; if (q.x < -90) q.x = 600; slide(q.im, q.f, snap(q.x, 1)); });
    P.gulls.forEach(({ im, k }) => { const x = ((k * 170 + t * (11 + k * 2)) % 640) - 60; slide(im, 0.1 + k * 0.08, x); im.setY(74 + k * 9 + Math.sin(t * 0.7 + k * 2) * 6).setTexture('cr_gull' + (Math.sin(t * 0.8 + k) > 0.2 ? 1 : Math.floor(t * 4 + k) % 2)); });
    const sx = P.sun.x; P.glints.forEach(({ im, k }) => { const w = Math.floor(t * 0.6 + k * 0.37), q = (t * 0.6 + k * 0.37) % 1, r = Math.abs(Math.sin(w * 12.9 + k * 78.2) * 43758.5) % 1, z = Math.abs(Math.sin(w * 3.7 + k * 9.1) * 1758.5) % 1; im.setPosition(snap(sx + (r - 0.5) * (24 + z * 90), 1), 153 + z * 110).setScale(3 + z * 4, 1).setAlpha(Math.sin(q * Math.PI) * (0.5 + 0.3 * Math.abs(d - 1.5) / 1.5)).setTint(d > 2 ? 0xffb070 : d > 1.4 ? 0xffd890 : 0xfff4d8); });
    this.ships(P, dt, t, dusk); this.pierSide(P, dt, t, cx); this.craneSide(P, dt, t, dusk);
    // the fog: it comes and goes slowly, below the crane and below the flags
    const on = !P.sailT && P.k >= FOG[0] && P.k <= FOG[1] ? 1 : 0; P.mist = (P.mist || 0) + (on - (P.mist || 0)) * Math.min(1, dt * 0.7); P.fog.forEach((im, k) => im.setVisible(P.mist > 0.02).setAlpha(P.mist * (k < 2 ? 0.72 : 0.55)).setPosition(cx + (((k * 260 + t * (5 + k * 2)) % 900) - 420), [134, 168, 112, 192][k]));
  },
  ships(P, dt, t, dusk) {
    for (const s of P.ships) {
      s.vy += (-s.dy * 90 - s.vy * 7) * dt; s.dy += s.vy * dt; const x = Math.round(s.x + s.dx), y = Math.round(s.dy + Math.sin(t * 0.9 + s.n * 1.7) * 0.8);
      s.body.setPosition(x, 190 - DECK + y); s.lit.setPosition(x, 190 - DECK + y).setAlpha(Math.max(dusk, P.mist || 0)); s.hull.setPosition(x, 184 + y); s.name.setPosition(x + 80, 205 + y); s.refl.setPosition(x, 229 - y); s.flag.setPosition(x + 4, 86 + y).setTexture(`cr_flag${s.n}_${Math.floor(t * 5 + s.n) % 4}`);
      const up = s.cheer > P.t, no = s.shy > P.t, f = Math.floor(t * 4) % 2; s.man.setPosition(x + 143, 162 + y).setTexture(`cr_man${s.n}_${up ? (f ? 1 : 2) : no ? (f ? 2 : 0) : 0}`);
      s.cols.forEach((c, i) => c.forEach((b, r) => { if (b.row !== r) b.row = r; b.x = x + COL[i]; b.y = FLOOR - r * ROW + y; b.im.setPosition(b.x - HALF, b.y); }));
    }
    const h = P.mode === 'carry' && P.hint ? P.ships[P.now.item.n] : P.show && P.showTill > P.t ? P.show : null, z = 0.5 + 0.5 * Math.sin(t * 3.2);
    P.halo.setVisible(!!h); P.shine.setVisible(!!h); P.arrow.setVisible(!!h || (P.mode === 'free' && !!P.trainBox && P.train > -8 && P.t > P.noteAt + 2));
    if (h) { P.halo.setPosition(h.x - 18, 84).setAlpha(0.65 + z * 0.35); P.shine.setTexture('cr_hull' + h.n).setPosition(h.hull.x, h.hull.y).setAlpha(0.12 + z * 0.3); if (P.over_ && P.over_.s === h) P.arrow.setVisible(false); const far = h.x + 92 > P.camX + 466 || h.x + 92 < P.camX + 14; P.arrow.setPosition(clamp(far ? h.x + 19 : h.x + 92, P.camX + 14, P.camX + 466), (far ? 74 : 128 - Math.max(h.cols[0].length, h.cols[1].length) * 12) - z * 5); } else P.arrow.setPosition(CAR, 142 - z * 5);
  },
  pierSide(P, dt, t, cx) {
    P.train += clamp(P.trainTo - P.train, -150 * dt, Math.min(150, 26 - P.train * 2.4) * dt); const x = Math.round(P.train);
    P.car.setPosition(CAR - 34 + x, 187); P.loco.setPosition(CAR - 88 + x, 158 - (Math.abs(P.train - P.trainTo) > 2 && Math.floor(t * 9) % 2 ? 1 : 0)); if (P.trainBox) { const b = P.trainBox; b.x = CAR + x; b.y = FLOOR - 1; b.im.setPosition(b.x - HALF, b.y); }
    if (Math.abs(P.train - P.trainTo) > 6 && P.train > -90 && Math.random() < dt * 5) P.puff(P.loco.x + 49, 160, 0xf4eee8, 1, 12, 'pt_puff', 0.8, -30);
    P.guide.setTexture('cr_man3_' + (P.trainBox && P.train > -60 && P.mode === 'free' ? 1 + Math.floor(t * 2.5) % 2 : 0));
    P.buoy.setPosition(604 - (cx - 160) * 0.3, 262 + Math.sin(t * 1.3) * 1.5).setAngle(Math.sin(t * 1.1) * 5);
    const j = P.job; P.tug.setVisible(!!j); P.wake.setVisible(!!j); if (!j) return;
    // the tug: here in a moment, takes the box over, and off again the same way
    j.t += dt; const come = ease(clamp((j.t - 0.5) / 1.2, 0, 1)), hop = clamp((j.t - 1.8) / 0.5, 0, 1), go = Math.max(0, j.t - 2.4), dir = j.from < j.x ? -1 : 1, X = j.from + (j.x - j.from) * come + dir * go * (60 + go * 120), Y = 181 + Math.sin(t * 2.6) * 1;
    P.tug.setPosition(Math.round(X), Y); P.wake.setPosition(Math.round(X) + 24, 224).setAlpha(0.6 + 0.2 * Math.sin(t * 9));
    const b = j.b; if (hop > 0) { if (b.ship) { const c = b.ship.cols[b.col], i = c.indexOf(b); if (i >= 0) c.splice(i, 1); b.ship.vy -= 14; b.ship = null; j.bx = b.x; j.by = b.y; b.im.sy = 41; b.im.setCrop(); } if (j.bx == null) { j.bx = b.x; j.by = b.y; b.im.sy = 41; b.im.setCrop(); }
      b.x = j.bx + (X + 30 - j.bx) * hop; b.y = j.by + (Y + 2 - j.by) * hop - Math.sin(hop * Math.PI) * 26; b.im.setPosition(Math.round(b.x - HALF), Math.round(b.y)); if (hop >= 1 && !j.bump) { j.bump = 1; sfx.play('drum'); } }
    else if (b.wet) { b.y = 206 + Math.sin(t * 3) * 2; b.im.sy = 38; b.im.setCrop(0, 0, 60, 24).setPosition(Math.round(b.x - HALF), Math.round(b.y)); }
    if (go > 0 && (X < P.camX - 130 || X > P.camX + 510)) { this.drop(P, b); P.job = null; if (j.again) this.send(P, true); }
  },
  craneSide(P, dt, t, dusk) {
    const hx = Math.round(P.hx), gx = Math.round(P.hx + P.sway), y = Math.round(P.yl), f = P.falling, me = P.me;
    P.trolley.setPosition(hx - 57, 46); P.cab.setPosition(hx - 57, 46); P.grip.setPosition(gx - 31, y - 9); P.lamp.setPosition(gx, y + 30).setAlpha(dusk * 0.7);
    P.ropes.forEach((r, i) => { const x0 = hx + (i ? 9 : -9), x1 = gx + (i ? 9 : -9), dy = y - 8 - 56; r.setPosition(x0, 56).setDisplaySize(1, Math.hypot(x1 - x0, dy)).setRotation(-Math.atan2(x1 - x0, dy)); });
    if (!P.pilot && me.img) { const im = me.img, q = P.pilot = P.S.add.image(0, 0, im.texture.key, im.frame.name).setOrigin(0.5, 1); q.sy = 56; P.actors.add(q); }
    if (P.pilot) { const q = P.pilot; if (me.sheet) q.setFrame(heroFrame(Math.abs(P.hv) < 24 ? 2 : P.hv > 0 ? 1 : 3, 0)); q.setPosition(hx - 39, 46 + 44); q.setCrop(0, 0, q.width, q.height - 14); }
    if (P.load) { const b = P.load; b.x = gx; b.y = y; b.im.setPosition(gx - HALF, y); }
    if (f) { const b = f.b, to = f.u ? FLOOR - f.u.row * ROW : 206; f.vy += 560 * dt; b.y = Math.min(to, b.y + f.vy * dt); const x = f.u ? f.u.s.x + COL[f.u.c] : b.x; b.x += (x - b.x) * Math.min(1, dt * 14); b.im.setPosition(Math.round(b.x - HALF), Math.round(b.y)); if (b.y >= to) this.landed(P, f); }
    // where it would land: a dashed outline and a dotted line down to it
    const u = P.mode === 'carry' ? P.over_ : null, top = u ? FLOOR - u.row * ROW : 0; P.slot.setVisible(!!u); if (u) P.slot.setPosition(u.s.x + COL[u.c] - HALF, top + Math.round(u.s.dy)).setAlpha(0.65 + 0.3 * Math.sin(t * 5)).setTint(P.yl > top - 17 ? 0x9affa0 : 0xffffff);
    P.dots.forEach((q, i) => { const Y = y + 36 + i * 10, lim = u ? top + 4 : P.hx < 110 ? 186 : 226; q.setVisible(P.mode === 'carry' && Y < lim).setPosition(gx - 1, Y); });
    // a gull that likes the beam, until the trolley comes near
    const g = P.sit, away = Math.abs(P.hx - 330) < 70; P.gone_ = away ? P.t : P.gone_ || -99; const a = clamp((P.t - P.gone_) / 1.2, 0, 1), off = away ? Math.min(1, (P.off || 0) + dt * 1.6) : Math.max(0, (P.off || 0) - dt * (a > 0.9 ? 0.5 : 0)); P.off = off; g.setPosition(330 + off * 190, 48 - Math.sin(off * Math.PI * 0.5) * 60 ).setTexture(off > 0 ? 'cr_gull' + Math.floor(t * 8) % 2 : 'cr_sit').setVisible(off < 1);
  },

  over: P => (P.sailT && P.t > P.sailT + 8.5) || P.t > 1200,
  passed: (P, me) => { P.sky.setTexture(titleTex(P.S, true)).setPosition(0, 0).setVisible(true); return me.pts >= NEED; },
  stars: (P, me) => (me.pts >= NEED + 2 ? 3 : me.pts >= NEED + 1 ? 2 : 1),
};
