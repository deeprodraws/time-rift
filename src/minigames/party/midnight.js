// The Midnight Ride (chapter 27), for one player: Guatemala, 1953. President Arbenz wants to give unused land on big estates to poor farmers. You gallop
// through a storm and plant a flag in every empty field, with the company's guards behind you. Then it is 1954, and you race the invasion to the palace.
// The rules are in midnight-rules.js, the art in midnight-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as F from './midnight-rules.js';
import { skyTex, loadArt, freshHero, HX, HY, HW, HH, FBASE, ROAD } from './midnight-art.js';

const CAM = 170, FLAG = 'Press SPACE to plant a flag!', PASS = 'Do nothing! Just ride past';
// only the first two fields are explained
const FIRST = [['Only weeds. Nobody farms this land', FLAG], ['Rows of bananas. Someone farms here', PASS]];
const WHY = { banana: 'Rows of bananas: someone farms here', coffee: 'Rows of coffee: someone farms here', hut: 'A family lives and farms here', sprout: 'Little plants in rows: a new crop!', wild: 'Only weeds: nobody farmed it', old: 'Dead trees and weeds: nobody farmed it', ruin: 'A broken, empty house: nobody farmed it' };
const AFTER = { yes: ['Right! Nobody farmed this land', 'Now a poor family can use it', GOOD], right: ['Right! Someone farms this land', 'You left it alone', GOOD], missed: ['You missed one', '', BAD], no: ['Wrong! You lose a flag', '', BAD] };
// history, told in white after these fields
const TALE = { 2: ['President Arbenz has a plan', 'Unused land should go to poor farmers'], 5: ['United Fruit is a U.S. company', 'It owns huge fields it does not use'], 9: ['United Fruit is angry', 'It could lose almost half a million acres'], 12: ['The U.S. government is worried', 'Is Guatemala turning communist?'], 15: ['United Fruit wants help', 'It pushes the U.S. to act'] };

