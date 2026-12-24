// Treasure Fleet (chapter 12). A sea battle under sail, seen from above at a tilt. Haul
// floating cargo aboard, read what it is on the plank, and sail it to the harbor it belongs
// to: Spain's convoy, Brazil, or the American port. Right: a cannon salute, and the place
// grows richer. Wrong: it is thrown back into the sea. SPACE fires both sides; a hit
// knocks cargo loose. Waterspouts wander through.
//
// Point where you want to go and the ship comes round and sails there. Let go and it drifts to
// a stop. SPACE fires both sides, so you line up a shot by sailing past. Rivals are a little slower.
// Places are in screen pixels, headings are on the flat sea, so a step up is TILT shorter.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { snap } from '../../core/pixel.js';
import { clamp } from '../../core/util.js';
import { rng } from '../../fight/paint.js';
import { WW, WH, TILT, TEAM, WIND, LANDS, ROCKS, PLACES, CONVOY, PORTU, RAFT, ROAD, SHIP, BIG, shoreAt, blockAt, deepAt, awayFrom, frameOf, paintAll } from './fleet-art.js';

const TIME = 95, NEED = 4, RUSH = 18;
const FAST = 138, TURN = 7.5, GRIP = 5;                                        // speed in pixels a second, turn in radians a second
const RANGE = 150, BALL_V = 250, RELOAD = 1.5, HIT_R = 23;
const STORMS = [26, 56], WARN = 3, STORM_T = 12, PULL = 112, EYE = 27;
const BOARDS = [[1236, 336], [1226, 562], [110, 532]], LOOK = [[70, -46], [66, -6], [-60, -30]];     // where the names hang, and which way to look when near
const SLOTS = 14, TAU = Math.PI * 2;
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const gap = (x, y, u, v) => Math.hypot(u - x, (v - y) / TILT);               // distance on the flat sea
const numOf = c => parseInt(c.slice(1), 16);
// open water near a spot, so nothing lands on a beach
const wet = (x, y, need = 28) => { for (let i = 0; i < 30 && blockAt(x, y) < need; i++) { const [a, b] = awayFrom(x, y); x += a * 8; y += b * 8 * TILT; } return [Math.round(x), Math.round(y)]; };

// What each harbor gains, one thing for every delivery: [picture, x, y]. 'sail' brings another galleon.
const GROW = [
  [['fl_silver', 1200, 307], ['fl_chest', 1226, 308], ['fl_flag_spain_0', 1254, 122], ['fl_silver', 1250, 307], ['sail', 1318, 336], ['fl_chest', 1274, 308], ['fl_silver', 1292, 307], ['fl_flag_spain_0', 1368, 116], ['fl_silver', 1214, 301]],
  [['fl_sugar', 1172, 652], ['fl_barrels', 1196, 653], ['fl_flag_brazil_0', 1222, 628], ['fl_sugar', 1218, 676], ['fl_barrels', 1186, 690], ['fl_flag_brazil_0', 1322, 598], ['fl_sugar', 1240, 710], ['fl_barrels', 1262, 712], ['fl_sugar', 1284, 710]],
  [['fl_sacks', 178, 470], ['fl_baskets', 204, 474], ['fl_flag_port_0', 150, 424], ['fl_sacks', 176, 490], ['fl_baskets', 150, 494], ['fl_flag_port_0', 100, 492], ['fl_sacks', 122, 502], ['fl_baskets', 202, 494], ['fl_sacks', 146, 512]],
];

