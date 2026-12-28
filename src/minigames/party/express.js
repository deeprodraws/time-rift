// Siberian Express (chapter 21), for one player. About 1905, a steam train from Moscow to the
// Pacific on three tracks side by side. The top bar shows a name; three gates come, one over
// each track, and the train must be on the track whose board fits the name.
//
// P.d is how far the front of the engine has come, in pixels of track; everything on the line
// has a place wx on the same ruler, and X() turns that into a place on the screen. The ride is
// a fixed distance, not a fixed time, so a slow reader may drive slowly and still see it all.
// A new name comes with the right board glowing (points, but no pass mark), and comes back
// later without the glow (teach.js deals them).
import { GOLD, GOOD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { heroKey } from '../../core/skin.js';
import { BITES, paintAll, titleTex, pageTex, LANE, TOP, CW, FAR, MID, NEAR, LOCO, TEND, CAR, TURN, SEAT, EXTRA, FOLK } from './express-art.js';

const STOPS = 12, NEED = 5, NAMES = 6;                        // stations, right ones without the glow, names a round
const SLOW = 75, CRUISE = 160, FAST = 250, STEAM = 215;        // speeds; above STEAM the engine is at full steam
const READ = 850, PIN = 412;                                  // how far off a gate is when its boards appear; where the boards wait
const BEASTS = { 1: 'deer', 3: 'nap', 5: 'cow', 6: 'deer', 9: 'nap' }, DRIFT = 7;      // what waits before which station
const CALL = { deer: 'Reindeer on the track! SPACE: whistle', nap: 'A sleeping bear! SPACE: whistle', cow: 'A cow on the track! SPACE: whistle' };
const PLACES = [[0, 'Moscow'], [0.13, 'Birch forests and villages'], [0.34, 'The Ural Mountains'], [0.5, 'Siberia'], [0.7, 'Lake Baikal, frozen over'], [0.92, 'The Pacific Ocean']];
// which picture stands where, from Moscow to the sea
const ROWS = [['far', FAR, ['moscow', 'urals', 'hills', 'baikal', 'ocean', 'ocean']], ['mid', MID, ['city', 'woods', 'village', 'foot', 'ridge', 'taiga', 'taiga', 'ice', 'foot', 'sea', 'sea']],
  ['near', NEAR, ['city', 'birch', 'birch', 'izba', 'birch', 'izba', 'pine', 'pine', 'field', 'spruce', 'spruce', 'spruce', 'spruce', 'ice', 'ice', 'ice', 'pine', 'port', 'port', 'port']]], LAKE = 7;
// the light: [how far along, sky, far, middle, near, snow, train]
const LIGHT = [[0, 0, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff], [0.2, 1, 0xffe6c8, 0xffe8cc, 0xfff0d8, 0xffeedc, 0xfff4e4], [0.36, 2, 0xe89cac, 0xd896b4, 0xd09cc0, 0xf0b4bc, 0xf0c4c4], [0.5, 3, 0x4a62a4, 0x5068a8, 0x5c74b4, 0x6c86c4, 0x9cacdc], [0.76, 3, 0x5070b4, 0x6080bc, 0x6c84c0, 0x7c98d0, 0xa4b4e0], [0.9, 4, 0xecb4bc, 0xe4b4c4, 0xd8a8bc, 0xf4c8c8, 0xffdccc], [1.01, 4, 0xffd8c8, 0xffdcd0, 0xf8d0c8, 0xffe4d8, 0xfff0e0]];
const blend = (a, b, t) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s; return o; };
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const express = {
  id: 'express', solo: true, name: 'Siberian Express', line: 'Pick the track whose gate fits the name at the top',
  how: [['Up, down', 'Change track. Right: faster, left: slower'], ['SPACE', 'Whistle, to chase animals off the track']],
  goal: { text: `${NEED} names right with no glowing gate to help` },
  endWord: 'The Pacific!',
  // the land is painted piece by piece behind the first page, so the start does not stutter
  sky: S => { BITES.forEach((f, i) => S.time.delayedCall(90 + i * 40, () => f(S))); return titleTex(S); },
  picture: pageTex,

  build(P) {
    const S = P.S; paintAll(S); P.sky.setTexture('ex_sky0');
    const put = (key, sy, ox = 0.5, oy = 1) => { const i = S.add.image(0, 0, key).setOrigin(ox, oy); i.sy = sy; P.actors.add(i); return i; };
    const back = (key, x, y, ox = 0, oy = 0) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); P.floor.add(i); return i; };
    // the plan of the line: where each gate stands
    P.gates = []; let at = 0; for (let k = 0; k < STOPS; k++) { const free = k === 0 ? 40 : k === DRIFT ? 780 : BEASTS[k] ? 620 : 200; P.gates.push({ from: at, ask: at + free, wx: at += free + READ, beast: BEASTS[k], drift: k === DRIFT }); }
    P.END = at + 1050;
    P.skies = [1, 2, 3, 4].map(i => back('ex_sky' + i, 0, 0).setAlpha(0)); P.aur = [0, 1].map(i => back('ex_aur' + i, -40, 38).setBlendMode('ADD').setAlpha(0));
    P.tint = { far: [], mid: [], near: [], snow: [], act: [] }; P.rows = []; P.lit = [];
    const slide = (kind, D, names) => names.forEach((n, i) => { const key = `ex_${kind}_${n}`, im = back(key, 0, D.y, 0, 1); P.tint[kind].push(im); const r = { im, x: i * CW, f: D.f }; if (S.textures.exists(key + '_l')) { r.lit = back(key + '_l', 0, D.y, 0, 1).setBlendMode('ADD'); P.lit.push(r.lit); } P.rows.push(r); });
    slide(...ROWS[0]); slide(...ROWS[1]);
    P.glass = back('ex_glass', 0, 116).setBlendMode('ADD');
    P.wolves = [[196, 0], [262, 1], [318, 2]].map(([u, k]) => { const im = back('ex_wolf0', 0, 0, 0.5, 1); P.tint.near.push(im); return { im, x: 4 * CW + u, k }; });
    P.tiles = [0, 1].map(() => { const im = back('ex_ground', 0, TOP); P.tint.snow.push(im); return im; });
    slide(...ROWS[2]);
    P.hearths = [[2, 79, 112], [2, 215, 110], [2, 319, 112]].map(q => [...q, MID, 0.6]).concat([3, 5].flatMap(k => [[k, 91, 108], [k, 287, 113], [k, 434, 106]].map(q => [...q, NEAR, 1]))).map(([k, u, y, D, s]) => ({ x: k * CW + u, y, f: D.f, s, list: [0, 1, 2].map(() => back('pt_puff', 0, 0, 0.5, 0.5)) }));
    P.troika = back('ex_troika0', 0, 0, 0.5, 1); P.tint.act.push(P.troika);
    P.wires = [0, 1, 2, 3].map(() => { const im = back('ex_wire', 0, 105); return im; }); P.poles = [0, 1, 2, 3].map(() => { const im = back('ex_pole', 0, 164, 0.5, 1); P.tint.near.push(im); return im; });
    P.switches = [0, 1, 2, 3, 4, 5].map(() => { const im = back('ex_switch', 0, 0).setVisible(false); P.tint.snow.push(im); return im; });
    P.bits = [0, 1, 2, 3].map(() => { const im = put('ex_by0', 0); P.tint.act.push(im); return im; });
    // the station and its crowd
    P.house = put('ex_st0', 168); P.houseL = put('ex_st0_l', 168.1).setBlendMode('ADD'); P.tint.near.push(P.house);
    P.folk = [-74, -52, 40, 58, 76, 22].map((u, i) => { const im = put('ex_f' + i, 169 + (i % 2)).setScale(0.82); P.tint.act.push(im); return { im, u, i, y: 169 + (i % 2) * 2 }; });
    P.st = { wx: -900, k: -1 };
    // the gate: a striped frame that stands on the line, and three boards that wait at the right until it comes
    P.portal = put('ex_gate', 171).setVisible(false); P.tint.act.push(P.portal);
    P.halo = put('ex_halo', 940, 0.5, 0.5).setBlendMode('ADD').setVisible(false); P.arrow = put('pt_arrow', 946).setAngle(-90).setScale(1.3).setVisible(false);
    P.boards = LANE.map((y, i) => { const b = put('ex_board0', 941, 0.5, 0.5), ic = put('ex_i_Witte', 942, 0.5, 0.5), t = P.text(0, 0, '', 14, INK); t.sy = 942; P.actors.add(t); return { b, ic, t, y: y - 12, i, all: [b, ic, t] }; });
    P.pick = put('ex_pick', 943, 0.5, 0.5).setVisible(false); P.boards.forEach(b => b.all.forEach(o => o.setVisible(false)));
    // the train
    const key = heroKey(S, P.me.cls, P.me.tone), sheet = sheetFor(S, key), img = (k, x, y) => S.add.image(x - 41, y - 52, k).setOrigin(0);
    P.run = img('ex_run0', 0, 0); const cab = img('ex_cab', 5, 13), body = img('ex_loco', 0, 0);
    P.driver = S.add.image(SEAT[0] - 41, SEAT[1] - 52 + 10, sheet || key).setOrigin(0.5, 1); if (sheet) P.driver.setFrame(heroFrame(0, 0)); P.driver.setCrop(0, 0, P.driver.frame.width, P.driver.frame.height - 12);
    P.loco = S.add.container(0, 0, [P.run, cab, P.driver, body]); P.actors.add(P.loco); P.tint.act.push(P.run, cab, P.driver, body);
    P.tender = put('ex_tender', 0); P.tint.act.push(P.tender); P.shades = Array.from({ length: 14 }, () => put('pt_shadow', 160, 0.5, 0.5).setVisible(false).setScale(1.7, 1.2));
    P.beam = put('ex_beam', 900, 0, 0.5).setBlendMode('ADD').setAlpha(0); P.fire = put('ex_glow', 901, 0.5, 0.5).setBlendMode('ADD').setAlpha(0);
    P.cars = []; P.steam = Array.from({ length: 22 }, () => { const im = put('ex_steam', 880, 0.5, 0.5).setVisible(false); return { im, t: 9 }; });
    P.beastIm = put('ex_deer0', 0).setVisible(false); P.tint.act.push(P.beastIm); P.mark = P.text(0, 0, '!', 22, GOLD).setStroke('#120a18', 5).setVisible(false); P.mark.sy = 945; P.actors.add(P.mark); P.zzz = P.text(0, 0, 'z z', 13, CREAM).setStroke('#120a18', 3).setVisible(false); P.zzz.sy = 944; P.actors.add(P.zzz);
    P.pile = put('ex_drift', 600, 0.5, 0.5).setVisible(false); P.tint.act.push(P.pile);
    P.gulls = [0, 1, 2, 3, 4].map(k => { const im = back('ex_gull0', 0, 0, 0.5, 0.5); return { im, k }; });
    P.flakes = Array.from({ length: 46 }, (_, k) => { const im = put('pt_px', 890, 0.5, 0.5).setScale(k % 5 ? 0.5 : 1); return { im, x: P.rnd() * 500, y: 44 + P.rnd() * 226, f: 0.35 + (k % 5) * 0.2, s: 14 + P.rnd() * 22 }; });
    P.front = [0, 1].map(() => { const im = put('ex_front', 905, 0, 1); P.tint.snow.push(im); return im; });
    this.desk(P);
    // attacks on Jews are dark but important: always one of the names, never the first or the last
    const all = mix(P.facts.pairs, P.rnd), sad = all.filter(q => q.solemn), rest = all.filter(q => !q.solemn);
    P.deck = new Deck([...sad, ...rest].slice(0, NAMES), P.rnd, NAMES); P.deck.cards = P.deck.cards.filter(c => !c.item.solemn); sad.forEach((q, i) => P.deck.cards.splice(2 + i + Math.floor(P.rnd() * 2), 0, { item: q, hint: true, met: 0, due: 0 }));
    Object.assign(P, { d: 0, v: 0, nx: 240, lane: 1, base: 1, turns: [], k: 0, mode: 'free', right: 0, wrong: 0, run3: 0, brake: 0, beast: null, whistle: 0, smoke: 0, puffN: 0, step1: -1, extra: 0, met: {}, place: -1, met1: false, halts: 0, shooed: 0 });
    P.me.hidden = true; P.passText.setText(`0/${NEED}`); this.view(P, 0);
  },

  // the strip with the reason lies in the snow at the bottom; the score sits under Quit
  desk(P) {
    const S = P.S; P.noteB = S.add.rectangle(-222, 0, 4, 27, 0x1f6b3a); P.noteA = P.text(0, -8, '', 15, INK); P.noteT = P.text(0, 7, '', 13, '#4a3448'); P.note = S.add.container(240, 254, [S.add.image(0, 0, 'ex_note'), P.noteB, P.noteA, P.noteT]).setVisible(false); P.hud.add(P.note);
    P.points = P.text(474, 27, '0', 15, GOLD, { ox: 1, align: 'right' }).setStroke('#120a18', 3); P.hud.add(P.points);
    P.sign = P.text(240, 55, '', 14, CREAM).setStroke('#120a18', 4).setAlpha(0); P.hud.add(P.sign);
    P.spot = S.add.rectangle(89, 43, 5, 6, 0xffffff).setStrokeStyle(1, 0x120a18); P.hud.add(P.spot);
  },
  tell(P, a, b, col, secs) { P.noteA.setText(a); P.fit(P.noteA, 430, 18, 15); P.noteT.setText(b); P.fit(P.noteT, 430, 16, 13); P.noteB.setFillStyle(col); P.note.setVisible(true).setY(268); P.tween({ targets: P.note, y: 254, duration: 160, ease: 'Quad.easeOut' }); P.noteTill = P.t + secs; },

  // ---------- driving ----------
  X: (P, wx) => P.nx + wx - P.d,
  yAt(P, wx) { let y = LANE[P.base]; for (const q of P.turns) { if (wx <= q.at) break; const t = Math.min(1, (wx - q.at) / TURN); y = LANE[q.from] + (LANE[q.to] - LANE[q.from]) * t * t * (3 - 2 * t); } return y; },
  key(P, c) {
    const up = c === 'ArrowUp' || c === 'KeyW', down = c === 'ArrowDown' || c === 'KeyS'; if (!up && !down) return false;
    const to = clamp(P.lane + (up ? -1 : 1), 0, 2), last = P.turns[P.turns.length - 1]; if (to === P.lane || P.mode === 'end' || (last && last.at > P.d + 30)) return true;
    P.turns.push({ at: Math.max(P.d + 4, last ? last.at + TURN : 0), from: P.lane, to }); P.lane = to; sfx.play('drum'); return true;
  },
  act(P) {
    if (P.whistle > 0) return; P.whistle = 0.7; sfx.play('alert'); P.blow = 0.5; const b = P.beast, x = b && this.X(P, b.wx);
    if (b && b.st === 'on' && x < 500) { this.shoo(P, b); P.shooed++; P.me.score += 5; P.float(clamp(x, 60, 430), LANE[b.lane] - 40, '+5', GOLD, 14); }
  },
  shoo(P, b) { b.st = 'run'; b.t = 0; b.dy = b.lane === 2 ? 1 : -1; if (b.kind === 'nap') b.kind = 'bear'; },
  mine() {}, bot() {},
  move(P, p, dt) {
    if (P.t < 0) return; let want = p.ix > 0 ? FAST : p.ix < 0 ? SLOW : CRUISE, k = 2.6; const b = P.beast;
    if (P.brake > 0) { P.brake -= dt; want = 40; k = 5; }
    if (P.mode === 'end') { want = Math.min(want, Math.max(9, (P.END - P.d) * 0.62)); k = 6; if (P.d >= P.END - 1) { P.v = 0; return; } }
    if (P.pileOn) { const gap = P.pileOn.wx - 44 - P.d; if (gap < 0 && !P.pileOn.hit) this.plow(P); if (P.pileOn.slow > 0) { P.pileOn.slow -= dt; want = 45; k = 7; } }
    P.v += (want - P.v) * (1 - Math.exp(-k * dt));
    // nobody gets hurt: the train stops in front of an animal on its track until it has gone
    if (b && b.st === 'on') { const gap = b.wx - 24 - P.d; if (gap < 110 && gap > -40 && Math.abs(this.yAt(P, P.d) - LANE[b.lane]) < 16) { P.v = Math.min(P.v, Math.max(0, gap) * 2.4); if (P.v < 9) { P.v = 0; b.wait += dt; if (!b.halt) { b.halt = true; P.halts++; sfx.play('whoosh'); this.burst(P, 5); } if (b.wait > 2.2) this.shoo(P, b); } } }
    P.d = Math.min(P.END, P.d + P.v * dt);
  },
  // the one surprise: a snowdrift. At full steam it bursts; slower, the plow pushes through.
  plow(P) {
    const q = P.pileOn, y = LANE[P.lane], fast = P.v > STEAM - 25; q.hit = P.t; q.slow = fast ? 0 : 1.5; sfx.play(fast ? 'boom' : 'rumble'); P.shake(fast ? 0.3 : 0.12);
    for (let i = 0; i < 3; i++) P.puff(this.X(P, q.wx) - 20, y - 22 + i * 10, i ? 0xffffff : 0xc8d8f4, fast ? 13 : 7, fast ? 150 : 70, i % 2 ? 'pt_puff' : 'pt_px', 1.1, 160);
    if (fast) { P.me.score += 10; P.float(240, 118, 'Right through! +10', GOLD, 16); }
  },
  burst(P, n) { for (let i = 0; i < n; i++) this.steam(P, P.d - 14 - Math.random() * 40, this.yAt(P, P.d - 20) - 4, (Math.random() - 0.5) * 50, -10, 0.7); },
  steam(P, wx, y, vx, vy, s) { const q = P.steam[P.puffN++ % P.steam.length]; Object.assign(q, { wx, y, vx, vy, s, t: 0 }); },

  // ---------- the rules ----------
  step(P, dt) {
    const g = P.gates[P.k], me = P.me; P.bar.scaleX = clamp(P.d / P.END, 0, 1); P.spot.x = 89 + 300 * P.bar.scaleX;
    if (P.whistle > 0) P.whistle -= dt; if (P.note.visible && P.t > P.noteTill) P.note.setVisible(false);
    const pl = PLACES.findLastIndex(q => P.d / P.END >= q[0]); if (pl !== P.place) { P.place = pl; P.sign.setText(PLACES[pl][1]).setAlpha(1); P.tween({ targets: P.sign, alpha: 0, delay: 3200, duration: 700 }); }
    P.me.chip.setVisible(false); P.points.setText(String(Math.round(me.shown)));
    if (P.mode === 'free' && g) {
      if (g.beast && !g.out && P.d > g.from + 230) { g.out = true; if (!(P.deck.now && P.deck.now.item.solemn)) { P.beast = { kind: g.beast, lane: P.lane, wx: P.d + 340, st: 'on', t: 0, wait: 0, y: LANE[P.lane] }; P.ask('', CALL[g.beast], GOLD); sfx.play('tick'); } }
      if (g.drift && !g.out && P.d > g.from + 230) { g.out = true; P.pileOn = { wx: P.d + 470, slow: 0 }; P.ask('', 'Snowdrift! Hold RIGHT to burst through', GOLD); sfx.play('alarm'); }
      if (P.d >= g.ask && !(P.beast && P.beast.st === 'on')) this.next(P, g);
    }
    if (P.mode === 'ask' && P.d >= g.wx - 44) this.gate(P, g);
    if (P.mode === 'end' && !P.home && P.END - P.d < 3) { P.home = P.t; P.ask('', 'All the way to the Pacific Ocean!', GOLD); sfx.play('win'); P.happy = P.t + 9; for (let i = 0; i < 5; i++) P.puff(90 + i * 80, 120, [0xffd75e, 0xff8a70, 0x8affd8][i % 3], 9, 110, 'pt_star', 1.4, 70); }
    const b = P.beast; if (b) { b.t += dt; if (b.st === 'run') { b.wx += (P.v + 60) * dt; b.y += b.dy * 62 * dt; if (b.t > 1.3) P.beast = null; } else if (b.wx < P.d - 300) P.beast = null; }
    if (P.pileOn && P.pileOn.wx < P.d - 400) P.pileOn = null;
  },
  next(P, g) {
    const c = P.now = P.deck.next(), others = mix(P.deck.cards.filter(q => q !== c).map(q => q.item), Math.random).slice(0, 2); P.mode = 'ask'; P.hint = c.hint; P.opts = mix([c.item, ...others], Math.random); P.good = P.opts.indexOf(c.item); P.askD = P.d; P.askT = P.t; g.wx = P.d + READ;
    P.ask(P.hint ? 'New name! Take the glowing track' : 'Which gate fits this name?', c.item.a, P.hint ? GOLD : CREAM, true); P.fit(P.plankB, 292, 25, 20); sfx.play('talk');
    P.boards.forEach((b, i) => { const o = P.opts[i]; b.b.setTexture('ex_board' + (P.hint && i === P.good ? 1 : 0)); b.ic.setTexture('ex_i_' + o.a); b.t.setText(o.b); b.t.setLineSpacing(-5); P.fit(b.t, 88, 27, 14); b.t.setLineSpacing(-4); b.all.forEach((q, j) => { q.setVisible(true).setAlpha(1); q.sy = 941 + (j ? 1 : 0); }); });
  },
  gate(P, g) {
    const me = P.me, it = P.now.item, ok = P.lane === P.good, sad = it.solemn, S = P.S; P.deck.answer(ok); g.done = true; P.k++; P.gateAt = g.wx; P.mode = P.k < STOPS ? 'free' : 'end';
    if (P.k < STOPS) { const n = P.gates[P.k], push = g.wx - n.from; n.from += push; n.ask += push; if (sad && n.drift && P.gates[P.k + 1]) { const m = P.gates[P.k + 1]; n.drift = false; n.ask -= 580; m.drift = true; m.ask += 580; } }      // no snowball fun while the sad fact is read
    P.boards.forEach((b, i) => { b.all.forEach((q, j) => { q.sy = 171.5 + (j ? 0.1 : 0); }); b.b.setTexture('ex_board' + (i === P.good ? (sad ? 1 : 2) : i === P.lane ? 3 : 0)); if (i !== P.good && i !== P.lane) b.all.forEach(q => q.setAlpha(0.7)); });
    this.tell(P, `${it.a} = ${it.b}: ${it.plain}`, it.why, sad ? 0x5a5488 : ok ? 0x1f8f42 : 0xc02a2a, sad ? 7 : ok ? 5 : 6);
    P.ask(it.a, (ok ? (sad ? 'Right. ' : 'Yes! ') : 'No. It was: ') + it.b, ok ? (sad ? CREAM : GOOD) : '#ff9a90', true);
    if (ok) {
      P.right++; const quick = P.v > STEAM, got = (P.hint ? 10 : 20) + (quick ? 5 : 0); me.score += got; if (!P.hint) me.pts++; P.passText.setText(`${me.pts}/${NEED}`);
      P.float(240, 122, quick && !sad ? `Full steam! +${got}` : `+${got}`, GOLD, 16);
      if (sad) { sfx.play('select'); return; }
      sfx.play('ok'); S.time.delayedCall(170, () => { if (!P.dead) sfx.play('treasure'); }); P.happy = P.t + 3.4; P.puff(P.nx + 30, LANE[P.lane] - 30, 0xffd75e, 9, 80, 'pt_star', 0.8, 60);
      this.join(P, P.met[it.a] ? EXTRA[P.extra++ % 4] : it.a); P.met[it.a] = 1; if (!P.hint && me.pts === NEED) P.shout('Round passed!', GOLD, 100, 14);
    } else { P.wrong++; P.remember(it.why); P.brake = 1.3; if (sad) sfx.play('select'); else { sfx.play('bad'); this.burst(P, 7); } }
  },
  // a new wagon drops in behind the coal
  join(P, key) { const im = P.S.add.image(0, 0, 'ex_w_' + key).setOrigin(0.5, 1); im.sy = 0; P.actors.add(im); P.tint.act.push(im); P.step1 = -1; P.cars.unshift({ im, o: 0, lift: 54, vy: 0 }); },

  // ---------- everything moves by its depth ----------
  draw(P, dt) {
    this.view(P, dt);
  },
  light(P, p) {
    const n = Math.round(p * 300); if (n === P.step1) return; P.step1 = n; let i = 0; while (i < LIGHT.length - 2 && p > LIGHT[i + 1][0]) i++;
    const a = LIGHT[i], b = LIGHT[i + 1], t = clamp((p - a[0]) / (b[0] - a[0]), 0, 1), T = P.tint; ['far', 'mid', 'near', 'snow', 'act'].forEach((k, j) => { const c = blend(a[j + 2], b[j + 2], t); for (const im of T[k]) if (im.active) im.setTint(c); if (k === 'act') P.air = c; });
    P.skies.forEach((s, j) => { const w = a[1] === j + 1 ? 1 : b[1] === j + 1 ? t : 0; s.setAlpha(w).setVisible(w > 0); }); P.sky.setVisible(p < 0.21);
    P.night = clamp((p - 0.32) / 0.14, 0, 1) * (1 - clamp((p - 0.8) / 0.14, 0, 0.75)); P.lit.forEach(l => l.setAlpha(P.night)); P.houseL.setAlpha(P.night); P.north = clamp((p - 0.54) / 0.07, 0, 1) * clamp((0.82 - p) / 0.08, 0, 1);
  },
  view(P, dt) {
    const t = P.t + 10, d = P.d, p = d / P.END, e = P.mode === 'end' ? clamp(1 - (P.END - d) / 620, 0, 1) : 0; P.nx = 240 + 214 * e * e * (3 - 2 * e); this.light(P, p);
    // the camera: scenery moves with d, and slides along when the engine rolls to the right at the end
    const cam = d - (P.nx - 240);
    for (const r of P.rows) { const x = Math.round(r.x - cam * r.f), on = x > -CW && x < 480; r.im.visible = on; r.im.x = x; if (r.lit) { r.lit.visible = on && P.night > 0; r.lit.x = x; } }
    const m = ((Math.round(cam) % CW) + CW) % CW; P.tiles.forEach((q, i) => { q.x = i * CW - m; }); const f = ((Math.round(cam * 1.5) % CW) + CW) % CW; P.front.forEach((q, i) => { q.x = i * CW - f; q.y = 277; });
    P.aur.forEach((a, i) => a.setVisible(P.north > 0).setAlpha(P.north * (0.6 + 0.3 * Math.sin(t * 0.7 + i * 2))).setX(-40 + Math.sin(t * 0.21 + i * 3) * 34));
    { const l = LAKE * CW + 60 - cam * MID.f, on = P.north > 0 && l < 480 && l > -390; P.glass.setVisible(on); if (on) P.glass.setX(l).setAlpha(P.north * (0.8 + 0.2 * Math.sin(t))); }
    for (const h of P.hearths) { const x = h.x - cam * h.f, on = x > -20 && x < 500; h.list.forEach((im, i) => { im.visible = on; if (!on) return; const z = (t * 0.3 + i / 3) % 1; im.setPosition(x + z * 12, h.y - z * 22).setScale(h.s * (0.5 + z * 1.1)).setAlpha((1 - z) * 0.85); }); }
    { const n0 = Math.floor((cam - 40) / 172); P.bits.forEach((im, i) => { const n = n0 + i, h = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1, x = Math.round(n * 172 + h * 90 - cam), y = n % 2 ? 196 : 226; im.setTexture('ex_by' + Math.floor(h * 6)).setPosition(x, y); im.sy = 171; }); }
    P.wolves.forEach(w => { const x = w.x - cam * MID.f; w.im.setVisible(x > -20 && x < 500).setPosition(x, 108 + [2, 0, 3][w.k]).setTexture('ex_wolf' + (Math.sin(t * 0.9 + w.k * 1.4) > 0.1 ? 1 : 0)); });
    { const u = 3 * CW + 330 - cam * NEAR.f + (p - 0.24) * 900; P.troika.setVisible(u > -40 && u < 520 && p < 0.4).setPosition(u, 170 - Math.abs(Math.sin(t * 9)) * 2).setTexture('ex_troika' + (Math.floor(t * 8) % 2)); }
    { const s = 160, o = ((cam * 0.88) % s + s) % s; P.poles.forEach((q, i) => { q.x = Math.round(i * s - o); }); P.wires.forEach((q, i) => { q.x = Math.round(i * s - o); q.y = 107; }); }
    P.gulls.forEach(g => { g.im.setVisible(p > 0.88).setPosition(((g.k * 113 - cam * 0.1 + t * 14) % 520 + 520) % 520 - 20, 70 + g.k * 9 + Math.sin(t + g.k) * 6).setTexture('ex_gull' + Math.floor(t * 4 + g.k) % 2); });
    this.halt(P, t); this.wagons(P, dt, t); this.signs(P, t);
    // an animal, asleep or looking up, and running off
    const b = P.beast; P.beastIm.setVisible(!!b); P.zzz.setVisible(!!b && b.kind === 'nap'); P.mark.setVisible(!!b && b.st === 'on' && Math.floor(t * 5) % 4 > 0);
    if (b) { const x = this.X(P, b.wx), go = b.st === 'run', hop = go ? Math.abs(Math.sin(b.t * 12)) * 7 : 0; P.beastIm.setTexture(b.kind === 'nap' ? 'ex_nap' : `ex_${b.kind}${go ? Math.floor(b.t * 9) % 2 : 0}`).setPosition(x, b.y + 2 - hop).setAlpha(go ? clamp((1.3 - b.t) * 3, 0, 1) : 1).setFlipX(!go); P.beastIm.sy = b.y + 0.5; P.zzz.setPosition(x - 6 + Math.sin(t * 2) * 2, b.y - 32 - (t * 6) % 6); P.mark.setPosition(Math.min(x, 462), b.y - (b.kind === 'nap' ? 48 : 46)); }
    const q = P.pileOn; P.pile.setVisible(!!q); if (q) { const x = this.X(P, q.wx), a = q.hit ? (P.t - q.hit) / (q.slow > 0 ? 1.9 : 0.5) : 0; P.pile.setPosition(x, 197 + a * 12).setScale(1 + a * 0.25, 1 - Math.min(0.8, a * 0.8)).setAlpha(1 - clamp(a, 0, 1)); }
    const wild = 0.35 + 0.65 * clamp((p - 0.3) / 0.25, 0, 1) - clamp((p - 0.7) / 0.1, 0, 0.5); P.flakes.forEach((s, i) => { s.x -= (P.v * s.f + 12) * dt; s.y += s.s * dt; if (s.x < -4) s.x += 488; if (s.y > 268) s.y -= 224; s.im.setPosition(s.x, s.y).setVisible(i / 46 < wild); });
  },
  halt(P, t) {
    const s = P.st, last = P.k >= STOPS, g = P.gates[P.k], k = last ? STOPS : P.k; if (s.k !== k && this.X(P, s.wx) < -100 && (last || P.mode === 'ask')) { s.k = k; s.wx = last ? P.END - 200 : g.wx + 170; P.house.setTexture('ex_st' + (last ? 1 : k % 3)); P.houseL.setTexture('ex_st' + (last ? 1 : k % 3) + '_l'); s.quiet = !last && P.now.item.solemn; }
    if (!last && s.k === P.k && g) s.wx = g.wx + 170; const x = Math.round(this.X(P, s.wx)), on = x > -100 && x < 600; P.house.setVisible(on).setPosition(x, 168); P.houseL.setVisible(on && P.night > 0).setPosition(x, 168);
    // for a dark subject the platform is empty and still
    for (const q of P.folk) { const glad = P.t < (P.happy || 0); q.im.setVisible(on && !s.quiet).setPosition(x + q.u, q.y - (glad ? Math.abs(Math.sin(t * 8 + q.i)) * 8 : 0)).setTexture('ex_f' + q.i + (glad && Math.floor(t * 6 + q.i) % 2 ? '_w' : '')); }
  },
  wagons(P, dt, t) {
    const y0 = wx => this.yAt(P, wx), set = (im, wx, half, i) => { const a = y0(wx - half), b = y0(wx + half), y = (a + b) / 2, j = P.v > 20 ? Math.sin(wx * 0.11 + i * 1.7) * 0.6 : 0; im.setPosition(this.X(P, wx), y + 3 + j).setRotation(Math.atan((b - a) / half / 2) * 0.8 + (P.v > 20 ? Math.sin(wx * 0.047 + i) * 0.012 : 0)); im.sy = y + 1; return y; };
    // forget switches the whole train has passed
    const tail = P.d - LOCO - TEND - CAR * (P.cars.length + 1); if (P.turns[0] && P.turns[0].at + TURN < tail) P.base = P.turns.shift().to;
    P.switches.forEach((im, i) => { const q = P.turns[i]; im.setVisible(!!q); if (!q) return; const up = q.to < q.from; im.setFlipX(!up).setPosition(Math.round(this.X(P, q.at)) - (up ? 0 : 8), LANE[up ? q.from : q.to] - 38); });
    set(P.loco, P.d - LOCO / 2 - 2, LOCO / 2 - 10, 0); P.run.setTexture('ex_run' + (Math.floor(P.d / 4.2) % 6)); set(P.tender, P.d - LOCO - TEND / 2 - 1, 12, 1); P.shades.forEach(s => s.setVisible(false));
    P.cars.forEach((c, i) => {
      c.o += (i - c.o) * (1 - Math.exp(-9 * dt)); if (c.lift > 0) { c.vy += 420 * dt; c.lift -= c.vy * dt; if (c.lift <= 0) { if (c.vy > 60) { c.lift = 0.1; c.vy *= -0.35; if (!c.down) { c.down = 1; sfx.play('drum'); P.puff(this.X(P, P.d - LOCO - TEND - 18), LANE[P.lane], 0xffffff, 6, 40, 'pt_puff', 0.5, 0); } } else c.lift = 0; } }
      const wx = P.d - LOCO - TEND - CAR * (c.o + 0.5) - 1, x = this.X(P, wx), on = x > -30; c.im.setVisible(on); if (!on) return; set(c.im, wx, 13, i + 2); c.im.y -= Math.max(0, c.lift); const s = P.shades[i]; if (s) s.setVisible(true).setPosition(x, y0(wx) + 2);
    });
    // smoke stays where it left the chimney, and the train runs away from it
    P.smoke -= dt * (0.5 + P.v / 90) * (P.v > STEAM ? 1.5 : 1); if (P.smoke <= 0 && !P.home) { P.smoke = 0.12 + Math.random() * 0.09; this.steam(P, P.d - 14, y0(P.d - 14) - 50, 6, -20 - Math.random() * 14, (P.v > STEAM ? 1.15 : 0.9) * (0.7 + Math.random() * 0.6)); if ((P.night > 0.5 || P.v > STEAM) && dt) P.puff(this.X(P, P.d - 14), y0(P.d - 14) - 50, 0xffa040, 2, 46, 'pt_px', 0.7, 30); }
    if (P.blow > 0) { P.blow -= dt; this.steam(P, P.d - 32, y0(P.d - 32) - 42, 14, -70, 0.55); }
    for (const q of P.steam) { q.t += dt; const L = 1.7, z = q.t / L; q.im.setVisible(z < 1); if (z >= 1) continue; q.vx *= 1 - dt; q.vy *= 1 - dt * 0.9; q.wx += q.vx * dt; q.y += q.vy * dt; q.im.setPosition(this.X(P, q.wx), q.y).setScale(q.s * (0.35 + Math.sqrt(z) * 1.05)).setAlpha(0.95 * (1 - z * z)).setTint(P.air); }
    const y = y0(P.d); P.beam.setVisible(P.night > 0.1).setPosition(P.nx - 2, y - 38).setAlpha(P.night * 0.9); P.fire.setVisible(P.night > 0.1 || P.v > STEAM).setPosition(P.nx - 66, y - 28).setAlpha(Math.max(P.night * 0.7, P.v > STEAM ? 0.8 : 0) * (0.85 + 0.15 * Math.sin(t * 13))).setScale(P.v > STEAM ? 1.3 : 0.95);
  },
  signs(P, t) {
    const live = P.mode === 'ask', gx = live ? P.gates[P.k].wx : P.gateAt, x0 = gx == null ? -999 : this.X(P, gx), on = x0 > -80 && (live || P.gateAt != null), slide = live ? Math.max(0, 1 - (P.t - P.askT) / 0.28) : 0, x = Math.round(live ? Math.min(x0, PIN) + slide * slide * 150 : x0);
    P.portal.setVisible(on && x0 < 560).setPosition(Math.round(x0), 244); P.boards.forEach((b, i) => { const v = on && gx != null; for (const o of b.all) o.visible = v; if (!v) return; const up = !live && i === P.lane ? 1 : 0; b.lift = up ? Math.min(1, (b.lift || 0) + 0.12) : 0; const y = b.y - b.lift * 0; b.b.setPosition(x, y); b.ic.setPosition(x - 46, y); b.t.setPosition(x + 11, y - 1); });
    const hot = live && P.hint, z = 0.5 + 0.5 * Math.sin(t * 5); P.halo.setVisible(hot); P.arrow.setVisible(hot); if (hot) { const y = LANE[P.good] - 12; P.halo.setPosition(x, y).setAlpha(0.6 + z * 0.4).setScale(1 + z * 0.05, 1.1 + z * 0.12); P.arrow.setPosition(x - 74 - z * 5, y + 1).setOrigin(0.5, 0.5); }
    P.pick.setVisible(live).setPosition(x, LANE[P.lane] - 12);
  },

  over: P => (P.home && P.t > P.home + 2.8) || P.t > 260,
  passed: (P, me) => { P.sky.setVisible(true).setTexture('ex_title'); return me.pts >= NEED; },
  stars: (P, me) => (me.pts >= NEED + 1 ? 3 : me.pts >= NEED ? 2 : 1),
};
