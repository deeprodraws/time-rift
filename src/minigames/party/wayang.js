// The Shadow Speaker (chapter 24, Java from 1942 to 1945), for one player. The rules are in wayang-rules.js, the pictures in wayang-art.js.
// Sukarno really did hide his meaning in old puppet stories, and his Japanese guards could not follow. You bring out the shadow each line is
// about, and strike the gong when the officer's light climbs toward the screen.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { rng } from '../../fight/paint.js';
import { newShow, begin, step, lineOf, ACTS, NAMES, NEED, THINK, CLIMB, CAUGHT, WRONG } from './wayang-rules.js';
import { STEPS, titleTex, makeAll, heroPic, SEATS, KIN, CW, CH } from './wayang-art.js';
const FOOT = 173, SIGNS = [[90, 'Left', 'The people'], [240, 'Up', 'The Dutch'], [390, 'Right', 'Japan\'s army']];

export const wayang = {
  id: 'wayang', solo: true, name: 'The Shadow Speaker', quietNames: true, line: 'Java, 1942. A story the guards must not understand',
  how: [['Left, Up, Right', 'Bring out the puppet the story is about'], ['SPACE', 'Hit the gong when the officer\'s light climbs'], ['Win', 'Wake up the crowd before 1945']],
  goal: { text: `score ${NEED} or more` }, endWord: 'Done!',
  sky(S) { STEPS.slice(2).forEach((f, i) => S.time.delayedCall(120 + i * 70, () => f(S))); return titleTex(S); },

  build(P) {
    const S = P.S; makeAll(S); P.w = newShow(P.rnd); begin(P.w); const add = (box, key, x = 0, y = 0, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; }, F = P.floor;
    add(F, 'wy_back'); P.lace = S.add.container(0, 0); F.add(P.lace);
    P.tree = add(P.lace, 'wy_tree', 240, 320, 0.5, 1); P.show = add(P.lace, 'wy_prince_0', 240, 340, 0.5, 150 / 160).setVisible(false); P.duo = [0, 1].map(i => add(P.lace, 'wy_prince_0', i ? 292 : 188, 330, 0.5, 150 / 160).setFlipX(!!i)); P.lead = add(P.lace, 'wy_leader', 212, 340, 84 / 180, 156 / 160); P.flag = add(P.lace, 'wy_flag0', 282, 330, 0, 1);
    P.clockB = S.add.rectangle(94, 170, 292, 3, 0x2c0e14).setOrigin(0); P.clock = S.add.rectangle(94, 170, 292, 2, 0x8c2c2c).setOrigin(0); F.add([P.clockB, P.clock]);
    add(F, 'wy_front'); P.say = add(F, 'wy_say0', 50, 186, 16 / 40, 42 / 44); P.gong = add(F, 'wy_gong', 409, 136); const [k, f] = heroPic(S); P.hero = add(F, k, 409, 189, 0.5, 1, f);
       const r = rng(5), order = SEATS.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); P.folk = SEATS.map((a, i) => { const im = add(F, 'wy_crowd', Math.round(a[0]), Math.round(a[1]), 28 / CW, 34 / CH, 'c' + i * 2); return { im, i, y: Math.round(a[1]), rank: order.indexOf(i), up: false, q: r() * 6 }; });
    P.sg = SIGNS.map(([x, key, name], i) => { const c = S.add.container(x, 197), b = S.add.image(0, 0, 'wy_sign0'); c.add([b, P.text(0, -0.5, `${key}: ${name}`, 11, '#3c1826')]); F.add(c); c.b = b; void i; return c; });
    P.off = add(F, 'wy_off0', 381, 268, 18 / 40, 46 / 48); P.beam = add(F, 'wy_beam0').setVisible(false); P.hint = P.text(431, 126, 'SPACE!', 14, GOLD); P.hint.setStroke('#120a18', 4).setVisible(false); P.fx.add(P.hint);
    Object.assign(P, { was: [0, 0, 0], pickT: 0, press: 0, pick: null, treeY: 320, showY: 340, duoY: 330, leadY: 340, noteS: null, cheer: 0, gongT: 0, endT: 0, goneT: 0, talk: 0 }); this.count(P);
  },
  count(P) { const c = P.w.load; if (c === P.shownC) return; P.shownC = c; P.passText.setText(`${c}/${NEED}`).setColor(c >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp(c / NEED, 0, 1); P.bar.setFillStyle(c >= NEED ? 0x7ef0a0 : 0xffd75e); },
  act(P) { P.press = 0.12; }, mine() {}, bot() {}, step() {},

  move(P, p, dt) {
    const w = P.w, k = P.keys, now = [!!(k.ArrowLeft || k.KeyA), !!(k.ArrowUp || k.KeyW), !!(k.ArrowRight || k.KeyD)]; p.x = 409; p.y = 189; p.z = 0; p.stun = 0;
    if (P.phase === 'play' && P.t >= 0) { now.forEach((d, i) => { if (d && !P.was[i]) { P.pick = i; P.pickT = 0.15; } }); step(w, dt, { pick: P.pickT > 0 ? P.pick : undefined, gong: P.press > 0 }); if (w.dance <= 0) P.pickT -= dt; P.press -= dt; for (const [type, a, b, c] of w.out) this.hear(P, type, a, b, c); p.score = w.load; this.count(P); this.words(P); if (w.done) P.endT += dt; } P.was = now;
  },
  hear(P, type, a, b, ok) {
    const S = P.S, w = P.w;
    if (type === 'act') { P.shout(ACTS[a].year, GOLD, 104, 30); sfx.play('drum'); }
    else if (type === 'line') { sfx.play('talk'); P.pickT = 0; P.noteS = null; }
    else if (type === 'pick') {
      const x = [178, 240, 302][b]; P.show.setVisible(true).setFlipX(b === 2).setX(x); P.kind = b; P.truth = a.who; P.right = ok; P.showY = 340; P.showT = 0; if (ok) { sfx.play('ok'); P.cheer = 1.2; P.float(b === 2 ? 212 : x + 78, 96, `+${w.gain}`, GOOD, 24); this.note(P, w.row > 1 ? `Yes! ${NAMES[a.who]}. ${w.row} in a row` : `Yes! ${NAMES[a.who]}`, a.why, GOOD); }
      else { sfx.play('bad'); P.float(b === 2 ? 212 : x + 78, 96, `-${WRONG}`, BAD, 22); this.note(P, `No. ${NAMES[a.who]}`, a.why, BAD); P.remember(`${a.t} That was ${NAMES[a.who].replace(/^The/, 'the')}. ${a.why}.`); }
    } else if (type === 'late') { sfx.play('bad'); this.reveal(P, a.who); P.float(240, 100, 'Too slow!', BAD, 18); this.note(P, `It was ${NAMES[a.who].replace(/^The/, 'the')}`, a.why, BAD); P.remember(`${a.t} That was ${NAMES[a.who].replace(/^The/, 'the')}. ${a.why}.`); }
    else if (type === 'light') sfx.play('alert');
    else if (type === 'gong') { sfx.play('drum'); sfx.play('select'); P.gongT = 0.5; P.puff(431, 158, 0xffe8a0, 9, 60, 'pt_star', 0.5, 0); }
    else if (type === 'bored') P.float(300, 120, 'No one is looking! -2', BAD, 14);
    else if (type === 'fooled') { sfx.play('pickup'); P.float(318, 246, 'Just a dance...', CREAM, 13); }
    else if (type === 'caught') { sfx.play('alarm'); P.shake(0.4); P.float(310, 246, `"Stop this!" -${CAUGHT}`, BAD, 16); }
    else if (type === 'end') { P.freed = w.load >= NEED; sfx.play('phase'); P.shout('1945', GOLD, 104, 30); }
  },
  // the puppet it should have been steps out, so the answer is seen and not only read
  reveal(P, k) { P.kind = P.truth = k; P.right = true; P.showT = 0; P.showY = 340; P.show.setVisible(true).setFlipX(k === 2).setX([178, 240, 302][k]); },
  note(P, small, big, col) { P.noteS = [small, big, col]; },
  words(P) {
    const w = P.w; if (w.part === 'end') { if (w.partT < 3) P.ask('1945. Japan has lost the war', 'Nobody is in control. Now!', GOLD); else if (P.freed) P.ask('Sukarno declares it before the whole crowd', 'Indonesia is free!', GOOD); else P.ask('Sukarno speaks, but the crowd is not ready yet', `You woke ${w.load} of ${NEED}`, BAD); }
    else if (w.st === 'title') P.ask(ACTS[Math.max(0, w.act)].year, ACTS[Math.max(0, w.act)].what, GOLD); else if (w.st === 'ask') P.ask('Who is this story really about?', lineOf(w).t, CREAM); else if (P.noteS) P.ask(...P.noteS);
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, me = P.me, T = P.t + 9; for (const q of [me.img, me.sh, me.tag, me.mark]) if (q) q.setVisible(false); if (me.chip) me.chip.setVisible(false);
    const go = (v, to, k = 7) => v + (to - v) * Math.min(1, dt * k), dancing = w.dance > 0, end = w.part === 'end', showing = !end && w.st === 'show' && !dancing, asking = !end && !dancing && (w.st === 'ask' || w.st === 'title' || false);
    // the tree of life stands on the screen while the crowd thinks
    P.treeY = go(P.treeY, asking ? 193 : 345, asking ? 6 : 11); P.tree.setY(Math.round(P.treeY)); P.tree.x = 240 + Math.round(Math.sin(T * 1.3) * 2);
    // the puppet you called: the prince lifts his spear, the old king shakes his stick, the giant stamps. A wrong one sinks away.
    P.showT = (P.showT || 0) + dt; if (showing && !P.right && P.showT > 1.15) this.reveal(P, P.truth); const gone = !showing || (!P.right && P.showT > 0.8) || (P.right && w.stT > (w.ok ? 2 : 2.95)); P.showY = go(P.showY, gone ? 345 : FOOT, gone ? 6 : 12); if (P.kind != null) { const beat = Math.floor(P.showT * (P.kind === 2 ? 5 : 7)), arm = !P.right ? 0 : (P.kind === 2 ? [0, 1, 2, 1, 0, 1] : [0, 1, 2, 3, 2, 1])[beat % 6]; P.show.setTexture(`wy_${KIN[P.kind]}_${arm}`).setY(Math.round(P.showY) - (P.right && beat % 2 ? 2 : 0)).setTint(P.right ? 0xffffff : 0xc89890); const mock = P.right && P.kind ? (beat % 2 ? 2 : -2) : 0; P.show.x = [178, 240, 302][P.kind] + mock; }
    P.duoY = go(P.duoY, dancing ? FOOT : 335, 13); P.duo.forEach((d, i) => { const b = Math.floor(T * 7) + i * 2; d.setTexture('wy_prince_' + [0, 1, 2, 3, 2, 1][b % 6]).setPosition((i ? 296 : 184) + (Math.floor(T * 3.5) % 2 ? 5 : -5) * (i ? -1 : 1), Math.round(P.duoY) - (b % 2 ? 3 : 0)); });
    // the end: his own shadow and the flag
    P.leadY = go(P.leadY, end ? 194 : 350, 3); P.lead.setY(Math.round(P.leadY)); if (end) P.flag.setTexture('wy_flag' + Math.floor(T * 6) % 4).setY(Math.round(330 - clamp((w.partT - 2.6) / 1.6, 0, 1) * (P.freed ? 157 : 0)));
    if (end && w.partT > 3 && !P.told) { P.told = true; if (P.freed) { sfx.play('win'); P.shake(0.25); P.cheer = 9; for (const x of [120, 240, 360]) P.puff(x, 190, 0xffe8a0, 14, 120, 'pt_star', 1, 70); } else sfx.play('lose'); } if (end && P.freed && w.partT > 3 && Math.random() < dt * 2.2) P.float(30 + Math.random() * 420, 200 + Math.random() * 30, 'Free!', [GOLD, CREAM, GOOD][Math.floor(Math.random() * 3)], 13);
    const on = w.st === 'ask' && !end; P.clock.setVisible(on); P.clockB.setVisible(on); P.clock.scaleX = clamp(w.left / THINK, 0, 1); P.clock.setFillStyle(w.left < 2.5 ? 0xf0503c : 0xffc860); P.sg.forEach((c, i) => { c.b.setTexture('wy_sign' + (w.st === 'show' && w.pick === i ? 1 : 0)); c.setVisible(!end); });
    // the speaker, you and the gong
    const talking = (on && w.stT < 2.4) || end; P.say.setTexture('wy_say' + (talking && Math.floor(T * 3) % 2 ? 1 : 0)); P.gongT -= dt; const g = P.gongT > 0; P.gong.x = 409 + (g ? Math.round(Math.sin(P.gongT * 50) * 2) : 0); P.hero.y = 189 - (g ? Math.round(Math.sin(clamp((0.5 - P.gongT) * 2, 0, 1) * 3.14) * 9) : 0);
    // the officer
    const e = w.eye, lit = e.st !== 'away' && !end, f = e.st === 'climb' ? clamp(Math.floor(e.t / CLIMB * 6), 0, 5) : 5; P.beam.setVisible(lit); if (lit) P.beam.setTexture('wy_beam' + f).setAlpha(e.st === 'angry' ? 1 : 0.9).setTint(e.st === 'angry' ? 0xff8c70 : 0xffffff); if (end) P.goneT += dt; P.off.setTexture('wy_off' + (lit ? 1 : 0)).setPosition(381 + Math.round(P.goneT * 34), 268 - (end && Math.floor(T * 6) % 2 ? 1 : 0)); P.hint.setVisible(lit && e.st === 'climb' && !dancing && Math.floor(T * 7) % 3 > 0);
    // the crowd wakes one by one
    P.cheer -= dt; const n = end && P.freed && w.partT > 3 ? SEATS.length : Math.round(clamp(w.load / NEED, 0, 1) * SEATS.length * 0.85); for (const q of P.folk) { const up = q.rank < n && !lit || (end && P.freed && w.partT > 3); if (up !== q.up) { q.up = up; q.im.setFrame('c' + (q.i * 2 + (up ? 1 : 0))); } const jump = P.cheer > 0 && (up || P.cheer > 5) ? Math.abs(Math.sin(T * 8 + q.q)) * 4 : 0; q.im.y = q.y - (up ? 5 : 0) - Math.round(jump); }
  },

  over(P) { return P.w.done && P.endT > 0.4; },
  passed(P) { return P.w.load >= NEED; },
  stars(P) { return P.w.load >= NEED + 28 ? 3 : P.w.load >= NEED + 13 ? 2 : 1; },
};
