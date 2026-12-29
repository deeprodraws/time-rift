// Jump to Freedom (chapter 26), for one player: Berlin, 1961. You and three firefighters carry a rescue net below a house on the border.
// Stand under an open window and somebody jumps; SPACE pulls the net tight just as they land. Bricks climb in every window, and guards lean
// out too. At the end the last window opens for a whole family, and then it is 1989 and the wall falls. Nobody is ever hurt: a window that closes
// keeps its people inside. The rules are in berlin-rules.js, the art in berlin-art.js and berlin-jumper.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as B from './berlin-rules.js';
import { skyTex, paint, loadSprites, SUN, FOLK, KIDS } from './berlin-art.js';
import { JX, JY, JW, JH } from './berlin-jumper.js';

const NEED = 22, GY = 236, mix = (a, b, k) => [16, 8, 0].reduce((s, i) => s | Math.round((a >> i & 255) + ((b >> i & 255) - (a >> i & 255)) * k) << i, 0);
const CREW = [[-20, -4, 'bl_f0'], [20, -4, 'bl_f1'], [-43, 10, 'bl_f2']], look = (who, i = 0) => who === 'kid' ? 'bl_k' + i % KIDS.length : 'bl_p' + who % FOLK.length;

export const berlin = {
  id: 'berlin', solo: true, name: 'Jump to Freedom', quietNames: true, line: 'Berlin, 1961. The border is closing. Catch the people!',
  how: [['Left, Right', 'Run with the net. Stop under a window'], ['SPACE', 'Pull the net tight just as they land'], ['Guards', 'Never stop under a guard. He whistles!'], ['Think', 'At night, listen: a guard says life there is great']],
  goal: { text: `Save ${NEED} people` }, endWord: 'Free!',
  sky: S => { S.time.delayedCall(80, () => paint(S)); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; paint(S); const R = P.R = B.newRun(P.rnd), add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.far = S.add.container(0, 0); P.view.addAt(P.far, P.view.getIndex(P.world)); P.sun = add(P.far, 'bl_sun', ...SUN, 0.5, 0.5); P.haze = add(P.far, 'bl_clouds', 310, 10); P.night = add(P.far, 'bl_night', 340, 0).setAlpha(0); P.roofs = add(P.far, 'bl_roofs', 0, 0);
    P.cone = S.add.graphics(); P.fx.add(P.cone); P.under = add(P.shadows, 'bl_shade', 0, 0, 0.5, 0.5); P.feet = [0, 1, 2, 3].map(() => add(P.shadows, 'bl_foot', 0, 0, 0.8, 0));
    P.crew = CREW.map(([x, y, k]) => add(P.actors, k, 0, 0, 0.5, 1, GY + y)); P.catcher = add(P.actors, 'bl_net0', 0, 0, 0.5, 0.45, GY + 1); P.jump = add(P.actors, 'bl_p0_j0', 0, 0, JX / JW, JY / JH, GY + 2).setVisible(false);
    P.win = new Map(); P.runs = []; P.fall = 0; Object.assign(P, { note: 0, news: 0, ready: false, was: -1, tone: -1, dip: 0, pull: 0 }); P.me.x = R.x; P.me.y = GY;
    P.party = Array.from({ length: 26 }, (_, i) => add(P.actors, i % 4 === 3 ? 'bl_k' + i % 2 : 'bl_p' + i % FOLK.length, 14 + (i * 97 % 452), 232 + (i * 41 % 34), 0.5, 1).setVisible(false));
    const plate = S.add.rectangle(6, 2, 66, 15, 0x28182c).setOrigin(0).setStrokeStyle(1, 0x180f2c); P.hud.addAt(plate, 0);
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.wall = [0, 1, 2, 3].map(i => add(P.floor, 'bl_wall', 356 + i * 31 + 15, 214, 0.5, 1, 0, 'w' + i)); P.wall.forEach(q => P.floor.sendToBack(q)); P.house = add(P.floor, 'bl_base', 0, 0); P.floor.sendToBack(P.house); P.shut = new Map(); P.ready = true; });
  },
  say(P, s, col, sec = 3) { P.note = P.t + sec; P.noteS = s; P.noteC = col; },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0); B.step(R, dt, ix, P.press); P.press = false; P.t = R.t; for (const e of R.out) this.happen(P, e);
    const i = B.newsAt(P.t), N = B.NEWS[i]; if (i !== P.news) { P.news = i; P.note = 0; sfx.play(i === 4 ? 'win' : i === 3 ? 'alert' : 'drum'); if (i === 3) P.shout('The last window!', GOLD, 96); if (i === 4) { P.shout('1989', GOLD, 84); P.shake(0.4); sfx.play('crack'); } }
    if (P.note > P.t && i < 4) P.ask(N[1], P.noteS, P.noteC); else P.ask(N[1], N[2], CREAM); P.bar.scaleX = clamp(P.t / B.FREE, 0, 1); P.bar.setFillStyle(0xffd75e);
    if (R.saved !== P.was) { P.was = R.saved; P.passText.setText(`${R.saved}/${NEED}`).setColor(R.saved >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true }); } P.me.score = R.saved * 10;
  },
  happen(P, [what, a, b]) {
    const R = P.R, S = P.S;
    if (what === 'open') { const o = [], top = a.row === 1 ? 'open1' : 'open0', Y = B.SY[a.row]; o.push(P.add(P.floor, 'bl_parts', a.x, Y + 5, 0.5, 1, 0, top)); const ims = a.who.map((w, i) => { const im = P.add(P.floor, a.guard && !a.plain ? 'bl_g' : look(w, i + a.id), a.x, Y, 0.5, 0); im.who = im.texture.key; return im; }), br = P.add(P.floor, 'bl_parts', a.x, Y + 5, 0.5, 1, 0, 'brick').setCrop(0, 0, 0, 0);
      const t = P.text(0, 0, a.say, 13, '#28182c'), W = Math.ceil(t.width) + 12, box = S.add.graphics(); box.fillStyle(0x180f2c).fillRect(-W / 2 - 1, -9, W + 2, 18).fillRect(-W / 2, -10, W, 20).fillStyle(0xfff4dc).fillRect(-W / 2, -9, W, 18).fillStyle(0xe0c8b0).fillRect(-W / 2, 7, W, 2); const tail = S.add.graphics(); P.signs.add([box, tail, t]); P.win.set(a.id, { w: a, o, ims, br, t, box, tail, W }); sfx.play('tick'); }
    else if (what === 'jump') { sfx.play('whoosh'); if (R.saved < 3) this.say(P, 'SPACE just as they land!', GOLD, 1.6); const q = P.win.get(a.from.id), im = q?.ims.pop(); a.key = im ? im.who : look(a.who); im?.destroy(); }
    else if (what === 'tight') { P.pull = 0.18; sfx.play('select'); }
    else if (what === 'bounce') { sfx.play('hit'); P.dip = 0.25; P.float(a.x, GY - 40, 'Boing! Pull it tight', '#ffd0a0', 13); }
    else if (what === 'safe') { sfx.play(b ? 'treasure' : 'pickup'); P.dip = 0.2; P.float(a.x, GY - 46, b ? 'Perfect!' : 'Safe!', b ? GOLD : GOOD, b ? 18 : 15); if (b) P.puff(a.x, GY - 12, [0xffe08c, 0xfff4dc, 0xf07860], 9, 60, 'pt_px', 0.6, 60); const im = P.add(P.actors, a.key, a.x, GY + 8, 0.5, 1); P.runs.push({ im, key: a.key, x: a.x, y: GY + 12, t: 0 }); }
    else if (what === 'guard') { sfx.play('alarm'); P.shake(0.25); P.shout('A guard!', '#ff8a6a', 96); this.say(P, a.plain ? `A lie: "${a.say}"` : 'His whistle scares everyone inside', BAD, 3.4); P.remember(a.why = B.NO.find(n => n[0] === a.say)[1]); }
    else if (what === 'lost') { sfx.play('bad'); P.float(clamp(a.x, 50, 430), B.SY[a.row] - 12, 'Too late!', BAD, 14); }
    else if (what === 'shut') { const q = P.win.get(a.id); if (!q) return; P.win.delete(a.id); for (const o of [...q.o, ...q.ims, q.t, q.box, q.tail]) o.destroy(); if (b) { q.br.setCrop(0, 0, 62, 45).setTint(P.dim || 0xffffff); const old = P.shut.get(a.win); if (old) old.destroy(); P.shut.set(a.win, q.br); } else q.br.destroy(); if (what === 'shut' && !b && P.shut.has(a.win)) { P.shut.get(a.win).destroy(); P.shut.delete(a.win); } }
  },
  move(P, p) { p.x = P.R.x; p.y = GY; p.vx = P.R.vx; p.vy = 0; }, mine() {}, bot() {},

  talks(P, q) { return q.w.t > 0.25 && q.ims.length > 0 && P.R.air?.from !== q.w && P.phase === 'play' && P.t < B.FREE; },
  // bubbles choose their places together, next to their own window, so words never cover a face or each other. Only when who is talking changes
  place(P) {
    const all = [...P.win.values()], L = all.filter(q => this.talks(P, q)), key = all.map(q => q.w.id + (L.includes(q) ? 't' : '')).join(); if (key === P.talkKey) return; P.talkKey = key; let best = null, low = 1e9;
    const spots = L.map(q => { const Y = B.SY[q.w.row], o = []; for (const y of [Y - 39, Y + 14]) if (y > 50) for (const d of [0, -0.5, 0.5, -1, 1]) { const x = Math.round(clamp(q.w.x + d * (q.W / 2 - 9), q.W / 2 + 5, 475 - q.W / 2)); let c = Math.abs(d) * 0.2 + (y > Y ? 0.3 : 0) + (q.at && (q.at[0] !== x || q.at[1] !== y) ? 1.2 : 0); for (const f of all) if (Math.abs(f.w.x - x) < q.W / 2 + 10 && y + 10 > B.SY[f.w.row] - 25 && y - 10 < B.SY[f.w.row] - 4) c += 20; o.push([x, y, c]); } return o; });
    const go = (i, sum, got) => { if (sum >= low) return; if (i === L.length) { low = sum; best = got; return; } for (const v of spots[i]) { let c = v[2]; got.forEach((g, k) => { if (Math.abs(g[0] - v[0]) < (L[k].W + L[i].W) / 2 + 3 && Math.abs(g[1] - v[1]) < 22) c += 30; }); go(i + 1, sum + c, [...got, v]); } };
    go(0, 0, []); if (best) L.forEach((q, i) => { q.at = best[i]; });
  },
  draw(P, dt) {
    const R = P.R, me = P.me, t = Math.max(0, P.t), T = t + 9, x = Math.round(R.x), free = clamp((t - B.FREE) / 3, 0, 1), dark = clamp((t - 20) / 24, 0, 1) * (1 - free); me.chip.setVisible(false); me.tag.setAlpha(0); me.sh.setAlpha(0); if (me.mark) me.mark.setAlpha(0);
    // the sun sinks, the night comes, and in 1989 it is morning
    P.sun.y = Math.round(SUN[1] + dark * 74); P.night.setAlpha(dark); P.haze.setAlpha(1 - dark * 0.7).x = 310 - Math.round(t * 0.3);
    const tone = Math.round(dark * 20); if (tone !== P.tone && P.ready) { P.tone = tone; const k = tone / 20, c = mix(0xffffff, 0x7078b0, k), p = mix(0xffffff, 0xa8a4d0, k); P.house.setTint(c); P.wall.forEach(q => q.setTint(c)); P.roofs.setTint(c); P.shut.forEach(q => q.setTint(c)); P.people = p; P.dim = c; for (const q of [...P.crew, P.catcher, P.jump, me.img]) q.setTint(p); }
    // the windows: people lean and wave their heads, bricks climb in front of them
    this.place(P); for (const q of P.win.values()) { const w = q.w, Y = B.SY[w.row], u = clamp(w.t / w.p, 0, 1), up = Math.min(1, w.t * 5), h = Math.round(u * 14), late = w.p - w.t < 1.1 && Math.floor(T * 12) % 2;
      const n = q.ims.length; q.ims.forEach((im, i) => { const kid = im.who.startsWith('bl_k'), H = Math.round((kid ? 17 : 21) * up) + Math.round(h * 0.75) + (Math.sin(T * 6 + i * 2 + w.id) > 0.5 ? 1 : 0), dx = n > 1 ? Math.round((i - (n - 1) / 2) * (n > 3 ? 5 : 9)) : 0; im.setPosition(w.x + dx, Y - H).setCrop(0, 0, 99, H); });
      q.br.setCrop(0, 42 - h, 62, h).setTint(late ? 0xffb090 : P.dim || 0xffffff); const talk = this.talks(P, q); for (const o of [q.t, q.box, q.tail]) o.setVisible(!!talk); if (!talk) continue;
      const X = q.at[0]; q.by = q.at[1]; const y = q.by; q.box.setPosition(X, y); q.t.setPosition(X, y - 1);
      if (q.ty !== y) { q.ty = y; const d = y < Y ? 1 : -1; q.tail.clear(); for (let k = 0; k < 5; k++) { q.tail.fillStyle(0x180f2c).fillRect(-4 + k, d * (9 + k) - (d < 0 ? 1 : 0), 9 - k * 2, 1); if (k < 4) q.tail.fillStyle(0xfff4dc).fillRect(-3 + k, d * (9 + k) - (d < 0 ? 1 : 0), 7 - k * 2, 1); } } q.tail.setPosition(w.x, y); }
    // the searchlight from the tower
    P.cone.clear(); if (dark > 0.4 && t < B.FREE) { const a = 190 + Math.sin(T * 0.5) * 150, b = 118 + Math.sin(T * 0.8) * 36, al = (dark - 0.4) * 0.22; for (const w of [1, 0.65]) { const e = Math.atan2(b - 92, a - 424), pts = [{ x: 424, y: 92 }]; for (let k = -6; k <= 6; k++) pts.push({ x: Math.round(a + Math.cos(e + k * 0.3) * 24 * w), y: Math.round(b + Math.sin(e + k * 0.3) * 24 * w) }); P.cone.fillStyle(0xffe8a8, al).fillPoints(pts, true); } }
    // the crew and the net
    const run = R.moving, s = Math.floor(T * 9) % 2, stun = R.stun > 0 ? Math.round(Math.sin(T * 50)) : 0; P.pull = Math.max(0, P.pull - dt); P.dip = Math.max(0, P.dip - dt); const st = P.dip > 0 ? 2 : P.pull > 0 ? 1 : 0;
    P.crew.forEach((q, i) => { const [dx, dy, k] = CREW[i]; q.setTexture(k + (run && (s + i) % 2 ? '_w' : '')).setPosition(x + dx - (st === 1 ? Math.sign(dx) * -2 : 0) + stun, GY + dy - (run && (s + i) % 2 ? 1 : 0)); P.feet[i].setPosition(x + dx, GY + dy - 2); }); me.img.setPosition(x + 43 + (st === 1 ? 2 : 0) + stun, GY + 11); me.img.sy = GY + 11; P.feet[3].setPosition(x + 42, GY + 9);
    P.catcher.setTexture('bl_net' + st).setPosition(x + stun, GY - 9 - (run ? s : 0)); P.under.setPosition(x, GY + 5);
    const a = R.air; P.jump.setVisible(!!a); if (a) P.jump.setTexture(`${a.key}_j${Math.floor(a.t * 9) % 4}`).setPosition(Math.round(a.x), Math.round(a.y - 10)).setAngle(a.bounce ? Math.round(Math.sin(a.t * 5) * 1) * 0 : 0);
    // the ones who made it run off into the West, waving
    P.runs = P.runs.filter(q => { q.t += dt; q.x -= (q.t < 0.35 ? 0 : 118) * dt; q.im.setTexture(q.key + (q.t > 0.35 && Math.floor(q.t * 11) % 2 ? '_w' : '')).setPosition(Math.round(q.x), Math.round(q.y + Math.min(1, q.t * 2) * 12 - (q.t < 0.35 ? Math.sin(q.t / 0.35 * Math.PI) * 14 : 0))).setTint(P.people || 0xffffff); q.im.sy = q.y + 12; if (q.x > -20) return true; q.im.destroy(); return false; });
    // 1989: the wall falls piece by piece and everybody comes
    if (free > 0 && P.wall) { P.wall.forEach((q, i) => { const u = clamp((t - B.FREE - 0.5 - i * 0.55) / 0.7, 0, 1); q.setPosition(q.x, 214 + Math.round(u * u * 8)).setScale(1, 1 - u * u * 0.9).setAlpha(u < 1 ? 1 : 0.9); if (u > 0 && !q.done) { q.done = true; sfx.play(i % 2 ? 'rumble' : 'crack'); P.shake(0.25); P.puff(q.x, 204, [0xe8c8a8, 0xb89088, 0xfff0d8], 14, 70, 'pt_px', 0.9, 40); } });
      P.party.forEach((q, i) => { const u = clamp((t - B.FREE - 1 - i * 0.12) / 1.2, 0, 1); q.setVisible(u > 0 && Math.abs(q.x - x) > 58); if (u > 0) { const y = q.sy; q.setAlpha(Math.min(1, u * 3)).setY(Math.round(y - Math.abs(Math.sin(T * 7 + i * 1.7)) * 6)); } }); if (Math.random() < dt * 22) P.puff(Math.random() * 480, 50 + Math.random() * 50, [0xe04848, 0xfff4e0, 0xffd860, 0x5c78bc][Math.floor(Math.random() * 4)], 1, 30, 'pt_px', 1.6, 50); }
  },
  over(P) { return B.over(P.R); }, passed(P) { return P.R.saved >= NEED; }, stars(P) { const n = P.R.saved; return n >= NEED + 7 ? 3 : n >= NEED + 3 ? 2 : 1; },
};
