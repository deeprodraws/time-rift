// Two Camps (chapter 1). Painted stones lie in a valley. Read one, decide who it
// tells about, and carry it up to the hunters' fire or the farmers' grain store.
// The rules of carrying, throwing and stealing are those of Crate Clash (haul.js);
// this file adds a real place: two levels, stairs, a river, and wild cattle.
// No words lie on the map: the stone you are at is read out on the plank.
import { haul } from './haul.js';
import { GOLD, GOOD, CREAM, INK, vec } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { landTex, waterTex, propTex, stoneTex, MARKS, EDGE, BASE, CLIFF, STAIRS, STAIR_W, RIVER, RIVER_W, BRIDGE, STONES, FIRE, STORE, WATER_X, WATER_Y } from './camps-art.js';

const TIME = 90, NEED = 6, LOW = 246;
const SLOTS = [[188, 146], [292, 146], [90, 206], [196, 238], [284, 240], [392, 206], [148, 208], [334, 206]];
const RUNS = [22, 46, 70], WARN = 2.2, BULL_V = 205;          // when the cattle come
const SOLID = [[...FIRE, 17, 7], [STORE[0], STORE[1] - 2, 18, 8], [14, 236, 9, 6], [466, 238, 9, 6], [316, 236, 15, 7]];   // x, y, half width, half height
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- the lie of the land ----------
const onStairs = (x, y) => STAIRS.some((s, i) => Math.abs(x - s) < STAIR_W && y > EDGE(s) - 7 && y < BASE(s) + 8);
const upper = (x, y) => y < EDGE(x) - 1;
const wet = (x, y) => !upper(x, y) && !(x > BRIDGE.x0 && x < BRIDGE.x1 && y > BRIDGE.y0 && y < BRIDGE.y1 + 2) && !(y > STONES.y0 && y < STONES.y1) && (Math.hypot((x - 240) / 34, (y - 124) / 9) < 1 || Math.abs(x - RIVER(y)) < RIVER_W(y) - 2);
export function free(x, y) {
  if (x < 9 || x > 471 || y > LOW) return false;
  for (const [a, b, w, h] of SOLID) if (Math.abs(x - a) < w && Math.abs(y - b) < h) return false;
  if (onStairs(x, y)) return true;
  if (upper(x, y)) return y > 103;
  return y > BASE(x) + 4;
}
// the nearest spot somebody can stand on
const nearFree = (x, y) => { for (let r = 0; r < 60; r += 4) for (let a = 0; a < 6.28; a += 0.5) { const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (free(u, v) && !wet(u, v)) return [u, v]; } return [240, 200]; };

