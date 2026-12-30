// The Bicycle Craze (chapter 17), for one player. The 1880s to the 1900s: you ride downhill to the seaside with your sweetheart on the
// back, and a strict aunt chases on her own bicycle. Grab what belongs to the new age of shopping and free time, leave what is on its
// way out, and mind the year: movies only count after 1900. Every new thing makes you ride with more heart, and it takes six of them
// to jump from the cliff to the pier. (Textbook PDF pages 514 and 515, section 17.5.1.)
import { GOLD, GOOD, BAD, INK } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { plate } from './art.js';
import { loadSprites, riderTex, titleTex, pageTex, AT, SEAT, RW, SW } from './bikes-art.js';

const NEED = 6, FAST = 165, EASY = 118, SLOW = 74, FAR = 144, CAUGHT = 58, HOP = 214, FALL = 640, L = 11300, YEARS = [1885, 1895, 1905], AHEAD = 74, BEHIND = 26;
export const THINGS = {
  news: { new: 1, t: 'Cheap newspaper', why: 'Popular papers with bold headlines won millions of readers' },
  ball: { new: 1, t: 'Rubber football', why: 'Factories could make rubber balls by the thousand, and team sports boomed' },
  bill: { new: 1, t: 'Music hall show', why: 'Comedy and songs drew thousands of people to music halls' },
  pail: { new: 1, t: 'Seaside vacation', why: 'More people took vacation trips, and seaside resorts became big business' },
  suit: { new: 1, t: 'Light cycling clothes', why: 'Women needed lighter clothes to ride a bicycle' },
  film: { t: 'Moving pictures', why: 'After 1900, movies became a new kind of show for everybody', early: 'Too early! Movies only caught on after 1900' },
  spin: { t: 'Spinning wheel', why: 'Factories already made more goods than people needed' },
  hoop: { t: 'Heavy hoop skirt', why: 'Too heavy for a bicycle. Women needed lighter clothes' },
  book: { t: 'Serious political essay', why: 'The popular papers sold shock and fun, not serious politics' },
  chair: { t: 'Seat for a chaperone', why: 'A chaperone watched young couples. On bicycles they could ride away' },
  clock: { t: 'Longer work day', why: 'Work hours were getting shorter, so people had time for fun' },
};
const wave = x => 26 * Math.sin(x / 235) + 9 * Math.sin(x / 104 + 1), H0 = wave(L) + L * 0.085;
export const hill = x => (x > L ? H0 : wave(x) + x * 0.085);
const DECK = H0 + 62, D0 = L + 300, STOP = L + 610;

