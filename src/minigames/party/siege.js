// The Frozen Siege (chapter 3), for one player. A fact shows at the top. Was it the
// Mongols' own steppe skill, or something taken from the peoples they conquered?
// Answer by striking with that arm of the army:
//   the riders (steppe): gallop along the wall and tap to loose at shields on poles,
//   the engine (taken): hold to draw the arm back, let go to throw a stone at the ring.
// A right arm always breaks something, so history decides who wins; aim gives points
// and time. The wrong arm ends in a snowdrift, and the city boards up its last hole.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { heroKey } from '../../core/skin.js';
import { horseKey, HORSE_LIFT, RIDER_LEGS } from '../../chapters/ch3/horse.js';
import { skyTex, hillsTex, landTex, cityTex, cityParts, propTex, paintWall, rampart, armAt, WORLD, LANE, BASE, WX, WY, LAND_Y, GATE, TOWERS, TREB_X, TREB_Y, ARM0, ARM1, ARMS, RIDERS, CREW, GUARDS } from './siege-art.js';

const TIME = 90, NEED = 10, COMBO = 4;                      // seconds, strikes to win, how many in a row make a double
const AT = [62, 168], REACH = 36, REST = 152;              // the two stations; the engine's arm at rest, in degrees
const FAR = WORLD - 480 - 10, DRAW = 1.75;                 // how far the camera goes; seconds to draw the arm all the way
const FROM = [161, 95], FLY = 1.1, G = 300, NEAR_X = 290, SPAN = 320;      // where a stone leaves, how long it flies, where it can land
const RIDE = 188, LEAD = 58;                               // gallop speed, how far ahead of the horse the sight is
const STAGE = { 3: 'tower0', 5: 'gate1', 7: 'tower1', 9: 'gate2', 10: 'fall' };      // what gives way at each strike
const SPOT = { tower0: [TOWERS[0], 126], gate1: [GATE.x, 166], tower1: [TOWERS[1], 128], gate2: [GATE.x, 166], fall: [GATE.x, 166] };
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const land = k => NEAR_X + SPAN * k;                       // where a stone drawn this far comes down
export const arc = (x, y, t) => { const vy = (y - FROM[1]) / FLY - G * FLY / 2; return [FROM[0] + (x - FROM[0]) * t / FLY, FROM[1] + vy * t + G * t * t / 2]; };

