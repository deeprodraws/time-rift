// Black Tide (chapter 30), for one player: a burning oil platform in the Gulf of Mexico. Your boat drags a rope of floats. Drive all the way around an oil
// patch to trap it before it reaches the beach. At the end the platform falls, and other boats add their ropes to yours.
// The rules are in oil-rules.js, the art in oil-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as F from './oil-rules.js';
import { cardTex, loadArt, crew, RIGX, FIRES, OILR, TURNS, FALLS, PUFFS, BCX, BCY, BW, BH, SQ, SY } from './oil-art.js';

const Y = y => SY + y * SQ, RIG = [RIGX, 99];
// the true story, told in white while you work: [from this second, small line, big line]
const TALE = [[0, 'More oil is coming', 'Trap it before it reaches the beach'], [15, 'This really happened in the Gulf of Mexico', 'Almost 5 million barrels of oil spilled'], [27, 'It was the biggest accident of its kind', 'But the Earth had an even bigger problem'], [38, 'Burning oil and coal fills the air with gas', 'The gas traps heat, and the Earth warms up'], [49, 'Forests that clean the air were cut down', 'That made the warming worse']];

export const oil = {
  id: 'oil', solo: true, name: 'Black Tide', quietNames: true, line: 'The Gulf of Mexico. Keep the oil off the beach',
  how: [['Arrows', 'Steer. Your boat pulls a rope of floats'], ['Full circle', 'Drive all the way around oil to trap it'], ['SPACE', 'A burst of speed'], ['Fire', 'Burns your rope! Stay away from it']],
  goal: { text: `Fewer than ${F.MAX} oil patches on the beach` }, endWord: 'The spill is over!',
  sky: S => { loadArt(S, () => {}); return cardTex(S); },

  build(P) {
    const S = P.S; P.ready = false; const R = P.R = F.newRun(P.rnd), img = (box, key, x, y, ox = 0, oy = 0, sy = y) => { const i = S.add.image(x, y, 'oil_atlas', key).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.img = img;
    P.me.x = R.x; P.me.y = Y(R.y); loadArt(S, () => { if (P.dead || P.phase === 'results' || P.ready) return;
    P.sky.setTexture('oil_atlas', 'oil_bg'); P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.smokeA = S.add.container(0, 0); P.smokeB = S.add.container(0, 0); P.back.add([P.smokeA, P.smokeB]);
    P.puffs = Array.from({ length: 22 }, (_, i) => ({ u: i / 22, k: (i * 7 % 5) / 5, a: img(P.smokeA, 'oil_s0', 0, 0, 0.5, 0.5), b: img(P.smokeB, 'oil_t0', 0, 0, 0.5, 0.5) }));
    P.glint = img(P.back, 'oil_gl10', 0, 92); P.rig = img(P.back, 'oil_rig0', RIG[0] - 100, RIG[1] - 106); P.fires = FIRES.map(([x, y, w], i) => ({ x, y, n: w > 10 ? 'a' : w > 7 ? 'b' : 'c', q: i * 2, im: img(P.back, 'oil_fa0', RIG[0] + x, RIG[1] + y, 0.5, 1) }));
    P.hud.addAt(S.add.rectangle(6, 2, 72, 15, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f), 0);
    P.wakeG = S.add.graphics(); P.shadows.add(P.wakeG); P.topG = S.add.graphics(); P.topG.sy = 9000; P.actors.add(P.topG);
    P.floats = Array.from({ length: 150 }, () => img(P.actors, 'oil_fl0', 0, 0, 5 / 12, 5 / 11).setVisible(false)); P.boat = ['back', 'front'].map(q => img(P.actors, 'oil_b0' + q, 0, 0, BCX / BW, BCY / BH)); P.crew = S.add.image(0, 0, crew(S, 0).key).setOrigin(0.5, 1); P.actors.add(P.crew); P.gulls = [[-30, 122, 21], [-70, 134, 17], [300, 70, 12]].map(([x, y, v]) => ({ v, im: img(P.fx, 'oil_fly', x, y, 0.5, 0.5) }));
    Object.assign(P, { ims: new Map(), nests: new Map(), loops: [], wake: [], box: null, boxT: -1, seen: new Set(), falling: -1, had: '', turn: -1, ready: true }); });
  },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, dx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), dy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
    F.step(R, dt, dx, dy, P.press); P.press = false; for (const e of R.out) this.happen(P, e);
    let b; if (R.end) b = R.beach >= F.MAX ? ['Too much oil reached the beach', 'The birds and the fish are in trouble', BAD] : R.end < 3.2 ? ['No country can stop the warming alone', 'In 2016, 196 nations made a pact in Paris', CREAM] : ['They promised to slow the warming', 'But nobody could force them to do it', CREAM];
    else if (P.t < P.boxT) b = P.box; else if (!R.lesson) b = R.lessonT > 1.5 && R.rope.length > 30 ? ['The floats follow your boat', 'Now close the circle around the oil!', GOLD] : ['Trap the oil with your rope of floats', 'Use the arrows. Drive around the oil!', GOLD];
    else if (R.fin) b = R.wave ? ['No boat can stop this alone', 'Two boats tie their ropes to yours!', CREAM] : ['The platform is falling!', 'A huge wave of oil is coming', BAD]; else { const q = TALE.filter(e => R.t >= e[0]).pop(); b = [q[1], q[2], CREAM]; }
    P.ask(...b); P.bar.scaleX = clamp(R.t / (F.FIN + 32), 0, 1); P.bar.setFillStyle(0x74bcbc); const q = `Beach ${Math.min(F.MAX, R.beach)}/${F.MAX}`; if (q !== P.had) { P.had = q; P.passText.setText(q).setColor(R.beach > 2 ? BAD : CREAM); } P.me.score = R.trapped;
  },
  say(P, small, big, col, secs) { P.box = [small, big, col]; P.boxT = P.t + secs; },
  once(P, id, ...a) { if (P.seen.has(id)) return; P.seen.add(id); this.say(P, ...a); },
  happen(P, [what, a, b, c]) {
    const R = P.R;
    if (what === 'oil') { if (a.fire) this.once(P, 'fire', 'Burning oil! It will burn your rope', 'Make a wide circle around it', GOLD, 4); }
    else if (what === 'loop') { let cx = 0, cy = 0; for (const o of a) { cx += o.x / a.length; cy += o.y / a.length; } P.loops.push({ pts: b.map(p => [p[0], Y(p[1])]), x: cx, y: Y(cy), t: P.t }); sfx.play('good'); P.float(clamp(cx, 60, 420), Y(cy) - 14, a.length > 1 ? `${a.length} at once!` : 'Trapped!', GOOD, 15); }
    else if (what === 'start') this.say(P, 'You trapped it!', 'The floats hold the oil in', GOOD, 2.6);
    else if (what === 'part') { sfx.play('tick'); this.once(P, 'part', 'That circle is too small', 'Go around ALL of the oil', GOLD, 3); }
    else if (what === 'boost') { sfx.play('whoosh'); }
    else if (what === 'burnt') { sfx.play('crack'); P.shake(b ? 0.3 : 0.12); P.float(b ? R.x : a.x, Y(b ? R.y : a.y) - 26, b ? 'Too hot!' : 'Your rope burned!', BAD, 14); for (let i = 0; i < c.length; i += 6) P.puff(c[i][0], Y(c[i][1]), [0xfc7c30, 0x3c2848], 2, 26, 'pt_px', 0.5, 30); }
    else if (what === 'help') { const [x, y] = [a.x, Y(a.y)]; P.nests.set(a, P.img(P.actors, 'oil_oil', x, y, 0.5, 0.9)); this.once(P, 'bird', 'A pelican is covered in oil', 'Drive to it and pick it up', GOLD, 4); }
    else if (what === 'bird') { sfx.play('pickup'); const im = P.nests.get(a); P.nests.delete(a); im.setFrame('oil_sit'); im.sy = 8000; P.float(a.x, Y(a.y) - 18, 'Saved!', GOOD, 14); P.tween({ targets: im, y: Y(a.y) - 26, duration: 260 }); const home = 150 + R.saved * 34; P.tween({ targets: im, x: home, y: 258, duration: 1300, delay: 420, ease: 'Sine.easeInOut' }); }
    else if (what === 'beach') { sfx.play('bad'); P.shake(0.2); P.float(clamp(a.x, 70, 410), 222, 'Oil on the beach!', BAD, 15); P.remember('A spill in the Gulf of Mexico poured almost 5 million barrels of oil into the sea'); }
    else if (what === 'fall') { P.falling = 0; sfx.play('boom'); P.shake(0.6); P.boxT = -1; P.helpers = [0, 1].map(i => ({ i, im: P.img(P.actors, 'oil_help' + i, i ? 540 : -60, 0, BCX / BW, BCY / BH) })); }
    else if (what === 'wave') { sfx.play('alarm'); P.shake(0.4); } else if (what === 'done') sfx.play(a ? 'win' : 'lose');
  },
  move(P, p) { p.x = P.R.x; p.y = Y(P.R.y); p.vx = p.vy = 0; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, T = Math.max(0, P.t), run = P.phase === 'play' && P.t >= 0 && !R.end; me.chip.setVisible(false); me.tag.setAlpha(0); if (me.mark) me.mark.setAlpha(0); me.sh.setAlpha(0); me.img.setVisible(false); P.camX = 0; if (!P.ready) return;
    // smoke rolls up from the fire and away to the right
    for (const q of P.puffs) { q.u += dt * 0.045; if (q.u > 1) q.u -= 1; const u = q.u, x = Math.round(66 + u * 170 + Math.sin(u * 9 + q.k * 6) * 5), y = Math.round(44 - Math.sqrt(u) * 46 + (q.k - 0.5) * 22 * u), n = Math.min(PUFFS.length - 1, Math.floor(u * 7 + q.k * 0.9)); q.a.setPosition(x, y); q.b.setPosition(x, y); if (n !== q.n) { q.n = n; q.a.setFrame('oil_s' + n); q.b.setFrame('oil_t' + n); } }
    const gone = P.falling >= FALLS - 1; if (gone && P.smokeA.alpha > 0) for (const q of [P.smokeA, P.smokeB]) q.setAlpha(Math.max(0, q.alpha - dt * 0.35));
    const gl = `oil_gl${gone ? 0 : 1}${Math.floor(T * 2.4) % 3}`; if (gl !== P.gl) P.glint.setFrame(P.gl = gl);
    if (P.falling >= 0 && !gone) { const was = Math.floor(P.falling); P.falling = Math.min(FALLS - 1, P.falling + dt * 3.4); const n = Math.floor(P.falling); if (n !== was) { P.rig.setFrame('oil_rig' + n); if (n % 3 === 0) { sfx.play('rumble'); P.shake(0.25); } P.puff(RIG[0] - 30 + P.rnd() * 80, 98, [0xfff4d8, 0x7cb0a4, 0xffc848], 9, 70, 'pt_px', 0.8, 90); } if (n >= FALLS - 1) P.rig.setVisible(false); }
    { const u = Math.max(0, P.falling) / (FALLS - 1), an = -u * 0.62, dip = u * u * 74; for (const f of P.fires) { const x = f.x + 18, y = f.y, X = x * Math.cos(an) - y * Math.sin(an) - 18, Q = x * Math.sin(an) + y * Math.cos(an) + dip; f.im.setVisible(Q < 0).setPosition(Math.round(RIG[0] + X), Math.round(RIG[1] + Q)).setFrame(`oil_f${f.n}${(Math.floor(T * 9) + f.q) % 6}`); } }
    for (const g of P.gulls) { g.im.x += g.v * dt; if (g.im.x > 510) { g.im.x = -30; } g.im.y += Math.sin(T * 1.3 + g.v) * dt * 3; }
    // oil: the picture steps up in size as it spreads, shrinks when it is trapped, and slides onto the sand
    for (const o of R.oil) { let q = P.ims.get(o); if (!q) { q = { im: P.img(P.floor, 'oil_o0_0', 0, 0, 0.5, 0.5), fl: o.fire ? [[-4, 1, 'c'], [3, 3, 'b'], [8, 0, 'c']].map(f => [f, P.img(P.actors, 'oil_fc0', 0, 0, 0.5, 1)]) : [] }; P.ims.set(o, q); }
      const r = o.st === 'got' ? o.r * (1 - clamp((o.t - 0.35) / 0.8, 0, 1)) : o.r, n = clamp(Math.round((r - 10) / 2), 0, OILR.length - 1), key = `oil_o${o.shape}_${n}`; if (key !== q.key) q.im.setFrame(q.key = key); const x = Math.round(o.x), y = Math.round(Y(o.y) + (o.st === 'beach' ? Math.min(1, o.t * 1.5) * (14 + o.id % 3 * 3) : 0)); q.im.setPosition(x, y).setVisible(r > 3);
      q.fl.forEach(([f, im], i) => { im.setVisible(o.st === 'sea').setFrame(`oil_f${f[2]}${(Math.floor(T * 9) + i * 2) % 6}`).setPosition(x + f[0], y + f[1]); im.sy = y + f[1]; }); }
    for (const [o, q] of P.ims) if (!R.oil.includes(o)) { q.im.destroy(); q.fl.forEach(f => f[1].destroy()); P.ims.delete(o); }
    for (const [b, im] of P.nests) im.y = Y(b.y) + Math.round(Math.sin(T * 2 + b.x));
    // the boat
    const bx = Math.round(R.x), by = Math.round(Y(R.y)), an = R.a + (R.stun ? Math.sin(R.stun * 14) * 0.5 : 0), n = ((Math.round(Math.atan2(Math.sin(an) , Math.cos(an)) / (Math.PI * 2) * TURNS) % TURNS) + TURNS) % TURNS; if (n !== P.turn) { P.turn = n; P.boat[0].setFrame(`oil_b${n}back`); P.boat[1].setFrame(`oil_b${n}front`); P.at = crew(P.S, n / TURNS * Math.PI * 2); if (P.at.frame != null) P.crew.setTexture(P.at.key, P.at.frame); } { const y = by + Math.round(Math.sin(T * 2.2) * 0.6), al = R.safe && run && Math.floor(R.safe * 10) % 2 ? 0.6 : 1; P.boat.forEach((im, i) => { im.setPosition(bx, y).setAlpha(al); im.sy = by + 4 + i * 0.2; }); P.crew.setPosition(bx + P.at.x, y + P.at.y).setAlpha(al); P.crew.sy = by + 4.1; }
    // the rope: a float every nine steps, starting behind the boat; trapped loops pull tight and sink
    let k = 0; const lay = (pts, near) => { let px = null, py = 0, c = 0; for (const [x, y] of pts) { if (near && Math.hypot(x - bx, (y - by) / SQ) < 27) continue; if (px != null && Math.hypot(x - px, (y - py) * 1.25) < 9) continue; if (k >= P.floats.length) return; px = x; py = y; const im = P.floats[k++], w = c++ % 5 === 0 ? 1 : 0; if (im.white !== w) im.setFrame('oil_fl' + (im.white = w)); im.setVisible(true).setPosition(Math.round(x), Math.round(y)); im.sy = y; } };
    lay(R.rope.map(p => [p[0], Y(p[1])]), true); P.loops = P.loops.filter(q => T - q.t < 0.95); for (const q of P.loops) { const u = clamp((T - q.t) / 0.9, 0, 1), e = 1 - u * u * 0.94; lay(q.pts.map(([x, y]) => [q.x + (x - q.x) * e, q.y + (y - q.y) * e]), false); } for (let i = k; i < P.floats.length; i++) P.floats[i].setVisible(false);
    // wake, the hint ring of the lesson, and the speed bar
    if (R.v > 20 && run) { P.wake.push([bx - Math.cos(R.a) * 24, by - Math.sin(R.a) * 24 * SQ + 3, R.a, T]); } P.wake = P.wake.filter(q => T - q[3] < 0.7); const g = P.wakeG.clear(); P.wake.forEach((q, i) => { const u = (T - q[3]) / 0.7; for (const s of [-1, 1]) { const d = s * (4 + u * 12); g.fillStyle(u < 0.35 ? 0xfff4d8 : 0x7cb0a4, 1 - u * 0.6); if ((i + (s > 0 ? 1 : 0)) % 2) g.fillRect(Math.round(q[0] - Math.sin(q[2]) * d), Math.round(q[1] + Math.cos(q[2]) * d * SQ), R.boost ? 7 : 4, 1); } });
    if (!R.lesson && R.oil[0] && R.oil[0].st === 'sea') { const o = R.oil[0], N = 28; for (let i = 0; i < N; i++) { const a = i / N * 6.283, on = ((T * 14 - i) % N + N) % N < 8; const X = Math.round(o.x + Math.cos(a) * 45), Q = Math.round(Y(o.y) + Math.sin(a) * 45 * SQ); g.fillStyle(0x120c26); g.fillRect(X - 3, Q - 1, 6, 4); g.fillStyle(on ? 0xffd884 : 0xc8d8d0); g.fillRect(X - 2, Q, 4, 2); } }
    const h = P.topG.clear(); if (R.cool > 0 && run) { h.fillStyle(0x120c26); h.fillRect(bx - 12, by + 17, 24, 4); h.fillStyle(R.boost ? 0xffd884 : 0x7cb0a4); h.fillRect(bx - 11, by + 18, Math.round(22 * (1 - R.cool / 4)), 2); }
    if (P.helpers) for (const q of P.helpers) { q.u = Math.min(1, (q.u || 0) + dt / 4); const e = 1 - (1 - q.u) ** 2, x = q.i ? 540 - e * 92 : -60 + e * 92, y = 214 + Math.round(Math.sin(T * 2 + q.i)); q.im.setPosition(Math.round(x), y); q.im.sy = y; }
  },
  over(P) { return F.over(P.R); }, passed(P) { return P.R.end > 0 && P.R.beach < F.MAX; }, stars(P) { const R = P.R; return R.beach <= 1 && R.saved >= 4 ? 3 : R.beach <= 3 ? 2 : 1; },
};
