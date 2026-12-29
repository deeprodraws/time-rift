// The rules of The Tallest Tower (chapter 23) with no pictures in them, so tools/shots/towersim.mjs can play hundreds of rounds in a second.
// You climb a steel tower that stands for the boom of the 1920s: every floor is worth $10 more. With each headline the crane offers a
// beam. Good news lifts it eleven floors. News of a weak spot in the economy snaps the cable. In October 1929 the tower comes down
// from the top, prices melt, and you run for the SELL window. History: pages 701 to 703, 720 and 721 of the textbook PDF.
export const FLOOR = 66, BASE = 208, LEFT = 262, RIGHT = 470, BEAM = [176, 246], BAYS = [[274, 328], [342, 396], [410, 462]];
export const CRASH = 74, LONG = 26, LIFT = 11, WAIT = 5.5, NEED = 400, DOWN = 12;
const RUN = 122, UP = 57, SLIDE = 235, JUMP = 212, GRAV = 640;

// the weak spots, in the order they are named. why: what to say after one of their headlines
export const WEAK = [
  { id: 'food', from: 0, when: 'Early 1920s', name: 'Too much food', say: 'Farms grow too much, so prices fall', news: [
    ['Farmers grow more food than they can sell', 'Too much food meant low prices and poor farmers'],
    ['Too much coffee and sugar: prices drop', 'Poor farm countries could not buy factory goods'],
    ['Food prices fall. Farmers cannot pay debts', 'Farmers had borrowed for machines after the war'],
    ['Too much rubber: prices drop', 'Africa and Latin America grew more than they could sell']] },
  { id: 'loans', from: 18, when: 'Mid 1920s', name: 'Living on loans', say: 'Europe lives on American loans', news: [
    ['Europe needs new loans to pay old ones', 'When American loans stopped, Europe was stuck'],
    ['Germany pays its war bill with borrowed money', 'American loans paid what Germany owed for the war'],
    ['Towns borrow to build fancy town halls', 'Loans for show did not earn any money back']] },
  { id: 'walls', from: 36, when: 'Late 1920s', name: 'Walls against trade', say: 'Countries tax each other\'s goods', news: [
    ['Britain taxes goods from abroad', 'Taxes on foreign goods left fewer places to sell'],
    ['New taxes on imports in Eastern Europe', 'Each country protected itself, and trade shrank'],
    ['Countries tax imports to guard their factories', 'These taxes, called tariffs, made things worse']] },
  { id: 'wild', from: 53, when: '1929', name: 'Stock prices gone wild', say: 'Stocks cost far more than they are worth', news: [
    ['Stocks climb far above their real worth', 'Prices were pushed up until people lost faith'],
    ['Banks bet their money on stocks', 'When stocks fell, banks failed and savings were lost'],
    ['Companies live on bets, not on real goods', 'Betting on rising prices is called speculation']] },
];
// real growth of the same years: nothing here breaks. from: not before this weak spot's time
export const GOOD_NEWS = [
  ['Pittsburgh opens a radio station', 0], ['Einstein wins the Nobel Prize', 0], ['Hollywood films win fans everywhere', 0], ['Factories copy Ford\'s assembly line', 0], ['Jazz is a hit in Europe', 0],
  ['Australia sells more goods abroad', 1], ['Everybody wants a radio', 1], ['Women win the vote in more countries', 1], ['Companies open research labs', 1],
  ['Lindbergh flies alone across the Atlantic', 2], ['New dances fill the nightclubs', 2], ['Canada sells more goods abroad', 2], ['Factories play music to speed up work', 2],
  ['New York is crazy for skyscrapers', 3], ['Big companies grow and invent', 3],
];
export const floorY = f => BASE - f * FLOOR;
export const lawAt = t => { let i = 0; while (i + 1 < WEAK.length && t >= WEAK[i + 1].from) i++; return i; };

