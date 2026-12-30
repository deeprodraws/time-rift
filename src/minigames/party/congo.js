// The Rubber King's Secret (chapter 18), for one player. The Congo, 1890s: you take a small steamboat down the river at night, past the
// searchlights of the king's posts. People in canoes hold out papers. Take the ones that prove what is really happening, leave the ones
// that repeat the king's lies, and reach the ship at the river's mouth. (Textbook PDF pages 547 and 548, section 18.3.3 and figure 18.5.)
import { GOLD, GOOD, BAD, INK } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { plate } from './art.js';
import { loadSprites, titleTex, pageTex, AT } from './congo-art.js';

const NEED = 5, WL = 152, TOP = 180, LOW = 240, E = 9600, RACE = 8210, SHIP = E + 760, STOP = E + 520, STEP = 520, FIRST = 640, REACH = 84, NEAR = 24;
// true: what the textbook says. false: the sort of thing the king wanted the world to believe
export const PAPERS = [
  { ok: 1, t: 'Villagers who bring too little are whipped', why: 'A quota is the amount they had to bring in' },
  { ok: 1, t: 'People were killed for missing the quota', why: 'It was one of the worst systems anywhere' },
  { ok: 1, t: 'Guards lock up women and children', why: 'Hostages, so the men would deliver on time' },
  { ok: 1, t: 'The king runs the Congo as if he owns it', why: 'After 1885 it was his own private land' },
  { ok: 1, t: 'Workers get little pay, or none at all', why: 'Many people were simply forced to work' },
  { ok: 1, t: 'Most of the money goes to Europeans', why: 'So it was in most colonies' },
  { ok: 1, t: 'The railroads mostly carry goods to ports', why: 'Built to get raw materials onto ships' },
  { ok: 1, t: 'The raw materials are sent to Europe', why: 'Factories there made them into goods' },
  { ok: 1, t: 'Taxes force people to work for Europeans', why: 'Paid only in ivory, palm nuts or wages' },
  { t: 'Villagers choose to do this work', why: 'A lie. They were forced to do it' },
  { t: 'Every worker here is paid well', why: 'A lie. Forced workers got little pay, or none' },
  { t: 'The women and children are our guests', why: 'A lie. They were hostages, locked up by force' },
  { t: 'The villages keep most of the money', why: 'A lie. The profits went mainly to Europeans' },
  { t: 'The railroads were built to help villagers', why: 'A lie. They were built to move goods to ports' },
  { t: 'Nobody is punished for bringing too little', why: 'A lie. People were whipped and even killed' },
];
const lerp = (a, b, k) => a + (b - a) * k;

