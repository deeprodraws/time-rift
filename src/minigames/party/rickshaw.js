// Monsoon Rickshaw (chapter 25, Kerala, India, around 2000), for one player. The rules are in rickshaw-rules.js, the pictures in rickshaw-art.js.
// Drive people home through a flooded street while the storm takes the light away. Then the power fails, and only your headlight is left.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { newGame, step, PLACES, KEYS, NEED, DARK, GRID, FAST, WRONG, MISS, SHOW, END } from './rickshaw-rules.js';
import { STEPS, RSIZE, ST, BW, BX, RIPS, titleTex, heroPic } from './rickshaw-art.js';
const RX = 150, W = 480, mixC = (a, b, t) => [16, 8, 0].reduce((o, s) => o | Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t) << s, 0), wrap = (v, m) => ((v % m) + m) % m;

export const rickshaw = {
  id: 'rickshaw', solo: true, name: 'Monsoon Rickshaw', quietNames: true, line: 'Kerala, India, around 2000. Take them home before the storm',
  how: [['Up and down', 'Steer around what is in the water'], ['Left and right', 'Slow down or speed up'], ['SPACE', 'Stop at the right place'], ['Win', 'Get enough people home']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky(S) { return titleTex(S); },

  build(P) {
    const S = P.S; STEPS.forEach(f => f(S)); P.w = newGame(P.rnd); const add = (box, key, x = 0, y = 0, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor; P.add = add;
    P.skies = [0, 1, 2].map(m => add(F, 'rk_sky' + m)); P.sun = add(F, 'rk_sun', 238, 80); P.fore = [0, 1, 2].map(m => add(F, 'rk_fg' + m)); P.flash = S.add.rectangle(0, 0, W, ST, 0xc8d8ff, 0).setOrigin(0); F.add(P.flash);
    P.back = S.add.container(0, 0); P.town = S.add.container(0, 0); P.wires = S.add.graphics(); F.add([P.back, P.wires, P.town]); P.rips = [add(F, 'rk_rip', 0, ST), add(F, 'rk_rip', 0, ST)];
    P.rings = Array.from({ length: 16 }, (_, i) => ({ im: add(F, 'rk_ring', 0, 0, 0.5, 0.5), x: Math.random() * W, y: ST + 6 + Math.random() * 78, t: i / 16 }));
    P.beam = add(F, 'rk_beam'); P.road = S.add.container(0, 0); F.add(P.road);
    P.car = S.add.container(0, 0); P.road.add(P.car); P.shade = S.add.ellipse(28, 0, 96, 9, 0x100a1c, 0.75); P.spray = S.add.graphics(); const [hk, hf] = heroPic(S), at = (k, x, y, f) => { const i = S.add.image(x, y, k, f).setOrigin(0); P.car.add(i); return i; };
    P.car.add(P.shade); P.inside = at('rk_in', -40, -90); P.pass = at('rk_p0', -9, -42); P.pass.setCrop(0, 0, 60, 26); const h = at(hk, 0, -47, hf); h.setX(32 - (h.width >> 1)); h.setCrop(0, 0, h.width, 27); at('rk_out', -40, -90); P.bags = [['rk_bag0', -14, -79], ['rk_bag1', 17, -72], ['rk_bag2', 20, -82]].map(([k, x, y]) => ({ im: at(k, x, y), x, y, t: -1 })); P.car.add(P.spray);
    P.things = new Map(); P.stones = new Map(); P.fam = ['rk_f0', 'rk_f1', 'rk_p0'].map(k => add(P.road, k, 0, 0, 0.5, 1).setVisible(false));
    P.rain = ['rk_rain0', 'rk_rain0', 'rk_rain0', 'rk_rain0', 'rk_rain0', 'rk_rain0', 'rk_rain1', 'rk_rain1', 'rk_rain1', 'rk_rain1', 'rk_rain1', 'rk_rain1'].map((k, i) => ({ im: add(F, k), i: i % 6, near: i > 5 }));
    P.plate = S.add.container(0, 0); P.pb = S.add.rectangle(0, 0, 60, 15, 0x120a18).setStrokeStyle(1, 0xffd75e); P.pt = P.text(0, -0.5, '', 12, CREAM); P.plate.add([P.pb, P.pt]); P.arrow = S.add.graphics(); F.add([P.arrow, P.plate]);
    P.clockB = S.add.rectangle(94, 47, 292, 4, 0x120a18).setOrigin(0); P.clock = S.add.rectangle(95, 48, 290, 2, 0x5cd0e8).setOrigin(0); F.add([P.clockB, P.clock]);
    Object.assign(P, { noteS: null, dusk: 0, off: 0, endT: 0, bolt: 0, boltT: 4, drops: [], who: 0, spT: 0, glow: {} }); this.count(P);
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act() {}, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys; p.x = RX; p.y = w.y; p.z = 0; p.stun = 0; if (P.phase !== 'play' || P.t < 0) return;
    step(w, dt, { x: (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), y: (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0), go: !!k.Space });
    for (const [type, a] of w.out) this.hear(P, type, a); p.score = w.load; this.count(P); this.words(P); if (w.over) P.endT += dt;
  },
  hear(P, type, a) {
    const w = P.w, X = RX + 26, Y = w.y - 84;
    if (type === 'ask') { sfx.play('talk'); P.noteS = null; P.who = w.n % 4; P.pass.setTexture('rk_p' + P.who).setCrop(0, 0, 60, 26).setVisible(true); P.bags.forEach(b => { b.t = -1; b.im.setVisible(true).setPosition(b.x, b.y).setAngle(0); }); if (w.n === DARK) { P.dark = true; P.bolt = 1; sfx.play('explode'); P.shake(0.5); P.float(240, 110, 'The power is out!', GOLD, 18); } }
    else if (type === 'on') sfx.play('tick');
    else if (type === 'honk') { sfx.play('alert'); P.float(X, Y, 'Nothing to stop at here', CREAM, 12); }
    else if (type === 'bump') { sfx.play('hit'); P.shake(0.22); P.puff(RX + 60, w.y - 4, 0xc8b8d0, 9, 80, 'pt_puff', 0.5, 0); P.float(X, Y, '-1 Bump!', BAD, 14); const b = P.bags[w.bags]; if (b && b.t < 0) { b.t = 0; b.vx = -50 - Math.random() * 40; } }
    else if (type === 'ok') { sfx.play('ok'); P.float(X, Y, `+${w.gain}`, GOOD, 22); if (w.fast) P.float(X, Y - 18, 'Fast!', GOLD, 14); P.noteS = [`Yes! ${PLACES[a].name}${w.row > 1 ? `. ${w.row} in a row` : ''}`, PLACES[a].why, GOOD]; P.home = 0; P.pass.setVisible(false); }
    else if (type === 'no') { sfx.play('bad'); P.float(X, Y, `-${WRONG}`, BAD, 20); this.sorry(P, 'No, not this place. I wanted the '); }
    else if (type === 'miss') { sfx.play('bad'); P.float(X, Y, `Drove past! -${MISS}`, BAD, 15); this.sorry(P, 'Wait, that was it! The '); }
    else if (type === 'end') { P.lit = w.load >= NEED; sfx.play(P.lit ? 'phase' : 'lose'); P.pass.setVisible(false); }
  },
  sorry(P, s) { const c = P.w.c, q = PLACES[c.k]; P.noteS = [s + q.name[0].toLowerCase() + q.name.slice(1), q.why, BAD]; P.remember(`"${c.t}." The answer was the ${q.name[0].toLowerCase() + q.name.slice(1)}. ${q.why}.`); },
  words(P) {
    const w = P.w; if (w.part === 'end') { const e = w.partT; if (!P.lit) P.ask('The town stays dark tonight', `Not enough people got home: ${w.load} of ${NEED}`, BAD); else if (e < 1.2) P.ask('Everyone is home...', 'Listen. The power station is humming', GOLD); else if (e < 6) P.ask('The lights come back on', 'House by house, all along the street', GOOD); else P.ask('One small town', 'Tied to the whole world', GOLD); return; }
    if (w.st === 'ask') P.ask(`Passenger ${w.n + 1} of ${w.list.length}${w.n >= DARK ? '. The power is out' : ''}`, w.c.t, CREAM); else if (P.noteS) P.ask(...P.noteS); else P.ask('Kerala, around 2000', 'Someone is waving at you...', GOLD);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me, T = P.t + 9, S = P.S; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false);
    const end = w.part === 'end', e = w.partT, cam = w.x - RX, asking = !end && w.st === 'ask', live = P.phase === 'play' && P.t >= 0;
    // evening comes one ride at a time, and the blackout all at once
    const goal = P.dark ? 2 : clamp(w.n / DARK, 0, 1) * 1.15; P.dusk += clamp(goal - P.dusk, -dt * 0.3, dt * (P.dark ? 1.6 : 0.3)); for (const L of [P.skies, P.fore]) { L[1].setAlpha(clamp(P.dusk, 0, 1)); L[2].setAlpha(clamp(P.dusk - 1, 0, 1)); } const sy0 = Math.round(80 + P.dusk * 54); P.sun.setVisible(sy0 < ST - 4).setCrop(0, 0, 96, Math.max(1, Math.min(96, ST - 30 - sy0))).setY(sy0).setTint(mixC(0xffffff, 0xff9450, clamp(P.dusk, 0, 1))); P.off += clamp((P.dark ? 1 : 0) - P.off, -dt * 5, dt * 5); const tint = mixC(0xffffff, 0x9c94c0, clamp(P.dusk, 0, 1) * 0.75), night = mixC(tint, 0x6c70a0, clamp(P.dusk - 1, 0, 1) * 0.6);
    P.bolt = Math.max(0, P.bolt - dt * 2.6); if (P.dark && live && !end) { P.boltT -= dt; if (P.boltT < 0) { P.boltT = 3 + Math.random() * 2.5; P.bolt = 0.75; if (Math.random() < 0.6) sfx.play('rumble'); } } P.flash.setAlpha(P.bolt * (Math.floor(T * 20) % 3 ? 0.42 : 0.2)); const fl = P.bolt * 0.7;
    // everything beside the road: trees and power poles on a grid, then the places
    const want = new Map(), show = (id, key, x, box, lit) => want.set(id, { key, x, box, lit }), g0 = Math.floor((cam - 140) / GRID), g1 = Math.ceil((cam + W + 140) / GRID);
    for (let g = g0; g <= g1; g++) { show('a' + g, wrap(g, 2) ? 'palm' : 'palm2', g * GRID + GRID / 2 - 52, P.back); show('p' + g, 'pole', g * GRID + GRID / 2 + 26, P.back); }
    const places = end && P.lit ? [] : w.stops; for (const s of places) show('s' + s.id, s.k, s.x - BX - 62, P.town);
    if (end && P.lit) { if (P.e0 === undefined) P.e0 = Math.ceil((w.x + 380) / GRID); for (const s of w.stops) show('s' + s.id, s.k, s.x - BX - 62, P.town, s.x < w.x + 40); for (let i = 0; i < 12; i++) show('e' + i, KEYS[i % 8], (P.e0 + i) * GRID - BX - 62, P.town, (P.e0 + i) * GRID < w.x + 170 + Math.max(0, e - 7) * 300); }
    for (const [id, o] of P.things) if (!want.has(id)) { o.all.forEach(i => i.destroy()); P.things.delete(id); }
    for (const [id, q] of want) {
      const x = Math.round(q.x - cam); if (x > W + 10 || x < -BW - 10) { const o = P.things.get(id); if (o) o.all.forEach(i => i.setVisible(false)); continue; } let o = P.things.get(id);
      if (!o) { const k = 'rk_' + q.key, hh = S.textures.get(k).getSourceImage().height, mk = (key, y) => { const i = S.add.image(0, y, key).setOrigin(0); q.box.add(i); return i; }; o = { all: [mk(k, ST - hh), mk(k + 'r', ST), mk(k + '_n', ST - hh), mk(k + '_nr', ST)], off: P.dark ? 1 : 0 }; P.things.set(id, o); }
      const off = end && P.lit ? (q.lit ? 0 : 1) : P.dark ? 1 : 0, was = o.off; o.off += clamp(off - o.off, -dt * 7, dt * 7); if (end && P.lit && was === 1 && o.off < 1 && id[0] === 'e') { sfx.play('pickup'); }
      o.all.forEach((i, n) => { i.setVisible(n < 2 ? o.off < 1 : o.off > 0).setX(x); if (n > 1) i.setAlpha(clamp(o.off, 0, 1) * (1 - fl)); }); o.all[0].setTint(o.off > 0 && fl > 0 ? 0xa8b0e0 : tint).setVisible(o.off < 1 || fl > 0); o.all[1].setTint(tint);
    }
    const u = P.wires; u.clear(); u.fillStyle(P.dark ? 0x0c0a1c : 0x201428); for (let g = g0; g < g1; g++) { const x0 = g * GRID + GRID / 2 + 38 - cam; for (const [a, s] of [[-7, 13], [8, 18]]) for (let i = 0; i < GRID; i += 2) { const x = x0 + a + i; if (x > 0 && x < W) u.fillRect(Math.round(x), Math.round(ST - 120 + Math.sin(i / GRID * Math.PI) * s), 2, 1); } }
    if (w.n >= DARK - 2 && !P.dark && T * 1.3 % 2 < 0.5) { u.fillStyle(0xe8f8ff); for (let g = g0; g <= g1; g += 2) for (let i = 0; i < 6; i++) u.fillRect(Math.round(g * GRID + GRID / 2 + 38 - cam + (Math.random() - 0.5) * 16), Math.round(ST - 122 + (Math.random() - 0.6) * 14), 2, 2); }
    // the water
    const rx = wrap(-cam, W); P.rips.forEach((r, i) => r.setX(Math.round(rx - i * W)).setAlpha(P.dark ? 0.4 : 0.85)); for (const r of P.rings) { r.t += dt * 1.8; r.x -= w.v * dt * (live ? 1 : 0); if (r.t > 1 || r.x < -10) { r.t = 0; r.x = Math.random() * (W + 60); r.y = ST + 6 + Math.random() * 78; } r.im.setPosition(Math.round(r.x), Math.round(r.y)).setScale(0.4 + r.t * 0.8).setAlpha((1 - r.t) * 0.7); }
    // what is in the way: only the headlight shows it once the power is gone
    const ids = new Set(); for (const o of w.rocks) { const x = o.x - cam; if (x < -50 || x > W + 50) continue; ids.add(o.id); let i = P.stones.get(o.id); if (!i) { i = P.add(P.road, 'rk_' + o.kind, 0, 0, 0.5, 1); P.stones.set(o.id, i); } const flat = o.kind === 'hole', y = o.y + (flat ? 8 : 3) + (o.kind === 'crate' || o.kind === 'branch' ? Math.round(Math.sin(T * 2.4 + o.id)) : 0); i.setPosition(Math.round(x), y); i.foot = flat ? ST : o.y; const d = x - RX, near = clamp(1 - Math.abs(d - 130) / 150, 0, 1), lit = P.dark ? mixC(0x5c6090, 0xffffff, Math.max(near, fl)) : tint; i.setTint(lit); if (o.hit && !flat && o.kind !== 'cow') i.setAngle(8); }
    for (const [id, i] of P.stones) if (!ids.has(id)) { i.destroy(); P.stones.delete(id); }
    // the rickshaw
    const rate = w.v / 104, bob = live ? Math.round(Math.sin(T * 13) * 0.6 * Math.min(1, rate)) : 0, jolt = w.hitT < 0.35 ? -Math.round(Math.sin(w.hitT / 0.35 * Math.PI) * 6) : 0, cy = Math.round(w.y); P.car.setPosition(RX - 26, cy + bob + jolt); P.car.foot = w.y; P.shade.setY(-bob - jolt); P.inside.setTint(mixC(0xffffff, 0x54548c, clamp(P.dusk * 0.5, 0, 1))); P.beam.setPosition(RX - 26 + 70, cy - 26).setAlpha(P.dark && !(end && P.lit) ? 1 : 0.45 + clamp(P.dusk, 0, 1) * 0.3);
    P.bags.forEach((b, i) => { if (b.t >= 0) { b.t += dt; b.im.setPosition(b.x + b.vx * b.t - w.v * b.t * 0.6, b.y - 70 * b.t + 210 * b.t * b.t).setAngle(-160 * b.t).setVisible(b.t < 1); } else b.im.setVisible(!(end || (w.st === 'show' && w.ok && w.stT > 0.5) || (w.st === 'gap' && w.n >= 0 && w.ok))).setY(b.y + (Math.floor(T * 9 + i) % 5 === 0 && rate > 0.4 ? -1 : 0)); });
    P.spT -= dt; if (live && P.spT < 0 && rate > 0.15) { P.spT = 0.02; for (const x of [0, 54]) P.drops.push({ x, y: 0, vx: -40 - Math.random() * 70 * rate, vy: -30 - Math.random() * 62 * rate, t: 0, s: Math.random() < 0.5 ? 2 : 1 }); } const sp = P.spray; sp.clear(); P.drops = P.drops.filter(d => { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 260 * dt; if (d.y > 2) return false; sp.fillStyle(d.t < 0.12 ? 0xf4e4e0 : P.dark ? 0x7c80b0 : 0xc8b0c4).fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s); return d.t < 0.8; }); sp.fillStyle(P.dark ? 0x8488b8 : 0xf4dcc8); for (const [x, l, y] of [[-34, 34, 1], [-44, 56, 4], [2, 60, 5]]) sp.fillRect(x + Math.round(Math.sin(T * 9 + x) * 3), y - bob - jolt, Math.round(l * Math.min(1, 0.3 + rate)), 1);
    // the family runs out to say hello
    const greet = w.st === 'show' && w.ok && !end; P.fam.forEach((f, i) => { f.setVisible(greet && w.stT > 0.25 + i * 0.12); if (!greet) return; if (i === 2) f.setTexture('rk_p' + P.who); const v = clamp((w.stT - 0.3 - i * 0.1) * 1.8, 0, 1), sx = RX + 56; f.setPosition(Math.round(i === 2 ? RX + 20 + 38 * v : sx + 46 - i * 14 - 18 * v), Math.round((i === 2 ? w.y - 8 + (ST + 16 - w.y) * v : ST + 3 + v * 8) - Math.abs(Math.sin(T * 9 + i)) * 4)); f.foot = ST + 10; f.setTint(P.dark ? 0x9ca0c8 : 0xffffff); });
    P.road.list.sort((a, b) => (a.foot || 0) - (b.foot || 0));
    for (const r of P.rain) { const n = r.near, sy = wrap(T * (n ? 520 : 330), 270), sx = wrap(-T * (n ? 150 : 80) - cam * (n ? 0.5 : 0.2), 256); r.im.setPosition(Math.round(sx - 256 + (r.i % 3) * 256), Math.round(sy - 270 + (r.i > 2 ? 270 : 0))).setAlpha(end && P.lit ? clamp(1 - e / 5, 0.15, 1) : 1); }
    // the name of the place in front of you, and after a mistake the right one
    const tag = (k, col, x, y) => { P.plate.setVisible(true); if (P.plate.k !== k) { P.plate.k = k; P.pt.setText(PLACES[k].name); P.pb.setSize(Math.ceil(P.pt.width) + 14, 16).setOrigin(0.5); } P.pb.setStrokeStyle(1, col); P.plate.setPosition(Math.round(clamp(x, 76, 404)), y); const a = P.arrow; a.fillStyle(col); for (let i = 0; i < 4; i++) a.fillRect(Math.round(x) - 3 + i, y - 12 + 0 - i + 3, 7 - i * 2, 1); }; P.plate.setVisible(false); P.arrow.clear();
    if (asking && w.on) tag(w.on.k, 0xffd75e, w.on.x - cam, 261); else if (w.st === 'show' && !end) { const s = w.stops.find(q => q.told); if (s && s.x - cam > -60 && s.x - cam < W + 60) tag(s.k, w.ok ? 0x7ef0a0 : 0xf06858, s.x - cam, 261); }
    P.clock.setVisible(asking && w.left > 0); P.clockB.setVisible(asking); P.clock.scaleX = clamp(w.left / FAST, 0, 1);
    if (end && e > 6.2 && !P.sang && P.lit) { P.sang = true; sfx.play('win'); } void night; void SHOW; void END; void RSIZE; void RIPS;
  },

  over(P) { return P.w.over && P.endT > 0.3; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 22 ? 3 : P.w.load >= NEED + 10 ? 2 : 1; },
};
