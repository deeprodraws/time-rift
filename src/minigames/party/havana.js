// Road to Havana (chapter 27), for one player: Havana, 1958 to January 1959. You lead a line of rebels through the streets by night.
// Walk into a stranger and they join; the line follows your path. Real rebels get the story right, spies do not, and a spy calls the army
// a little later. SPACE: everybody drops flat, so the searchlight passes over. Behind a parked car nobody sees you. At the end the sun rises
// over the same street. The rules are in havana-rules.js, the art in havana-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as H from './havana-rules.js';
import { skyTex, paintBack, paintFront, loadSprites, CELL, TILE, HZ, KINDS, MOON } from './havana-art.js';

const DAYX = 900, NEED = 9, LAMP = [[13, -33], [14, -35], [10, -37], [6, -39]], mixTo = (c, k) => [16, 8, 0].reduce((s, b) => s | Math.round(255 + ((c >> b & 255) - 255) * k) << b, 0);

export const havana = {
  id: 'havana', solo: true, name: 'Road to Havana', quietNames: true, line: 'Cuba, 1958. Lead the rebels through the city',
  how: [['Arrows', 'Lead the line. Walk into a stranger to take them along'], ['SPACE', 'Hold: everyone drops flat, out of the light'], ['Hide', 'Nobody sees you behind a parked car'], ['Think', 'A spy gets the story wrong. Walk past them']],
  goal: { text: `${NEED} people in your line at sunrise` }, endWord: 'Havana!',
  sky: S => { S.time.delayedCall(60, () => paintBack(S)); S.time.delayedCall(240, () => paintFront(S)); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S, r = P.rnd; paintBack(S); paintFront(S); const R = P.R = H.newRun(P.rnd);
    const add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.far = S.add.container(0, 0); P.view.addAt(P.far, P.view.getIndex(P.world)); const far = P.far;
    P.dawn = add(far, 'hv_dawn', 0, 0).setAlpha(0); P.sun = add(far, 'hv_sun', 300, 160, 0.5, 0.5).setVisible(false); P.moon = add(far, 'hv_moon', ...MOON, 0.5, 0.5); P.sea = add(far, 'hv_sea', 0, 90); P.city = [0, 1, 2, 3, 4].map(() => add(far, 'hv_city', 0, HZ - 69));
    P.cone = S.add.graphics(); P.floor.add(P.cone); P.street = [];
    P.palms = [[352, 0], [396, 1], [890, 1], [945, 0], [1520, 0], [1712, 1]].flatMap(([x, k]) => [0, TILE].map(o => { const q = add(P.floor, 'hv_palm' + k, x + o, 14, 0.5, 0); P.floor.sendToBack(q); return q; }));
    P.jeeps = R.jeeps.map(j => ({ j, sh: add(P.shadows, 'hv_jshade', j.x - 8, j.y + 2, 0.5, 0.5), sol: add(P.actors, 'hv_sol', j.x - 9, j.y - 43, 0, 0, j.y), im: null, lamp: add(P.fx, 'hv_lamp', 0, 0, 0.5, 0.5), pool: add(P.floor, 'hv_pool', 0, 0, 0.5, 0.5), warn: P.text(0, 0, '!', 18, '#ff8a6a') })); P.jeeps.forEach(q => { q.warn.setStroke('#120a18', 4); P.fx.add(q.warn); });
    // the strangers and what they say
    P.who = R.who.map(w => { const ims = Array.from({ length: w.n }, (_, i) => add(P.actors, 'hv_p' + (w.k + i * 3) % KINDS, w.x + i * 15, w.y - i * 3, 0.5, 1, w.y - i * 3)), sh = ims.map(im => add(P.shadows, 'hv_shade', im.x + 6, im.y - 2, 1, 0)), t = P.text(0, 0, w.say, 13, '#1a1030'), W = Math.ceil(t.width) + 14, box = S.add.graphics(); box.fillStyle(0x08121c).fillRect(-W / 2 - 1, -10, W + 2, 20).fillRect(-W / 2, -11, W, 22).fillStyle(0xfff8e0).fillRect(-W / 2, -10, W, 20).fillStyle(0xd8d0b0).fillRect(-W / 2, 8, W, 2); const tail = S.add.graphics(); for (let k = 0; k < 5; k++) { tail.fillStyle(0x08121c).fillRect(-4 + k, 10 + k, 9 - k * 2, 1); if (k < 4) tail.fillStyle(0xfff8e0).fillRect(-3 + k, 10 + k, 7 - k * 2, 1); } P.signs.add([box, tail, t]); return { w, ims, sh, t, box, tail, W }; });
    P.line = new Map(); P.runs = []; P.crowd = Array.from({ length: 44 }, (_, i) => { const top = i < 24, x = H.TOWN - 60 + (i % 24) * 34 + r() * 12, y = top ? 146 + r() * 7 : 262 + r() * 8, im = add(P.actors, 'hv_p' + Math.floor(r() * KINDS), Math.round(x), Math.round(y), 0.5, 1); im.b = y; im.k = r() * 6; return im; });
    P.warm = S.add.rectangle(0, 0, 480, 270, 0xffa060).setOrigin(0).setAlpha(0).setBlendMode('ADD'); P.view.addAt(P.warm, P.view.getIndex(P.hud));
    const plate = S.add.rectangle(6, 2, 66, 15, 0x0c1c30).setOrigin(0).setStrokeStyle(1, 0x08121c); P.hud.addAt(plate, 0);
    Object.assign(P, { note: 0, low: 0, light: 0, news: 0, ready: false, was: -1, shadeWas: -1 }); P.me.x = R.x; P.me.y = R.y;
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.jeeps.forEach(q => { q.im = add(P.actors, 'havana_jeep', q.j.x - CELL / 2, q.j.y - 80, 0, 0, q.j.y + 1, 'j0'); }); P.street = [0, TILE].map(x => add(P.floor, 'havana_night', x, 0)); P.day = add(P.floor, 'havana_day', TILE + DAYX, 0).setAlpha(0); P.floor.sendToBack(P.day); P.street.forEach(q => P.floor.sendToBack(q)); P.palms.forEach(q => P.floor.sendToBack(q)); P.cars = R.cars.map(c => add(P.actors, 'havana_cars', c.x - 1, c.y + 2, 0, 1, c.y, 'c' + c.k)); P.ready = true; });
  },
  say(P, s, col, sec = 3) { P.note = P.t + sec; P.noteS = s; P.noteC = col; },
  act(P) { P.dropT = 0.35; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); P.dropT = Math.max(0, (P.dropT || 0) - dt);
    H.step(R, dt, ix, iy, !!k.Space || P.dropT > 0); P.t = R.t; for (const e of R.out) this.happen(P, e);
    const i = H.newsAt(P.t), N = H.NEWS[i]; if (i !== P.news) { P.news = i; P.note = 0; sfx.play(i === 3 ? 'win' : 'drum'); if (i === 3) { P.shout('Havana!', GOLD, 84); P.shake(0.2); } }
    if (P.note > P.t) P.ask(N[1], P.noteS, P.noteC); else P.ask(N[1], N[2], CREAM); P.bar.scaleX = clamp(P.t / H.DAWN, 0, 1); P.bar.setFillStyle(0xffd75e);
    const n = H.count(R); if (n !== P.was) { P.was = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true }); } P.me.score = n * 10;
  },
  happen(P, [what, a, b]) {
    const R = P.R, x = clamp(R.x, P.camX + 50, P.camX + 430);
    if (what === 'join') { sfx.play('pickup'); P.float(a.x, a.y - 40, `+${a.n}`, CREAM, 16); const q = P.who[a.i]; for (const o of [...q.ims, ...q.sh, q.t, q.box, q.tail]) o.destroy(); q.gone = true; return; }
    for (const f of a) { const q = P.line.get(f.id); if (q) { P.line.delete(f.id); P.runs.push({ ...q, t: 0, up: f.y < 196 ? -1 : 1 }); } }
    if (what === 'spy') { sfx.play('alarm'); P.shake(0.3); P.shout('A spy!', '#ff8a6a', 84); P.float(x, R.y - 46, `${a.length} ran away`, BAD, 14); this.say(P, `A lie: "${b.say}"`, BAD, 3.6); P.remember(b.why); }
    else { sfx.play('hit'); P.shake(0.15); P.float(clamp(b.px, P.camX + 50, P.camX + 430), b.py - 30, 'Seen! 1 ran away', BAD, 14); }
  },
  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.vx; p.vy = R.vy; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, T = P.t + 9, t = Math.max(0, P.t), C = P.camX = H.cam(t), cam = Math.round(C); me.chip.setVisible(false); me.tag.setAlpha(0); me.sh.setAlpha(0); if (me.mark) me.mark.setAlpha(0);
    // the street slides by, the moon stands over the sea behind it, and at the end the sun comes up
    P.light = clamp((t - H.DAWN + 1.5) / 6, 0, 1); const L = P.light, seen = x => x > cam - 90 && x < cam + 570; P.city.forEach((q, i) => { q.x = Math.round(296 - C * 0.1 + i * 190); }); P.moon.setPosition(MOON[0] - Math.round(t * 0.6), MOON[1] - 10 + Math.round(L * 60)).setAlpha(1 - L * 0.9);
    P.dawn.setAlpha(L); P.sun.setVisible(L > 0).setPosition(236, Math.round(140 - L * 52)); P.warm.setAlpha(L * 0.06); if (P.day) P.day.setAlpha(L);
    const shade = Math.round((1 - L) * 20) / 20, night = mixTo(0x98bcc8, shade); if (shade !== P.shadeWas) { P.shadeWas = shade; P.palms.forEach(q => q.setTint(mixTo(0xffd0b8, 1 - shade))); (P.cars || []).forEach(q => q.setTint(mixTo(0xc8d8f0, shade))); P.crowd.forEach(q => q.setTint(night)); for (const o of [P.sea, ...P.city]) o.setTint(mixTo(0xffd0b8, 1 - shade)); P.jeeps.forEach(q => q.sol.setTint(night)); me.img.setTint(night); }
    P.crowd.forEach(q => { const on = L > 0 && seen(q.x); q.setVisible(on); if (on) q.setAlpha(clamp(L * 5, 0, 1)).setY(Math.round(q.b - Math.abs(Math.sin(T * 7 + q.k)) * 6)); });
    // the jeeps and their lights
    P.cone.clear(); for (const q of P.jeeps) { const j = q.j, on = seen(j.x) || seen(j.px), lit = on && t < H.DAWN && P.phase === 'play' && !(j.cool > 2.5 && Math.floor(T * 14) % 2); q.sh.setVisible(on); q.sol.setVisible(on); if (q.im) q.im.setVisible(on); q.lamp.setVisible(lit); q.pool.setVisible(lit); q.warn.setVisible(lit && j.see > 0.05); if (!on) continue;
      const a = Math.atan2(-(j.py - j.y) * 1.3, j.px - j.x) * 57.3, f = clamp(Math.round((a + 165) / 15), 0, 3), [lx, ly] = LAMP[f], X = j.x + lx, Y = j.y + ly; if (q.im) q.im.setFrame('j' + f); q.lamp.setPosition(X, Y); q.pool.setPosition(Math.round(j.px), Math.round(j.py)); if (q.warn.visible) q.warn.setPosition(Math.round(j.px), Math.round(j.py) - 44 + Math.floor(T * 10) % 2);
      if (lit) for (const [w, h, al] of [[1, 1, 0.16], [0.6, 0.6, 0.16]]) { const n = Math.hypot(j.px - X, j.py - Y) || 1, ux = -(j.py - Y) / n, uy = (j.px - X) / n, rr = Math.hypot(ux * 44, uy * 17) * w; P.cone.fillStyle(0xffe08c, al).fillPoints([{ x: X + ux * 4 * h, y: Y + uy * 4 * h }, { x: j.px + ux * rr, y: j.py + uy * rr }, { x: j.px - ux * rr, y: j.py - uy * rr }, { x: X - ux * 4 * h, y: Y - uy * 4 * h }], true); } }
    // the line: they step in turn, and lie flat when you do
    P.low += ((R.low ? 1 : 0) - P.low) * Math.min(1, dt * 22); const flat = P.low > 0.5, pose = (im, x, y, k, i) => { const step = R.moving && !flat && Math.floor(T * 7 + i) % 2; im.setTexture('hv_p' + k + (step ? '_w' : '')).setAngle(flat ? -90 : 0).setPosition(Math.round(x) + (flat ? 14 : 0), Math.round(y) + (flat ? 6 : L > 0.4 ? -Math.round(Math.abs(Math.sin(T * 7 + i)) * 3) : 0)).setTint(night); im.sy = y; };
    R.line.forEach((f, i) => { let q = P.line.get(f.id); if (!q) { q = { im: P.add(P.actors, 'hv_p' + f.k, f.x, f.y, 0.5, 1), sh: P.add(P.shadows, 'hv_shade', 0, 0, 1, 0), k: f.k }; P.line.set(f.id, q); } pose(q.im, f.x, f.y, f.k, i); q.im.setVisible(seen(f.x)); q.sh.setVisible(!flat && L < 0.7).setPosition(Math.round(f.x) + 6, Math.round(f.y) - 2); });
    P.runs = P.runs.filter(q => { q.t += dt; q.im.x -= 96 * dt; q.im.y += q.up * 52 * dt; q.im.sy = q.im.y; q.im.setAngle(0).setTexture('hv_p' + q.k + (Math.floor(q.t * 12) % 2 ? '_w' : '')).setAlpha(clamp(1.8 - q.t * 1.4, 0, 1)); q.sh.setVisible(false); if (q.t < 1.3) return true; q.im.destroy(); q.sh.destroy(); return false; });
    me.img.setPosition(Math.round(R.x) + (flat ? 14 : 0), Math.round(R.y) + (flat ? 6 : 0)).setAngle(flat ? -90 : 0).setTint(night); me.img.sy = R.y + 0.1;
    // strangers: the words show while there is still time to choose
    for (const q of P.who) { if (q.gone) continue; const w = q.w, on = seen(w.x), talk = on && w.x < cam + 446 && w.x > R.x - 22 && P.phase === 'play' && t < H.DAWN; q.ims.forEach((im, i) => { im.setVisible(on); if (on) im.setTexture('hv_p' + (w.k + i * 3) % KINDS).setTint(night).setY(Math.round(w.y - i * 3 - (talk && Math.sin(T * 5 + i) > 0.6 ? 1 : 0))); q.sh[i].setVisible(on); }); for (const o of [q.t, q.box, q.tail]) o.setVisible(talk); if (talk) { const y = Math.round(w.y) - 50, x = Math.round(clamp(w.x, cam + 8 + q.W / 2, cam + 472 - q.W / 2)); q.box.setPosition(x, y); q.t.setPosition(x, y - 1); q.tail.setPosition(Math.round(w.x), y); } }
    if (L > 0.3 && Math.random() < dt * 16) P.puff(cam + Math.random() * 480, 60 + Math.random() * 40, [0xe04848, 0xfff4e0, 0x4878c8, 0xffd860][Math.floor(Math.random() * 4)], 1, 30, 'pt_px', 1.6, 50);
  },
  over(P) { return H.over(P.R); }, passed(P) { return H.count(P.R) >= NEED; }, stars(P) { const n = H.count(P.R); return n >= NEED + 6 ? 3 : n >= NEED + 3 ? 2 : 1; },
};