export function newTower(rnd) {
  const w = { t: 0, rnd, floors: [], law: -1, news: null, next: 2.6, bag: [], used: {}, good: 0, bad: 0, right: 0, wrong: 0, log: [], out: [], crash: false, sold: null, melt: 0,
    me: { x: 300, y: BASE, vx: 0, vy: 0, f: 0, best: 0, mode: 'run', stun: 0 } };
  plan(w, 3); return w;
}
// each floor has one ladder up (lad: which bay) and often a hole in another bay
export function plan(w, f) {
  while (w.floors.length <= f) { const i = w.floors.length, was = w.floors[i - 1]; let lad = Math.floor(w.rnd() * 3); if (was && lad === was.lad) lad = (lad + 1 + Math.floor(w.rnd() * 2)) % 3;
    // never a hole where the ladder from below comes out, where the next one stands, or under the hole above
    let hole = -1; if (i > 1 && w.rnd() < 0.75) for (let b = 0; b < 3; b++) if (b !== lad && b !== was.lad && b !== was.hole) hole = b;
    w.floors.push({ lad, hole }); }
  return w.floors[f];
}
export const ladX = (w, f) => { const b = BAYS[plan(w, f).lad]; return (b[0] + b[1]) / 2 + 10; };
export const holeAt = (w, f) => { const h = plan(w, f).hole; if (h < 0) return null; const c = (BAYS[h][0] + BAYS[h][1]) / 2; return [c - 17, c + 17]; };
export const isWeak = n => n.law != null;
const say = (w, type, a) => w.out.push([type, a]);
const solid = (w, x, f) => { const h = holeAt(w, f); return !(h && x > h[0] && x < h[1]); };
export const money = w => w.sold != null ? w.sold : Math.max(10, Math.round((100 + (w.crash ? w.top : w.me.f) * 10) * (1 - w.melt)));

function headline(w) {
  const fresh = !w.used['law' + w.law]; if (!w.bag.length) { w.bag = [1, 1, 1, 0, 0, 0]; for (let i = 5; i > 0; i--) { const j = Math.floor(w.rnd() * (i + 1)); [w.bag[i], w.bag[j]] = [w.bag[j], w.bag[i]]; } }
  const bad = fresh || w.bag.pop(); w.used['law' + w.law] = 1; let n;
  if (bad) { let k = fresh || w.rnd() < 0.5 ? w.law : Math.floor(w.rnd() * (w.law + 1)), pool = WEAK[k].news.filter(q => !w.used[q[0]]); for (let j = w.law; !pool.length && j >= 0; j--) { k = j; pool = WEAK[k].news.filter(q => !w.used[q[0]]); }
    if (pool.length) { const q = pool[Math.floor(w.rnd() * pool.length)]; n = { text: q[0], why: q[1], law: k }; } }
  if (!n) { const pool = GOOD_NEWS.filter(q => q[1] <= w.law && !w.used[q[0]]), late = pool.filter(q => q[1] === w.law), a = late.length && w.rnd() < 0.6 ? late : pool, q = a[Math.floor(w.rnd() * a.length)]; n = { text: q[0], why: '' }; }
  w.used[n.text] = 1; w.news = { ...n, born: w.t, st: 'come', y: floorY(w.me.f) - 90, x: 0 }; say(w, 'news', w.news);
}
function finish(w, st, rest = 1.2) { w.news.st = st; w.news.end = w.t; w.next = w.t + (w.crash ? 99 : rest); }        // rest: time to read why