export const siege = {
  id: 'siege', solo: true, name: 'The Frozen Siege', line: 'Strike with the right arm of the Mongol army',
  how: [['Arrows', 'Run to the riders or to the stone thrower'], ['Riders', 'Steppe skills. Tap SPACE to hit the shields'], ['Thrower', 'Taken from others. Hold SPACE, then let go']],
  goal: { text: `break the gate with ${NEED} strikes. A wrong arm mends one` },
  endWord: 'Time!',
  // the pictures are painted one after another behind the title card, so the start does not stutter
  sky: S => { [propTex, landTex, hillsTex, cityTex, cityParts].forEach((f, i) => S.time.delayedCall(80 + i * 70, () => f(S))); return skyTex(S); },

  build(P) {
    const S = P.S, add = (c, key, x, y, ox = 0, oy = 0) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); i.sy = y; c.add(i); return i; };
    cityParts(S); propTex(S); paintWall(S, []);
    P.floor.add(P.dawn = S.add.image(0, 0, 'siege_dawn').setOrigin(0).setBlendMode('ADD').setAlpha(0));
    P.hills = add(P.floor, hillsTex(S), 0, 118); P.city = add(P.floor, cityTex(S), 326, 54);
    P.behind = S.add.container(0, 0); add(P.floor, landTex(S), 0, LAND_Y); P.floor.add(P.behind);
    P.wall = add(P.floor, 'siege_wall', WX, WY); P.open = add(P.floor, 'siege_open', GATE.x, BASE - 1, 0.5, 1).setVisible(false);
    P.gate = add(P.floor, 'siege_gate_0', GATE.x, BASE + 1, 0.5, 1); P.towers = [0, 1].map(i => add(P.floor, 'siege_tower_' + i, WX, WY));
    P.flags = [];
    const flag = (c, col, x, y, s = 1) => { const f = add(c, `siege_flag_${col}_0`, x, y, 0, 1).setScale(s); f.col = col; f.n = P.flags.length; P.flags.push(f); return f; };
    flag(P.floor, 'red', 146, 178, 0.75); flag(P.floor, 'blue', 236, 182, 0.75); flag(P.floor, 'red', 50, 178, 0.75);
    P.cityFlags = [flag(P.floor, 'city', TOWERS[0] - 3, 82, 0.8), flag(P.floor, 'city', GATE.x - 32, 82, 0.8), flag(P.floor, 'city', GATE.x + 27, 82, 0.8)];
    P.guards = [[379, 128], [401, 129], [423, 128], [452, 104], [484, 104], [519, 128], [541, 129], [562, 128]].map(([x, y], i) => { const im = add(P.behind, GUARDS[i % 3], x, y, 0.5, 1); return { im, x, y, home: y, i, hop: 0, duck: 0, low: 0 }; });
    // the camp
    P.fires = [[251, 212, 1], [GATE.x - 27, 150, 0.5], [GATE.x + 27, 150, 0.5]].map(([x, y, s]) => { const g = add(P.floor, 'siege_glow', x, y - 6, 0.5, 0.5).setBlendMode('ADD').setScale(s), f = add(s < 1 ? P.floor : P.actors, 'siege_flame_0', x, y, 0.5, 1).setScale(s); return { g, f, x, y }; });
    add(P.actors, 'siege_tug', 274, 214, 0.5, 1); add(P.actors, 'siege_tug', 112, 206, 0.5, 1);
    P.spots = AT.map(x => add(P.floor, 'siege_spot', x, LANE + 2, 0.5, 0.5).setAlpha(0));
    const frame = add(P.actors, 'siege_frame', TREB_X, TREB_Y); P.arm = add(P.actors, 'siege_arm_0', TREB_X, TREB_Y); frame.sy = 217; P.arm.sy = 217.2;
    P.sling = S.add.graphics(); P.sling.sy = 217.1; P.actors.add(P.sling); P.stone = add(P.actors, 'siege_stone', 0, 0, 0.5, 0.5); P.stone.sy = 217.3; P.th = REST;
    P.crew = CREW.map((k, i) => { const x = [203, 222][i]; add(P.shadows, 'pt_shadow', x, 219, 0.5, 0.5); return { im: add(P.actors, k, x, 219, 0.5, 1).setFlipX(true), hop: 0, y: 219 }; });
    const hero = heroKey(S, P.me.cls, P.me.tone), sheet = sheetFor(S, hero);
    P.horses = [[AT[0], LANE - 5, 'bay', null], [10, 214, RIDERS[0][1], RIDERS[0][0]], [104, 211, RIDERS[1][1], RIDERS[1][0]], [12, 238, RIDERS[2][1], RIDERS[2][0]]].map(([x, y, coat, man], i) => this.horse(P, x, y, coat, man || sheet || hero, i));
    P.horses[0].man.setVisible(false); if (sheet) P.horses[0].man.setFrame(heroFrame(0, 0)).setCrop(0, 0, P.horses[0].man.frame.width, P.horses[0].man.frame.height - RIDER_LEGS);
    add(P.signs, 'siege_near', -4, 270, 0, 1); add(P.signs, 'siege_near', WORLD + 14, 270, 1, 1).setFlipX(true);
    let edge = 4; P.facts.bins.forEach((b, i) => { const t = P.text(0, 0, b, 13, INK), w = Math.ceil(t.width / 2) * 2 + 8, c = S.add.container(Math.max(edge + w / 2, AT[i]), 60, [S.add.image(0, 1, plate(S, w, 14, 'gold')), t]); P.signs.add(c); (P.camps = P.camps || []).push(c); edge = c.x + w / 2 + 6; });
    // aiming: dots of the arc, the ring to hit, the riders' sight
    P.dots = Array.from({ length: 15 }, () => { const d = S.add.image(0, 0, 'siege_dot').setVisible(false); P.fx.add(d); return d; });
    P.ring = add(P.fx, 'siege_aim', 0, 0, 0.5, 0.5).setVisible(false); P.sight = add(P.fx, 'siege_sight', 0, 0, 0.5, 0.5).setVisible(false); P.flying = add(P.fx, 'siege_stone', 0, 0, 0.5, 0.5).setVisible(false);
    P.drift = add(P.actors, 'siege_drift', 0, 0, 0.5, 1).setVisible(false);
    // a wall of ten bricks in the corner: each strike knocks one gold
    P.bricks = Array.from({ length: NEED }, (_, i) => { const b = S.add.image(i < 3 ? 32 + i * 10 : i < 7 ? 27 + (i - 3) * 10 : 32 + (i - 7) * 10, i < 3 ? 40 : i < 7 ? 32 : 24, 'siege_brick'); P.hud.add(b); return b; });
    // falling snow, on the screen and not in the world
    P.snow = S.add.container(0, 0); P.view.addAt(P.snow, P.view.getIndex(P.hud)); P.flakes = Array.from({ length: 54 }, (_, i) => { const im = S.add.image(Math.random() * 480, Math.random() * 270, 'pt_px').setAlpha(0.35 + (i % 3) * 0.25).setScale(i % 3 === 2 ? 1 : 0.5); P.snow.add(im); return { im, v: 16 + (i % 3) * 14 + Math.random() * 8, w: 8 + (i % 3) * 10, s: Math.random() * 6 }; });
    Object.assign(P, { level: 0, dmg: [], done: {}, mode: 'pick', pots: [], arrows: [], clock: 0, camTo: 0, right: 0, wrong: 0, deck: mix(P.facts.items, P.rnd), asked: 0 });
    P.me.x = 116; P.me.y = LANE; P.me.dir = 2; P.goalText = `${P.facts.bins[0]}, or ${P.facts.bins[1].toLowerCase()}?`;
  },

  // a horse in two layers with its rider between them
  horse(P, x, y, coat, man, i) {
    const S = P.S, img = key => { const q = S.add.image(x, y, key).setOrigin(0.5, 1); P.actors.add(q); return q; };
    const h = { x, y, hx: x, hy: y, coat, i, t: 0, sh: S.add.image(x, y - 1, 'pt_shadow').setScale(2.1, 1.1), base: img(horseKey(coat)), man: img(man), top: img(horseKey(coat, 'side', 0, true)), tilt: 0 };
    P.shadows.add(h.sh); if (i) h.man.setCrop(0, 0, h.man.frame.width, h.man.frame.height - RIDER_LEGS);
    return h;
  },
  place(h, go, dt) {
    h.t = go ? h.t + dt : 0;
    const f = go ? 1 + Math.floor(h.t / 0.07 + h.i) % 4 : 0, x = Math.round(h.x), y = Math.round(h.y);
    h.base.setTexture(horseKey(h.coat, 'side', f)).setPosition(x, y + 1).setAngle(h.tilt); h.top.setTexture(horseKey(h.coat, 'side', f, true)).setPosition(x, y + 1).setAngle(h.tilt);
    if (!h.off) h.man.setPosition(x - 2, y - HORSE_LIFT.side - f % 2).setAngle(h.tilt);
    h.base.sy = h.y + 0.1; h.man.sy = h.y + 0.2; h.top.sy = h.y + 0.3; h.sh.setPosition(x, y - 1);
  },

  // ---------- questions ----------
  next(P) {
    if (!P.deck.length) P.deck = mix(P.facts.items, P.rnd);
    // never more than three of one kind in a row
    let k = 0; if (P.run >= 3) { k = P.deck.findIndex(q => q.b !== P.last); if (k < 0) k = 0; }
    P.fact = P.deck.splice(k, 1)[0]; P.run = P.fact.b === P.last ? P.run + 1 : 1; P.last = P.fact.b;
    P.mode = 'pick'; P.since = P.t; P.asked++; P.camTo = 0; P.side = null; P.ring.setVisible(false);
    const n = P.angry ? 3 : P.asked > 1 ? 1 : 0; P.throws = Array.from({ length: n }, (_, i) => P.t + 0.7 + i * 0.35); P.angry = false;
    if (P.asked > 3 && n === 1 && P.rnd() < 0.5) P.throws.push(P.t + 2.9);
    if (P.me.streak % COMBO === COMBO - 1) P.float(240, 88, 'One more in a row counts double!', GOLD, 14);
    sfx.play('talk');
  },
  near(P) { const d = AT.map(x => Math.abs(P.me.x - x)); return d[0] < REACH ? 0 : d[1] < REACH ? 1 : null; },

  act(P) {
    const me = P.me;
    if (P.mode === 'ride') { this.loose(P); return; }
    if (P.mode === 'oops') { if (P.t - P.since > 1.5) this.next(P); return; }
    if (P.mode !== 'pick' || me.roll > 0) return;
    const s = this.near(P);
    if (s == null) { me.roll = 0.22; me.rollD = me.dir === 4 || me.dir === 3 || me.dir === 5 ? -1 : 1; sfx.play('whoosh'); P.puff(me.x, me.y, 0xf4e8f4, 5, 40, 'pt_puff', 0.35, 0); return; }
    if (P.t - P.since < 0.45) return;                      // a finger still tapping from the last round
    const ok = s === P.fact.b; me.stun = 0; me.kx = 0; P.since = P.t;
    if (!ok) { this.oops(P, s); return; }
    P.right++; me.streak++; me.score += 20 + Math.min(20, (me.streak - 1) * 5); P.double = me.streak % COMBO === 0; sfx.play('ok');
    const line = s ? 'Right! Let go when the arc will hit the ring' : 'Right! Tap SPACE as the sight meets a shield';
    P.ask(P.double ? `${COMBO} in a row! This strike counts double` : line, P.fact.why, GOOD);
    P.camTo = s ? FAR : 0;
    if (s) { P.mode = 'draw'; P.power = 0; P.aim = this.target(P); P.ring.setVisible(true).setPosition(...P.aim).setScale(1.8).setAlpha(0); }
    else { P.mode = 'ride'; P.hits = 0; P.shots = 0; P.shotAt = 0; me.hidden = true; const h = P.horses[0]; h.man.setVisible(true); h.off = false; P.v = 40; this.poles(P); P.sightY = 90; sfx.play('drum'); P.horses.forEach((q, i) => { q.x0 = q.x; P.puff(q.x - 12, q.y, 0xf4e8f4, 4, 40, 'pt_puff', 0.5, 0); }); }
  },

  // where the next stone should go: at whatever is about to give way, or at a fresh piece of wall
  target(P) {
    const s = STAGE[P.level + 1]; if (s && !P.done[s]) return SPOT[s];
    const free = [380, 416, 522, 554].filter(x => !P.dmg.some(d => !d.patched && Math.abs(d.x - x) < 14)); const x = free.length ? free[Math.floor(P.rnd() * free.length)] : 380 + P.rnd() * 36;
    return [x, 142];
  },

  // ---------- the wrong arm ----------
  oops(P, s) {
    const me = P.me; P.mode = 'oops'; P.wrong++; me.streak = 0; P.oopsArm = s; P.angry = true; sfx.play('bad'); P.remember(P.fact.why);
    P.ask(`Wrong arm! That was: ${P.facts.bins[P.fact.b]}`, P.fact.why, BAD);
    P.deck.splice(Math.min(P.deck.length, 4), 0, P.fact);        // it comes round again
    P.flop = { t: 0, x: me.x, to: s ? 128 : 106 };
    if (!s) { const h = P.horses[0]; h.man.setVisible(true); h.off = true; me.hidden = true; }
    P.guards.forEach(g => { g.hop = 1.8 + g.i * 0.06; });
    if (P.level > 0) {
      P.level--; const d = P.dmg.filter(q => !q.patched).pop();
      P.S.time.delayedCall(700, () => { if (P.dead || P.phase !== 'play') return; if (d) { d.patched = true; paintWall(P.S, P.dmg); P.puff(d.x, 130, 0xcc9864, 8, 60, 'siege_chunk', 0.6, 160); P.float(d.x, 92, 'Mended!', BAD, 14); P.camTo = clamp(d.x - 430, 0, 60); } sfx.play('hit'); this.bricks(P); });
    }
  },
  flop(P, dt) {
    const f = P.flop, me = P.me, h = P.horses[0]; f.t += dt;
    if (P.oopsArm === 0) {      // the horse has other ideas
      h.tilt = f.t < 0.5 ? -24 * Math.sin(f.t / 0.5 * Math.PI) : 0; const k = clamp((f.t - 0.22) / 0.55, 0, 1);
      h.man.setPosition(Math.round(h.x + (f.to - h.x) * k), Math.round(h.y - 12 - Math.sin(k * Math.PI) * 48 + k * 12)).setAngle(k * 300).setVisible(k < 1); h.man.sy = h.y + 0.2;
      if (k >= 1 && !f.down) { f.down = true; this.splat(P, f.to); }
      this.place(h, f.t < 0.5, dt);
    } else {                    // the crew loaded a snowball, and it went straight up
      const k = clamp((f.t - 0.12) / 0.95, 0, 1); P.th = f.t < 0.12 ? REST : ARM0 + (ARM1 - ARM0) * clamp((f.t - 0.12) / 0.16, 0, 1) - Math.max(0, f.t - 0.5) * 120; P.th = Math.max(P.th, REST); me.x += (f.to - me.x) * Math.min(1, dt * 6);
      P.flying.setVisible(k > 0 && k < 1).setTint(0xffffff).setScale(1.9).setPosition(FROM[0] + (f.to - FROM[0]) * k, FROM[1] + (LANE - 26 - FROM[1]) * k - Math.sin(k * Math.PI) * 74); P.flying.setTintFill(0xeef0ff);
      if (k >= 1 && !f.down) { f.down = true; me.hidden = true; this.splat(P, f.to); }
    }
    if (f.down && f.t > 2.1 && me.hidden) { me.hidden = false; me.x = f.to; me.dir = 2; P.drift.setVisible(false); P.puff(f.to, LANE - 8, 0xf4f0ff, 14, 90, 'pt_puff', 0.6, 120); sfx.play('whoosh'); }
    if (f.t > 2.9) this.next(P);
  },
  splat(P, x) { P.drift.setVisible(true).setPosition(x, LANE + 3).setScale(1.5, 0.4); P.drift.sy = LANE + 2; P.tween({ targets: P.drift, scaleX: 1, scaleY: 1, duration: 260, ease: 'Back.easeOut' }); P.puff(x, LANE - 10, 0xf4f0ff, 22, 110, 'pt_puff', 0.8, 130); P.float(x, LANE - 34, 'Ploof!', CREAM, 16); P.shake(0.12); sfx.play('hit'); },
  tidy(P) { const h = P.horses[0]; h.man.setVisible(false).setAngle(0); h.off = false; h.tilt = 0; P.flying.setVisible(false).clearTint().setScale(1); P.drift.setVisible(false); if (P.mode !== 'ride') P.me.hidden = false; },

  // ---------- the engine ----------
  draws(P, dt) {
    const me = P.me, k = P.keys, held = k.Space || k.Enter || k.KeyE; P.power += dt / DRAW;
    me.x += (128 - me.x) * Math.min(1, dt * 9); me.dir = 4; me.mv = Math.abs(me.x - 128) > 2;
    const u = P.power % 2, now = u < 1 ? u : 2 - u; P.now = now; P.th = REST + (ARM0 - REST) * now;
    P.ring.setAlpha(Math.min(1, P.ring.alpha + dt * 6)).setScale(Math.max(1, P.ring.scaleX - dt * 4) + Math.sin(P.t * 7) * 0.03);
    this.dots(P, land(now), P.aim[1]);
    if (P.power * 10 % 2 < dt / DRAW * 10) sfx.play('tick');
    if ((!held && P.power > 0.06) || P.power > 5.9) { P.mode = 'fly'; P.flyT = -0.17; P.hitX = land(now); sfx.play('whoosh'); P.dots.forEach(d => d.setVisible(false)); P.crew.forEach(c => { c.hop = 0.5; }); }
  },
  // the first part of the arc only: the eye has to finish it
  dots(P, x, y) { const n = P.dots.length; P.dots.forEach((d, i) => { const t = (i + 1) / n * FLY * 0.74, [a, b] = arc(x, y, t); d.setVisible(true).setPosition(Math.round(a), Math.round(b)).setAlpha(1 - i / n * 0.55).setScale(i % 2 ? 0.72 : 1).setTint(i % 2 ? 0xfff0c0 : 0xffd75e); }); },
  fly(P, dt) {
    P.flyT += dt; const t = P.flyT, s = P.flying;
    if (t < 0) { P.th = ARM0 + (262 - ARM0) * (1 + t / 0.17); return; }
    P.th = Math.min(ARM1, 262 + t * 400) - Math.max(0, t - 0.5) * 200; P.th = Math.max(REST, P.th);
    const [x, y] = arc(P.hitX, P.aim[1], Math.min(t, FLY)); s.setVisible(true).setPosition(x, y).setAngle(t * 420);
    if (Math.random() < dt * 40) P.puff(x, y, P.double ? 0xffa040 : 0xf4e8f4, 1, 14, P.double ? 'pt_puff' : 'pt_px', 0.5, P.double ? -20 : 30);
    if (t < FLY) return;
    s.setVisible(false); P.ring.setVisible(false);
    const off = Math.abs(P.hitX - P.aim[0]), me = P.me, g = off < 11 ? 2 : off < 30 ? 1 : 0;
    me.score += [5, 15, 30][g]; if (g === 2) { P.clock -= 1; P.bull = (P.bull || 0) + 1; }
    P.float(clamp(P.hitX, 200, 566), P.aim[1] - 30, ['Clipped it', 'Good hit!', 'Bullseye! +1 s'][g], [CREAM, GOLD, GOOD][g], g > 1 ? 18 : 15);
    this.strike(P, clamp(P.hitX, 330, 600), P.aim[1], 13 + g * 4); this.after(P, 0.75);
  },
  after(P, s) { if (P.fell) return; P.mode = 'after'; P.since = P.t + s; },

  // ---------- the riders ----------
  // the city holds up shields on poles behind the wall, to mock the archers
  poles(P) {
    P.poles = [374 + P.rnd() * 26, 454 + P.rnd() * 28, 530 + P.rnd() * 28].map((x, i) => { const y = rampart(x) - 13, im = P.S.add.image(x, y + 50, 'siege_pole').setOrigin(0.5, 12 / 70); P.behind.addAt(im, 0); P.tween({ targets: im, y, delay: 300 + i * 160, duration: 260, ease: 'Back.easeOut' }); return { x, y, im }; });
  },
  loose(P) {
    if (P.t < P.shotAt || P.shots >= 6 || P.horses[0].x < 200) return;
    P.shotAt = P.t + 0.24; P.shots++; const h = P.horses[0], x = P.sight.x, y = P.sight.y; sfx.play('pass');
    this.arrow(P, h.x + 6, h.y - 32, x, y, true); P.horses.slice(1).forEach((q, i) => this.arrow(P, q.x + 6, q.y - 32, x - 12 + i * 11 + Math.random() * 8, y + 12 + Math.random() * 16, false, 0.06 + i * 0.05));
  },
  arrow(P, x0, y0, x1, y1, mine, wait = 0) { const im = P.S.add.image(x0, y0, 'siege_arrow').setVisible(false); P.fx.add(im); P.arrows.push({ im, x0, y0, x1, y1, mine, t: -wait }); },
  arrowsFly(P, dt) {
    for (let i = P.arrows.length - 1; i >= 0; i--) {
      const a = P.arrows[i], T = 0.24; a.t += dt; const k = a.t / T;
      if (k < 0) continue;
      if (k >= 1) {
        a.im.destroy(); P.arrows.splice(i, 1); P.puff(a.x1, a.y1, 0xffb040, a.mine ? 6 : 3, 50, 'pt_px', 0.5, 60); if (!a.mine) continue;
        const q = P.poles && P.poles.find(s => !s.hit && Math.abs(s.x - a.x1) < 22); if (!q) continue;
        q.hit = true; P.hits++; P.lastHit = q.x; const best = Math.abs(q.x - a.x1) < 7; P.me.score += best ? 15 : 10; sfx.play('crack');
        q.im.destroy(); const d = P.S.add.image(q.x, q.y, 'siege_disc'); P.fx.add(d); P.tween({ targets: d, x: q.x + 34, angle: 720, duration: 800 }); P.tween({ targets: d, y: q.y - 26, duration: 260, ease: 'Quad.easeOut', onComplete: () => P.tween({ targets: d, y: BASE + 4, alpha: 0.2, duration: 540, ease: 'Quad.easeIn', onComplete: () => d.destroy() }) });
        P.puff(q.x, q.y, 0xffd75e, 12, 100, 'pt_star', 0.5, 0); P.float(q.x, q.y - 14, best ? 'Dead centre!' : ['', 'Hit!', 'Two!', 'All three!'][P.hits], best ? GOOD : GOLD, 15); this.duck(P, q.x, 40);
        if (P.hits === 3) { P.clock -= 1; P.me.score += 15; P.bull = (P.bull || 0) + 1; }
        continue;
      }
      const x = a.x0 + (a.x1 - a.x0) * k, y = a.y0 + (a.y1 - a.y0) * k - Math.sin(k * Math.PI) * 12, vy = (a.y1 - a.y0) - Math.cos(k * Math.PI) * Math.PI * 12;
      a.im.setVisible(true).setPosition(x, y).setRotation(Math.atan2(vy, a.x1 - a.x0));
    }
  },
  ride(P, dt) {
    const h = P.horses[0]; P.v = Math.min(RIDE, P.v + 420 * dt); h.x += P.v * dt; P.camTo = clamp(h.x - 118, 0, FAR);
    P.horses.forEach((q, i) => { if (i) { const to = h.x - [0, 40, 70, 26][i]; q.x += Math.max(0, Math.min(P.v * 1.25 * dt, to - q.x)); q.y += ([0, 217, 228, 239][i] - q.y) * dt * 2; } else q.y += (LANE + 1 - q.y) * dt * 3; if (Math.random() < dt * 16) P.puff(q.x - 16, q.y, 0xf6ecf6, 1, 34, 'pt_puff', 0.5, -4); });
    if (Math.floor(h.t / 0.14) !== P.beat) { P.beat = Math.floor(h.t / 0.14); if (P.beat % 2) sfx.play('gulp'); }
    const x = h.x + LEAD, on = x > 262 && x < 604; P.sightY += (rampart(x) - 13 - P.sightY) * Math.min(1, dt * 16);
    const hot = P.poles.some(q => !q.hit && Math.abs(q.x - x) < 22); P.sight.setVisible(on).setPosition(x, P.sightY).setScale(hot ? 1.3 : 1).setTint(hot ? 0xffe070 : 0xffffff);
    P.dots.forEach((d, i) => { const k = (i + 1) / 16; d.setVisible(on && i % 2 === 0).setPosition(h.x + 6 + (LEAD - 6) * k, h.y - 32 + (P.sightY - h.y + 32) * k - Math.sin(k * Math.PI) * 12).setScale(0.6).setTint(0x8df4ff).setAlpha(0.8); });
    if (x > 604 && !P.struck) {
      P.struck = true; P.sight.setVisible(false); if (!P.hits) P.float(560, 84, 'Your riders cover you', CREAM, 14);
      const q = P.hits ? P.lastHit : 540; P.poles.forEach(s => { if (!s.hit) P.tween({ targets: s.im, y: s.y + 60, duration: 300, onComplete: () => s.im.destroy() }); });
      this.strike(P, q, 128, 9 + P.hits * 2);
    }
    if (h.x > WORLD + 40) {                               // round the back of the city and home again
      P.struck = false; P.poles = null; h.man.setVisible(false); P.me.hidden = false; P.me.x = AT[0]; P.me.dir = 0; P.dots.forEach(d => d.setVisible(false));
      P.horses.forEach(q => { q.x = q.hx - 150 - q.i * 12; q.y = q.hy; q.home = true; }); if (P.level < NEED) this.next(P);
    }
  },

  // ---------- breaking things ----------
  bricks(P) { P.bricks.forEach((b, i) => { const on = i >= NEED - P.level; if (b.on !== on) { b.on = on; b.setTexture(on ? 'siege_brick0' : 'siege_brick').setScale(1.8); P.tween({ targets: b, scale: 1, duration: 240 }); } }); P.passText.setText(`${P.level}/${NEED}`).setColor(P.level >= NEED ? GOOD : GOLD); P.me.pts = P.level; },
  duck(P, x, r) { for (const g of P.guards) if (Math.abs(g.x - x) < r) g.duck = 1.6; },
  dust(P, x, y, n, sp = 60) { P.puff(x, y, 0xe6c8d2, n, sp, 'siege_dust', 1.2, -14); },
  strike(P, x, y, r) {
    const n = P.double ? 2 : 1; P.double = false;
    P.shake(0.35); sfx.play('explode'); this.dust(P, x, y, 7); P.puff(x, y, 0xd8a0a0, 16, 130, 'siege_chunk', 1, 260); P.puff(x, y, 0x6a4a80, 10, 90, 'siege_chunk', 1, 260); this.duck(P, x, 70);
    // mended holes burst open again first
    const old = P.dmg.filter(d => d.patched).pop(); if (old) { old.patched = false; P.puff(old.x, 130, 0xcc9864, 10, 90, 'siege_chunk', 0.8, 220); }
    const wx = clamp(x, 374, 562), seed = P.dmg.length * 13 + 7, inGate = wx > 428 && wx < 510, close = P.dmg.some(d => d.kind === 'gap' && Math.abs(d.x - wx) < 20);
    if (inGate) P.dmg.push({ x: clamp(wx < GATE.x ? 434 + (wx - 428) * 0.2 : 502 - (510 - wx) * 0.2, 434, 502), y: 120 + (seed % 5) * 13, r: 7 + r * 0.2, kind: 'hole', seed }); else if (close) P.dmg.push({ x: wx, y: 176, r: r * 0.7, kind: 'hole', seed }); else P.dmg.push({ x: wx, y: y > 135 ? 158 : 140, r, kind: 'gap', seed });
    if (P.dmg.length > 14) P.dmg.shift();
    paintWall(P.S, P.dmg);
    for (let i = 0; i < n; i++) if (P.level < NEED) { P.level++; const s = STAGE[P.level]; if (s && !P.done[s]) { P.done[s] = true; if (s === 'fall') this.fall(P); else P.S.time.delayedCall(280 + i * 350, () => { if (!P.dead) this.collapse(P, s); }); } else if (P.level >= NEED && P.mode !== 'finale') this.fall(P); }
    this.bricks(P);
  },
  collapse(P, s) {
    const S = P.S;
    if (s.startsWith('gate')) { P.gate.setTexture('siege_gate_' + s[4]); P.shake(0.3); sfx.play('boom'); P.puff(GATE.x, 170, 0xa06c4c, 16, 110, 'siege_chunk', 0.9, 240); this.dust(P, GATE.x, 180, 5); return; }
    const i = +s[5], cx = TOWERS[i], t = P.towers[i]; t.setTexture('siege_stump_' + i); sfx.play('rumble'); P.shake(0.9);
    // the top leans, slides and comes down in its own dust
    const top = S.add.image(cx, 156, 'siege_tower_' + i).setOrigin((cx - WX) / 304, (156 - WY) / 150); top.setCrop(cx - WX - 34, 0, 68, 156 - WY); P.floor.addAt(top, P.floor.getIndex(t) + 1);
    P.tween({ targets: top, angle: i ? 17 : -17, duration: 900, ease: 'Quad.easeIn' }); P.tween({ targets: top, y: 238, duration: 900, ease: 'Cubic.easeIn' }); P.tween({ targets: top, alpha: 0, delay: 620, duration: 280, onComplete: () => top.destroy() });
    if (!i) { const f = P.cityFlags[0]; P.tween({ targets: f, y: 210, angle: -80, alpha: 0, duration: 900, ease: 'Quad.easeIn' }); }
    for (let k = 0; k < 6; k++) S.time.delayedCall(k * 150, () => { if (P.dead || P.phase === 'results') return; this.dust(P, cx + (Math.random() - 0.5) * 40, 150 + k * 10, 4, 70); P.puff(cx, 120 + k * 14, 0xc08a98, 6, 120, 'siege_chunk', 0.9, 260); });
    S.time.delayedCall(780, () => { if (P.dead || P.phase === 'results') return; sfx.play('boom'); P.shake(0.4); const h = S.add.image(cx + (i ? 2 : -2), BASE + 10, 'siege_heap').setOrigin(0.5, 1); P.floor.add(h); this.dust(P, cx, BASE, 9, 90); });
    P.float(clamp(cx, P.camTo + 60, P.camTo + 420), 74, 'The tower falls!', GOLD, 16);
  },

  // ---------- the end of the siege ----------
  fall(P) { P.fell = true; P.mode = 'finale'; P.fin = 0; P.camTo = FAR; this.endWord = 'City taken!'; P.sight.setVisible(false); P.dots.forEach(d => d.setVisible(false)); P.pots.forEach(q => { q.im.destroy(); q.mark.destroy(); }); P.pots = []; P.throws = []; P.ask('The gate gives way!', 'Ride in! The city surrenders', GOLD); },
  finale(P, dt) {
    const f0 = P.fin, f = (P.fin += dt), me = P.me, when = t => f0 < t && f >= t; P.camTo = FAR;
    P.dawn.setAlpha(Math.min(0.9, f * 0.35));
    if (when(0.35)) {
      P.open.setVisible(true); P.gate.setTexture('siege_gate_2'); P.tween({ targets: P.gate, scaleY: 0.12, y: BASE + 13, duration: 420, ease: 'Quad.easeIn' }); sfx.play('explode'); P.shake(0.9);
      for (let k = 0; k < 5; k++) this.dust(P, GATE.x + (k - 2) * 14, 196, 4, 90); P.puff(GATE.x, 170, 0xcc9864, 24, 170, 'siege_chunk', 1.1, 260);
    }
    if (when(0.8)) {
      P.shout('The gate falls!', GOLD, 74); sfx.play('win'); P.tween({ targets: P.gate, alpha: 0, delay: 500, duration: 300 });
      P.guards.forEach((g, i) => { g.white = P.S.add.image(g.x + 7, g.y - 20, 'siege_flag_white_0').setOrigin(0, 1).setScale(0.8); P.behind.addAt(g.white, 0); g.white.col = 'white'; g.white.n = i; P.flags.push(g.white); });
      // every horse we have, streaming to the gate
      const h = P.horses[0], sheet = P.horses[0].man; sheet.setVisible(true).setAngle(0); h.off = false; h.tilt = 0; me.hidden = true; P.drift.setVisible(false);
      const more = [0, 1, 2, 3, 4, 5].map(i => this.horse(P, 0, 0, RIDERS[(i + 1) % 3][1], RIDERS[(i + 1) % 3][0], i + 4)); P.host = [...P.horses, ...more];
      P.host.forEach((q, i) => { q.home = false; q.x = 150 - i * 46; q.y = [226, 216, 233, 239, 221, 236, 228, 217, 234, 226][i]; q.go = true; });
      P.banner = P.S.add.image(0, 0, 'siege_flag_red_0').setOrigin(0.08, 1); P.banner.col = 'red'; P.banner.n = 0; P.flags.push(P.banner); P.actors.add(P.banner);
    }
    if (!P.host) for (const h of P.horses) if (h.x > 200) { h.x += 310 * dt; this.place(h, true, dt); }      // a charge that broke the gate rides on out of the picture
    if (P.host) {
      for (const q of P.host) {
        if (!q.go) continue; q.x += 215 * dt; const k = clamp((q.x - 372) / 92, 0, 1); q.dy = q.dy || q.y; q.y = q.dy + (BASE + 3 - q.dy) * k; this.place(q, true, dt); if (Math.random() < dt * 14) P.puff(q.x - 16, q.y, 0xf6ecf6, 1, 34, 'pt_puff', 0.5, -4);
        const a = 1 - clamp((q.x - 452) / 20, 0, 1); for (const im of [q.base, q.man, q.top, q.sh]) im.setAlpha(a); if (!a) q.go = false;
      }
      const h = P.host[0]; P.banner.setPosition(h.x - 6, h.y - 24).setAlpha(h.base.alpha); P.banner.sy = h.y + 0.15;
    }
    if (when(3.4)) { [P.cityFlags[1], P.cityFlags[2]].forEach(q => { P.tween({ targets: q, y: q.y + 40, duration: 350, onComplete: () => { q.col = 'red'; P.tween({ targets: q, y: 82, duration: 500, ease: 'Back.easeOut' }); } }); }); sfx.play('treasure'); me.score += Math.max(0, Math.round(TIME - P.clock)) * 2; }
    if (f > 3.6 && Math.random() < dt * 26) P.puff(330 + Math.random() * 270, 70 + Math.random() * 60, [0xffd75e, 0xffa060, 0xffffff][Math.floor(Math.random() * 3)], 1, 50, 'pt_star', 1, 20);
  },

  // ---------- fire pots ----------
  pot(P) {
    const S = P.S, me = P.me, used = P.pots.filter(q => q.t < q.T).map(q => q.x), g = P.guards[Math.floor(P.rnd() * 3)]; let x = me.x; if (used.length) x = me.x + (used.length % 2 ? 54 : -54); x = clamp(x, 16, 262); if (used.some(u => Math.abs(u - x) < 40)) return;
    const mark = S.add.image(x, LANE + 2, 'siege_mark').setScale(0.3); P.shadows.add(mark); const im = S.add.image(g.x, g.y - 24, 'siege_pot'); P.fx.add(im); g.hop = 0.4;
    P.pots.push({ im, mark, x0: g.x, y0: g.y - 24, x, t: 0, T: 1.65 }); sfx.play('pulse');
  },
  potsFly(P, dt) {
    const me = P.me;
    while (P.throws && P.throws.length && P.t > P.throws[0]) { P.throws.shift(); if (P.mode === 'pick') this.pot(P); }
    for (let i = P.pots.length - 1; i >= 0; i--) {
      const q = P.pots[i]; q.t += dt; const k = q.t / q.T;
      if (k < 1) { q.im.setPosition(q.x0 + (q.x - q.x0) * k, q.y0 + (LANE - 4 - q.y0) * k - Math.sin(k * Math.PI) * 62).setAngle(-k * 540); q.mark.setScale(0.35 + k * 0.65).setAlpha(k > 0.6 ? 0.55 + 0.45 * Math.sin(P.t * 34) : 0.8); if (Math.random() < dt * 30) P.puff(q.im.x, q.im.y, 0xffa040, 1, 12, 'pt_px', 0.5, -10); continue; }
      if (!q.down) { q.down = true; sfx.play('boom'); P.shake(0.12); P.puff(q.x, LANE, 0xffa040, 14, 100, 'pt_px', 0.7, 160); P.puff(q.x, LANE, 0xffffff, 6, 50, 'pt_puff', 0.7, -20); q.im.setTexture('siege_flame_0').setAngle(0).setOrigin(0.5, 1).setPosition(q.x, LANE + 4); q.mark.setTint(0x2a2048).setAlpha(0.6); }
      q.im.setTexture('siege_flame_' + Math.floor(P.t * 10) % 4).setScale(clamp((q.T + 1.1 - q.t) * 2, 0, 1.1));
      if (P.mode === 'pick' && !me.stun && !(me.roll > 0) && !(me.safe > P.t) && Math.abs(me.x - q.x) < 16) { const d = me.x < q.x ? -1 : 1; me.kx = d * 210; me.stun = 0.85; me.safe = P.t + 1.6; P.float(me.x, LANE - 40, 'Hot! Hot!', '#ffb060', 15); sfx.play('hit'); P.shake(0.15); }
      if (q.t > q.T + 1.1) { q.im.destroy(); q.mark.destroy(); P.pots.splice(i, 1); }
    }
  },

  // ---------- every frame ----------
  step(P, dt) {
    const me = P.me; if (!P.fact) { this.endWord = 'Time!'; this.next(P); this.bricks(P); }
    if (P.mode !== 'finale') P.clock = Math.max(0, P.clock + dt);
    const left = TIME - P.clock; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (left < 15 && !P.rush && P.mode !== 'finale') { P.rush = true; P.shout('Last charge!'); sfx.play('alarm'); }
    const s = P.mode === 'pick' ? this.near(P) : null;
    if (P.mode === 'pick') {
      if (P.flop) { P.flop = null; this.tidy(P); }
      if (s !== P.side) { P.side = s; if (s != null) sfx.play('select'); }
      if (s == null) P.ask(P.goalText, P.fact.t, CREAM, true); else P.ask(P.fact.t, 'SPACE: ' + P.facts.bins[s], GOLD, true);
    } else if (P.mode === 'draw') this.draws(P, dt); else if (P.mode === 'fly') this.fly(P, dt); else if (P.mode === 'ride') this.ride(P, dt); else if (P.mode === 'oops') this.flop(P, dt); else if (P.mode === 'finale') this.finale(P, dt); else if (P.t > P.since) this.next(P);
    P.spots.forEach((q, i) => { q.setAlpha(q.alpha + ((P.mode === 'pick' ? (s === i ? 0.95 : 0.35 + 0.15 * Math.sin(P.t * 4)) : 0) - q.alpha) * Math.min(1, dt * 9)); });
    this.potsFly(P, dt); this.arrowsFly(P, dt);
  },

  move(P, p, dt) {
    if (p.stun > 0) p.stun = Math.max(0, p.stun - dt); p.kx *= Math.exp(-5 * dt); p.y = LANE;
    if (P.mode !== 'pick') { if (P.mode !== 'draw') p.mv = false; p.vx = 0; return; }
    const k = 1 - Math.exp(-15 * dt);
    if (p.roll > 0) { p.roll -= dt; p.vx = p.rollD * 290; p.z = Math.sin(clamp(p.roll / 0.22, 0, 1) * Math.PI) * 9; } else { p.z = 0; p.vx += (p.ix * 142 - p.vx) * k; }
    if (p.ix) p.dir = p.ix > 0 ? 0 : 4; else if (P.side === 1) p.dir = 7; else if (Math.abs(p.vx) < 8) p.dir = 2;
    p.x = clamp(p.x + (p.vx + p.kx) * dt, 14, 262); p.mv = !!p.ix && !p.stun;
    if (p.mv && Math.random() < dt * 12) P.puff(p.x, p.y, 0xf6ecf6, 1, 18, 'pt_puff', 0.35, 0);
  },
  mine() {}, bot() {},

  // things that move on their own
  draw(P, dt) {
    const T = P.t + 9; P.camX += (P.camTo - P.camX) * Math.min(1, dt * 5.5); const c = P.camX;
    for (const g of P.camps) g.setAlpha(Math.max(0, 1 - c / 26));      // the camp's signs fade when the picture follows a strike
    P.hills.x = c * 0.82 - 4; P.city.x = 326 + c * 0.34; P.dawn.x = c;
    for (const f of P.flags) f.setTexture(`siege_flag_${f.col}_${Math.floor(T * 7 + f.n * 1.7) % 4}`);
    P.fires.forEach((q, i) => { q.f.setTexture('siege_flame_' + Math.floor(T * 9 + i) % 4); q.g.setAlpha(0.75 + Math.sin(T * 13 + i) * 0.14); }); if (Math.random() < dt * 7) P.puff(251 + (Math.random() - 0.5) * 10, 192, 0xffb050, 1, 16, 'pt_px', 1.2, -30);
    for (const g of P.guards) { const d = P.dmg.find(q => q.kind === 'gap' && !q.patched && Math.abs(q.x - g.x) < q.r + 3); g.y += ((d ? d.y : g.home) - g.y) * Math.min(1, dt * 5);      // where the wall is gone they stand in the breach
      g.hop = Math.max(0, g.hop - dt); g.duck = Math.max(0, g.duck - dt); g.low += ((g.duck ? 17 : 0) - g.low) * Math.min(1, dt * 14); g.shown = (g.shown ?? g.x) + (g.x - (g.shown ?? g.x)) * Math.min(1, dt * 6); g.im.setPosition(Math.round(g.shown), Math.round(g.y + g.low - (g.hop && !g.duck ? Math.abs(Math.sin(g.hop * 9)) * 8 : Math.sin(T * 2 + g.i * 2) > 0.7 ? 1 : 0))); if (g.white) g.white.setPosition(g.shown + 5, g.im.y - 14); }
    for (const q of P.crew) { q.hop = Math.max(0, q.hop - dt); q.im.setY(q.y - (q.hop ? Math.abs(Math.sin(q.hop * 9)) * 7 : 0)); }
    // horses: at home, on the way home, or in the charge
    if (P.mode !== 'finale') for (const h of P.horses) { if (h.home) { h.x += Math.min(330 * dt, h.hx - h.x); if (h.hx - h.x < 1) { h.x = h.hx; h.home = false; } } if (!(P.mode === 'oops' && !h.i && P.oopsArm === 0)) this.place(h, h.home || P.mode === 'ride', dt); }
    // the engine
    if (P.mode === 'pick' || P.mode === 'after' || P.mode === 'ride') P.th += (REST - P.th) * Math.min(1, dt * 4);
    P.arm.setTexture('siege_arm_' + clamp(Math.round((P.th - ARM0) / (ARM1 - ARM0) * (ARMS - 1)), 0, ARMS - 1));
    const [ax, ay] = armAt(P.th), low = clamp((P.th - REST) / 60, 0, 1), a = P.th * Math.PI / 180, sx = ax + Math.cos(a) * 14 * low + 3 * (1 - low), sy = Math.min(LANE - 12, ay + Math.sin(a) * 14 * low + 14 * (1 - low));
    const loaded = P.mode === 'pick' || P.mode === 'draw' || P.mode === 'ride' || (P.mode === 'fly' && P.flyT < 0); P.stone.setVisible(loaded).setPosition(sx, sy); P.sling.clear().lineStyle(1, 0xf2e0c0, 1); P.sling.lineBetween(ax, ay, sx - 4, sy); P.sling.lineBetween(ax, ay, sx + 4, sy);
    if (loaded && (P.double || (P.me.streak % COMBO === COMBO - 1 && P.mode === 'pick')) && Math.random() < dt * 24) P.puff(sx, sy - 4, 0xffa040, 1, 16, 'pt_px', 0.6, -50);
    for (const q of P.flakes) { q.im.y += q.v * dt; q.im.x += (Math.sin(T + q.s) * 6 - q.w) * dt; const x = q.im.x; if (q.im.y > 272) { q.im.y = -3; q.im.x = Math.random() * 520; } if (x < -4) q.im.x = 484; }
  },

  over(P) { return P.fell ? P.fin > 5.8 : P.clock >= TIME && (P.mode === 'pick' || (P.mode === 'oops' && P.t - P.since > 2)); },
  passed(P) { return !!P.fell; },
  stars(P) { return P.wrong <= 1 ? 3 : P.wrong <= 3 ? 2 : 1; },
};
