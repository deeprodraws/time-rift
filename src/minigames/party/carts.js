// The Great Cart Race (chapter 1). Donkey carts charge through the night streets of Ur.
// Ten times the street runs into a gatehouse with three arches: the top shows an
// invention, and each arch stands for one answer. The right arch sends you off at a
// gallop, a wrong one hides a pottery stall, a mud hole or a hay heap. The answers hang on
// different arches for each driver, so following a rival does not help. Reach the great
// gate before the moon sets. Uses the pairs of a "match" chapter spec.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { faceKey } from '../../core/skin.js';
import { heroFrame } from '../../core/heroanim.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { rng } from '../../fight/paint.js';
import { plate } from './art.js';
import { HOR, F, EDGE, WALLX, LANES, TEAM, HUES, PEOPLE, GATE_W, paintAll, torchAt, Street } from './carts-art.js';

const TIME = 78.5, SPEED = 400, FIRST = 2600, GAP = 3180, GATES = 10, TAIL = 1900;      // units; the cart is about 60 wide
const LOCK = 230, KICK = 1.5, KICK_T = 1.9, WHIP = 1.38, WHIP_T = 0.95, SIDE = 265;
const mix = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const near = x => LANES.reduce((b, l, i) => Math.abs(x - l) < Math.abs(x - LANES[b]) ? i : b, 0);
const nth = ['1st', '2nd', '3rd', '4th'], GAGS = ['pots', 'mud', 'hay'];
// what each part of town looks like, left and right
const TOWN = [['homes', 'homes'], ['market', 'market'], ['homes', 'quay'], ['potters', 'potters'], ['smiths', 'market'], ['quay', 'homes'], ['market', 'smiths'], ['potters', 'homes'], ['quay', 'temple'], ['temple', 'homes'], ['temple', 'temple'], ['temple', 'temple']];