// inp: { x, y, jump }
export function step(w, dt, inp) {
  w.t += dt; const me = w.me; w.out.length = 0;
  if (!w.crash) { const l = lawAt(w.t); if (l !== w.law && !(w.news && w.news.st === 'come') && me.mode !== 'ride') { w.law = l; w.next = Math.max(w.next, w.t + 3); say(w, 'law', WEAK[l]); } }
  if (w.t >= CRASH && !w.crash && me.mode === 'run') { w.crash = true; w.crashT = w.t; w.top = me.f; w.sell = Math.max(0, me.f - DOWN); w.edge = me.y - FLOOR * 3; if (w.news && w.news.st === 'come') finish(w, 'gone'); say(w, 'crash'); }
  const n = w.news;
  if (!w.crash && w.t >= w.next && (!n || n.st !== 'come') && me.mode !== 'ride' && w.t < CRASH - 5) headline(w);
  if (n && n.st === 'come' && me.mode !== 'ride') {                                       // the beam hangs beside the floor you are on, and follows you
    const to = floorY(me.f); n.y += (to - n.y) * Math.min(1, dt * 5); n.x = Math.min(1, (w.t - n.born) / 0.8);
    if (w.t - n.born > WAIT) { if (isWeak(n)) { w.right++; finish(w, 'snap', 2.4); say(w, 'dodged', n); } else { finish(w, 'gone'); w.missed = (w.missed || 0) + 1; say(w, 'missed', n); } }
  }
  if (w.crash && w.sold == null) {
    w.melt = Math.min(0.7, w.melt + dt * 0.017); w.edge = Math.max(me.y - 118, w.edge + dt * FLOOR * (0.6 + Math.min(0.28, (w.t - w.crashT) * 0.025)));   // never far behind you
    if (w.edge > me.y - 26 && me.f > w.sell) { w.melt += 0.07; w.hits = (w.hits || 0) + 1; me.mode = 'run'; me.f = Math.max(w.sell, me.f - 1); me.y = floorY(me.f) - 30; me.vy = 60; me.vx = 0; me.air = true; me.stun = 0.7; if (!solid(w, me.x, me.f)) me.x = ladX(w, me.f); w.edge = me.y - FLOOR * 2.2; say(w, 'hit'); }
    if ((me.f <= w.sell && !me.air && me.mode === 'run') || w.t > w.crashT + LONG) { w.sold = money(w); say(w, 'sold', w.sold); }
  }
  if (me.stun > 0) { me.stun -= dt; inp = { x: 0, y: 0 }; }
  if (me.mode === 'ride') ride(w, dt); else if (me.mode === 'climb') climb(w, dt, inp); else run(w, dt, inp);
  if (me.f > me.best) me.best = me.f;
}
function run(w, dt, inp) {
  const me = w.me; me.vx += (inp.x * RUN - me.vx) * Math.min(1, dt * (me.air ? 9 : 18)); me.x += me.vx * dt; if (me.x > RIGHT) me.x = RIGHT;
  const n = w.news, open = n && n.st === 'come' && n.x >= 1 && Math.abs(n.y - floorY(me.f)) < 14;
  if (!me.air) {
    me.x = Math.max(LEFT - 3, me.x);
    // ladders are easy to catch: a little to the side is fine
    if (inp.y < 0 && Math.abs(me.x - ladX(w, me.f)) < 10) { me.mode = 'climb'; me.lad = me.f; me.x = ladX(w, me.f); return; }
    if (inp.y > 0 && me.f > 0 && Math.abs(me.x - ladX(w, me.f - 1)) < 10) { me.mode = 'climb'; me.lad = me.f - 1; me.x = ladX(w, me.f - 1); return; }
    if (inp.jump) { me.air = true; me.vy = -JUMP; me.from = me.f; say(w, 'jump'); } else if (!solid(w, me.x, me.f)) { me.air = true; me.vy = 0; me.f--; plan(w, me.f); say(w, 'drop'); }
    return;
  }
  me.vy += GRAV * dt; const y0 = me.y; me.y += me.vy * dt; if (me.x < LEFT - 3) { if (open) { me.x = Math.max(BEAM[0] + 8, me.x); } else { me.x = LEFT - 3; me.vx = 0; } }
  if (me.vy > 0 && me.x < LEFT - 3 && open && me.y >= n.y) { me.y = n.y; me.x = Math.min(me.x, BEAM[1] - 10); me.air = false; me.vx = 0; me.mode = 'ride'; me.at = w.t; me.f0 = me.f; n.st = 'ride'; say(w, 'aboard', n); return; }
  const fy = floorY(me.f); if (me.vy > 0 && y0 <= fy + 1 && me.y >= fy && me.x >= LEFT - 4) { if (solid(w, me.x, me.f)) { me.y = fy; me.air = false; me.vy = 0; say(w, 'land'); } else if (me.f > 0) { me.f--; say(w, 'drop'); } }
}
function climb(w, dt, inp) {
  const me = w.me, a = floorY(me.lad), b = floorY(me.lad + 1); plan(w, me.lad + 2); me.vx = 0;
  me.y += (inp.y < 0 ? -UP : inp.y > 0 ? (w.crash ? SLIDE : 150) : 0) * dt; me.mv = inp.y !== 0;
  if (me.y <= b) { me.y = b; me.f = me.lad + 1; me.mode = 'run'; me.air = false; say(w, 'floor', me.f); } else if (me.y >= a) { me.y = a; me.f = me.lad; me.mode = 'run'; me.air = false; } else me.f = me.y < (a + b) / 2 ? me.lad + 1 : me.lad;
}
// up eleven floors, or down four when the cable snaps
function ride(w, dt) {
  const me = w.me, n = w.news, bad = isWeak(n), k = w.t - me.at - 0.55; void dt; if (k < 0) return;
  if (!me.told) { me.told = true; if (bad) { w.wrong++; n.st = 'snap'; say(w, 'snap', n); } else { w.right++; w.good++; say(w, 'lift', n); } }
  const to = Math.max(0, me.f0 + (bad ? -4 : LIFT)), T = bad ? 0.75 : 1.5, q = Math.min(1, k / T), e = bad ? q * q : q * q * (3 - 2 * q); plan(w, to + 2);
  me.y = floorY(me.f0) + (floorY(to) - floorY(me.f0)) * e; n.y = me.y; if (!bad) me.f = Math.round(me.f0 + (to - me.f0) * e);
  if (q >= 1) { me.f = to; me.y = floorY(to) - 1; me.x = LEFT + 6; me.vx = 40; me.vy = 0; me.air = true; me.mode = 'run'; me.told = false; if (bad) { me.stun = 0.9; finish(w, 'snap', 2.8); say(w, 'thud'); } else { finish(w, 'gone'); say(w, 'top', to); } }
}