export const fleet = {
  id: 'fleet', name: 'Treasure Fleet', line: 'Haul in cargo and sail it to the harbor it belongs to', ownGoal: true, quietNames: true, endWord: 'Drop anchor!',
  how: [['Arrows', 'Sail that way. Touch cargo to pick it up'], ['SPACE', 'Fire both sides. A hit knocks cargo loose']],
  goal: { text: `${NEED} more right than wrong` },
  sky: S => paintAll(S),

  build(P) {
    const S = P.S; paintAll(S);
    P.items = P.spec.cats.flatMap((c, b) => c.items.filter(i => !i.grim).map(i => ({ ...i, b })));
    // the three groups take turns, so no harbor waits long for something of its own
    const by = P.spec.cats.map((_, b) => mix(P.items.filter(i => i.b === b), P.rnd)); P.deck = [];
    for (let n = 0; n < 8; n++) for (const b of mix([0, 1, 2], P.rnd)) P.deck.push(by[b][n % by[b].length]);
    const img = (box, key, x, y, ox = 0.5, oy = 1, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; };
    P.sky.setVisible(false);      // the sea covers it: no need to paint the screen twice
    // ---- the water, from the bottom up
    img(P.floor, 'fl_sea', 0, 0, 0, 0);
    P.life = [0, 1, 2, 3, 4].map(i => { const im = img(P.floor, i < 3 ? 'fl_school' : 'fl_turtle', 0, 0, 0.5, 0.5); return { im, x: 300 + i * 210, y: 180 + (i * 257) % 560, a: i * 2.1, v: i < 3 ? 26 : 11 }; });
    P.light = [0].map(i => { const t = S.add.tileSprite(0, 0, 488, 278, 'fl_light').setOrigin(0).setAlpha(0.5); P.floor.add(t); return t; });
    P.crests = Array.from({ length: 46 }, (_, i) => ({ im: img(P.floor, 'fl_crest0', 0, 0, 0.5, 0.5), t: -i * 0.05, T: 1, x: 0, y: 0 }));
    P.surf = []; P.still = [];
    for (const id in LANDS) { const [x, y, w, h] = LANDS[id].box; for (let f = 0; f < 3; f++) { const im = img(P.floor, `fl_surf_${id}_${f}`, x, y, 0, 0); P.surf.push({ im, f, k: x * 0.013 }); this.cull(P, im, x, y, w, h); } this.cull(P, img(P.floor, 'fl_land_' + id, x, y, 0, 0), x, y, w, h); }
    P.docks = PLACES.map(q => { const im = img(P.floor, 'fl_dock', q.dock[0], q.dock[1], 0.5, 0.5).setTint(numOf(q.col)); this.cull(P, im, q.dock[0] - 80, q.dock[1] - 60, 160, 120); return im; });
    P.foam = Array.from({ length: 210 }, () => ({ im: img(P.floor, 'fl_foam0', 0, 0, 0.5, 0.5).setVisible(false), t: 0 })); P.foamAt = 0;
    P.clouds2 = [0, 1, 2].map(i => ({ im: img(P.shadows, 'fl_cloud', 0, 0, 0.5, 0.5).setTint(0x0a1c48).setAlpha(0.15).setScale(1.3 + i * 0.25), x: 260 + i * 470, y: 160 + (i * 330) % 700 }));
    // ---- things that stand up: ships pass behind and in front of them
    const stand = (key, x, y, o = {}) => { const im = img(P.actors, key, x, y, o.ox ?? 0.5, o.oy ?? 1, o.f); im.sy = o.sy ?? y; if (o.flip) im.setFlipX(true); this.cull(P, im, x - im.width / 2, y - im.height, im.width, im.height + 40); return im; };
    const r = rng(21); P.palms = [];
    const palm = (x, y) => { const v = r() < 0.5 ? 0 : 1, im = stand(`fl_palm${v}_0`, x, y); P.palms.push({ im, v, k: x * 0.01 }); };
    for (const id of ['a', 'b', 'c', 'd', 'e']) { const [x, y, w, h] = LANDS[id].box; let n = Math.round(w * h / 3600); for (let i = 0; i < 260 && n > 0; i++) { const u = x + r() * w, v = y + r() * h, s = shoreAt(u, v); if (s < -7 && s > -30 && !P.palms.some(q => gap(u, v, q.im.x, q.im.y) < 17)) { palm(Math.round(u), Math.round(v)); n--; } } }
    for (const [x, y] of [[1156, 600], [1176, 588], [1170, 742], [1190, 760], [1212, 590], [1120, 812], [1136, 826], [1300, 520], [1340, 500], [1246, 742], [206, 330], [214, 354], [150, 180], [120, 164], [196, 560], [204, 584], [168, 748], [180, 640], [1206, 140], [1392, 160]]) if (shoreAt(x, y) < -5) palm(x, y);
    ROCKS.forEach(([x, y], i) => stand('fl_rock' + i % 3, x, y + 7, { sy: y + 3 }));
    const big = (key, f, [x, y, k], sy = y + 6) => { const im = stand(key, x, y, { ox: BIG.ax / BIG.fw, oy: BIG.ay / BIG.fh, f, sy }); im.k = k; return im; };
    P.hulls = [big('fl_gal2', 1, CONVOY[2]), big('fl_gal', 0, CONVOY[0]), big('fl_gal2', 0, CONVOY[1]), big('fl_port', 0, PORTU)];
    stand('fl_raft', RAFT[0], RAFT[1] + 12, { sy: RAFT[1] - 10 });
    P.flags = [[0, 1310, 88], [0, 1230, 112], [1, 1300, 540], [1, 1118, 641], [2, 186, 438], [2, 72, 366]].map(([i, x, y]) => ({ i, im: stand(`fl_flag_${PLACES[i].id}_0`, x, y) }));
    P.folk = [['fl_p0', 1268, 166], ['fl_p0', 1326, 168], ['fl_p0', 1186, 303], ['fl_p1', 1140, 652], ['fl_p2', 1240, 664], ['fl_p1', 1204, 688], ['fl_p3', 228, 450], ['fl_p4', 166, 452], ['fl_p3', 118, 476], ['fl_p4', 92, 446]].map(([k, x, y], i) => ({ im: stand(k, x, y), y, i, at: i < 3 ? 0 : i < 6 ? 1 : 2 }));
    P.mules = Array.from({ length: 4 }, (_, i) => ({ im: stand('fl_mule0', 0, 0), i })); P.still.length -= 4;      // these walk, so they are not in the still list
    P.kicker = stand('fl_mule0', 204, 462, { flip: true });
    for (let i = 0; i < 9; i++) for (const q of [PLACES[0], PLACES[1], PLACES[2]]) { if (i % 3) continue; const a = i / 9 * TAU + 0.4; const [x, y] = [q.dock[0] + Math.cos(a) * 64, q.dock[1] + Math.sin(a) * 45]; if (blockAt(x, y) > 4) P.crests.length && (P.buoys = P.buoys || []).push(stand('fl_buoy', x, y + 3)); }
    P.toucans = [0, 1].map(i => { const im = img(P.fx, 'fl_toucan0', 0, 0, 0.5, 0.5); return { im, i }; });
    P.gulls = Array.from({ length: 6 }, (_, i) => ({ sh: img(P.shadows, 'fl_gull1', 0, 0, 0.5, 0.5).setTint(0x081a40).setAlpha(0.25), im: img(P.signs, 'fl_gull0', 0, 0, 0.5, 0.5), i, x: 200 + i * 220, y: 200 + (i * 197) % 520, a: i }));
    P.gusts = Array.from({ length: 6 }, (_, i) => ({ im: img(P.fx, 'fl_gust', 0, 0, 0.5, 0.5).setRotation(Math.atan2(Math.sin(WIND) * TILT, Math.cos(WIND)) + Math.PI), t: i * 0.6, T: 0, x: 0, y: 0 }));
    P.dolph = { im: img(P.fx, 'fl_dolphin', 0, 0, 0.5, 0.5).setVisible(false), t: 0, next: 3 }; P.whale = { im: img(P.actors, 'fl_whale0', 0, 0).setVisible(false), next: 8, t: 0 };
    // ---- the names of the harbors: a board at each, and a badge at the edge of the screen for the ones out of sight
    P.boards = PLACES.map((q, i) => { const [x, y] = BOARDS[i], t = P.text(0, 0, P.spec.cats[i].name, 14, INK), w = Math.ceil(t.width / 2) * 2 + 12, c = S.add.container(x, y, [S.add.image(0, 1, plate(S, w, 15, 'paper')), S.add.image(0, 1, plate(S, w, 15, 'gold')).setVisible(false), t]); P.signs.add(c); c.half = w / 2; return c; });
    P.badges = PLACES.map((q, i) => {
      const t = P.text(9, 0, q.short, 13, CREAM), w = Math.ceil(t.width / 2) * 2 + 28, c = S.add.container(0, 0), dark = S.add.image(0, 1, plate(S, w, 16, 'dark')), gold = S.add.image(0, 1, plate(S, w, 16, 'gold')).setVisible(false), tip = S.add.image(0, 0, 'fl_tip').setTint(numOf(q.col));
      c.add([tip, dark, gold, S.add.image(-w / 2 + 11, 0, 'fl_icon_' + q.id), t]); P.hud.addAt(c, 0); return { c, dark, gold, tip, t, w, x: 240, y: 150 };
    });
    { const t = P.text(0, 0, 'Waterspout', 13, '#ffd0c8'), w = 66, c = S.add.container(0, 0).setVisible(false), tip = S.add.image(0, 0, 'fl_tip').setTint(0xff5a4a); c.add([tip, S.add.image(0, 1, plate(S, w, 14, 'dark')), t]); P.hud.addAt(c, 0); P.spoutTag = { c, tip, w }; }
    // ---- cargo: every slot has its own list of spots, the same on every computer
    P.cargo = {}; P.slots = Array.from({ length: SLOTS }, (_, i) => ({ i, n: 0, next: 0 }));
    const cx = i => 330 + (i % 5) * 190, cy = i => 150 + Math.floor(i / 5) * 270;
    for (const s of P.slots) { s.at = []; for (let g = 0; g < 600 && s.at.length < 5; g++) { const x = Math.round(cx(s.i) + (P.rnd() - 0.5) * 240), y = Math.round(cy(s.i) + (P.rnd() - 0.5) * 220); if (blockAt(x, y) > 32 && PLACES.every(q => gap(x, y, ...q.dock) > 150) && !P.slots.some(o => o !== s && o.at && o.at.some(a => gap(x, y, ...a) < 34))) s.at.push([x, y]); } if (!s.at.length) s.at.push(wet(cx(s.i), cy(s.i))); }
    // ---- waterspouts: two at a time, on paths that keep away from the harbors
    P.storms = []; let last = 0;
    STORMS.forEach((t, n) => { for (let j = 0; j < 1; j++) for (let g = 0; g < 300; g++) {
      const down = (n + j) % 2, d = P.rnd() < 0.5, a = 380 + P.rnd() * 620, b = 380 + P.rnd() * 620, y0 = 170 + P.rnd() * 560, y1 = 170 + P.rnd() * 560, s = { t: t + j * 1.6, i: P.storms.length, amp: 26 + P.rnd() * 26, ph: P.rnd() * 6, x0: down ? a : d ? 400 : 1000, y0: down ? (d ? 130 : 800) : y0, x1: down ? b : d ? 1000 : 400, y1: down ? (d ? 800 : 130) : y1 };
      let ok = true; for (let k = 0; k <= 1; k += 0.1) { const [x, y] = this.stormAt(s, k * STORM_T); if (PLACES.some(q => gap(x, y, ...q.dock) < 170)) ok = false; const f = j && P.storms[P.storms.length - 1]; if (f && gap(x, y, ...this.stormAt(f, k * STORM_T + 1.6)) < 300) ok = false; } if (ok || g === 299) { P.storms.push(s); break; }
    } });
    P.spouts = [0, 1].map(() => ({ w: img(P.shadows, 'fl_whirl0', 0, 0, 0.5, 0.5).setVisible(false), f: img(P.actors, 'fl_spout0', 0, 0, 0.5, 0.97).setVisible(false), s: null }));
    P.balls = []; P.pool = []; P.rich = [0, 0, 0]; P.busy = [0, 0, 0]; P.cheer = [0, 0, 0]; P.kickT = 0;
    P.aimIm = img(P.signs, 'fl_aim', 0, 0, 0.5, 0.5).setVisible(false);
    P.load = [S.add.rectangle(0, 0, 24, 4, 0x120a18), S.add.rectangle(0, 0, 22, 2, 0xffd75e).setOrigin(0, 0.5)]; P.signs.add(P.load);
    P.players.forEach((p, i) => { const [x, y] = [[600, 350], [690, 330], [650, 610], [790, 350]][i]; Object.assign(p, { x, y, ang: [0.3, -1.2, 0.2, 2][i], av: 0, sail: 0.9, hidden: true, pace: p.bot ? 0.8 + P.rnd() * 0.07 : 1, skill: 0.55 + P.rnd() * 0.16, right: 0, wrong: 0, carry: null, noT: 0, moor: 0, rock: 0, twirl: 0, side: 1, off: [0, 0, 0], trail: 0, ready: true }); });
    P.passText.setText(`0/${NEED}`);
    this.look0(P);
  },
  // a still thing, and the box it needs, so what is off the screen costs nothing
  cull(P, im, x, y, w, h) { (P.still = P.still || []).push({ im, x, y, x2: x + w, y2: y + h }); },
  look0(P) { const p = P.me; P.camX = clamp(p.x - 240, 0, WW - 480); P.camY = clamp(p.y - 152, 0, WH - 270); },
  stormAt(s, k) { const q = clamp(k / STORM_T, 0, 1), dx = s.x1 - s.x0, dy = s.y1 - s.y0, m = Math.hypot(dx, dy) || 1, w = Math.sin(q * 9 + s.ph) * s.amp - Math.sin(s.ph) * s.amp; return [s.x0 + dx * q - dy / m * w, s.y0 + dy * q + dx / m * w * TILT]; },

  // ---------- sailing ----------
  move(P, p, dt) {
    for (const k of ['stun', 'cool', 'noT']) if (p[k] > 0) p[k] -= dt;
    p.rock *= Math.exp(-dt * 2.4); if (P.t < 0) return;
    if (p.twirl > 0) return this.spin(P, p, dt);
    const on = p.ix || p.iy, d = on ? turnTo(p.ang, Math.atan2(p.iy, p.ix)) : 0;
    p.av += (clamp(d * 9, -TURN, TURN) - p.av) * Math.min(1, dt * 16); p.ang += p.av * dt;
    p.sail += ((on ? 1 : 0) - p.sail) * Math.min(1, dt * 4);
    // slow while the bow is still coming round, so a turn is tight and never a wide loop
    const top = (on ? FAST * Math.max(0.25, Math.cos(d)) : 0) * p.pace * (p.stun > 0 ? 0.35 : 1), k = 1 - Math.exp(-GRIP * dt);
    p.vx += (Math.cos(p.ang) * top - p.vx) * k; p.vy += (Math.sin(p.ang) * top - p.vy) * k;
    const kb = Math.exp(-2.6 * dt); p.kx *= kb; p.ky *= kb;
    let dx = (p.vx + p.kx) * dt, dy = (p.vy + p.ky) * dt;
    // a waterspout pulls round and in, but never harder than a ship can sail
    for (const s of P.spouts) if (s.s && s.k > 0) { const d = gap(s.x, s.y, p.x, p.y); if (d < PULL && d > 1) { const f = (1 - d / PULL) * dt, u = (p.x - s.x) / d, v = (p.y - s.y) / TILT / d; dx += (-v * 78 - u * 46) * f; dy += (u * 78 - v * 46) * f; } }
    p.x += dx; p.y += dy * TILT;
    this.shore(P, p, dt); this.bump(P, p);
    p.mv = Math.hypot(p.vx, p.vy) > 26;
  },
  // Never stuck: a shore pushes the ship off and turns the bow along the beach.
  shore(P, p, dt) {
    const b = blockAt(p.x, p.y), need = 19; if (b >= need) return;
    const [u, v] = awayFrom(p.x, p.y), push = Math.min(need - b, 5); p.x += u * push; p.y += v * push * TILT;
    const into = p.vx * u + p.vy * v; if (into < 0) { p.vx -= u * into; p.vy -= v * into; } const ki = p.kx * u + p.ky * v; if (ki < 0) { p.kx -= u * ki * 1.4; p.ky -= v * ki * 1.4; }
    const hx = Math.cos(p.ang), hy = Math.sin(p.ang); if (hx * u + hy * v > 0.1) return;
    const s = -v * hx + u * hy >= 0 ? 1 : -1, d = turnTo(p.ang, Math.atan2(u * s + v * 0.35, -v * s + u * 0.35)); p.ang += clamp(d, -5.2 * dt, 5.2 * dt);
    if (p.me && into < -60) { p.rock = Math.max(p.rock, 0.4); P.puff(p.x - u * 12, p.y - v * 8, 0xffffff, 5, 40, 'pt_puff', 0.4, 0); }
  },
  bump(P, p) {
    for (const o of P.players) { if (o === p || o.gone) continue; const d = gap(o.x, o.y, p.x, p.y); if (d > 27 || d < 0.1) continue; const u = (p.x - o.x) / d, v = (p.y - o.y) / TILT / d; p.x += u * (27 - d) * 0.6; p.y += v * (27 - d) * 0.6 * TILT; p.kx += u * 16; p.ky += v * 16; if (p.rock < 0.2) { p.rock = 0.5; if (p.me) sfx.play('hit'); P.puff((p.x + o.x) / 2, (p.y + o.y) / 2, 0xffffff, 6, 50, 'pt_puff', 0.4, 0); } }
  },
  // caught in the eye: three quick turns, then thrown clear
  spin(P, p, dt) {
    const s = p.sp; p.twirl -= dt; p.stun = 0.1; p.orb += dt * 8.5; p.ang += dt * 13; const r = 20 + (1.15 - p.twirl) * 14;
    if (s.s) { p.x += (s.x + Math.cos(p.orb) * r - p.x) * Math.min(1, dt * 14); p.y += (s.y + Math.sin(p.orb) * r * TILT - p.y) * Math.min(1, dt * 14); }
    if (p.twirl <= 0 || !s.s) { p.twirl = 0; p.stun = 0; p.dry = P.t + 4; p.ang = Math.atan2((p.y - s.y) / TILT, p.x - s.x); p.kx = Math.cos(p.ang) * 330; p.ky = Math.sin(p.ang) * 330; p.vx = p.vy = 0; p.av = 0; p.sail = 1; if (p.me) sfx.play('whoosh'); }
    const [x, y] = [clamp(p.x, 30, WW - 30), clamp(p.y, 80, WH - 36)]; p.x = x; p.y = y;
  },

  // ---------- cargo ----------
  spawn(P, sl) {
    const S = P.S, id = sl.i * 100 + sl.n, [x, y] = sl.at[sl.n % sl.at.length], c = { id, item: P.deck[(sl.i + sl.n * SLOTS) % P.deck.length], x, y, st: 'float', slot: sl, born: P.t };
    c.ring = S.add.image(x, y, 'fl_ring'); c.glow = S.add.image(x, y, 'fl_glow'); P.floor.add([c.ring, c.glow]); c.im = S.add.image(x, y, 'fl_cargo' + (sl.i * 5 + sl.n * 3) % 4); P.actors.add(c.im); P.cargo[id] = c; sl.cur = id; return c;
  },
  // a friend's message can name cargo this computer has not dropped in the sea yet
  find(P, id) { if (P.cargo[id]) return P.cargo[id]; const sl = P.slots[Math.floor(id / 100)], n = id % 100; if (!sl || n < sl.n || sl.cur === id) return null; if (sl.cur != null && P.cargo[sl.cur]) P.cargo[sl.cur].slot = null; sl.n = n; return this.spawn(P, sl); },
  taken(P, c) { if (c.slot && c.slot.cur === c.id) { c.slot.cur = null; c.slot.n++; c.slot.next = P.t + (P.rush ? 0.6 : 2.5); } c.slot = null; },
  gone(P, c) { this.taken(P, c); for (const k of ['im', 'ring', 'glow']) c[k].destroy(); delete P.cargo[c.id]; for (const p of P.players) if (p.carry === c.id) p.carry = null; },
  toss(P, c, x0, y0, x, y) { this.taken(P, c); for (const q of P.players) if (q.carry === c.id) q.carry = null; Object.assign(c, { st: 'toss', k: 0, x0, y0, tx: x, ty: y, x: x0, y: y0 }); },
  // knocked overboard: it lands a little way off, where anyone can take it
  spill(P, p, by) {
    if (p.carry == null) return; const c = P.cargo[p.carry]; p.carry = null; p.noT = 0.8; if (!c) return;
    const a = p.ang + Math.PI + (Math.random() - 0.5), [x, y] = wet(p.x + Math.cos(a) * 58, p.y + Math.sin(a) * 58 * TILT);
    P.tell(p, 'spill', c.id, Math.round(p.x), Math.round(p.y), x, y, by ? by.id : 0); this.toss(P, c, p.x, p.y, x, y); this.reward(P, by); if (p.me) P.float(p.x, p.y - 46, 'Cargo overboard!', CREAM, 14);
  },
  reward(P, by) { if (!by) return; if (P.owns(by)) by.score += 5; if (by.me) { P.float(by.x, by.y - 46, 'Direct hit! +5', GOLD, 14); sfx.play('ok'); } },

  boat(P, c, dt) {
    const who = P.players.find(p => p.carry === c.id && !p.gone); let z = 0, sy = c.y;
    if (who) { c.st = 'held'; c.x = who.x - Math.cos(who.ang) * 3; c.y = who.y - Math.sin(who.ang) * 3 * TILT; z = 13; sy = who.y + 0.5; } else if (c.st === 'held') { const [x, y] = wet(c.x, c.y); this.toss(P, c, c.x, c.y, x, y); }
    if (c.st === 'float') { z = Math.sin(P.t * 2.6 + c.id) * 1.6 - 1; if (P.t - c.born < 0.4) z -= (0.4 - P.t + c.born) * 20; }
    else if (c.st === 'toss' || c.st === 'give') {
      c.k = Math.min(1, c.k + dt / (c.st === 'give' ? 0.6 : 0.65)); c.x = c.x0 + (c.tx - c.x0) * c.k; c.y = c.y0 + (c.ty - c.y0) * c.k; z = 12 * (1 - c.k) + Math.sin(c.k * Math.PI) * 40; sy = c.y + 12;
      if (c.k >= 1) { if (c.st === 'give') return this.arrive(P, c); c.st = 'float'; c.born = P.t - 1; this.splash(P, c.x, c.y); }
    }
    const on = this.seen(P, c.x, c.y, 40), low = c.st === 'float' && on, s = (P.t * 0.7 + c.id * 0.37) % 1; c.im.sy = sy; c.im.setVisible(on && c.st !== 'held'); c.ring.setVisible(low); c.glow.setVisible(low); if (!on) return;
    c.im.setPosition(snap(c.x, 1), snap(c.y - z - 4, 1)).setAngle(c.st === 'toss' || c.st === 'give' ? c.k * 360 : Math.sin(P.t * 1.8 + c.id) * 8); if (low) { c.ring.setPosition(c.x, c.y + 2).setScale(0.5 + s * 0.9).setAlpha((1 - s) * 0.75); c.glow.setPosition(c.x, c.y + 1).setAlpha(0.75 + 0.25 * Math.sin(P.t * 4 + c.id)); }
  },
  splash(P, x, y, big = 0) { if (!this.seen(P, x, y, 30)) return; const im = P.S.add.image(x, y + 3, 'fl_splash').setOrigin(0.5, 1).setScale(1, 0.2); im.sy = y + 4; P.actors.add(im); P.tween({ targets: im, scaleY: 1 + big * 0.5, duration: 130, yoyo: true, hold: 60, ease: 'Quad.easeOut', onComplete: () => im.destroy() }); for (let i = 0; i < 4; i++) this.froth(P, x + (Math.random() - 0.5) * 12, y + (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 26, (Math.random() - 0.5) * 16, 0.8); },
  froth(P, x, y, vx, vy, T) { const f = P.foam[P.foamAt = (P.foamAt + 1) % P.foam.length]; f.x = x; f.y = y; f.vx = vx; f.vy = vy; f.t = f.T = T; },
  seen: (P, x, y, m = 0) => x > P.camX - m && x < P.camX + 480 + m && y > P.camY - m && y < P.camY + 270 + m,

  // touching cargo hauls it in; touching a harbor's ring unloads it; the eye of a waterspout spins you
  mine(P, p, dt) {
    if (!(p.dry > P.t) && p.twirl <= 0) for (const s of P.spouts) if (s.s && s.k > 0.2 && gap(s.x, s.y, p.x, p.y) < EYE) { p.twirl = 1.15; p.sp = s; p.orb = Math.atan2((p.y - s.y) / TILT, p.x - s.x); this.spill(P, p); if (p.me) { sfx.play('rumble'); P.shake(0.5); } return; }
    if (p.stun > 0) return;
    if (p.carry != null) {
      const i = PLACES.findIndex((q, n) => gap(p.x, p.y, ...q.dock) < q.r && !(p.off[n] > P.t));
      // a moment inside the ring, so cutting its corner on the way elsewhere does not count
      p.moor = i < 0 ? 0 : (p.moor || 0) + dt; if (p.moor < 0.32) return; p.moor = 0;
      const c = P.cargo[p.carry]; if (!c) { p.carry = null; return; }
      P.tell(p, 'give', c.id, i, Math.round(p.x), Math.round(p.y)); this.give(P, p, c, i, p.x, p.y); return;
    }
    if (p.noT > 0) return;
    for (const id in P.cargo) { const c = P.cargo[id]; if (c.st !== 'float' || gap(c.x, c.y, p.x, p.y) > 27) continue; p.carry = c.id; p.got = +P.t.toFixed(2); this.taken(P, c); this.splash(P, c.x, c.y); if (p.me) { sfx.play('select'); P.float(p.x, p.y - 44, 'Aboard!', CREAM, 13); } return; }
  },
  give(P, p, c, i, x, y) { this.taken(P, c); for (const q of P.players) if (q.carry === c.id) q.carry = null; const [tx, ty] = PLACES[i].from; Object.assign(c, { st: 'give', k: 0, by: p, to: i, x0: x, y0: y, tx, ty, x, y }); if (p.me) sfx.play('whoosh'); },
  // Every computer works a delivery out alike; only the owner keeps the score.
  arrive(P, c) {
    const p = c.by, i = c.to, q = PLACES[i], ok = c.item.b === i, name = P.spec.cats[c.item.b].name, [x, y] = q.dock, near = this.seen(P, x, y, 160);
    if (ok) {
      p.streak++; const got = (10 + Math.min(10, (p.streak - 1) * 2)) * (P.rush ? 2 : 1); if (P.owns(p)) { p.right++; p.pts = p.right - p.wrong; p.score += got; }
      this.gone(P, c); this.salute(P, i, near); this.grow(P, i); if (near) P.float(p.x, p.y - 50, '+' + got, p.me ? GOLD : CREAM, p.me ? 18 : 13);
      if (p.me) { sfx.play('treasure'); this.why(P, 'Yes! ' + name, c.item.why, GOOD); } return;
    }
    p.streak = 0; const lost = 10 * (P.rush ? 2 : 1); if (P.owns(p)) { p.wrong++; p.pts = p.right - p.wrong; p.score = Math.max(0, p.score - lost); p.rock = 1; }
    // thrown back past the ship, away from land
    const s = i === 2 ? 1 : -1, [tx, ty] = wet(x + s * 104, y + (i === 0 ? 40 : i === 1 ? -44 : 40)); this.toss(P, c, ...q.from, tx, ty); p.off[i] = P.t + 3.5; p.told = c.id; P.busy[i] = 0.7; if (i === 2) P.kickT = 0.7;
    if (near) { P.float(clamp(q.from[0], P.camX + 90, P.camX + 390), q.from[1] - 66, q.say[c.id % 2], CREAM, 15); P.puff(...q.from, 0xffffff, 9, 70, 'pt_puff', 0.5, 0); }
    if (p.me) { sfx.play('bad'); P.shake(0.25); P.float(p.x, p.y - 50, '-' + lost, BAD, 16); this.why(P, 'No. It is: ' + name, c.item.why, BAD); P.remember(c.item.why); }
  },
  why(P, small, s, col) { P.ask(small, s || '', col); P.hold = P.t + clamp(1.5 + (s || '').length * 0.03, 2.6, 4); },
  // guns, smoke and a jump of joy
  salute(P, i, near) {
    P.cheer[i] = 3; if (!near) return; sfx.play('boom'); P.shake(0.12);
    const from = [[[1176, 214], [1200, 220], [1224, 224], [1262, 128], [1298, 128], [1338, 128]], [[1080, 730], [1106, 736], [1200, 636], [1300, 560]], [[204, 430], [226, 430], [86, 350], [172, 380]]][i];
    from.forEach(([x, y], n) => P.S.time.delayedCall(n * 130, () => { if (P.dead || P.phase === 'results') return; this.smoke(P, x, y, 1); if (n % 2) sfx.play('drum'); for (let k = 0; k < 3; k++) P.puff(x, y - 14, [0xffd75e, 0xff6a5a, 0x8af0a0, 0xffffff][(n + k) % 4], 4, 105, 'pt_px', 1, 120); }));
  },
  smoke(P, x, y, k = 1) { const f = P.S.add.image(x, y, 'fl_flash').setBlendMode('ADD').setScale(k * 0.6), s = P.S.add.image(x, y - 2, 'fl_smoke').setScale(0.3 * k); P.fx.add([s, f]); P.tween({ targets: f, alpha: 0, scale: k, duration: 110, onComplete: () => f.destroy() }); P.tween({ targets: s, x: x - 22, y: y - 12, scale: 1.25 * k, alpha: 0, duration: 950, ease: 'Quad.easeOut', onComplete: () => s.destroy() }); },
  grow(P, i) {
    const g = GROW[i][P.rich[i]++]; if (!g) return; let [k, x, y] = g; const S = P.S;
    if (k === 'sail') { const im = S.add.image(x + 190, y, 'fl_gal2', 0).setOrigin(BIG.ax / BIG.fw, BIG.ay / BIG.fh).setFlipX(true); im.sy = y; P.actors.add(im); P.tween({ targets: im, x, duration: 5000, ease: 'Sine.easeOut' }); return; }
    const im = S.add.image(x, y, k).setOrigin(0.5, 1).setScale(1, 0); im.sy = y + 1; P.actors.add(im); P.tween({ targets: im, scaleY: 1, delay: 250, duration: 420, ease: 'Back.easeOut' }); this.cull(P, im, x - 30, y - 40, 60, 60); if (k.includes('flag')) P.flags.push({ i, im });
  },

  // ---------- guns ----------
  act(P, p) {
    if (p.cool > 0 || p.stun > 0 || p.twirl > 0) return; p.cool = RELOAD;
    P.tell(p, 'fire', Math.round(p.x), Math.round(p.y), +p.ang.toFixed(2), Math.round(p.vx), Math.round(p.vy)); this.fire(P, p, p.x, p.y, p.ang, p.vx, p.vy);
  },
  fire(P, p, x, y, a, vx, vy) {
    const c = Math.cos(a), s = Math.sin(a); p.rock = Math.max(p.rock, 0.45); const near = this.seen(P, x, y, 60); if (near) { sfx.play(p.me ? 'boom' : 'drum'); if (p.me) P.shake(0.12); }
    for (const side of [-1, 1]) for (const n of [-1, 0, 1]) {
      const h = a + side * Math.PI / 2 - side * n * 0.13, bx = x + c * n * 11 - s * side * 9, by = y + (s * n * 11 + c * side * 9) * TILT, im = P.pool.pop() || P.S.add.image(0, 0, 'fl_ball'); if (!im.parentContainer) P.actors.add(im);
      im.setVisible(true); P.balls.push({ x: bx, y: by, vx: Math.cos(h) * BALL_V + vx * 0.4, vy: Math.sin(h) * BALL_V + vy * 0.4, t: 0, T: RANGE / BALL_V, by: p, im }); if (near) this.smoke(P, bx - s * side * 5, by + c * side * 4 - 5, 0.8);
    }
  },
  shots(P, dt) {
    for (let i = P.balls.length - 1; i >= 0; i--) {
      const b = P.balls[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt * TILT; const q = b.t / b.T; let end = q >= 1 || shoreAt(b.x, b.y) < -8;
      const o = P.players.find(o => o !== b.by && !o.gone && gap(o.x, o.y, b.x, b.y) < HIT_R);
      if (o) { end = true; P.puff(b.x, b.y - 10, 0xc08a58, 7, 95, 'pt_px', 0.6, 160); P.puff(b.x, b.y - 10, 0xffffff, 4, 40, 'pt_puff', 0.4, 0); if (P.owns(o)) this.struck(P, o, b); } else if (end) this.splash(P, b.x, b.y, 1);
      b.im.setPosition(snap(b.x, 1), snap(b.y - 9 * (1 - q) - Math.sin(q * Math.PI) * 9, 1)); b.im.sy = b.y + 8; if (end) { b.im.setVisible(false); P.pool.push(b.im); P.balls.splice(i, 1); }
    }
  },
  struck(P, o, b) {
    if (o.safe > P.t || o.twirl > 0) return; o.safe = P.t + 2.6; o.stun = 0.45; o.rock = 1.3; const m = Math.hypot(b.vx, b.vy) || 1; o.kx += b.vx / m * 95; o.ky += b.vy / m * 95; o.av = (Math.random() < 0.5 ? -1 : 1) * 3;
    if (o.me) { sfx.play('explode'); P.shake(0.4); } this.spill(P, o, b.by);
  },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    const left = TIME - P.t, me = P.me; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < RUSH ? 0xff6a5a : 0xffd75e);
    if (left < RUSH && !P.rush) { P.rush = true; P.shout('Double points!', GOLD, 92, 10); sfx.play('alarm'); }
    for (const s of P.slots) if (s.cur == null && P.t > s.next && left > 2) this.spawn(P, s);
    for (const p of P.players) for (const q of P.players) if (p !== q && p.carry != null && p.carry === q.carry && P.owns(p) && (p.got > q.got || (p.got === q.got && p.id > q.id))) { p.carry = null; if (p.me) P.float(p.x, p.y - 40, 'Too slow!', CREAM); }
    this.weather(P, dt); this.shots(P, dt);
    const c = me.carry != null ? P.cargo[me.carry] : null; me.aim = this.bound(me);
    if (c && P.said1 !== c.id) { P.said1 = c.id; P.hold = Math.min(P.hold || 0, P.t + 0.8); } if (!c) P.said1 = null;
    if (P.t > (P.hold || 0)) { if (c) P.ask(c.item.t, 'Heading for: ' + P.spec.cats[me.aim].name + '?', PLACES[me.aim].col, true); else P.ask(P.rush ? 'Double points!' : 'Sail over floating cargo', 'Then take it where it belongs', P.rush ? GOLD : CREAM); }
    if (P.rowT !== me.right - me.wrong) { P.rowT = me.right - me.wrong; P.passText.setText(`${P.rowT}/${NEED}`).setColor(P.rowT >= NEED ? GOOD : GOLD); }
  },
  // the harbor ahead: the one nearest the bow, a little sticky so it does not flicker
  bound(p) {
    let best = 0, bs = 1e9; PLACES.forEach((q, i) => { const d = gap(p.x, p.y, ...q.dock), s = Math.abs(turnTo(p.ang, Math.atan2((q.dock[1] - p.y) / TILT, q.dock[0] - p.x))) * Math.min(1, d / 130) + d / 1500 - (p.aim === i ? 0.18 : 0); if (s < bs) { bs = s; best = i; } }); return best;
  },
  weather(P, dt) {
    for (const s of P.storms) {
      const k = P.t - s.t; if (k < -WARN || k > STORM_T || s.done) continue; const o = P.spouts[s.i % 2];
      if (o.s !== s) { o.s = s; if (s.i % 2 === 0) { sfx.play('alarm'); P.shout('Waterspout!', '#bfeef8', 92, 14); } }
      o.k = k; [o.x, o.y] = this.stormAt(s, Math.max(0, k)); if (k >= STORM_T - 0.05) { s.done = true; o.s = null; }
    }
  },

  // ---------- sharing ----------
  event(P, p, type, a) {
    if (type === 'fire') return this.fire(P, p, ...a);
    const c = this.find(P, a[0]); if (!c) return;
    if (type === 'give') this.give(P, p, c, a[1], a[2], a[3]);
    else if (type === 'spill') { if (p.carry === c.id) p.carry = null; this.toss(P, c, a[1], a[2], a[3], a[4]); this.reward(P, P.players.find(q => q.id === a[5])); p.rock = 1.2; }
    p.lost = c.id; p.lostT = P.t + 0.7;
  },
  pack(p) { return [Math.round(p.ang * 100) / 100, Math.round(p.sail * 9), p.carry ?? -1, p.got || 0, p.right, p.wrong]; },
  unpack(P, p, a) {
    p.toAng = a[0]; p.sail = a[1] / 9; p.got = a[3]; p.right = a[4]; p.wrong = a[5];
    const id = a[2] < 0 ? null : a[2]; if (id === p.carry || (id != null && id === p.lost && P.t < p.lostT)) return;
    const c = id != null && this.find(P, id); p.carry = c && c.st !== 'give' && c.st !== 'toss' ? id : null; if (c && p.carry === id) this.taken(P, c);
  },

  // ---------- pictures ----------
  // the shell's hero stays below deck; each player gets a ship, a shadow and a name
  outfit(P, p) {
    const S = P.S; p.ship = S.add.image(p.x, p.y, 'fl_ship' + p.i, 0).setOrigin(SHIP.ax / SHIP.fw, SHIP.ay / SHIP.fh); P.actors.add(p.ship); p.shade = S.add.image(p.x, p.y, 'fl_shade', 0).setOrigin(38 / 96, 34 / 64); P.shadows.add(p.shade);
    p.box = S.add.image(0, 0, 'fl_cargo0').setVisible(false); P.actors.add(p.box);
    p.label = P.text(0, 0, p.me ? 'You' : p.name, 12, TEAM[p.i]).setStroke('#120a18', 3); P.signs.add(p.label); p.chip.addAt(S.add.rectangle(0, 8, 108, 3, numOf(TEAM[p.i])), 1);
    if (p.mark) p.mark.setVisible(false);
  },
  draw(P, dt) {
    const me = P.me, t = P.t + 9, k = 1 - Math.exp(-dt * 3.2); if (!me.ship) P.players.forEach(p => this.outfit(P, p));
    // the camera looks a little ahead of the bow
    const v = P.lead || (P.lead = [0, 0]); v[0] += (clamp(me.vx * 0.5, -70, 70) - v[0]) * Math.min(1, dt * 1.8); v[1] += (clamp(me.vy * 0.3, -34, 34) - v[1]) * Math.min(1, dt * 1.8);
    let lx = 0, ly = 0; PLACES.forEach((q, i) => { const n = clamp(1.6 - gap(me.x, me.y, ...q.dock) / 130, 0, 1); lx += LOOK[i][0] * n; ly += LOOK[i][1] * n; }); lx += v[0] * (1 - Math.min(1, Math.abs(lx) / 60)); ly += v[1] * (1 - Math.min(1, Math.abs(ly) / 40));      // near a harbor, look at the harbor
    P.camX += (clamp(me.x - 240 + lx, 0, WW - 480) - P.camX) * k * 1.6; P.camY += (clamp(me.y - 156 + ly, 0, WH - 270) - P.camY) * k * 1.6;
    const X = P.camX, Y = P.camY; for (const q of P.still) q.im.visible = q.x < X + 484 && q.x2 > X - 4 && q.y < Y + 274 && q.y2 > Y - 4;
    for (const p of P.players) this.vessel(P, p, dt, t);
    for (const id in P.cargo) this.boat(P, P.cargo[id], dt);
    this.water(P, dt, t); this.shores(P, dt, t); this.sky2(P, dt, t); this.guide(P, t);
  },
  vessel(P, p, dt, t) {
    const on = !p.gone && this.seen(P, p.x, p.y, 60); if (!P.owns(p) && p.toAng != null) { p.ang += turnTo(p.ang, p.toAng) * Math.min(1, dt * 10); p.rock *= Math.exp(-dt * 2.4); }
    p.ship.setVisible(on); p.shade.setVisible(on); p.box.setVisible(on && p.carry != null); p.label.setVisible(on && (!p.bot && !p.me || P.t < 4)); if (!on) return;
    const f = frameOf(p.ang), st = p.sail < 0.22 ? 0 : p.sail < 0.68 ? 1 : 2, bob = Math.sin(t * 2.1 + p.i * 2) * 1.2, x = snap(p.x, 1), y = snap(p.y + bob, 1), tilt = clamp((p.av || 0) * 1.7, -6, 6) + Math.sin(t * 1.7 + p.i) * 1.3 + Math.sin(t * 15) * p.rock * 11;
    p.ship.setFrame(st * 32 + f).setPosition(x, y).setAngle(tilt).setAlpha(p.safe > P.t && P.t > 0 && !(p.stun > 0) ? (Math.floor(t * 12) % 2 ? 0.6 : 1) : 1); p.ship.sy = p.y; p.shade.setFrame(f).setPosition(x, snap(p.y, 1));
    if (p.carry != null) { const c = P.cargo[p.carry]; if (c) p.box.setTexture(c.im.texture.key); p.box.setPosition(x - Math.cos(p.ang) * 21, y - 19 - Math.sin(p.ang) * 21 * TILT).setScale(0.8).setAngle(tilt); p.box.sy = p.y + (Math.sin(p.ang) < 0.75 ? 0.4 : -0.4); }
    p.label.setPosition(x, y + 16);
    // the wake: a curl off each side of the bow, and froth behind
    const sp = P.owns(p) ? Math.hypot(p.vx, p.vy) : p.mv ? 110 : 0; p.trail += dt * (sp > 24 ? 6 + sp * 0.12 : 0);
    while (p.trail > 1) { p.trail -= 1; const c = Math.cos(p.ang), s = Math.sin(p.ang); for (const e of [-1, 1]) this.froth(P, p.x + c * 19 - s * e * 6, p.y + (s * 19 + c * e * 6) * TILT, -s * e * sp * 0.24, c * e * sp * 0.24 * TILT, 0.8); this.froth(P, p.x - c * 26 + (Math.random() - 0.5) * 8, p.y - s * 26 * TILT + (Math.random() - 0.5) * 5, 0, 0, 1.2); }
  },
  water(P, dt, t) {
    const X = snap(P.camX, 1) - 4, Y = snap(P.camY, 1) - 4; P.light.forEach((q, i) => { q.setPosition(X, Y); q.tilePositionX = Math.round(X + (i ? t * 7 : -t * 9)); q.tilePositionY = Math.round(Y + (i ? -t * 4 : t * 5) + i * 97); });
    for (const f of P.foam) { if (f.t <= 0) { if (f.im.visible) f.im.visible = false; continue; } f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; const q = 1 - f.t / f.T, n = q < 0.2 ? 0 : q < 0.5 ? 1 : q < 0.78 ? 2 : 3; if (f.n !== n) { f.n = n; f.im.setTexture('fl_foam' + n); } f.im.visible = true; f.im.x = Math.round(f.x); f.im.y = Math.round(f.y); f.im.alpha = Math.min(0.9, f.t / f.T * 1.6); }
    // crests are born near the camera and slide with the wind
    for (const c of P.crests) {
      c.t += dt; if (c.t < 0) continue; if (c.t > c.T || c.x < P.camX - 30 || c.x > P.camX + 510 || c.y < P.camY - 20 || c.y > P.camY + 290) { c.x = P.camX + Math.random() * 500 - 10; c.y = P.camY + Math.random() * 280 - 5; c.t = 0; c.T = 1.1 + Math.random() * 1.2; c.ok = shoreAt(c.x, c.y) > 26 && deepAt(c.x, c.y) > 0.2; c.im.visible = c.ok; }
      if (!c.ok) continue; const q = c.t / c.T; c.x -= dt * 11; c.y += dt * 4; const n = q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.75 ? 2 : 3; if (c.n !== n) { c.n = n; c.im.setTexture('fl_crest' + n); } c.im.x = Math.round(c.x); c.im.y = Math.round(c.y); c.im.alpha = Math.sin(q * Math.PI) * 0.8;
    }
    for (const s of P.surf) { const q = (t * 0.42 + s.k + s.f / 3) % 1; const a = Math.sin(q * Math.PI) ** 1.5; s.im.alpha = a; if (a < 0.12) s.im.visible = false; }
    for (const l of P.life) { l.a += Math.sin(t * 0.7 + l.x) * dt * 0.8; if (deepAt(l.x, l.y) < 0.2 || blockAt(l.x, l.y) < 30) { const [u, w] = awayFrom(l.x, l.y); l.a += clamp(turnTo(l.a, Math.atan2(w, u)), -2 * dt, 2 * dt); } l.x += Math.cos(l.a) * l.v * dt; l.y += Math.sin(l.a) * l.v * dt * TILT; l.im.setPosition(Math.round(l.x), Math.round(l.y)).setFlipX(Math.cos(l.a) < 0).setVisible(this.seen(P, l.x, l.y, 30)); }
    // a dolphin beside you now and then, a whale further off
    const d = P.dolph; if (d.t <= 0 && t > d.next + 9) { const a = P.me.ang + (Math.random() < 0.5 ? 0.6 : -0.6), x = P.me.x + Math.cos(a) * 85, y = P.me.y + Math.sin(a) * 85 * TILT; if (blockAt(x, y) > 40) { Object.assign(d, { x, y, d: Math.cos(P.me.ang) >= 0 ? 1 : -1, t: 1, more: d.more > 0 ? d.more - 1 : 2 }); this.splash(P, x, y); } d.next = t - 9 + (d.more > 0 ? 1.5 : 7); }
    if (d.t > 0) { d.t -= dt * 1.15; const q = 1 - d.t; d.im.setVisible(d.t > 0).setPosition(d.x + d.d * (q * 62), d.y - Math.sin(q * Math.PI) * 27).setFlipX(d.d < 0).setRotation(d.d * (q - 0.5) * 1.9); if (d.t <= 0) this.splash(P, d.x + d.d * 62, d.y); }
    const w = P.whale; if (w.t <= 0 && t > w.next + 9) { const x = P.me.x + (Math.random() < 0.5 ? -1 : 1) * 130, y = P.me.y + (Math.random() - 0.5) * 120; w.next = t - 9 + 3; if (blockAt(x, y) > 60 && deepAt(x, y) > 0.5) { w.t = 5; w.x = x; w.y = y; w.next = t + 14; } }
    if (w.t > 0) { w.t -= dt; const tail = w.t < 1.6, q = tail ? w.t / 1.6 : (5 - w.t) / 3.4, up = Math.min(1, Math.sin(q * Math.PI) * 1.8); w.im.setVisible(w.t > 0).setTexture(tail ? 'fl_whale1' : 'fl_whale0').setOrigin(0.5, 0.9).setPosition(w.x + (tail ? 24 : 0), w.y).setScale(1, Math.max(0.05, up)); w.im.sy = w.y; if (!tail && q > 0.3 && q < 0.6 && Math.random() < dt * 40) P.puff(w.x + 8, w.y - 26, 0xe8fbff, 2, 60, 'pt_puff', 0.8, 90); }
  },
  shores(P, dt, t) {
    for (const p of P.palms) if (p.im.visible) { const f = [0, 1, 2, 1][Math.floor(t * 2.6 + p.k * 7) % 4]; if (p.f !== f) { p.f = f; p.im.setTexture(`fl_palm${p.v}_${f}`); } }
    for (const q of P.flags) if (q.im.visible) q.im.setTexture(`fl_flag_${PLACES[q.i].id}_${Math.floor(t * 6 + q.im.x) % 3}`);
    P.cheer = P.cheer.map(v => Math.max(0, v - dt)); P.kickT = Math.max(0, P.kickT - dt);
    for (const q of P.folk) if (q.im.visible) q.im.y = q.y - (P.cheer[q.at] ? Math.abs(Math.sin(t * 8 + q.i)) * 7 : 0);
    P.hulls.forEach((h, i) => { h.setAngle(Math.sin(t * 0.9 + i * 1.7) * 0.9); });
    P.kicker.setTexture(P.kickT > 0 ? 'fl_mule2' : 'fl_mule0').setY(462 - (P.kickT > 0.3 ? 3 : 0));
    // the mule train between the mine and the quay
    const len = P.roadL || (P.roadL = ROAD.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - ROAD[i][0], q[1] - ROAD[i][1]), 0));
    const show = X => X < 330; for (const m of P.mules) { m.im.setVisible(show(P.camX)); if (!m.im.visible) continue; let s = (t * 15 + m.i * 52) % (len * 2), back = s > len; if (back) s = len * 2 - s; let i = 1; while (i < ROAD.length - 1 && s > Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1])) { s -= Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]); i++; } const a = ROAD[i - 1], b = ROAD[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = s / l, y = a[1] + (b[1] - a[1]) * q + 4; m.im.setPosition(Math.round(a[0] + (b[0] - a[0]) * q), Math.round(y)).setFlipX((b[0] < a[0]) !== back).setTexture('fl_mule' + Math.floor(t * 4 + m.i) % 2); m.im.sy = y; }
  },
  sky2(P, dt, t) {
    for (const c of P.clouds2) { c.x -= dt * 9; c.y += dt * 3; if (c.x < -220) c.x = WW + 200; if (c.y > WH + 120) c.y = -120; c.im.setPosition(Math.round(c.x), Math.round(c.y)).setVisible(this.seen(P, c.x, c.y, 230)); }
    for (const g of P.gulls) { g.a += dt * (0.5 + 0.2 * Math.sin(t * 0.3 + g.i)) * (g.i % 2 ? 1 : -1); g.x += Math.cos(g.a) * 42 * dt; g.y += Math.sin(g.a) * 30 * dt; const on = this.seen(P, g.x, g.y, 40), glide = (t * 0.4 + g.i * 0.3) % 1 < 0.45, f = glide ? 1 : [0, 1, 2, 1][Math.floor(t * 9 + g.i) % 4]; g.im.setVisible(on); g.sh.setVisible(on); if (on) { g.im.setTexture('fl_gull' + f).setPosition(snap(g.x, 1), snap(g.y - 34, 1)); g.sh.setPosition(snap(g.x + 22, 1), snap(g.y, 1)).setScale(0.8, 0.5); } }
    for (const q of P.toucans) { const a = t * 0.35 + q.i * 0.5, x = 1245 + Math.cos(a) * 105, y = 580 + Math.sin(a * 2) * 34 + q.i * 14; q.im.setVisible(this.seen(P, x, y, 20)).setPosition(x, y).setFlipX(Math.sin(a) > 0).setTexture('fl_toucan' + Math.floor(t * 8 + q.i) % 2); }
    for (const g of P.gusts) { g.t += dt * (P.rush ? 1.6 : 1); if (g.t > g.T) { g.t = 0; g.T = 1.3 + Math.random(); g.x = P.camX + 60 + Math.random() * 440; g.y = P.camY + 40 + Math.random() * 200; } const q = g.t / g.T; g.im.setPosition(g.x + Math.cos(WIND) * q * 150, g.y + Math.sin(WIND) * TILT * q * 150).setAlpha(Math.sin(q * Math.PI) * (P.rush ? 0.75 : 0.4)); }
    // waterspouts: first a dark whirl grows on the sea, then the funnel comes down
    P.spouts.forEach(o => {
      const s = o.s, on = !!s && this.seen(P, o.x, o.y, 200); for (const q of [o.w, o.f]) q.setVisible(on); if (!on) return; const grow = clamp((o.k + WARN) / WARN, 0, 1), die = clamp((STORM_T - o.k) / 1.2, 0, 1), up = clamp((o.k + 0.9) / 0.9, 0, 1) * die;
      o.w.setTexture('fl_whirl' + Math.floor(t * 12) % 4).setPosition(o.x, o.y).setScale((0.35 + grow * 0.65) * (0.5 + die * 0.5)).setAlpha(grow * die); o.f.setTexture('fl_spout' + Math.floor(t * 13) % 8).setPosition(o.x, o.y + 4).setScale(0.5 + up * 0.35, Math.max(0.02, up * 0.78)); const me = P.me, hid = me.y < o.y + 6 && me.y > o.y - 160 && Math.abs(me.x - o.x) < 66; o.f.alpha += ((hid ? 0.38 : 0.92) - o.f.alpha) * Math.min(1, dt * 8); o.f.sy = o.y;
      if (up > 0.2 && Math.random() < dt * 34) { const a = Math.random() * TAU; P.puff(o.x + Math.cos(a) * 20, o.y + Math.sin(a) * 12, 0xe8fbff, 1, 80, 'pt_puff', 0.6, 60); } if (o.k > 0 && gap(o.x, o.y, P.me.x, P.me.y) < 120) P.shake(0.04);
    });
  },
  // where everything is: badges at the edge, boards at the harbors, rings on the water, the gun sight
  guide(P, t) {
    const me = P.me, held = me.carry != null, X = P.camX, Y = P.camY, used = [];
    const edge = (o, x, y, half) => { const dx = x - X - 240, dy = y - Y - 150, k = Math.min((237 - half - 9) / Math.max(1, Math.abs(dx)), (dy < 0 ? 88 : 84) / Math.max(1, Math.abs(dy))), flat = Math.abs(dx) * k < 236 - half - 10; let ax = 240 + dx * k, ay = 150 + dy * k; for (const u of used) if (Math.abs(u[0] - ax) < u[2] + half + 4 && Math.abs(u[1] - ay) < 19) { if (flat) ax = u[0] + (u[0] > 240 ? -1 : 1) * (u[2] + half + 6); else ay = u[1] + (ay >= u[1] && u[1] < 215 || u[1] < 80 ? 19 : -19); } used.push([ax, ay, half]); o.c.setPosition(Math.round(ax), Math.round(ay)); const a = Math.atan2(dy, dx), side = !flat; o.tip.setPosition(side ? Math.sign(dx) * (half + 5) : clamp(Math.cos(a) * 60, 6 - half, half - 6), side ? 0 : Math.sign(dy) * 13).setRotation(side ? (dx > 0 ? 0 : Math.PI) : dy > 0 ? Math.PI / 2 : -Math.PI / 2); };
    const away = PLACES.map(q => { const x = q.dock[0] - X, y = q.dock[1] - Y; return x < 80 || x > 396 || y < 58 || y > 250; });
    PLACES.forEach((q, i) => { const c = P.boards[i], on = held && me.aim === i; c.setVisible(!away[i]); if (away[i]) return; c.x = snap(clamp(BOARDS[i][0], X + c.half + 5, X + 475 - c.half), 1); c.y = snap(clamp(BOARDS[i][1], Y + 62, Y + 242), 1); c.list[1].setVisible(on); c.list[0].setVisible(!on); used.push([c.x - X, c.y - Y, c.half]); });
    PLACES.forEach((q, i) => {
      const b = P.badges[i], off = away[i], on = held && me.aim === i; b.c.setVisible(off); P.docks[i].setAlpha(held ? 0.75 + 0.25 * Math.sin(t * (me.moor > 0 ? 25 : 5)) : 0.42);
      if (off) { edge(b, ...q.dock, b.w / 2); if (b.on !== on) { b.on = on; b.gold.setVisible(on); b.dark.setVisible(!on); b.t.setColor(on ? INK : CREAM); } b.c.setScale(on ? 1 + 0.04 * Math.sin(t * 7) : 1); }
    });
    const o = P.spouts.filter(s => s.s && !this.seen(P, s.x, s.y, -14)).sort((a, b) => gap(a.x, a.y, me.x, me.y) - gap(b.x, b.y, me.x, me.y))[0]; P.spoutTag.c.setVisible(!!o && gap(o.x, o.y, me.x, me.y) < 480); if (P.spoutTag.c.visible) edge(P.spoutTag, o.x, o.y - 6, P.spoutTag.w / 2);
    const ready = me.cool <= 0 && !(me.stun > 0), prey = ready && P.t > 0 && this.prey(P, me); P.aimIm.setVisible(!!prey); if (prey) P.aimIm.setPosition(prey.x, prey.y - 3).setScale(1.25 + 0.1 * Math.sin(t * 12)).setAlpha(0.9);
    for (const l of P.load) l.setVisible(me.cool > 0); if (me.cool > 0) { P.load[0].setPosition(me.x, me.y + 22); P.load[1].setPosition(me.x - 11, me.y + 22).setScale(1 - me.cool / RELOAD, 1); }
  },
  // somebody a broadside would hit right now
  prey(P, p) { return P.players.find(o => { if (o === p || o.gone || o.safe > P.t) return false; const d = gap(p.x, p.y, o.x, o.y); return d < RANGE + 8 && d > 12 && Math.abs(Math.cos(Math.atan2((o.y - p.y) / TILT, o.x - p.x) - p.ang)) < 0.14 + 18 / d; }); },

  // ---------- rivals, and the test robots ----------
  // Which way to push the keys to reach a spot, going round land and waterspouts.
  steer(P, p, x, y) {
    const d = gap(p.x, p.y, x, y), a = Math.atan2((y - p.y) / TILT, x - p.x), clear = h => { for (const s of [24, 50, 80, 115]) { if (s > d - 10 && s > 24) break; const u = p.x + Math.cos(h) * s, v = p.y + Math.sin(h) * s * TILT; if (blockAt(u, v) < 23) return false; for (const o of P.spouts) if (o.s && gap(o.x, o.y, u, v) < 66) return false; } return true; };
    let to = a; if (!clear(a)) for (const o of [0.35, 0.7, 1.05, 1.4, 1.8, 2.3]) { if (clear(a + o * p.side)) { to = a + o * p.side; break; } if (clear(a - o * p.side)) { to = a - o * p.side; if (o > 0.5) p.side = -p.side; break; } }
    if (d < 6) return [0, 0]; const e = Math.round(to / (Math.PI / 4)) * Math.PI / 4; return [Math.round(Math.cos(e)), Math.round(Math.sin(e))];
  },
  want(P, p) { let best = null, bs = 1e9; for (const id in P.cargo) { const c = P.cargo[id]; if (c.st !== 'float' || P.players.some(o => o !== p && o.bot && o.want === c.id)) continue; const s = gap(p.x, p.y, c.x, c.y) ; if (s < bs) { bs = s; best = c; } } return best; },
  // They read slowly, are often wrong, and shoot now and then: at you, only once in a while.
  bot(P, p, dt) {
    const go = (x, y) => { [p.ix, p.iy] = this.steer(P, p, x, y); }, mean = o => P.t > 15 && (o.bot || P.t > (o.peace || 0));
    if (p.cool <= 0 && Math.random() < dt * 0.8) { const o = this.prey(P, p); if (o && o.carry != null && mean(o)) { if (!o.bot) o.peace = P.t + 11; this.act(P, p); } }
    if (p.wait > 0) { p.wait -= dt; go(...(p.idle || [700, 380])); return; }
    if (p.carry != null) {
      const c = P.cargo[p.carry]; if (!c) { p.carry = null; return; }
      if (p.forId !== c.id) { p.forId = c.id; p.wait = 1.6 + Math.random() * 1.8; p.idle = [p.x + Math.cos(p.ang) * 200, p.y + Math.sin(p.ang) * 140]; p.to = p.told === c.id || Math.random() < p.skill ? c.item.b : Math.floor(Math.random() * 3); return; }
      go(...PLACES[p.to].dock); return;
    }
    p.forId = null;
    let c = P.cargo[p.want]; if (!c || c.st !== 'float') { c = this.want(P, p); p.want = c ? c.id : null; if (!c) { go(700, 380); return; } } go(c.x, c.y);
  },

  over(P) { return P.t >= TIME; },
  passed(P, p) { P.sky.setVisible(true); return p.right - p.wrong >= NEED; },
  stars(P, p) { return p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1; },
};
