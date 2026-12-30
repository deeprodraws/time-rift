// The Battle of Britain (chapter 24): fly a fighter over London at night, seen from the side. Bombers come in raids; radar at the
// top shows from where. Between raids a balloon holds up two rings with two answers: the right one doubles your guns.
// The raids and the bombs are worked out in britain-raids.js. What the game says about history comes from the textbook only.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { canvasTex } from '../../fight/paint.js';
import { W, ROUND, ASKS, ASK_AT, FINALE, DAWN, ROOF, FALL, MAX, RINGS, HIGH, LOW, HOLE, HP, SPEED, plan, where, downAt, hurt, bombs } from './britain-raids.js';
import { paintAll, PITCH } from './britain-art.js';

const FAST = 168, GLIDE = 92, CLIMB = 122, RATE = 0.13, RANGE = 0.46, SHOT = 430, NEED = 3, BLUE = 0x3c78e0, RED = 0xd84848, TOP = 84, LOWEST = 194;
const title = (S, k) => canvasTex(S, 'bb_title' + k, 480, 270, p => { const im = n => S.textures.get('bb_' + n).getSourceImage(); p.c.drawImage(im('sky' + k), 0, 0); p.c.drawImage(im('far'), -54, 0); p.c.drawImage(im('mid'), -108, 0); p.c.drawImage(im('city'), -360, 0); });
const asking = t => { const r = Math.floor(t / ROUND); return t > 0 && r < ASKS && t - r * ROUND >= ASK_AT ? r : -1; };

