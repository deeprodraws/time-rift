// Last Gaucho Ride (chapter 19, Argentina), for one player. You gallop after runaway cattle and rope them: the loop takes half a second to fly and always
// lands the same distance ahead, so you ride until the horns will be there. Every three steers the years jump, and the plain fills up: ranches, then wheat,
// newcomers and the railroad, until there is no open land left. Each steer you brought in is a head start for the last ride, a race against the train to the
// crossing. (Textbook PDF pages 571 to 576, sections 19.3.4 and 19.4, and page 582, section 19.5.)
import { GOLD, GOOD, BAD } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { loadSprites, titleTex, pageTex, AT, HAND, HORN, RAIL, rope, bow, ring } from './gaucho-art.js';

const RX = 86, RY = 254, LOOK = 64, SY = 230, REACH = 262, FLY = 0.5, WIDE = 27, TOTAL = 9, FAST = 224, EASY = 172, SLOW = 118, HOP = 188, FALL = 640, RACE = 3150, TRAIN = 234, LEAPS = 20;
export const YEARS = [
  { y: 1835, t: 'The plains are wide open', s: 'Ranchers pay gauchos to round up cattle', obs: ['ob0'], props: ['tree', 'house', 'tree', 'hides'], kinds: ['red', 'red', 'dun'],
    facts: [['Hides go to the port', 'Argentina sells hides and salted meat'], ['The gauchos have a friend', 'Rosas, the strongman here, counts on them'], ['The land feels endless', 'These plains are called the pampas']] },
  { y: 1868, t: 'A new president, Sarmiento', s: 'He says gauchos hold the country back', obs: ['ob0', 'ob1'], props: ['house', 'corral', 'hides', 'tree', 'wheat'], kinds: ['dun', 'dark', 'red'],
    facts: [['Sarmiento calls it "barbarism"', 'He wants Argentina to copy Europe'], ['His plan', 'More schools, railroads and newcomers'], ['A poet disagrees', 'In 1872 "Martín Fierro" mourns the gaucho']] },
  { y: 1885, t: 'The railroad is here', s: 'Newcomers from Europe are farming the land', obs: ['ob1', 'ob2', 'ob3'], props: ['wheat', 'cart', 'station', 'wheat', 'corral', 'cart'], kinds: ['dark', 'dun', 'dark'],
    facts: [['Italians, Germans, Russians...', 'Millions come to "make America"'], ['Ships that keep meat cold', 'Fresh beef can now go to Europe'], ['No room for gauchos', 'Farms and trains took their place']] },
  { y: 1890, t: 'The last ride', s: 'Beat the train to the crossing!', obs: ['ob0', 'ob1', 'ob2', 'ob3'], props: ['wheat', 'station', 'cart'], kinds: [] },
];
const HALF = { ob0: 42, ob1: 24, ob2: 26, ob3: 26 }, NAME = { ob0: 'A stream', ob1: 'A ranch rail', ob2: 'Sacks of wheat', ob3: 'Newcomers left their trunks' };

