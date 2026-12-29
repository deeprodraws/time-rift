// The rules of Live from Space, with no pictures in them, so a robot can play a game in a moment (tools/shots/livesim.mjs).
// A live show comes up with a clue. The Earth turns until a few places are in view. Point the dish at the place the show is about and send,
// before it slides away. Now and then a space rock flies at the satellite, and you hop over it.
export const PER = [3, 3, 3, 4], NEED = 23, THINK = 11, SPIN = 1.7, FLY = 0.45, SHOW = 2.6, COME = 1.6, HOP = 1.5, REST = 0.35, DRIFT = 1.7, GAIN = 2, WRONG = 2, LATE = 2, HIT = 2;
export const CAM = { cx: 240, cy: 356, r: 262, lat: -14 }, RAD = Math.PI / 180;
const CS = Math.cos(CAM.lat * RAD), SN = Math.sin(CAM.lat * RAD);
// a place on Earth to a point on the screen, with view longitude lon0. The third number is how much it faces us.
export const spot = (lon, lat, lon0) => { const l = (lon - lon0) * RAD, a = lat * RAD, c = Math.cos(a) * Math.cos(l); return [CAM.cx + CAM.r * Math.cos(a) * Math.sin(l), CAM.cy - CAM.r * (Math.sin(a) * CS - c * SN), Math.sin(a) * SN + c * CS]; };
export const PLACES = {
  ussr: ['Soviet Union', 40, 56], britain: ['Britain', -1, 52.5], sweden: ['Sweden', 16, 60], france: ['France', 2, 46.5], turkey: ['Turkey', 33, 39], egypt: ['Egypt', 31, 28], india: ['India', 78, 23], china: ['China', 108, 32],
  philip: ['Philippines', 122, 13.5], vietnam: ['Vietnam', 107, 15],
  nkorea: ['North Korea', 127, 41], japan: ['Japan', 138, 35], canada: ['Canada', -75, 48], usa: ['United States', -104, 41], mexico: ['Mexico', -102, 21], indies: ['West Indies', -75, 18.5],
};
export const ACTS = ['The first satellite', 'The 1970s', 'The 1980s', 'The 1990s'];
export const CLUES = [
  { act: 0, y: 1957, w: 'ussr', pic: 'sputnik', t: 'Beep, beep! It just put the very first satellite into space.', why: 'The Soviet Union launched Sputnik 1 in 1957' },
  { act: 0, y: 1961, w: 'britain', pic: 'candle', t: 'A new group, Amnesty International, starts here to defend human rights.', why: 'Amnesty International is based in London' },
  { act: 0, y: 1965, w: 'turkey', pic: 'case', t: '"Guest workers" pack their bags here and leave for jobs in Europe.', why: 'Europe brought in guest workers from Turkey and North Africa' },
  { act: 0, y: 1967, w: 'canada', pic: 'burger', t: 'McDonald\'s opens its first shops outside the United States. One is here!', why: 'McDonald\'s went abroad in 1967, to Canada and Puerto Rico' },
  { act: 1, y: 1971, w: 'japan', pic: 'burger', t: 'McDonald\'s opens on the fancy Ginza street. No one abroad loves it more!', why: 'Ginza is in Tokyo. Japan became its biggest market abroad' },
  { act: 1, y: 1972, w: 'sweden', pic: 'leaf', t: 'The first big world meeting about saving the environment is on, in the far north.', why: 'Nations met in Sweden in 1972 to talk about the environment' },
  { act: 1, y: 1978, w: 'china', pic: 'crates', t: 'Its communist leaders stop shutting the world out, and open up to trade.', why: 'China opened up in 1978, because being cut off held it back' },
  { act: 1, y: 1975, w: 'indies', pic: 'guitar', t: 'From these small, sunny islands, reggae music is spreading over the world.', why: 'Reggae comes from the West Indies' },
  { act: 2, y: 1985, w: 'ussr', pic: 'crates', t: 'The Cold War isn\'t over yet, but this giant starts opening to the world.', why: 'The Soviet Union opened up in 1985, seven years after China' },
  { act: 2, y: 1987, w: 'canada', pic: 'ozone', t: 'In Montreal, nations agree to ban the gases that eat the ozone layer.', why: 'The Montreal Protocol worked. The ozone layer slowly healed' },
  { act: 2, y: 1983, w: 'mexico', pic: 'factory', t: 'US companies build factories here. Pay is a tenth of what US workers get.', why: 'Companies went to Mexico for low pay and loose rules' },
  { act: 2, y: 1988, w: 'india', pic: 'film', t: 'Lights, camera, dance! Bollywood films win fans all over the world.', why: 'Bollywood is India\'s giant film industry' },
  { act: 3, y: 1990, w: 'ussr', pic: 'burger', t: 'A long line for burgers, from its old Cold War rival!', why: 'McDonald\'s came to the Soviet Union in 1990. The rivalry was ending' },
  { act: 3, y: 1996, w: 'japan', pic: 'game', t: 'Children in America can\'t get enough of the Pokemon games made here.', why: 'Global culture came from Japan too, not only from America' },
  { act: 3, y: 1997, w: 'japan', pic: 'heat', t: 'In Kyoto, nations meet and set limits on the gases that warm the planet.', why: 'The United States later opposed the limits agreed in Kyoto' },
  { act: 3, y: 1998, w: 'nkorea', pic: 'gate', t: 'Only silence. This is one of the last countries that shuts the world out.', why: 'By 2000 only a few countries, like North Korea, stayed closed' },
  { act: 3, y: 1995, w: 'france', pic: 'burger', t: 'It is famous for fine cooking. Yet 1 in 4 restaurant meals is now fast food!', why: 'Even in France, fast food took 26 percent of eating out' },
  { act: 3, y: 1994, w: 'mexico', pic: 'comic', t: 'Its comic books copy US ones, but here the heroes beat the "gringo" supermen!', why: 'Mexico took an American idea and made it its own' },
  { act: 3, y: 1999, w: 'usa', pic: 'signs', t: 'Farmers and steelworkers march in Seattle against a world trade meeting.', why: 'Many people felt global trade was hurting them' },
];
const shuffle = (q, rnd) => { for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
// which places are in view now and stay in view, and do not crowd each other
export function inView(lon0, must) {
  const end = lon0 + DRIFT * THINK, ok = k => { const p = PLACES[k]; return [lon0, end].every(l => { const [x, y, z] = spot(p[1], p[2], l); return z > 0.14 && x > 136 && x < 446 && y < 248 && y > 98; }); };
  const far = (a, b) => [lon0, end].every(l => { const p = spot(PLACES[a][1], PLACES[a][2], l), q = spot(PLACES[b][1], PLACES[b][2], l); return Math.abs(p[0] - q[0]) > 72 || Math.abs(p[1] - q[1]) > 22; });
  if (must && !ok(must)) return []; const out = must ? [must] : []; for (const k of Object.keys(PLACES)) if (k !== must && ok(k) && out.every(o => far(o, k)) && out.length < 5) out.push(k); return out;
}
export function newGame(rnd) {
  const deck = []; for (let a = 0; a < 4; a++) { const used = new Set(), q = shuffle(CLUES.filter(c => c.act === a), rnd).filter(c => !used.has(c.w) && used.add(c.w)); deck.push(...q.slice(0, PER[a]).sort((x, y) => x.y - y.y)); }
  return { rnd, t: 0, deck, n: -1, act: -1, st: 'rest', stT: 0, lon: 16, from: 16, to: 16, opts: [], sel: 0, left: THINK, load: 0, row: 0, gain: 0, right: 0, wrong: 0, late: 0, hit: 0, rocks: 0, ok: false, pick: null, won: [], hop: 0, rest: 0, rock: { st: 'away', t: 0, next: 12 + rnd() * 5 }, part: 'show', partT: 0, out: [], done: false };
}
// find a view with the right place and at least two others in it, at a random spot on the screen
function aim(w, c) {
  const L = PLACES[c.w][1], tries = []; for (let i = -52; i <= 40; i += 2) { const o = inView(L + i, c.w); if (o.length >= 3) tries.push([L + i, o]); } const most = Math.max(...tries.map(t => t[1].length)), good = tries.filter(t => t[1].length >= Math.min(4, most)); return good[Math.floor(w.rnd() * good.length)];
}
export function step(w, dt, i) {
  w.out.length = 0; if (w.done) return; const say = (...a) => w.out.push(a); w.t += dt; w.stT += dt; w.partT += dt; if (w.rest > 0) w.rest -= dt;
  if (w.part === 'end') { if (w.partT < 3) { const u = w.partT / 3; w.lon = w.from + (w.to - w.from) * u * u * (3 - 2 * u); } else w.lon += dt * 21; if (w.partT > 9) { w.done = true; say('done'); } return; }
  // hopping, and the rocks
  if (w.hop > 0) { w.hop -= dt; if (w.hop <= 0) w.rest = REST; } else if (i.up && w.rest <= 0) { w.hop = HOP; say('hop'); }
  const r = w.rock; r.t += dt; if (r.st === 'away' && r.t > r.next && w.n >= 0 && w.st !== 'spin' && !(w.n >= w.deck.length - 1 && w.st !== 'ask')) { r.st = 'come'; r.t = 0; w.rocks++; say('rock'); }
  else if (r.st === 'come' && r.t > COME) { r.st = 'away'; r.t = 0; r.next = 12 + w.rnd() * 8; if (w.hop > 0) say('dodged'); else { w.hit++; w.row = 0; w.load = Math.max(0, w.load - HIT); say('hit'); } }
  if (w.st === 'rest') { if (w.stT > 0.2) next(w, say); return; }
  if (w.st === 'spin') { const u = Math.min(1, w.stT / SPIN), e = u * u * (3 - 2 * u); w.lon = w.from + (w.to - w.from) * e; if (u >= 1) { w.st = 'ask'; w.stT = 0; w.left = THINK; say('ask', w.c); } return; }
  if (w.st === 'ask') {
    w.lon += DRIFT * dt; w.left -= dt; if (i.move) { const s = Math.max(0, Math.min(w.opts.length - 1, w.sel + i.move)); if (s !== w.sel) { w.sel = s; say('turn'); } }
    if (i.send && w.stT > 0.3 && w.hop <= 0) { w.pick = w.opts[w.sel]; w.st = 'fly'; w.stT = 0; say('send'); }
    else if (w.left <= 0) { w.late++; w.row = 0; w.ok = false; w.pick = null; w.load = Math.max(0, w.load - LATE); w.st = 'show'; w.stT = 0; say('late', w.c); }
  } else if (w.st === 'fly' && w.stT > FLY) { w.ok = w.pick === w.c.w; w.st = 'show'; w.stT = 0; if (w.ok) { w.right++; w.gain = GAIN + Math.min(3, w.row++); w.load += w.gain; w.won.push(w.c.w); } else { w.wrong++; w.row = 0; w.load = Math.max(0, w.load - WRONG); } say('land', w.c, w.pick, w.ok); }
  else if (w.st === 'show' && w.stT > SHOW + (w.ok ? 0 : 1)) { if (w.n >= w.deck.length - 1) { if (r.st !== 'away') return; w.part = 'end'; w.partT = 0; w.from = w.lon; w.to = w.lon + ((-28 - w.lon) % 360 + 900) % 360 - 180; say('end'); } else next(w, say); }
}
function next(w, say) {
  w.n++; const c = w.c = w.deck[w.n], [lon, opts] = aim(w, c); w.from = ((w.lon + 180) % 360 + 360) % 360 - 180; w.to = w.from + ((lon - w.from + 900) % 360 - 180); w.opts = opts.slice().sort((a, b) => spot(PLACES[a][1], PLACES[a][2], lon)[0] - spot(PLACES[b][1], PLACES[b][2], lon)[0]); w.sel = 0; w.st = 'spin'; w.stT = 0; if (c.act !== w.act) { w.act = c.act; say('act', c.act); } say('spin', c);
}
// know: how often it picks right. read: seconds to read a clue. miss: how often it does not see a rock
export function robot(w, o = {}) {
  const i = {}, r = w.rnd2 || w.rnd, m = w.mind = w.mind || {}; if (o.idle || w.part === 'end') return i; const k = w.rock;
  if (k.st === 'come') { if (m.rock !== w.rocks) { m.rock = w.rocks; m.sleep = o.nohop || r() < (o.miss ?? 0.1); if (m.sleep) w.slept = (w.slept || 0) + 1; m.at = 0.4 + r() * 0.8; } if (!m.sleep && k.t > m.at) i.up = true; } if (o.spam) i.up = true;
  if (w.st === 'ask') { if (m.n !== w.n) { m.n = w.n; const t = w.opts.indexOf(w.c.w), q = w.opts.length; m.pick = o.first ? 0 : o.guess ? Math.floor(r() * q) : r() < (o.know ?? 1) ? t : (t + 1 + Math.floor(r() * (q - 1))) % q; m.when = (o.read ?? 3.4) + r() * 1.8; m.tap = 0; } if (w.stT > m.when && w.stT > m.tap) { m.tap = w.stT + 0.22; if (w.sel !== m.pick) i.move = Math.sign(m.pick - w.sel); else i.send = true; } } return i;
}