export const bikes = {
  id: 'bikes', solo: true, name: 'The Bicycle Craze', quietNames: true, line: '1885. Ride to the seaside before your aunt catches you',
  how: [['Right / Left', 'Pedal hard, or slow down to look'], ['SPACE', 'Grab a thing. Or ring your bell at geese!'], ['Up', 'Hop over a stone']],
  goal: { text: `carry ${NEED} new things to the pier` }, endWord: 'What a ride!', THINGS, NEED, L,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S, add = (box, key, x = 0, y = 0) => { const a = AT[key], i = S.add.image(Math.round(x), Math.round(y), 'bikes_pics', key); i.setOrigin(a[4] / a[2], a[5] / a[3]); box.add(i); return i; };
    P.add = add; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    Object.assign(P, { v: 0, vy: 0, up_: 0, gap: 130, dist: 0, bag: 0, right: 0, wrong: 0, missed: 0, hits: 0, balls: 0, things: [], bumps: [], loose: [], noteT: 0, wob: 0, cheer: 0, fly: null, home: 0, lost_: 0, camH: undefined });
    Object.assign(P.me, { x: 200, y: 0, dir: 0 }); P.passText.setText('');
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; this.setUp(P); P.ready = true; });
  },
  setUp(P) {
    const S = P.S, add = P.add, me = P.me; P.sky.setTexture('bikes_pics', 'sky');
    P.farpier = add(P.back, 'farpier', 480, 163); P.town = add(P.back, 'town', 0, 40); P.sea = add(P.back, 'sea', 999, 200);
    P.edge = add(P.floor, 'edge', L, H0 - 2); for (let i = 0; i < 2; i++) { add(P.floor, 'rail', D0 + i * 480, DECK); add(P.floor, 'deck', D0 + i * 480, DECK); }
    P.lamps = []; for (let i = 0; i < 9; i++) if (i < 4 || i > 6) P.lamps.push({ x: D0 + 28 + i * 72, im: add(P.floor, 'lamp0', D0 + 28 + i * 72, DECK + 1) }); P.hall = add(P.floor, 'hall0', L + 762, DECK + 1);
    P.road = []; for (let i = 0; i < 124; i++) P.road.push(P.floor.add(S.add.image(0, 0, 'bikes_pics', 'road_0').setOrigin(0, 40 / 190)).last);
    // what stands along the way: 9 new things, 7 old ones. The film camera comes too early twice, and in its own time twice
    const pull = a => a.splice(Math.floor(P.rnd() * a.length), 1)[0], slot = Array(16).fill(null), any = (a, b) => { const o = []; for (let i = a; i < b; i++) if (!slot[i]) o.push(i); return pull(o); };
    slot[0] = 'news'; slot[any(2, 6)] = 'film'; slot[any(6, 11)] = 'film'; slot[any(11, 13)] = 'film'; slot[any(13, 16)] = 'film';
    const N = ['news', 'ball', 'bill', 'pail', 'suit'], bag = ['ball', 'bill', 'pail', 'suit', pull(N), pull(N), 'spin', 'hoop', 'book', 'chair', 'clock']; for (let i = 1; i < 16; i++) if (!slot[i]) { let j = Math.floor(P.rnd() * bag.length), k = 0; while (bag[j] === slot[i - 1] && k++ < 9) j = Math.floor(P.rnd() * bag.length); slot[i] = bag.splice(j, 1)[0]; }
    const B = ['stone', 'stone', 'stone', 'stone', 'geese', 'geese', 'geese', 'geese', 'ramp', 'ramp', 'ramp', 'none']; const way = ['stone', 'geese', 'ramp']; while (B.length) way.push(pull(B));
    slot.forEach((k, i) => {
      const era = i < 6 ? 0 : i < 11 ? 1 : 2, x = 980 + i * 628 + Math.round(P.rnd() * 50), q = THINGS[k], good = k === 'film' ? era === 2 : !!q.new, im = add(P.floor, k, x, hill(x) + 7), w = Math.max(70, q.t.length * 7 + 14), tag = S.add.container(x, Math.round(hill(x) - 50)); P.floor.add(tag); tag.add(S.add.image(0, 0, plate(S, w, 16, 'paper'))); tag.add(P.text(0, -1, q.t, 13, INK));
      P.things.push({ k, q, x, era, good, im, tag, why: k === 'film' && !good ? q.early : q.why, state: '' }); if (i < 15) this.bump(P, way[i], x + 330);
    });
    YEARS.forEach((y, i) => { const x = [610, P.things[5].x + 170, P.things[10].x + 170][i], im = add(P.floor, 'sign', x, hill(x) + 6); P.floor.add(P.text(x - 1, hill(x) - 32, String(y), 14, '#5c2c4c')); im.year = y; }); P.posts = [610, P.things[5].x + 170, P.things[10].x + 170];
    // the riders
    P.aunt = S.add.container(0, 0); P.couple = S.add.container(0, 0); P.actors.add([P.aunt, P.couple]); const A = P.aunt, C = P.couple;
    A.bike = add(A, 'green0_0'); A.body = add(A, 'aunt0'); A.brolly = add(A, 'brolly');
    C.bike = add(C, 'red0_0'); C.girl = add(C, 'girl0'); P.bell = add(P.fx, 'bell', 0, 0).setVisible(false); P.bellT = 0;
    P.grassA = S.add.tileSprite(0, 270, 480, 34, 'bikes_grass').setOrigin(0, 1); P.hud.addAt(P.grassA, 0); P.ax = me.x - P.gap; this.count(P);
  },
  // the hero is dressed after build(), so he takes his seat in the first frame
  seat(P) { const S = P.S, me = P.me, C = P.couple, r = P.rider = riderTex(S, me.img), leg = k => S.add.image(0, 0, r.key + k).setOrigin(12 / 36, 10 / 40); C.addAt(C.far = leg('0f'), 0); C.add(me.img); me.img.setCrop(0, 0, 999, r.cut); C.add(C.leg = leg('0')); },
  bump(P, k, x) {
    if (k === 'none') return; const b = { k, x, im: [] }; P.bumps.push(b);
    if (k === 'stone') b.im.push(P.add(P.floor, 'stone', x, hill(x) + 13));
    if (k === 'geese') for (let i = 0; i < 3; i++) { const g = P.add(P.floor, 'goose0', x + i * 21 - 16, hill(x + i * 21 - 16) + 9 + i % 2 * 5); g.fx = 0; b.im.push(g); }
    if (k === 'ramp') { b.im.push(P.add(P.floor, 'ramp', x, hill(x) + 13)); b.air = [70, 105, 140].map((d, i) => ({ x: x + 44 + d - 20, y: hill(x + 44) - [62, 70, 58][i], im: P.add(P.floor, 'balloon', x + 24 + d, hill(x + 44) - [62, 70, 58][i] + 20) })); }
  },
  count(P) { P.passText.setText(`Basket ${P.bag}/${NEED}`).setColor(P.bag >= NEED ? GOOD : GOLD); },
  say(P, a, b, col, T = 3) { P.noteT = P.t + T; P.note = [a, b, col]; },
  yearAt(P, x) { return YEARS[x > P.posts[2] ? 2 : x > P.posts[1] ? 1 : 0]; },

  // ---------- riding ----------
  move(P, p, dt) {
    if (!P.ready) return; p.mv = false; if (P.fly) { this.glide(P, p, dt); return; }      // also after the game is over: the pier is lower than the road
    const live = P.t >= 0 && P.phase === 'play'; if (!live || P.lost_) { P.v *= 1 - Math.min(1, dt * 3); p.x += P.v * dt; this.settle(P, p, dt); return; }
    const short = P.bag < NEED && p.x > L - 330, want = short ? Math.max(0, (L - 44 - p.x) * 1.1) : P.wob > 0 ? 62 : p.ix > 0 ? FAST : p.ix < 0 ? SLOW : EASY, tilt = (hill(p.x + 8) - hill(p.x - 8)) / 16;
    P.v += clamp(want + (short || P.wob > 0 ? 0 : tilt * 34) - P.v, -260 * dt, 190 * dt); P.wob = Math.max(0, P.wob - dt); p.x += P.v * dt; P.dist += P.v * dt; P.pedal = (P.pedal || 0) + (p.ix > 0 ? P.v : P.v * 0.35) * dt; this.settle(P, p, dt);
    if (short && !P.told) { P.told = true; P.shout('Not enough speed for the jump!', BAD, 74); this.say(P, `Only ${P.bag} of ${NEED} new things`, 'The jump is too far. Your aunt takes you home', BAD, 9); }
    if (!short && p.x >= L - 6) { P.fly = { t: 0, x: p.x, y: H0 - (p.z || 0), vy: -262, vx: 262 }; P.v = 262; sfx.play('whoosh'); P.shout('Jump!', GOLD, 74); this.say(P, 'You are flying!', 'Your aunt will never catch you now', GOLD, 9); P.grassGo = true; }
  },
  settle(P, p, dt) {
    p.y = hill(p.x); let z = p.z || 0; if (z > 0 || P.vy) { z += P.vy * dt; P.vy -= FALL * dt; if (z <= 0) { if (P.vy < -120) { P.puff(p.x - 12, p.y + 12, 0xf0c890, 5, 34, 'pt_px', 0.4, 60); sfx.play('tick'); } z = 0; P.vy = 0; } }
    const r = P.bumps.find(b => b.k === 'ramp' && p.x > b.x - 22 && p.x < b.x + 22); if (r) { const k = (p.x - r.x + 22) * 0.42; if (z <= k + 2) { z = k; P.vy = 0; if (p.x > r.x + 18) { P.vy = 214 + P.v * 0.16; z += 1; sfx.play('whoosh'); P.cheer = 0.9; } } }
    p.z = z;
  },
  glide(P, p, dt) {
    const f = P.fly; f.t += dt; const k = f.land ? 1 : 0.62, d = dt * k; if (!f.land) { f.x += f.vx * d; f.y += f.vy * d; f.vy += 300 * d; if (f.vy > 0 && f.y >= DECK - 12) { f.y = DECK - 12; f.land = P.t; sfx.play('boom'); P.shake(0.25); P.puff(f.x, DECK - 2, 0xffe0a8, 14, 70, 'pt_px', 0.6, 160); P.hall.setFrame('hall1'); sfx.play('treasure'); P.shout('You made it!', GOLD, 74); this.say(P, 'The pier lights up', 'Free time and fun became a big business', GOLD, 99); for (let i = 0; i < 26; i++) P.puff(L + 680 + Math.random() * 170, DECK - 60 - Math.random() * 90, [0xffe890, 0xff9080, 0xfffce0][i % 3], 1, 26, 'pt_px', 1.4, 14); } }
    else { P.v = Math.max(0, (STOP - f.x) * 1.6); f.x += P.v * d; if (f.x > STOP - 8 && !P.home) { P.home = P.t; p.score += P.bag * 10; bikes.endWord = 'What a ride!'; } }
    P.dist += (f.land ? P.v : 150) * d; p.x = f.x; p.y = f.y; p.z = 0; P.lamps.forEach(l => { if (!l.on && (f.land || f.x > l.x - 170)) { l.on = 1; l.im.setFrame('lamp1'); sfx.play('tick'); } });
  },
  mine() {},
  act(P) {
    if (!P.ready || P.fly || P.lost_ || P.told) return; const x = P.me.x, q = P.things.find(o => !o.state && o.x - x < AHEAD && o.x - x > -BEHIND); if (q) { this.grab(P, q); return; }
    if (P.bellT > 0.25) return; P.bellT = 0.5; sfx.play('ok'); const g = P.bumps.find(b => b.k === 'geese' && !b.done && b.x - x < 250 && b.x - x > -10); if (g) { g.done = 'bell'; P.me.score += 5; P.float(g.x, hill(g.x) - 26, 'Honk!', GOOD, 13); sfx.play('whoosh'); }
  },
  key(P, c) { if (c !== 'ArrowUp' && c !== 'KeyW') return false; if (P.ready && !P.fly && !P.lost_ && P.phase === 'play' && P.t >= 0 && !(P.me.z > 0)) { P.vy = HOP; P.me.z = 0.5; sfx.play('whoosh'); } return true; },
  grab(P, q) {
    const me = P.me; q.state = 'got'; q.tag.destroy(); q.at = P.t; q.from = [q.im.x, q.im.y]; P.fx.add(q.im); P.loose.push(q);
    if (q.good) { P.bag++; P.right++; me.score += 20; P.cheer = 1.3; sfx.play('coin'); P.float(q.x, hill(q.x) - 56, '+1', GOOD, 16); this.say(P, q.q.t, q.why, GOOD); P.v = Math.min(FAST + 40, P.v + 46); if (P.bag === NEED) P.shout('Now you can make the jump!', GOLD, 74); }
    else { P.wrong++; me.score = Math.max(0, me.score - 10); P.wob = 0.85; sfx.play('bad'); P.shake(0.15); P.remember(`${q.q.t} (${YEARS[q.era]}): ${q.why}`); if (P.bag) P.bag--; P.float(q.x, hill(q.x) - 56, 'Too heavy! -1', BAD, 15); this.say(P, q.k === 'film' ? 'Not yet!' : 'Out of date!', q.why, BAD, 3.6); }
    this.count(P);
  },
  hurt(P, s) { P.wob = 0.95; P.v = Math.min(P.v, 90); P.hits++; P.me.score = Math.max(0, P.me.score - 5); sfx.play('hit'); P.shake(0.25); P.float(P.me.x, P.me.y - 62, s, BAD, 14); },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const me = P.me, x = me.x; P.bar.scaleX = clamp((P.gap - CAUGHT) / (FAR - CAUGHT), 0, 1); P.bar.setFillStyle(P.gap < 90 ? 0xff6a5a : 0xffd75e);
    for (const q of P.things) if (!q.state && x > q.x + BEHIND) { q.state = 'past'; if (q.good) { P.missed++; P.remember(`${q.q.t} (${YEARS[q.era]}): ${q.why}`); this.say(P, 'You left it behind', q.why, BAD, 2.6); } else { P.right++; me.score += 10; P.float(q.x, hill(q.x) - 56, '+10 Left it', GOOD, 13); this.say(P, 'Good, leave it', q.why, GOOD, 2.6); } P.tween({ targets: q.tag, alpha: 0, duration: 250 }); }
    for (const b of P.bumps) {
      if (b.k === 'stone' && !b.done && Math.abs(x - b.x) < 17) { if (me.z < 8) { b.done = 'hit'; this.hurt(P, 'Bump!'); } } else if (b.k === 'stone' && !b.done && x > b.x + 17) b.done = 'over';
      if (b.k === 'geese' && !b.done && x > b.x - 34 && x < b.x + 30 && me.z < 14) { b.done = 'hit'; this.hurt(P, 'Geese!'); }
      if (b.air) for (const q of b.air) if (!q.got && Math.abs(q.x - x) < 20 && Math.abs(me.y - me.z - 24 - q.y) < 44) { q.got = 1; P.balls++; me.score += 5; q.im.destroy(); sfx.play('coin'); P.puff(q.x, q.y, 0xff7c70, 8, 60, 'pt_px', 0.4, 90); P.float(q.x, q.y - 12, '+5', GOOD, 12); }
    }
    // the aunt. She never gets far behind, and she pedals harder as the years go by
    if (!P.fly && !P.lost_) {
      const av = 130 + 7 * YEARS.indexOf(this.yearAt(P, x)); P.gap = Math.min(FAR, P.gap + (P.v - av) * dt * (P.v < av ? 0.64 : 0.27)); if (P.told) P.gap = Math.max(64, P.gap - 46 * dt);
      if (P.gap < CAUGHT || (P.told && P.gap <= 64 && x > L - 60)) { P.lost_ = P.t; bikes.endWord = 'Your aunt wins'; sfx.play('alarm'); if (!P.told) { P.shout('Caught!', BAD, 74); this.say(P, 'Your aunt caught up', 'Dodge the stones and geese, and leave old things', BAD, 9); } }
      P.ax = x - P.gap;
    } else if (P.fly) P.ax += (Math.min(L - 40, P.ax + 130) - P.ax) * Math.min(1, dt * 1.2);
    // the plank
    const n = P.things.find(q => !q.state && q.x - x < 330), b = P.bumps.find(o => !o.done && o.x > x && o.x - x < 230 && o.k !== 'ramp'), yr = this.yearAt(P, x);
    if (yr !== P.yr) { if (P.yr) { P.shout(`The year is ${yr}`, GOLD, 74); sfx.play('alert'); } P.yr = yr; }
    if (P.noteT > P.t && !(b && P.noteT - P.t < 1.2)) P.ask(...P.note); else if (n) P.ask(`${yr}: SPACE to grab, or ride past`, 'New age, or out of date?', GOLD); else if (b) P.ask(b.k === 'stone' ? 'A stone' : 'Geese on the road', b.k === 'stone' ? 'Press Up to hop' : 'Press SPACE to ring your bell', GOLD); else P.ask(`The road to the sea, ${yr}`, x < 700 ? 'Hold the right arrow to pedal' : P.gap < 98 ? 'Your aunt is close! Pedal!' : 'Keep ahead of your aunt', '#ffd8b0');
  },
  bot() {},

  // ---------- what you see ----------
  draw(P, dt) {
    const me = P.me; if (me.chip && me.chip.x !== 420) me.chip.x = 420; if (me.mark) me.mark.setVisible(false).setAlpha(0); me.tag.setAlpha(0); me.sh.setVisible(false); if (!P.ready) return; if (!P.rider) this.seat(P);
    const go = clamp(me.x / L, 0, 1), f = P.fly, base = f ? lerpTo(hill(L), DECK - 8, clamp(f.t / 2.2, 0, 1)) : hill(me.x + 70); P.camH = P.camH === undefined ? base : P.camH + (base - P.camH) * Math.min(1, dt * 5); P.lead = P.lead === undefined ? 192 : P.lead + ((f ? (f.land ? 150 : 196) : 192) - P.lead) * Math.min(1, dt * 1.3);
    P.camX = Math.round(me.x - P.lead); P.camY = Math.round(P.camH - (f ? lerpTo(196, 214, clamp(f.t / 2.2, 0, 1)) : 196)); if (f) P.camY = Math.min(P.camY, Math.round(me.y - 98)); const cx = P.camX, dy = (hill(me.x) - me.x * 0.085) * 0.12;
    P.town.x = -Math.round(clamp(cx / (L - 178), 0, 1) * 760 + (f ? clamp(f.t / 4, 0, 1) * 60 : 0)); const early = 1 - clamp(go * 1.5, 0, 1); P.town.y = 40 - Math.round(dy) + Math.round(early * 24); P.sky.y = -Math.round(early * 40); P.farpier.x = Math.round(500 - clamp(go * 1.15 - 0.42, 0, 1) * 290); const dusk = f ? clamp(f.t / 2.4, 0, 1) : 0; P.farpier.setVisible(P.farpier.x < 480).setAlpha(1 - clamp(dusk * 2, 0, 1)); const d = Math.round(dusk * 12); if (d !== P.dusk) { P.dusk = d; const c = (r, g, b) => (Math.round(255 - (255 - r) * d / 12) << 16) + (Math.round(255 - (255 - g) * d / 12) << 8) + Math.round(255 - (255 - b) * d / 12); P.sky.setTint(c(226, 138, 150)); P.town.setTint(c(150, 122, 176)); P.sea.setTint(c(176, 146, 196)); } P.sea.x = Math.max(0, L + 8 - cx); P.sea.setVisible(P.sea.x < 480);
    for (let i = 0; i < P.road.length; i++) { const wx = (Math.floor(cx / SW) - 1 + i) * SW, r = P.road[i]; if (wx >= L || wx < -2000) { r.setVisible(false); continue; } r.setVisible(true).setFrame('road_' + ((((wx / SW) % (RW / SW)) + RW / SW) % (RW / SW))).setPosition(wx, Math.round(hill(wx)) - 1 + 12); }
    const gx = cx * 1.55; P.grassA.tilePositionX = Math.round(gx); P.grassA.y = 270 + (cx > L - 480 ? Math.round((cx - L + 480) * 0.3) : 0); P.grassA.setVisible(P.grassA.y < 306);
    // things: they glow a little as they come into reach; the ones you grab fly to the back of the bicycle
    for (const q of P.things) { if (q.state === 'got') continue; const v = q.x > cx - 60 && q.x < cx + 560; q.im.setVisible(v); q.tag.setVisible(v); if (v && !q.state) { const near = q.x - me.x < AHEAD && q.x - me.x > -BEHIND; q.im.y = Math.round(hill(q.x) + 7 - (near ? Math.abs(Math.sin(P.t * 11)) * 4 : 0)); q.tag.y = Math.round(hill(q.x) - 50 - (near ? 2 : 0)); } }
    for (const q of P.loose) { if (q.gone) continue; const u = (P.t - q.at) / 0.42; if (u >= 1) { if (q.good || q.fell) { q.im.destroy(); q.gone = true; if (q.good) P.puff(me.x - 20, me.y - 40, 0xffe890, 7, 46, 'pt_px', 0.5, 40); } else if (u > 2.4) q.fell = 1; else { q.im.setPosition(Math.round(me.x - 20 - (u - 1) * 60), Math.round(me.y - 34 + (u - 1) * (u - 1) * 40)).setAngle(Math.round((u - 1) * 6) * 15); } continue; } q.im.setPosition(Math.round(lerpTo(q.from[0], me.x - 20, u)), Math.round(lerpTo(q.from[1], me.y - me.z - 26, u) - Math.sin(u * 3.14) * 30)); }
    for (const b of P.bumps) { const v = b.x > cx - 120 && b.x < cx + 620; b.im.forEach((i, j) => { if (b.k === 'geese' && b.done) { i.fx += dt; i.setFrame('goose' + Math.floor(i.fx * 14 + j) % 2); i.x += (120 + j * 30) * dt; i.y -= (90 + j * 26) * dt; } else if (b.k === 'geese') i.setFrame(Math.floor(P.t * 1.6 + j * 0.7) % 5 === 0 ? 'goose1' : 'goose0'); i.setVisible(v && i.fx !== undefined ? i.fx < 2.4 : v); }); if (b.air) b.air.forEach((q, j) => { if (!q.got) q.im.setVisible(v).setY(Math.round(q.y + 20 + Math.sin(P.t * 2.4 + j) * 2)); }); }
    // the two bicycles
    const tilt = x => clamp(Math.round(Math.atan2(hill(x + 16) - hill(x - 16), 32) * 57.3 / 6) * 6, -18, 30), set = (o, c, x, y, a, d) => { o.setPosition(Math.round(x), Math.round(y)); o.bike.setFrame(`${c}${a}_${Math.floor(d / 5) % 4}`); return SEAT[a]; };
    let a = tilt(me.x); if (f) a = f.land ? 0 : clamp(Math.round(clamp(f.vy / 9, -18, 24) / 6) * 6, -18, 24); else if (me.z > 3) a = clamp(a + (P.vy > 40 ? -12 : P.vy < -80 ? 6 : 0), -18, 30); a = Math.round(a / 6) * 6;
    const C = P.couple, [s, rk] = set(C, 'red', me.x, me.y - me.z + 12, a, P.dist), wob = P.wob > 0 ? Math.round(Math.sin(P.t * 30)) : 0, n = f && !f.land ? 0 : Math.floor((P.pedal || 0) / 9) % 6, r = P.rider, joy = P.cheer > 0 ? Math.round(Math.abs(Math.sin(P.t * 12)) * 2) : 0; P.cheer -= dt; C.x += wob;
    C.leg.setTexture(r.key + n).setPosition(s[0], s[1]); C.far.setTexture(r.key + n + 'f').setPosition(s[0], s[1]); me.img.setPosition(Math.round(s[0] + 1 + r.dx), Math.round(s[1] - 2 + r.dy)).setVisible(true); C.girl.setFrame(P.gap < 96 && P.t % 1.2 < 0.7 ? 'girl1' : 'girl0').setPosition(rk[0], rk[1] - joy); C.sy = 9e5;
    const A = P.aunt, ax = P.ax, at = tilt(ax), hop = P.bumps.reduce((m, b) => (b.k === 'stone' || b.k === 'ramp' ? Math.max(m, 20 * (1 - ((ax - b.x) / 34) ** 2)) : m), 0); P.ad = (P.ad || 0) + (P.lost_ ? 20 : f ? 30 : Math.max(60, P.v)) * dt; const q = set(A, 'green', ax, hill(ax) + 12 - Math.max(0, hop), at, P.ad)[0]; A.body.setFrame('aunt' + Math.floor(P.ad / 9) % 6).setPosition(q[0], q[1]); A.sy = 8e5;
    const mad = P.gap < 98 || f || P.lost_; A.brolly.setPosition(q[0] + 12, q[1] - 9 - (mad ? Math.round(Math.abs(Math.sin(P.t * 9)) * 5) : 0)).setAngle(mad ? Math.round(Math.sin(P.t * 9)) * 15 : 0);
    P.bellT -= dt; P.bell.setVisible(P.bellT > 0); if (P.bellT > 0) P.bell.setPosition(Math.round(me.x + 22 + Math.sin(P.t * 50) * 1.5), Math.round(me.y - me.z - 42));
    if (!f && P.v > 150 && me.z <= 0 && Math.random() < dt * 9) P.puff(me.x - 20, me.y + 11, 0xf0c890, 1, 18, 'pt_px', 0.4, 20);
  },

  over(P) { return (P.home && P.t > P.home + 2.6) || (P.lost_ && P.t > P.lost_ + 2) || P.t > 260; },
  passed(P) { return !!P.home; },
  stars(P) { return P.bag >= 9 ? 3 : P.bag >= 7 ? 2 : 1; },
};
function lerpTo(a, b, k) { return a + (b - a) * k; }
