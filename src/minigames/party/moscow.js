// First Burger in Moscow (chapter 30), for one player: the Soviet Union from about 1980 to 1991, seen from behind a counter.
// The board says what the PLAN orders, the bubbles say what PEOPLE want. The news tells what happened, and the player must know who
// decides now: only food for the right side counts, and the rest is wasted. The rules are in moscow-rules.js, the art in moscow-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as M from './moscow-rules.js';
import { skyTex, paintBack, paintFront, loadSprites, POS, LOOKS, CASTN, SUN, SIGN, FOOT } from './moscow-art.js';

const NEED = 16, CROWD = [0.34, 0.42, 0.48, 0.58, 1, 0.8, 1], ease = k => 1 - (1 - k) ** 3;

export const moscow = {
  id: 'moscow', solo: true, name: 'First Burger in Moscow', quietNames: true, line: 'Moscow, 1980 to 1991. Feed the longest line in town',
  how: [['Arrows', 'Run around the kitchen'], ['SPACE', 'Take food. At the counter, hand it over'], ['Think', 'Who decides now: the plan or the people?']],
  goal: { text: `${NEED} points. Wasted food takes points away` }, endWord: 'The Soviet Union ends',
  sky: S => { S.time.delayedCall(60, () => paintBack(S)); S.time.delayedCall(170, () => paintFront(S)); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; paintBack(S); paintFront(S); const R = P.R = M.newRun(P.rnd);
    const add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.far = S.add.container(0, 0); P.view.addAt(P.far, P.view.getIndex(P.world)); const far = P.far;
    P.sun = add(far, 'mo_sun', SUN[0], SUN[1] - 6, 0.5, 0.5); P.land = [P.sky, add(far, 'mo_city', 0, 0), add(far, 'mo_square', 0, 132)]; const sx = SIGN[0] - 70, sy = SIGN[1] - 60; P.halo = add(far, 'mo_halo', SIGN[0], SIGN[1], 0.5, 0.5).setAlpha(0).setBlendMode('ADD'); add(far, 'mo_sign0', sx, sy); P.lit = add(far, 'mo_sign1', sx, sy).setAlpha(0);
    // the line. Place 0 is the next one to be served; far places are drawn first
    P.looks = POS.map(() => Math.floor(P.rnd() * LOOKS)); P.crowd = POS.map(([x, y, z]) => { const im = S.add.image(x, y, 'mo_mini', `${z}_0_0`).setOrigin(...FOOT).setAlpha(0); im.z = -1; return im; }); [...P.crowd].map((im, i) => [im, POS[i][1]]).sort((a, b) => a[1] - b[1]).forEach(([im]) => far.add(im));
   
    P.flakes = Array.from({ length: 44 }, (_, i) => { const f = S.add.rectangle(0, 0, i % 7 ? 1 : 2, i % 7 ? 1 : 2, 0xfff4ec).setAlpha(0.45 + (i % 5) * 0.1); f.a = P.rnd() * 480; f.b = P.rnd() * 180; f.v = 11 + (i % 7 ? 0 : 9) + (i % 4) * 4; far.add(f); return f; });
    P.ghosts = []; P.cust = R.who.map((c, i) => ({ c, look: (i * 3) % CASTN, im: add(far, 'mo_c0', c.x, 190, 0.5, 1).setVisible(false), pop: 0 })); add(far, 'mo_counter', 0, 187); add(far, 'mo_floor', 0, 213);
    P.cust.forEach(q => { q.bub = add(far, 'mo_bub', q.c.x, 117, 0.5, 0).setVisible(false); q.food = null; });
    add(P.actors, 'mo_benchL', 0, 214, 0, 0, 300); P.red = add(P.actors, 'mo_benchR', 0, 214, 0, 0, 300).setVisible(false); P.cloth = add(P.actors, 'mo_benchC', 0, 214, 0, 0, 302);
    const word = (x, y, s, col, size = 12) => { const t = P.text(x, y, s, size, col); t.setStroke('#120a18', 3); t.sy = 303; P.actors.add(t); return t; }; P.nPlan = word(118, 262, '', '#e8ecf8'); P.nWish = word(360, 262, '', '#ffe0a8');
    P.view.addAt(add(far, 'mo_awn', 0, 0), P.view.getIndex(P.hud)); P.board = add(far, 'mo_board', 10, 13); const bt = P.text(31, 25, 'PLAN', 11, '#fff4d8'); far.add(bt);
    const plate = S.add.rectangle(6, 2, 66, 15, 0x1c1030).setOrigin(0).setStrokeStyle(1, 0x120a18); P.hud.addAt(plate, 0);
    P.verBack = S.add.rectangle(240, 60, 250, 20, 0x1c1030, 0.94).setStrokeStyle(1, 0xffd75e).setVisible(false); P.ver = P.text(240, 60, '', 14, CREAM).setVisible(false); P.hud.add([P.verBack, P.ver]);
    P.tip = P.text(0, 0, 'SPACE', 12, '#1a1030'); P.tipBox = S.add.rectangle(0, 0, 44, 15, 0xffd75e).setStrokeStyle(1, 0x120a18); P.fx.add([P.tipBox, P.tip]);
    Object.assign(P, { press: false, adv: 0, verT: -9, dusk: 0, glow: 0, ready: false, dish: null, bench: [] }); P.me.x = R.x; P.me.y = R.y; this.count(P);
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.bench = M.FOODS.map((k, i) => add(P.actors, 'moscow_food', M.FX[i], 256, 0.5, 1, 301, k).setVisible(i < 3)); P.dish = add(far, 'moscow_food', 31, 62, 0.5, 1, 0, M.FOODS[R.plan]); P.cust.forEach(q => { q.food = add(far, 'moscow_food', q.c.x, 149, 0.5, 1, 0, 'soup').setVisible(false); }); P.hand = add(P.actors, 'moscow_food', 0, 0, 0.5, 1, 0, 'soup').setVisible(false); P.ready = true; });
  },
  count(P) { const R = P.R, n = R.good - R.waste; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : n < 0 ? BAD : GOLD); P.nPlan.setText(`For the plan: ${R.n.plan}`); P.nWish.setText(`For the people: ${R.n.people}`); P.me.score = n * 10; },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0), go = P.press; P.press = false;
    M.step(R, dt, ix, iy, go); P.t = R.t; P.dx = ix; P.dy = iy; for (const e of R.out) this.happen(P, e);
    const a = M.AT[R.beat], b = M.AT[R.beat + 1], left = clamp((b - R.t) / (b - a), 0, 1), N = R.news[R.beat]; P.bar.scaleX = left; P.bar.setFillStyle(b - R.t < 3 ? 0xff6a5a : 0xffd75e); P.ask(N.say, N.sub, CREAM);
  },
  happen(P, [what, a, b, c]) {
    const R = P.R;
    if (what === 'take') { sfx.play('pickup'); P.tween({ targets: P.hand, scale: { from: 0.6, to: 1 }, duration: 110 }); }
    else if (what === 'serve') {
      const q = P.cust[a.i]; sfx.play(b === 'people' ? 'ok' : 'tick'); P.float(a.x, 150, b === 'people' ? 'Yum!' : 'Fine.', b === 'people' ? GOLD : '#d8dcec', 13);
      const g = P.add(P.far, 'mo_c' + q.look, q.im.x, q.im.y, 0.5, 1), f = P.add(P.far, 'moscow_food', q.im.x, q.im.y - 4, 0.5, 1, 0, M.FOODS[c]); for (const o of [f, g]) P.far.moveBelow(o, P.cust[0].im); P.ghosts.push({ g, f, look: q.look, dir: a.x < 240 ? -1 : 1, t: 0 }); const free = [...Array(CASTN).keys()].filter(k => !P.cust.some(o => o.look === k)); q.look = free[Math.floor(P.rnd() * free.length)]; q.pop = 0; P.adv = 1; P.looks.push(P.looks.shift()); this.count(P);
    }
    else if (what === 'no') { sfx.play('bad'); P.float(a.x, 150, 'Not that', BAD, 13); } else if (what === 'empty') P.float(a.x, 150, 'Get food first', CREAM, 13);
    else if (what === 'settle') {
      const N = R.news[a], who = N.boss === 'plan' ? 'The plan' : 'The people', good = b >= c; this.count(P); P.ver.setText(b + c ? `${who} decided: ${b ? '+' + b : '0'}${c ? `, ${c} wasted` : ''}` : `${who} decided`).setColor(good && b ? GOOD : BAD); P.verT = R.t; P.verBack.setSize(P.ver.width + 24, 20).setX(240 - (P.ver.width + 24) / 2 + (P.ver.width + 24) / 2);
      sfx.play(good && b ? 'ok' : 'lose'); if (c) { P.remember(N.why); P.shake(0.15); }
    }
    else if (what === 'news') {
      if (P.dish) { P.dish.setFrame(M.FOODS[R.plan]); P.tween({ targets: [P.dish], scale: { from: 1.35, to: 1 }, duration: 240 }); } if (a) sfx.play(a === M.COUP ? 'alarm' : 'drum');
      if (a === M.OPENING) { P.red.setVisible(true); P.bench.forEach(o => o.setVisible(true)); P.tween({ targets: P.cloth, y: 274, duration: 480, ease: 'Quad.easeIn' }); for (let i = 0; i < 5; i++) P.puff(270 + i * 45, 246, 0xe8dcf4, 4, 40, 'pt_puff', 0.6, -10); }
      if (a === M.COUP) P.shake(0.4);
      if (a === M.OPENING || a === M.LAST) { sfx.play('win'); P.shout(a === M.LAST ? 'Feed them all!' : 'Open!', GOLD, 96); for (let i = 0; i < 26; i++) P.puff(SIGN[0] - 24 + (i % 9) * 6, SIGN[1] - 16 + (i % 5) * 8, i % 2 ? 0xffe070 : 0xff8c5c, 1, 60, 'pt_px', 1, 40); }
    }
  },
  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.vx; p.vy = R.vy; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, T = P.t + 9, play = P.phase === 'play', last = R.beat === M.LAST; P.camX = 0; me.chip.setVisible(false); me.tag.setAlpha(0); if (me.mark) me.mark.setAlpha(0);
    // the light: the sun goes down behind the city, and the sign takes over
    P.sun.y = Math.round(SUN[1] - 6 + clamp(P.t / M.TIME, 0, 1) * 34); const on = R.beat === M.OPENING || last ? 1 : 0; P.glow += (on - P.glow) * Math.min(1, dt * 5); P.dusk += ((R.beat === M.COUP ? 0.95 : last ? 0.8 : R.beat === M.OPENING ? 0.3 : 0) - P.dusk) * Math.min(1, dt * 1.6);
    const blink = on && P.glow < 0.9 ? (Math.floor(T * 18) % 2 ? 1 : 0.3) : 1; P.lit.setAlpha(P.glow * blink); P.halo.setAlpha(P.glow * blink * (last ? 0.85 + Math.sin(T * 5) * 0.15 : 0.5)).setScale(last ? 1.5 : 1);
    const mixTo = (c, k) => [16, 8, 0].reduce((s, b) => s | Math.round(255 + ((c >> b & 255) - 255) * k) << b, 0), shade = mixTo(R.beat === M.COUP ? 0x5a5890 : 0x7468b8, P.dusk), sunset = mixTo(0xff9c70, clamp(P.t / M.TIME, 0, 1) ** 2); if (shade !== P.shadeWas) { P.shadeWas = shade; for (const o of P.land) o.setTint(shade); P.crowd.forEach(o => o.setTint(mixTo(0x9088c8, P.dusk))); } P.sun.setTint(sunset);
    // the line moves up one place for each person served
    P.adv = Math.max(0, P.adv - dt / 0.35); const show = CROWD[R.beat] * POS.length; P.crowd.forEach((im, i) => { const [x, y, z] = POS[i], n = POS[i + 1] || POS[i], k = P.adv * P.adv, hop = last ? Math.round(Math.abs(Math.sin(T * 6 + i * 2.1)) * (1 + z * 0.5)) : 0; im.alpha += ((i < show ? 1 : 0) - im.alpha) * Math.min(1, dt * 4); im.setVisible(im.alpha > 0.03); const key = `${z}_${P.looks[i]}_${x < SUN[0] ? 1 : 0}`; if (im.z !== key) { im.z = key; im.setFrame(key); } im.setPosition(Math.round(x + (n[0] - x) * k), Math.round(y + (n[1] - y) * k) - hop); });
    P.ghosts = P.ghosts.filter(q => { q.t += dt / 0.55; if (q.t >= 1) { q.g.destroy(); q.f.destroy(); return false; } const x = Math.round(q.dir * q.t * 34), y = 190 - Math.round(Math.abs(Math.sin(q.t * 9)) * 3); q.x0 = q.x0 ?? q.g.x; q.g.setTexture('mo_c' + q.look + (Math.floor(q.t * 6) % 2 ? '_w' : '')).setPosition(q.x0 + x, y).setAlpha(1 - q.t ** 3); q.f.setPosition(q.x0 + x + q.dir * 9, y - 4).setAlpha(1 - q.t ** 3); return true; });
    const near = play ? M.reach(R) : null;
    for (const q of P.cust) { const here = q.c.wait <= 0; q.pop = here ? Math.min(1, q.pop + dt / 0.22) : 0; const e = ease(q.pop), hot = near && near.who === q.c && R.held >= 0 ? 2 : 0, bob = Math.sin(T * 2.6 + q.c.i * 1.9) > 0.86 ? 1 : 0; q.im.setVisible(here).setTexture('mo_c' + q.look).setPosition(q.c.x, 190 - Math.round((1 - e) * 10) - bob).setAlpha(e); q.bub.setVisible(here && q.pop > 0.5).setY(116 - hot); if (q.food) q.food.setVisible(q.bub.visible).setFrame(M.FOODS[q.c.want]).setY(149 - hot); }
    // the hero, and what is carried
    const run = Math.hypot(R.vx, R.vy) > 24; if (run) me.dir = Math.abs(R.vx) > Math.abs(R.vy) * 1.3 ? (R.vx > 0 ? 0 : 4) : R.vy > 0 ? 2 : 6; else me.dir = R.y < M.MID ? 6 : 2; me.img.sy = R.y;
    if (P.hand) { P.hand.setVisible(R.held >= 0).setPosition(Math.round(R.x), Math.round(R.y) - 25 - (run && Math.floor(T * 10) % 2 ? 1 : 0)); if (R.held >= 0) P.hand.setFrame(M.FOODS[R.held]); P.hand.sy = R.y + 0.1; }
    P.bench.forEach((o, i) => { o.y = 256 - (near && near.food === i && R.held !== i ? 3 : 0); });
    let tx = null, ty = 0; if (near && P.t < 14) { if (near.food !== undefined && R.held < 0) { tx = M.FX[near.food]; ty = 219; } else if (near.who && R.held >= 0 && (R.held === near.who.want || R.held === R.plan)) { tx = near.who.x; ty = 108; } } P.tip.setVisible(tx !== null); P.tipBox.setVisible(tx !== null); if (tx !== null) { P.tip.setPosition(tx, ty); P.tipBox.setPosition(tx, ty + 1); }
    const v = P.t - P.verT < 2.6 && P.verT >= 0; P.ver.setVisible(v); P.verBack.setVisible(v);
    if (play && Math.random() < dt * 3) P.puff(Math.random() < 0.5 || R.beat < M.OPENING ? 78 : 327, 224, 0xfff0e0, 1, 8, 'pt_puff', 0.5, -14);
    for (const f of P.flakes) { f.b += f.v * dt; f.a -= (4 + f.v * 0.3) * dt; if (f.b > 184) { f.b = 12; f.a = Math.random() * 480; } f.setPosition(Math.round(((f.a % 480) + 480) % 480), Math.round(f.b)); }
  },
  over(P) { return M.over(P.R); }, passed(P) { return M.net(P.R) >= NEED; }, stars(P) { const n = M.net(P.R); return n >= NEED + 13 ? 3 : n >= NEED + 6 ? 2 : 1; },
};