export const britain = {
  id: 'britain', rivals: 3, quietNames: true, ownGoal: true, name: 'Battle of Britain', line: 'London, 1940. Stop the bombers and keep the city standing until morning!',
  how: [['Arrows', 'Fly'], ['SPACE', 'Hold it to shoot'], ['Rings', 'Two answers. The right one doubles your guns']],
  goal: { text: `London is hit fewer than ${MAX} times, and ${NEED} of 5 rings right` }, endWord: 'Morning!',
  sky: S => { paintAll(S); return title(S, 0); },

  build(P) {
    const { S } = P; paintAll(S); P.cards = null; const add = (c, x, y, k, ox = 0.5, oy = 0.5) => { const im = S.add.image(x, y, k).setOrigin(ox, oy); c.add(im); return im; };
    P.sky.setTexture('bb_sky0'); P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.morning = add(P.back, 0, 0, 'bb_sky1', 0, 0).setAlpha(0);
    P.lights = [0, 1].map(i => { const im = add(P.back, 0, 214, 'bb_beam', 0.5, 1); im.x0 = 80 + i * 170; im.i = i; return im; });
    P.far = add(P.back, 0, 0, 'bb_far', 0, 0); P.mid = add(P.back, 0, 0, 'bb_mid', 0, 0); add(P.floor, 0, 0, 'bb_city', 0, 0);
    P.foes = plan(P.rnd); P.fallen = P.foes.map(() => ({ t: 1e9, who: null })); P.ims = P.foes.map(f => add(P.actors, 0, 0, f.kind ? 'bb_me' : 'bb_bomber').setVisible(false)); P.ims.forEach((im, i) => { im.sy = 100 + i; });
    P.boom = {}; P.pool = Array.from({ length: 14 }, () => add(P.fx, 0, 0, 'bb_bomb').setVisible(false)); P.fires = Array.from({ length: 20 }, () => { const c = S.add.container(0, 0).setVisible(false); c.add([c.glow = S.add.image(0, -8, 'bb_glow').setBlendMode('ADD'), c.f = S.add.image(0, 3, 'bb_fire0').setOrigin(0.5, 1)]); P.floor.add(c); return c; });
    P.shots = []; P.shotPool = Array.from({ length: 70 }, () => add(P.fx, 0, 0, 'bb_shot').setVisible(false));
    // the balloon with its two rings
    P.balloon = S.add.container(0, 0).setVisible(false); P.balloon.add([S.add.rectangle(0, 156, 1, 140, 0xc8d0f0), S.add.image(0, 92, 'bb_balloon'), P.r0 = S.add.image(0, HIGH, 'bb_ring0'), P.r1 = S.add.image(0, LOW, 'bb_ring1')]); P.floor.add(P.balloon);
    P.quiz = P.facts.asks.map((q, i) => { const high = P.rnd() < 0.5; return { q, high, x: RINGS[i], said: high ? [q.yes, q.no] : [q.no, q.yes] }; });
    P.signs2 = [BLUE, RED].map((col, k) => { const c = S.add.container(k ? 354 : 126, 70).setVisible(false); c.add([S.add.rectangle(0, 0, 216, 22, 0x120a18), S.add.rectangle(0, 0, 212, 18, col), S.add.rectangle(0, -8, 212, 2, 0xffffff, 0.35), S.add.image(-93, 0, 'bb_arrow').setFlipY(!!k), c.t = P.text(10, 0, '', 16, '#ffffff')]); P.hud.add(c); return c; });
    P.planes = P.players.map((p, i) => { const c = S.add.container(0, 0); c.kind = p.me ? 0 : 1 + i % 3; c.add([c.b = S.add.image(0, 0, 'bb_plane' + c.kind + '_2'), c.prop = S.add.image(34, 0, 'bb_prop'), c.flash = S.add.image(20, 8, 'bb_flash').setVisible(false)]); if (!p.me) c.b.setTint(0xb4b4d4); P.actors.add(c); c.sy = p.me ? 300 : 200 + i; return c; });
    P.players.forEach((p, i) => Object.assign(p, { x: W / 2 - 60 + i * 40, y: 120 + (i % 2) * 34, dir: i % 2 ? 4 : 0, face: i % 2 ? -1 : 1, flip: i % 2 ? -1 : 1, hits: {}, kills: {}, ans: [], right: 0, boost: 0, jam: 0, gun: 0, spin: 0, firing: 0, skill: 0.4 + P.rnd() * 0.16, know: Array.from({ length: ASKS }, () => P.rnd() < 0.68), seed: P.rnd() * 9 })); P.players.forEach(p => { p.rx = p.x; p.ry = p.y; });
    // radar: a green strip with everything on it
    const H = P.hud; P.bar.setVisible(false); P.barBack.setVisible(false); H.add(S.add.image(242, 49, 'bb_radar')); P.sweep = add(H, 0, 49, 'bb_sweep'); P.blips = P.foes.map(f => add(H, 0, 49, f.kind ? 'bb_blip1' : 'bb_blip0').setVisible(false)); P.ringBlip = add(H, 0, 49, 'bb_blip2').setVisible(false); P.heads = P.players.map(p => add(H, 0, 49, p.me ? 'bb_meblip' : 'bb_friend')); P.point = add(H, 0, 128, 'bb_point').setVisible(false);
    P.passText.setText('').setY(P.passText.y + 7); P.sayT = 0; P.hitsN = 0; P.said1 = -1; P.camX = W / 2 - 240;
  },

  // ---------- flying ----------
  move(P, p, dt) {
    for (const k of ['stun', 'cool', 'gun', 'spin']) if (p[k] > 0) p[k] -= dt; p.kx = p.ky = 0; if (P.t < 0) { p.y += Math.sin(P.S.time.now / 300 + p.i) * 0.1; return; }
    if (p.ix) p.face = p.ix > 0 ? 1 : -1; if (p.x < 26) p.face = 1; if (p.x > W - 26) p.face = -1; const sp = p.bot ? 0.9 : 1, tx = p.face * (p.ix ? FAST : GLIDE) * sp, ty = (p.spin > 0 ? 0.55 : p.iy) * CLIMB * sp;
    p.vx += (tx - p.vx) * (1 - Math.exp(-5.5 * dt)); p.vy += (ty - p.vy) * (1 - Math.exp(-8 * dt)); p.x = clamp(p.x + p.vx * dt, 14, W - 14); p.y = clamp(p.y + p.vy * dt, TOP, LOWEST); p.dir = p.face > 0 ? 0 : 4;
  },
  mine(P, p, dt) {
    const t = P.t; p.firing = 0;
    if ((p.me ? P.keys.Space || P.keys.Enter || p.tap > t : p.fire) && p.spin <= 0) {
      if (p.jam > t) { if (p.me && !(P.click > t)) { P.click = t + 0.35; sfx.play('tick'); P.float(p.x, p.y - 26, 'Jammed!', BAD, 14); } } else { p.firing = 1; if (p.gun <= 0) { p.gun = RATE; this.shoot(P, p, true); if (p.me) sfx.play('tick'); } }
    }
    // a touch sends you spinning
    if (p.spin <= 0 && !(p.safeT > t)) for (const f of P.foes) { if (P.fallen[f.i].t < 1e8) continue; const q = where(f, t); if (q.on && Math.abs(q.x - p.x) < (f.kind ? 24 : 38) && Math.abs(q.y - p.y) < 10) { p.spin = 0.9; p.safeT = t + 2.4; p.vy = 120; if (p.me) { sfx.play('hit'); P.shake(0.3); } P.puff(p.x, p.y, 0xffc060, 9, 80, 'pt_px', 0.5, 60); break; } }
    // the rings
    const r = asking(t), k = P.quiz[r]; if (k && !p.ans[r] && p.px != null && (p.px - k.x) * (p.x - k.x) <= 0) { const high = Math.abs(p.y - HIGH) < HOLE, low = Math.abs(p.y - LOW) < HOLE; if (high || low) { const good = high === k.high; p.ans[r] = good ? 2 : 1; if (good) { p.right++; p.boost = t + 13; } else p.jam = t + 2.6; if (p.me) this.answered(P, k, high, good); } } p.px = p.x;
    p.score = this.points(P, p);
  },
  answered(P, k, high, good) { const p = P.me; sfx.play(good ? 'ok' : 'bad'); if (!good) { P.remember(k.q.fact); P.shake(0.2); } P.float(p.x, p.y - 28, good ? 'Double guns!' : 'Guns jammed!', good ? GOOD : BAD, 18); P.puff(k.x, high ? HIGH : LOW, good ? 0xffe080 : 0xff6050, 14, 90, 'pt_star', 0.6, 20); P.ask(good ? 'Right!' : 'Not that one', k.q.fact, good ? GOOD : BAD); P.sayT = P.t + 2.4; P.signs2.forEach((c, i) => c.setAlpha((i === 0) === k.high ? 1 : 0.3)); (high ? P.r0 : P.r1).setAlpha(0.35); },
  points(P, p) { let n = p.right * 10; for (const f of P.foes) if (P.fallen[f.i].who === p) n += f.kind ? 5 : 10; return n; },
  shoot(P, p, real) {
    // the guns help a little: shots bend toward a plane straight ahead
    let vy = 0, best = 210; for (const f of P.foes) { if (P.fallen[f.i].t < 1e8) continue; const q = where(f, P.t), dx = (q.x - p.x) * p.face; if (q.on && dx > 10 && dx < best && Math.abs(q.y - p.y) < 20) { best = dx; vy = (q.y - p.y) / Math.max(0.12, dx / SHOT); } }
    const two = p.boost > P.t, im = P.shotPool.find(s => !s.busy); if (!im) return; im.busy = true; P.shots.push({ im, x: p.x + p.face * 24, y: p.y + 6, vx: p.face * SHOT + p.vx * 0.3, vy: clamp(vy, -90, 90), t: RANGE, p, dmg: two ? 2 : 1, real }); im.setTexture(two ? 'bb_shot2' : 'bb_shot').setVisible(true).setFlipX(p.face < 0);
  },
  act(P, p) { p.tap = P.t + 0.3; },
  pack: p => [Object.entries(p.hits).map(([k, v]) => k + ':' + v).join(','), Object.entries(p.kills).map(([k, v]) => k + ':' + Math.round(v * 100)).join(','), p.right, p.firing, p.spin > 0 ? 1 : 0, p.boost > 0 ? Math.round(p.boost) : 0],
  unpack(P, p, a) { const read = (s, q) => { for (const e of String(s || '').split(',')) if (e) { const [k, v] = e.split(':'); q[k] = +v; } return q; }; p.hits = read(a[0], {}); const k = read(a[1], {}); for (const i in k) k[i] /= 100; p.kills = k; p.right = a[2]; p.firing = a[3]; p.spin = a[4] ? 0.2 : 0; p.boost = a[5]; },

  // A rival goes for the ring it believes in, then for the nearest bomber, and does not always shoot straight.
  bot(P, p) {
    const t = P.t; p.fire = false; p.ix = p.iy = 0; if (p.spin > 0) return; const r = asking(t), k = P.quiz[r];
    if (k && !p.ans[r] && t - r * ROUND > ASK_AT + 1 + p.i * 0.5) { const y = p.know[r] === k.high ? HIGH : LOW; if (Math.abs(p.x - k.x) < 8) p.over = t + 0.7; p.ix = p.over > t ? p.face : Math.sign(k.x - p.x); p.iy = Math.abs(y - p.y) < 5 ? 0 : Math.sign(y - p.y); return; }
    let best = null, bc = 1e9; for (const f of P.foes) { if (P.fallen[f.i].t < 1e8) continue; const q = where(f, t); if (!q.on || q.x < -20 || q.x > W + 20) continue; const c = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 1.5 + ((f.i * 7 + p.i * 5) % 4) * 70; if (c < bc) { bc = c; best = { f, q }; } }
    if (!best) { p.ix = p.x < 200 ? 1 : p.x > W - 200 ? -1 : Math.sin(t * 0.5 + p.seed) > 0 ? 1 : -1; return; }
    const { q, f } = best, dx = q.x - p.x, wob = Math.sin(t * 1.7 + p.seed * 5) * 16 * (1 - p.skill), y = q.y + wob, near = Math.abs(dx) < 80;
    p.ix = near ? (p.face === Math.sign(dx) ? -Math.sign(dx) : p.face) : Math.sign(dx); if (near && Math.abs(q.y - p.y) < 20) p.iy = p.y > 120 ? -1 : 1; else p.iy = Math.abs(y - p.y) < 5 ? 0 : Math.sign(y - p.y);
    p.fire = Math.abs(dx) < 190 && Math.sign(dx) === p.face && Math.abs(q.y - p.y) < 14 && Math.sin(t * 2.3 + p.seed * 3) < p.skill * 2 - 1.1; void f;
  },

  // ---------- the night ----------
  step(P, dt) {
    const t = P.t, me = P.me; for (const f of P.foes) { const a = downAt(P, f), old = P.fallen[f.i]; if (a.t < 1e8 && old.t > 1e8) { const q = where(f, a.t); sfx.play(f.kind ? 'boom' : 'explode'); P.puff(q.x, q.y, 0xe89c50, 9, 90, 'pt_px', 0.7, 50); P.puff(q.x, q.y, 0x504868, 10, 50, 'pt_puff', 0.9, -20); if (Math.abs(q.x - me.x) < 260 && !f.kind) P.shake(0.18); P.float(q.x, q.y - 16, a.who === me ? (f.kind ? '+5' : '+10') : '', a.who === me ? GOOD : CREAM, a.who === me ? 18 : 12); } P.fallen[f.i] = a; }
    // shots
    for (let i = P.shots.length - 1; i >= 0; i--) { const s = P.shots[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; let gone = s.t <= 0; if (!gone) for (const f of P.foes) { if (P.fallen[f.i].t < 1e8) continue; const q = where(f, t); if (!q.on || Math.abs(q.x - s.x) > (f.kind ? 24 : 48) || Math.abs(q.y - s.y) > (f.kind ? 12 : 17)) continue; gone = true; P.ims[f.i].hot = t + 0.07; P.puff(s.x, s.y, 0xffe890, 2, 50, 'pt_px', 0.25, 0); if (s.real) { s.p.hits[f.i] = (s.p.hits[f.i] || 0) + s.dmg; if (hurt(P, f) >= HP[f.kind] && !s.p.kills[f.i]) s.p.kills[f.i] = t; } break; } if (gone) { s.im.busy = false; s.im.setVisible(false); P.shots.splice(i, 1); } }
    for (const p of P.players) if (!P.owns(p) && p.firing && !p.gone) { p.gun -= dt; if (p.gun <= 0) { p.gun = RATE; p.face = p.dir === 4 ? -1 : 1; this.shoot(P, p, false); } }
    // bombs on London
    P.bombs = bombs(P, P.foes, t, P.fallen); const hit = P.bombs.filter(b => b.t + FALL < t); P.hitsN = hit.length; for (const b of hit) if (!P.boom[b.id]) { P.boom[b.id] = 1; if (t - b.t - FALL < 0.5) { sfx.play('boom'); P.puff(b.x, ROOF - 4, 0xe89450, 9, 80, 'pt_px', 0.6, 80); P.puff(b.x, ROOF - 6, 0x604860, 8, 50, 'pt_puff', 1, -30); if (Math.abs(b.x - me.x) < 300) P.shake(0.2); } }
    // what the plank says: a fact while you fight, then the question
    const r = asking(t), k = P.quiz[r], n = Math.floor(t / ROUND), fact = P.quiz[n]; if (n !== P.said1) { if (P.said1 >= 0 && P.said1 < ASKS && !me.ans[P.said1]) P.remember(P.quiz[P.said1].q.fact); P.said1 = n; if (n < ASKS && n > 0) { sfx.play('alarm'); P.shout('Bombers!', '#ff9c78', 104); } } if (t > FINALE - 0.6 && !P.last) { P.last = true; sfx.play('alarm'); P.shout('The biggest raid!', '#ff9c78', 104); }
    const open = !!k && !(me.ans[r] && t > P.sayT); P.balloon.setVisible(!!k).setX(k ? k.x : 0); if (k && P.shown2 !== r) { P.shown2 = r; P.r0.setAlpha(1); P.r1.setAlpha(1); sfx.play('alert'); P.signs2.forEach((c, i) => { c.setAlpha(1); c.t.setText(k.said[i]); P.fit(c.t, 176, 18, 16); }); }
    P.signs2.forEach(c => c.setVisible(open)); if (t > P.sayT) { if (k && !me.ans[r]) P.ask('Fly through the right ring', k.q.ask, GOLD); else if (fact) P.ask(fact.q.head, fact.q.fact, CREAM); else P.ask('Almost morning', 'Hold on, London!', GOOD); }
    P.passText.setText(`Right ${me.right}/5\nHits ${P.hitsN}/${MAX}`).setColor(P.hitsN > MAX - 4 ? BAD : GOLD);
  },
  over: P => P.t > DAWN || P.hitsN >= MAX || (P.t > FINALE + 9 && P.foes.every(f => P.fallen[f.i].t < P.t - 2.5 || !where(f, P.t).on)),
  passed: (P, p) => { P.finished = true; P.back.setVisible(false); P.sky.setTexture(title(P.S, P.hitsN < MAX ? 1 : 0)); return P.hitsN < MAX && p.right >= NEED; }, stars: (P, p) => (P.hitsN <= 6 && p.right === 5 ? 3 : P.hitsN <= 10 && p.right >= 4 ? 2 : 1),

  // ---------- what you see ----------
  draw(P, dt) {
    if (P.finished) return; const t = P.t, me = P.me, f1 = Math.max(0, t), want = clamp(me.x - 240 + me.face * 54, 0, W - 480); P.camX += (want - P.camX) * Math.min(1, dt * 3.6); const cam = P.camX;
    P.far.setX(-Math.round(cam * 0.15)); P.mid.setX(-Math.round(cam * 0.3)); P.morning.setAlpha(clamp((t - FINALE - 6) / 13, 0, 1)); P.lights.forEach(im => im.setPosition(im.x0 - cam * 0.15, 214).setRotation((im.i ? -0.24 : 0.4) + Math.sin(f1 * 0.16 + im.i * 1.9) * 0.16).setAlpha(0.42 * (1 - P.morning.alpha)));
    P.foes.forEach((f, i) => { const im = P.ims[i], d = P.fallen[i]; if (d.t > 1e8) { const q = where(f, t); im.setVisible(q.on && t > 0); if (q.on) im.setPosition(Math.round(q.x), Math.round(q.y)).setFlipX(f.d < 0); if (im.hot > t) im.setTint(0xffc090); else im.clearTint(); return; }
      const u = t - d.t, q = where(f, d.t), y = q.y + u * 14 + u * u * 46; if (y > 236) { if (im.visible) { im.setVisible(false); P.puff(im.x, 232, 0x504868, 9, 46, 'pt_puff', 1, -30); P.puff(im.x, 232, 0xe89450, 6, 70, 'pt_px', 0.6, 90); } return; } im.clearTint().setVisible(true).setPosition(q.x + f.d * u * SPEED[f.kind], y).setRotation(f.d * Math.min(0.75, u * 0.5)); if (Math.random() < dt * 34) { P.puff(im.x, im.y, 0xffa040, 1, 24, 'pt_px', 0.5, -20); P.puff(im.x, im.y, 0x3c3450, 1, 14, 'pt_puff', 0.9, -14); } });
    P.pool.forEach((im, i) => { const b = (P.bombs || []).filter(b => b.t + FALL > t)[i]; im.setVisible(!!b); if (b) { const u = (t - b.t) / FALL; im.setPosition(b.x, b.y0 + (ROOF - b.y0) * u * u); } }); const burn = (P.bombs || []).filter(b => b.t + FALL <= t).slice(-20); P.fires.forEach((c, i) => { const b = burn[i]; c.setVisible(!!b); if (!b) return; const age = clamp(1.25 - (t - b.t) / 30, 0.45, 1); c.setPosition(b.x, ROOF + 1).setScale(age * 0.8); c.f.setTexture('bb_fire' + Math.floor(t * 5 + i) % 3); c.glow.setAlpha(0.5 + Math.sin(t * 3 + i) * 0.06); });
    for (const s of P.shots) s.im.setPosition(s.x, s.y);
    P.planes.forEach((c, i) => { const p = P.players[i]; p.img.setVisible(false); p.sh.setVisible(false); c.setVisible(!p.gone); const face = P.owns(p) ? p.face : p.dir === 4 ? -1 : 1; p.flip += clamp(face - p.flip, -dt * 9, dt * 9); const fx = Math.abs(p.flip) < 0.15 ? 0.15 * (Math.sign(p.flip) || 1) : p.flip; c.setPosition(Math.round(p.x), Math.round(p.y)).setScale(fx, 1).setRotation(p.spin > 0 ? c.rotation + dt * 11 : 0); { const a = p.spin > 0 ? 0 : clamp((p.vy || 0) / 380, -0.32, 0.32), k = Math.round(a / 0.16) + 2, q = PITCH[k]; if (c.k !== k) { c.k = k; c.b.setTexture('bb_plane' + c.kind + '_' + k); c.prop.setPosition(33 * Math.cos(q), 33 * Math.sin(q)).setRotation(q); c.flash.setPosition(18 * Math.cos(q) - 8 * Math.sin(q), 18 * Math.sin(q) + 8 * Math.cos(q)).setRotation(q); } } c.prop.setScale(1, 1); c.flash.setVisible(!!p.firing && Math.sin(f1 * 30) > -0.3); if (p.boost > t && Math.random() < dt * 16) P.puff(p.x - face * 20, p.y, 0xffe080, 1, 14, 'pt_px', 0.4, 0); if (p.jam > t && Math.random() < dt * 14) P.puff(p.x + face * 16, p.y, 0x605870, 1, 16, 'pt_puff', 0.5, -20); });
    const rx = x => 122 + clamp(x / W, 0, 1) * 240; P.sweep.setX(122 + (f1 * 90) % 240); P.blips.forEach((im, i) => { const f = P.foes[i], q = where(f, t), soon = !q.on && t > f.t - 2.5 && t < f.t; im.setVisible(P.fallen[i].t > 1e8 && (q.on || soon) && (!soon || Math.sin(t * 14) > 0)); im.setX(rx(q.x)); }); P.heads.forEach((im, i) => im.setX(rx(P.players[i].x)).setVisible(!P.players[i].gone)); const r = asking(t), k = P.quiz[r]; P.ringBlip.setVisible(!!k && !me.ans[r]); if (k) P.ringBlip.setX(rx(k.x));
    const off = k && !me.ans[r] ? (k.x < cam + 10 ? -1 : k.x > cam + 470 ? 1 : 0) : 0; P.point.setVisible(!!off && Math.sin(f1 * 10) > -0.4).setX(off < 0 ? 18 : 462).setFlipX(off < 0);
  },
};
