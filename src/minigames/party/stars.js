// Stars over Dadu (chapter 4). Night on the rooftops of Kubilai Khan's capital, seen
// from the side. Stars fall and bounce on the roofs. Catch one by touching it, read it
// on the plank, climb, and launch it at the constellation it belongs to: left, middle
// or right. Right: the figure gains a star, and a finished figure comes alive.
// Wrong: the star shoots back and knocks you over.
//
// The shell only knows how to walk seen from above, so `move` here is a small platform
// game: up arrow jumps (twice), down drops through a roof, SPACE launches or bumps.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { snap } from '../../core/pixel.js';
import { clamp } from '../../core/util.js';
import { heroFrame } from '../../core/heroanim.js';
import { PLATS, surf, HIGH, AWN, LAMPS, STREET, WW, WH, FAR, MID, FIG_W, FIG_H, FIG_COL, NODES, cardTex, skyTex, farTex, landTex, figTex, lineTex, propTex } from './stars-art.js';

const TIME = 90, NEED = 7, SHOWER = 20;
const RUN = 138, GRAV = 900, JUMP = 324, JUMP2 = 282, COYOTE = 0.1, BUFFER = 0.13, REACH = 172;      // REACH: launch from above this height
const FIG_X = [130, 280, 430], FIG_Y = 88, SPLIT = [213, 427];                                        // the constellations on the screen, and whose sky you are under
const SPOTS = [[[50, 0], [146, 4], [60, 9]], [[240, 1], [222, 10], [298, 5]], [[408, 2], [416, 11], [346, 5]], [[570, 3], [506, 6], [582, 12]], [[108, 0], [212, 1], [26, 7]], [[536, 6], [378, 2], [612, 8]], [[322, 5], [112, 4], [534, 3]]];
const RUNS = [19, 41, 62, 77], WARN = 2.6, FIRE_V = 215, SEGS = 9;                                    // when the fire dragon comes, and how fast
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- getting about: which roof next, for rivals ----------
const over = (a, b) => [Math.max(a.a, b.a) + 11, Math.min(a.b, b.b) - 11];
const NEXT = (() => {
  const n = PLATS.length, cost = PLATS.map(a => PLATS.map(b => {
    if (a === b) return 0;
    const rise = a.y - b.y, gap = Math.max(0, b.a - a.b, a.a - b.b), [l, r] = over(a, b), lap = l <= r;
    if (rise > 8) return rise < 54 && (lap || gap < 42) ? 1 + gap / 60 : rise < 84 && lap ? 2.4 : 99;
    if (lap && !a.solid) return 0.9;
    return gap < 76 ? 1.2 + gap / 80 : 99;
  }));
  const d = cost.map(r => r.slice()), nx = cost.map(r => r.map((c, j) => (c < 99 ? j : -1)));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) { d[i][j] = d[i][k] + d[k][j]; nx[i][j] = nx[i][k]; }
  return { nx, d };
})();
const sgn = (v, dead = 4) => (Math.abs(v) < dead ? 0 : Math.sign(v));
// the keys to press now to get to x on roof number `goal`: [left/right, up/down]
export function nav(p, x, goal) {
  const g = p.on;
  if (g) {
    const a = PLATS[g.i], to = NEXT.nx[g.i][goal];
    if (g.i === goal) { p.to = goal; return [sgn(x - p.x), 0]; }
    const b = PLATS[to], [l, r] = over(a, b); p.to = to;
    if (l <= r) {
      const tx = clamp(clamp(x, l, r) * 0.3 + clamp(p.x, l, r) * 0.7, l, r), dx = tx - p.x;
      if (Math.abs(dx) > 7) return [Math.sign(dx), 0];
      if (b.y < a.y - 4) return [sgn(dx, 3), p.wasUp ? 0 : -1];
      if (!a.solid) return [0, p.wasDown ? 0 : 1];
    }
    const right = b.a + b.b > a.a + a.b, edge = right ? a.b - 7 : a.a + 7;
    if ((right ? edge - p.x : p.x - edge) > 5) return [right ? 1 : -1, 0];
    const walk = b.y > a.y + 8 && Math.max(b.a - a.b, a.a - b.b) < 12;      // close and lower: just walk off
    return [right ? 1 : -1, walk || p.wasUp ? 0 : -1];
  }
  let b = PLATS[p.to ?? goal];
  if (p.vy > 40 && p.y > surf(b, clamp(p.x, b.a, b.b)) + 30 && !p.dbl) {      // cannot make it: head for the best roof below
    let best = 1e9; for (const q of PLATS) { const dy = surf(q, clamp(p.x, q.a, q.b)) - p.y; if (dy < 4) continue; const dx = Math.max(0, q.a - p.x, p.x - q.b), c = dx * 1.5 + dy * 0.4 + NEXT.d[q.i][goal] * 20; if (dx < dy + 30 && c < best) { best = c; b = q; } }
  }
  let tx = clamp(clamp(x, b.a + 11, b.b - 11) * 0.4 + clamp(p.x, b.a + 11, b.b - 11) * 0.6, b.a + 11, b.b - 11);
  if (b.y > 260 && p.y < 239) for (const [lx] of LAMPS) if (Math.abs(p.x - lx) < 36 && Math.abs(tx - lx) < 28) tx = lx + (p.x < lx ? -30 : 30);      // going down: past the lantern, not onto it
  const low = p.y > surf(b, tx) - 3;
  const up = p.vy < 0 ? p.wasUp && low : p.y > surf(b, tx) + 4 && p.dbl && p.vy > 20 && !p.wasUp && p.y - surf(b, tx) < 44;
  return [sgn(tx - p.x, 3), up ? -1 : 0];
}
// the roof straight below (or nearly) for a star that was dropped
function below(x, y) {
  let best = null, bc = 1e9;
  for (const q of PLATS) { const u = clamp(x, q.a + 12, q.b - 12), v = clamp(u, 14, WW - 14), dy = surf(q, v) - y; if (dy < -6) continue; const c = Math.abs(v - x) * 2.4 + dy; if (c < bc) { bc = c; best = [v, surf(q, v), q.i]; } }
  return best || [320, 234, 5];
}