// The whole course: where the street bends, what stands beside it, what lies on it.
function course(rnd, n) {
  const gates = Array.from({ length: n }, (_, i) => FIRST + i * GAP), END = gates[n - 1] + TAIL, part = s => clamp(s < FIRST ? 0 : 1 + Math.floor((s - FIRST) / GAP), 0, 11);
  const zone = (s, side) => TOWN[s > END - 700 ? 11 : part(s) % 12][side < 0 ? 0 : 1];
  // each stretch swings one way and back again, and runs straight up to its gate
  const bend = []; let off = 0, head = 0; const turns = Array.from({ length: n + 2 }, () => (rnd() < 0.5 ? -1 : 1) * (3.4 + rnd() * 2.4) * 1e-4);
  for (let s = 0; s < END + 5200; s += 20) { const i = part(s), a = i ? gates[i - 1] : -400, u = s > END - 500 ? 0 : clamp((s - a - 250) / 1900, 0, 1), k = turns[i] * Math.sin(u * Math.PI * 2) * 1.5; head += k * 20; off += head * 20; bend.push([off, head, k]); }
  const props = [], outer = [], add = (s, x, k, o = {}) => props.push({ s, x, k, ...o }), r = rnd;
  for (let q = 0; torchAt(q, -1) < END + 2400; q++) for (const side of [-1, 1]) { const s = torchAt(q, side) + 60 * 0; if (![...gates, END].some(g => Math.abs(g - s) < 70)) add(s, side * 206, 'carts_post', { fire: true, lit: 0.5 }); }
  const free = s => s > 80 && ![...gates, END].some(g => s > g - 190 && s < g + 60);
  for (let s = 120; s < END + 1500; s += 74 + r() * 46) for (const side of [-1, 1]) {
    if (!free(s) || Math.abs(((s + (side > 0 ? 320 : 0)) % 640)) < 26) continue;
    const z = zone(s, side), c = r(), x = side * (200 + r() * 12), S = s + (side > 0 ? 24 : 0), who = () => add(S, x - side * 4, 'carts_p' + Math.floor(r() * PEOPLE), { fan: r(), flip: side > 0, lit: 0.12, sc: 1.3 });
    if (z === 'quay') { if (c < 0.22) add(S, x, 'carts_palm'); else if (c < 0.4) add(S, x, 'carts_baskets'); else if (c < 0.62) who(); }
    else if (z === 'market') { if (c < 0.3) add(S, side * 214, 'carts_stall_' + Math.floor(r() * 3), { lit: 0.35 }); else if (c < 0.45) add(S, x, 'carts_baskets'); else if (c < 0.8) who(); }
    else if (z === 'potters') { if (c < 0.42) add(S, x, 'carts_pots'); else if (c < 0.62) who(); else if (c < 0.7) add(S, x, 'carts_palm'); }
    else if (z === 'smiths') { if (c < 0.2) add(S, x, 'carts_baskets'); else if (c < 0.6) who(); }
    else if (z === 'temple') { if (c < 0.24) add(S, side * 210, 'carts_bull', { lit: 0.2 }); else if (c < 0.6) who(); else if (c < 0.7) add(S, x, 'carts_palm'); }
    else if (c < 0.17) add(S, x, 'carts_palm'); else if (c < 0.3) add(S, x, 'carts_baskets'); else if (c < 0.4) add(S, x, 'carts_pots'); else if (c < 0.62) who();
  }
  for (let s = 700; s < END - 300; s += 420 + r() * 300) if (free(s) && free(s + 260) && zone(s, -1) !== 'quay' && zone(s, 1) !== 'quay') { const lamp = r() < 0.55; add(s, 0, lamp ? 'carts_lamps' : 'carts_washing', { lift: 118 + r() * 16, wide: true, own: lamp }); }
  // cheering crowds behind each gate and at the end
  for (const g of gates) for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1; add(g + 90 + i * 34, side * (188 + r() * 22), 'carts_p' + (i * 5 + Math.floor(r() * 3)) % PEOPLE, { fan: r(), cheer: true, flip: side > 0, lit: 0.45, sc: 1.3 }); }
  for (let i = 0; i < 54; i++) { const side = i % 2 ? 1 : -1; add(END - 330 + i * 27 + (i > 11 ? 150 : 0), side * (176 + r() * 44), 'carts_p' + Math.floor(r() * PEOPLE), { fan: r(), cheer: true, flip: side > 0, lit: 0.6, sc: 1.3 }); }
  for (let s = 0; s < END; s += 330 + r() * 260) for (const side of [-1, 1]) if (zone(s, side) === 'quay' && zone(s + 200, side) === 'quay') outer.push({ s, x: side * (380 + r() * 260), k: 'carts_boat', flip: r() < 0.5, lit: 0.25, sc: 0.9 + r() * 0.5 });
  // Trouble: always one lane free, always over well before the next gate. Barley stands beside it.
  const traps = [], food = [], trap = (s, lane, k) => traps.push({ s, x: LANES[lane], k, hit: new Set() });
  for (let i = 0; i <= n; i++) {
    const a = i ? gates[i - 1] : 0, L = mix([0, 1, 2], r), M = mix([0, 1, 2], r);
    if (i === n) { food.push({ s: a + 700, x: LANES[L[0]] }); trap(a + 1050, L[1], 'spill'); break; }
    if (!i) { food.push({ s: 850, x: LANES[L[0]] }); trap(1250, L[1], 'puddle'); continue; }
    if (i % 2 === 0) { trap(a + 950, L[0], r() < 0.5 ? 'spill' : 'puddle'); food.push({ s: a + 950, x: LANES[L[1]] }); trap(a + 1560, M[0], 'ox'); }
    else { trap(a + 900, L[0], 'spill'); trap(a + 900, L[1], 'puddle'); food.push({ s: a + 960, x: LANES[L[2]] }); trap(a + 1450, M[0], r() < 0.5 ? 'spill' : 'puddle'); if (i > 3) trap(a + 1450, M[1], 'spill'); }
  }
  food.forEach(f => { f.got = new Set(); });
  return { gates, END, zone, bend, props, outer, traps, food };
}
// The parts of one cart, from far to near. p: a player, or anything with the same few numbers
function drawCart(V, p, x, y, k, c, t) {
  const run = p.go > 30, f = Math.floor(p.roll / 26) % 4, b = p.state === 2 ? 0 : (Math.sin(p.roll / 17) * 1.3 + Math.sin(p.roll / 41) * 1.2) * Math.min(1, p.go / 300), s = p.tilt || 0, h = p.hop || 0, Y = y - (b + h) * k;
  V.put('carts_shadow', x, y + 7 * k, k * (1 - h / 120), 0xffffff, { });
  for (const q of [-1, 1]) V.put('carts_ass_' + (run ? (f + (q > 0 ? 1 : 0)) % 4 : 0), x + (q * 19 + s * 9) * k, y - (30 + h * 0.6 + (run ? Math.abs(Math.sin(p.roll / 33 + q)) * 3 : 0)) * k, k * 0.92, c, { rot: s * 0.06 });
  V.put('carts_front_' + p.i, x + s * 3 * k, Y - 13 * k, k, c, { rot: s * 0.05, sy: 0.72 });
  const spin = p.spin > 0, d = p.state === 2 ? 2 : spin ? Math.floor(t * 14) % 8 : s > 0.45 ? 7 : s < -0.45 ? 5 : 6;
  if (p.sheet) { const im = V.next(V.S.textures.getFrame(p.sheet, heroFrame(d, p.state === 2 || p.yell > t ? t * 1000 : 0)), Math.round(x + s * 2 * k), Math.round(Y - (23 + (p.state === 2 ? Math.abs(Math.sin(t * 6 + p.i)) * 7 : 0)) * k), 0.5, 1, k * 1.12, k * 1.12, p.gag === 1 && p.gagT > t ? 0x8a6048 : c, 1); im.rotation = s * 0.08; }
  if (p.gagT > t && p.gag !== 1) V.put(p.gag ? 'carts_hathay' : 'carts_hatpot', x + s * 3 * k, Y - (p.gag ? 48 : 41) * k, k, c, { rot: Math.sin(t * 9) * 0.12 });
  V.put('carts_rear_' + p.i, x, Y - 6 * k, k, c, { rot: s * 0.03 });
  for (const q of [-1, 1]) V.put('carts_wheel_' + Math.floor(p.roll / 9) % 4, x + q * 29 * k, y + (3 - h - b * 0.4 - Math.max(0, q * s) * 2) * k, k, c, { flip: q > 0 });
  V.put('carts_lamp', x + 21 * k, Y - 9 * k, k); V.put('carts_glow', x + 21 * k, Y - 15 * k, k * 0.7, 0xffffff, { oy: 0.5, add: true, a: 0.7 });
}

