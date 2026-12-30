// Save the City (chapter 26), a team game for one to four. The Soviet Union blockades West Berlin, and food and coal can
// only come by plane. Everybody works together. Somebody walks onto the COAL or the FOOD square to say what the next
// planes should bring, somebody lights the runway in the fog, and everybody carries crates, or throws them from hand
// to hand, to the power station and the bakery. What the game says about history comes from the textbook only.
//
// How several computers stay together without a referee: every player keeps a small notebook, `p.say`, that is sent
// to all: o orders [time, kind], l times the lamps were lit, and c, the last thing they did to a
// crate: id -> [version, what, ...]. For each crate the note with the highest version counts. All the rest (which
// plane carries what, who is holding which crate, how much coal is left) follows from the notebooks and the clock.
import { INK, GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { canvasTex, mixc } from '../../fight/paint.js';
import { plate } from './art.js';
import { City, cargo, lands, foggy, AHEAD, month, MONTH, FIN, LOAD, PLANES, EVERY } from './city-rules.js';
import { paintAll, POWER, BAKERY, PADS, LAMP, STAND, KIDS } from './city-art.js';

const WALK = 108, CARRY = 86, THROW = 88, AIR = 0.45, OFF = 1.2, HELD = 1, FLEW = 2, IN = 3;
const DOOR = { coal: [390, 151], food: [382, 217] }, SPOT = { coal: [350, 152], food: [346, 217] }, ZONE = 30, SHOW = 9.5;
const VEC = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
const r1 = v => Math.round(v * 10) / 10, dist = (a, b, c, d) => Math.hypot(a - c, b - d), other = k => (k === 'coal' ? 'food' : 'coal');
const int = hex => parseInt(hex.slice(1), 16), ease = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
export const NEWS = [
  'The Soviet Union has blockaded Berlin. Everything the city needs must come by plane!', 'Coal keeps homes warm. Flour becomes bread. Watch both bars at the bottom.', 'The planes are loaded far away, so what you ask for comes a while later.',
  'Winter is coming. Then the city burns about three times as much coal!', 'The nights get cold. Is there enough coal for the winter?', 'Winter, and thick fog! Walk to the lights, or the plane must fly back.',
  'Berlin lies in the middle of the Soviet zone. The planes keep the city supplied.', 'The coldest weeks. The city holds on.', 'Still cold. The planes keep coming.',
  'The snow melts. The city needs less coal now.', 'The airlift is working. The city has what it needs.', 'Almost there. Hold on!'];
const SEASON = m => (m < 3 ? 'Summer' : m < 5 ? 'Autumn' : m < 9 ? 'Winter' : 'Spring'), NAME = { coal: 'COAL', food: 'FOOD' }, LOW = 34;

// Keeps feet off the buildings.
const block = p => {
  p.x = clamp(p.x, 20, 468); p.y = clamp(p.y, 141, 223); if (p.x > 366 && p.y > 164 && p.y < 216) { if (p.x < 376) p.x = 366; else p.y = p.y < 190 ? 164 : 216; }
};

export const city = {
  id: 'city', team: p => p.pts + (p.pts === 1 ? ' crate' : ' crates'), rivals: 2, quietNames: true, ownGoal: true, name: 'Save the City', line: 'The Soviet Union has blockaded Berlin. Keep the city warm and fed by plane, together!',
  how: [['Arrows', 'Walk. Touch things to use them'], ['COAL / FOOD', 'Walk onto a square to choose what the planes bring'], ['SPACE', 'Throw the crate you carry']],
  goal: { text: 'hold on to the end' }, endWord: 'the end',
  sky: S => { paintAll(S); return canvasTex(S, 'cb_title', 480, 270, p => { const im = k => S.textures.get(k).getSourceImage(), c = p.c; c.drawImage(im('cb_field0'), 0, 0); c.drawImage(im('cb_lit'), 0, 0); c.drawImage(im('cb_plane0'), 98, 34); c.drawImage(im('cb_power0'), POWER.x - 63, POWER.y - 146); c.drawImage(im('cb_bakery0'), BAKERY.x - 58, BAKERY.y - 60); c.drawImage(im('cb_lamp10'), LAMP.x - 26, LAMP.y - 88); }); },

  build(P) {
    const { S } = P; paintAll(S); P.sky.setTexture('cb_field0'); const add = (c, x, y, k, o = [0.5, 1]) => { const im = S.add.image(x, y, k).setOrigin(...o); c.add(im); return im; };
    P.snow = add(P.floor, 0, 0, 'cb_field1', [0, 0]).setAlpha(0); P.dim = S.add.rectangle(0, 0, 480, 270, 0xffffff).setOrigin(0).setBlendMode('MULTIPLY'); P.floor.add(P.dim); P.wins = add(P.floor, 0, 0, 'cb_lit', [0, 0]);
    P.far = Array.from({ length: 5 }, (_, i) => { const im = add(P.floor, i * 130, 50 + (i * 37) % 22, 'cb_tiny').setAlpha(0.8); im.v = 9 + (i % 3) * 2; return im; });
    P.kids = Array.from({ length: 8 }, (_, i) => { const im = add(P.floor, 224 + i * 15 + P.rnd() * 5, 112, KIDS[i % 5]).setScale(0.6); im.x0 = im.x; return im; });
    P.beam = add(P.floor, 0, 111, 'cb_beam', [0, 0]).setVisible(false); P.pshadow = S.add.ellipse(0, 0, 150, 8, 0x100a28, 0.45); P.floor.add(P.pshadow); P.twin = add(P.floor, -200, 0, 'cb_plane0', [0.5, 0]).setFlipY(true); P.plane = add(P.floor, -200, 0, 'cb_plane0'); P.prop = add(P.floor, -200, 0, 'cb_prop0', [0.5, 0.5]);
    P.power = add(P.floor, POWER.x, POWER.y + 4, 'cb_power0'); P.bakery = add(P.floor, BAKERY.x, BAKERY.y + 2, 'cb_bakery0'); P.lamp = add(P.floor, LAMP.x, LAMP.y + 2, 'cb_lamp00');
    P.glows = [[386, 152, 0.75], [420, 112, 0.9], [388, 220, 0.6], [436, 206, 0.95]].map(([x, y, k]) => { const im = S.add.image(x, y, 'cb_glow').setBlendMode('ADD').setScale(k); im.k = k; im.coal = y < 160; P.floor.add(im); return im; });
    P.pads = {}; for (const k of ['coal', 'food']) { const d = PADS[k]; P.pads[k] = add(P.floor, d.x, d.y, 'cb_pad_' + k + '0', [0.5, 0.5]); add(P.floor, d.x - 21, d.y + 9, 'cb_' + k).setScale(0.8); const t = P.text(d.x + 9, d.y, NAME[k], 16, CREAM); t.setStroke('#120a18', 4); P.floor.add(t); }
    // one crate more than there are people, so everybody has work
    P.per = P.players.length + 1; P.city = new City(LOAD / P.per, 56 + Math.floor(P.rnd() * 11), 56 + Math.floor(P.rnd() * 11)); P.crates = {};
    P.fog = add(P.fx, 0, 0, 'cb_fog', [0, 0]).setAlpha(0); P.flakes = Array.from({ length: 30 }, () => { const im = add(P.fx, Math.random() * 480, Math.random() * 226, 'cb_dot').setAlpha(0); im.v = 16 + Math.random() * 16; im.a = 0.4 + Math.random() * 0.5; return im; });
    P.trucks = [0, 1, 2].map(i => add(P.actors, -80 - i * 110, 134, 'cb_truck').setVisible(false)); P.trucks.forEach(t => { t.sy = 134; });
    P.players.forEach((p, i) => { p.x = p.rx = 250 + i * 26; p.y = p.ry = 186 + (i % 2) * 14; p.say = { o: [], l: [], c: {} }; p.free = 0; p.wait = i * 0.5; if (p.bot) p.pace = 0.57; });
    // the news and the two bars
    const H = P.hud; H.add(S.add.rectangle(0, 226, 480, 44, 0x120a20).setOrigin(0)); H.add(S.add.rectangle(0, 226, 480, 1, 0xffd75e, 0.5).setOrigin(0)); P.news = P.text(240, 237, '', 14, CREAM); H.add(P.news);
    P.gauge = {}; [['coal', 12, 'Coal', 0x9a94c0], ['food', 184, 'Food', 0xf0b050]].forEach(([k, x, s, col]) => { add(H, x + 7, 268, 'cb_' + k).setScale(0.9); H.add(P.text(x + 20, 258, s, 13, CREAM, { ox: 0 })); H.add(S.add.rectangle(x + 47, 258, 108, 10, 0x3a3058).setOrigin(0, 0.5)); const b = S.add.rectangle(x + 48, 258, 106, 8, col).setOrigin(0, 0.5); H.add(b); H.add(S.add.rectangle(x + 48 + 106 * 0.25, 258, 1, 12, 0xff6a50).setOrigin(0.5)); P.gauge[k] = { b, col }; });
    H.add(P.text(356, 258, 'On the way', 12, '#c9b8ff', { ox: 0 })); P.soon = [0, 1].map(i => add(H, 424 + i * 24, 267, 'cb_food').setVisible(false));
    P.hint = [0, 1].map(() => { const im = S.add.image(0, 0, 'pt_arrow').setVisible(false).setScale(1.4); P.signs.add(im); return im; }); P.queue = []; P.saidT = 0; P.monthNow = -1; P.fin = null; P.missed = {}; P.seenIn = {}; P.passText.setPosition(24, 10); P.cards = null; this.show(P);
  },

  // ---------- the notebooks ----------
  orders: P => P.players.flatMap(p => p.say.o),
  kind(P, k) { const v = P.kinds || (P.kinds = {}); return v[k] || ((P.t > lands(k) - 5 && (P.t > 1.2 || this.orders(P).length)) ? (v[k] = cargo(k, this.orders(P))) : cargo(k, this.orders(P))); },
  now(P) { let b = null; for (const o of this.orders(P)) if (!b || o[0] > b[0]) b = o; return b ? b[1] : 'food'; },
  // lit from the moment somebody lights them until the next plane is down
  lamps(P, t) { const k = Math.floor((t - OFF - lands(0)) / EVERY), from = k < 0 ? 0 : lands(k) + OFF; return P.players.some(p => p.say.l.some(l => l <= t && l >= from)); },
  landed(P, k) { return !foggy(k) || this.lamps(P, lands(k) - 0.3); },
  note(P, id) { let b = null; for (const p of P.players) { const c = p.say.c[id]; if (c && (!b || c[0] > b.c[0])) b = { c, p }; } return b; },
  write(P, p, id, ...rest) { const n = this.note(P, id); p.say.c[id] = [(n ? n.c[0] : 0) + 1, ...rest]; p.last = [id, ...(p.last || []).filter(i => i !== id)]; },
  // Only the newest notes travel, and one older one each time, so a lost message heals itself. The reader keeps the newest of each.
  pack(p) { const all = p.last || [], c = {}, old = all.length > 6 ? [all[6 + (p.turn = ((p.turn || 0) + 1) % (all.length - 6))]] : []; for (const id of [...all.slice(0, 6), ...old]) c[id] = p.say.c[id]; return [{ o: p.say.o.slice(-8), l: p.say.l, c }]; },
  unpack(P, p, a) {
    const s = a[0], me = p.say; if (!s || typeof s !== 'object') return; for (const o of s.o || []) if (!me.o.some(q => q[0] === o[0])) me.o.push(o); me.l = s.l || me.l;
    for (const id in s.c || {}) if (!me.c[id] || s.c[id][0] >= me.c[id][0]) me.c[id] = s.c[id];
  },
  // where the crates of plane k come down
  spot: (k, j) => [156 + j * 30 + (k % 3) * 9, 153 + ((j + k) % 2) * 15], down: (k, j) => lands(k) + 1.3 + j * 0.45,

  // Works out every crate: { id, kind, st: 'air'|'ground'|'held'|'in', x, y, z, by }
  crateList(P) {
    const out = []; for (let k = 0; k < PLANES; k++) {
      if (lands(k) > P.t) break; if (!this.landed(P, k)) continue; const kind = this.kind(P, k);
      for (let j = 0; j < P.per; j++) {
        const id = k * 10 + j, t0 = this.down(k, j), [sx, sy] = this.spot(k, j), n = this.note(P, id); if (P.t < t0) continue;
        if (!n) { const u = Math.min(1, (P.t - t0) / 0.45); out.push({ id, kind, st: u < 1 ? 'air' : 'ground', x: 168 + (sx - 168) * u, y: 130 + (sy - 130) * u, z: Math.sin(u * 3.14) * 12 }); continue; }
        const [, what, a, b, t, x0, y0] = n.c; if (what === HELD) { if (!n.p.gone) out.push({ id, kind, st: 'held', by: n.p, x: n.p.x, y: n.p.y, z: 27 }); else out.push({ id, kind, st: 'ground', x: a, y: b, z: 0 }); continue; }
        const u = clamp((P.t - t) / AIR, 0, 1); out.push({ id, kind, st: u < 1 ? 'air' : what === IN ? 'in' : 'ground', x: x0 + (a - x0) * u, y: y0 + (b - y0) * u, z: 26 * (1 - u) + Math.sin(u * 3.14) * 16, by: n.p, at: t + AIR });
      }
    } return out;
  },
  has: (P, p) => P.list.find(c => c.st === 'held' && c.by === p),

  // ---------- the players ----------
  move(P, p, dt) {
    if (P.fin) p.ix = p.iy = 0; const hold = P.list && this.has(P, p), sp = (hold ? CARRY : WALK) * (p.bot ? p.pace : 1), m = Math.hypot(p.ix, p.iy) || 1, k = 1 - Math.exp(-15 * dt), on = p.ix || p.iy;
    p.vx += (p.ix / Math.max(1, m) * sp - p.vx) * k; p.vy += (p.iy / Math.max(1, m) * sp * 0.86 - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; block(p); p.mv = !!on && Math.hypot(p.vx, p.vy) > 12; if (on) p.dir = ((Math.round(Math.atan2(p.iy, p.ix) / 0.7854) % 8) + 8) % 8; p.cool = Math.max(0, p.cool - dt); p.free = Math.max(0, p.free - dt);
  },
  mine(P, p) {
    if (P.fin || !P.list) return; const held = this.has(P, p); if (p.me) this.touch(P, p);
    if (held) { const d = DOOR[held.kind]; if (dist(p.x, p.y, d[0], d[1]) < 21) this.deliver(P, p, held, d[0], d[1]); else held.keep = 1; if ((p.keepT = (p.keepT || 0) + 1) % 30 === 0 && p.say.c[held.id]) { p.say.c[held.id][2] = Math.round(p.x); p.say.c[held.id][3] = Math.round(p.y); } return; }
    if (p.free > 0) return; const c = P.list.find(c => c.st === 'ground' && dist(c.x, c.y, p.x, p.y) < 16);
    if (c) { this.write(P, p, c.id, HELD, Math.round(p.x), Math.round(p.y)); c.st = 'held'; c.by = p; if (p.me) sfx.play('pickup'); }
  },
  // Walk onto a square: the planes are told. Walk to the lights in the fog: they go on.
  touch(P, p) {
    const k = ['coal', 'food'].find(k => Math.abs(p.x - PADS[k].x) < 34 && Math.abs(p.y - 2 - PADS[k].y) < 12);
    if (k && (k !== this.now(P) || !this.orders(P).length)) { p.say.o.push([r1(Math.max(0, P.t)), k]); if (p.say.o.length > 40) p.say.o.splice(0, 1); sfx.play('select'); P.float(PADS[k].x + 14, PADS[k].y - 22, `The next planes bring ${k}!`, GOLD, 14); P.tell(p, 'board', k); P.flash = P.t + 0.6; }
    if (P.fogCall && dist(p.x, p.y, 40, 152) < 30) { p.say.l.push(r1(P.t)); P.fogCall = false; sfx.play('ok'); P.puff(LAMP.x, LAMP.y - 74, 0xffe070, 8, 34, 'pt_px', 0.5, 0); }
  },
  deliver(P, p, c, x, y) { this.write(P, p, c.id, IN, x, y, r1(P.t), Math.round(p.x), Math.round(p.y)); c.st = 'air'; p.free = 0.35; if (p.me) sfx.play('whoosh'); },
  act(P, p) {
    if (P.fin || p.cool > 0 || !P.list) return; const c = this.has(P, p); p.cool = 0.25;
    if (c) {
      const v = VEC[p.dir], d = DOOR[c.kind], w = DOOR[other(c.kind)]; let x = p.x + v[0] * THROW, y = p.y + v[1] * THROW * 0.8;
      if (dist(p.x, p.y, d[0], d[1]) < 62) return this.deliver(P, p, c, d[0], d[1]);      // close to the right door it always goes in, whichever way you face
      for (let u = 0.2; u <= 1.01; u += 0.1) { const a = p.x + v[0] * THROW * u, b = p.y + v[1] * THROW * 0.8 * u; if (dist(a, b, d[0], d[1]) < ZONE) return this.deliver(P, p, c, d[0], d[1]); if (dist(a, b, w[0], w[1]) < ZONE - 6) { x = 344; y = p.y; if (p.me) P.float(p.x, p.y - 42, c.kind === 'coal' ? 'Coal goes to the power station' : 'Flour goes to the bakery', '#ffc890', 13); break; } }
      const q = { x, y }; block(q); if (q.x < 96) q.x = 96; this.write(P, p, c.id, FLEW, Math.round(q.x), Math.round(q.y), r1(P.t), Math.round(p.x), Math.round(p.y)); c.st = 'air'; p.free = 0.75; if (p.me) sfx.play('whoosh'); return;
    }
  },
  event(P, p, type, k) {
    if (type === 'end' && P.fin == null) { P.fin = P.t; P.ok = !k; P.city.out = k || null; if (k) P.city[k] = 0; this.done(P); }
    if (type === 'board') this.tellAll(P, `${p.name} asks the next planes for ${k}.`, '#c8f0ff');
  },
  // A helper carries. The board and the lamps are for people.
  bot(P, p, dt) {
    if (!P.list || P.fin) return; if (p.wait > 0) { p.wait -= dt; return; } const c = this.has(P, p); let to;
    if (c) { to = SPOT[c.kind]; if (dist(p.x, p.y, to[0], to[1]) < 9) { p.dir = 0; this.act(P, p); p.wait = 0.9; return; } }
    else { const busy = P.players.filter(q => q !== p && q.bot).map(q => q.aim), free = P.list.filter(c => c.st === 'ground' && !busy.includes(c.id)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; p.aim = free ? free.id : null; to = free ? [free.x, free.y] : [236 + p.i * 26, 190 + (p.i % 2) * 12]; }
    const dx = to[0] - p.x, dy = to[1] - p.y, m = Math.hypot(dx, dy); if (m > 4) { p.ix = dx / m; p.iy = dy / m; }
  },

  // ---------- telling ----------
  tellAll(P, s, col = CREAM, now = false) { if (now) { P.queue.length = 0; P.saidT = 0; } if (P.queue.length < 3) P.queue.push([s, col]); },
  talk(P, dt) { P.saidT -= dt; if (P.saidT > 0 || !P.queue.length) return; const [s, col] = P.queue.shift(); P.saidT = 4.4; P.news.setColor(col).setText(s); P.fit(P.news, 470, 16, 14); P.news.setAlpha(0); P.tween({ targets: P.news, alpha: 1, duration: 200 }); },
  show(P) {
    const c = P.city; for (const k of ['coal', 'food']) { const g = P.gauge[k], v = c[k]; g.v = g.v == null ? v : g.v + (v - g.v) * 0.12; g.b.scaleX = Math.max(0.001, g.v / 100); g.b.setFillStyle(v < 25 && Math.floor(P.t * 4) % 2 ? 0xff6a50 : g.col); }
    P.passText.setText(SEASON(month(P.t)));
    let n = 0; for (let k = 0; k < PLANES && n < 2; k++) { const t = lands(k); if (t > P.t && t - 9 <= P.t) P.soon[n++].setVisible(true).setTexture('cb_' + this.kind(P, k)); } for (; n < 2; n++) P.soon[n].setVisible(false);
  },
  top(P) {
    const me = P.me, now = this.now(P), c = this.has(P, me), next = Array.from({ length: PLANES }, (_, k) => k).find(k => lands(k) > P.t), fog = next != null && foggy(next) && lands(next) - P.t < EVERY - OFF && !this.lamps(P, P.t); P.fogCall = fog;
    const kinds = []; for (let k = 0; k < PLANES; k++) if (lands(k) > P.t - 4 && lands(k) - AHEAD <= P.t) kinds.push(this.kind(P, k));
    P.need = P.fin == null && ['coal', 'food'].find(k => P.city[k] < LOW && now !== k && P.city[k] <= P.city[other(k)] && !kinds.includes(k)); if (P.fin) return;
    if (P.held) P.ask('What should the first planes bring?', 'Walk onto COAL or FOOD, on the left', GOLD, true); else if (fog) P.ask('Fog! The next plane cannot see', 'Walk to the lights, top left', '#ffc890', true);
    else if (P.need) P.ask(P.need === 'coal' ? 'Coal is running low!' : 'Food is running low!', `Walk onto the ${NAME[P.need]} square`, '#ffc890', true); else if (c) P.ask('You carry ' + (c.kind === 'coal' ? 'coal' : 'flour'), c.kind === 'coal' ? 'To the power station, top right' : 'To the bakery, bottom right', CREAM);
    else P.ask('The next planes bring', NAME[now], CREAM);
  },

  // ---------- the year ----------
  step(P, dt) {
    if (P.fin == null) {
      // alone, the clock waits until you chose what the first planes bring
      P.held = !P.net && !this.orders(P).length && P.t < 5; if (P.held && P.t > 0.3) P.t -= dt;
      P.list = this.crateList(P); const came = P.list.filter(c => c.st === 'in').map(c => [c.at, c.kind]); P.city.to(P.t, came); P.bar.scaleX = clamp(1 - P.t / FIN, 0, 1); this.top(P);
      for (const p of P.players) { let n = 0; for (const c of P.list) if (c.st === 'in' && c.by === p) n++; p.score = n * 5; p.pts = n; }
      for (const c of P.list) if (c.st === 'in' && !P.seenIn[c.id]) { P.seenIn[c.id] = 1; const d = DOOR[c.kind]; P.puff(d[0], d[1] - 8, c.kind === 'coal' ? 0xff9a40 : 0xfff0d0, 5, 34, 'pt_puff', 0.4, 0); if (c.by && c.by.me) sfx.play('ok'); }
      const m = month(P.t); if (m !== P.monthNow) { P.monthNow = m; this.tellAll(P, NEWS[m], [3, 5].includes(m) ? '#ffc890' : CREAM, true); if (m === 5) sfx.play('alert'); }
      for (let k = 0; k < PLANES; k++) if (foggy(k) && P.t > lands(k) + 0.6 && P.t < lands(k) + 4 && !P.missed[k]) { P.missed[k] = 1; if (!this.landed(P, k)) { this.tellAll(P, 'No lights! The plane could not land and flew back with everything on board.', BAD, true); sfx.play('bad'); } }
      for (const k of ['coal', 'food']) { const v = P.city[k]; if (v < 25 && !P[k + 'Low']) { P[k + 'Low'] = 1; this.tellAll(P, k === 'coal' ? 'The coal is almost gone! Homes go dark.' : 'The bread is almost gone! People go hungry.', BAD, true); sfx.play('alarm'); } if (v > 40) P[k + 'Low'] = 0; }
      P.outT = P.city.out ? (P.outT || 0) + dt : 0; // in a room whoever started the game says how it ended, so all screens agree. The others only decide if that person is gone
      const wait = !P.net ? 0 : P.net.isStarter ? 0.9 : 5; if (P.outT > wait || (P.t >= FIN + wait && !P.city.out)) { P.tell(P.me, 'end', P.city.out || ''); this.event(P, P.me, 'end', P.city.out || ''); }
    } else if (!P.page && P.t > P.fin + 3.8) this.facts(P);
    this.talk(P, dt); this.show(P);
  },
  done(P) {
    P.hint.forEach(h => h.setVisible(false)); if (P.ok) { sfx.play('win'); P.ask('The blockade is over!', 'The airlift kept Berlin going', GOOD); this.tellAll(P, 'Trucks can roll into the city again. You did it together!', GOOD, true); }
    else { sfx.play('lose'); P.ask(SEASON(month(P.t)), P.city.out === 'coal' ? 'Berlin ran out of coal' : 'Berlin ran out of food', BAD); this.tellAll(P, P.city.out === 'food' ? 'The city cannot hold on. Tip: walk onto FOOD before the bar gets low.' : Object.keys(P.missed).some(k => !this.landed(P, +k)) ? 'The city cannot hold on. Tip: walk to the lights for every plane in the fog.' : 'The city cannot hold on. Tip: fill the coal bar before winter comes.', '#ffc890', true); }
  },
  facts(P) {
    const { S } = P, g = P.page = S.add.container(0, 0), n = P.players.reduce((a, p) => a + p.pts, 0); P.hud.add(g); g.add(S.add.rectangle(0, 0, 480, 270, 0x120a20, 0.55).setOrigin(0)); g.add(S.add.image(240, 128, plate(S, 380, 176, 'paper')));
    const t = (y, s, z, c) => { const q = P.text(240, y, s, z, c); P.fit(q, 350, 44, z); g.add(q); }; t(58, 'What really happened', 18, '#7a3fc0');
    t(88, `Your team brought ${n} crates into the city${P.ok ? '' : ', but it was not enough'}.`, 14, INK); t(118, 'It really happened. The Soviet Union blockaded Berlin, and the United States answered with a massive airlift that kept the city supplied.', 14, INK);
    t(162, 'When the crisis ended there were two Germanies, East and West, with a tense and heavily guarded border between them.', 14, INK); if (!P.net) t(204, 'SPACE to go on', 13, '#7a3fc0'); g.setAlpha(0); P.tween({ targets: g, alpha: 1, duration: 260 });
  },
  key(P, c) { if (P.page && !P.net && (c === 'Space' || c === 'Enter' || c === 'KeyE')) { P.skip = true; return true; } return false; },
  over: P => P.fin != null && (P.skip || P.t > P.fin + 3.8 + SHOW),
  passed: P => { P.finished = true; P.sky.setTexture('cb_title'); return !!P.ok; }, stars: P => (P.city.low >= 25 ? 3 : P.city.low >= 12 ? 2 : 1),

  // ---------- what you see ----------
  draw(P, dt) {
    if (P.finished) return; const t = Math.max(0, P.fin != null ? P.fin : P.t), now = P.t, S = P.S, c = P.city, playing = P.fin == null; P.players.forEach(p => { if (p.chip) p.chip.setVisible(false); });
    const w = clamp((t - MONTH * 4.2) / (MONTH * 0.8), 0, 1) * (1 - clamp((t - MONTH * 8.7) / (MONTH * 0.9), 0, 1)), cold = w > 0.5 ? 1 : 0, spring = clamp((t - MONTH * 9) / MONTH, 0, 1), lost = !playing && !P.ok, dark = lost && c.out === 'coal'; P.snow.setAlpha(w);
    P.dim.setFillStyle(int(lost ? '#7078a8' : mixc('#ffffff', '#ffe4f0', spring))); P.wins.setAlpha(dark ? 0 : clamp(c.coal / 50, 0, 1) * (0.72 + 0.28 * w) * (c.coal < 22 && Math.sin(now * 9) > 0.5 ? 0.6 : 1));
    P.power.setTexture('cb_power' + cold); P.bakery.setTexture('cb_bakery' + cold); const on = this.lamps(P, now); P.lamp.setTexture(`cb_lamp${on ? 1 : 0}${cold}`); P.beam.setVisible(on); if (on) P.beam.setAlpha(0.85 + Math.sin(now * 5) * 0.15);
    const pick = this.orders(P).length ? this.now(P) : null; for (const q of ['coal', 'food']) P.pads[q].setTexture(`cb_pad_${q}${q === pick || ((P.held || P.need === q) && Math.floor(now * 3 + performance.now() / 300) % 2) ? 1 : 0}`);
    P.glows.forEach((g, i) => g.setAlpha((g.coal ? clamp(c.coal / 40, dark ? 0 : 0.12, 1) : clamp(c.food / 40, 0.15, 1)) * (0.5 + 0.2 * w) * (0.93 + Math.sin(now * (6 + i) + i) * 0.07)));
    P.far.forEach(f => { f.x += f.v * dt; if (f.x > 500) f.x = -30; f.setVisible(playing); });
    // the plane of the moment
    let k = -1; for (let i = 0; i < PLANES; i++) if (now > lands(i) - 4 && now < lands(i) + 5.2) k = i; const u = k < 0 ? 0 : now - lands(k); let x = -200, y = 0, tilt = 0, ground = 0; const G = 133;
    if (k >= 0 && playing) { const ok = this.landed(P, k) || (u < -0.3 && !foggy(k)); if (!ok && u > -1.2) { const q = (u + 1.2) / 5; x = 40 + q * 700; y = 84 - q * 90; tilt = -0.12; } else if (u < 0) { const q = 1 + u / 4; x = -150 + q * 200; y = 60 + (G - 60) * Math.min(1, q * 1.02) ** 1.5; tilt = 0.06 * (1 - q); } else if (u < 1.2) { x = 50 + (STAND.x - 50) * (1 - (1 - u / 1.2) ** 2); y = G; ground = 1; } else if (u < 3.1) { x = STAND.x; y = G; ground = 1; } else { const q = (u - 3.1) / 2.1; x = STAND.x + q * q * 460; y = G - Math.max(0, q - 0.45) ** 1.5 * 190; tilt = q > 0.45 ? -0.12 : 0; ground = q < 0.45 ? 1 : 0; } }
    const show = k >= 0 && playing, X = Math.round(x), Y = Math.round(y), co = Math.cos(tilt), si = Math.sin(tilt); P.plane.setPosition(X, Y).setRotation(tilt).setTexture('cb_plane' + cold).setVisible(show); P.prop.setTexture('cb_prop' + (Math.floor(now * 20) % 2)).setPosition(X + 48 * co + 30 * si, Y - 30 * co + 48 * si).setVisible(show); P.pshadow.setPosition(X, G).setVisible(show).setAlpha(ground ? 1 : 0.35);
    P.twin.setTexture('cb_plane' + cold).setPosition(X, G + (G - Y) * 0.5).setAlpha(ground ? 0.26 : 0.14).setVisible(show); if (show && !P['heard' + k] && u > -2.5) { P['heard' + k] = 1; sfx.play('rumble'); }
    // crates
    const seen = new Set(); for (const q of playing ? P.list || [] : []) { if (q.st === 'in') continue; seen.add(q.id); let im = P.crates[q.id]; if (!im) { im = P.crates[q.id] = S.add.image(0, 0, 'cb_' + q.kind).setOrigin(0.5, 1); P.actors.add(im); } const h = q.st === 'held' ? q.by : null; im.setTexture('cb_' + q.kind).setPosition(Math.round(h ? h.x : q.x), Math.round((h ? h.y : q.y) - q.z)); im.sy = (h ? h.y : q.y) + (h ? 0.5 : -0.5); } for (const id in P.crates) if (!seen.has(+id)) { P.crates[id].destroy(); delete P.crates[id]; }
    const happy = (!playing && P.ok) || (show && u > -1 && u < 1.5); P.kids.forEach((im, i) => { im.setY(113 - (happy ? Math.abs(Math.sin(now * 7 + i)) * 4 : 0)); im.setTexture(KIDS[i % 5] + (happy && Math.floor(now * 6 + i) % 2 ? '_w' : '')); });
    P.trucks.forEach((im, i) => { im.setVisible(!playing && P.ok); if (!playing) im.x = Math.min(300 - i * 112, -70 - i * 112 + (now - P.fin) * 125); });
    // weather
    const fk = Array.from({ length: PLANES }, (_, i) => i).some(i => foggy(i) && now > lands(i) - EVERY + 1 && now < lands(i) + 1.5); P.fogA = (P.fogA || 0) + ((fk && playing ? (on ? 0.55 : 0.95) : 0) - (P.fogA || 0)) * Math.min(1, dt * 1.4); P.fog.setAlpha(P.fogA).setX(-20 + Math.sin(now * 0.2) * 18); for (const f of P.flakes) { f.y += f.v * dt; f.x += Math.sin(now + f.v) * dt * 8; if (f.y > 224) { f.y = 44; f.x = Math.random() * 480; } f.setAlpha(f.a * w); }
    if ((P.smoke = (P.smoke || 0) - dt) <= 0 && c.coal > 8 && playing) { P.smoke = 0.35; if (P.parts.length < 80) P.puff(427 + (Math.floor(now * 3) % 2) * 28, POWER.y - 140 + (Math.floor(now * 3) % 2) * 8, cold ? 0x8ea8d8 : 0xffb8a0, 1, 8, 'cb_smoke', 2, -16); }
    // arrows: to a square, to the lights in the fog, or to where a load belongs
    const load = P.list && this.has(P, P.me), at = k => [PADS[k].x + 26, PADS[k].y - 18], to = !playing ? [] : P.held ? [at('coal'), at('food')] : P.fogCall ? [[LAMP.x, LAMP.y - 94]] : P.need ? [at(P.need)] : load ? [[DOOR[load.kind][0], DOOR[load.kind][1] - (load.kind === 'coal' ? 52 : 44)]] : [];
    P.hint.forEach((im, i) => { im.setVisible(!!to[i]); if (to[i]) im.setPosition(to[i][0], to[i][1] + Math.sin(performance.now() / 160) * 3); });
  },
};
