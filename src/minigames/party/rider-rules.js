// The rules of The Emperor's Rider, without any pictures, so robots can play thousands of rounds in node (tools/shots/ridersim.mjs).
// You gallop along a road with three lanes. Orders from the emperor pile up as the years pass. Cut down what an order has ended, leave the
// rest standing. The order never names the thing: working that out is the game. Facts: textbook PDF pages 631 to 635, in our own words.
export const LAWS = [
  { at: 0, when: '1868', big: 'The shogun is out. The emperor rules', short: 'Emperor rules' },
  { at: 12, when: '1871', big: 'The government runs every region', short: 'One government' },
  { at: 25, when: 'The 1870s', big: 'Goods must move and sell freely', short: 'Free trade' },
  { at: 38, when: 'The 1870s', big: 'Live in the modern Western way', short: 'Modern ways' },
  { at: 50, when: '1876', big: 'No class of people is special', short: 'All are equal' },
];
// law: the order that ends it (none = never ended). why: shown when you get it right or wrong. yet: shown when you cut it too early.
export const KINDS = {
  shogun: { law: 0, name: 'Shogun\'s flag', why: 'The shogun lost power to the emperor in 1868' },
  notice: { law: 0, name: 'Shogun\'s orders', why: 'The shogun lost power to the emperor in 1868' },
  lord: { law: 1, name: 'Lord\'s flag', why: 'In 1871 government officials replaced the lords', yet: 'Lords kept their land until 1871' },
  fort: { law: 1, name: 'Lord\'s guard post', why: 'In 1871 government officials replaced the lords', yet: 'Lords kept their land until 1871' },
  toll: { law: 2, name: 'Toll gate', why: 'Tolls were ended so goods could cross all of Japan', yet: 'Toll gates were ended later, to help trade' },
  guild: { law: 2, name: 'Guild sign', why: 'Guilds chose who could sell, so they were ended', yet: 'Guilds were ended later, to help trade' },
  barber: { law: 3, name: 'Topknot barber', why: 'Western haircuts replaced the samurai topknot', yet: 'Western haircuts came later' },
  calendar: { law: 3, name: 'Old calendar', why: 'Japan switched to the Western calendar', yet: 'The Western calendar came later' },
  measure: { law: 3, name: 'Old measures', why: 'Japan switched to the metric system', yet: 'The metric system came later' },
  pay: { law: 4, name: 'Samurai pay', why: 'By 1876 samurai lost their rank and their pay', yet: 'Samurai kept their pay a few years longer' },
  only: { law: 4, name: 'Samurai only', why: 'By 1876 samurai were no longer a special class', yet: 'Samurai were still a special class' },
  emperor: { name: 'Emperor\'s flag', why: 'The emperor is who you ride for' },
  shrine: { name: 'Shrine gate', why: 'Japan kept its own faith, Shinto', through: true },
  post: { name: 'Post office', why: 'Post offices were part of the new Japan' },
  school: { name: 'New school', why: 'The government opened schools for boys and girls' },
  rail: { name: 'Rail signal', why: 'The government built railroads across Japan' },
  silk: { name: 'Silk to sell', why: 'Silk was sold abroad and paid for new machines' },
  farm: { name: 'Farmer\'s land', why: 'Land reform let many farmers own their fields' },
  army: { name: 'Army drum', why: 'The new army drafted ordinary men' },
  stall: { name: 'Market stall', why: 'Trade was meant to grow, not stop' },
};
export const SPEED = 185, FAST = 235, GAP = 455, WAR = 62, NEED = 17, REACH = [12, 78], LANES = 3, AHEAD = 390, WARN = 610;
const KEEP = Object.keys(KINDS).filter(k => KINDS[k].law == null), OLD = Object.keys(KINDS).filter(k => KINDS[k].law != null);
export const isOld = (w, kind) => KINDS[kind].law != null && KINDS[kind].law <= w.law;

