// The Elephant Cup (chapter 18). A festival ball game in the court of an Indian prince.
// Everybody rides an elephant and rolls a big ball of their own. The name on the plank
// belongs to one of four gates: bring your ball through that gate.
//
// Each half of the round asks three names, and everybody is asked only those three, so
// the right gate always stands (the fourth gate has an answer that nobody needs). At half time the curtains close and the
// boards turn over, for everybody at once, on the shared clock P.t.
//
// A ball is moved by the computer of its owner; others send it a push ('k'). A ball only
// counts when its owner touched it last: a rival can cost you time, never points.
import { GOLD, GOOD, BAD, CREAM, INK, vec } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { dirOf } from '../../core/heroanim.js';
import { CLASS_ORDER } from '../../config.js';
import { landTex, propTex, elephantTex, ballTex, iconTex, pageTex, GATES, POOL, WALL, TOP, X0, X1, SIDE, LOW, EW, FX, FY, EH, TEAM } from './elephants-art.js';

const TIME = 95, HALF = 45.5, REST = 3.5, NEED = 4;
const NEAR = 38, KICK = 300, SEAT = 13;                                 // how near a ball must be, how hard a kick is, how high a rider sits
const JETS = [23, 70], WARN = 2.8, RING = [88, 46];                     // when the fountain bursts, and how far it reaches
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- the walls: a point on each, the way in, how close a ball and an elephant may come ----------
const EDGES = [
  { a: [240, TOP], n: [0, 1], b: 4, e: 11, gates: [1, 2] }, { a: [X0, TOP], n: GATES[0].n, b: 8, e: 15, gates: [0] }, { a: [X1, TOP], n: GATES[3].n, b: 8, e: 15, gates: [3] },
  { a: [SIDE[0], 200], n: [1, 0], b: 9, e: 19 }, { a: [SIDE[1], 200], n: [-1, 0], b: 9, e: 19 }, { a: [240, LOW], n: [0, -1], b: 2, e: 3 },
  { a: [SIDE[0], 214], n: [0.67, -0.74], b: 7, e: 12 }, { a: [SIDE[1], 214], n: [-0.67, -0.74], b: 7, e: 12 },
];
const far = (e, x, y) => (x - e.a[0]) * e.n[0] + (y - e.a[1]) * e.n[1];
const along = (g, x, y) => Math.abs((x - g.x) * g.n[1] - (y - g.y) * g.n[0]);
const inPool = (x, y, r) => Math.hypot((x - POOL.x) / (POOL.rx + r), (y - POOL.y) / (POOL.ry + r * 0.6));

// An elephant may stand here; if not, the nearest place where it may.
function keepIn(p) {
  for (const e of EDGES) { const d = far(e, p.x, p.y) - e.e; if (d < 0) { p.x -= e.n[0] * d; p.y -= e.n[1] * d; } }
  const k = inPool(p.x, p.y, 9); if (k < 1) { p.x = POOL.x + (p.x - POOL.x) / (k || 0.01); p.y = POOL.y + (p.y - POOL.y) / (k || 0.01); if (k < 0.01) p.y = 215; }
}
export const setAt = t => (t < HALF ? 0 : t < HALF + REST ? -1 : 1);     // which four facts are on the gates; -1 while they change