export const congo = {
  id: 'congo', solo: true, name: 'Rubber King\'s Secret', quietNames: true, line: 'The Congo, 1890s. Carry the truth past the king\'s guards',
  how: [['Arrows', 'Steer. Right is faster, Left is slower'], ['SPACE', 'Take a paper when you are close to a canoe'], ['Hide', 'Switch sides! Hide in the reeds or under trees']],
  goal: { text: `bring ${NEED} true papers to the ship` }, endWord: 'The truth is out!', PAPERS, NEED, E, RACE,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S, add = (box, key, x = 0, y = 0) => { const a = AT[key], i = S.add.image(Math.round(x), Math.round(y), 'congo_pics', key); i.setOrigin(a[4] / a[2], a[5] / a[3]); box.add(i); return i; };
    P.add = add; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    Object.assign(P, { v: 0, vy: 0, bag: 0, right: 0, wrong: 0, missed: 0, seen: 0, alarms: 0, hits: 0, canoes: [], lamps: [], logs: [], reeds: [], loose: [], noteT: 0, safeT: 0, home: 0, lost_: 0, lit: false, hidden: false });
    Object.assign(P.me, { x: 120, y: 212, dir: 0 }); P.passText.setText('');
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; this.setUp(P); P.ready = true; });
  },
  setUp(P) {
    const S = P.S, add = P.add, B = P.back; P.sky.setVisible(false); add(B, 'sky'); P.far = [add(B, 'far'), add(B, 'far')]; P.water = add(B, 'water0'); P.mid = [add(P.floor, 'mid'), add(P.floor, 'mid')]; add(P.floor, 'cape', E, WL);
    // the papers: the first is true, never three of a kind in a row
    const pull = a => a.splice(Math.floor(P.rnd() * a.length), 1)[0], yes = PAPERS.filter(q => q.ok), no = PAPERS.filter(q => !q.ok), order = [pull(yes)];
    while (yes.length || no.length) { const [a, b] = [order[order.length - 1], order[order.length - 2]], run = b && !!a.ok === !!b.ok; let ok = P.rnd() < yes.length / (yes.length + no.length); if (run) ok = !a.ok; if (yes.length > no.length * 2 + 1) ok = true; if (no.length > yes.length * 2 + 1) ok = false; if (!yes.length) ok = false; if (!no.length) ok = true; order.push(pull(ok ? yes : no)); }
    // the king's posts: one light at first, then quicker ones, then pairs. All of them wake up at the end
    const post = (x, w, ph, store, race) => { if (store) { add(P.floor, 'store', x - 72, 142); add(P.floor, 'baskets', x + 46, 141); add(P.floor, 'guard', x - 24, 142); } else add(P.floor, 'guardL', x - 34, 142); add(P.floor, 'tower', x, 141); P.lamps.push({ x, w, ph, race, on: race ? 0 : 1, px: x, py: 200, ry: P.rnd() * 6 }); };
    // up: the light searches your side of the river, so the safe way is along the far bank, under a tree. Otherwise it is the other way round
    const sides = [0, 1]; while (sides.length < 7) { const n = sides.length, a = P.rnd() < 0.5 ? 1 : 0; sides.push(a === sides[n - 1] && a === sides[n - 2] ? 1 - a : a); }
    const mid = i => FIRST + i * STEP + STEP / 2; [[1, 0.8, 1], [3, 0.9, 0], [5, 1, 1], [7, 1.05, 0], [9, 1.1, 1], [11, 1.15, 0], [13, 1.15, 1]].forEach(([i, w, s], k) => { post(mid(i) + 10, w, P.rnd() * 6, s); P.lamps[k].up = sides[k]; });
    [0, 1, 2, 3].forEach(i => post(RACE + 190 + i * 330, 1.5 + i * 0.12, i * 1.7, i % 2 === 0, 1)); P.pools = P.lamps.map(l => add(P.floor, 'pool0', l.x, 200).setAlpha(0.9)); P.beam = S.add.graphics(); P.floor.add(P.beam);
    for (const l of P.lamps) { if (l.race) continue; if (l.up) { const x = l.x + 118, r = add(P.actors, 'shade', x, WL - 2); r.sy = 901; P.reeds.push({ x, up: 1 }); continue; } const x = l.x + 60 + Math.round(P.rnd() * 40); P.reeds.push({ x }); [-62, 0, 60].forEach((d, k) => { const r = add(P.actors, 'reeds' + k % 2, x + d, 272 + k % 2 * 4); r.sy = 900 + k; }); }
    P.reeds.slice(0, 3).forEach(r => { const t = r.tag = S.add.container(r.x, r.up ? 112 : 202); P.fx.add(t); t.add(S.add.image(0, 0, plate(S, 44, 16, 'paper'))); t.add(P.text(0, -1, 'HIDE', 13, INK)); });
    for (const i of [2, 4, 6, 8, 10, 12]) for (const k of [0, 1]) { const x = mid(i) - 60 + k * 170, y = (i / 2 + k) % 2 ? 235 : 186, im = add(P.actors, 'log', x, y); im.sy = y; P.logs.push({ x, y, im }); }
    const lanes = [187, 236, 187, 236, 187, 236, 187, 212], where = [236]; while (lanes.length) where.unshift(pull(lanes));      // four true papers at each side and one in the middle: hugging one bank can never be enough
    order.forEach((q, i) => { const x = FIRST + i * STEP, y = q.ok ? where.pop() : P.rnd() < 0.5 ? 187 : 236, im = add(P.actors, 'canoe' + i % 3, x, y), tag = S.add.container(x, y - 44); im.sy = y; P.fx.add(tag); tag.add(S.add.image(0, 0, plate(S, 58, 16, 'paper'))); tag.add(P.text(0, -1, 'SPACE', 13, INK)); tag.setVisible(false); P.canoes.push({ q, x, y, im, tag, good: !!q.ok, state: '', n: i % 3 }); });
    P.ship = add(P.floor, 'ship', SHIP, 190);
    P.boat = S.add.container(0, 0); P.actors.add(P.boat); P.wake = add(P.floor, 'wake0'); P.boat.back = add(P.boat, 'boatback'); P.boat.hull = add(P.boat, 'hull'); this.count(P);
  },
  count(P) { P.passText.setText(`Proof ${P.bag}/${NEED}`).setColor(P.bag >= NEED ? GOOD : GOLD); },
  say(P, a, b, col, T = 2.6) { P.noteT = P.t + T; P.note = [a, b, col]; },

  // ---------- steering ----------
  move(P, p, dt) {
    if (!P.ready) return; p.mv = false; const live = P.t >= 0 && P.phase === 'play' && !P.lost_, race = P.race && !P.lost_, ix = live ? p.ix : 0, iy = live && !P.told ? p.iy : 0;
    let want = P.t < 0 || P.lost_ ? 0 : ix > 0 ? 98 : ix < 0 ? 30 : 64; if (P.t < P.stopT) want = 14; if (race) want = ix > 0 ? 168 : 128; if (P.told) want = 20; if (p.x > E - 60 && race) want = Math.min(150, Math.max(0, (STOP - p.x) * 1.1));
    P.v += clamp(want - P.v, -150 * dt, 120 * dt); P.vy += clamp(iy * 74 - P.vy, -340 * dt, 340 * dt); p.x += P.v * dt; p.y += P.vy * dt; if (race && p.x > E - 60) p.y += (222 - p.y) * Math.min(1, dt * 1.4);
    if (p.y < TOP) { p.y = TOP; P.vy = 0; } if (p.y > LOW) { p.y = LOW; P.vy = 0; }
  },
  mine() {}, bot() {}, key() { return false; },
  can(P, c) { return !c.state && Math.abs(c.x - P.me.x - 50) < REACH && Math.abs(c.y - P.me.y) < NEAR; },
  act(P) { if (!P.ready || P.race || P.lost_) return; const c = P.canoes.find(o => this.can(P, o)); if (c) this.take(P, c); },
  take(P, c) {
    const me = P.me; c.state = 'got'; c.tag.setVisible(false); const im = P.S.add.rectangle(c.x - 12, c.y - 14, 8, 10, 0xe8dcc0).setStrokeStyle(1, 0x07090f); P.fx.add(im); P.loose.push({ im, at: P.t, x: c.x - 12, y: c.y - 14, ok: c.good });
    if (c.good) { P.bag++; P.right++; me.score += 20; sfx.play('coin'); P.float(c.x, c.y - 48, '+1 proof', GOOD, 15); this.say(P, 'True. Keep it safe', c.q.why, GOOD); if (P.bag === NEED) P.shout('Enough proof!', GOLD, 74); }
    else { P.wrong++; me.score = Math.max(0, me.score - 10); if (P.bag) P.bag--; sfx.play('bad'); P.shake(0.15); P.float(c.x, c.y - 48, 'The king\'s lie! -1', BAD, 15); this.say(P, 'Nobody will trust you with this one', c.q.why, BAD, 3.2); P.remember(`"${c.q.t}": ${c.q.why}`); }
    this.count(P);
  },

  // ---------- the rules, every frame ----------
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const me = P.me, x = me.x, y = me.y;
    for (const c of P.canoes) if (!c.state && x + 50 > c.x + REACH) { c.state = 'past'; c.tag.setVisible(false); if (c.good) { P.missed++; this.say(P, 'That one was true', c.q.why, BAD); P.remember(`"${c.q.t}": ${c.q.why}`); } else { P.right++; me.score += 10; P.float(c.x, c.y - 48, '+10 Left it', GOOD, 13); this.say(P, 'Good, leave it', c.q.why, GOOD); } }
    for (const g of P.logs) if (!g.hit && Math.abs(g.x - x) < 74 && Math.abs(g.y - y) < 10) { g.hit = P.t; P.hits++; P.v *= 0.3; P.seen = Math.min(0.95, P.seen + 0.3); sfx.play('hit'); P.shake(0.25); P.float(g.x, g.y - 22, 'Crack! They heard that', BAD, 13); }
    // the lights
    P.hidden = P.reeds.some(r => Math.abs(r.x - x) < 88 && (r.up ? y < 194 : y > 222)); P.lit = false;
    for (const l of P.lamps) { if (l.race && P.race && !l.on) { l.on = 1; } const t = P.t + 9; l.px = l.x + 34 + Math.sin(t * l.w + l.ph) * 96; l.py = l.race ? 207 + Math.sin(t * l.w * 0.63 + l.ry) * 25 : (l.up ? 221 : 194) + Math.sin(t * l.w * 0.63 + l.ry) * 13; if (l.on && !P.hidden && !P.home && Math.abs(l.py - y + 5) < 17 && [-44, 0, 44].some(d => ((x + d - l.px) / 42) ** 2 + ((y - 5 - l.py) / 16) ** 2 < 1)) P.lit = true; }
    if (P.lit && !P.lost_ && !P.told && P.t > P.safeT) { if (!P.wasLit) sfx.play('alert'); P.seen += dt * 0.95; if (P.race) { P.seen = Math.min(P.seen, 0.9); } else if (P.seen >= 1) this.stopped(P); } else P.seen = Math.max(0, P.seen - dt * 0.1); P.wasLit = P.lit;
    P.bar.scaleX = clamp(1 - P.seen, 0, 1); P.bar.setFillStyle(P.seen > 0.5 ? 0xff6a5a : 0xffd75e);
    if (!P.race && !P.told && !P.lost_ && x > RACE) { if (P.bag >= NEED) { P.race = P.t; sfx.play('alarm'); P.shake(0.4); P.shout('Race for the ship!', BAD, 74); } else { P.told = P.t; sfx.play('bad'); P.shout('Not enough proof', BAD, 74); this.say(P, `Only ${P.bag} of ${NEED} true papers`, 'The newspapers will not print this yet', BAD, 9); congo.endWord = 'The king keeps his secret'; } }
    if (P.race && !P.home && x > STOP - 14) { P.home = P.t; me.score += P.bag * 10; congo.endWord = 'The truth is out!'; sfx.play('treasure'); P.shout('The world reads it!', GOLD, 74); this.say(P, '1906: Belgium takes the Congo from the king', 'People around the world had demanded it', GOLD, 99); this.print(P); }
    // the plank
    const c = P.canoes.find(o => !o.state && o.x - x < 400), li = P.lamps.find(l => l.on && !l.race && l.x - x < 300 && l.x - x > -150);
    if (P.race && !P.home) P.ask('Every light on the river is on!', x > E - 100 ? 'The open sea! There is the ship' : 'Hold the right arrow. Go!', GOLD);
    else if (P.lit && !P.told && !P.lost_ && P.t > P.safeT && !(c && c.x - x < 200)) P.ask('You are in the light!', 'Get out before they stop you', BAD);
    else if (P.noteT > P.t) P.ask(...P.note); else if (c) P.ask(this.can(P, c) ? 'True? Press SPACE. A lie? Go past' : 'True, or the king\'s lie? Steer close to take it', c.q.t, GOLD);
    else if (li) P.ask('A searchlight', P.hidden ? 'They cannot see you here' : li.up ? 'Go up! Hide under the big tree' : 'Go down! Hide in the tall reeds', '#ffd8b0'); else P.ask('The Congo, 1890s', x < 300 ? 'Somebody ahead is holding up a lantern' : 'Follow the river to the sea', '#ffd8b0');
  },
  stopped(P) {
    P.alarms++; P.seen = 0; P.safeT = P.t + 3.5; P.stopT = P.t + 1; P.me.score = Math.max(0, P.me.score - 10); sfx.play('alarm'); P.shake(0.3);
    if (P.alarms >= 3) { P.lost_ = P.t; congo.endWord = 'The guards caught you'; P.shout('Caught!', BAD, 74); this.say(P, 'The guards take your papers', 'Switch sides to stay out of the light', BAD, 9); return; }
    const took = P.bag > 0; if (took) P.bag--; this.count(P); P.shout(P.alarms === 1 ? 'Boat searched!' : 'Searched! Last chance', BAD, 74); this.say(P, took ? 'The guards took a paper' : 'The guards found nothing', 'Switch sides to stay out of the light', BAD, 2.6);
  },
  print(P) { P.news = []; for (let i = 0; i < 16; i++) { const im = P.S.add.image(0, 0, 'congo_pics', 'news0').setVisible(false); P.fx.add(im); P.news.push({ im, at: P.t + 0.3 + i * 0.13, x: SHIP - 60 + (i * 71) % 130, tx: STOP - 130 + (i * 197) % 440, ty: 96 + (i * 47) % 74, s: i * 1.3 }); } },

  // ---------- what you see ----------
  draw(P, dt) {
    const me = P.me; if (me.chip && me.chip.x !== 420) me.chip.x = 420; if (me.mark) me.mark.setVisible(false).setAlpha(0); me.tag.setAlpha(0); me.sh.setVisible(false); if (!P.ready) return;
    if (!P.sat) { P.sat = true; P.boat.addAt(me.img, 1); }
    P.lead = P.lead === undefined ? 138 : lerp(P.lead, P.home || me.x > E - 40 ? 104 : P.race ? 176 : 138, Math.min(1, dt)); const cx = P.camX = Math.round(me.x - P.lead); P.camY = 0; const T = P.t + 9, on = (x, m = 90) => x > cx - m && x < cx + 480 + m;
    const sea = clamp((cx - E + 420) / 700, 0, 1), fx = Math.round(cx * 0.2) % 720; P.far.forEach((f, i) => { f.x = ((i * 720 - fx + 720) % 1440) - 720; f.y = WL + Math.round(sea * 40); }); P.water.setFrame('water' + Math.floor(T * 3) % 3).y = WL;
    const k = Math.floor(cx / 960); P.mid.forEach((m, i) => { const n = k + ((i - k) % 2 + 2) % 2; m.setPosition(n * 960, WL).setVisible(n * 960 < E); });
    P.beam.clear(); const f = Math.floor(T * 5) % 3;
    P.lamps.forEach((l, i) => { const v = l.on && on(l.px, 200), q = P.pools[i]; q.setVisible(!!v); if (!v) return; const lx = l.x + 21, ly = 75, px = Math.round(l.px), py = Math.round(l.py); q.setFrame('pool' + f).setPosition(px, py); P.beam.fillStyle(0xffe2a0, 0.13).fillTriangle(lx, ly, px - 44, py, px + 44, py).fillStyle(0xffe2a0, 0.13).fillTriangle(lx, ly, px - 20, py, px + 20, py); });
    for (const c of P.canoes) { const v = on(c.x); c.im.setVisible(v); if (!v) continue; if (c.state === 'got' && !c.empty) { c.empty = true; c.im.setFrame('canoe' + c.n + 'e'); } if (Math.abs(c.x - me.x) < 112 && Math.abs(c.y - me.y) < 19 && (c.state || c.x - me.x < 100)) { if (!c.go) c.go = c.y <= me.y && c.y > 186 || c.y > 236 ? -1 : 1; c.y += c.go * 52 * dt; c.im.sy = c.y; } c.im.y = c.y + Math.round(Math.sin(T * 1.7 + c.x) * 1.2); const can = !P.told && this.can(P, c); c.tag.setVisible(can && P.t > 0); c.tag.y = (c.y > me.y ? c.y + 16 : c.y - 44) - Math.round(Math.abs(Math.sin(T * 6)) * 2); }
    for (const r of P.reeds) if (r.tag) r.tag.setVisible(on(r.x) && !P.hidden && me.x < r.x + 60);
    for (const g of P.logs) { g.im.setVisible(on(g.x)); if (g.hit) { const u = Math.min(1, (P.t - g.hit) * 1.5); g.im.y = g.y + Math.round(u * 12); g.im.setAlpha(1 - u); } }
    P.loose = P.loose.filter(q => { const u = (P.t - q.at) / 0.5; if (u >= 1) { q.im.destroy(); return false; } q.im.setPosition(Math.round(lerp(q.x, me.x + 48, u)), Math.round(lerp(q.y, me.y - 24, u) - Math.sin(u * 3.14) * 26)); return true; });
    // the boat rocks a little, and its colors warm up when a light finds it
    const by = Math.round(me.y + Math.sin(T * 2) * 0.9), n = P.lit ? 0xffffff : 0xb4b4cc; P.boat.setPosition(Math.round(me.x), by); P.boat.sy = me.y; me.img.setOrigin(0.5, 1).setPosition(24, -8).setVisible(true).setTint(n); P.boat.back.setTint(P.lit ? 0xffffff : 0xd8d8e4); P.boat.hull.setTint(P.lit ? 0xffffff : 0xd8d8e4); P.wake.setFrame('wake' + Math.floor(T * 5) % 3).setPosition(Math.round(me.x), by + 1);
    P.puffT = (P.puffT || 0) - dt; if (P.puffT < 0 && P.v > 5) { P.puffT = P.race ? 0.1 : 0.22; P.puff(me.x - 14, by - 44, 0x5a5254, 1, 7, 'pt_px', 1.2, -14); }
    if (P.news) for (const w of P.news) { const u = (P.t - w.at) / 1.1; if (u < 0) continue; const e = Math.min(1, u), z = 1 - (1 - e) * (1 - e); w.im.setVisible(true).setFrame(u < 1 && Math.floor(u * 9) % 2 ? 'news1' : 'news0').setPosition(Math.round(lerp(w.x, w.tx, z)), Math.round(lerp(120, w.ty, z) - Math.sin(e * 3.14) * 40 + Math.sin(T * 1.6 + w.s) * 2)); }
  },

  over(P) { return (P.home && P.t > P.home + 4.2) || (P.lost_ && P.t > P.lost_ + 2.2) || (P.told && P.t > P.told + 3) || P.t > 300; },
  passed(P) { return !!P.home; },
  stars(P) { return P.bag >= 8 ? 3 : P.bag >= 6 ? 2 : 1; },
};