export const stars = {
  id: 'stars', name: 'Stars over Dadu', line: 'Catch falling stars. Launch each into the right constellation', ownGoal: true, quietNames: true,
  how: [['Left, right', 'Run. Touch a star to catch it, then read it up top'], ['Up', 'Jump, and again in the air. Down drops through a roof'], ['SPACE', 'Up high: launch your star. No star: bump a rival']],
  goal: { text: `${NEED} more right than wrong` },
  nav, PLATS, HIGH, REACH,
  sky: S => cardTex(S),

  build(P) {
    const S = P.S; farTex(S); propTex(S);
    P.sky.setTexture(skyTex(S));
    // behind the roofs: constellations, palace, city
    P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    P.far = S.add.image(0, FAR.y, 'star_far').setOrigin(0); P.mid = S.add.image(0, MID.y, 'star_mid').setOrigin(0);
    P.figs = P.facts.bins.map((b, i) => this.figure(P, b, i));
    P.back.add([P.far, P.mid]);
    P.floor.add(S.add.image(0, 0, landTex(S)).setOrigin(0));
    const put = (box, key, x, y, ox = 0.5, oy = 1) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); box.add(i); return i; };
    P.awn = AWN.map(([a, b], i) => { const im = put(P.floor, 'star_awn' + i, (a + b) / 2, STREET - 3, 0.5, 0); im.setDisplaySize(b - a + 6, 22); im.sc = im.scaleX; im.dip = 0; return im; });
    P.arm = put(P.floor, 'star_arm_0', 534, 143); P.flags = [put(P.floor, 'star_flag_0', 84, 143, 0, 1), put(P.floor, 'star_flag_0', 24, 190, 0, 1)];
    P.lamps = LAMPS.map(([x, y]) => { const g = put(P.floor, 'star_lamp', x, y + 10, 0.5, 0.5).setBlendMode('ADD'), im = put(P.floor, 'star_lamp_b0', x, y - 9, 0.5, 0); return { x, y, im, g, dip: 0 }; });
    // small lanterns under the eaves
    P.small = [[92, 252], [188, 252], [270, 254], [372, 254], [454, 251], [552, 251], [190, 203], [254, 203], [386, 203], [448, 203], [84, 154], [142, 154], [280, 156], [360, 156], [122, 297], [196, 301], [292, 301], [364, 300], [452, 300], [520, 296], [44, 240], [600, 242]].map(([x, y], i) => { put(P.floor, 'star_lamp', x, y + 8, 0.5, 0.5).setBlendMode('ADD').setScale(0.55); const im = put(P.floor, 'star_lamp_s', x, y - 2, 0.5, 0); im.k = i * 1.7; return im; });
    P.cat = put(P.floor, 'star_cat_0', 336, 140); P.cat.x0 = 336;
    P.folk = [[566, 142, 'star_p0', 1], [505, 142, 'star_p0', 0], [18, 234, 'star_p2', 0], [622, 236, 'star_p1', 1], [609, 236, 'star_p3', 1]].map(([x, y, key, fl], i) => { const im = put(P.actors, key, x, y + 1).setFlipX(!!fl); im.sy = -10 + i; return { im, y: y + 1, i }; });
    P.beam = Array.from({ length: 9 }, () => { const d = S.add.image(0, 0, 'star_node').setVisible(false); P.fx.add(d); return d; });

    P.deck = mix(P.facts.items.map((_, i) => i), P.rnd);
    P.gold = Array.from({ length: 60 }, () => P.rnd() < 0.13);
    P.stars = {};                      // id -> star. An id is slot * 100 + how many fell there before.
    P.slots = SPOTS.map((s, i) => ({ i, n: 0, next: 0.2 + i * 0.35 }));
    let last = -1;
    P.runs = RUNS.map((t, i) => { let row = Math.floor(P.rnd() * 2); if (row === last) row = P.rnd() < 0.7 ? 1 - row : row; last = row; return { t, d: P.rnd() < 0.5 ? 1 : -1, y: [212, 166][row], i }; });
    P.players.forEach((p, i) => Object.assign(p, { x: [272, 296, 344, 368][i], pace: 0.8 + P.rnd() * 0.08, skill: 0.58 + P.rnd() * 0.18, right: 0, wrong: 0, dir: i < 2 ? 0 : 4, dbl: 1, on: PLATS[5], sq: 0, coy: 0, buf: 0, noT: 0, aim: 1, trail: 0 }));
    P.players.forEach(p => { p.y = surf(PLATS[5], p.x); });
    P.passText.setText(`0/${NEED}`);
    P.camX = 80; P.camY = 60; this.scroll(P);
  },

  // One constellation: its dim lines, the living figure behind them, its stars and its name.
  figure(P, name, i) {
    const S = P.S, c = S.add.container(FIG_X[i], FIG_Y), g = { i, c, lit: 0, alive: 0, pulse: 0 };
    for (let f = 0; f < 4; f++) figTex(S, i, f);
    c.add([g.halo = S.add.image(0, 0, 'star_aim').setTint(FIG_COL[i]).setAlpha(0), g.im = S.add.image(0, 0, `star_fig_${i}_0`).setAlpha(0.2), g.line = S.add.image(0, 0, lineTex(S, i)).setAlpha(0.7)]);
    g.nodes = NODES[i].at.map(([x, y]) => { const n = S.add.image(x - FIG_W / 2, y - FIG_H / 2, 'star_dim'); c.add(n); return n; });
    P.back.add(c);
    const t = P.text(0, -1, name, 14, CREAM), w = Math.ceil(t.width / 2) * 2 + 8; g.w = w; g.t = t;
    g.dark = S.add.image(0, 0, plate(S, w, 13, 'dark')); g.lit1 = S.add.image(0, 0, plate(S, w, 13, 'gold')).setVisible(false);
    g.sign = S.add.container(0, 53, [g.dark, g.lit1, t]); P.hud.add(g.sign);
    return g;
  },

  // ---------- running and jumping ----------
  move(P, p, dt) {
    for (const k of ['stun', 'cool', 'buf', 'coy', 'noT', 'skipT']) if (p[k] > 0) p[k] -= dt;
    const up = p.iy < 0, down = p.iy > 0;
    if (up && !p.wasUp) p.buf = BUFFER;
    if (down && !p.wasDown && p.on && !p.on.solid) { p.skip = p.on; p.skipT = 0.28; p.on = null; p.coy = 0; p.vy = 70; p.y += 1; }
    p.wasUp = up; p.wasDown = down;
    for (let left = dt; left > 0.0001; left -= 0.0125) this.slide(P, p, Math.min(left, 0.0125), up, down);      // short steps, so a slow computer falls through nothing
    if (p.ix && p.dash <= 0) p.dir = p.ix > 0 ? 0 : 4;
    p.air = !p.on; p.mv = !!p.on && Math.abs(p.vx) > 24;
    if (p.mv && Math.random() < dt * 8) P.puff(p.x - Math.sign(p.vx) * 5, p.y - 1, 0xb8c4f0, 1, 12, 'pt_px', 0.35, 0);
    if (P.t >= 0) this.stomp(P, p);
  },
  slide(P, p, dt, up, down) {
    const sp = RUN * (p.bot ? p.pace : 1) * (p.carry != null ? 0.95 : 1), ix = p.stun > 0 ? 0 : p.ix, g = p.on;
    if (p.dash > 0) { p.dash -= dt; p.vx = (p.dir === 0 ? 1 : -1) * 285; if (!g) p.vy = 0; P.shoves(p); }
    else { const k = p.stun > 0 ? 2.2 : g ? (ix ? 17 : 21) : ix ? 10 : 4; p.vx += (ix * sp - p.vx) * (1 - Math.exp(-k * dt)); }
    // jump: from the roof, just after leaving it, or a second one in the air
    if (p.buf > 0 && p.stun <= 0) {
      if (p.on || p.coy > 0) { this.leap(P, p, JUMP); p.dbl = 1; }
      else if (p.dbl > 0 && !(p.vy > 0 && this.floorIn(p, 14))) { this.leap(P, p, JUMP2); p.dbl = 0; p.spin = 0.28; P.puff(p.x, p.y, 0x9ed0ff, 7, 46, 'pt_star', 0.4, 0); }
    }
    const ox = p.x, oy = p.y;
    p.x = clamp(p.x + p.vx * dt, 9, WW - 9);
    if (p.on) {
      if (p.x < p.on.a - 3 || p.x > p.on.b + 3) { p.on = null; p.coy = COYOTE; p.vy = 0; } else p.y = surf(p.on, p.x);
      return;
    }
    if (p.dash > 0) return;
    const cut = p.vy < 0 && !up && !p.flung ? 2.5 : 1, hang = up && Math.abs(p.vy) < 45 ? 0.6 : 1;
    p.vy = Math.min(down ? 430 : 345, p.vy + GRAV * (p.vy > 0 ? 1.22 : cut) * hang * (down && p.vy > -60 ? 1.6 : 1) * dt); p.y += p.vy * dt;
    if (p.vy >= 0) p.flung = false;
    if (p.vy < -70) return;
    for (const q of PLATS) {
      if (p.x < q.a - 4 || p.x > q.b + 4 || (q === p.skip && p.skipT > 0)) continue;
      const s = surf(q, p.x), was = surf(q, ox);
      if ((p.vy >= 0 && oy <= was + 2 && p.y >= s) || (oy > was && p.y >= s && p.y - s < 7 && p.vy < 60 && !down)) { this.land(P, p, q, s); return; }      // the second half lifts you over a ledge you missed by a hair
    }
    if (p.vy <= 0) return;
    for (const l of P.lamps) if (Math.abs(p.x - l.x) < 21 && oy <= l.y + 2 && p.y >= l.y) { this.boing(P, p, l, 405); return; }
    if (p.y >= STREET) { const i = AWN.findIndex(([a, b]) => p.x > a - 8 && p.x < b + 8); p.y = STREET; this.boing(P, p, P.awn[Math.max(0, i)], 435); }
  },
  floorIn(p, h) { return PLATS.some(q => p.x > q.a && p.x < q.b && surf(q, p.x) >= p.y - 1 && surf(q, p.x) - p.y < h); },
  leap(P, p, v) { p.vy = -v; p.on = null; p.coy = 0; p.buf = 0; p.sq = -0.24; p.flung = false; P.puff(p.x, p.y, 0xc8d0f8, 4, 26, 'pt_puff', 0.3, 0); if (p.me) sfx.play('tick'); },
  land(P, p, q, s) { const v = p.vy; p.on = q; p.y = s; p.vy = 0; p.dbl = 1; p.flung = false; if (v > 90) { p.sq = Math.min(0.32, v / 1050); P.puff(p.x - 5, s, 0xc8d0f8, 2, 24, 'pt_puff', 0.3, 0); P.puff(p.x + 5, s, 0xc8d0f8, 2, 24, 'pt_puff', 0.3, 0); } },
  boing(P, p, thing, v) { p.vy = -v; p.dbl = 1; p.flung = true; p.on = null; p.sq = -0.3; if (p.stun > 0.2) p.stun = 0.2; thing.dip = 1; P.puff(p.x, p.y, 0xffd9a0, 6, 50, 'pt_star', 0.4, 0); if (p.me) sfx.play('pickup'); },
  // come down on a rival's head: you bounce, they see stars
  stomp(P, p) {
    if (p.on || p.vy < 60 || p.stun > 0) return;
    for (const o of P.players) {
      if (o === p || o.gone || o.safe > P.t || Math.abs(o.x - p.x) > 13 || p.y < o.y - 34 || p.y > o.y - 17) continue;
      p.vy = -300; p.dbl = 1; p.flung = true; p.sq = -0.25; P.puff(p.x, p.y, 0xfff2b0, 6, 70, 'pt_star', 0.35, 0); if (p.me) sfx.play('hit');
      if (P.owns(o)) P.hit(o, p.x < o.x ? 0.4 : -0.4, 0, 230); else { P.tell(p, 'hit', o.id, p.x < o.x ? 0.4 : -0.4, 0); o.safe = P.t + 0.6; }
      return;
    }
  },
  onHit(P, p) {
    p.vx = p.kx * 1.05; p.vy = -190; p.kx = p.ky = 0; p.on = null; p.coy = 0; p.flung = true; p.stun = 0.5; p.safe = P.t + 1.3;
    if (p.carry == null) return;
    const c = P.stars[p.carry]; p.carry = null; if (!c) return;
    const x = Math.round(p.x + Math.sign(p.vx || 1) * -14), y = Math.round(p.y);
    P.tell(p, 'drop', c.id, x, y); this.loose(P, c, x, y - 34, -170); p.noT = 0.9; if (p.me) P.float(p.x, p.y - 40, 'Dropped it!', CREAM, 13);
  },

  // ---------- the stars ----------
  spawn(P, sl) {
    const S = P.S, id = sl.i * 100 + sl.n, item = P.facts.items[P.deck[(sl.i + sl.n * SPOTS.length) % P.deck.length]], big = P.gold[(sl.i * 7 + sl.n * 11) % 60], [x, k] = SPOTS[sl.i][(sl.n + sl.i) % 3];
    const c = { id, item, big, x, y: surf(PLATS[k], x) - 330, ty: surf(PLATS[k], x), tx: x, vy: 300, st: 'fall', slot: sl, node: k };
    c.tail = S.add.image(x, 0, 'star_tail').setOrigin(0.5, 1).setBlendMode('ADD'); c.glow = S.add.image(x, 0, big ? 'star_glow1' : 'star_glow').setBlendMode('ADD'); c.im = S.add.image(x, 0, big ? 'star_s1' : 'star_s0');
    P.fx.add([c.tail, c.glow, c.im]); P.stars[id] = c; sl.cur = id;
    return c;
  },
  // a friend's message can name a star this computer has not dropped yet
  find(P, id) {
    if (P.stars[id]) return P.stars[id];
    const sl = P.slots[Math.floor(id / 100)], n = id % 100; if (!sl || n < sl.n || sl.cur === id) return null;
    if (sl.cur != null && P.stars[sl.cur]) { P.stars[sl.cur].slot = null; } sl.n = n; return this.spawn(P, sl);
  },
  taken(P, c) { if (c.slot && c.slot.cur === c.id) { c.slot.cur = null; c.slot.n++; c.slot.next = P.t + (P.rush ? 0.3 : 1); } c.slot = null; },
  gone(P, c) { this.taken(P, c); c.im.destroy(); c.glow.destroy(); c.tail.destroy(); delete P.stars[c.id]; for (const p of P.players) if (p.carry === c.id) p.carry = null; },
  loose(P, c, x, y, vy) { this.taken(P, c); const [tx, ty, node] = below(x, y); Object.assign(c, { st: 'fall', x, y, tx, ty, node, vy, by: null }); c.im.setScale(1); },

  step(P, dt) {
    const left = TIME - P.t, me = P.me;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < SHOWER ? 0xff6a5a : 0xffd75e);
    if (left < SHOWER && !P.rush) { P.rush = true; P.shout('Star shower! Double points', GOLD, 118, 12); sfx.play('alarm'); }
    for (const s of P.slots) if (s.cur == null && P.t > s.next && left > 2) this.spawn(P, s);
    for (const id in P.stars) this.star(P, P.stars[id], dt);
    // two people cannot hold one star: whoever had it first keeps it
    for (const p of P.players) for (const q of P.players) if (p !== q && p.carry != null && p.carry === q.carry && P.owns(p) && (p.got > q.got || (p.got === q.got && p.id > q.id))) { p.carry = null; if (p.me) P.float(p.x, p.y - 40, 'Too slow!', CREAM); }
    for (const p of P.players) p.aim = this.under(p);
    const held = me.carry != null ? P.stars[me.carry] : null, high = me.y < REACH;
    if (held && P.said1 !== held.id) { P.said1 = held.id; P.hold = Math.min(P.hold || 0, P.t + 0.8); } if (!held) P.said1 = null;
    if (P.t > (P.hold || 0)) {
      if (held) P.ask(held.item.t, (high ? 'SPACE: ' : 'Climb to: ') + P.facts.bins[me.aim] + (high ? '!' : '?'), high ? GOLD : '#b8c8ff', true);
      else P.ask(P.rush ? 'Star shower! Double points' : 'Catch a falling star', 'Then launch it where it belongs', P.rush ? GOLD : CREAM);
    }
    this.fire(P, dt);
    if (P.rowT !== me.right - me.wrong) { P.rowT = me.right - me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },
  // whose sky somebody is under. A little stickiness at the borders, so it does not flicker.
  under(p) { const a = p.aim, x = p.x; if (a === 0) return x < SPLIT[0] + 8 ? 0 : x < SPLIT[1] ? 1 : 2; if (a === 2) return x > SPLIT[1] - 8 ? 2 : x > SPLIT[0] ? 1 : 0; return x < SPLIT[0] - 8 ? 0 : x > SPLIT[1] + 8 ? 2 : 1; },

  star(P, c, dt) {
    const who = P.players.find(p => p.carry === c.id && !p.gone);
    if (who) { c.st = 'held'; const k = Math.min(1, dt * 22), hy = who.y - 43 + Math.sin(P.t * 5) * 1.5; c.x += (who.x - c.x) * k; c.y += (hy - c.y) * k; }
    else if (c.st === 'held') this.loose(P, c, c.x, c.y + 30, -80);
    if (c.st === 'fall') {
      c.vy = Math.min(330, c.vy + 640 * dt); c.y += c.vy * dt; c.x += (c.tx - c.x) * Math.min(1, dt * 5);
      if (c.y > c.ty - 11 && c.vy > 0) {
        c.y = c.ty - 11; P.puff(c.x, c.ty, c.big ? 0xffe08a : 0xc4ecff, c.vy > 150 ? 8 : 3, 60, 'pt_star', 0.45, 60);
        if (c.vy < 95) { c.st = 'rest'; c.at = P.t; } else c.vy *= -0.62;
      }
    } else if (c.st === 'rest') { c.y = c.ty - 13 - Math.sin((P.t - c.at) * 3.4) * 3; c.x = c.tx; }
    else if (c.st === 'fly') {
      const f = P.figs[c.to], k = c.k = Math.min(1, c.k + dt / 0.62), e = k * k * (3 - 2 * k), n = NODES[c.to].at[Math.min(f.lit, NODES[c.to].at.length - 1)];
      const tx = f.c.x + n[0] - FIG_W / 2 + P.camX, ty = f.c.y + n[1] - FIG_H / 2 + P.camY;      // the figures hang on the screen, not in the city
      c.x = c.x0 + (tx - c.x0) * e; c.y = c.y0 + (ty - c.y0) * e - Math.sin(k * Math.PI) * 14;
      P.puff(c.x, c.y, c.big ? 0xffd75e : 0xc4ecff, 1, 18, 'pt_star', 0.45, 30);
      if (k >= 1) { this.arrive(P, c, tx, ty); return; }
    }
    const fast = c.st === 'fall' && c.vy > 200;
    c.im.setPosition(snap(c.x, 1), snap(c.y, 1)).setAngle(c.st === 'fly' ? P.t * 700 % 360 : Math.sin(P.t * 3 + c.id) * 9);
    c.glow.setPosition(c.x, c.y).setAlpha((c.st === 'held' ? 0.7 : 0.9) + 0.25 * Math.sin(P.t * 6 + c.id)); c.tail.setPosition(c.x, c.y).setVisible(fast);
    if (c.big && Math.random() < dt * 9) P.puff(c.x, c.y, 0xffe9a0, 1, 26, 'pt_star', 0.5, 20);
  },
  // where a launch ends. Every computer works this out alike; only the owner keeps the score.
  arrive(P, c, x, y) {
    const p = c.by, f = P.figs[c.to], ok = c.item.b === c.to;
    if (ok) {
      p.streak++;
      const got = ((c.big ? 30 : 10) + Math.min(10, (p.streak - 1) * 2)) * (P.rush ? 2 : 1), full = f.lit + 1 >= f.nodes.length;
      f.lit++; f.pulse = 1;
      if (P.owns(p)) { p.right++; p.pts = p.right - p.wrong; p.score += got + (full ? 20 : 0); }
      P.puff(x, y, 0xffffff, 14, 90, 'pt_star', 0.7, 0); P.float(x, y + 14, '+' + got, p.me ? GOLD : CREAM, p.me ? 16 : 13);
      this.gone(P, c); if (full) this.awake(P, f, p);
      if (p.me) { sfx.play(c.big || full ? 'treasure' : 'ok'); this.why(P, 'Yes! ' + P.facts.bins[c.to], c.item.why, GOOD); }
      return;
    }
    p.streak = 0; f.no = 0.6; p.told = c.id; p.forId = null;
    const lost = 10 * (P.rush ? 2 : 1), px = p.x, py = p.y;
    if (P.owns(p)) { p.wrong++; p.pts = p.right - p.wrong; p.score = Math.max(0, p.score - lost); }
    P.puff(x, y, 0xff7a6a, 16, 110, 'pt_puff', 0.6, 0); if (p.me) P.float(x, y + 14, '-' + lost, BAD);
    // the star comes straight back at whoever threw it
    for (let i = 1; i < 12; i++) P.puff(x + (px - x) * i / 12, y + (py - 20 - y) * i / 12, 0xff9a7a, 1, 12, 'pt_star', 0.25 + i * 0.03, 0);
    this.loose(P, c, c.x0, c.y0 + 30, -150);
    if (P.owns(p)) { p.safe = 0; P.hit(p, x < px ? 0.55 : -0.55, 0, 230); p.stun = 0.8; p.noT = 2.4; }
    if (p.me) { sfx.play('explode'); P.shake(0.35); this.why(P, 'No. It is: ' + P.facts.bins[c.item.b], c.item.why, BAD); P.remember(c.item.why); }
  },
  why(P, small, s, col) { P.ask(small, s || '', col); P.hold = P.t + clamp(1.5 + (s || '').length * 0.03, 2.4, 4); },
  // a finished constellation comes to life, and the city cheers
  awake(P, f, p) {
    f.alive = 3.6; f.lit = 0; P.party = 3.4; P.figBy = p;
    P.float(f.c.x + P.camX, f.c.y + P.camY + 34, (p.me ? 'You finished it!' : p.name + ' finished it!') + ' +20', GOLD, 14);
  },

  act(P, p) {
    if (p.stun > 0) return;
    if (p.carry == null) { P.shove(p); if (p.dash > 0) { p.sq = 0.1; if (!p.on) p.vy = 0; } return; }
    const c = P.stars[p.carry]; if (!c) { p.carry = null; return; }
    if (p.y >= REACH) { if (p.me && !(p.nag > P.t)) { p.nag = P.t + 0.8; P.float(p.x, p.y - 52, 'Climb higher!', CREAM, 14); sfx.play('bad'); } return; }
    p.carry = null; p.aim = this.under(p); P.tell(p, 'up', c.id, p.aim, Math.round(p.x), Math.round(p.y - 42)); this.launch(P, p, c, p.aim, p.x, p.y - 42);
    if (p.on) p.sq = 0.2; if (p.me) sfx.play('whoosh');
  },
  launch(P, p, c, to, x, y) { this.taken(P, c); Object.assign(c, { st: 'fly', by: p, to, x0: x, y0: y, x, y, k: 0 }); for (const q of P.players) if (q.carry === c.id) q.carry = null; P.puff(x, y, 0xffffff, 8, 70, 'pt_star', 0.4, 0); },
  key(P, c) { if ((c === 'ArrowUp' || c === 'KeyW') && P.me) P.me.buf = BUFFER; return false; },      // so a very quick tap still counts

  event(P, p, type, a) {
    const c = this.find(P, a[0]); if (!c || c.st === 'fly') return;
    if (type === 'up') this.launch(P, p, c, a[1], a[2], a[3]);
    else if (type === 'drop') { if (p.carry === c.id) p.carry = null; this.loose(P, c, a[1], a[2] - 34, -170); p.lost = c.id; p.lostT = P.t + 0.6; }
  },
  pack(p) { return [p.carry ?? -1, p.got || 0, p.on ? 0 : 1, p.stun > 0 ? 1 : 0]; },
  unpack(P, p, a) {
    p.got = a[1]; p.air = !!a[2]; p.dizzy = !!a[3];
    const id = a[0] < 0 ? null : a[0]; if (id === p.carry) return;
    if (id != null && id === p.lost && P.t < p.lostT) return;
    const c = id != null && this.find(P, id);
    p.carry = c && c.st !== 'fly' ? id : null; if (c && p.carry === id) this.taken(P, c);
  },

  // touch a star and it is yours
  mine(P, p) {
    if (p.carry != null || p.stun > 0 || p.noT > 0) return;
    for (const id in P.stars) {
      const c = P.stars[id]; if ((c.st !== 'fall' && c.st !== 'rest') || Math.abs(c.x - p.x) > 16 || c.y > p.y + 6 || c.y < p.y - 44) continue;
      p.carry = c.id; p.got = +P.t.toFixed(2); this.taken(P, c); P.puff(c.x, c.y, c.big ? 0xffe08a : 0xc4ecff, 9, 70, 'pt_star', 0.45, 0); if (p.me) sfx.play('select'); return;
    }
  },

  // ---------- the fire dragon ----------
  // A paper dragon full of rockets crosses one row of roofs. A glowing lane shows which row, well before.
  fire(P, dt) {
    const S = P.S;
    for (const r of P.runs) {
      const k = P.t - r.t; if (k < -WARN || r.done) continue;
      if (!r.told) {
        r.told = true; sfx.play('alarm'); P.shout('Fire dragon!', '#ff9a5a', 118, 12);
        r.lane = S.add.tileSprite(0, r.y, WW, 36, 'star_lane').setOrigin(0, 0.5).setAlpha(0); P.shadows.add(r.lane); if (r.d < 0) r.lane.setFlipX(true);
        r.bits = Array.from({ length: SEGS }, (_, i) => { const im = S.add.image(-99, r.y, i === 0 ? 'star_drag_h0' : i === SEGS - 1 ? 'star_drag_t' : 'star_drag_b').setFlipX(r.d < 0); return im; });
        r.glows = [0, 3, 6].map(() => S.add.image(-99, r.y, 'star_glow1').setBlendMode('ADD').setScale(2)); P.fx.add([...r.glows, ...r.bits.slice().reverse()]);
      }
      const hx = r.d > 0 ? k * FIRE_V - 40 : WW + 40 - k * FIRE_V, end = k * FIRE_V > WW + 260;
      r.lane.setAlpha(end ? 0 : Math.min(1, (k + WARN) * 3) * (k < 0 ? 0.8 + 0.2 * Math.sin(P.t * 14) : 0.35)); r.lane.tilePositionX -= dt * 90;
      if (end) { r.done = true; for (const o of [r.lane, ...r.bits, ...r.glows]) o.destroy(); continue; }
      if (k < 0) { if (Math.random() < dt * 30) P.puff(r.d > 0 ? P.camX + 4 : P.camX + 476, r.y + (Math.random() - 0.5) * 26, 0xffa04a, 1, 60, 'pt_star', 0.6, 0); continue; }
      r.bits.forEach((im, i) => { const x = hx - r.d * (i ? 14 + i * 17 : 0), y = r.y + Math.sin(P.t * 9 - i * 0.75) * (4 + i * 0.4); im.setPosition(snap(x, 1), snap(y, 1)).setAngle(i ? Math.cos(P.t * 9 - i * 0.75) * 9 : 0); if (i % 3 === 0 && r.glows[i / 3]) r.glows[i / 3].setPosition(x, y); });
      r.bits[0].setTexture('star_drag_h' + Math.floor(P.t * 7) % 2);
      const tx = hx - r.d * 165; if (Math.random() < dt * 60) P.puff(tx, r.y + (Math.random() - 0.5) * 10, Math.random() < 0.5 ? 0xffd75e : 0xff7a3a, 1, 60, 'pt_star', 0.7, 60);
      if (k * FIRE_V > 0 && Math.abs(hx - P.camX - 240) < 300) P.shake(0.05);
      for (const p of P.players) {
        if (!P.owns(p) || p.safe > P.t) continue;
        const back = (hx - p.x) * r.d; if (back < -20 || back > 150 || p.y - 4 < r.y - 13 || p.y - 24 > r.y + 13) continue;      // kinder than it looks: a hop over it counts
        P.hit(p, r.d, 0, 250); p.stun = 0.75; P.puff(p.x, p.y - 14, 0xffa04a, 14, 110, 'pt_star', 0.6, 40);
      }
    }
  },

  // ---------- pictures ----------
  scroll(P) {
    const cx = P.camX, cy = P.camY;
    P.far.setPosition(-snap(cx * 0.16, 1), FAR.y - snap(cy * 0.22, 1)); P.mid.setPosition(-snap(cx * 0.36, 1), MID.y - snap(cy * 0.42, 1));
    P.figs.forEach((f, i) => { f.c.x = FIG_X[i] - cx * 0.5; f.sign.x = snap(clamp(f.c.x, f.w / 2 + 5, 475 - f.w / 2), 1); });
  },
  draw(P, dt) {
    const me = P.me, t = P.t + 9, k = 1 - Math.exp(-dt * 5.5);
    P.look = (P.look || 0) + (clamp(me.vx * 0.22, -30, 30) - (P.look || 0)) * Math.min(1, dt * 2.5);
    P.camX += (clamp(me.x - 240 + P.look, 0, WW - 480) - P.camX) * k; P.camY += (clamp(me.y - 186, 0, WH - 270) - P.camY) * k * 0.8;
    this.scroll(P);
    // people: squash, stretch, a spin in the air, and a shadow on whatever is below
    for (const p of P.players) {
      if (p.gone) continue;
      p.sq = (p.sq || 0) * Math.exp(-dt * 11); if (Math.abs(p.sq) < 0.01) p.sq = 0;
      p.img.setScale(1 + p.sq * 0.7, 1 - p.sq);
      if (p.spin > 0) p.spin -= dt;
      const dizzy = p.stun > 0 || p.dizzy;
      if (p.sheet && !(p.stun > 0)) { if (p.dizzy) p.img.setFrame(heroFrame(Math.floor(t * 16) % 8, 0)); else if (p.air) p.img.setFrame(heroFrame(p.spin > 0 ? (p.dir + Math.floor(p.spin * 28)) % 8 : p.dir, p.vy < 40 || !P.owns(p) ? 130 : 390)); }
      const u = p.on || !p.air ? p.y : below(p.x, p.y)[1], far = clamp((u - p.y) / 90, 0, 1); p.sh.setPosition(snap(p.x, 1), snap(u, 1)).setScale(0.9 - far * 0.4).setAlpha(1 - far * 0.5);
      if (p.air && p.dash > 0) P.puff(p.x, p.y - 12, 0xc4ecff, 1, 10, 'pt_star', 0.25, 0); if (dizzy && Math.random() < dt * 14) P.puff(p.x + (Math.random() - 0.5) * 16, p.y - 32, 0xffe08a, 1, 20, 'pt_star', 0.4, 0);
    }
    if (me.mark && me.carry != null) me.mark.setVisible(false);
    // constellations
    const held = me.carry != null && P.phase === 'play', high = me.y < REACH;
    P.figs.forEach((f, i) => {
      const on = held && me.aim === i; f.pulse = Math.max(0, f.pulse - dt * 2); f.alive = Math.max(0, f.alive - dt); f.no = Math.max(0, (f.no || 0) - dt);
      const live = f.alive > 0, a = Math.min(1, f.alive * 1.6);
      f.im.setTexture(`star_fig_${i}_${live ? Math.floor(t * (i === 0 ? 11 : 7)) % 4 : 0}`).setAlpha(live ? 0.25 + a * 0.75 : 0.34 + f.lit * 0.05 + (on ? 0.1 : 0) + f.pulse * 0.4).setTint(f.no > 0 ? 0xff8a7a : 0xffffff);
      f.im.setPosition(0, live ? Math.sin(t * 6) * 2.5 * a : 0); f.c.setScale(1 + (live ? 0.1 * a : 0) + f.pulse * 0.05); f.c.y = FIG_Y + (f.no > 0 ? Math.sin(t * 60) * 2 : 0); f.line.setVisible(!live);
      f.halo.setAlpha(f.halo.alpha + ((live ? 1 : on ? (high ? 0.95 : 0.55) + 0.15 * Math.sin(t * 6) : 0.12) - f.halo.alpha) * Math.min(1, dt * 8)).setTint(FIG_COL[i]);
      f.nodes.forEach((n, j) => { const lit = live || j < f.lit; if (n.lit !== lit) { n.lit = lit; n.setTexture(lit ? 'star_node' : 'star_dim'); } n.setScale(lit ? 0.9 + 0.22 * Math.sin(t * 5 + j * 2) : 1).setTint(lit ? 0xffffff : FIG_COL[i]); });
      if (f.on !== on) { f.on = on; f.lit1.setVisible(on); f.dark.setVisible(!on); f.t.setColor(on ? INK : CREAM); }
      if (live && Math.random() < dt * 26) P.puff(f.c.x + P.camX + (Math.random() - 0.5) * 100, f.c.y + P.camY + (Math.random() - 0.5) * 50, FIG_COL[i], 1, 30, 'pt_star', 0.7, 20);
    });
    // the line of light from a held star to the sky above
    const c = held && P.stars[me.carry], f = P.figs[me.aim];
    P.beam.forEach((d, i) => { d.setVisible(!!c && high); if (!c) return; const q = ((i + t * 3.2) % 9) / 9, x = f.c.x + P.camX, y = f.c.y + P.camY + 14; d.setPosition(c.x + (x - c.x) * q, c.y - 8 + (y - c.y + 8) * q).setAlpha(Math.sin(q * Math.PI) * 0.9).setScale(0.55).setTint(FIG_COL[me.aim]); });
    // the city itself
    P.arm.setTexture('star_arm_' + Math.floor(t * 4) % 6); P.flags.forEach((q, i) => q.setTexture('star_flag_' + Math.floor(t * 7 + i) % 4));
    for (const l of P.lamps) { l.dip = Math.max(0, l.dip - dt * 2.6); const y = l.dip ? Math.sin(l.dip * 9) * 7 * l.dip : Math.sin(t * 2 + l.x); l.im.setY(l.y - 9 + y).setTexture(l.dip > 0.3 ? 'star_lamp_b1' : 'star_lamp_b0'); l.g.setAlpha(0.9 + l.dip + Math.sin(t * 9 + l.x) * 0.1).setScale(1 + l.dip * 0.6); }
    P.awn.forEach(a => { a.dip = Math.max(0, a.dip - dt * 2.8); a.setY(STREET - 3 + Math.sin(a.dip * 8) * 5 * a.dip); a.scaleY = 1 + Math.sin(a.dip * 8) * 0.35 * a.dip; });
    P.small.forEach(l => l.setAngle(Math.sin(t * 1.6 + l.k) * 5));
    const near = P.players.some(p => !p.gone && Math.abs(p.x - P.cat.x) < 34 && Math.abs(p.y - 139) < 26); P.cat.awake = near ? 1.5 : Math.max(0, (P.cat.awake || 0) - dt); P.cat.setTexture(P.cat.awake > 0 ? 'star_cat_1' : 'star_cat_0');
    P.party = Math.max(0, (P.party || 0) - dt); for (const q of P.folk) q.im.setY(q.y - (P.party ? Math.abs(Math.sin(t * 8 + q.i)) * 7 : Math.sin(t * 2 + q.i * 2) > 0.7 ? 1 : 0));
    if (P.party && Math.random() < dt * 4) { const x = P.camX + 40 + Math.random() * 400, y = P.camY + 60 + Math.random() * 70, col = [0xffd75e, 0xff7a8a, 0x8af0d0, 0x9ed0ff][Math.floor(Math.random() * 4)]; P.puff(x, y, col, 16, 95, 'pt_star', 0.9, 40); P.puff(x, y, 0xffffff, 6, 45, 'pt_px', 0.6, 40); }
    if (Math.random() < dt * 5) P.puff(P.camX + Math.random() * 480, 300 + Math.random() * 30, 0xffb060, 1, 8, 'pt_px', 2.2, -14);      // sparks from the street
  },

  // ---------- rivals ----------
  bot(P, p, dt) {
    if (p.wait > 0) { p.wait -= dt; if (!p.on) [p.ix, p.iy] = nav(p, p.x, p.to ?? 5); return; }
    // jump the fire dragon, most of the time
    for (const r of P.runs) if (r.told && !r.done && P.t > r.t) { const hx = r.d > 0 ? (P.t - r.t) * FIRE_V - 40 : WW + 40 - (P.t - r.t) * FIRE_V, ahead = (p.x - hx) * r.d; if (ahead > 0 && ahead < 70 && Math.abs(p.y - 20 - r.y) < 26) { if (p.duck !== r.i) { p.duck = r.i; p.brave = Math.random() < 0.55; } if (p.brave && p.on) { p.iy = p.wasUp ? 0 : -1; return; } } }
    if (p.carry != null) {
      const c = P.stars[p.carry]; if (!c) { p.carry = null; return; }
      if (p.forId !== c.id) { p.forId = c.id; p.wait = 1.1 + Math.random() * 1.7; p.to3 = p.told === c.id || Math.random() < p.skill ? c.item.b : Math.floor(Math.random() * 3); p.gx = [-22, 0, 22][Math.floor(Math.random() * 3)]; return; }
      const g = PLATS[HIGH[p.to3]], x = (g.a + g.b) / 2 + p.gx;
      if (p.y < REACH - 4 && this.under(p) === p.to3 && (p.on || p.vy > -60)) { this.act(P, p); p.wait = 0.5 + Math.random() * 1; return; }
      [p.ix, p.iy] = nav(p, x, g.i); return;
    }
    if (p.hunt && (p.hunt.carry == null || P.t > p.huntTill)) p.hunt = null;
    if (!p.hunt && p.cool <= 0 && Math.random() < dt * 0.1) { const v = P.players.filter(o => o !== p && !o.gone && o.carry != null && Math.abs(o.x - p.x) < 110 && Math.abs(o.y - p.y) < 60); if (v.length) { p.hunt = v[Math.floor(Math.random() * v.length)]; p.huntTill = P.t + 2.5; } }
    if (p.hunt) {
      const o = p.hunt, dx = o.x - p.x; [p.ix, p.iy] = nav(p, o.x, below(o.x, o.y - 4)[2]);
      if (Math.abs(dx) < 34 && Math.abs(o.y - p.y) < 12) { p.dir = dx > 0 ? 0 : 4; P.shove(p); p.hunt = null; p.wait = 0.4; }
      return;
    }
    let c = P.stars[p.want];
    if (!c || (c.st !== 'fall' && c.st !== 'rest')) {
      const taken = P.players.filter(o => o !== p && o.bot).map(o => o.want), at = p.on ? p.on.i : below(p.x, p.y)[2], far = q => NEXT.d[at][q.node] * 60 + Math.abs(q.tx - p.x);
      c = Object.values(P.stars).filter(q => (q.st === 'fall' || q.st === 'rest') && !taken.includes(q.id)).sort((a, b) => far(a) - far(b))[Math.random() < 0.3 ? 1 : 0];
      p.want = c ? c.id : null; if (!c) return;
    }
    [p.ix, p.iy] = nav(p, c.tx, c.node);
  },

  over(P) { return P.t >= TIME; },
  passed(P, p) { return p.right - p.wrong >= NEED; },
  stars(P, p) { return p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1; },
};