// ---------- a robot, shared by both tests ----------
// know: how often it judges a headline right. ride: 'all', 'none' or null. slow: seconds to read
export function robot(w, o) {
  const me = w.me, n = w.news, inp = { x: 0, y: 0, jump: false }; if (o.idle || me.stun > 0 || me.mode === 'ride') return inp;
  if (w.t < (o.nap || 0)) return inp; if (w.rnd2() < 0.002) o.nap = w.t + 0.6;            // people stop to look
  const go = x => { inp.x = Math.abs(x - me.x) < 4 ? 0 : Math.sign(x - me.x); if (!me.air && inp.x) { const h = holeAt(w, me.f); if (h && !o.drop) { const d = inp.x > 0 ? h[0] - me.x : me.x - h[1]; if (d > -2 && d < 9) inp.jump = true; } } };
  if (w.crash) { if (me.mode === 'climb') { inp.y = 1; return inp; } const h = holeAt(w, me.f), lx = ladX(w, Math.max(0, me.f - 1)); o.drop = false; if (me.air) { inp.x = Math.sign(me.vx); return inp; } if (h && Math.abs((h[0] + h[1]) / 2 - me.x) < Math.abs(lx - me.x)) { o.drop = true; go((h[0] + h[1]) / 2); } else { go(lx); inp.y = Math.abs(lx - me.x) < 9 ? 1 : 0; } return inp; }
  o.drop = false;
  if (n && n.st === 'come') { if (n.see == null) { n.see = w.t + (o.slow || 1.4) + w.rnd2() * 1.2; n.pick = o.ride === 'all' ? true : o.ride === 'none' ? false : w.rnd2() < o.know ? !isWeak(n) : isWeak(n); }
    if (w.t > n.see && n.pick && me.mode === 'run') { if (me.air) { inp.x = me.x > LEFT + 14 && me.vx > 0 ? 1 : -1; return inp; } go(LEFT - 20); if (me.x < LEFT + 7) inp.jump = n.x >= 1; return inp; } }
  if (me.mode === 'climb') { inp.y = -1; return inp; } if (me.air) { inp.x = Math.sign(me.vx); return inp; }
  const lx = ladX(w, me.f); go(lx); if (Math.abs(lx - me.x) < 9) inp.y = -1; return inp;
}