export const midnight = {
  id: 'midnight', solo: true, name: 'The Midnight Ride', quietNames: true, line: 'Guatemala, 1953. Find the land that nobody uses',
  how: [['SPACE', 'Plant a flag on land that nobody farms'], ['Crops', 'Someone farms there! Ride past'], ['Up, down', 'Steer around things on the road'], ['Guards', 'Mistakes let them catch you']],
  goal: { text: `Reach the palace with ${F.NEED} flags planted` }, endWord: 'You reached the palace!',
  sky: S => { freshHero(S); loadArt(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; freshHero(S); const R = P.R = F.newRun(P.rnd), add = (box, key, x, y, ox = 0, oy = 0, sy = y) => { const own = key === 'mid_arbenz' || key.startsWith('mid_h_') || key.startsWith('mid_farmer'), i = S.add.image(x, y, own ? key : 'mid_atlas', own ? undefined : key).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.over2 = S.add.container(0, 0); P.view.addAt(P.over2, P.view.getIndex(P.hud));
    P.hud.addAt(S.add.rectangle(6, 2, 66, 15, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f), 0); Object.assign(P, { box: ['Guatemala, 1953', 'Your job: flag the land that nobody farms', CREAM], boxT: 0, tale: null, stamps: [], had: '', signs2: [], turnT: 0, turnWas: 0, trail: [], flashT: 9, legs: 0, warU: 0, ready: false }); P.me.x = R.x; P.me.y = R.y;
    loadArt(S, () => { if (P.dead || P.phase === 'results' || P.ready) return;
      P.boltI = add(P.back, 'mid_bolt0', 40, 34).setAlpha(0); P.warI = [0, 1].map(() => add(P.back, 'mid_war', 0, 100).setAlpha(0)); P.farI = [0, 1].map(() => add(P.back, 'mid_far', 0, 104));
      P.roadI = [0, 1].map(() => add(P.floor, 'mid_road', 0, ROAD)); P.plots = R.fields.map(f => add(P.floor, 'mid_f_' + f.kind, f.x, FBASE, 0, 1)); for (let x = -400; x < F.END + 500; x += 400) { const v = add(P.floor, 'mid_f_verge', x, FBASE, 0, 1); P.floor.moveBelow(v, P.plots[0]); P.plots.push(v); }
      P.palace = add(P.floor, 'mid_palace', F.END - 130, ROAD + 6, 0, 1); P.boss = add(P.actors, 'mid_arbenz', F.END + 60, ROAD + 9, 0.5, 1, 210);
      for (const o of R.things) { const w = o.kind === 'wall', y = w ? ROAD + 58 : F.LY[o.lane] + (o.kind === 'mud' ? 6 : 4); o.im = add(o.kind === 'mud' ? P.floor : P.actors, 'mid_' + o.kind, Math.round(o.x), y, 0.5, 1, w ? 214 : F.LY[o.lane]); }
      P.glow = [0, 1].map(() => add(P.shadows, 'mid_glow', 0, 0, 0.5, 0.5)); P.shad = [0, 1, 2].map(() => add(P.shadows, 'mid_shad', 0, 0, 0.5, 0.5)); P.riders = [0, 1, 2].map(i => add(P.actors, i ? 'mid_g_0' : 'mid_h_0', 0, 0, HX / HW, HY / HH)); P.ghost = add(P.actors, 'mid_flag0', F.FX[0] + 110, ROAD + 4, 32 / 40, 1, 211).setVisible(false); P.pin = S.add.graphics(); P.actors.add(P.pin); P.pin.sy = 900;
      P.grassI = [0, 1].map(() => add(P.over2, 'mid_grass', 0, 248)); P.rainI = [0, 1, 2, 3].map(() => add(P.over2, 'mid_rain', 0, 0).setAlpha(0.8)); P.dusk = S.add.rectangle(0, 0, 480, 270, 0x1c1040).setOrigin(0).setAlpha(0); P.over2.add(P.dusk); P.glare = S.add.rectangle(0, 0, 480, 270, 0xd4ecff).setOrigin(0).setAlpha(0); P.over2.add(P.glare);
      P.ready = true; });
  },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, way = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); let turn = 0; P.turnT -= dt; if (way && (way !== P.turnWas || P.turnT <= 0)) { turn = way; P.turnT = 0.26; } P.turnWas = way;
    F.step(R, dt, turn, P.press); P.press = false; P.t = R.t; for (const e of R.out) this.happen(P, e);
    // the box: a waiting horse first, then the field's question, then the answer, then a story line on empty road
    const a = R.ask, wall = R.free.wall && R.things.find(o => o.kind === 'wall' && o.x > R.x - 10 && o.x < R.x + 230 && !o.hit); let b;
    if (R.end > 0) b = R.end > 3.6 ? ['The new rulers took the land reform back', 'United Fruit got a deal it liked', CREAM] : ['What really happened in 1954', 'The invasion won, and Arbenz fell', CREAM];
    else if (R.hold === 'turn') b = ['Something blocks the road', 'Press UP or DOWN to go around it', GOLD]; else if (R.hold === 'jump' || (wall && !R.taught.has('jump'))) b = ['Sandbags block the whole road', 'Press SPACE to jump over', GOLD];
    else if (R.x > F.FIN - 100) b = ['1954: an invasion, helped by the CIA', 'Race to the palace!', CREAM]; else if (a && !a.state && a.i < F.TEACH) b = [...FIRST[a.i], GOLD]; else if (R.t < P.boxT) b = P.box; else b = P.tale ? [...P.tale, CREAM] : R.x > F.FX[1] + F.W ? ['Guatemala, 1953', 'Now you are on your own. Ride!', CREAM] : ['Guatemala, 1953', 'Your job: flag the land that nobody farms', CREAM];
    P.ask(b[0], b[1], b[2]); if (R.x > F.FIN - 100 && !P.warOn) { P.warOn = true; sfx.play('alarm'); P.shake(0.3); P.remember('In 1954 an invasion helped by the CIA brought Arbenz down'); }
        P.bar.scaleX = clamp(R.x / F.END, 0, 1); P.bar.setFillStyle(0x74bcbc); const q = `Flags ${R.flags}/${F.NEED}`; if (q !== P.had) { P.had = q; P.passText.setText(q).setColor(R.flags >= F.NEED ? GOOD : CREAM); } P.me.score = R.flags;
  },
  happen(P, [what, a, b, c]) {
    const R = P.R, S = P.S, at = (s, col, dx = 0, dy = -84, z = 14) => P.float(R.x + dx, Math.max(84, R.y + dy), s, col, z);
    if (what === 'ask') sfx.play('select'); else if (what === 'turn') sfx.play('tick'); else if (what === 'stop') sfx.play('alert');
    else if (what === 'see') { if (a.lane >= 0) { a.im.y = F.LY[a.lane] + (a.kind === 'mud' ? 6 : 4); a.im.sy = F.LY[a.lane]; } }
    else if (AFTER[what]) {
      const A = AFTER[what], ok = what === 'yes' || what === 'right', planted = what === 'yes' || what === 'no'; if (!ok || a.i < F.TEACH) { P.box = [what === 'no' && b ? 'Wrong! The first mistake is free' : A[0], A[1] || WHY[a.kind], A[2]]; P.boxT = P.t + 2.4; } if (TALE[a.i]) P.tale = TALE[a.i]; sfx.play(what === 'yes' ? 'good' : what === 'right' ? 'ok' : 'bad');
      const X = planted ? Math.round(a.px) : Math.round(R.x + 10), Y = ROAD + 4; P.stamps.push({ x: planted ? X + 40 : R.x + 40, ok, t: P.t }); if (!ok) P.remember('Arbenz wanted only the unused land on large estates');
      if (planted) { const im = P.add(P.actors, 'mid_flag0', R.x - 10, R.y - 60, 32 / 40, 1, 211); P.signs2.push({ im }); P.tween({ targets: im, x: X, duration: 260 }); P.tween({ targets: im, y: Y, duration: 260, ease: 'Quad.easeIn' });
        if (ok) { const m = P.add(P.actors, a.i % 2 ? 'mid_farmer' : 'mid_farmer2', X + 26, Y + 2, 0.5, 1, 212).setAlpha(0); P.tween({ targets: m, alpha: 1, duration: 120, delay: 260 }); P.tween({ targets: m, y: Y - 8, duration: 170, delay: 300, yoyo: true, repeat: 5 }); } else { P.tween({ targets: im, angle: -80, duration: 380, delay: 420 }); P.tween({ targets: im, alpha: 0, duration: 200, delay: 1000 }); } }
    }
    else if (what === 'jump') sfx.play('whoosh'); else if (what === 'land') { sfx.play('tick'); P.puff(R.x, R.y, [0x6c6094, 0x74bcbc], 5, 34, 'pt_px', 0.4, 70); }
    else if (what === 'hit') { sfx.play('hit'); P.shake(0.25); P.puff(a.x, R.y - 6, a.kind === 'mud' ? [0x1c1440, 0x7c6890] : a.kind === 'wall' ? [0xd8c4a8, 0xa08c94] : [0xc08870, 0x4c9080], 9, 60, 'pt_px', 0.6, 90); at(b ? 'Oof! That one is free' : 'Oof! The guards get closer', b ? GOLD : BAD, 20); }
    else if (what === 'caught') { sfx.play('crack'); P.shake(0.4); at(a ? `Caught! -${a} flags` : 'Caught! Keep riding', BAD, 0, -92, 16); P.box = ['The guards caught you', 'You got loose. Ride on!', BAD]; P.boxT = P.t + 2.6; }
    else if (what === 'home') { sfx.play(R.flags >= F.NEED ? 'win' : 'pass'); }
  },
  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.v; p.vy = 0; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, T = Math.max(0, P.t), run = P.phase === 'play' && P.t >= 0 && !R.end, C = P.camX = Math.round(R.x - CAM); me.chip.setVisible(false); me.tag.setAlpha(0); if (me.mark) me.mark.setAlpha(0); me.sh.setAlpha(0); me.img.setVisible(false); if (!P.ready) return;
    const loop = (a, k, y) => a.forEach((im, i) => { const o = ((Math.round(C * k) % 480) + 480) % 480; im.x = i * 480 - o; if (y != null) im.y = y; }), near = (x, a, b) => x + b > C - 4 && x - a < C + 484;
    P.warU = clamp(P.warU + (R.x > F.FIN - 160 && !R.end ? dt : -dt * 0.4) / 2.5, 0, 1); loop(P.farI, 0.3, 104 + Math.round(P.warU * 46)); loop(P.warI, 0.12, Math.round(84 + (1 - P.warU) * 60)); P.warI.forEach(i => i.setAlpha(P.warU)); P.roadI.forEach((im, i) => { im.x = (Math.floor(C / 480) + i) * 480; }); loop(P.grassI, 1.35);
    for (const p of P.plots) p.setVisible(near(p.x, 0, 400)); P.palace.setVisible(near(P.palace.x, 0, 400)); P.boss.setVisible(P.palace.visible); P.boss.y = ROAD + 9 - (R.end > 0.4 && R.end < 2 ? Math.round(Math.abs(Math.sin(R.end * 8)) * 3) : 0); for (const o of R.things) o.im.setVisible(near(o.x, 32, 32));
    // the riders: one stride is 160 steps long, so the hooves stay with the road
    P.legs += run ? R.v * dt : 0; P.trail.push([R.x, R.y]); if (P.trail.length > 70) P.trail.shift(); const fr = Math.floor(P.legs / 16) % 10, away = R.end > 0 ? R.end * 60 : 0, lag = i => (P.trail[Math.max(0, P.trail.length - 1 - i * 22)] || [0, R.y])[1];
    P.riders.forEach((im, i) => { const x = i ? R.x - 58 - R.gap * 1.6 - (i - 1) * 74 - away : R.x, y = i ? lag(i) + (i === 2 ? -3 : 2) : R.y, z = i ? 0 : R.z, still = !run; im.setVisible(near(x, 70, 70)).setPosition(Math.round(x), Math.round(y - z)); { const n = still || R.v < 12 ? 10 : z > 2 ? 1 : (fr + i * 3) % 10; if (i) im.setFrame('mid_g_' + n); else im.setTexture('mid_h_' + n); } im.sy = y + (i ? -0.5 : z > 2 ? 40 : 0.5); if (!i) im.setAlpha(R.safe > 0 && run && Math.floor(R.safe * 10) % 2 ? 0.55 : 1); P.shad[i].setVisible(im.visible).setPosition(Math.round(x), Math.round(y)); if (i) P.glow[i - 1].setVisible(im.visible).setPosition(Math.round(x + 34), Math.round(y + 2)); });
    if (run && fr % 5 === 0 && fr !== P.puffAt && R.z < 2) P.puff(R.x - 26, R.y, [0x6c6094, 0x4c4478], 2, 24, 'pt_px', 0.35, 60); P.puffAt = fr;
    for (const s of P.signs2) s.im.setFrame('mid_flag' + Math.floor(T * 9) % 4).setVisible(near(s.im.x, 40, 40));
    // the very first field shows where the flag will go: a see-through flag. After that you are on your own
    const g = P.pin.clear(), f = run && R.ask; P.ghost.setVisible(!!f && f.i === 0 && !f.state).setAlpha(0.45 + Math.sin(T * 6) * 0.25).setFrame('mid_flag' + Math.floor(T * 9) % 4);
    for (const q of P.stamps) { const u = T - q.t; if (u > 1.7) continue; const x = Math.round(q.x), y = 122 - Math.round(Math.min(1, u * 6) * 8); for (const [c, o] of [[0x140c2c, 2], [q.ok ? 0x7ce48c : 0xf06060, 0]]) { g.fillStyle(c); if (q.ok) { for (let k = 0; k < 7; k++) g.fillRect(x - 12 + k - o, y + k - o, 4 + o * 2, 5 + o * 2); for (let k = 0; k < 14; k++) g.fillRect(x - 6 + k - o, y + 6 - k - o, 4 + o * 2, 5 + o * 2); } else for (let k = 0; k < 15; k++) { g.fillRect(x - 9 + k - o, y - 8 + k - o, 4 + o * 2, 4 + o * 2); g.fillRect(x + 5 - k - o, y - 8 + k - o, 4 + o * 2, 4 + o * 2); } } }
    // rain, and lightning now and then
    const rx = -(Math.round(T * 130 + C * 0.5) % 480), ry = Math.round(T * 420) % 270; P.rainI.forEach((im, i) => im.setPosition(rx + (i % 2) * 480, ry - (i > 1 ? 270 : 0)));
    P.flashT -= dt; if (P.flashT < 0 && run) { P.flashT = 10 + P.rnd() * 4; P.boltI.setFrame('mid_bolt' + (P.rnd() < 0.5 ? 0 : 1)).setPosition(10 + Math.round(P.rnd() * 110), 34).setAlpha(1); P.glare.setAlpha(0.14); sfx.play('rumble'); } P.boltI.setAlpha(Math.max(0, P.boltI.alpha - dt * 1.8)); P.glare.setAlpha(Math.max(0, P.glare.alpha - dt * 0.3)); P.dusk.setAlpha(clamp((R.end - 2) / 3, 0, 1) * 0.3);
  },
  over(P) { return F.over(P.R); }, passed(P) { return P.R.end > 0 && P.R.flags >= F.NEED; }, stars(P) { const n = P.R.flags; return n >= 8 ? 3 : n >= 7 ? 2 : 1; },
};