export const gaucho = {
  id: 'gaucho', solo: true, name: 'Last Gaucho Ride', quietNames: true, line: 'Argentina. Rope the runaway cattle, then race the train',
  how: [['Right / Left', 'Ride faster, or hold back'], ['SPACE', 'Throw the rope. It lands on the ring'], ['Up', 'Jump whatever is in the way']],
  goal: { text: 'rope cattle for a head start, then beat the train' }, endWord: 'Made it!', YEARS, TOTAL,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    Object.assign(P, { v: 0, dist: 0, z: 0, vz: 0, stage: 0, idx: 0, caught: 0, lostN: 0, hits: 0, throws: 0, steer: null, thr: null, coil: 0, trip: 0, obs: [], props: [], strips: [], nextOb: 520, nextProp: 200, wait: 1.6, gait: 0, noteT: 0, city: 0, railAt: null, gap: 0, race: 0, home: 0, lost_: 0, passBy: null, herd: [], film: null });
    Object.assign(P.me, { x: 60, y: 200, dir: 2 }); P.passText.setText('');
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; this.setUp(P); P.ready = true; });
  },
  setUp(P) {
    const S = P.S, B = P.back, box = P.box = {}; P.sky.setTexture('gaucho_pics', 'sky');
    const pic = P.pic = (b, k, x = 0, y = 0) => { const a = AT[k], i = S.add.image(x, y, 'gaucho_pics', k).setOrigin(a[4] / a[2], a[5] / a[3]); b.add(i); return i; };
    P.put = (i, k, x, y) => { const a = AT[k]; i.setFrame(k).setOrigin(a[4] / a[2], a[5] / a[3]).setPosition(Math.round(x), Math.round(y)); };
    for (const k of ['city', 'g0', 'rail', 'g1', 'props', 'herd', 'g2', 'g3', 'obs', 'steer', 'dust', 'rider', 'top']) { B.add(box[k] = S.add.container(0, 0)); }
    const strip = (b, k, y, sp, n) => { const s = { w: AT[k][2], sp, im: [] }; for (let i = 0; i < n; i++) s.im.push(pic(b, k, 0, y)); P.strips.push(s); return s; };
    P.cityIm = pic(box.city, 'city', 240, 240); strip(box.g0, 'g0', 170, 0.17, 3);
    P.poles = strip(box.rail, 'pole', RAIL + 14 - 76, 0.21, 5); P.train = S.add.container(0, 168).setVisible(false); box.rail.add(P.train); P.plume = pic(P.train, 'plume0', 60, -70); P.cars = [0, 1, 2].map(i => pic(P.train, 'car', -96 - i * 64, 0)); P.loco = pic(P.train, 'loco0', 0, 0); P.rails = strip(box.rail, 'rail', RAIL, 0.2, 3);
    strip(box.g1, 'g1', 188, 0.36, 3); strip(box.g2, 'g2', 216, 0.72, 3); strip(box.g3, 'g3', 234, 1, 3);
    P.aim = S.add.graphics(); box.steer.add(P.aim); P.shade = S.add.graphics(); box.steer.add(P.shade); P.sIm = pic(box.steer, 'red0').setVisible(false); P.mark = P.text(0, 0, '!', 26, GOLD); P.mark.setStroke('#2c1420', 6); box.steer.add(P.mark);
    P.dustA = pic(box.dust, 'dust0'); P.dustB = pic(box.dust, 'dust4'); P.rIm = pic(box.rider, 'rein0', RX, RY); P.rope = S.add.graphics(); box.top.add(P.rope);
    for (let i = 0; i < 4; i++) this.prop(P, YEARS[0].props[i], 40 + i * 150); this.count(P); this.scroll(P, 0);
  },
  prop(P, k, x) { P.props.push({ x, im: P.pic(P.box.props, k, x, 190), k }); },
  count(P) { P.passText.setText(`Cattle ${P.caught}/${TOTAL}`).setColor(P.caught >= 6 ? GOOD : GOLD); },
  say(P, a, b, col = GOLD, T = 3) { P.noteT = P.t + T; P.note = [a, b, col]; },
  live(P) { return P.ready && P.t >= 0 && P.phase === 'play' && !P.home && !P.lost_; },

  // ---------- riding ----------
  move(P, p, dt) {
    if (!P.ready) return; p.mv = false; if (P.film) { this.playFilm(P, dt); return; }
    const live = this.live(P), want = P.lost_ ? 60 : P.trip > 0 ? 84 : !live ? EASY : p.ix > 0 ? FAST : p.ix < 0 ? SLOW : EASY; if (!P.v) P.v = EASY; P.v += clamp(want - P.v, -300 * dt, 210 * dt); P.trip = Math.max(0, P.trip - dt); P.coil = Math.max(0, P.coil - dt);
    if (P.z > 0 || P.vz) { P.z += P.vz * dt; P.vz -= FALL * dt; if (P.z <= 0) { P.z = 0; P.vz = 0; sfx.play('tick'); P.puff(RX + 30, RY - 4, 0xf0c890, 6, 40, 'pt_px', 0.4, 60); } }
    P.gait += (P.z > 0 ? 0.35 : 1) * P.v / 78 * dt; this.scroll(P, P.v * dt);
  },
  key(P, c) { if (c !== 'ArrowUp' && c !== 'KeyW') return false; if (this.live(P) && !P.z && P.trip <= 0) { P.vz = HOP; P.z = 0.5; sfx.play('whoosh'); } return true; },
  act(P) { if (!this.live(P) || P.thr || P.coil > 0 || P.trip > 0 || P.stage > 2 || !P.steer || P.steer.roped) return; P.thr = { t: 0 }; P.throws++; sfx.play('whoosh'); },
  mine() {}, bot() {},
  scroll(P, d) {
    P.dist += d; for (const s of P.strips) { const lead = s === P.rails || s === P.poles; if (lead && P.railAt === null) { s.im.forEach(i => i.setVisible(false)); continue; } let x = lead ? P.railAt - P.dist * s.sp : -(P.dist * s.sp); if (!lead || x < -s.w) x = (x % s.w) - (x % s.w > 0 ? s.w : 0); s.im.forEach((im, i) => { im.setVisible(true).x = Math.round((x + i * s.w) / 2) * 2; }); }
    for (const q of P.props) { q.x -= d * 0.27; q.im.x = Math.round(q.x); } for (const q of P.props.filter(o => o.x < -110)) { q.im.destroy(); P.props.splice(P.props.indexOf(q), 1); }
    P.nextProp -= d * 0.27; if (P.nextProp <= 0 && P.ready) { const L = YEARS[P.stage].props; P.pi = ((P.pi || 0) + 1) % L.length; this.prop(P, L[P.pi], 590); P.nextProp = 135 + P.rnd() * 60; }
    for (const o of P.obs) { o.x -= d; o.im.x = Math.round(o.x); } for (const o of P.obs.filter(q => q.x < -120)) { o.im.destroy(); P.obs.splice(P.obs.indexOf(o), 1); }
  },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; } if (P.film) return; const Y = YEARS[P.stage];
    if (P.stageSaid !== P.stage && P.t > 0.2) { P.stageSaid = P.stage; P.shout(String(Y.y), GOLD, 84, 26); this.say(P, `${Y.y}: ${Y.t}`, Y.s, GOLD, 4.2); if (P.stage) sfx.play('alert'); }
    if (this.live(P)) {
      this.things(P, dt, Y);
      if (P.stage < 3) this.chase(P, dt, Y); else this.runRace(P, dt);
    } else if (P.lost_) P.gap -= 170 * dt;
    if (P.passBy !== null) { P.passBy += 74 * dt; if (P.passBy > 760) P.passBy = null; }
    this.plank(P);
  },
  things(P, dt, Y) {
    P.nextOb -= P.v * dt; if (P.nextOb <= 0) { const k = Y.obs[Math.floor(P.rnd() * Y.obs.length)]; P.obs.push({ k, x: 600, im: P.pic(P.box.obs, k, 600, RY) }); P.nextOb = (P.stage > 2 ? 400 : 620 - P.stage * 50) + P.rnd() * 230; }
    for (const o of P.obs) {
      if (o.done) continue; const d = o.x - RX - 14; if (d < -HALF[o.k]) { o.done = 'over'; P.me.score += 3; continue; }
      if (Math.abs(d) < HALF[o.k] - (o.k === 'ob0' ? 8 : 6) && P.z < (o.k === 'ob0' ? 5 : 15)) { o.done = 'hit'; P.trip = P.stage > 2 ? 0.7 : 0.95; P.hits++; P.thr = null; P.z = 0; P.vz = 0; sfx.play('hit'); P.shake(0.3); P.float(RX + 30, 90, 'Stumble!', BAD, 15); if (P.steer && !P.steer.roped) this.mood(P, P.steer, 'burst', 0.8); }
    }
  },
  // a steer: it runs, sprints and brakes. A "!" shows a third of a second before it sprints
  mood(P, s, m, T) { s.mood = m; s.left = T; },
  chase(P, dt, Y) {
    let s = P.steer; if (!s) { if (P.idx >= (P.stage + 1) * 3) { this.nextStage(P); return; } P.wait -= dt; if (P.wait > 0) return; s = P.steer = { k: Y.kinds[P.idx % 3], off: 420, age: 0, z: 0, vz: 0, gait: P.rnd() * 8 }; this.mood(P, s, 'slow', 1.1); P.sIm.setVisible(true); }
    s.age += dt; s.left -= dt; s.gait += dt * (s.roped ? 7 : 12);
    if (s.roped) { const u = P.t - s.roped; s.off -= (u < 0.7 ? 40 : 300) * dt; if (s.off < -260) this.gone(P); return; }
    if (s.left <= 0) {
      const wild = s.k === 'red' ? 0.42 : s.k === 'dun' ? 0.58 : 0.5, brake = s.k === 'dark' ? 0.4 : 0.22, r = P.rnd();
      if (s.mood === 'tell') this.mood(P, s, 'burst', 0.55 + P.rnd() * 0.45); else if (s.mood !== 'run') this.mood(P, s, 'run', 0.75 + P.rnd() * 0.9); else if (r < wild) this.mood(P, s, 'tell', 0.34); else if (r < wild + brake) this.mood(P, s, 'slow', 0.5 + P.rnd() * 0.5); else this.mood(P, s, 'run', 0.6);
    }
    if (s.age > 16 && !s.off_) { s.off_ = true; this.say(P, 'It is getting away!', 'Too slow. The next one will come', BAD, 2); }
    const v = s.off_ ? 330 : { run: 186, tell: 186, burst: 268, slow: 128 }[s.mood]; s.off += (v - P.v) * dt; if (s.off < 118) { s.off = 118; if (s.mood !== 'burst') this.mood(P, s, 'burst', 0.8); } if (!s.off_ && s.off > 372 && s.mood === 'burst') s.left = 0; if (s.off > 470) { P.lostN++; P.remember('A steer got away'); this.gone(P); return; }
    for (const o of P.obs) if (!s.z && o.x > RX + s.off && o.x - (RX + s.off) < 74) { s.vz = 210; s.z = 0.5; } if (s.z > 0) { s.z += s.vz * dt; s.vz -= FALL * dt; if (s.z < 0) s.z = 0; }
    if (P.thr) { P.thr.t += dt; if (P.thr.t >= FLY) this.landRope(P, s); }
  },
  hornX(s) { return s.off + HORN[s.k + Math.floor(s.gait) % 8][0]; },
  landRope(P, s) {
    const d = this.hornX(s) - REACH; P.thr = null; P.missAt = null;
    if (Math.abs(d) <= WIDE) { s.roped = P.t; P.caught++; P.me.score += 20; sfx.play('coin'); sfx.play('ok'); P.shake(0.15); P.float(RX + REACH, 110, Math.abs(d) < 9 ? 'Perfect!' : 'Got it!', GOOD, 18); this.say(P, ...YEARS[P.stage].facts[P.idx % 3], GOOD, 3.4); this.count(P); return; }
    P.coil = 1.15; P.missAt = P.t; sfx.play('bad'); P.float(RX + REACH, 120, d > 0 ? 'Too short!' : 'Too far!', BAD, 15); this.mood(P, s, 'burst', 0.7); s.miss = (s.miss || 0) + 1; if (s.miss >= 4) { s.off_ = true; this.say(P, 'You scared it off!', 'Wait until the horns are near the ring', BAD, 2.6); }
  },
  gone(P) { P.steer = null; P.idx++; P.wait = 0.9; P.sIm.setVisible(false); if (P.caught > P.herd.length) { const k = P.herd.length; P.herd.push({ k: k % 3, x: -90, to: 30 + (k * 97) % 330, o: k * 3, im: P.pic(P.box.herd, `m${k % 3}0`, -90, 210) }); } },
  nextStage(P) {
    P.stage++; P.wait = 3.6; P.nextProp = Math.min(P.nextProp, 40); if (P.stage === 2) { P.railAt = 500 + P.dist * 0.2; P.passBy = -560; }
    if (P.stage === 3) { P.gap = Math.max(20, 43 * P.caught - 30); P.gap0 = Math.max(120, P.gap); P.race = P.dist; P.passBy = null; P.nextOb = 700; P.herd.forEach(h => { h.to = -140; }); sfx.play('horn'); this.say(P, '1890: The last ride', P.caught ? `${P.caught} cattle give you a head start!` : 'No cattle, no head start...', P.caught ? GOLD : BAD, 3); }
  },
  runRace(P, dt) {
    P.gap += (P.v - TRAIN) * dt; const left = RACE - (P.dist - P.race);
    if (P.gap <= 0) { P.lost_ = P.t; gaucho.endWord = 'The train wins'; sfx.play('alarm'); P.shout('The train got there first', BAD, 84); this.say(P, 'You needed a bigger head start', 'Rope more cattle, and jump cleanly', BAD, 9); return; }
    if (left <= 0) { P.home = P.t; P.me.score += P.caught * 10; gaucho.endWord = 'Made it!'; this.openFilm(P); }
  },
  plank(P) {
    const s = P.steer, o = P.obs.find(q => !q.done && q.x > RX && q.x - RX < 260), left = Math.max(0, Math.ceil((RACE - (P.dist - P.race)) / 60)); if (P.lost_) { P.ask(...P.note); return; }
    if (P.noteT > P.t && !(o && P.idx < 1)) P.ask(...P.note); else if (o && (P.idx < 4 || P.stage > 2)) P.ask(NAME[o.k], 'Press Up to jump', GOLD);
    else if (P.stage > 2) P.ask(`${left} meters to the crossing`, 'Hold the right arrow! Ride!', P.gap < 70 ? BAD : GOLD); else if (s && !s.roped) P.ask('Get the horns over the ring', P.idx < 2 ? 'The rope takes a moment to land' : 'SPACE to throw', GOLD); else P.ask(`Argentina, ${YEARS[P.stage].y}`, 'Another one is coming', '#ffd8b0');
  },

  // ---------- the ending: over the rails, then one last look ----------
  openFilm(P) {
    const S = P.S, F = P.film = S.add.container(0, 0); P.view.addAt(F, P.view.getIndex(P.world) + 1); F.t = 0; F.im = S.add.image(0, 0, 'gaucho_leap', 'f0').setOrigin(0); F.white = S.add.rectangle(240, 135, 480, 270, 0xfff0dc).setAlpha(0); F.black = S.add.rectangle(240, 135, 480, 270, 0x07060a); F.bars = [0, 253].map(y => S.add.rectangle(0, y, 480, 17, 0x07060a).setOrigin(0)); F.add([F.im, F.white, F.black, ...F.bars]); sfx.play('horn'); P.obs.forEach(o => o.im.setVisible(false)); P.herd.forEach(h => h.im.setVisible(false));
  },
  playFilm(P, dt) {
    const F = P.film; F.t += dt; const u = F.t - 0.3, end = LEAPS / 9 + 0.35, f = Math.min(LEAPS - 1, Math.max(0, Math.floor(u * 9))); for (const q of [P.bar, P.barBack, P.passText, P.me.chip]) if (q) q.setVisible(false); P.plank && P.plank.setVisible && P.plank.setVisible(F.t > end);
    if (F.t < end) { F.im.setFrame('f' + f); F.black.setAlpha(clamp(1 - F.t / 0.3, 0, 1)); F.white.setAlpha(clamp((f - 16) / 3, 0, 1)); if (f > 8 && !F.whoosh) { F.whoosh = 1; sfx.play('whoosh'); } if (f > 11 && !F.boom) { F.boom = 1; sfx.play('horn'); P.shake(0.8); } return; }
    if (!F.done) { F.done = true; F.im.setVisible(false); F.black.setVisible(false); F.bars.forEach(b => b.setVisible(false)); sfx.play('treasure'); P.pass = -40; P.look = 0; P.props.forEach(q => q.im.setVisible(false)); this.say(P, 'By 1890 the open plains were gone', 'Railroads and newcomers changed everything', GOLD, 99); }
    P.look += dt; P.pass += 105 * dt; F.white.setAlpha(clamp(1 - P.look / 0.7, 0, 1)); if (P.look > 0.8 && !F.word) { F.word = 1; P.shout('You beat the train!', GOLD, 84); } if (P.look > 3.6 && !F.fact) { F.fact = 1; this.say(P, 'You lift your hat', 'Books and poems still tell the gauchos\' story', GOLD, 99); } P.ask(...P.note);
  },

  // ---------- what you see ----------
  draw(P, dt) {
    const me = P.me; me.img.setVisible(false); if (me.chip) me.chip.x = 420; if (me.mark) me.mark.setVisible(false).setAlpha(0); me.tag.setAlpha(0); me.sh.setVisible(false); P.camX = 0; P.camY = 0; if (!P.ready) return;
    const look = P.film && P.film.done, g8 = Math.floor((P.t + 20) * 9) % 8; if (P.film && !look) return;
    P.city = clamp(P.city + dt * (P.stage > 2 ? 0.25 : 0), 0, 1); P.cityIm.setVisible(P.city > 0).y = Math.round((290 - 112 * P.city) / 2) * 2;
    // the train: once in passing in 1885, then level with you in the race, then rolling by
    const tx = look ? P.pass : P.stage > 2 ? 330 - P.gap * 0.95 : P.passBy; P.train.setVisible(tx !== null && tx !== undefined && (P.stage < 3 ? P.railAt - P.dist * 0.2 < tx - 40 : true));
    if (P.train.visible) { P.train.x = Math.round(tx / 2) * 2; P.loco.setFrame('loco' + Math.floor((P.t + 20) * 10) % 8); P.put(P.plume, 'plume' + g8, 40, -66); }
    if (P.stage > 2 && !look) { P.bar.scaleX = clamp(P.gap / P.gap0, 0, 1); P.bar.setFillStyle(P.gap < 70 ? 0xff6a5a : 0xffd75e); } else P.bar.scaleX = clamp((P.idx + (P.steer ? clamp(P.steer.age / 16, 0, 1) : 0)) / TOTAL, 0, 1);
    for (const h of P.herd) { h.x += (h.to + Math.sin(P.t * 0.5 + h.o) * 18 - h.x) * Math.min(1, dt * 0.8); if (!P.film) P.put(h.im, `m${h.k}${(Math.floor((P.t + 20) * 11) + h.o) % 8}`, h.x, 210 - (h.o % 2) * 3); }
    // the steer, its shadow, and the ring where the rope will land
    const s = P.steer; P.aim.clear(); P.shade.clear(); P.shade.fillStyle(0x2c1420, 0.42); const oval = (x, y, w, h) => { for (let j = -h; j < h; j += 2) { const k = Math.round(w * Math.sqrt(1 - ((j + 1) / h) ** 2) / 2) * 2; P.shade.fillRect(Math.round(x) - k, y + j, k * 2, 2); } }; if (!look) oval(RX + 6, RY - 2, P.z > 4 ? 52 : 66, 6); else oval(LOOK + 6, RY - 4, 56, 6);
    P.mark.setVisible(false);
    if (s) {
      const k = s.k + Math.floor(s.gait) % 8, x = RX + s.off, y = SY - s.z; P.put(P.sIm, k, x, y); oval(x + 4, SY - 2, 58, 5); if (s.mood === 'tell' && !s.roped) P.mark.setVisible(true).setPosition(Math.round(x + HORN[k][0] + 6), Math.round(y - 132));
      if (!s.roped) { const on = Math.abs(this.hornX(s) - REACH) <= WIDE, q = ring(RX + REACH, SY - 2, 40, 10, P.t * 1.5, 10); for (const [c, w, h] of [[0x3c2430, 14, 6], [on ? 0xa8ff9a : 0xfff4d8, 10, 2]]) { P.aim.fillStyle(c, 1); q.forEach(([a, b]) => P.aim.fillRect(Math.round((a - w / 2) / 2) * 2, Math.round((b - h / 2) / 2) * 2, w, h)); } }
    }
    // you
    const g = Math.floor(P.gait * 8 / 1.9 * 1) % 8, roped = s && s.roped && P.t - s.roped < 0.9, pose = look ? 'hat' : P.trip > 0 ? 'trip' : P.thr || roped ? 'throw' : P.coil > 0 || P.stage > 2 || !s ? 'rein' : 'swing', n = look ? Math.floor(P.look * 7) % 8 : P.trip > 0 ? clamp(Math.floor((0.95 - P.trip) / 0.24), 0, 3) : P.z > 3 ? 5 : g, key = pose + n;
    P.put(P.rIm, key, look ? LOOK : RX, RY - P.z); const dust = !look && !P.z; P.dustA.setVisible(dust); P.dustB.setVisible(dust && !!s && !s.z); if (dust) P.put(P.dustA, 'dust' + g8, RX - 34, RY - 2); if (dust && s) P.put(P.dustB, 'dust' + (g8 + 3) % 8, RX + s.off - 40, SY - 2);
    P.rope.clear(); if (HAND[key]) {
      const h = [(look ? LOOK : RX) + HAND[key][0], RY - P.z + HAND[key][1]];
      if (P.thr) { const u = clamp(P.thr.t / FLY, 0, 1), x = h[0] + (RX + REACH - h[0]) * u, y = h[1] - 30 + (SY - 92 - h[1] + 30) * u * u - 40 * 4 * u * (1 - u) * 0.5; rope(P.rope, bow(h, [x - 30, y], 22 + 20 * u)); rope(P.rope, ring(x, y, 20 + 14 * u, 6 + 4 * u, Math.PI + P.t * 9)); }
      else if (roped) { const k = s.k + Math.floor(s.gait) % 8, x = RX + s.off + HORN[k][0], y = SY - s.z + HORN[k][1] - 6; rope(P.rope, bow(h, [x - 8, y], P.t - s.roped < 0.25 ? 10 : 2)); rope(P.rope, ring(x, y, 12, 4)); }
    }
    if (P.missAt && P.coil > 0.3) { const u = (P.t - P.missAt) / 0.85, x = RX + REACH - u * 190; rope(P.rope, ring(x, SY + 8, 24 - 10 * u, 5)); rope(P.rope, bow([RX + 40, RY - 96 - P.z], [x - 22, SY + 8], -16)); }
  },

  over(P) { return (P.film && P.look > 7) || (P.lost_ && P.t > P.lost_ + 2.6) || P.t > 260; },
  passed(P) { return !!P.home; },
  stars(P) { return P.caught >= 9 ? 3 : P.caught >= 7 ? 2 : 1; },
};
