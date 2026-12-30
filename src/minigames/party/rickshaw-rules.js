// The rules of Monsoon Rickshaw, with no pictures, so a robot can play them fast (tools/shots/rickshawsim.mjs).
// One passenger, one clue. Drive along the flooded street, steer around what is in the water, and press SPACE in front of the right place.
export const NEED = 22, TRIPS = 10, DARK = 7, GRID = 280, NEAR = 56, FAST = 13, SHOW = 3, WRONG = 2, MISS = 2, BUMP = 1, END = 10.5, LANES = [210, 227, 244], TOP = 204, LOW = 248, SLOW = 58, CRUISE = 104, QUICK = 165;
export const PLACES = {
  dish: { name: 'House with a TV dish', t: ['I want to hear pop songs from Japan and the Arab world tonight', 'My sister loves Channel V. It is a bit like MTV'], why: 'Channel V brought in music from Japan, the Philippines and Arab lands' },
  chetu: { name: 'Chetu shop', t: ['I have money now. I want new jeans and a cool look', 'Our slang word for cool is on the sign. Take me there'], why: 'Chetu came to mean cool: jeans, cars and motorbikes' },
  cola: { name: 'Cola plant', t: ['I want to join the protest. People say our water is not safe', 'A foreign company fills bottles there, and people are angry'], why: 'A Coca-Cola plant in Kerala was accused of dirtying the water' },
  stage: { name: 'Contest hall', t: ['My cousin must wear old-style clothes and pass a quiz tonight', 'Take me where new ideas met old ways on one stage, and failed'], why: 'Kerala tried a beauty contest with old costumes and a culture test' },
  calls: { name: 'Call center', t: ['I am late for work! Customers in America are waiting for me', 'I speak English, and my pay is lower than in America. I work here'], why: 'American companies moved phone jobs to India, where pay was lower' },
  gulf: { name: 'Gulf job office', t: ['My brother wants to work abroad and send money home, like me', 'Many people from Kerala leave home through this door'], why: 'Many people from Kerala worked abroad, mostly in the Persian Gulf' },
  web: { name: 'Web cafe', t: ['I must write to a friend across the world, right this second', 'I need the new network from the 1990s that links the world'], why: 'The World Wide Web, from the 1990s, linked people everywhere' },
  film: { name: 'Cinema', t: ['I want to see the story of a village girl who moves to the city', 'They tell a story there about old village life and new city life'], why: 'A film from Kerala showed a girl torn between village and city ways' },
};
export const KEYS = Object.keys(PLACES), KINDS = ['hole', 'branch', 'cow', 'crate'];
const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function newGame(rnd = Math.random) {
  const a = mix(rnd, KEYS), b = mix(rnd, KEYS); while (b[0] === a[7]) b.push(b.shift()); const first = Object.fromEntries(KEYS.map(k => [k, Math.floor(rnd() * 2)]));
  const list = [...a, ...b].slice(0, TRIPS).map((k, i) => ({ k, t: PLACES[k].t[i < 8 ? first[k] : 1 - first[k]] }));
  return { rnd, list, n: -1, c: null, st: 'gap', stT: 0, x: 0, y: 230, v: CRUISE, stops: [], rocks: [], on: null, held: true, left: FAST, bags: 3, hitT: 9, parked: false, pick: null, ok: false, fast: false, load: 0, gain: 0, row: 0, right: 0, wrong: 0, late: 0, bumps: 0, t: 0, part: 'play', partT: 0, over: false, out: [], id: 0 };
}
const settle = (w, d) => { w.load = Math.max(0, w.load + d); };
export const near = w => w.stops.find(s => !s.old && Math.abs(s.x - w.x) < NEAR) || null;
function next(w) {
  w.n++; if (w.n >= w.list.length) { w.part = 'end'; w.partT = 0; w.on = null; w.stops.forEach(s => { s.old = true; }); w.out.push(['end']); return; }
  w.c = w.list[w.n]; w.st = 'ask'; w.stT = 0; w.left = FAST; w.bags = 3; w.pick = null; w.parked = false;
  // what is still in sight stays as scenery; the places ahead are new, and never one you can already see
  w.stops = w.stops.filter(s => s.x < w.x + 400); w.stops.forEach(s => { s.old = true; });
  const seen = w.stops.filter(s => s.x > w.x - 200).map(s => s.k), pool = mix(w.rnd, KEYS.filter(k => k !== w.c.k && !seen.includes(k))).slice(0, 3), row = mix(w.rnd, [w.c.k, ...pool]), g = Math.ceil((w.x + 440) / GRID);
  // leftovers never mix with the new rows, or the whole street could be blocked
  w.rocks = w.rocks.filter(o => o.x < Math.min(w.x + 345, g * GRID - GRID / 2 - 130));
  row.forEach((k, i) => { const x = (g + i) * GRID; w.stops.push({ x, k, id: w.id++, old: false }); const free = Math.floor(w.rnd() * 3), two = w.rnd() < 0.4 + w.n * 0.03; let one = false; LANES.forEach((y, j) => { if (j === free || (one && !two)) return; one = true; w.rocks.push({ x: x - GRID / 2 + (j - 1) * 24, y, kind: KINDS[Math.floor(w.rnd() * 4)], id: w.id++, hit: false }); }); });
  w.out.push(['ask', w.c]);
}
function end(w, how, k) { w.st = 'show'; w.stT = 0; w.pick = k; w.ok = how === 'ok'; w.stops.forEach(s => { s.told = s.k === w.c.k && !s.old; }); w.out.push([how, k]); }
export function step(w, dt, inp) {
  w.out = []; w.t += dt; w.stT += dt; w.hitT += dt; if (w.over) return; const fresh = inp.go && !w.held; w.held = !!inp.go;
  if (w.part === 'end') { w.partT += dt; const v = w.partT < 1 ? 0 : w.partT < 8.6 ? 270 : 0; w.v += (v - w.v) * Math.min(1, dt * 3); w.x += w.v * dt; w.y += (227 - w.y) * dt * 2; if (w.partT > END) w.over = true; return; }
  const want = w.parked ? 0 : w.hitT < 0.5 ? 34 : inp.x > 0 ? QUICK : inp.x < 0 ? SLOW : CRUISE; w.v += (want - w.v) * Math.min(1, dt * (w.parked ? 7 : 4)); w.x += w.v * dt; if (!w.parked) w.y = Math.max(TOP, Math.min(LOW, w.y + (inp.y || 0) * 78 * dt));
  for (const o of w.rocks) if (!o.hit && Math.abs(o.x - w.x) < 33 && Math.abs(o.y - w.y) < 8.5 && !w.parked) { o.hit = true; w.hitT = 0; w.bumps++; w.bags = Math.max(0, w.bags - 1); settle(w, -BUMP); w.out.push(['bump', o]); }
  if (w.st === 'gap') { if (w.stT > 0.4) next(w); return; }
  if (w.st === 'show') { if (w.stT > SHOW - 0.7) w.parked = false; if (w.stT > SHOW) { w.st = 'gap'; w.stT = 0; } return; }
  w.left -= dt; const s = near(w); if (s !== w.on) { w.on = s; if (s) w.out.push(['on', s.k]); }
  if (fresh) {
    if (!s) { w.out.push(['honk']); return; } w.parked = true; w.on = null; w.at = s;
    if (s.k === w.c.k) { w.right++; w.row++; w.fast = w.left > 0; w.gain = 2 + Math.min(3, w.row - 1) + (w.fast ? 1 : 0); settle(w, w.gain); end(w, 'ok', s.k); } else { w.wrong++; w.row = 0; settle(w, -WRONG); end(w, 'no', s.k); } return;
  }
  const me = w.stops.find(q => !q.old && q.k === w.c.k); if (me && w.x - me.x > NEAR + 14) { w.late++; w.row = 0; w.on = null; settle(w, -MISS); end(w, 'miss', me.k); }
}
// plays like a person. o: know, dodge (how often it sees what is in the water), guess, idle, mash, slow, race
export function robot(w, o = {}) {
  const r = w.rnd2 || w.rnd; if (o.idle || w.part !== 'play') return {}; if (o.mash) return { x: 1, y: w.t % 1 < 0.5 ? 1 : -1, go: w.t % 0.4 < 0.2 };
  const rock = w.rocks.filter(q => !q.hit && q.x > w.x + 20 && q.x < w.x + 190), i = {}; for (const q of rock) if (q.see === undefined) q.see = r() < (o.dodge ?? 0.85); const bad = rock.filter(q => q.see).map(q => q.y); if (bad.length) { const safe = LANES.filter(y => !bad.some(b => Math.abs(b - y) < 10)).sort((a, b) => Math.abs(a - w.y) - Math.abs(b - w.y))[0]; if (safe !== undefined && Math.abs(safe - w.y) > 2) i.y = Math.sign(safe - w.y); }
  if (w.st !== 'ask') return i; if (!w.m || w.m.n !== w.n) { const all = w.stops.filter(s => !s.old), yes = !o.guess && r() < (o.know ?? 0), no = all.filter(s => s.k !== w.c.k); w.m = { n: w.n, to: yes ? all.find(s => s.k === w.c.k) : o.guess ? all[Math.floor(r() * all.length)] : no[Math.floor(r() * no.length)], off: (r() - 0.5) * 50 }; }
  const d = w.m.to.x + w.m.off - w.x; i.x = o.slow ? -1 : o.race ? 1 : d < 90 ? -1 : d > 420 && w.stT > 3 ? 1 : 0; if (Math.abs(d) < 8 || (d < 0 && d > -30)) i.go = true; return i;
}