export const carts = {
  id: 'carts', endWord: 'Moon is down!', name: 'The Great Cart Race', line: 'Drive through the arch with the right answer',
  how: [['Left Right', 'Steer. Each arch is one of the answers up top'], ['SPACE', 'Whip! Costs 1 barley. Ram your rivals with it'], ['No copying', 'Rivals have the answers on other arches']],
  goal: { text: 'reach the great gate before the moon sets' },
  ownGoal: true, quietNames: true,

  // the title picture is the real street, standing still
  plan: rnd => course(rnd, GATES),
  sky(S) {
    paintAll(S); if (S.textures.exists('carts_title')) return 'carts_title';
    const plan = course(rng(8), GATES), V = new Street(S, plan), T = S.textures.addDynamicTexture('carts_title', 480, 270);
    V.cam = { s: 640, x: 0, y: 0, dx: 0 }; this.scene(V, 0, [], 0.25); V.show(T); return 'carts_title';
  },
  scene(V, t, things, u) { V.paint(t, things, turn => { V.flat('carts_moon', 330 + turn * 0.9, 74 + u * 46, {}); V.flat('carts_zig', 226 + turn * 0.95, HOR + 4, { oy: 1, sx: 0.5 + u * 0.18, sy: 0.5 + u * 0.18 }); }); },

  build(P) {
    const S = P.S, n = Math.min(GATES, P.facts.pairs.length); paintAll(S);
    P.course = course(P.rnd, n); P.V = new Street(S, P.course); P.asks = mix(P.facts.pairs, P.rnd).slice(0, n);
    P.rt = S.add.renderTexture(0, 0, 480, 270).setOrigin(0); P.view.addAt(P.rt, P.view.getIndex(P.world));
    P.actors.setVisible(false); P.shadows.setVisible(false); P.bits = [];
    const grid = mix([-150, -50, 50, 150], P.rnd);
    P.players.forEach((p, i) => Object.assign(p, { hidden: true, s: 0, lx: grid[i], x: grid[i], y: 0, go: 0, vx: 0, roll: i * 13, next: 0, kick: 0, whip: 0, slow: 1, slowT: 0, spin: 0, hop: 0, vh: 0, food: 1, wrong: 0, right: 0, tilt: 0, gagT: 0, bumpT: 0, pace: 0.975 + P.rnd() * 0.035, skill: 0.6 + P.rnd() * 0.22, place: i }));
    P.players.forEach(p => this.deal(P, p));
    // each gate: how far every cloth has flown open
    P.gates = P.course.gates.map(s => ({ s, open: [-9, -9, -9], mine: null }));
    P.moon = S.add.image(390, 43, 'carts_moonpin'); P.hud.add(P.moon); P.bar.setFillStyle(0xfff0cc);
    // the answers: three small signs in a row, in the order of the arches
    P.cells = HUES.map((_, i) => { const c = S.add.container(240 + (i - 1) * 157, 55), bg = S.add.image(0, 0, `carts_cell_${i}_0`), t = P.text(9, -1, '', 14, CREAM); c.add([bg, t]); P.hud.add(c); return { c, bg, t, i }; });
    P.note = S.add.container(240, 80).setVisible(false); P.hud.add(P.note); P.note.add([S.add.image(0, 0, plate(S, 466, 27, 'dark')), P.noteA = P.text(0, -7, '', 14, GOOD), P.noteB = P.text(0, 5, '', 13, CREAM)]);
    // the way to the great gate, at the side
    P.hud.add([S.add.rectangle(471, 104, 5, 128, 0x120a18, 0.8).setOrigin(0.5, 0), S.add.rectangle(471, 105, 13, 3, 0xffd75e)]); for (const s of P.course.gates) P.hud.add(S.add.rectangle(471, 230 - s / P.course.END * 124, 7, 1, 0xf6e8c6));
    P.pins = P.players.map(p => { const c = S.add.container(471, 230, [S.add.rectangle(0, 0, 14, 14, p.me ? 0xffd75e : 0x120a18), S.add.image(0, 0, faceKey(S, p.cls, p.tone)).setDisplaySize(12, 12)]); P.hud.add(c); return c; }); P.hud.bringToTop(P.pins[P.players.indexOf(P.me)]);
    P.rank = P.text(8, 226, '', 24, GOLD, { ox: 0, align: 'left' }).setStroke('#120a18', 5); P.hud.add(P.rank);
    P.sheaves = [0, 1, 2].map(i => { const q = S.add.image(50 + i * 13, 231, 'carts_barley').setScale(0.55); P.hud.add(q); return q; });
    P.passText.setText('0/' + n); P.camx = P.me.lx; this.words(P);
  },

  // Which answer hangs on which arch for this player at their next gate. Only their own computer needs to know.
  deal(P, p) {
    const q = P.asks[p.next]; p.opts = null; p.plan = null; if (!q) return;
    const all = P.facts.pairs.filter(o => o.b !== q.b); p.opts = mix([q, ...mix(all).slice(0, 2)]);
  },
  words(P) {
    const me = P.me, q = P.asks[me.next];
    P.cells.forEach((c, i) => { c.c.setVisible(!!q); if (q) { c.t.setText(me.opts[i].b); P.fit(c.t, 400, 17, 14); while (c.t.width > 130) c.t.setFontSize(parseInt(c.t.style.fontSize) - 1); } c.c.setScale(1, 0.2); P.tween({ targets: c.c, scaleY: 1, duration: 200, delay: i * 50, ease: 'Back.easeOut' }); });
    if (me.state === 2) P.ask('The great gate', 'You made it!', GOLD); else if (q) P.ask('What did it bring?', q.a, GOLD); else P.ask('Last stretch!', 'Race to the great gate!', GOLD);
    P.aimed = -1;
  },

  step(P, dt) {
    const me = P.me, left = TIME - P.t, u = clamp(left / TIME, 0, 1); P.bar.scaleX = u; P.moon.x = 89 + 302 * u;
    if (left < 12 && !P.rush) { P.rush = true; P.shout('The gate is closing!', '#ff9a5a', 103, 12); sfx.play('alarm'); }
    // the sign of the arch you are heading for lights up
    const a = P.asks[me.next] && me.state !== 2 ? near(me.lx) : -1;
    if (a !== P.aimed) { P.aimed = a; P.cells.forEach((c, i) => { c.bg.setTexture(`carts_cell_${i}_${i === a ? 1 : 0}`); c.t.setColor(i === a ? '#ffffff' : '#d8cce8'); }); }
    if (P.note.visible && P.t > P.noteT) P.note.setVisible(false);
    // a runaway ox is heard and shown long before it comes
    for (const h of P.course.traps) if (h.k === 'ox' && !h.told && h.s - me.s < 1250 && h.s > me.s) { h.told = true; sfx.play('rumble'); P.shout('Runaway ox!', '#ff9a5a', P.note.visible ? 103 : 80, 12); }
    const order = P.players.filter(p => !p.gone).sort((p, q) => (q.state === 2) - (p.state === 2) || (p.state === 2 ? p.doneAt - q.doneAt : q.s - p.s)); order.forEach((p, i) => { p.place = i; });
    if (P.rankT !== me.place) { P.rankT = me.place; P.rank.setText(nth[me.place]).setColor(['#ffd75e', '#dfe6f4', '#f0a868', '#c9b8ff'][me.place]); P.rank.setScale(1.35); P.tween({ targets: P.rank, scale: 1, duration: 220 }); }
    if (P.foodT !== me.food) { P.foodT = me.food; P.sheaves.forEach((q, i) => q.setAlpha(i < me.food ? 1 : 0.22)); }
  },

  act(P, p) {
    if (p.state || p.spin > 0 || p.whip > 0) return;
    if (p.food < 1) { if (p.me) { sfx.play('bad'); P.float(240, 160, 'No barley left!', CREAM, 14); } return; }
    p.food--; p.whip = WHIP_T; p.yell = P.t + WHIP_T; if (p.me) { sfx.play('whoosh'); P.shake(0.08); }
  },

  // ---------- driving ----------
  // Steps follow the shared clock, not the frame, so a slow computer drives as fast as a quick one.
  move(P, p) {
    if (P.t < 0 || P.phase !== 'play') { p.movedAt = 0; return; }
    const d = clamp(P.t - (p.movedAt || 0), 0, 0.4), n = Math.ceil(d / 0.034); p.movedAt = P.t;
    for (let i = 0; i < n; i++) this.drive(P, p, d / n);
  },
  drive(P, p, dt) {
    const C = P.course, was = p.s; for (const k of ['kick', 'whip', 'slowT', 'spin', 'bumpT']) if (p[k] > 0) p[k] -= dt;
    if (p.hop > 0 || p.vh > 0) { p.vh -= 420 * dt; p.hop = Math.max(0, p.hop + p.vh * dt); if (!p.hop) { p.vh = 0; this.dust(P, p, 6); } }
    // how fast: the team wants to gallop; trouble holds it back
    let want = SPEED * (p.bot ? p.pace * this.tug(P, p) : 1); if (p.kick > 0) want *= KICK; if (p.whip > 0) want *= WHIP; if (p.slowT > 0) want *= p.slow; if (p.state === 2) want = p.s < C.END + 520 + p.place * 90 ? 300 : 0;
    p.go += (want - p.go) * (1 - Math.exp(-(want < p.go ? 5.5 : 3.1) * dt)); p.s += p.go * dt; p.roll += p.go * dt; p.mv = p.go > 20;
    // steering, with a little slide; a bend pushes you outward
    const q = clamp(p.s / 20, 0, C.bend.length - 1) | 0, gate = P.gates[p.next], d = gate ? gate.s - p.s : 9999, grip = p.spin > 0 ? 0.15 : 1;
    let ix = p.state === 2 ? clamp(([-120, 120, -50, 50][p.i] - p.lx) / 60, -1, 1) : p.ix; if (d < LOCK) ix = clamp((LANES[near(p.lx)] - p.lx) / 14, -1.25, 1.25);
    else if (!gate && C.END - p.s < 320 && p.state !== 2) ix = clamp(ix * 0.6 - p.lx / 90, -1, 1);
    p.vx += (ix * SIDE * grip - p.vx) * (1 - Math.exp(-(Math.abs(ix) > 0.05 ? 7.5 : 5.5) * dt)); p.lx += (p.vx - (d < LOCK ? 0 : C.bend[q][2] * p.go * 230)) * dt;
    p.tilt += (clamp(p.vx / SIDE, -1.2, 1.2) + (p.spin > 0 ? Math.sin(P.t * 24) * 0.8 : 0) - p.tilt) * Math.min(1, dt * 11);
    if (Math.abs(p.lx) > EDGE) { p.lx = Math.sign(p.lx) * EDGE; if (Math.abs(p.vx) > 90) { p.vx *= -0.5; if (p.me) { P.shake(0.12); sfx.play('hit'); } for (let i = 0; i < 5; i++) this.bit(P, p.s, p.lx + Math.sign(p.lx) * 32, 14, 'carts_shard', 0xffd080, { v: 70 }); } }
    if (P.t > 0.1 && Math.random() < dt * (Math.abs(p.vx) > 150 ? 34 : 15) * p.go / SPEED) this.bit(P, p.s - 8, p.lx + (Math.random() < 0.5 ? -29 : 29), 3, 'carts_dust', 0xd8b8a0, { v: 22, up: 26, life: 0.55, g: -10, vs: p.go * 0.35 });
    p.x = p.lx; p.y = p.s; if (p.state === 2) return;
    for (const h of C.traps) if (h.s > was && h.s <= p.s && !h.hit.has(p.id) && Math.abs(h.x - p.lx) < (h.k === 'ox' ? 50 : 56) && p.hop < 14) { h.hit.add(p.id); this.trouble(P, p, h); }
    for (const h of C.food) if (h.s > was - 10 && h.s <= p.s && !h.got.has(p.id) && Math.abs(h.x - p.lx) < 58) { h.got.add(p.id); p.food = Math.min(3, p.food + 1); p.score += 1; if (p.me) { h.gone = true; sfx.play('pickup'); this.burst(P, h.s + 30, h.x, 24, 'pt_star', [0xffe07a, 0xfff2b0], 8); } }
    this.bumps(P, p);
    if (gate && p.s >= gate.s) this.through(P, p, p.next, near(p.lx));
    if (p.s >= C.END && !gate) this.finish(P, p);
  },
  // Rivals are drawn gently toward the leading human: never faster than a good driver.
  tug(P, p) { const h = P.players.filter(q => !q.bot && !q.gone), s = Math.max(...h.map(q => q.s)); return 1 + clamp((s - p.s) / 8000, -0.09, 0.085); },

  through(P, p, g, lane) {
    const pick = p.opts[lane], q = P.asks[g], ok = pick === q; p.next++;
    if (ok) { p.right++; p.streak++; p.kick = KICK_T; p.yell = P.t + 1; const got = 10 + Math.min(10, (p.streak - 1) * 2); p.score += got; p.pts++; }
    else { p.wrong++; p.streak = 0; p.gag = g % 3; p.gagT = P.t + 3.2; p.crash = g; p.slow = 0.18; p.slowT = 2; p.spin = 0.95; p.vh = 150; p.kick = 0; p.whip = 0; p.go *= 0.45; }
    P.tell(p, 'gate', g, lane, ok ? 1 : 0); this.opened(P, p, g, lane, ok); this.deal(P, p); if (!p.me) return;
    if (ok) { sfx.play(p.streak % 4 === 0 ? 'treasure' : 'ok'); P.float(240, 150, '+' + (10 + Math.min(10, (p.streak - 1) * 2)), GOLD, 18); }
    else { sfx.play('explode'); P.shake(0.4); P.remember(q.why); }
    P.noteA.setText((ok ? 'Yes!  ' : 'No!  ') + q.a + ':  ' + q.b).setColor(ok ? GOOD : BAD); P.fit(P.noteA, 456, 16, 14); P.noteB.setText(q.why); let z = 13; P.noteB.setWordWrapWidth(0).setFontSize(z); while (P.noteB.width > 456 && z > 10) P.noteB.setFontSize(--z);
    P.note.setVisible(true).setScale(1, 0.3); P.noteT = P.t + (ok ? 3.4 : 4.2); P.tween({ targets: P.note, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
    P.passText.setText(p.next + '/' + P.asks.length); this.words(P);
  },
  // what everybody sees when a cart bursts through an arch
  opened(P, p, g, lane, ok) {
    const G = P.gates[g], x = LANES[lane]; if (!G) return; G.open[lane] = P.t;
    if (p.me) G.mine = { lane, ok, at: P.t };
    if (ok) { for (let i = 0; i < (p.me ? 34 : 12); i++) this.bit(P, G.s + 60 + Math.random() * 330, (Math.random() - 0.5) * 380, 70 + Math.random() * 60, 'carts_petal', [0xff8aa8, 0xffe07a, 0xfff4e0, 0x8ad0ff][i % 4], { v: 30, up: 30, life: 1.7, g: 45 }); return; }
    const k = g % 3, col = [[0xc8603e, 0xf0a068, 0x8a3c30], [0x7a4a34, 0x5a3428, 0x9a6444], [0xffe690, 0xd8a840, 0xa87a30]][k];
    this.burst(P, G.s + 40, x, 26, k === 1 ? 'carts_dust' : 'carts_shard', col, p.me ? 36 : 14, 150);
  },
  trouble(P, p, h) {
    if (h.k === 'puddle') { p.slow = 0.62; p.slowT = 0.75; this.burst(P, h.s + 14, p.lx, 6, 'carts_dust', [0x9ae0f4, 0xe8fbff], 14, 90); if (p.me) { sfx.play('gulp'); P.float(240, 168, 'Splash!', '#8df4ff'); } }
    else if (h.k === 'spill') { p.slow = 0.45; p.slowT = 0.85; p.vh = 105; p.spin = 0.35; this.burst(P, h.s + 14, p.lx, 12, 'carts_shard', [0xc8603e, 0xf0a068, 0xffd060], 14, 110); if (p.me) { sfx.play('crack'); P.shake(0.2); P.float(240, 168, 'Crunch!', '#ffb080'); } }
    else { p.slow = 0.22; p.slowT = 1.15; p.spin = 0.9; p.vh = 185; p.whip = 0; this.burst(P, h.s + 14, p.lx, 20, 'pt_star', [0xfff2b0, 0xffffff], 16, 120); if (p.me) { sfx.play('boom'); P.shake(0.4); P.float(240, 160, 'Ox!', '#ff9a5a', 20); } }
  },
  // Carts rub sides. With the whip out you send the other one flying.
  bumps(P, p) {
    if (p.bumpT > 0) return;
    for (const o of P.players) {
      if (o === p || o.gone || o.state === 2 || Math.abs(o.s - p.s) > 46 || Math.abs(o.lx - p.lx) > 60) continue;
      const side = Math.sign(p.lx - o.lx) || (p.i > o.i ? 1 : -1), gate = P.gates[p.next]; p.vx = side * 170; p.bumpT = 0.4; for (let i = 0; i < 5; i++) this.bit(P, p.s, (p.lx + o.lx) / 2, 18, 'pt_star', 0xfff2b0, { v: 70, life: 0.35 });
      if (p.whip > 0) { if (P.owns(o)) this.rammed(P, o, -side); else P.tell(p, 'ram', o.id, -side); if (p.me) { p.score += 2; P.float(240, 160, 'Wham!', GOLD, 16); } }
      if (p.me || o.me) sfx.play('hit'); if (gate && gate.s - p.s < LOCK) p.vx = 0; return;
    }
  },
  rammed(P, o, side) { if (o.ramT > P.t || o.state) return; const g = P.gates[o.next]; if (g && g.s - o.s < LOCK + 120) return; o.ramT = P.t + 1.6; o.vx = side * 420; o.bumpT = 0.5; o.slow = 0.62; o.slowT = 0.55; o.spin = 0.4; o.vh = 70; if (o.me) { sfx.play('hit'); P.shake(0.25); P.float(240, 160, 'Rammed!', '#ff9a5a', 16); } },
  finish(P, p) {
    p.state = 2; p.doneAt = P.t; const n = P.players.filter(o => o !== p && o.state === 2).length, got = [50, 30, 20, 10][n]; p.score += got; p.whip = p.kick = 0;
    for (let i = 0; i < 40; i++) this.bit(P, P.course.END + 60 + Math.random() * 500, (Math.random() - 0.5) * 380, 90 + Math.random() * 70, 'carts_petal', [0xff8aa8, 0xffe07a, 0xfff4e0, 0x8ad0ff][i % 4], { v: 30, up: 30, life: 2.4, g: 40 });
    if (p.me) { sfx.play('win'); P.doneAt = P.t; P.shout(nth[n] + '!', GOLD, 130, 24); P.float(240, 168, '+' + got, GOLD, 18); this.words(P); }
  },

  event(P, p, type, a) { if (type === 'gate') { p.next = Math.max(p.next, a[0] + 1); if (!a[2]) { p.gag = a[0] % 3; p.gagT = P.t + 3; p.spin = 0.95; p.vh = 150; } else p.yell = P.t + 1; this.opened(P, p, a[0], a[1], !!a[2]); } else if (type === 'ram') { const o = P.players.find(q => q.id === a[0]); if (o && P.owns(o)) this.rammed(P, o, a[1]); } },
  pack(p) { return [Math.round(p.go), +(p.clock || 0).toFixed(2), p.whip > 0 ? 1 : 0, +(p.doneAt || 0).toFixed(1)]; },
  unpack(P, p, a) { p.far = { s: p.ny, x: p.nx, go: a[0], at: a[1] }; p.whip = a[2] ? 0.2 : 0; if (a[3]) p.doneAt = a[3]; },
  // A friend's cart: news is a moment old, so carry it forward at the speed it had.
  look(P, p, dt) {
    dt = clamp(P.t - (p.clock || 0), 0, 0.15); p.clock = P.t; if (P.owns(p)) return; const f = p.far; if (!f) { p.x = p.lx; p.y = p.s; return; }
    const s = f.s + f.go * clamp(P.t - f.at, 0, 0.7), e = s - p.s; p.go = f.go; p.s += Math.abs(e) > 400 ? e : f.go * dt + e * Math.min(1, dt * 5); const dx = f.x - p.lx; p.lx += dx * Math.min(1, dt * 9); p.tilt += (clamp(dx / 22, -1, 1) - p.tilt) * Math.min(1, dt * 8); p.roll += p.go * dt; if (p.spin > 0) p.spin -= dt;
    if (p.hop > 0 || p.vh > 0) { p.vh -= 420 * dt; p.hop = Math.max(0, p.hop + p.vh * dt); if (!p.hop) p.vh = 0; } p.x = p.lx; p.y = p.s;
  },
  mine() {},

  // ---------- small flying things, in the street itself ----------
  bit(P, s, x, h, k, col, o = {}) { if (P.bits.length > 130 || s < P.V.cam.s || s > P.V.cam.s + 2200) return; const v = o.v || 60, a = Math.random() * 6.28; P.bits.push({ s, x, h, k, col, vx: Math.cos(a) * v, vs: (o.vs || 0) + Math.sin(a) * v, vh: (o.up ?? 90) * (0.5 + Math.random()), g: o.g ?? 260, t: (o.life || 0.8) * (0.6 + Math.random() * 0.5), T: o.life || 0.8, rot: Math.random() * 6 }); },
  burst(P, s, x, h, k, cols, n, v = 80) { for (let i = 0; i < n; i++) this.bit(P, s, x, h, k, cols[i % cols.length], { v, up: v * 1.1, vs: 150, life: 0.9 }); },
  dust(P, p, n) { for (let i = 0; i < n; i++) this.bit(P, p.s, p.lx + (Math.random() - 0.5) * 50, 3, 'carts_dust', 0xe0c0a8, { v: 50, up: 20, g: 0, life: 0.5, vs: p.go * 0.5 }); },

  draw(P, dt) {
    if (!P.said1) { P.said1 = true; this.words(P); }          // the first question can be read during the countdown
    const me = P.me, C = P.course, V = P.V, t = P.t, fast = clamp((me.go - SPEED) / 220, 0, 1); P.zip = (P.zip || 0) + (fast - (P.zip || 0)) * Math.min(1, dt * 5);
    const gate = P.gates[me.next] || { s: 1e9 }, passing = P.gates[me.next - 1], tight = passing && me.s - passing.s < F + 30 || gate.s - me.s < 60;
    P.camx += (me.lx * (tight ? 1 : 0.84) - P.camx) * Math.min(1, dt * (tight ? 16 : 8));
    const sh = P.shakeT > 0 ? P.shakeT * 14 : 0; V.cam = { s: me.s - F - P.zip * 34, x: P.camx, y: Math.sin(me.roll / 37) * 0.9 * Math.min(1, me.go / 300) + (Math.random() - 0.5) * sh, dx: -me.tilt * 5 + (Math.random() - 0.5) * sh }; P.shakeT = Math.min(P.shakeT, 0.4);
    if (P.blind) return;                                    // a test robot does not need pictures
    V.gateS = gate.s; const things = [], add = (s, x, draw, o) => things.push({ s, x, draw, ...o });
    for (const p of P.players) if (!p.gone) add(p.s, p.lx, (x, y, k, c) => drawCart(V, p, x, y, k, c, t + 9), { wide: p === me, lit: p === me ? 0.55 : 0.4 });
    for (const G of P.gates) if (G.s > V.cam.s && G.s < V.cam.s + 3600) {
      // the wall you have just driven through melts away, or a slow cart would stare at it
      const gone = G.mine ? clamp(1 - (t - G.mine.at - 0.22) / 0.3, 0, 1) : 1;
      if (gone > 0) add(G.s, 0, (x, y, k, c, z) => { if (k > 2.4) return; const see = Math.min(gone, clamp((2.4 - k) * 2, 0, 1)); LANES.forEach((l, i) => { const o = t - G.open[i], fly = o < (G.mine && G.mine.lane === i ? 9 : 0.55); V.put(`carts_cloth_${i}_${fly ? 1 : 0}`, x + l * k, y, k, z < 1500 ? 0xffffff : 0xd0c8e8, { a: see, sx: fly ? 1 : 1 + Math.sin(t * 3 + i) * 0.012 }); }); V.put('carts_gate', x, y, k, c, { a: see }); for (const q of [-70, 70]) { V.put('carts_fire_' + Math.floor(t * 11 + q + 399) % 3, x + q * k, y, k, 0xffffff, { lift: 66, a: see }); if (k < 1.8) V.put('carts_glow', x + q * k, y - 80 * k, k * 2, 0xffffff, { oy: 0.5, add: true, a: 0.6 * see }); } }, { wide: true, lit: 0.75 });
      // the surprise behind a wrong arch
      const w = G.mine && !G.mine.ok ? [G.mine.lane] : []; for (const l of w) add(G.s + 44, LANES[l], (x, y, k, c) => { const g = P.gates.indexOf(G) % 3; if (k < 1.9) V.put(['carts_spill', 'carts_mud', 'carts_hathay'][g], x, y + 6 * k, k * (g === 2 ? 3 : 1.15), c); }, { lit: 0.6 });
    }
    for (const h of C.traps) {
      const d = h.s - me.s; if (d < -160 || d > 2600) continue;
      if (h.k === 'ox') { if (d > 0 && d < 1250 && Math.floor(t * 7) % 3) add(h.s, h.x, (x, y, k) => V.put('carts_warn', x, y + 4 * k, k, 0xffffff)); const s = h.s + clamp(d * 0.75, 0, 1200) + (d < 0 ? d * 0.6 : 0); if (d < 1300) add(s, h.x, (x, y, k, c) => { const b = Math.abs(Math.sin(t * 13)) * 5; V.put('carts_shadow', x, y + 5 * k, k); V.put('carts_ox_' + Math.floor(t * 9) % 2, x, y - b * k, k * 1.12, c); if (d > 0 && Math.floor(t * 7) % 3) V.put('carts_warn', x, y - (80 + b) * k, Math.max(k * 0.6, 0.3)); if (d > 0 && Math.random() < 0.3) this.bit(P, s + 10, h.x + (Math.random() - 0.5) * 50, 5, 'carts_dust', 0xe0c0a8, { v: 40, up: 30, g: 0 }); }, { lit: 0.5 }); }
      else add(h.s, h.x, (x, y, k, c) => { V.put('carts_' + h.k, x, y + 8 * k, k, c); }, { lit: 0.45 });
    }
    for (const f of C.food) if (!f.gone && f.s > V.cam.s && f.s < me.s + 2600) add(f.s, f.x, (x, y, k) => { V.put('carts_glow', x, y - 20 * k, k * 1.5, 0xffffff, { oy: 0.5, add: true, a: 0.7 }); V.put('carts_barley', x, y - (6 + Math.sin(t * 5 + f.s) * 4) * k, k * 1.1); });
    if (C.END < V.cam.s + 4200) {
      const shut = clamp(1 - (TIME - t) / 12, 0, 1), w = t >= TIME && !(me.state === 2) ? 1 : shut * 0.62;
      add(C.END, 0, (x, y, k, c) => { if (k > 2.2) return; for (const q of [-1, 1]) if (w > 0.03) V.put('carts_door', x + q * (136 - 68 * w) * k, y, k, c, { sx: w, flip: q > 0 }); V.put('carts_end', x, y, k, c, { a: clamp((2.2 - k) * 2, 0, 1) }); }, { wide: true, lit: 0.9 });
    }
    for (let i = P.bits.length - 1; i >= 0; i--) { const b = P.bits[i]; if ((b.t -= dt) <= 0) { P.bits.splice(i, 1); continue; } b.vh -= b.g * dt; b.s += b.vs * dt; b.x += b.vx * dt; b.h = Math.max(0, b.h + b.vh * dt); add(b.s, b.x, (x, y, k) => V.put(b.k, x, y, k, b.col, { lift: b.h, a: Math.min(1, b.t / b.T * 2), rot: b.k === 'carts_shard' ? b.rot + t * 9 : 0, oy: 0.5 })); }
    // the crowd bobs, and jumps where it cheers
    this.scene(V, t + 9, things, clamp(t / TIME, 0, 1));
    if (P.zip > 0.15) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + Math.sin(i * 7) * 0.2, r = 150 + ((t * 620 + i * 97) % 170); V.flat('carts_line', 240 + Math.cos(a) * r * 1.2, 150 + Math.sin(a) * r, { rot: a, a: P.zip * 0.5, sx: 1.4 }); }
    V.show(P.rt.texture);
    // names over the carts, and the map at the side
    for (const p of P.players) { const [x, y, k] = V.at(p.s, p.lx), on = !p.gone && p !== me && k > 0.28 && k < 1.6 && p.s > V.cam.s + 90; p.tag.setVisible(on || (p.me && t < 2.5)); if (p.tag.visible) p.tag.setPosition(x, y - 66 * k - 4); if (p.mark) p.mark.setVisible(t < 2.5).setPosition(x, y - 78 * k); }
    P.pins.forEach((c, i) => { const p = P.players[i], y = 230 - clamp(p.s / C.END, 0, 1) * 124; c.y += (y - c.y) * Math.min(1, dt * 6); c.x = p.me ? 471 : 459 - (i % 2) * 3; c.setVisible(!p.gone); });
  },

  // ---------- rivals ----------
  // They read, choose, sometimes choose wrong; dodge what they see; and now and then come to ram you.
  bot(P, p, dt) {
    const gate = P.gates[p.next], d = gate ? gate.s - p.s : 9999, C = P.course;
    if (!p.plan) p.plan = { lane: p.opts ? (Math.random() < p.skill ? p.opts.indexOf(P.asks[p.next]) : Math.floor(Math.random() * 3)) : 1, free: Math.floor(Math.random() * 3), at: 900 + Math.random() * 500 };
    let want = LANES[d < p.plan.at ? p.plan.lane : p.plan.free];
    const bad = C.traps.filter(h => h.s - p.s > -10 && h.s - p.s < (p.wary || 380)), hot = x => bad.some(h => Math.abs(h.x - x) < 70);
    if (bad.length && hot(want)) { const ok = LANES.filter(x => !hot(x)).sort((a, b) => Math.abs(a - p.lx) - Math.abs(b - p.lx)); if (ok.length) want = ok[0]; }
    else if (d > 700) { const v = P.players.find(o => !o.bot && !o.gone && !o.state && Math.abs(o.s - p.s) < 70 && Math.abs(o.lx - p.lx) < 190); if (v && p.food > 0 && p.whip <= 0 && Math.random() < dt * 0.55) { this.act(P, p); p.chase = P.t + 0.8; } if (v && p.chase > P.t) want = v.lx; }
    p.ix = clamp((want - p.lx) / 26, -1, 1);
    if (p.food > 1 && !bad.length && p.slowT <= 0 && Math.random() < dt * 0.25) this.act(P, p);
  },

  over(P) { if (P.t >= TIME) return true; const h = P.players.filter(p => !p.bot && !p.gone); if (h.every(p => p.state === 2)) { P.allAt = P.allAt || P.t; if (P.t > P.allAt + 3) { this.endWord = 'Finish!'; return true; } } this.endWord = 'Moon is down!'; return false; },
  passed(P, p) { return p.state === 2; },
  stars(P, p) { return p.wrong === 0 ? 3 : p.wrong <= 1 ? 2 : 1; },
  close(P) { if (P.V) { P.V.pool.forEach(im => im.destroy()); if (P.V.sheets) P.V.sheets.forEach(im => im.destroy()); } },
};