export const newRide = rnd => ({ rnd, t: 0, dist: 0, v: SPEED, lane: 1, ly: 1, law: -1, cuts: 0, right: 0, wrong: 0, bumps: 0, things: [], riders: [], next: 330, n: 0, id: 0, slash: 0, cool: 0, stun: 0, war: null, recent: [], out: [] });
const pickFrom = (w, list, used) => { const fresh = list.filter(k => !used.includes(k) && !w.recent.includes(k)), pool = fresh.length ? fresh : list.filter(k => !used.includes(k)); return pool[Math.floor(w.rnd() * pool.length)]; };
function wave(w) {
  const rnd = w.rnd, now = OLD.filter(k => KINDS[k].law <= w.law), fresh = now.filter(k => KINDS[k].law === w.law), later = OLD.filter(k => KINDS[k].law > w.law && KINDS[k].law <= w.law + 2), used = [], put = [];
  const q = rnd(), nOld = w.n === 0 ? 1 : q < 0.14 ? 0 : q < 0.72 ? 1 : 2, nKeep = w.n === 0 ? 1 : nOld === 0 ? 2 : nOld === 2 ? 1 : rnd() < 0.55 ? 2 : 1;
  for (let i = 0; i < nOld; i++) { const k = pickFrom(w, rnd() < 0.62 ? fresh : now, used) || pickFrom(w, now, used); if (k) { used.push(k); put.push(k); } }
  for (let i = 0; i < nKeep; i++) { const k = later.length && rnd() < 0.36 && w.n > 1 ? pickFrom(w, later, used) : pickFrom(w, KEEP, used); if (k) { used.push(k); put.push(k); } }
  for (let i = put.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [put[i], put[j]] = [put[j], put[i]]; }
  const lanes = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [lanes[i], lanes[j]] = [lanes[j], lanes[i]]; }
  put.forEach((kind, i) => w.things.push({ id: w.id++, kind, lane: lanes[i], x: w.dist + WARN + i * 92, st: 'up' })); w.recent = [...w.recent, ...put].slice(-6); w.n++;
}
const trip = (w, secs) => { w.stun = secs; w.v = Math.min(w.v, 90); };

