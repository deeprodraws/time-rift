// The Emperor's Rider (chapter 21, Japan from 1868 to 1877), for one player. The rules are in rider-rules.js, the pictures in rider-art.js.
// You gallop past Mount Fuji while the emperor's orders pile up. An order says what the country wants, never which thing to cut, so knowing
// why the old Japan was taken apart is what wins. Then, in 1877, the last samurai ride at you.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { newRide, step, KINDS, LAWS, NEED, WAR } from './rider-rules.js';
import { skyTex, LAND, paintLand, thing, heroRide, foeRide, KIND_KEYS, SUN, LY, HERO, HX, HY, HW, HH, TW, TH, FRAMES, STRIDE } from './rider-art.js';

const laneY = l => LY[0] + (LY[2] - LY[0]) / 2 * l, frameOf = d => ((Math.floor(d / STRIDE) % FRAMES) + FRAMES) % FRAMES;

export const rider = {
  id: 'rider', solo: true, name: 'The Emperor\'s Rider', quietNames: true, line: 'Japan, 1868. A new emperor, and new orders',
  how: [['Up, Down', 'Change lanes on the road'], ['SPACE', 'Cut down what the orders have ended'], ['Think', 'Spare the rest, or lose 2 points']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky: S => { LAND.forEach((f, i) => S.time.delayedCall(60 + i * 45, () => f(S))); KIND_KEYS.forEach((k, i) => S.time.delayedCall(500 + i * 30, () => thing(S, k))); for (let i = 0; i < FRAMES; i++) S.time.delayedCall(1150 + i * 35, () => heroRide(S, i)); return skyTex(S); },

  build(P) {
    const S = P.S; paintLand(S); for (const k of KIND_KEYS) thing(S, k); for (let i = 0; i < FRAMES; i++) heroRide(S, i); P.w = newRide(P.rnd);
    const add = (box, key, x = 0, y = 0, ox = 0, oy = 0) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor;
    add(F, 'rider_sky'); P.day = add(F, 'rider_day').setAlpha(0); P.sun = add(F, 'rider_sun', SUN[0], SUN[1], 0.5, 0.5); P.sunD = add(F, 'rider_sun_d', SUN[0], SUN[1], 0.5, 0.5).setAlpha(0); add(F, 'rider_fuji');
    P.layers = []; const strip = (key, y, k, box = F) => { const a = add(box, key, 0, y), b = add(box, key, 480, y); P.layers.push([a, b, k]); };
    strip('rider_far', 0, 0.04); strip('rider_near', 0, 0.1); add(F, 'rider_water', 0, 187); P.glit = add(F, 'rider_glit_0', SUN[0], 187, 0.5, 0); P.train = add(F, 'rider_train', 520, 172).setVisible(false); strip('rider_fields', 184, 0.36); strip('rider_road', 210, 1);
    P.trees = [0, 1].map(i => ({ im: add(F, 'rider_cedar', 0, -7, 0.5, 0), x: 300 + i * 430 }));
    P.stage = S.add.container(0, 0); P.actors.add(P.stage); P.hero = add(P.stage, heroRide(S, 0), 0, 0, HX / HW, HY / HH); P.sh = add(P.stage, 'rider_shadow', 0, 0, 0.5, 0.5); strip('rider_grass', 252, 1.25, P.fx);
    P.cut = add(P.fx, 'rider_cut_0', 0, 0, 0, 0.5).setVisible(false);
    // the orders so far hang here the whole ride. They say what is wanted, never which thing.
    P.scroll = S.add.container(3, 46); P.hud.add(P.scroll); add(P.scroll, 'rider_scroll'); P.scroll.add(P.text(52, 13, 'The orders', 11, '#8c2c40'));
    Object.assign(P, { views: new Map(), foes: new Map(), bits: [], dustT: 0, pressCut: 0, up1: 0, dn1: 0, noteT: 0, told: new Set(), endT: 0, swing: 0, flash: null }); this.count(P);
  },
  count(P) { const c = P.w.cuts; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act(P) { P.pressCut = 0.12; }, mine() {}, bot() {}, step() {},

  // the whole round runs here, once a frame
  move(P, p, dt) {
    const w = P.w, k = P.keys, up = !!(k.ArrowUp || k.KeyW), dn = !!(k.ArrowDown || k.KeyS), i = {}; p.x = HERO; p.y = laneY(w.ly); p.z = 0; p.stun = 0;
    if (P.phase !== 'play' || P.t < 0) { P.wasUp = up; P.wasDn = dn; return; }
    if (up && !P.wasUp) P.up1 = 0.18; if (dn && !P.wasDn) P.dn1 = 0.18; P.wasUp = up; P.wasDn = dn; const busy = Math.abs(w.lane - w.ly) > 0.5; i.up = P.up1 > 0 && !busy; i.down = P.dn1 > 0 && !busy && !i.up; i.cut = P.pressCut > 0; P.up1 -= dt; P.dn1 -= dt; P.pressCut -= dt;
    step(w, dt, i); for (const [type, a] of w.out) this.hear(P, type, a); p.score = w.cuts; this.count(P); this.words(P); if (w.done) P.endT += dt;
  },
  note(P, small, big, col, secs) { P.noteS = [small, big, col]; P.noteT = P.t + secs; },
  hear(P, type, a) {
    const S = P.S, w = P.w, y = laneY(w.ly), x = HERO + 50;
    if (type === 'law') {
      const L = LAWS[a], c = S.add.container(8, 25 + a * 11.5); c.add([S.add.rectangle(3, 1, 4, 4, 0xe0604c), P.text(9, 0, L.short, 11, '#3c2430', { ox: 0, align: 'left' })]); P.scroll.add(c); c.setAlpha(0).setScale(1.5);
      P.tween({ targets: c, scale: 1, alpha: 1, duration: 260, ease: 'Quad.easeIn' }); this.note(P, `${L.when}. A new order from the emperor`, L.big, GOLD, 3.6); sfx.play('drum'); if (a === 2) P.trainT = 5;
    } else if (type === 'lane') { sfx.play('tick'); P.puff(HERO - 10, y + 2, 0xd8b09c, 4, 30, 'pt_puff', 0.4, 0); }
    else if (type === 'swing') { P.swing = 0.17; sfx.play('whoosh'); }
    else if (type === 'right') { const K = KINDS[a.kind]; sfx.play('crack'); sfx.play('ok'); P.shake(0.12); P.float(x + 10, y - 52, '+1', GOOD, 18); this.split(P, a, 1); if (!P.told.has(a.kind) && P.noteT < P.t) this.note(P, `Yes: ${K.name}`, K.why, GOOD, 2); P.told.add(a.kind); }
    else if (type === 'wrong') { const K = KINDS[a.kind], late = K.law != null, s = late ? K.yet : K.why; sfx.play('bad'); P.shake(0.35); P.float(x + 10, y - 52, late ? 'Too early! -2' : 'Keep that! -2', BAD, 16); this.split(P, a, 0); this.note(P, `${late ? 'Too early' : 'Not that'}: ${K.name}`, s, BAD, 3.2); P.remember(`${K.name}: ${s}`); }
    else if (type === 'bump') { sfx.play('hit'); P.shake(0.3); P.float(x, y - 52, 'You rode into it', CREAM, 14); P.puff(x - 10, y - 10, 0xd8b09c, 9, 60, 'pt_puff', 0.5, 0); const v = P.views.get(a.id); if (v) { v.off = true; P.tween({ targets: v.im, alpha: 0.2, duration: 300 }); } if (KINDS[a.kind].law != null && KINDS[a.kind].law <= w.law) P.remember(`${KINDS[a.kind].name}: ${KINDS[a.kind].why}`); }
    else if (type === 'missed') { const K = KINDS[a.kind]; if (!P.told.has(a.kind)) P.remember(`${K.name}: ${K.why}`); const v = P.views.get(a.id); if (v) v.miss = true; }
    else if (type === 'war') { P.noteT = 0; sfx.play('alarm'); P.shout('1877', GOLD, 104, 28); }
    else if (type === 'charge') sfx.play('rumble');
    else if (type === 'beat' || type === 'chief') { sfx.play('hit'); sfx.play('crack'); const big = type === 'chief'; P.shake(big ? 0.6 : 0.25); P.float(x + 14, y - 58, big ? '+2' : '+1', GOOD, 18); P.puff(x + 14, y - 44, 0xfff0c8, big ? 22 : 9, big ? 130 : 80, 'pt_star', 0.6, 60); if (big) { sfx.play('win'); P.flash = P.S.add.rectangle(0, 0, 480, 270, 0xfff4dc).setOrigin(0).setAlpha(0.85); P.fx.add(P.flash); P.tween({ targets: P.flash, alpha: 0, duration: 700 }); } }
    else if (type === 'struck') { sfx.play('hit'); P.shake(0.45); P.float(x, y - 54, 'He got past!', BAD, 16); }
    else if (type === 'leader') { sfx.play('phase'); P.shout('Their leader!', BAD, 104, 20); }
  },
  split(P, o, ok) {
    const v = P.views.get(o.id); if (!v) return; v.im.setVisible(false); v.tag.setVisible(false); const S = P.S, x = HERO + o.x - P.w.dist, y = laneY(o.lane);
    for (const n of ['a', 'b']) { const im = S.add.image(x, y, `rider_t_${o.kind}_${n}`).setOrigin(0.5, (TH - 3) / TH); P.stage.add(im); im.dep = o.lane * 10 + 1; P.bits.push({ im, x: o.x, y, dx: 0, dy: 0, vx: n === 'a' ? 150 : -10, vy: n === 'a' ? -120 : 0, g: n === 'a' ? 420 : 0, t: 1.1, up: n === 'a' }); } P.puff(x, y - 24, ok ? 0xffe8b0 : 0xd89c90, 8, 70, 'pt_px', 0.6, 120);
  },
  words(P) {
    const w = P.w, L = LAWS[Math.max(0, w.law)];
    if (w.done) P.ask('1877: the last samurai uprising is over', 'The new Japan stays', GOOD);
    else if (w.war === 'chief') P.ask('Their leader rides straight at you', 'Wait for it, then SPACE!', GOLD);
    else if (w.war) P.ask('1877. Samurai lost their rank and pay, so they rise up', 'Meet each one, then SPACE!', BAD);
    else if (P.noteT > P.t) P.ask(...P.noteS); else P.ask(`${L.when}. The newest order`, L.big, CREAM);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, S = P.S, me = P.me, T = P.t + 9; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false);
    const idle = P.phase !== 'play' || P.t < 0; if (idle) P.idleD = (P.idleD || 0) + dt * 150; const D = w.dist + (P.idleD || 0), rise = clamp(w.t / (WAR + 8), 0, 1), day = clamp((rise - 0.25) / 0.7, 0, 1);
    if (!P.foesMade || P.foesMade < FRAMES * 2) if (w.t > 8 && (P.foeWait = (P.foeWait || 0) - dt) < 0) { P.foeWait = 0.5; const n = P.foesMade || 0; foeRide(S, n % FRAMES, n >= FRAMES); P.foesMade = n + 1; }
    P.day.setAlpha(day); const sy = Math.round(SUN[1] - rise * 58); P.sun.setY(sy).setAlpha(1 - day * 0.75); P.sunD.setY(sy).setAlpha(day); P.glit.setTexture('rider_glit_' + (Math.floor(T * 4) % 2)).setAlpha(0.9 - day * 0.5);
    for (const [a, b, k] of P.layers) { const x = -(Math.floor(D * k) % 480); a.x = x; b.x = x + 480; }
    for (const t of P.trees) { let x = t.x - D; const span = 860; x = ((x + 100) % span + span) % span - 100; t.im.x = Math.round(x); }
    if (P.trainT != null) { P.trainT -= dt; if (P.trainT < 0) { P.train.setVisible(true); P.train.x -= 46 * dt; P.steam = (P.steam || 0) - dt; if (P.steam < 0 && P.train.x < 470) { P.steam = 0.14; const im = S.add.image(P.train.x + 160, 170, 'pt_puff').setTint(0xf4e4dc).setAlpha(0.8).setScale(0.7); P.floor.addAt(im, P.floor.getIndex(P.train)); P.tween({ targets: im, x: im.x - 60, y: 152, alpha: 0, scale: 1.8, duration: 1500, onComplete: () => im.destroy() }); } if (P.train.x < -200) { P.train.setVisible(false); P.trainT = null; } } }
    // the horse
    const y = laneY(w.ly), stumble = w.stun > 0; P.hero.setTexture(heroRide(P.S, frameOf(D))).setPosition(HERO, Math.round(y + (stumble ? Math.sin(P.t * 30) * 1.5 : 0))); P.hero.dep = w.ly * 10 + 2; P.sh.setPosition(HERO, y + 1); P.sh.dep = -1; P.hero.setTint(stumble && Math.floor(P.t * 12) % 2 ? 0xff9c90 : 0xffffff);
    P.dustT -= dt; if (P.dustT < 0 && !idle) { P.dustT = 0.09; P.puff(HERO - 40, y - 1, 0xc8a090, 1, 16, 'pt_puff', 0.55, -10); }
    P.swing -= dt; const c = P.swing > 0; P.cut.setVisible(c); if (c) P.cut.setTexture('rider_cut_' + clamp(Math.floor((0.17 - P.swing) / 0.057), 0, 2)).setPosition(HERO + 4, Math.round(y - 38));
    this.things(P, dt); this.riders(P, dt); P.stage.list.sort((a, b) => (a.dep || 0) - (b.dep || 0));
  },
  things(P, dt) {
    const w = P.w, S = P.S;
    for (const o of w.things) if (!P.views.has(o.id)) { const im = S.add.image(0, 0, 'rider_t_' + o.kind).setOrigin(0.5, (TH - 3) / TH); P.stage.add(im); im.dep = o.lane * 10 + 1; const tag = S.add.container(0, 0); tag.add([S.add.image(0, 0, 'rider_tag'), P.text(0, -0.5, KINDS[o.kind].name, 11, '#3c2430')]); P.signs.add(tag); P.views.set(o.id, { o, im, tag, k: 0 }); }
    for (const [id, v] of P.views) {
      const x = HERO + v.o.x - w.dist, y = laneY(v.o.lane); if (!w.things.includes(v.o)) { v.im.destroy(); v.tag.destroy(); P.views.delete(id); continue; } v.im.setPosition(Math.round(x), y);
      // the name waits at the edge of the picture, then sits on top of the thing once it rides in
      if (v.o.st === 'cut') continue; v.k += ((x < 456 ? 1 : 0) - v.k) * Math.min(1, dt * 7); v.tag.setPosition(Math.round(Math.min(432, x)), Math.round((y - 14) * (1 - v.k) + (y - TH - 5) * v.k)); v.tag.setAlpha(v.off ? Math.max(0, v.tag.alpha - dt * 5) : x < HERO - 6 ? Math.max(0, 1 - (HERO - 6 - x) / 40) : 1); if (v.miss) v.im.setTint(0xb0a4c0);
    }
    for (let i = P.bits.length - 1; i >= 0; i--) { const b = P.bits[i]; b.t -= dt; b.vy += b.g * dt; b.dx += b.vx * dt; b.dy = Math.min(b.up ? 30 : 0, b.dy + b.vy * dt); b.im.setPosition(Math.round(HERO + b.x + b.dx - w.dist), Math.round(b.y + b.dy)).setAlpha(clamp(b.t * 2.4, 0, 1)); if (b.t < 0) { b.im.destroy(); P.bits.splice(i, 1); } }
  },
  riders(P, dt) {
    const w = P.w, S = P.S;
    for (const r of w.riders) if (!P.foes.has(r.id)) { const im = S.add.image(0, 0, foeRide(S, 0, r.chief)).setOrigin((HW - HX) / HW, HY / HH), sh = S.add.image(0, 0, 'rider_shadow'); sh.dep = -1; P.stage.add([sh, im]); P.foes.set(r.id, { r, im, sh, fall: 0, a: 1 }); }
    for (const [id, v] of P.foes) { const r = v.r, x = HERO + r.x - w.dist, y = laneY(r.chief && r.st === 'up' ? w.ly : r.lane); if (!w.riders.includes(r)) { v.im.destroy(); v.sh.destroy(); P.foes.delete(id); continue; } if (r.y == null || r.st === 'up') r.y = y;
      if (r.st === 'down') { v.fall += dt; v.a = Math.max(0, 1 - v.fall * 1.7); } v.im.setTexture(foeRide(S, frameOf(-r.x * 1.5), r.chief)).setPosition(Math.round(x + v.fall * 90), Math.round(r.y - (r.st === 'down' ? Math.sin(Math.min(1, v.fall * 2) * 3.1) * 12 : 0))).setAlpha(v.a); v.im.dep = (r.lane) * 10 + 3; v.sh.setPosition(Math.round(x + v.fall * 90), r.y + 1).setAlpha(v.a); }
  },

  over(P) { return P.w.done && P.endT > 1.6; },
  passed(P) { return P.w.cuts >= NEED; },
  stars(P) { return P.w.cuts >= NEED + 14 ? 3 : P.w.cuts >= NEED + 6 ? 2 : 1; },
};