// Ways for rivals: how many steps each 6-pixel square is from a goal, filled outward from it.
const G = 6, GW = 80, GH = 45, fields = {};
let open = null;
function field(tx, ty) {
  if (!open) { open = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * G + 3, y = j * G + 3; open[j * GW + i] = !wet(x, y) && [[-2, -2], [2, -2], [-2, 2], [2, 2]].every(([u, v]) => free(x + u, y + v)) ? 1 : 0; } }
  [tx, ty] = nearFree(tx, ty);
  let c = Math.floor(ty / G) * GW + Math.floor(tx / G);
  if (!open[c]) { let b = 1e9; for (let q = 0; q < open.length; q++) if (open[q]) { const e = Math.hypot(q % GW - tx / G, Math.floor(q / GW) - ty / G); if (e < b) { b = e; c = q; } } }
  if (fields[c]) return fields[c];
  const f = new Uint16Array(GW * GH).fill(9999), q = [c]; f[c] = 0;
  for (let h = 0; h < q.length; h++) { const a = q[h], x = a % GW; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (x + dx < 0 || x + dx >= GW) continue; const b = a + dx + dy * GW; if (b >= 0 && b < f.length && open[b] && f[b] === 9999) { const up = upper((b % GW) * G + 3, Math.floor(b / GW) * G + 3), ua = upper(x * G + 3, Math.floor(a / GW) * G + 3); if (up !== ua && !onStairs(x * G + 3, Math.floor(a / GW) * G + 3) && !onStairs((b % GW) * G + 3, Math.floor(b / GW) * G + 3)) continue; f[b] = f[a] + 1; q.push(b); } } }
  return (fields[c] = f);
}
// which way to walk from here to there
export function way(x, y, tx, ty) {
  const d = Math.hypot(tx - x, ty - y); if (d < 9) return d < 2 ? [0, 0] : [(tx - x) / d, (ty - y) / d];
  const f = field(tx, ty), i = Math.floor(x / G), j = Math.floor(y / G), at = (a, c) => (a < 0 || c < 0 || a >= GW || c >= GH ? 9999 : f[c * GW + a]), here = at(i, j);
  let b = here === 9999 ? 9998 : here, u = 0, v = 0;
  for (const [w, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    if (w && q && here !== 9999 && (at(i + w, j) === 9999 || at(i, j + q) === 9999)) continue;      // no cutting corners
    const k = at(i + w, j + q); if (k < b) { b = k; u = (i + w) * G + 3 - x; v = (j + q) * G + 3 - y; }
  }
  if (!u && !v) { if (here !== 9999) return [(tx - x) / d, (ty - y) / d]; const [m, n] = nearFree(x, y); u = m - x; v = n - y; if (Math.hypot(u, v) < 1) { u = i * G + 3 + 9 * Math.sign(tx - x) - x; v = 0; } }
  const m = Math.hypot(u, v) || 1; return [u / m, v / m];
}

export const camps = {
  ...haul,
  id: 'camps', name: 'Two Camps', line: 'Carry each stone to the camp it tells about',
  how: [['Arrows', 'Run to a painted stone. Its words show up top'], ['SPACE', 'Pick it up. Climb to a camp and throw it in'], ['No stone?', 'SPACE shoves. Rivals drop what they hold']],
  goal: { text: `${NEED} more right than wrong` },
  speed: 122, quietNames: true, way,
  sky: S => { propTex(S); return landTex(S); },

  build(P) {
    const S = P.S, bins = P.facts.bins, img = (key, x, y, ox = 0.5, oy = 1) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); i.sy = y; return i; }, stand = (key, x, y, off = 0) => { const i = img(key, x, y); i.sy = y - off; P.actors.add(i); return i; };
    P.floor.add(S.add.image(0, 0, landTex(S)).setOrigin(0));
    P.water = S.add.image(WATER_X, WATER_Y, waterTex(S, 0)).setOrigin(0); for (let f = 1; f < 4; f++) waterTex(S, f);
    P.floor.add(P.water);
    for (const x of [221, 233, 245, 257]) P.floor.add(img('camp_step', x, 233 + (x % 3)));
    P.floor.add(img('camp_bridge', 256, 186));
    P.cloud = S.textures.exists('cloud') ? S.add.image(80, 200, 'cloud').setAlpha(0.14).setScale(1.6) : null; if (P.cloud) P.shadows.add(P.cloud);
    // the hunters' camp
    stand('camp_tent', 23, 116, 3); stand('camp_tent', 104, 112, 3).setFlipX(true); stand('camp_rack', 140, 112); P.floor.add(img('camp_hearth', FIRE[0], FIRE[1] + 9));
    P.floor.add(P.glow = S.add.image(FIRE[0], FIRE[1], 'camp_glow').setBlendMode('ADD')); P.flame = stand('camp_flame_0', FIRE[0], FIRE[1] + 4);
    // the village
    stand('camp_house', 366, 112, 3); stand('camp_house', 458, 112, 3); P.store = stand('camp_store', STORE[0], STORE[1] + 7, 5);
    P.wheat = [[449, 145], [462, 136], [326, 106]].map(([x, y]) => stand('camp_wheat', x, y));
    // the valley
    P.oaks = [stand('camp_oak', 12, 242, 3), stand('camp_oak2', 468, 244, 3)]; stand('camp_rock', 316, 244, 3); stand('camp_bush', 176, 140); stand('camp_bush', 306, 138).setFlipX(true); stand('camp_bush', 58, 192);
    for (const [x, y] of [[212, 148], [276, 146], [216, 206], [262, 214], [280, 198], [210, 250]]) stand('camp_reeds', x, y);
    P.signs.add(S.add.image(0, 270, 'camp_near').setOrigin(0, 1)); P.signs.add(S.add.image(480, 270, 'camp_near').setOrigin(1, 1).setFlipX(true));
    P.folk = [[38, 132, 'camp_h0', 0], [90, 116, 'camp_h1', 0], [80, 138, 'camp_h2', 0], [392, 118, 'camp_f0', 1], [442, 126, 'camp_f1', 1], [398, 140, 'camp_f2', 1]].map(([x, y, key, side], i) => { const sh = S.add.image(x, y - 1, 'pt_shadow').setScale(0.8); P.shadows.add(sh); const im = stand(key, x, y); im.setFlipX((side ? STORE[0] : FIRE[0]) < x); return { im, x, y, side, hop: 0, i }; });
    // which camp is which: one board above each, on the sky
    P.deck = mix(P.facts.items.map((_, i) => i), P.rnd);
    P.gates = bins.map((b, i) => {
      const [x, y] = i ? STORE : FIRE, g = { i, x, y: y + 4, seat: i, need: 0 };
      g.im = S.add.image(x, y + 2, 'camp_target').setAlpha(0); P.floor.add(g.im);
      const t = P.text(0, 0, b, 14, INK), sx = i ? 432 : 48, board = S.add.container(sx, 58, [S.add.image(0, 1, plate(S, Math.ceil(t.width / 2) * 2 + 8, 14, 'gold')), t]);
      board.x = clamp(sx, t.width / 2 + 7, 473 - t.width / 2); P.signs.add(board); g.board = board;
      return g;
    });
    P.crates = {};
    P.slots = SLOTS.map((s, i) => ({ i, x: s[0], y: s[1], n: 0, next: 0.1 + i * 0.22 }));
    P.gold = Array.from({ length: 60 }, () => P.rnd() < 0.13);
    P.runs = RUNS.map((t, k) => ({ t, d: P.rnd() < 0.5 ? 1 : -1, herd: mix([188, 199, 210, 221, 232, 243], P.rnd).slice(0, 5).map((y, i) => ({ y, back: i * 34 + P.rnd() * 26 })).concat(k ? mix([194, 208, 222, 238], P.rnd).slice(0, k + 1).map((y, i) => ({ y, back: 250 + i * 40 })) : []) }));
    P.players.forEach((p, i) => { p.x = [176, 206, 296, 322][i]; p.y = 194; p.pace = 0.76 + P.rnd() * 0.1; p.skill = 0.6 + P.rnd() * 0.18; p.right = p.wrong = 0; });
    P.passText.setText(`0/${NEED}`);
  },

  fall(P, sl) {
    const S = P.S, id = sl.i * 100 + sl.n, k = P.deck[(sl.i + sl.n * SLOTS.length) % P.deck.length], item = P.facts.items[k], gold = P.gold[(sl.i * 7 + sl.n * 11) % 60];
    const c = { id, item, gold, x: sl.x, y: sl.y, z: 150, st: 'drop', slot: sl };
    c.im = S.add.image(c.x, c.y, stoneTex(S, MARKS[P.facts.items.indexOf(item)] || 'sun', gold)).setOrigin(0.5, 1); P.actors.add(c.im);
    c.sh = S.add.image(c.x, c.y, 'pt_shadow'); P.shadows.add(c.sh);
    c.sign = { destroy() {} };
    P.crates[id] = c; sl.cur = id;
  },

  step(P, dt) {
    const left = TIME - P.t, me = P.me;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (left < 15 && !P.rush) { P.rush = true; P.shout('Double points!'); sfx.play('alarm'); }
    for (const s of P.slots) if (s.cur == null && P.t > s.next && left > 3) this.fall(P, s);
    for (const id in P.crates) {
      const c = P.crates[id];
      if (c.st === 'gone') { delete P.crates[id]; continue; }
      const who = P.players.find(p => p.carry === c.id && !p.gone);
      if (who) { c.st = 'held'; c.x = who.x; c.y = who.y; c.z = 29 + (who.z || 0); }
      else if (c.st === 'held') { c.st = 'loose'; c.z = 12; [c.x, c.y] = nearFree(c.x, c.y); }
      if (c.st === 'drop' || c.st === 'loose') { const was = c.z; c.z = Math.max(0, c.z - (c.st === 'drop' ? 260 : 120) * dt); if (was && !c.z) P.puff(c.x, c.y, 0xe8dcc8, 5, 34, 'pt_puff', 0.35, 0); }
      if (c.st === 'fly') this.fly(P, c, dt);
      if (c.st === 'gone') { delete P.crates[id]; continue; }
      c.im.setPosition(c.x, c.y - c.z).setAngle(c.st === 'fly' ? (c.spin = (c.spin || 0) + dt * 600 * (c.dx < 0 ? -1 : 1)) : 0); c.im.sy = c.y + (c.st === 'held' ? 1 : 0);
      c.sh.setPosition(c.x, c.y - 1).setVisible(c.st !== 'held').setScale(c.z > 60 ? 0.6 : 1);
    }
    for (const p of P.players) for (const q of P.players) if (p !== q && p.carry != null && p.carry === q.carry && P.owns(p) && (p.got > q.got || (p.got === q.got && p.id > q.id))) { p.carry = null; if (p.me) P.float(p.x, p.y - 34, 'Too slow!', CREAM); }
    // the words: what I hold, else what I stand at, else what to do
    const held = me.carry != null && P.crates[me.carry], at = !held && this.near(P, me);
    if (P.look1) P.look1.im.setScale(1);
    P.look1 = at || null; if (at) at.im.setScale(1.12 + Math.sin(P.t * 9) * 0.05);
    if (held && P.said1 !== held.id) { P.said1 = held.id; P.hold = 0; }
    if (!held) P.said1 = null;
    if (P.t > (P.hold || 0)) {
      if (held) P.ask('Hunter-gatherers or farmers?', held.item.t, GOLD);
      else if (at) P.ask('SPACE to pick up', at.item.t);
      else P.ask(P.rush ? 'Double points!' : 'Find a painted stone', 'Which camp does it tell about?', P.rush ? GOLD : CREAM);
    }
    for (const g of P.gates) { const on = held ? 0.35 + 0.25 * Math.sin(P.t * 6) : 0; g.im.setAlpha(g.im.alpha + (on - g.im.alpha) * Math.min(1, dt * 8)); }
    this.cattle(P, dt);
    if (P.rowT !== me.right - me.wrong) { P.rowT = me.right - me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },

  // things that move on their own
  draw(P, dt) {
    const f = Math.floor((P.t + 9) * 8);
    P.water.setTexture('camp_water_' + f % 4); P.flame.setTexture('camp_flame_' + Math.floor((P.t + 9) * 9) % 4); P.glow.setAlpha(0.8 + Math.sin(P.t * 13) * 0.12);
    P.wheat.forEach((w, i) => { w.x += (Math.sin(P.t * 1.8 + i) - Math.sin((P.t - dt) * 1.8 + i)) * 1.6; });
    for (const o of P.oaks) { const hid = P.players.some(p => !p.gone && Math.abs(p.x - o.x) < 34 && p.y < o.y - 4 && p.y > o.y - 74); o.alpha += ((hid ? 0.45 : 1) - o.alpha) * Math.min(1, dt * 7); }      // see through a tree with somebody behind it
    if (P.cloud) { P.cloud.x += dt * 9; if (P.cloud.x > 640) P.cloud.x = -160; }
    for (const q of P.folk) { q.hop = Math.max(0, q.hop - dt); const y = q.hop ? Math.abs(Math.sin(q.hop * 9)) * 7 : Math.sin(P.t * 2 + q.i * 2) > 0.6 ? 1 : 0; q.im.setY(q.y - y); }
    if (Math.random() < dt * 7) P.puff(FIRE[0] + (Math.random() - 0.5) * 12, FIRE[1] - 18, Math.random() < 0.5 ? 0xffc45a : 0xff8a3a, 1, 16, 'pt_px', 1.1, -26);
    if (Math.random() < dt * 5) P.puff(240 + (Math.random() - 0.5) * 34, 119, 0xe8fff4, 1, 16, 'pt_puff', 0.7, -6);
    for (const p of P.players) if (!p.gone && p.mv && !p.z && wet(p.x, p.y) && Math.random() < dt * 14) P.puff(p.x, p.y, 0xd8fff4, 1, 30, 'pt_px', 0.4, 120);
  },

  cattle(P, dt) {
    for (const r of P.runs) {
      const k = P.t - r.t;
      if (k > -WARN && !r.told) { r.told = true; P.shout('Stampede!', '#ff9a5a'); sfx.play('rumble'); r.sign = P.S.add.image(r.d > 0 ? 16 : 464, 205, 'pt_arrow').setAngle(r.d > 0 ? -90 : 90).setTint(0xff8a4a).setScale(1.6); P.signs.add(r.sign); }
      if (k > -WARN && k < 0) { P.shake(0.06); r.sign.setVisible(Math.floor(P.t * 7) % 2 === 0); if (Math.random() < dt * 22) P.puff(r.d > 0 ? 4 : 476, 186 + Math.random() * 60, 0xd8b88a, 1, 40, 'pt_puff', 0.7, -10); continue; }
      if (k < 0 || r.over) continue;
      if (r.sign) { r.sign.destroy(); r.sign = null; }
      let any = false;
      for (const b of r.herd) {
        const s = k * BULL_V - 30 - b.back, x = r.d > 0 ? s : 480 - s;
        if (s > 540) { if (b.im) { b.im.destroy(); b.im = null; } continue; }
        any = true; if (s < -30) continue;
        if (!b.im) { b.im = P.S.add.image(0, 0, 'camp_bull_0').setOrigin(0.5, 1).setFlipX(r.d < 0); P.actors.add(b.im); }
        b.im.setTexture('camp_bull_' + Math.floor(P.t * 13 + b.y) % 4).setPosition(Math.round(x), b.y + 2); b.im.sy = b.y;
        if (Math.random() < dt * 11) P.puff(x - r.d * 18, b.y, wet(x, b.y) ? 0xd8fff4 : 0xd0b080, 1, 30, 'pt_puff', 0.5, -8);
        for (const p of P.players) if (P.owns(p) && !p.z && !upper(p.x, p.y) && !onStairs(p.x, p.y) && Math.abs(p.x - x) < 22 && Math.abs(p.y - b.y + 1) < 9) P.hit(p, r.d * 0.8, p.y > b.y ? 0.5 : -0.5, 260);
      }
      P.shake(0.05); if (!any) r.over = true;
    }
  },

  fly(P, c, dt) {
    c.k += dt / c.dur;
    const k = Math.min(1, c.k); c.x = c.x0 + c.dx * k; c.y = c.y0 + c.dy * k; c.z = 26 * (1 - k) + Math.sin(k * Math.PI) * 26;
    const p = c.by, g = c.k > 0.15 && upper(c.x0, c.y0) && P.gates.find(q => Math.abs(c.x - q.x) < 20 && Math.abs(c.y - q.y) < 14);
    if (g && P.owns(p)) { P.tell(p, 'in', c.id, g.i); this.arrive(P, p, c, g.i); return; }
    if (k >= 1) { [c.x, c.y] = nearFree(c.x, c.y); c.st = 'loose'; c.z = 0; c.spin = 0; P.puff(c.x, c.y, 0xe8dcc8, 5, 34, 'pt_puff', 0.35, 0); }
  },

  arrive(P, p, c, b) {
    const ok = c.item.b === b, g = P.gates[b];
    haul.arrive.call(this, P, p, c, b);
    P.S.tweens.killTweensOf(g.im); g.im.setScale(1);
    if (ok) for (const q of P.folk) if (q.side === b) q.hop = 1.1 + q.i * 0.08;
    if (ok && b === 0) P.puff(g.x, g.y - 14, 0xffa83a, 16, 80, 'pt_px', 0.9, -40);
  },

  act(P, p) {
    if (p.stun > 0) return;
    if (p.carry == null) { const c = this.near(P, p); if (c) { p.carry = c.id; p.got = +P.t.toFixed(2); this.taken(P, c); if (p.me) sfx.play('select'); return; } P.shove(p); return; }
    const c = P.crates[p.carry]; if (!c) { p.carry = null; return; }
    const v = vec(p.dir), m = Math.hypot(...v), up = upper(p.x, p.y);
    let aim = null;
    for (const g of P.gates) {
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy);
      if (up && d < 84 && (d < 34 || (dx * v[0] + dy * v[1]) / (d * m) > 0.5)) aim = [dx, dy];
      else if (!up && p.me && Math.abs(dx) < 80 && p.y < 200 && v[1] < 0) P.float(p.x, p.y - 40, 'Take the stairs!', CREAM, 13);
    }
    let [dx, dy] = aim || [v[0] / m * 80, v[1] / m * 80];
    if (!aim && !up) { let k = 0; while (k < 1 && free(p.x + dx * (k + 0.1), p.y + dy * (k + 0.1)) && !upper(p.x + dx * (k + 0.1), p.y + dy * (k + 0.1))) k += 0.1; dx *= k; dy *= k; }
    p.carry = null; P.tell(p, 'throw', c.id, Math.round(p.x), Math.round(p.y), Math.round(dx), Math.round(dy));
    this.toss(P, p, c, p.x, p.y, dx, dy); if (p.me) sfx.play('whoosh');
  },

  mine(P, p, dt) {
    if (p.z > 0) p.z = Math.max(0, p.z - 150 * dt);
    p.slow = (p.carry != null ? 0.88 : 1) * (wet(p.x, p.y) && !p.z ? 0.5 : 1);
    const ox = p.lx ?? p.x, oy = p.ly ?? p.y;
    if (!free(p.x, p.y)) {
      // over the edge of the upper level: hop down into the valley
      if (upper(ox, oy) && !onStairs(ox, oy) && !upper(p.x, p.y) && !onStairs(p.x, p.y) && p.x > 9 && p.x < 471) {
        p.edge = (p.edge || 0) + dt; const kick = Math.hypot(p.kx, p.ky) > 60;
        if (p.edge > 0.09 || kick) { const y = BASE(p.x) + 6; p.z = y - p.y; p.y = y; p.edge = 0; if (p.me) sfx.play('whoosh'); P.puff(p.x, p.y, 0xffffff, 4, 30, 'pt_puff', 0.3, 0); if (!free(p.x, p.y)) [p.x, p.y] = nearFree(p.x, p.y); p.lx = p.x; p.ly = p.y; return; }
      }
      if (free(p.x, oy)) p.y = oy; else if (free(ox, p.y)) p.x = ox; else if (free(ox, oy)) { p.x = ox; p.y = oy; } else [p.x, p.y] = nearFree(p.x, p.y);
    } else p.edge = 0;
    p.lx = p.x; p.ly = p.y;
  },

  bot(P, p, dt) {
    if (p.wait > 0) { p.wait -= dt; return; }
    const go = (x, y) => { const w = way(p.x, p.y, x, y); p.ix = w[0]; p.iy = w[1]; };
    if (p.carry != null) {
      const c = P.crates[p.carry]; if (!c) { p.carry = null; return; }
      if (p.forId !== c.id) { p.forId = c.id; p.wait = 0.6 + Math.random() * 1.2; p.to = Math.random() < p.skill ? c.item.b : 1 - c.item.b; return; }
      const g = P.gates[p.to];
      if (upper(p.x, p.y) && Math.hypot(g.x - p.x, g.y - p.y) < 46) { p.dir = (Math.round(Math.atan2(g.y - p.y, g.x - p.x) / (Math.PI / 4)) + 8) % 8; this.act(P, p); p.wait = 0.3 + Math.random() * 0.5; return; }
      go(g.x + (p.i % 2 ? 26 : -26), g.y + 10); return;
    }
    if (p.hunt && (p.hunt.carry == null || P.t > p.huntTill)) p.hunt = null;
    if (!p.hunt && p.cool <= 0 && Math.random() < dt * 0.08) { const v = P.players.filter(o => o !== p && o.carry != null && Math.hypot(o.x - p.x, o.y - p.y) < 110); if (v.length) { p.hunt = v[Math.floor(Math.random() * v.length)]; p.huntTill = P.t + 2.5; } }
    if (p.hunt) {
      const o = p.hunt, d = Math.hypot(o.x - p.x, o.y - p.y); go(o.x, o.y);
      if (d < 28) { p.dir = (Math.round(Math.atan2(o.y - p.y, o.x - p.x) / (Math.PI / 4)) + 8) % 8; P.shove(p); p.hunt = null; p.wait = 0.5; }
      return;
    }
    let c = P.crates[p.want];
    if (!c || (c.st !== 'drop' && c.st !== 'loose')) {
      const taken = P.players.filter(o => o !== p && o.bot).map(o => o.want), dist = q => Math.hypot(q.x - p.x, q.y - p.y);
      c = Object.values(P.crates).filter(q => (q.st === 'drop' || q.st === 'loose') && !taken.includes(q.id)).sort((a, b) => dist(a) - dist(b))[Math.random() < 0.3 ? 1 : 0];
      p.want = c ? c.id : null; if (!c) return;
    }
    if (Math.hypot(c.x - p.x, c.y - p.y) < 16 && c.z < 6) { this.act(P, p); return; }
    go(c.x, c.y);
  },

  over(P) { return P.t >= TIME; },
  passed(P, p) { return p.right - p.wrong >= NEED; },
};
