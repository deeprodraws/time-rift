// The Long March (chapter 23): a chase, seen from the side. An army is right behind you. Run, jump, sprint: over the hills,
// across a river on rafts, over a bridge that falls apart behind you, ahead of an avalanche, to the far northwest.
// The course and the pursuers are in march-course.js. What the game says about history comes from the textbook only.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { canvasTex } from '../../fight/paint.js';
import { faceKey } from '../../core/skin.js';
import { ZONE, zoneOf, GOAL, ROCKS, RAFTS, raft, BRIDGE, PLANK, HOLES, FORKS, ASK, RISE, deck, hill, gapAt, LEAD, speed, passes, dropped, floorAt, FOOD, SHELFS } from './march-course.js';
import { paintAll, LAYERS, CHUNK, CHUNKS } from './march-art.js';

const RUN = 146, GRAV = 960, JUMP = 332, JUMP2 = 290, DASH = 262, OK = 4, SEA = 236;
const SHOUT = [null, 'Jump the rafts!', 'The bridge!', 'Avalanche!', 'Sunrise!'], NEED = 3, BLUE = 0x3c78e0, RED = 0xd84848;
const t0 = P => P.t, f1 = v => Math.max(0, v);

export const march = {
  id: 'march', rivals: 3, quietNames: true, ownGoal: true, name: 'The Long March', line: 'China, 1934. An army is right behind you. Run for the far northwest!',
  how: [['Arrows', 'Run and jump. Jump again in the air'], ['SPACE', 'Sprint! It also bumps a rival'], ['Forks', 'Two roads, two answers: take the right one']],
  goal: { text: `${NEED} of 5 forks right, and caught no more than ${OK} times` }, endWord: 'Safe!',
  sky: S => { paintAll(S); return canvasTex(S, 'lm_title', 480, 270, p => { const im = k => S.textures.get(k).getSourceImage(); p.c.drawImage(im('lm_sky0'), 0, 0); p.c.drawImage(im('lm_far0'), 0, 0); p.c.drawImage(im('lm_mid0'), -60, 0); p.c.drawImage(im('lm_land0'), -20, 0); }); },

  build(P) {
    const { S } = P; paintAll(S); P.cards = null; const add = (c, x, y, k, ox = 0.5, oy = 1) => { const im = S.add.image(x, y, k).setOrigin(ox, oy); c.add(im); return im; };
    P.sky.setTexture('lm_sky0'); P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    P.zones = [0, 1, 2, 3, 4].map(z => ({ sky: add(P.back, 0, 0, 'lm_sky' + z, 0, 0) })); for (const kind of ['far', 'mid']) P.zones.forEach((q, z) => { q[kind] = add(P.back, 0, 0, `lm_${kind}${z}`, 0, 0); });
    P.water = S.add.tileSprite(1836, SEA - 14, 1138, 52, 'lm_water').setOrigin(0); P.floor.add(P.water); P.mist = S.add.tileSprite(BRIDGE[0] - 10, 214, BRIDGE[1] - BRIDGE[0] + 20, 60, 'lm_mist').setOrigin(0); P.floor.add(P.mist);
    P.land = Array.from({ length: CHUNKS }, (_, i) => add(P.floor, i * CHUNK, 0, 'lm_land' + i, 0, 0));
    P.rafts = RAFTS.map(r => { const im = add(P.floor, r.x0, 0, 'lm_raft', 0.5, 0); im.r = r; return im; });
    P.planks = []; for (let x = BRIDGE[0]; x < BRIDGE[1]; x += PLANK) if (!HOLES.some(h => x + PLANK / 2 > h[0] && x + PLANK / 2 < h[1])) { const im = add(P.floor, x + PLANK / 2, deck(x + PLANK / 2), 'lm_plank' + (Math.round(x / PLANK) % 2), 0.5, 0); im.x0 = x; im.at = 1e9; P.planks.push(im); }
    P.ropes = []; for (let x = BRIDGE[0]; x < BRIDGE[1]; x += 44) { const im = add(P.floor, x, deck(x) + 4, 'lm_rope', 0, 1); im.x0 = x; im.at = 1e9; im.setRotation(Math.atan2(deck(x + 44) - deck(x), 44)); P.ropes.push(im); }
    P.rocks = ROCKS.map((x, i) => add(P.floor, x, hill(x) + 3, x > 4500 && x < 6500 ? 'lm_ice' : 'lm_rock' + i % 2)); P.food = FOOD.map(([x, y]) => add(P.fx, x, y, 'lm_food', 0.5, 0.5));
    // the forks: a blue door on the high road, a red one below it, and what they say on two signs up top
    P.forks = FORKS.map(([x, y], i) => { const q = (P.spec.forks || P.facts.forks)[i], high = P.rnd() < 0.5; return { x, y, q, high, said: high ? [q.yes, q.no] : [q.no, q.yes], doors: [add(P.floor, x, y - RISE + 1, 'lm_door0'), add(P.floor, x, y + 1, 'lm_door1')] }; });
    P.signs2 = [BLUE, RED].map((col, k) => { const c = S.add.container(k ? 354 : 126, 66).setVisible(false); c.add([S.add.rectangle(0, 0, 216, 22, 0x120a18), S.add.rectangle(0, 0, 212, 18, col), S.add.rectangle(0, -8, 212, 2, 0xffffff, 0.35), S.add.image(-93, 0, 'lm_arrow').setFlipY(!!k), c.t = P.text(10, 0, '', 16, '#ffffff')]); P.hud.add(c); return c; });
    P.gate = add(P.floor, GOAL + 40, 210, 'lm_gate'); P.fans = Array.from({ length: 9 }, (_, i) => { const im = add(P.floor, GOAL + 74 + i * 13, 208 + (i % 2) * 3, 'lm_m' + i % 4); im.y0 = im.y; im.setFlipX(true); return im; });
    // the pursuers, and the wall of snow that takes over in the mountains
    P.army = Array.from({ length: 11 }, (_, i) => { const im = add(P.actors, 0, 0, 'lm_sol'); im.behind = -8 - i * 17 - (i % 3) * 5; im.i = i; im.sy = 400 + i; return im; }); P.beams = [0, 1].map(i => { const im = add(P.fx, 0, 0, 'lm_beam', 0, 0.5).setBlendMode('ADD'); im.i = i; return im; }); P.boats = [0, 1].map(i => { const im = add(P.actors, 0, 0, 'lm_boat'); im.behind = -20 - i * 92; im.sy = 390 + i; return im; });
    P.snow = [0, 1, 2, 3, 4, 5].map(i => { const im = add(P.fx, 0, 0, 'lm_ava' + i % 2, 0.5, 0.5); im.i = i; return im; }); P.flakes = Array.from({ length: 34 }, () => { const im = add(P.hud, Math.random() * 480, Math.random() * 250, 'lm_dot', 0.5, 0.5); im.v = 60 + Math.random() * 120; return im; });
    P.players.forEach((p, i) => Object.assign(p, { x: 120 + i * 24, dir: 0, dbl: 1, on: null, got: {}, food: 0, caught: 0, slow: 1, pace: [1, 1.03, 1, 1.05][i], F: -150, skill: 0.88 + P.rnd() * 0.08, buf: 0, coy: 0, safe: 120, toss: 0, fork: 0, right: 0, know: Array.from({ length: 5 }, () => P.rnd() < 0.66), trip: 0, seed: P.rnd() * 9 })); P.players.forEach(p => { p.y = p.ry = hill(p.x); p.rx = p.x; });
    // the whole way as a line: who is where, and how close the army is
    const H = P.hud; P.bar.setVisible(false); P.barBack.setVisible(false); H.add(S.add.rectangle(120, 48, 244, 5, 0x120a18).setOrigin(0, 0.5)); for (let z = 0; z < 5; z++) H.add(S.add.rectangle(122 + ZONE[z] / 8400 * 240, 48, (ZONE[z + 1] - ZONE[z]) / 8400 * 240 - 1, 3, [0xf08858, 0x9868c0, 0x5868b8, 0xb8dcff, 0xffd070][z]).setOrigin(0, 0.5));
    P.heads = P.players.map(p => { const im = S.add.image(0, 48, faceKey(S, p.cls, p.tone)).setDisplaySize(p.me ? 17 : 13, p.me ? 17 : 13); H.add(im); return im; }); H.bringToTop(P.heads[P.players.indexOf(P.me)]); P.chaser = add(H, 0, 48, 'lm_chaser', 0.5, 0.5); P.warn = add(H, 14, 130, 'lm_warn', 0, 0.5).setVisible(false);
    P.zone = -1; P.passText.setText('').setY(P.passText.y + 7); P.sayT = 0; P.place = 0;
  },

  // ---------- running ----------
  move(P, p, dt) {
    for (const k of ['stun', 'cool', 'buf', 'coy', 'trip', 'dropT']) if (p[k] > 0) p[k] -= dt; if (P.t < 0) { p.y = hill(p.x); return; }
    if (p.toss > 0) { p.toss = f1(p.toss - dt); const u = 1 - p.toss / 0.95; p.x = p.tx0 + (p.tx1 - p.tx0) * u; p.y = p.ty0 + (p.ty1 - p.ty0) * u - Math.sin(u * 3.1416) * 92; p.vx = 60; p.vy = 0; p.mv = false; p.on = null; if (!p.toss) { p.y = p.ty1; p.blink = P.t + 1.1; p.trip = 0.6; } return; }
    const up = p.iy < 0, down = p.iy > 0; if (up && !p.wasUp) p.buf = 0.13; if (down && !p.wasDown && p.on && p.on.id[0] === 's') { p.dropT = 0.25; p.on = null; p.y += 6; } p.wasUp = up; p.wasDown = down;
    for (let left = dt; left > 1e-4; left -= 0.0125) this.slide(P, p, Math.min(left, 0.0125), up); if (p.ix) p.dir = p.ix > 0 ? 0 : 4; p.mv = !!p.on && Math.abs(p.vx) > 24;
    if (p.mv && Math.random() < dt * (p.dash > 0 ? 40 : 11)) P.puff(p.x - 6, p.y - 1, [0xe8b888, 0xc8a8d0, 0xa898d0, 0xffffff, 0xf0c890][zoneOf(p.x)], 1, 16, 'pt_px', 0.4, 0);
  },
  slide(P, p, dt, up) {
    const lag = p.bot ? p.pace * clamp(1 + (P.me.x - p.x) / 1400, 0.9, 1.14) : 1, sp = RUN * lag, ix = p.stun > 0 ? 0 : p.state ? (p.x < GOAL + 62 + p.i * 15 ? 0.6 : 0) : p.ix;
    if (p.dash > 0) { p.dash -= dt; p.vx = DASH; if (!p.on) p.vy = Math.min(p.vy, 40); } else p.vx += (ix * sp - p.vx) * (1 - Math.exp(-(p.on ? 12 : 6) * dt)); p.kx *= Math.exp(-5 * dt);
    if (p.on && p.on.raft) { const a = raft(p.on.raft, P.t), b = raft(p.on.raft, P.t - dt); p.x += a.x - b.x; } p.x = Math.max(20, p.x + (p.vx + p.kx) * dt);
    if (p.on) { const f = floorAt(p.x, p.y - 4, P.t, p.dropT > 0, p.F); if (f && f.y < p.y + 13) { p.on = f; p.y = f.y; p.dbl = 1; if (!gapAt(p.x) && f.id !== 'b') p.safe = p.x; } else { p.on = null; p.coy = 0.09; p.vy = 0; } }
    if (p.buf > 0 && p.stun <= 0 && !p.state) { if (p.on || p.coy > 0) { p.vy = -JUMP; p.on = null; p.coy = p.buf = 0; if (p.me) sfx.play('tick'); } else if (p.dbl) { p.dbl = 0; p.vy = -JUMP2; p.buf = 0; P.puff(p.x, p.y, 0xffffff, 4, 30, 'pt_px', 0.3, 0); if (p.me) sfx.play('tick'); } }
    if (!p.on) { p.vy += GRAV * dt * (up && p.vy < 0 ? 0.86 : 1); const y0 = p.y; p.y += p.vy * dt; if (p.vy > 0) { const f = floorAt(p.x, y0 - 1, P.t, p.dropT > 0, p.F); if (f && p.y >= f.y && y0 <= f.y + (f.id === 'g' ? 16 : 5)) { p.y = f.y; p.on = f; p.vy = 0; p.dbl = 1; } } else { const h = gapAt(p.x) ? 999 : hill(p.x); if (p.y > h) p.y = h; } }
  },
  // Up and away: over the pursuers' heads, to a place ahead of them.
  throw(P, p, to) {
    let x = Math.min(GOAL + 10, to), y; const next = FORKS[p.fork]; if (next && x > next[0] - 90 && next[0] - 90 > p.F + 95) x = next[0] - 90;      // before the next fork, so nobody is thrown past a question
    const r = RAFTS.find(r => r.x0 > x - 40); if (x > BRIDGE[0] - 20 && x < BRIDGE[1] - 10) { x = Math.max(x, BRIDGE[0] + 8); while (HOLES.some(h => x > h[0] - 16 && x < h[1] + 10)) x += 8; y = deck(x); }
    else if (r && gapAt(x) && x > 1800 && x < 3000) { const q = raft(r, P.t + 0.95); x = q.x; y = q.y; } else { while (gapAt(x) || gapAt(x + 14) || ROCKS.some(r => Math.abs(r - x) < 30)) x += 12; y = hill(x); }
    Object.assign(p, { toss: 0.95, tx0: p.x, ty0: Math.min(p.y, 250), tx1: x, ty1: y, dash: 0, kx: 0 });
  },
  mine(P, p) {
    if (p.state || p.toss > 0) { p.score = this.points(P, p); return; } const F = p.F;
    if (p.x < F + 6) { p.caught++; this.throw(P, p, F + (p.bot ? 290 : 185)); if (p.me) { sfx.play('boom'); P.shake(0.3); P.float(clamp(p.x, F + 20, 1e9), p.y - 44, 'Caught!', BAD, 18); } }
    else if (p.y > 268) { this.throw(P, p, zoneOf(p.x) === 2 ? Math.max(p.x - 60, F + 170) : Math.max(p.safe - 4, F + 120)); if (p.me) { sfx.play('gulp'); } P.puff(p.x, 232, zoneOf(p.x) === 1 ? 0xb8e0ff : 0xd8d0f0, 9, 70, 'pt_puff', 0.6, 60); }
    const fk = P.forks[p.fork];
    if (fk && p.x >= fk.x - 5) {
      p.fork++; const high = p.y < fk.y - RISE / 2 - 4, good = !(p.toss > 0) && high === fk.high, door = fk.doors[high ? 0 : 1];
      if (good) { p.right++; p.dash = 0.5; if (p.me) { door.setTexture(high ? 'lm_open0' : 'lm_open1'); sfx.play('ok'); P.float(p.x, p.y - 44, '+10', GOOD, 18); P.puff(fk.x, p.y - 16, 0xffe080, 12, 80, 'pt_star', 0.6, 40); } }
      else { if (!(p.toss > 0)) { p.stun = 0.65; p.trip = 1.2; p.vx = -90; p.vy = -130; p.on = null; } if (p.me) { sfx.play('bad'); P.shake(0.25); P.remember(fk.q.fact); fk.doors.forEach(d => d.setTexture(d === door ? (high ? 'lm_shut0' : 'lm_shut1') : d.texture.key)); P.float(p.x, p.y - 44, 'Blocked!', BAD, 18); } }
      if (p.me) { P.ask(good ? 'Right!' : 'Not that road', fk.q.fact, good ? GOOD : BAD); P.sayT = P.t + 2.2; P.signs2.forEach((c, k) => c.setAlpha((k === 0) === fk.high ? 1 : 0.3)); }
    }
    if (p.trip <= 0 && p.dash <= 0) for (const r of ROCKS) if (Math.abs(p.x - r) < 11 && p.y > hill(r) - 11) { p.trip = 1.2; p.stun = 0.38; p.vx = 70; p.vy = -120; p.on = null; if (p.me) { sfx.play('hit'); P.shake(0.12); } break; }
    if (p.dash > 0) for (const r of ROCKS) if (Math.abs(p.x - r) < 14 && p.y > hill(r) - 14) { p.vy = -210; p.on = null; p.trip = 0.5; }
    for (let i = 0; i < FOOD.length; i++) if (!p.got[i] && Math.abs(FOOD[i][0] - p.x) < 15 && Math.abs(FOOD[i][1] - p.y + 14) < 22) { p.got[i] = 1; p.food++; if (p.me) { sfx.play('pickup'); P.puff(FOOD[i][0], FOOD[i][1], 0xffe080, 6, 46, 'pt_px', 0.4, 0); } }
    if (p.dash > 0) for (const o of P.players) if (o !== p && !o.state && !(o.hitT > P.t) && Math.abs(o.x - p.x) < 18 && Math.abs(o.y - p.y) < 22) { o.hitT = P.t + 1; if (P.owns(o)) this.bump(P, o); else P.tell(p, 'bump', o.id); if (p.me) { sfx.play('hit'); P.puff(o.x, o.y - 14, 0xffffff, 6, 60, 'pt_px', 0.35, 0); } }
    if (p.x >= GOAL) { p.state = 1; p.pts = Math.round(P.t * 10) / 10; if (p.me) { sfx.play('treasure'); P.doneAt = P.t; P.float(p.x, p.y - 46, 'You made it!', GOOD, 18); } } p.score = this.points(P, p);
  },
  points(P, p) { const n = p.state ? P.players.filter(q => q !== p && q.state && q.pts && (q.pts < p.pts || (q.pts === p.pts && q.i < p.i))).length : 4; return Math.max(0, Math.round(Math.min(p.x, GOAL) / 100) + p.food + p.right * 10 - p.caught * 8 + [40, 25, 15, 8, 0][n]); },
  bump(P, o) { o.stun = 0.35; o.vx = 40; o.vy = -150; o.on = null; if (o.me) { sfx.play('hit'); P.shake(0.12); } },
  act(P, p) { if (p.cool > 0 || p.toss > 0 || p.state) return; p.cool = 1.5; p.dash = 0.3; sfx.play('whoosh'); P.puff(p.x - 8, p.y - 10, 0xffffff, 6, 50, 'pt_px', 0.35, 0); },
  event(P, p, type, a) { if (type === 'bump') { const o = P.players.find(q => q.id === (Array.isArray(a) ? a[0] : a)); if (o && P.owns(o) && !o.state && !(o.toss > 0)) this.bump(P, o); } },
  pack: p => [p.caught, p.food + p.right * 1000, p.toss > 0 ? 1 : 0, p.dash > 0 ? 1 : 0], unpack: (P, p, a) => { p.caught = a[0]; p.food = a[1] % 1000; p.right = Math.floor(a[1] / 1000); p.tossed = a[2]; p.dash = a[3] ? 0.1 : 0; },

  // A rival looks a little ahead: a gap or a rock is a reason to jump, and falling short is a reason to jump again.
  bot(P, p) {
    p.ix = 1; p.iy = 0; if (p.stun > 0 || p.toss > 0) return; const t = P.t, near = p.err > t, look = near ? 5 : 20;
    if (p.on) {
      const f = floorAt(p.x + look, p.y - 4, t, false, p.F), rock = ROCKS.find(r => r > p.x + 6 && r < p.x + (near ? 14 : 38)), next = Math.floor(p.x / 160); if (p.sec !== next) { p.sec = next; if (Math.sin(p.seed * 77 + next * 13.7) > p.skill * 2 - 1) p.err = t + 1.1; }
      if (!f || f.y > p.y + 26 || (rock && p.y > hill(rock) - 12)) { if (!p.wasUp) p.iy = -1; } else if (P.forks[p.fork] && p.x > P.forks[p.fork].x - 172) { const k = P.forks[p.fork]; if (p.know[p.fork] === k.high && p.y > k.y - 20 && p.x < k.x - 30 && !p.wasUp) p.iy = -1; } else { const s = SHELFS.find(s => !s[3] && s[0] > p.x + 4 && s[0] < p.x + 44 && s[2] < p.y - 12 && s[2] > p.y - 72); if (s && (Math.floor(s[0]) + p.i) % 3 && !p.wasUp) p.iy = -1; }
      if (p.cool <= 0 && !rock && f && t > 4 && Math.sin(t * 0.7 + p.seed) > 0.8) this.act2(P, p);
    } else if (p.vy > 60 && p.dbl && !p.wasUp) { let x = p.x, y = p.y, v = p.vy, ok = false; for (let k = 0; k < 40 && !ok; k++) { x += p.vx * 0.02; v += GRAV * 0.02; const f = floorAt(x, y - 1, t + k * 0.02, false, p.F); y += v * 0.02; if (f && y >= f.y) ok = true; if (y > 262) break; } if (!ok && (!near || p.y > 200)) p.iy = -1; } else if (p.vy < 0) p.iy = p.wasUp ? -1 : 0;
  },
  act2(P, p) { p.cool = 3; p.dash = 0.28; },

  // ---------- the chase ----------
  step(P, dt) {
    const me = P.me, z = zoneOf(me.x); me.F += speed(me.F) * dt; if (!me.state && !(me.toss > 0)) me.F = Math.max(me.F, me.x - LEAD); for (const p of P.players) if (p.bot) p.F = me.F - 70; else if (p !== me) p.F = Math.min(me.F, p.x - LEAD);
    for (const im of [...P.planks, ...P.ropes]) if (im.at > 1e8 && dropped(im.x0, me.F)) im.at = P.t;
    if (z !== P.zone && !me.state) { P.zone = z; if (SHOUT[z]) P.shout(SHOUT[z], '#8df4ff', 104); if (z === 2 || z === 3) { sfx.play(z === 3 ? 'explode' : 'crack'); P.shake(0.5); } else if (z) sfx.play('drum'); }
    // read a fact while you run, then choose the road it tells you
    const fk = P.forks[me.fork]; if (!me.state && t0(P) > P.sayT) { const near = fk && me.x > fk.x - ASK; P.signs2.forEach((c, k) => { c.setVisible(!!near).setAlpha(1); if (near && c.said !== fk.said[k]) { c.said = fk.said[k]; c.t.setText(c.said); P.fit(c.t, 176, 18, 16); } }); if (near) P.ask('Which road?', fk.q.ask, GOLD); else if (fk) P.ask(fk.q.head, fk.q.fact, CREAM); else P.ask('Almost there', 'Run!', GOOD); }
    P.passText.setText(`Right ${me.right}/5\nCaught ${me.caught}/${OK}`).setColor(me.caught > OK ? BAD : GOLD); if (me.state && P.zone !== 9) { P.zone = 9; P.signs2.forEach(c => c.setVisible(false)); P.ask('Safe in the northwest', 'You made it!', GOOD); }
    const near = me.x - me.F; if (near < 140 && !me.state && (P.rum = (P.rum || 0) - dt) <= 0) { P.rum = 0.85; sfx.play(z === 3 ? 'rumble' : 'drum'); }
  },
  over: P => { const all = P.players.filter(p => !p.bot && !p.gone).every(p => p.state === 1); if (all) P.allAt = P.allAt || P.t; return (all && P.t > P.allAt + 2.4) || P.t > passes(GOAL) + 6; },
  passed: (P, p) => { P.finished = true; P.back.setVisible(false); P.sky.setTexture('lm_title'); return p.state === 1 && p.caught <= OK && p.right >= NEED; }, stars: (P, p) => (p.right === 5 && p.caught <= 2 ? 3 : p.right >= 4 ? 2 : 1),

  // ---------- what you see ----------
  draw(P, dt) {
    if (P.finished) return; const me = P.me, t = P.t, F = me.F, want = clamp(me.x - 222 + clamp(me.vx * 0.25, -20, 40), 0, 7920); P.camX = P.t < 0 ? 0 : P.camX + (want - P.camX) * Math.min(1, dt * (me.toss > 0 ? 9 : 7)); const cam = P.camX, mid = cam + 240;
    P.zones.forEach((q, z) => { const a = z ? clamp((mid - ZONE[z] + 170) / 300, 0, 1) : 1, off = z < 4 && mid > ZONE[z + 1] + 140, on = a > 0 && !off; for (const k of ['sky', 'far', 'mid']) q[k].setVisible(on).setAlpha(k === 'sky' ? a : z < 4 ? a * (1 - clamp((mid - ZONE[z + 1] + 170) / 300, 0, 1)) : a); if (on) { q.far.setX(-Math.round((cam - ZONE[z] + 400) * LAYERS.far)); q.mid.setX(-Math.round((cam - ZONE[z] + 400) * LAYERS.mid)); } });
    P.land.forEach((im, i) => im.setVisible(i * CHUNK < cam + 500 && (i + 1) * CHUNK > cam - 20)); P.water.tilePositionX = t * 26; P.mist.tilePositionX = t * 14; P.rafts.forEach(im => { const q = raft(im.r, f1(t)), load = P.players.some(p => p.on && p.on.raft === im.r); im.dip = (im.dip || 0) + ((load ? 2 : 0) - (im.dip || 0)) * 0.2; im.setPosition(Math.round(q.x), Math.round(q.y + im.dip) - 3); });
    for (const im of P.planks) { const u = t - im.at; if (u > -0.5 && u <= 0) im.setY(deck(im.x0 + 7) + Math.sin(t * 60 + im.x0) * 1.2); else if (u > 0) { im.setY(deck(im.x0 + 7) + u * u * 330).setRotation(u * (im.x0 % 3 - 1) * 5).setVisible(u < 1); if (!im.gone) { im.gone = 1; if (im.x > cam - 20 && im.x < cam + 480) { P.puff(im.x, im.y, 0xffb060, 2, 40, 'pt_px', 0.5, 120); if (Math.random() < 0.3) sfx.play('crack'); } } } }
    for (const im of P.ropes) if (t > im.at) im.setVisible(t - im.at < 0.8).setY(deck(im.x0) + 4 + (t - im.at) ** 2 * 260);
    P.food.forEach((im, i) => { const on = !me.got[i] && Math.abs(im.x - mid) < 280; im.setVisible(on); if (on) im.setY(FOOD[i][1] + Math.sin(t * 4 + i) * 2); });
    // who is behind you: soldiers on land, boats on the river, a wall of snow in the mountains
    const zf = zoneOf(F + 60), snow = zf === 3; P.army.forEach(im => { const x = F + im.behind, wet = x > 1836 && x < 2974, air = x > BRIDGE[0] && x < BRIDGE[1]; im.setVisible(!snow && !wet && !air && x > cam - 30 && x < cam + 500 && t > 0); const h = gapAt(x) ? hill(x) - 24 : hill(x); im.setPosition(Math.round(x), Math.round(h - Math.abs(Math.sin(t * 11 + im.i * 1.9)) * 3)).setTexture(Math.floor(t * 9 + im.i) % 2 ? 'lm_sol_w' : 'lm_sol'); if (im.visible && Math.random() < dt * 5) P.puff(x, h, 0xc8a898, 1, 20, 'pt_puff', 0.6, -10); });
    P.boats.forEach((im, i) => { const x = F + im.behind, on = x > 1850 && x < 2960; im.setVisible(on).setPosition(Math.round(x), 232 + Math.sin(t * 3 + i) * 2); if (on && Math.random() < dt * 20) P.puff(x + 30, 230, 0xd8f0ff, 1, 26, 'pt_px', 0.4, 60); });
    P.beams.forEach(im => { im.setVisible(!snow && zf > 0 && zf < 4 && t > 0).setPosition(Math.round(F - 30 - im.i * 40), 168).setRotation(Math.sin(t * 1.3 + im.i * 2) * 0.16 - 0.04).setAlpha(0.55); });
    P.snow.forEach(im => { const on = snow || (zf === 4 && F < 6640) || (F > 4400 && F < 4500); im.setVisible(on); if (!on) return; const a = t * 5 + im.i * 1.05, y = 226 - im.i * 34; im.setPosition(Math.round(F - 44 - im.i * 10 + Math.sin(a) * 9), Math.round(y + Math.cos(a) * 7)).setRotation(a * 0.6).setScale(1.25 - im.i * 0.07); }); if (snow && Math.random() < dt * 30 && F > cam - 60) P.puff(F + 6, 120 + Math.random() * 90, 0xffffff, 2, 90, 'pt_puff', 0.6, 40);
    const cold = clamp(1 - Math.abs(mid - 5500) / 1150, 0, 1); P.flakes.forEach(f => { f.x -= (f.v + me.vx * 0.5) * dt; f.y += f.v * 0.5 * dt; if (f.x < -4) f.x = 484; if (f.y > 250) f.y = 60; f.setAlpha(cold * 0.85); });
    // people: tumbling while tossed, a shadow on the ground below them
    for (const p of P.players) { if (p.gone) continue; const fly = p.toss > 0 || (!P.owns(p) && p.tossed); p.img.setOrigin(0.5, fly ? 0.5 : 1).setRotation(fly ? t * 13 : p.on || P.t < 0 ? 0 : clamp(p.vy / 2600, -0.12, 0.12)); if (fly) p.img.y -= 16; const f = floorAt(p.x, p.y - 4, f1(t), false, me.F); p.sh.setVisible(!!f && p.y < 262).setPosition(Math.round(p.x), Math.round(f ? f.y - 1 : 0)); if (p.dash > 0 && Math.random() < 0.6) P.puff(p.x - 12, p.y - 14, 0xfff0b0, 1, 10, 'pt_px', 0.3, 0); }
    P.fans.forEach((im, i) => im.setY(im.y0 - Math.abs(Math.sin(t * 6 + i)) * 5)); P.players.forEach((p, i) => P.heads[i].setX(122 + clamp(p.x / 8400, 0, 1) * 240).setVisible(!p.gone)); P.chaser.setX(122 + clamp(F / 8400, 0, 1) * 240);
    const near = me.x - F; P.warn.setVisible(near < 125 && near > 0 && !me.state && F < cam && t > 1 && Math.sin(t * 12) > -0.3);
  },
};
