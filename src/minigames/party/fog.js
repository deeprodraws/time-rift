// Lights in the Fog (chapter 21, Tsushima Strait, 1905), for one player. The rules are in fog-rules.js, the pictures in fog-art.js.
// You work the searchlight of a Japanese warship at night. The admiral asks a question, the answer is on the board of one of the dark ships, and you can
// only read a board in your light. A ship you stare at for too long sees you and fires.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { newGame, step, ACTS, NEED, THINK, STARE, WARN, WRONG, LATE, HIT, RX, RY } from './fog-rules.js';
import { STEPS, TURNS, LAMP, BOX, titleTex, drum, heroPic, lens, light, putShip } from './fog-art.js';
const HX = 84, HY = 227, HOLD = 3;
// the ending: where the last ships lie, and the lamps of the rest of our fleet (lamp x, y, then where it points)
const FLEET = [['cruiser', 66, 131], ['battle', 206, 133], ['battle', 392, 135], ['cruiser', 300, 172], ['steamer', 428, 186]], LAMPS = [[-8, 172, 70, 118], [488, 214, 400, 116], [300, 278, 214, 118], [488, 120, 330, 150]];

export const fog = {
  id: 'fog', solo: true, name: 'Lights in the Fog', quietNames: true, line: '1905. A Russian fleet is out there in the dark',
  how: [['Arrows', 'Swing your searchlight'], ['SPACE', 'Alarm! This ship has the answer'], ['Careful', 'Look too long, and they shoot'], ['Win', 'Light up the whole fleet']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky(S) { return titleTex(S); },

  build(P) {
    const S = P.S; STEPS.forEach(f => f(S)); P.w = newGame(P.rnd); const add = (box, key, x = 0, y = 0, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor;
    P.night = add(F, 'fg_back00'); P.hulls = FLEET.map(() => add(F, 'fg_battle00', 0, 0, BOX[2] / BOX[0], BOX[3] / BOX[1]).setVisible(false));
    P.mist = [[0, 60, 143, 5], [1, 300, 150, -4], [2, 380, 113, 3], [3, 180, 158, 6], [4, 420, 188, -5], [0, 250, 219, 4], [2, 330, 240, -6], [1, 20, 116, 3], [4, 200, 126, -3]].map(([i, x, y, v]) => ({ i, x, y, v, im: add(F, `fg_bank${i}0`, x, y) }));
    const k = 'fg_light'; if (S.textures.exists(k)) S.textures.remove(k); P.lt = S.textures.createCanvas(k, 480, 270); P.lx = P.lt.getContext('2d'); add(F, k); P.drops = [0, 1].map(() => add(F, 'fg_splash0', 0, 0, 0.5, 1).setVisible(false)); P.gx = S.add.graphics(); F.add(P.gx);
    P.boards = [0, 1, 2, 3].map(() => { const g = S.add.container(0, 0), plate = S.add.rectangle(0, 0, 60, 14, 0x120a18).setStrokeStyle(1, 0xffb840), t = P.text(0, -0.5, '', 12, CREAM); g.add([plate, t]); F.add(g); g.plate = plate; g.t = t; return g.setVisible(false); });
    add(F, 'fg_deck', 0, 148); P.drum = add(F, drum(S, 0) && 'fg_drum0', LAMP[0], LAMP[1], 0.5, 0.5); const [hk, hf] = heroPic(S); P.hero = add(F, hk, HX, HY, 0.5, 1, hf);
    P.clockB = S.add.rectangle(94, 47, 292, 4, 0x120a18).setOrigin(0); P.clock = S.add.rectangle(95, 48, 290, 2, 0x5cd0e8).setOrigin(0); F.add([P.clockB, P.clock]); P.hint = P.text(0, 0, 'Swing away!', 13, BAD); P.hint.setStroke('#120a18', 4).setVisible(false); P.fx.add(P.hint);
    Object.assign(P, { press: 0, noteS: null, show: [], fade: 0, tint: -1, shell: null, splash: null, flare: null, endT: 0, told: 0, dim: 0 }); this.count(P);
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act(P) { P.press = 0.12; }, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys; p.x = HX; p.y = HY; p.z = 0; p.stun = 0; if (P.phase !== 'play' || P.t < 0) return;
    const x = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), y = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
    step(w, dt, { x, y, send: P.press > 0 }); P.press -= dt; for (const [type, a, b] of w.out) this.hear(P, type, a, b); p.score = w.load; this.count(P); this.words(P); if (w.done) P.endT += dt;
  },
  hear(P, type, a, b) {
    const w = P.w, s = typeof a === 'number' ? w.ships[a] : null;
    if (type === 'ask') { sfx.play('talk'); P.show = w.ships; P.press = 0; P.noteS = null; P.flare = null; }
    else if (type === 'spot') sfx.play('tick');
    else if (type === 'warn') sfx.play('alert');
    else if (type === 'shot') { sfx.play('hit'); P.shell = { t: 0, x: s.x, y: s.y - 18 }; P.float(s.x, s.y - 50, `They saw you! -${HIT}`, BAD, 14); }
    else if (type === 'alarm') {
      if (b) { sfx.play('ok'); P.float(s.x, s.y - 58, `+${w.gain}`, GOOD, 22); P.flare = { t: 0, x: s.x, y: s.y - 30 }; P.noteS = [`Yes! ${s.name}${w.row > 1 ? `. ${w.row} in a row` : ''}`, w.c.why, GOOD]; } else { sfx.play('bad'); P.float(s.x, s.y - 40, `-${WRONG}`, BAD, 20); this.miss(P, `No. The answer was ${w.c.a}`); }
    } else if (type === 'late') { sfx.play('bad'); P.float(240, 90, `Too slow! -${LATE}`, BAD, 16); this.miss(P, `They slipped by. The answer was ${w.c.a}`); }
    else if (type === 'end') { P.lit = w.load >= NEED; P.show = []; P.shell = null; sfx.play('phase'); }
  },
  miss(P, small) { const c = P.w.c; P.noteS = [small, c.why, BAD]; P.remember(`${c.q} ${c.a}. ${c.why}.`); },
  words(P) {
    const w = P.w; if (w.part === 'end') { if (w.partT < 1.8) P.ask('The admiral signals to every ship', P.lit ? 'All lights on!' : 'All lights on...', GOLD); else if (P.lit) P.ask('The Russian fleet has nowhere to hide', 'The whole fleet is caught in the light!', GOOD); else P.ask('Too many ships slipped by in the fog', `The admiral needed more from you: ${w.load} of ${NEED}`, BAD); return; }
    if (w.st === 'ask') P.ask(ACTS[w.act], w.c.q, CREAM); else if (P.noteS) P.ask(...P.noteS); else P.ask('Tsushima Strait, 1905', 'Dark shapes in the fog...', GOLD);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me, S = P.S, T = P.t + 9; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false);
    const end = w.part === 'end', f = Math.floor(T * 1.4) % 2, e = w.partT, won = end && P.lit, u = won ? clamp((e - HOLD) / 1.6, 0, 1) : 0; P.night.setTexture('fg_back0' + f);
    // ships: the four of this question, or the whole fleet at the end
    let ships = [], a = 1; if (end) { ships = FLEET.map(([kind, x, y]) => ({ kind, x: P.lit ? x : x + e * 14, y })); a = clamp(e * 1.4, 0, 1); if (!P.lit) a = Math.min(a, clamp((5.5 - e) / 3, 0.12, 1)); } else { ships = P.show; a = w.st === 'ask' ? clamp(w.stT * 2.2, 0, 1) : w.st === 'gap' ? clamp(1 - w.stT / 0.6, 0, 1) : 1; if (w.st === 'gap' && w.n < 0) a = 0; }
    const bob = i => Math.round(Math.sin(T * 1.3 + i * 1.9)); P.hulls.forEach((h, i) => { const s = ships[i]; h.setVisible(!!s); if (s) h.setTexture(`fg_${s.kind}0${(f + i) % 2}`).setPosition(Math.round(s.x), Math.round(s.y) + bob(i)).setAlpha(a); });
    for (const m of P.mist) { m.x += m.v * dt * (won ? 3 : 1); if (m.x > 490) m.x = -190; if (m.x < -192) m.x = 488; m.im.setPosition(Math.round(m.x), m.y).setAlpha(won ? 1 - u : 1); }
    // our light, and at the end the lights of the whole Japanese fleet
    const aim = Math.atan2(w.y - LAMP[1], w.x - LAMP[0]), turn = Math.round(aim / (Math.PI * 2) * TURNS + TURNS) % TURNS, [ax, ay] = lens(w.x, w.y); if (turn !== P.tint) { P.tint = turn; P.drum.setTexture(drum(S, turn) && 'fg_drum' + turn); }
    const hurt = P.shell && P.shell.t > 0.5 && Math.floor(T * 24) % 2, grow = 1 + u * 5, wig = Math.sin(T * 0.9) * 8, beams = end && !P.lit && e > 4 ? [] : hurt ? [] : [[ax, ay, w.x, w.y, RX * grow, RY * grow, 15]]; if (won) LAMPS.forEach(([x, y, tx, ty], i) => { if (e > 0.9 + i * 0.45) beams.push([x, y, tx + wig * (i % 2 ? 1 : -1), ty, RX * 0.9 * grow, RY * 0.95 * grow, 8]); });
    const pic = k => S.textures.get(k).getSourceImage(); light(P.lx, beams, x => { x.drawImage(pic('fg_back1' + f), 0, 0); x.globalAlpha = a; ships.forEach((s, i) => putShip(x, S, s.kind, 1, (f + i) % 2, s.x, s.y + bob(i))); x.globalAlpha = won ? 1 - u : 1; for (const m of P.mist) x.drawImage(pic(`fg_bank${m.i}1`), Math.round(m.x), m.y); }, beams.length && u < 0.1 ? [ax, ay] : null, u); P.lt.refresh();
    if (won) LAMPS.forEach((_, i) => { if (e > 0.9 + i * 0.45 && P.told < i + 1) { P.told = i + 1; sfx.play('select'); } }); if (end && e > 2.6 && P.told < 9) { P.told = 9; sfx.play(P.lit ? 'win' : 'lose'); if (P.lit) P.shake(0.2); }
    // boards: only the ship in your light shows its answer. Afterward the right one is shown too.
    const asking = !end && w.st === 'ask', after = !end && w.st === 'show', g = P.gx; g.clear();
    P.boards.forEach((b, i) => { const s = P.show[i], see = !end && s && ((asking && i === w.sel) || (after && (s.good || i === w.pick))); b.setVisible(!!see); if (!see) return; const col = after ? (s.good ? 0x7ef0a0 : 0xf06858) : 0xffb840; if (b.k !== s.name) { b.k = s.name; b.t.setText(s.name); b.plate.setSize(Math.ceil(b.t.width) + 12, 15); b.plate.setOrigin(0.5); } b.plate.setStrokeStyle(1, col); b.setPosition(Math.round(clamp(s.x, 44, 436)), Math.round(s.y) + 13); });
    const s = asking && w.sel >= 0 ? w.ships[w.sel] : null, hot = s && s.stare > WARN; P.hint.setVisible(!!hot && Math.floor(T * 8) % 4 > 0); if (s && s.stare > 0.35) { const x = Math.round(clamp(s.x, 44, 436)) - 20, y = Math.round(s.y) + 23; g.fillStyle(0x120a18).fillRect(x - 1, y - 1, 42, 4); g.fillStyle(hot ? 0xf0503c : 0xffb840).fillRect(x, y, Math.round(40 * clamp(s.stare / STARE, 0, 1)), 2); } if (hot) P.hint.setPosition(Math.round(clamp(s.x, 50, 430)), Math.round(s.y) - 46);
    // a shell from a ship that saw us: a flash, an arc, a column of water beside our rail
    if (P.shell) { const q = P.shell; q.t += dt; const v = q.t / 0.55; if (q.t < 0.14) { g.fillStyle(0xff9a3c).fillRect(Math.round(q.x) - 7, Math.round(q.y) - 4, 14, 8); g.fillStyle(0xfff4c0).fillRect(Math.round(q.x) - 4, Math.round(q.y) - 2, 8, 4); } if (v < 1) { const x = q.x + (232 - q.x) * v, y = q.y + (214 - q.y) * v - Math.sin(v * 3.14) * 46; g.fillStyle(0xffb868).fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } else if (!q.hit) { q.hit = true; P.shake(0.35); sfx.play('boom'); P.splash = 0; } if (q.t > 1) P.shell = null; }
    if (P.splash != null) { P.splash += dt; const i = Math.floor(P.splash * 8); P.drops[0].setVisible(i < 4); if (i < 4) P.drops[0].setTexture('fg_splash' + i).setPosition(232, 232); else P.splash = null; }
    // a signal rocket over the ship you called out
    if (P.flare && !end) { const q = P.flare; q.t += dt; const r = Math.min(1, q.t * 1.5), x = Math.round(q.x + 18), y = Math.round(q.y - r * 34 + Math.max(0, q.t - 0.7) * 7); if (q.t < 2.8) { for (let i = 1; i < 9; i++) { g.fillStyle(i % 2 ? 0x6c3a34 : 0x8c5040).fillRect(x + (i % 3) - 1, y + i * 4, 2, 2); } g.fillStyle(0xd84830).fillRect(x - 3, y - 1, 7, 3).fillRect(x - 1, y - 3, 3, 7); g.fillStyle(0xfff0c0).fillRect(x - 1, y - 1, 3, 3); } }
    if (u > 0.5) for (let i = 0; i < 5; i++) { const q = (e * 0.7 + i * 0.37) % 1.6, x = 60 + i * 92, y = Math.round(100 - Math.min(1, q * 1.6) * (44 + i * 9 % 20) + 0); if (q > 1.4) continue; g.fillStyle(0xd84830).fillRect(x - 3, y - 1, 7, 3).fillRect(x - 1, y - 3, 3, 7); g.fillStyle(0xfff0c0).fillRect(x - 1, y - 1, 3, 3); }
    P.clock.setVisible(asking); P.clockB.setVisible(asking); P.clock.scaleX = clamp(w.left / THINK, 0, 1); P.clock.setFillStyle(w.left < 4 ? 0xf0503c : 0x5cd0e8);
  },

  over(P) { return P.w.done && P.endT > 0.3; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 22 ? 3 : P.w.load >= NEED + 10 ? 2 : 1; },
};
