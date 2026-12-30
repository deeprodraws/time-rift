// Taxis of Paris (chapter 22, September 1914), for one player. The rules are in taxi-rules.js, the pictures in taxi-art.js.
// The German army is close to Paris, and the city's taxi drivers carry soldiers to the front. At every corner two people shout news and one
// has it wrong. Nothing on screen says which, so knowing how the war began is what gets you there.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { newDrive, step, shoutOf, NEWS, NEED, LOST } from './taxi-rules.js';
import { load, titleTex, titleFill, put, myTaxi, bubble, blast, FRAMES, NEAR, sx, sy, sizeAt } from './taxi-art.js';
const DEEP = 8, ease = t => t * t * (3 - 2 * t);

export const taxi = {
  id: 'taxi', solo: true, name: 'Taxis of Paris', quietNames: true, line: 'September 1914. Get the soldiers to the front!',
  how: [['Left, Right', 'Steer. Stop by the curb for soldiers'], ['SPACE', 'Honk, and taxis move out of your way'], ['Corners', 'Two people shout news. Drive to the TRUE side']],
  goal: { text: `${NEED} soldiers or more` }, endWord: 'Done!',
  sky(S) { for (const l of [0, -1, 1]) S.time.delayedCall(200 + (l + 1) * 60, () => myTaxi(S, l)); const k = titleTex(S); load(S, () => titleFill(S)); return k; },

  build(P) {
    const S = P.S; P.w = newDrive(P.rnd); for (const l of [0, -1, 1]) myTaxi(S, l);
    Object.assign(P, { ready: false, views: new Map(), hops: [], from: 'city', turnT: 0, turnS: 1, bubs: [], noteT: 0, endT: 0, honkT: 0, lastS: 0, gone: 0 }); load(S, () => { if (!P.dead) this.lay(P); }); this.count(P);
  },
  lay(P) {
    const S = P.S, img = (box, key, f, x = 0, y = 0, o = 0) => { const i = S.add.image(x, y, key, f).setOrigin(o); box.add(i); return i; }, F = P.floor;
    P.night = img(F, 'taxi_back', 'f0'); P.dawn = img(F, 'taxi_back', 'f1').setAlpha(0); P.roadA = img(F, 'taxi_road', 'f0', 0, 130); P.roadB = img(F, 'taxi_road', 'f0', 0, 130).setVisible(false);
    P.glow = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const r = S.add.rectangle(240, 138 + i * 10, 40 + i * 5, i > 6 ? 2 : 1, i < 4 ? 0xfff0c0 : i < 8 ? 0xb8b4a4 : 0x5c6c90); F.add(r); return r; });
    P.cityA = img(F, 'taxi_city', 'f0'); P.cityB = img(F, 'taxi_city', 'f0').setVisible(false);
    P.stage = S.add.container(0, 0); P.actors.add(P.stage); P.cab = S.add.container(240, 262); P.actors.add(P.cab); P.roof = [-14, 2, 17].map((x, i) => { const m = S.add.image(x, -77 - (i % 2) * 2, 'taxi_things'); put(m, 'man0_8'); m.setVisible(false); P.cab.add(m); return m; }); P.car = S.add.image(0, 0, myTaxi(S, 0)).setOrigin(0.5, 122 / 130); P.cab.add(P.car);
    P.ready = true;
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act(P) { P.press = 0.12; }, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys; p.x = 240; p.y = 262; p.z = 0; p.stun = 0; if (!P.ready) { P.t = Math.min(P.t, 0.01); return; } if (P.phase !== 'play' || P.t < 0) return;
    step(w, dt, { left: !!(k.ArrowLeft || k.KeyA), right: !!(k.ArrowRight || k.KeyD), honk: P.press > 0 }); P.press -= dt;
    for (const [type, a, b, c] of w.out) this.hear(P, type, a, b, c); p.score = w.load; this.count(P); this.words(P); if (w.done) P.endT += dt;
  },
  note(P, small, big, col, secs) { P.noteS = [small, big, col]; P.noteT = P.t + secs; },
  hear(P, type, a, b, ok) {
    const S = P.S, w = P.w, x = sx(w.x, NEAR);
    if (type === 'honk') { sfx.play('alert'); P.honkT = 0.35; P.float(x, 150, 'Beep beep!', CREAM, 12); }
    else if (type === 'bump') { sfx.play('hit'); P.shake(0.35); P.puff(x, 200, a.kind === 'hole' ? 0x8c5868 : 0xd8c8b0, 12, 80, 'pt_puff', 0.5, 0); P.float(x, 150, b ? 'Bump! -1' : 'Bump!', BAD, 15); }
    else if (type === 'in') { sfx.play('pickup'); P.float(clamp(x, 40, 440), 146, '+' + a.n, GOOD, 18); const v = P.views.get(a.id); for (let i = 0; i < a.n; i++) { const m = S.add.image(0, 0, 'taxi_things'); put(m, 'man1_8'); m.setFlipX(a.side > 0); P.actors.add(m); P.hops.push({ m, x: (v ? v.x : 240 + a.side * 160) + i * 16 * a.side, y: v ? v.y : 194, t: -i * 0.12 }); } }
    else if (type === 'shout') { sfx.play('talk'); this.speak(P, a); }
    else if (type === 'turn') {
      this.hush(P); P.turnT = 0.7; P.turnS = b; P.from = P.look || 'city'; sfx.play('whoosh'); const good = NEWS[a.good], bad = NEWS[a.bad];
      if (ok) { sfx.play('ok'); P.float(x, 140, `+${w.gain}`, GOOD, 22); this.note(P, w.row > 1 ? `True! ${w.row} in a row, so ${w.gain} more soldiers` : `True! ${w.gain} more soldiers`, good.why, GOOD, 3.6); }
      else { sfx.play('bad'); P.float(x, 140, w.load || a ? `-${LOST}` : '', BAD, 20); this.note(P, `False news! You got lost`, bad.why, BAD, 4.2); P.remember(`Not true: "${bad.no}" ${bad.why}.`); }
    } else if (type === 'field') { P.look = 'field'; this.note(P, 'Out of the city. The sun is coming up', 'Watch out for shell holes!', GOLD, 5); P.tween({ targets: P.dawn, alpha: 1, duration: 900 }); for (const g of P.glow) P.tween({ targets: g, alpha: 0, duration: 500 }); sfx.play('rumble'); P.boomT = 1; }
    else if (type === 'marne') this.arrive(P);
  },
  // two people at the corner, one on each side
  speak(P, f) {
    const S = P.S; this.hush(P); P.who = P.who == null ? 0 : (P.who + 1) % 3;
    P.bubs = [-1, 1].map(s => { const c = S.add.container(240 + s * 118, 78), g = S.add.image(0, 0, bubble(S, 0)).setOrigin(0.5, 23 / 56), t = P.text(0, -1, shoutOf(f, s), 15, '#2a1828'); P.fit(t, 186, 38, 15); c.add([g, t]); c.s = s; c.g = g; P.signs.add(c); c.setScale(0.6); P.tween({ targets: c, scale: 1, duration: 180, ease: 'Back.easeOut' }); return c; });
  },
  hush(P) { for (const c of P.bubs) c.destroy(); P.bubs = []; },
  words(P) {
    const w = P.w, win = w.load >= NEED;
    if (w.part === 'marne') { if (w.partT < 2.6) P.ask('The Marne River, outside Paris', 'The taxis are here!', GOLD); else if (win) P.ask('The German army is stopped, then pushed back', 'Paris is saved!', GOOD); else P.ask('The front holds, but your line is short', `You brought ${w.load} of ${NEED}`, BAD); }
    else if (P.noteT > P.t) P.ask(...P.noteS); else if (w.part === 'field') P.ask('Follow the taxis to the Marne River', 'Watch out for shell holes!', GOLD); else if (P.bubs.length) P.ask('Only one of them is right', 'Drive to the TRUE news', CREAM); else P.ask('The German army is close to Paris', 'Pick up soldiers at the curb', CREAM);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false); if (!P.ready || P.gone) { if (P.gone) this.bank(P, dt); return; }
    if (P.phase !== 'play' || P.t < 0) P.idleD = (P.idleD || 0) + dt * 10; const D = w.dist + (P.idleD || 0), look = P.look || 'city', turning = P.turnT > 0; if (P.phase === 'play') P.turnT -= dt;
    const u = turning ? ease(clamp(1 - P.turnT / 0.7, 0, 1)) : 1, off = Math.round((1 - u) * 480 * P.turnS), old = off - 480 * P.turnS;
    const pic = (im, n, y) => { const [c, m] = FRAMES[n]; im.setTexture('taxi_' + n, 'f' + (Math.floor((D % m) / m * c) % c)); im.x = y; };
    pic(P.roadA, look === 'city' ? 'road' : 'dirt', off); pic(P.cityA, look, off); P.roadB.setVisible(turning); P.cityB.setVisible(turning); if (turning) { pic(P.roadB, P.from === 'city' ? 'road' : 'dirt', old); pic(P.cityB, P.from, old); }
    P.glowT = (P.glowT || 0) - dt; if (P.glowT < 0) { P.glowT = 0.12; P.glow.forEach((g, i) => { g.x = 240 + Math.round((Math.random() - 0.5) * (6 + i * 2)); g.setVisible(Math.random() > 0.12); g.scaleX = 0.7 + Math.random() * 0.4; }); }
    this.things(P, dt, off); this.mine2(P, dt, D); P.bubs.forEach(c => { const on = Math.sign(w.x || w.vx || -1) === c.s; c.g.setTexture(bubble(P.S, on)); });
    if (look === 'field' && (P.boomT -= dt) < 0) { P.boomT = 1.2 + Math.random() * 1.4; this.boom(P, P.floor, 60 + Math.random() * 360, 131); sfx.play('boom'); }
  },
  // a shell lands far away: a flash of a few flat colors, then smoke that rises and thins out
  boom(P, box, x, y) { const e = P.S.add.image(Math.round(x), y, blast(P.S), 'b0').setOrigin(0.5, 1); box.add(e); for (let i = 1; i < 6; i++) P.S.time.delayedCall(i * 130, () => { if (!e.active) return; if (i < 5) e.setFrame('b' + i); else e.destroy(); }); },
  things(P, dt, off) {
    const w = P.w, S = P.S, show = (id, key, X, d, flip, lift = 0) => {
      const Y = d + DEEP; let v = P.views.get(id); if (Y < 6.6 || Y > 96) { if (v) v.im.setVisible(false); return; } if (!v) { v = { im: S.add.image(0, 0, 'taxi_things') }; P.stage.add(v.im); P.views.set(id, v); }
      const k = key + '_' + sizeAt(Y); if (v.k !== k) { put(v.im, k); v.k = k; } const a = v.im; if (flip) a.setFlipX(true).setOrigin(1 - a.originX, a.originY); if (flip) v.k = ''; v.x = Math.round(sx(X, Y)) + off; v.y = Math.round(sy(Y)) - lift; a.setPosition(v.x, v.y).setVisible(true); a.dep = -Y; v.seen = true; };
    for (const v of P.views.values()) v.seen = false; const beat = Math.floor((P.t + 9) * 4) % 2;
    for (const c of w.cars) show(c.id, c.kind, c.x, c.y - w.dist, false, c.kind !== 'hole' && Math.floor(P.t * 7 + c.id) % 3 === 0 ? 1 : 0);
    for (const m of w.men) for (let i = 0; i < m.n; i++) show(i ? m.id + 0.5 : m.id, m.st === 'wait' ? 'man' + ((beat + i) % 2) : 'man0', m.side * (7.1 + i * 0.95), m.y - w.dist + i * 1.2, m.side > 0);
    if (w.fork && w.fork.y - w.dist < 90) for (const s of [-1, 1]) show(w.fork.id + (s > 0 ? 0.25 : 0.75), `p${((P.who || 0) + (w.fork.st === 'far' ? 1 : 0) + (s > 0 ? 1 : 0)) % 3}${w.fork.st === 'shout' ? beat : 0}`, s * 7.1, w.fork.y - w.dist, s > 0);
    if (w.part === 'field') for (let i = 0; i < clamp(Math.ceil(w.load / 6), 2, 6); i++) show('c' + i, 'taxi', Math.sin((w.dist + i * 14) / 24) * 1.4, 26 + i * 9 + i * i * 1.2, false, Math.floor(P.t * 7 + i) % 3 === 0 ? 1 : 0);
    for (const [id, v] of P.views) if (!v.seen) { v.im.destroy(); P.views.delete(id); } P.stage.list.sort((a, b) => a.dep - b.dep);
  },
  mine2(P, dt, D) {
    const w = P.w, x = Math.round(sx(w.x, NEAR)), hit = w.stun > 0, lean = P.turnT > 0 ? P.turnS : Math.abs(w.vx) > 2 ? Math.sign(w.vx) : 0; P.cab.setPosition(x + (hit ? Math.round(Math.sin(P.t * 40) * 1.5) : 0), 262 - (Math.floor(D / 1.7) % 2)); P.car.setTexture(myTaxi(P.S, lean)); P.roof.forEach((m, i) => m.setVisible(w.load >= (i + 1) * 10));
    P.smoke = (P.smoke || 0) - dt; if (P.smoke < 0) { P.smoke = 0.16; P.puff(x - 28, 258, 0x9cb0c4, 1, 14, 'pt_puff', 0.5, -14); }
    for (let i = P.hops.length - 1; i >= 0; i--) { const h = P.hops[i]; h.t += dt * 2.3; const t = clamp(h.t, 0, 1); h.m.setPosition(Math.round(h.x + (x - h.x) * t), Math.round(h.y + (196 - h.y) * t - Math.sin(t * 3.14) * 34)).setVisible(h.t > 0 || i === 0); if (h.t >= 1) { h.m.destroy(); P.hops.splice(i, 1); } }
  },

  // the big ending: every six soldiers you brought are one more taxi in the line at the Marne
  arrive(P) {
    const S = P.S, w = P.w; P.gone = 1; P.stage.setVisible(false); P.cab.setVisible(false); for (const h of P.hops) h.m.destroy(); P.hops = []; const b = P.bankBox = S.add.container(0, 0); P.floor.add(b); b.add(S.add.image(0, 0, 'taxi_back', 'f2').setOrigin(0)); P.runBox = S.add.container(0, 0); b.add(P.runBox); P.rowBox = S.add.container(0, 0); b.add(P.rowBox);
    const f = S.add.rectangle(0, 0, 480, 270, 0xfff4dc).setOrigin(0); P.fx.add(f); P.tween({ targets: f, alpha: 0, duration: 700 }); sfx.play('arrive'); const n = clamp(Math.ceil(w.load / 6), 1, 12);
    P.cabs = Array.from({ length: n }, (_, i) => { const row = i % 2, im = S.add.image(-90, 0, 'taxi_things'); put(im, 'st_0'); return { im, row, y: row ? 211 : 194, x: -80 - i * 44, to: 392 - Math.floor(i / 2) * 76 + row * 18, out: false, i }; }); for (const c of [...P.cabs].sort((a, c2) => a.row - c2.row)) P.rowBox.add(c.im); P.run = []; P.boomT = 0.6;
  },
  bank(P, dt) {
    const S = P.S, w = P.w, win = w.load >= NEED; if ((P.boomT -= dt) < 0) { P.boomT = 0.7 + Math.random(); this.boom(P, P.runBox, 30 + Math.random() * 300, 107); sfx.play('boom'); }
    for (const c of P.cabs) { const left = c.to - c.x; if (left > 0.5) c.x += Math.min(left, Math.max(12, Math.min(300, left * 2.6 + 30)) * dt); put(c.im, 'st_' + (Math.floor(c.x / 5) % 4 + 4) % 4).setPosition(Math.round(c.x), c.y - (left > 4 && Math.floor(P.t * 9 + c.i) % 2 ? 1 : 0));
      if (left < 30 && !c.out) { c.out = true; for (let k = 0; k < 3; k++) { const m = S.add.image(0, 0, 'taxi_things'); put(m, 'man0_8'); P.runBox.add(m); P.run.push({ m, x: c.to + 20 + k * 14, y: 178, t: -k * 0.2, v: 34 + Math.random() * 20, ty: 146 + Math.random() * 22, q: Math.random() * 6 }); } sfx.play('tick'); } }
    for (const r of P.run) { r.t += dt; const go = r.t > 0; if (go) { r.y += (r.ty - r.y) * Math.min(1, dt * 1.4); r.x += r.v * dt; } r.m.setVisible(go).setPosition(Math.round(r.x), Math.round(r.y - (Math.floor(r.t * 8 + r.q) % 2 ? 2 : 0))); } P.runBox.list.sort((a, b) => (a.y || 0) - (b.y || 0));
    if (!P.told && w.partT > 2.6) { P.told = true; if (win) { sfx.play('win'); P.shout('Paris is saved!', GOLD, 72, 20); P.shake(0.2); } else sfx.play('lose'); }
  },

  over(P) { return P.w.done && P.endT > 0.8; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 30 ? 3 : P.w.load >= NEED + 14 ? 2 : 1; },
};