// i: { up, down, cut } : up and down are single presses
export function step(w, dt, i) {
  w.out.length = 0; w.t += dt; const say = (...a) => w.out.push(a); if (w.done) return;
  if (w.law + 1 < LAWS.length && w.t >= LAWS[w.law + 1].at) { w.law++; say('law', w.law); }
  w.cool -= dt; w.slash -= dt; w.stun = Math.max(0, w.stun - dt); const top = Math.min(FAST, SPEED + w.right * 2.5); w.v += (top - w.v) * Math.min(1, dt * (w.stun > 0 ? 0.3 : 2.2));
  if (!(w.stun > 0.35)) { if (i.up && w.lane > 0) { w.lane--; say('lane', -1); } if (i.down && w.lane < LANES - 1) { w.lane++; say('lane', 1); } }
  w.ly += Math.sign(w.lane - w.ly) * Math.min(Math.abs(w.lane - w.ly), dt * 6.5);
  w.slow = w.war === 'chief' && w.riders.some(r => r.chief && r.st === 'up' && r.x - w.dist < 190) ? 0.42 : 1; const go = w.v * dt * w.slow; w.dist += go;
  const here = o => Math.abs(o.lane - w.ly) < 0.55;
  if (i.cut && w.cool <= 0 && !(w.stun > 0.35)) { w.cool = 0.36; w.slash = 0.2; say('swing'); }
  if (w.t < WAR) { if (w.dist + WARN >= w.next + WARN) { wave(w); w.next = w.dist + GAP; } }
  else if (!w.war && !w.things.some(o => o.x > w.dist - 20 && o.st === 'up')) { w.war = 'wait'; w.warT = 0; say('war'); }
  if (w.slash > 0.02) {
    const o = w.things.filter(q => q.st === 'up' && here(q) && q.x - w.dist > REACH[0] && q.x - w.dist < REACH[1]).sort((a, b) => a.x - b.x)[0];
    if (o) { o.st = 'cut'; w.slash = 0.02; if (isOld(w, o.kind)) { w.cuts++; w.right++; say('right', o); } else { w.cuts = Math.max(0, w.cuts - 2); w.wrong++; trip(w, 0.9); say('wrong', o); } }
    const r = w.riders.filter(q => q.st === 'up' && here(q) && q.x - w.dist > REACH[0] && q.x - w.dist < REACH[1] + (q.chief ? 6 : 0))[0];
    if (r) { r.st = 'down'; w.slash = 0.02; w.cuts += r.chief ? 2 : 1; w.beat = (w.beat || 0) + 1; say(r.chief ? 'chief' : 'beat', r); }
  }
  for (const o of w.things) if (o.st === 'up') {
    const d = o.x - w.dist; if (d < REACH[0] && !o.met) { o.met = true; if (here(o) && !KINDS[o.kind].through) { o.st = 'bump'; w.bumps++; trip(w, 0.8); say('bump', o); } else if (isOld(w, o.kind)) { w.missed = (w.missed || 0) + 1; say('missed', o); } }
  }
  w.things = w.things.filter(o => o.x > w.dist - 260);
  if (w.war) {
    w.warT += dt; if (w.war === 'wait' && w.warT > 2.4) { w.war = 'charge'; let x = w.dist + 560, last = -1; for (let k = 0; k < 6; k++) { let l; do l = Math.floor(w.rnd() * 3); while (l === last); last = l; w.riders.push({ id: w.id++, lane: l, x, st: 'up', v: 105 }); if (k > 1) w.riders.push({ id: w.id++, lane: (l + 1 + Math.floor(w.rnd() * 2)) % 3, x: x + 34, st: 'up', v: 105 }); x += k < 2 ? 250 : 215; } say('charge'); }
    for (const r of w.riders) { if (r.st === 'up') { r.x -= r.v * dt * w.slow; if (r.chief) r.lane = w.lane; if (r.x - w.dist < REACH[0] && !r.met) { r.met = true; if (here(r)) { r.st = 'past'; w.bumps++; trip(w, 0.7); say('struck', r); } else { r.st = 'past'; say('passed', r); } } } else r.x -= (r.st === 'down' ? 20 : r.v) * dt; }
    if (w.war === 'charge' && w.riders.every(r => r.st !== 'up') && w.stun <= 0) { w.war = 'chief'; w.riders.push({ id: w.id++, lane: w.lane, x: w.dist + 540, st: 'up', v: 120, chief: true }); say('leader'); }
    if (w.war === 'chief' && w.riders.every(r => r.st !== 'up')) { w.done = true; say('done'); }
    w.riders = w.riders.filter(r => r.x > w.dist - 260);
  }
}

// A robot that judges each thing once. know: how often it is right. all: cuts everything. slow: seconds of reading before it acts.
export function robot(w, o = {}) {
  const i = {}, r = w.rnd2 || w.rnd; if (o.idle) return i; w.mind = w.mind || {}; w.wait = (w.wait || 0) - 0.025; const late = (o.slow || 0) * w.v;
  const see = w.things.filter(q => q.st === 'up' && q.x - w.dist > REACH[0] && q.x - w.dist < WARN - 20 - late); for (const q of see) if (!(q.id in w.mind)) { const t = isOld(w, q.kind); w.mind[q.id] = o.all ? true : o.none ? false : r() < (o.know ?? 1) ? t : !t; }
  const foes = w.riders.filter(q => q.st === 'up' && q.x - w.dist > REACH[0] && q.x - w.dist < 400), want = [...see.filter(q => w.mind[q.id]), ...(o.none ? [] : foes)].sort((a, b) => a.x - b.x), aim = want[0]; let to = w.lane;
  if (aim) to = aim.lane; const block = see.find(q => !w.mind[q.id] && !KINDS[q.kind].through && q.lane === to && q.x - w.dist < 150 && (!aim || q.x < aim.x)); if (block) to = [0, 1, 2].find(l => l !== block.lane && !see.some(q => q !== aim && q.lane === l && q.x - w.dist < 200)) ?? w.lane;
  if (to !== w.lane && w.wait <= 0) { if (to < w.lane) i.up = true; else i.down = true; w.wait = 0.16; }
  if (aim && Math.abs(aim.lane - w.ly) < 0.5) { if (aim.reach == null) aim.reach = 30 + r() * 44; if (aim.x - w.dist < aim.reach && w.cool <= 0) i.cut = true; } return i;
}