export const elephants = {
  id: 'elephants', name: 'Elephant Cup', line: 'Bring your ball through the gate that fits the name',
  how: [['Arrows', 'Walk your elephant. Walk into your ball to roll it'], ['SPACE', 'Kick the way you face. No ball near? A friendly shove']],
  ownGoal: true,
  goal: { text: `${NEED} more right than wrong` },
  speed: 130, quietNames: true,
  sky: S => { propTex(S); return landTex(S); },
  // painting an elephant takes a moment, so one is painted with each story page
  picture(S, i) { elephantTex(S, i % 4); ballTex(S, i % 4); return pageTex(S, i); },

  build(P) {
    const S = P.S, img = (key, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, key).setOrigin(ox, oy);
    P.floor.add(img(landTex(S), 0, 0, 0, 0));
    P.water = [[20, 185, 184, 0], [276, 185, 184, 0], [236, 107, 8, 1]].map(([x, y, w, down]) => { const t = S.add.tileSprite(x, y, w, down ? 64 : 6, 'el_water0').setOrigin(0).setAlpha(0.8); P.floor.add(t); return { t, down, x }; });
    // people: on the balcony, on the terraces, and the musicians
    P.folk = [['el_m2', 206, 98], ['el_princess', 230, 98], ['el_prince', 250, 98], ['el_w1', 274, 98], ['el_m0', 9, 172], ['el_w0', 5, 196], ['el_m1', 10, 220], ['el_w2', 473, 172], ['el_m2', 474, 196], ['el_w1', 471, 220]].map(([key, x, y], i) => { const im = img(key, x, y); im.sy = i < 4 ? 0 : y; (i < 4 ? P.floor : P.actors).add(im); im.setFlipX(x > 240); return { im, y, i, hop: 0 }; });
    P.floor.add(img('el_rail', 240, 107)); P.tools = [img('el_dhol', 10, 168), img('el_horn', 212, 86, 0, 1)]; P.tools[0].sy = 173; P.actors.add(P.tools[0]); P.floor.add(P.tools[1]);
    P.peas = [[20, 240], [460, 240]].map(([x, y], i) => { const k = img('el_pea0', x, y).setFlipX(i === 1); k.sy = 221; P.actors.add(k); return k; });
    P.swags = [[118, 74, 60], [362, 74, 60], [215, 58, 60], [265, 58, 60]].map(([x, y, w]) => { const g = S.add.image(x, y, 'el_swag' + w).setOrigin(0.5, 0); P.floor.add(g); return g; });
    P.ring = S.add.image(POOL.x, POOL.y, 'el_ring').setVisible(false); P.floor.add(P.ring);
    P.jet = img('el_jet0', POOL.x, POOL.y + 7); P.jet.sy = POOL.y + 3; P.actors.add(P.jet);
    P.burst = img('el_burst0', POOL.x, POOL.y + 6).setVisible(false); P.burst.sy = POOL.y + 4; P.actors.add(P.burst);
    P.jets = JETS.map(t => ({ t: t + P.rnd() * 3 }));
    // each half asks three names, and the fourth gate carries an answer that nobody needs
    // facts marked solemn (sati, and the man who fought it) are always asked, side by side in the second half
    const all = mix(P.facts.pairs, P.rnd), sad = all.filter(q => q.solemn), rest = all.filter(q => !q.solemn), pick = [...rest.slice(0, 3), ...sad, ...rest.slice(3)].slice(0, 8), asked = [pick.slice(0, 3), pick.slice(3, 6)]; P.sets = asked.map((a, i) => mix([...a, pick[6 + i]], P.rnd));
    P.gates = GATES.map((g, i) => {
      const side = i === 0 ? 0 : i === 3 ? 2 : 1, o = { i, ...g, side };
      o.halo = S.add.image(g.x, g.y - 14, 'el_glow').setBlendMode('ADD').setVisible(false); o.lit = S.add.image(g.x, g.y, 'el_lit' + side).setOrigin(0.5, 50 / 84).setVisible(false); o.cur = S.add.image(g.x, g.y, 'el_lit' + side + 'c').setOrigin(0.5, 50 / 84).setVisible(false);
      P.floor.add([o.halo, o.lit, o.cur]);
      o.hot = S.add.image(0, 0, 'el_hot').setVisible(false); o.pic = S.add.image(-37, 0, iconTex(S, P.sets[0][i].a)); o.t = P.text(13, 0, '', 14, INK); iconTex(S, P.sets[1][i].a);
      o.box = S.add.container(g.board[0], g.board[1], [o.hot, S.add.image(1, 1, 'el_board'), o.pic, o.t]); P.floor.add(o.box);
      o.mark = S.add.image(g.x, g.y, 'el_arrow').setVisible(false); P.signs.add(o.mark);
      return o;
    });
    this.boards(P, 0);
    P.note = S.add.container(240, 244, [S.add.image(0, 0, 'el_note'), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    // colors go with the heroes; two of the same hero still get two colors
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      p.x = [96, 176, 304, 384][i]; p.y = 222; p.dir = 6; p.z = SEAT; p.pace = 0.87 + P.rnd() * 0.04; p.skill = 0.74; p.right = p.wrong = p.miss = 0; p.lock = 0; p.steps = 0; p.atk = 12 + i * 5 + P.rnd() * 6; p.read = 0; p.cheer = 0;
      p.decks = asked.map(s => new Deck(s, P.rnd, 3)); p.team = used[i];
      p.sh2 = S.add.image(0, 0, 'el_shadow'); P.shadows.add(p.sh2); p.ele = S.add.image(0, 0, elephantTex(S, p.team), 36).setOrigin(FX / EW, FY / EH); P.actors.add(p.ele);
      const im = S.add.image(0, 0, ballTex(S, p.team), 0).setOrigin(0.5, 0.86), sh = S.add.image(0, 0, 'el_bshadow'); P.actors.add(im); P.shadows.add(sh);
      p.ball = { x: p.x, y: p.y - 22, vx: 0, vy: 0, z: 0, own: true, free: 0, turn: 0, row: 0, idle: 0, im, sh, px: p.x, py: p.y - 22 };
    });
    P.drops = Array.from({ length: 12 }, (_, i) => { const d = S.add.image(0, 0, 'pt_px').setTint([0xf08a2c, 0xffc23e, 0xf47a9a][i % 3]).setScale(1.3, 0.8); P.signs.add(d); return d; });
    P.mine0 = S.add.image(0, 0, 'el_me'); P.shadows.add(P.mine0);
    P.half = 0; P.calm = 0;
    P.passText.setText(`0/${NEED}`);
  },

  // What stands on the boards for one half of the round.
  boards(P, set) { P.gates.forEach((g, i) => { g.item = P.sets[set][i]; g.pic.setTexture(iconTex(P.S, g.item.a)); g.t.setText(g.item.b); P.fit(g.t, 70, 24, 14); }); },

  step(P, dt) {
    const left = TIME - P.t, me = P.me, set = setAt(P.t);
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (P.half === 0 && P.t > HALF - 5 && !P.told) { P.told = true; if (!P.note.visible) this.tellAll(P, 'Half time is near. Then the gates get new answers.', '#5a3a7a', 3.5); }
    if (P.half === 0 && set !== 0) { P.half = 1; P.shout('Half time!'); sfx.play('drum'); P.players.forEach(p => { p.q = null; p.ball.shut = null; if (P.owns(p)) this.home(P, p, 0.7); }); this.tellAll(P, 'New answers are going up on all four gates. Have a look around!', '#5a3a7a', 3.6); }
    if (P.half === 1 && P.t > HALF + 1) { P.half = 2; this.boards(P, 1); P.gates.forEach((g, i) => { g.box.setScale(1, 0.1); P.tween({ targets: g.box, scaleY: 1, delay: i * 140, duration: 300, ease: 'Back.easeOut' }); }); sfx.play('find'); }
    this.fountain(P);
    this.words(P);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },

  // ---------- the words ----------
  words(P) {
    const me = P.me, set = setAt(P.t);
    if (P.note.visible && P.t > P.noteT) P.note.setVisible(false);
    if (set < 0) P.ask('Half time', 'New answers on the gates', GOLD);
    else if (me.q) P.ask(me.hint ? 'New name, just for practice: go to the glowing gate' : 'Which gate fits this name?', me.q.a, me.hint ? GOLD : CREAM);
    // the gate my ball is near gets a bright frame; a new name's gate glows and has an arrow
    let near = null, best = 74; for (const g of P.gates) { const d = Math.hypot(me.ball.x - g.x, me.ball.y - g.y); if (d < best) { best = d; near = g; } }
    for (const g of P.gates) {
      const tip = !!(me.q && me.hint && g.item === me.q && set >= 0), pulse = 0.5 + 0.5 * Math.sin(P.t * 5);
      g.hot.setVisible(tip || (g === near && !!me.q)).setAlpha(tip ? 0.6 + 0.4 * pulse : 0.9); g.lit.setVisible(tip).setAlpha(0.65 + 0.3 * pulse); g.halo.setVisible(tip).setAlpha(0.5 + 0.4 * pulse);
      g.mark.setVisible(tip).setPosition(g.x + g.n[0] * (17 + pulse * 5), g.y + g.n[1] * (17 + pulse * 5)).setAngle(g.side === 0 ? 142 : g.side === 2 ? 218 : 180); g.cur.setVisible(set < 0);
    }
  },
  tellAll(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 452, 17, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },

  // ---------- one ball ----------
  // Tosses a ball back to its rider.
  home(P, p, sec = 0.75) { const b = p.ball; b.back = { x: b.x, y: b.y, t: P.t, sec }; b.vx = b.vy = 0; b.own = true; },
  roll(P, p, dt) {
    const b = p.ball;
    if (b.back) {
      const k = clamp((P.t - b.back.t) / b.back.sec, 0, 1), v = b.shut != null ? GATES[b.shut].n : vec(p.dir); let tx = p.x + v[0] * 27, ty = p.y + v[1] * 22;
      for (const e of EDGES) { const d = far(e, tx, ty) - e.b - 1; if (d < 0) { tx -= e.n[0] * d; ty -= e.n[1] * d; } }
      b.x = b.back.x + (tx - b.back.x) * k; b.y = b.back.y + (ty - b.back.y) * k; b.z = Math.sin(k * Math.PI) * 34;
      if (k >= 1) { b.back = null; b.z = 0; b.vx = b.vy = 0; b.free = 0; } return;
    }
    const dx = b.x - p.x, dy = (b.y - p.y) * 1.25, d = Math.hypot(dx, dy), go = Math.hypot(p.ix, p.iy) > 0 && p.stun <= 0 && p.dash <= 0;
    let led = false;
    if (go && d < NEAR && P.t > b.free) {
      // The elephant rolls the ball before it with its trunk. The ball swings around to
      // the side the elephant walks to, so that a turn never leaves it behind or in a corner.
      const want = Math.atan2(p.iy * 1.25, p.ix), a0 = Math.atan2(dy, dx), turn = Math.atan2(Math.sin(want - a0), Math.cos(want - a0)), quick = (b.wall ? 28 : 8.5) * dt, a = a0 + clamp(turn, -quick, quick);      // pressed against a wall it must not slip away sideways
      const r = d + (24 + 4 * Math.abs(Math.sin(P.t * 7)) - d) * (1 - Math.exp(-11 * dt)), tx = p.x + Math.cos(a) * r, ty = p.y + Math.sin(a) * r / 1.25;
      b.vx = clamp((tx - b.x) / dt, -330, 330); b.vy = clamp((ty - b.y) / dt, -330, 330); b.own = true; b.idle = 0; led = { turn: Math.abs(turn), into: e => -(p.ix * e.n[0] + p.iy * e.n[1]) / Math.hypot(p.ix, p.iy) };
    } else if (d < 19 && P.t > b.free) { b.vx += dx / (d || 1) * 300 * dt; b.vy += dy / (d || 1) * 300 * dt; }
    if (!led) {
      const f = Math.exp(-(Math.hypot(b.vx, b.vy) < 60 ? 2.8 : 1.25) * dt); b.vx *= f; b.vy *= f;
      // a ball that lies far away comes rolling home by itself
      if (Math.hypot(b.vx, b.vy) < 34 && d > NEAR + 14) { b.idle += dt; if (b.idle > 0.7) { b.vx += (-dx / d * 95 - b.vx) * Math.min(1, dt * 6); b.vy += (-dy / d * 76 - b.vy) * Math.min(1, dt * 6); b.idle = 0.7; } } else if (d < NEAR) b.idle = 0;
      // other elephants nudge a ball that nobody leads
      for (const o of P.players) { if (o === p || o.gone) continue; const u = b.x - o.x, w = (b.y - o.y) * 1.25, q = Math.hypot(u, w); if (q < 20) { b.x += u / (q || 1) * (20 - q); b.y += w / (q || 1) * (20 - q) / 1.25; if (Math.hypot(b.vx, b.vy) < 60) { b.vx = u / (q || 1) * 55; b.vy = w / (q || 1) * 44; b.own = false; } } }
    }
    // the gate it last went through opens again as soon as the rider stops walking into it, so that a key still held down does no harm
    if (b.shut != null && p.q && P.t >= p.lock && !(go && -(p.ix * GATES[b.shut].n[0] + p.iy * GATES[b.shut].n[1]) > 0.1)) b.shut = null;
    // two balls push each other apart; each computer moves only its own
    for (const o of P.players) if (o !== p && !o.gone && !o.ball.z) { const u = b.x - o.ball.x, w = (b.y - o.ball.y) * 1.25, q = Math.hypot(u, w); if (q > 0.1 && q < 17) { b.x += u / q * (17 - q) * 0.5; b.y += w / q * (17 - q) * 0.4; } }
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 5)); for (let i = 0; i < n && !b.back; i++) { b.x += b.vx * dt / n; b.y += b.vy * dt / n; this.walls(P, p, b, led); }
  },
  walls(P, p, b, led) {
    b.wall = false;
    for (const e of EDGES) {
      const d = far(e, b.x, b.y), gi = d < e.b && e.gates ? e.gates.find(i => along(GATES[i], b.x, b.y) < GATES[i].half - 4) : null;
      // a gate is open to a ball that is rolled or kicked at it, not to one that only swings past
      if (gi != null && b.own && p.q && gi !== b.shut && (led ? led.into(e) > (led.turn < 0.7 ? 0.3 : 0.72) : b.vx * e.n[0] + b.vy * e.n[1] < -25)) { if (d < 0.5) { this.through(P, p, gi); return; } continue; }
      if (d >= e.b) continue;
      b.wall = true;
      b.x -= e.n[0] * (d - e.b); b.y -= e.n[1] * (d - e.b); const v = b.vx * e.n[0] + b.vy * e.n[1];
      if (v < 0) { const k = led ? 1 : 1.72; b.vx -= e.n[0] * v * k; b.vy -= e.n[1] * v * k; if (v < -90 && !led && p.me) sfx.play('tick'); }
    }
  },

  // ---------- through a gate ----------
  through(P, p, gi) {
    const g = P.gates[gi], q = p.q, ok = g.item === q, hint = p.hint, deck = p.decks[P.half ? 1 : 0];
    deck.answer(ok); p.q = null;
    if (ok) { p.score += hint ? 5 : 10; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong;
    // guessing on and on costs more and more time
    p.lock = P.t + (ok ? 0.6 : Math.min(4.5, 0.4 + 0.9 * p.miss)); p.goalAt = null;
    if (p.me) {
      P.ask('', (ok ? (q.solemn ? 'Right. ' : 'Yes! ') : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.tellAll(P, q.why, ok ? '#1f5a34' : '#8a2434', ok ? 3.6 : 4.4);
      sfx.play(ok ? (q.solemn ? 'select' : 'treasure') : 'bad'); if (!ok) P.remember(q.why);
    }
    P.tell(p, 'a', gi, ok ? 1 : 0, hint ? 1 : 0, q.solemn ? 1 : 0); this.show(P, p, gi, ok, hint, q.solemn); p.ball.shut = gi; this.home(P, p, ok ? 0.5 : 0.8);
  },
  // solemn: no petals and no cheering, only the points
  show(P, p, gi, ok, hint, solemn) {
    const g = P.gates[gi], x = g.x + g.n[0] * 8, y = g.y - 16;
    if (ok) {
      P.float(clamp(x, 40, 440), y - 6, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); if (solemn) return; p.cheer = P.t + 1.1;
      for (const [c, n] of [[0xf08a2c, 12], [0xffd75e, 12], [0xf47a9a, 8]]) P.puff(x, y, c, p.me ? n : 4, 110, 'pt_px', 1.2, 110);
      if (p.me) { for (const f of P.folk) f.hop = 1 + f.i * 0.04; for (const o of P.players) o.cheer = P.t + 1.1; P.peas.forEach(k => { k.fan = P.t + 3; }); }
    } else P.puff(x, y + 8, 0xd8c8e4, p.me ? 7 : 3, 50, 'pt_puff', 0.5, 0);
  },

  // ---------- SPACE ----------
  act(P, p) {
    if (p.cool > 0 || p.stun > 0) return;
    const v = vec(p.dir), at = b => Math.hypot(b.x - p.x, (b.y - p.y) * 1.25), b = p.ball;
    if (!b.back && at(b) < NEAR + 4) {
      b.vx = v[0] * KICK; b.vy = v[1] * KICK * 0.9; b.own = true; b.free = P.t + 0.4; b.idle = 0; p.cool = 0.4; p.cheer = P.t + 0.28;
      if (p.me) sfx.play('whoosh'); P.puff(b.x, b.y - 4, 0xfff2b0, 5, 50, 'pt_star', 0.3, 0); P.tell(p, 'w'); return;
    }
    // somebody else's ball: knock it away
    const o = P.players.filter(q => q !== p && !q.gone && !q.ball.back && at(q.ball) < NEAR).sort((x, y) => at(x.ball) - at(y.ball))[0];
    if (o) { p.cool = 0.7; p.cheer = P.t + 0.28; const a = [o.id, Math.round(v[0] * 235), Math.round(v[1] * 210)]; P.tell(p, 'k', ...a); this.knock(P, p, a); return; }
    P.shove(p);
  },
  // Every screen shows the knock; only the owner's computer moves the ball.
  knock(P, by, [id, vx, vy]) {
    const o = P.players.find(q => q.id === id); if (!o) return; const b = o.ball;
    P.puff(b.x, b.y - 8, 0xffffff, 6, 70, 'pt_star', 0.35, 0); by.cheer = P.t + 0.28; if (by.me || o.me) { P.float(b.x, b.y - 22, 'Bonk!', CREAM, 13); sfx.play('hit'); }
    if (P.owns(o)) { if (b.back || b.safe > P.t) return; b.vx = vx; b.vy = vy; b.own = false; b.free = P.t + 0.45; b.idle = 0; b.safe = P.t + 2.5; }
    o.knocks = (o.knocks || 0) + 1;
  },
  event(P, p, type, a) {
    if (type === 'a') this.show(P, p, a[0], !!a[1], !!a[2], !!a[3]);
    else if (type === 'k') this.knock(P, p, a);
    else if (type === 'w') { p.cheer = P.t + 0.28; P.puff(p.ball.x, p.ball.y - 4, 0xfff2b0, 4, 50, 'pt_star', 0.3, 0); }
  },
  pack: p => [Math.round(p.ball.x), Math.round(p.ball.y), Math.round(p.ball.z), p.right, p.wrong],
  unpack(P, p, [x, y, z, r, w]) { const b = p.ball; b.nx = x; b.ny = y; b.nz = z; p.right = r; p.wrong = w; },

  // ---------- the fountain: the one surprise ----------
  fountain(P) {
    let warn = false, up = false;
    for (const j of P.jets) {
      const k = P.t - j.t; if (k < -WARN || k > 1.1) continue;
      if (!j.said) { j.said = true; P.shout('The fountain!', '#9be4e0'); sfx.play('rumble'); }
      if (k < 0) { warn = true; P.ring.setAlpha(0.45 + 0.4 * Math.abs(Math.sin(P.t * 5))).setScale(0.55 + 0.45 * clamp((k + WARN) / 1, 0, 1)); if (Math.random() < 0.3) P.puff(POOL.x + (Math.random() - 0.5) * 40, POOL.y, 0xe2fff4, 1, 30, 'pt_px', 0.5, 60); continue; }
      up = true;
      if (!j.done) {
        j.done = true; sfx.play('pulse'); P.puff(POOL.x, POOL.y - 40, 0xe2fff4, 30, 130, 'pt_px', 1, 160);
        const hit = (x, y) => Math.hypot((x - POOL.x) / (RING[0] - 4), (y - POOL.y) / (RING[1] - 3)) < 1;
        for (const p of P.players) if (P.owns(p)) {
          const dx = p.x - POOL.x, dy = p.y - POOL.y, d = Math.hypot(dx, dy) || 1, b = p.ball; if (hit(p.x, p.y)) P.hit(p, dx / d, dy / d, 210);
          if (!b.back && hit(b.x, b.y)) { const u = b.x - POOL.x, w = b.y - POOL.y, m = Math.hypot(u, w) || 1; b.vx = u / m * 230; b.vy = w / m * 190; b.own = false; b.free = P.t + 0.4; }
        }
      }
    }
    P.ring.setVisible(warn); P.burst.setVisible(up); if (up) P.burst.setTexture('el_burst' + Math.floor(P.t * 12) % 3); P.jet.setTexture('el_jet' + Math.floor(P.t * 9 + 90) % 3);
  },

  // ---------- each player ----------
  mine(P, p, dt) {
    // a shove reaches as far as an elephant is long
    if (p.dash > 0 && !p.hitOne) for (const o of P.players) { if (o === p || o.gone || Math.hypot(o.x - p.x, (o.y - p.y) * 1.2) > 31) continue; const v = vec(p.dir); p.hitOne = o; p.dash = 0; if (P.owns(o)) P.hit(o, v[0], v[1], 190); else if (P.net) P.net.event(p.id, 'hit', o.id, +v[0].toFixed(2), +v[1].toFixed(2)); P.puff((p.x + o.x) / 2, (p.y + o.y) / 2 - 14, 0xfff2b0, 6, 70, 'pt_star', 0.35, 0); break; }
    // elephants do not stand inside each other; a rival makes way for a person
    for (const o of P.players) { if (o === p || o.gone || (o.bot && !p.bot)) continue; const u = p.x - o.x, w = (p.y - o.y) * 1.3, q = Math.hypot(u, w); if (q < 27) { p.x += (q ? u / q : 1) * (27 - q) * 0.3; p.y += (q ? w / q : 0) * (27 - q) * 0.22; } }
    keepIn(p);
    const set = setAt(P.t);
    if (set >= 0 && !p.q && P.t >= p.lock && (set === 0) === (P.half === 0)) { const c = p.decks[set].next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.5 + Math.random() * 1.5; p.goalAt = null; }
    this.roll(P, p, dt);
  },

  draw(P, dt) {
    const t = P.t + 9;
    for (const p of P.players) {
      const b = p.ball;
      if (p.gone) { p.ele.setVisible(false); p.sh2.setVisible(false); b.im.setVisible(false); b.sh.setVisible(false); continue; }
      if (!P.owns(p) && b.nx != null) { const k = Math.min(1, dt / 0.09), far = Math.hypot(b.nx - b.x, b.ny - b.y) > 140; b.x += (b.nx - b.x) * (far ? 1 : k); b.y += (b.ny - b.y) * (far ? 1 : k); b.z += (b.nz - b.z) * k; }
      const x = Math.round(p.x), y = Math.round(p.y), sway = p.mv ? Math.round(Math.sin(p.steps / 5)) : 0;
      p.steps = p.mv ? p.steps + dt * (p.dash > 0 ? 200 : 100) : 0;
      const col = p.cheer > P.t ? 5 : p.mv ? 1 + Math.floor(p.steps / 11) % 4 : 0;
      p.ele.setFrame((p.stun > 0 ? Math.floor(t * 12) % 8 : p.dir) * 6 + col).setPosition(x, y); p.ele.sy = p.y;
      p.sh2.setPosition(x + 4, y); p.sh.setVisible(false);
      if (p.me) { P.mine0.setPosition(x, y); if (p.y < 160) p.mark.setVisible(false); }      // the arrow must not cover the boards
      // the rider: the hero down to the waist, sitting behind the elephant's head
      if (!p.cut) { p.cut = true; p.img.setCrop(0, 0, p.img.width, p.img.height - 10); }
      const back = vec(p.dir); p.img.setPosition(x - Math.round(back[0] * 2), y - SEAT + sway - Math.round(back[1])); p.img.sy = p.y + 0.1;
      // the ball turns as far as it rolls
      const dx = b.x - b.px, dy = b.y - b.py, m = Math.hypot(dx, dy * 1.4); b.px = b.x; b.py = b.y;
      if (m > 0.15 && m < 40) { const d = dirOf(dx, dy * 1.4); b.row = d % 4; b.turn += (d > 3 ? -1 : 1) * m / 9.4; }
      const f = ((Math.floor(b.turn / (Math.PI / 1.5) * 8) % 8) + 8) % 8;
      b.im.setFrame(b.row * 8 + f).setPosition(Math.round(b.x), Math.round(b.y - b.z)); b.im.sy = b.y + (b.z ? 40 : 0); b.sh.setPosition(Math.round(b.x) + 3, Math.round(b.y) + 1).setScale(1 - b.z / 80);
      const wet = inPool(b.x, b.y, -4) < 1 || Math.abs(b.y - 188) < 4;      // a ball floats over the pool; elephants walk around it
      if (m > 1.6 && !b.z && Math.random() < dt * (wet ? 20 : 8)) P.puff(b.x, b.y, wet ? 0xb8f0ec : 0xf6dcbc, 1, 16, 'pt_px', 0.35, 0);
    }
    for (const q of P.folk) { q.hop = Math.max(0, q.hop - dt); q.im.setY(q.y - (q.hop && q.hop < 1 ? Math.abs(Math.sin(q.hop * 9.4)) * 5 : Math.sin(t * 2 + q.i * 2) > 0.75 ? 1 : 0)); }
    P.tools[0].setY(P.folk[4].im.y - 4 + (Math.sin(t * 8) > 0.6 ? 1 : 0)); P.tools[1].setAngle(Math.sin(t * 2) * 4 - 4);
    P.peas.forEach((k, i) => k.setTexture((k.fan || 0) > P.t || (t + i * 7) % 15 < 3 ? 'el_pea1' : 'el_pea0'));
    P.swags.forEach((g, i) => g.setAngle(Math.sin(t * 1.2 + i) * 1.6));
    for (const w of P.water) { if (w.down) w.t.tilePositionY = -t * 26; else w.t.tilePositionX = (w.x < 200 ? 1 : -1) * t * 13; }
    P.drops.forEach((d, i) => { const k = t * (7 + i % 4) + i * 53; d.setPosition((i * 97 + k * 0.6 + Math.sin(t + i) * 8) % 480, 56 + k % 180).setAlpha(0.8); });
  },

  // ---------- rivals ----------
  bot(P, p) {
    const b = p.ball, set = setAt(P.t);
    const to = (x, y) => {
      let dx = x - p.x, dy = y - p.y; const d = Math.hypot(dx, dy); if (d < 3) return;
      // around the pool, never into it
      const ux = POOL.x - p.x, uy = (POOL.y - p.y) * 1.5, m = Math.hypot(dx, dy * 1.5), nx = dx / m, ny = dy * 1.5 / m, on = ux * nx + uy * ny, off = ux * ny - uy * nx;
      if (on > 0 && on < m + 10 && Math.abs(off) < 54) { const s = off > 0 ? -1 : 1; dx = ux + ny * s * 62; dy = (uy - nx * s * 62) / 1.5; }
      const q = Math.hypot(dx, dy) || 1; p.ix = dx / q; p.iy = dy / q;
    };
    const j = P.jets.find(k => !k.done && P.t > k.t - 2 && P.t < k.t);      // most of them step back from the fountain
    if (j && Math.hypot((p.x - POOL.x) / 96, (p.y - POOL.y) / 54) < 1) { if (p.nerve !== j) { p.nerve = j; p.brave = Math.random() < 0.3; } if (!p.brave) { const dx = p.x - POOL.x, dy = p.y - POOL.y, d = Math.hypot(dx, dy) || 1; p.ix = dx / d; p.iy = dy / d; return; } }
    if (set < 0 || !p.q || b.back) return;
    // now and then a rival goes for somebody's ball; for a person's only rarely
    if (P.t > p.atk && p.cool <= 0) {
      const o = P.players.find(q => q !== p && !q.gone && !q.ball.back && !(q.ball.safe > P.t) && Math.hypot(q.ball.x - p.x, q.ball.y - p.y) < 85 && (q.bot || P.t > P.calm));
      if (o) { const dx = o.ball.x - p.x, dy = o.ball.y - p.y; if (Math.hypot(dx, dy * 1.25) < 32 && Math.hypot(b.x - p.x, (b.y - p.y) * 1.25) > NEAR + 6) { p.dir = dirOf(dx, dy); this.act(P, p); p.atk = P.t + 14 + Math.random() * 7; if (!o.bot) P.calm = P.t + 18; } else if (P.t > p.atk + 3) p.atk = P.t + 6; else to(o.ball.x, o.ball.y); return; }
    }
    if (P.t < p.read) return;
    if (p.goalAt == null) { const right = P.gates.findIndex(g => g.item === p.q); p.goalAt = Math.random() < (p.hint ? 0.85 : p.skill) ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4; }
    const g = P.gates[p.goalAt];
    if (Math.hypot(b.x - p.x, (b.y - p.y) * 1.25) > NEAR - 3) { to(b.x, b.y); return; }
    // line up before the gate, then straight through
    const d = far({ a: [g.x, g.y], n: g.n }, p.x, p.y), off = along(g, p.x, p.y); if (off > 14 && d < 50) to(g.x + g.n[0] * 52, g.y + g.n[1] * 46); else to(g.x - g.n[0] * 20, g.y - g.n[1] * 20);
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
