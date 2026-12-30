// Last Ship to Nagasaki (chapter 16), for one player. You keep the harbor cannon while the shoguns close Japan, one ban at a time.
// Ships sail in from the sunset (and Japan's own sail out). Splash a warning shot beside a banned ship and it turns around; let the
// rest pass. The bans pile up in the order of the textbook (pages 468 to 470 of the PDF), so a ship that was welcome a minute ago
// is not any more: knowing the rule is the whole game. Nobody is ever sunk.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { pageTex, skyTex, paintBack, paintFront, loadSprites, SHIPS, SIZES, SUN, SEA, WALL, CANNON } from './harbor-art.js';

const TIME = 90, NEED = 4, FLY = 0.5, RELOAD = 0.62, LAST = 78;                          // seconds; NEED is right shots minus mistakes
const AIM = 205, BOX = [18, 462, 143, 212];                                              // how fast the ring moves, and where it can go
const MOUTH = [250, 134], NEAR = 206;                                                    // where ships come from, and the row where they are full size
const MUZZLE = [34.6, 38, 41.5, 45.2, 48.9, 52.7, 56.6, 60.5, 64.5, 68.4, 72.4, 76.3, 80.2, 84, 87.8, 91.5, 95].map((x, i) => [x, 25.5 + Math.abs(i - 8) ** 2 * 0.037]);
// who sails here. in: what the plank calls them. yes: why turning them back is right. no: why it was wrong, before their ban.
export const WHO = {
  junk: { tag: 'China', in: 'Chinese trader', no: ['The Chinese may always trade here, even in the 1640s'], cargo: ['Silk', 'Silk', 'Trade goods'] },
  dutch: { tag: 'Dutch', in: 'Dutch trader', no: ['The Dutch may stay. Soon they must live on tiny Deshima island'], cargo: ['Trade goods', 'Trade goods'] },
  mission: { tag: 'Mission', in: 'Missionaries, with a cross on the sail', yes: ['Hideyoshi ordered the missionaries to leave Japan', 'Some converts refused orders that went against their new faith', 'In 1614 the shogun banned Christianity completely', 'Christians who kept their faith were jailed, tortured or killed'] },
  spain: { tag: 'Spain', in: 'Spanish trader', yes: ['The rulers feared that European soldiers would follow the traders', 'The Spanish were officially shut out of Japan'], no: ['Only missionaries are banned so far. Traders may come'], cargo: ['Clocks', 'Guns'] },
  japan: { tag: 'Japan', in: 'Japanese trader, sailing out', yes: ['In the 1630s no Japanese ship could trade or even sail overseas', "Japan's traders once sailed as far as the Philippines and Siam"], no: ["Not banned yet! Japan's own ships still trade overseas"], cargo: ['Silver', 'Copper', 'Lacquerware', 'Pottery'] },
  portugal: { tag: 'Portugal', in: 'Portuguese trader', yes: ['By the 1640s only a few Dutch and Chinese ships were allowed', 'The Portuguese came first, in 1543. Now they are out too'], no: ['Not banned yet! The Portuguese still bring silk and guns'], cargo: ['Chinese silk', 'Guns', 'Clocks', 'Printing press'] },
  england: { tag: 'English', in: 'English trader, going home', no: [''] },
};
// the bans. from: second it starts. ban: who is out from now on. mix: who sails, bad ones and good ones. gap: seconds between ships
export const LAWS = [
  { from: 0, when: 'Late 1580s', say: 'Missionaries must leave Japan', ban: 'mission', bad: ['mission'], good: ['junk', 'portugal', 'spain', 'japan'], gap: 2.7, sail: 13.5 },
  { from: 21, when: 'After 1616', say: 'Spanish ships are shut out', ban: 'spain', bad: ['spain', 'spain', 'mission'], good: ['dutch', 'junk', 'japan', 'portugal'], gap: 2.5, sail: 13 },
  { from: 42, when: '1630s', say: 'No Japanese ship may leave', ban: 'japan', bad: ['japan', 'japan', 'spain', 'mission'], good: ['dutch', 'junk', 'portugal', 'dutch'], gap: 2.25, sail: 12 },
  { from: 61, when: '1640s', say: 'Only Dutch and Chinese may come', ban: 'portugal', bad: ['portugal', 'portugal', 'japan', 'spain', 'mission'], good: ['dutch', 'junk'], gap: 2.0, sail: 11 },
];
const lawAt = t => { let i = 0; while (i + 1 < LAWS.length && t >= LAWS[i + 1].from) i++; return i; };
const lerp = (a, b, k) => a + (b - a) * k, pick = (P, a) => a[Math.floor(P.rnd() * a.length)];
const sizeAt = y => clamp(Math.round((y - 137) / (NEAR - 137) * (SIZES.length - 1)), 0, SIZES.length - 1);
const mixTint = (a, b, k) => { const f = s => Math.round(lerp((a >> s) & 255, (b >> s) & 255, k)) << s; return f(16) | f(8) | f(0); };

export const harbor = {
  id: 'harbor', solo: true, name: 'Last Ship to Nagasaki', quietNames: true, line: 'You guard the harbor while Japan shuts its doors',
  how: [['Arrows', 'Aim the cannon at the water beside a ship'], ['SPACE', 'Fire a warning splash. A banned ship turns back'], ['Watch', 'New bans come. Let every other ship pass']],
  goal: { text: `${NEED} more right than wrong` }, endWord: 'Japan is closed', WHO, LAWS,
  sky: S => { S.time.delayedCall(60, () => paintBack(S)); S.time.delayedCall(160, () => paintFront(S)); loadSprites(S, () => {}); return skyTex(S); },

  picture: pageTex,

  build(P) {
    const S = P.S; paintBack(S); paintFront(S);
    const add = (box, key, x, y, ox = 0, oy = 0, sy = y) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; };
    P.skyN = add(P.floor, 'harbor_sky_n', 0, 0).setAlpha(0); P.sun = add(P.floor, 'harbor_sun', SUN[0], SUN[1], 0.5, 0.5);
    P.gulls = [[332, 74], [345, 69], [356, 78], [196, 70]].map(([x, y], i) => { const g = add(P.floor, 'harbor_gull', x, y, 0.5, 0.5); g.x0 = x; g.y0 = y; g.k = i; return g; });
    add(P.floor, 'harbor_land', 0, 0); P.landN = add(P.floor, 'harbor_land_n', 0, 0).setAlpha(0); P.road = add(P.floor, 'harbor_road_0', SUN[0] - 100, SEA);
    P.glass = S.add.container(0, 0); P.floor.add(P.glass);                                // mirror pictures lie on the water, under every ship
    P.nights = [P.landN];
    const both = (key, sy) => { add(P.actors, key, 0, 0, 0, 0, sy); P.nights.push(add(P.actors, key + '_n', 0, 0, 0, 0, sy + 0.01).setAlpha(0)); };
    both('harbor_isle', 183); both('harbor_wall', WALL); P.lamp = add(P.actors, 'harbor_lamp', 412, WALL + 4, 0.5, 68 / 90, WALL + 0.1); both('harbor_pine', 268);
    P.gunShade = S.add.graphics(); P.gunShade.sy = WALL + 0.2; P.gunShade.fillStyle(0x120c2c, 0.5); [[250, 256, 40], [244, 258, 32], [232, 264, 20]].forEach(([x, y, w]) => P.gunShade.fillEllipse(x, y, w * 2, 8)); P.actors.add(P.gunShade);
    P.ring = add(P.fx, 'harbor_aim', 250, 176, 0.5, 0.5); P.nameTag = P.text(0, 0, '', 12, CREAM); P.nameTag.setVisible(false).setStroke('#120a18', 4); P.fx.add(P.nameTag); P.ball = add(P.fx, 'harbor_ball_0', 0, 0, 0.5, 0.5).setVisible(false);
    // the notice board shows every ship that is banned right now
    P.board = S.add.container(3, 193); P.board.sy = 259; P.actors.add(P.board); P.board.add(add(P.board, 'harbor_board', 0, 0)); P.slots = [];
    const boardText = P.text(76, 9, 'Turn these back', 11, '#ffe6b0'); P.board.add(boardText);
    Object.assign(P, { ships: [], shots: [], law: -1, right: 0, wrong: 0, aim: [250, 176], av: [0, 0], cool: 0, next: 0.6, yaw: 0, kick: 0, dark: 0, bag: [], lastBad: 0, seen: {}, note: 0, burst: 0 });
    P.me.x = 173; P.me.y = 258; P.me.dir = 6; P.passText.setText(`0/${NEED}`);
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.gun = add(P.actors, 'harbor_gun', CANNON[0], CANNON[1], 0, 0, 258); P.gun.setFrame('g8'); });
  },

  // ---------- bans ----------
  ban(P, i) {
    const L = LAWS[i], S = P.S; P.law = i; P.lawT = P.t; P.note = 0; P.bag = [];
    // a ship that is nearly through when the ban comes slips past, and nobody is blamed
    for (const s of P.ships) if (s.who === L.ban && s.st === 'sail' && s.k > 0.72) s.free = true;
    if (P.gun) { const k = `${L.ban}_0_1`, x = 25 + i * 36, c = S.add.container(Math.round(x), 36), im = S.add.image(0, 0, 'harbor_ships', k), name = P.text(0, 22, WHO[L.ban].tag, 11, '#fff0d0'), cross = S.add.image(13, -13, 'harbor_x'); c.add([im, name, cross]); P.board.add(c); c.setScale(2.4).setAlpha(0); P.tween({ targets: c, scale: 1, alpha: 1, delay: i ? 250 : 0, duration: 240, ease: 'Quad.easeIn', onComplete: () => { if (!P.dead) { sfx.play('hit'); P.shake(0.1); } } }); P.slots.push(c); }
    if (i) { P.shout('New ban!', GOLD, 66); sfx.play('drum'); }
  },
  banned(P, who) { for (let i = 0; i <= P.law; i++) if (LAWS[i].ban === who) return true; return false; },
  words(P) { const L = LAWS[P.law]; return `${L.when}: ${L.say}`; },

  // ---------- ships ----------
  // three banned and four welcome ships in every seven, shuffled
  choose(P) {
    const L = LAWS[P.law]; if (!P.bag.length) { P.bag = [1, 1, 1, 0, 0, 0, 0]; for (let i = 6; i > 0; i--) { const j = Math.floor(P.rnd() * (i + 1)); [P.bag[i], P.bag[j]] = [P.bag[j], P.bag[i]]; } if (P.t - P.lawT < 3) { P.bag.splice(P.bag.indexOf(1), 1); P.bag.unshift(1); } }
    const bad = P.bag.shift(), pool = bad ? L.bad : L.good; if (P.t - P.lawT < 3 && bad) return L.ban;
    let who = pick(P, pool); if (who === P.lastWho) who = pick(P, pool); P.lastWho = who; return who;
  },
  sail(P, who, quick = 1, at = 0) {
    const S = P.S, L = LAWS[P.law], out = who === 'japan', side = P.side = -(P.side || (P.rnd() < 0.5 ? 1 : -1)), y1 = 184 + P.rnd() * 20, end = [side < 0 ? 14 : 466, y1], start = [clamp(MOUTH[0] + (at || this.gapAt(P)), 130, 380), 138 + P.rnd() * 3];
    // the way in swings wide to the other side first, so a ship shows its flank and crosses the sun
    const mid = [at ? clamp(start[0] - side * 50, 50, 430) : clamp(240 - side * (60 + P.rnd() * 110), 60, 420), 158 + P.rnd() * 14], pts = out ? [[side < 0 ? -40 : 520, y1], mid, start] : [start, mid, [side < 0 ? -50 : 530, y1]];
    const s = { who, pts, k: 0, T: L.sail * quick * (0.92 + P.rnd() * 0.16), out, end, st: 'sail', x: pts[0][0], y: pts[0][1], vx: 0, vy: 0, a: 0, bob: P.rnd() * 6, id: (P.count = (P.count || 0) + 1) };
    s.mirror = S.add.image(0, 0, 'harbor_mirror', `${who}_0_0`).setAlpha(0.4); P.glass.add(s.mirror); s.im = S.add.image(0, 0, 'harbor_ships', `${who}_0_0`); s.im.sy = s.y; P.actors.add(s.im); s.lamp = S.add.image(0, 0, 'harbor_glow').setBlendMode('ADD').setAlpha(0); s.lamp.sy = s.y + 0.1; P.actors.add(s.lamp); P.ships.push(s); return s;
  },
  // where to come in: of a few spots in the mouth of the bay, the one with the most open water around it
  gapAt(P) { let best = 0, room = -1; for (let i = 0; i < 5; i++) { const o = (P.rnd() - 0.5) * 170, r = Math.min(999, ...P.ships.filter(s => s.y < 172).map(s => Math.abs(s.x - MOUTH[0] - o))); if (r > room) { room = r; best = o; } } return best; },
  way(s, k) { const [a, b, c] = s.pts, q = 1 - k; return [q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]]; },
  len: s => SIZES[sizeAt(s.y)],
  steer(P, s, dt) {
    const x0 = s.x, y0 = s.y;
    if (s.st === 'sail') {
      s.k += dt / s.T; [s.x, s.y] = this.way(s, s.k); if (dt > 0) { s.vx = (s.x - x0) / dt; s.vy = (s.y - y0) / dt; }
      if (s.who === 'england' && s.k > 0.34) { s.st = 'home'; P.float(s.x, s.y - 44, 'Not worth the risk!', CREAM, 13); this.say(P, 'The English gave up: trading here was too risky', CREAM); }
      // through: inbound past the harbor edge, outbound out of the bay
      if (s.out ? s.k >= 0.97 : (s.end[0] < 240 ? s.x < 14 : s.x > 466)) this.through(P, s);
    } else {                                                                              // turned around: it swings about and runs for where it came from
      const to = s.out ? s.pts[0] : [MOUTH[0], 134], dx = to[0] - s.x, dy = to[1] - s.y, d = Math.hypot(dx, dy) || 1, v = (s.out ? 62 : 26 + this.len(s) * 0.42), g = 1 - Math.exp(-2.3 * dt);
      s.vx += (dx / d * v - s.vx) * g; s.vy += (dy / d * v * 0.8 - s.vy) * g; s.x += s.vx * dt; s.y = clamp(s.y + s.vy * dt, 134, 210); if (d < 9 || s.x < -60 || s.x > 540) s.gone = true;
    }
  },
  through(P, s) {
    s.st = 'past'; const bad = this.banned(P, s.who) && !s.free, x = clamp(s.x, 46, 434), y = s.y - 36;
    if (!bad) { P.me.score += 5; P.float(x, y, s.free ? 'Just in time' : '+5 ' + pick(P, WHO[s.who].cargo), CREAM, 13); sfx.play('pickup'); s.gone = s.out; return; }
    P.wrong++; P.me.streak = 0; P.me.score = Math.max(0, P.me.score - 5); s.gone = s.out; sfx.play('bad'); P.float(x, y, s.out ? 'It got out!' : 'It got in!', BAD, 16); this.say(P, this.why(P, s.who, 'yes'), BAD); this.tally(P);
  },
  why(P, who, k) { const a = WHO[who][k] || ['']; const n = P.seen[who + k] || 0; P.seen[who + k] = n + 1; const w = who === 'mission' && k === 'yes' ? a[Math.min(P.law >= 2 ? 3 : P.law >= 1 ? 2 : 1, n + (P.law >= 1 ? 1 : 0))] : a[n % a.length]; return w; },
  tally(P) { const n = P.right - P.wrong; P.passText.setText(`${Math.max(0, n)}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true }); },
  say(P, s, col) { P.note = P.t + 3.4; P.noteS = s; P.noteC = col; if (col === BAD) P.remember(s); },

  // ---------- the cannon ----------
  act(P) {
    if (P.t < 0 || P.cool > 0 || !P.gun || P.phase !== 'play') return;
    const i = clamp(Math.round(P.yaw / 5) + 8, 0, 16), [mx, my] = MUZZLE[i], x = CANNON[0] + mx, y = CANNON[1] + my;
    P.cool = RELOAD; P.kick = 1; P.shots.push({ x0: x, y0: y, x: P.aim[0], y: P.aim[1], t: 0 }); sfx.play('boom'); P.shake(0.07); P.me.z = 5;
    const d = Math.sign(P.yaw) || 1; for (let q = 0; q < 9; q++) P.puff(x + d * q * 0.8, y - q * 0.8, q % 2 ? 0xffdcc0 : 0xb890a8, 1, 26, 'pt_puff', 0.8, -14); P.puff(x, y, 0xffd070, 6, 70, 'pt_px', 0.25, 0);
  },
  land(P, b) {
    const S = P.S, im = S.add.image(b.x, b.y, 'harbor_splash_0').setOrigin(0.5, 54 / 64); im.sy = b.y + 0.5; P.actors.add(im); (P.splashes = P.splashes || []).push({ im, t: 0 }); sfx.play('whoosh');
    // the ship nearest the splash feels warned. The reach is wider than it looks.
    const best = this.front(P.ships.filter(s => s.st === 'sail' && s.who !== 'england'), s => { const L = this.len(s); return Math.hypot((b.x - s.x) / (L * 0.5 + 14), (b.y - s.y) / (9 + L * 0.11)); });
    if (!best) return; const s = best, me = P.me; s.st = 'home'; const x = clamp(s.x, 60, 420), y = s.y - this.len(s) * 0.7 - 8;
    if (this.banned(P, s.who)) { P.right++; me.streak++; const pts = 20 + Math.min(20, (me.streak - 1) * 4); me.score += pts; P.float(x, y, me.streak > 2 ? `+${pts}  ${me.streak} in a row` : `+${pts} Turned back`, GOOD, 15); sfx.play('ok'); this.say(P, this.why(P, s.who, 'yes'), GOOD); }
    else { P.wrong++; me.streak = 0; me.score = Math.max(0, me.score - 10); P.float(x, y, '-10 That one was welcome!', BAD, 15); sfx.play('bad'); this.say(P, this.why(P, s.who, 'no'), BAD); }
    this.tally(P);
  },
  // the ship the ring is on: the plank names it
  looking(P) { return this.front(P.ships.filter(s => s.st !== 'past'), s => { const L = this.len(s); return Math.hypot((P.aim[0] - s.x) / (L * 0.55 + 16), (P.aim[1] - s.y + L * 0.2) / (14 + L * 0.35)); }); },
  // of the ships in reach (far(s) under 1): the one in front if the ring is right on it, or else the nearest. So the name always fits the ship you see.
  front(ships, far) { let best = null, bd = 1; for (const s of ships) { const d = far(s); if (d >= 1) continue; const on = d < 0.65, had = bd < 0.65; if (!best || (on && had ? s.y > best.y : d < bd)) { best = s; bd = d; } } return best; },

  // ---------- every frame ----------
  step(P, dt) {
    if (!P.gun) { P.t = Math.min(P.t, 0.01); return; }                                    // the pictures are still on their way: hold the clock
    const i = lawAt(P.t); if (i !== P.law) this.ban(P, i);
    const left = TIME - P.t; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 14 ? 0xff6a5a : 0xffd75e);
    if (P.t >= P.next && P.t < LAST) { const e = P.law === 1 && !P.english && P.t - P.lawT > 6; if (e) P.english = true; this.sail(P, e ? 'england' : this.choose(P)); P.next = P.t + LAWS[P.law].gap * (0.85 + P.rnd() * 0.3); }
    // the last ships all come at once, out of the dark
    if (P.t >= LAST && !P.rush) { P.rush = true; P.shout('The last ships!', GOLD, 66); sfx.play('alarm'); P.burst = 6; P.next = P.t; P.bag = [1, 0, 1, 0, 0, 1]; }
    if (P.rush && P.burst > 0 && P.t >= P.next) { P.burst--; const bad = P.bag.shift(), who = bad ? pick(P, ['portugal', 'spain', 'mission', 'portugal']) : pick(P, ['dutch', 'junk']); this.sail(P, who, 0.9, [-110, 105, -20, 60, -65, 120][P.burst]); P.next = P.t + 0.85; }
    if (P.cool > 0) P.cool -= dt;
    for (const s of P.ships) { if (s.st === 'past') { s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < -70 || s.x > 550) s.gone = true; } else this.steer(P, s, dt); }
    for (let k = P.shots.length - 1; k >= 0; k--) { const b = P.shots[k]; b.t += dt; if (b.t >= FLY) { P.shots.splice(k, 1); this.land(P, b); } }
    for (let k = P.ships.length - 1; k >= 0; k--) { const s = P.ships[k]; if (s.gone) { s.im.destroy(); s.mirror.destroy(); s.lamp.destroy(); P.ships.splice(k, 1); } }
    // the plank: a new ban first, then the ship you look at. What just happened gets its line, unless a ban is being read out.
    const law = this.words(P), s = this.looking(P), fresh = P.t - P.lawT < 3.6;
    if (P.note > P.t && !(fresh && P.law)) P.ask(law, P.noteS, P.noteC); else if (fresh) P.ask('Turn them back from now on', law, GOLD); else if (s) P.ask(law, WHO[s.who].in, CREAM, true); else P.ask(law, 'Aim at a ship to see who it is', '#c9b8ff', true);
  },
  move(P, p, dt) { p.x = 173; p.y = 258; p.dir = 6; p.z = Math.max(0, (p.z || 0) - dt * 26); const k = 1 - Math.exp(-16 * dt), a = P.aim, v = P.av; v[0] += (p.ix * AIM - v[0]) * k; v[1] += (p.iy * AIM * 0.62 - v[1]) * k; a[0] = clamp(a[0] + v[0] * dt, BOX[0], BOX[1]); a[1] = clamp(a[1] + v[1] * dt, BOX[2], BOX[3]); },
  mine() {}, bot() {},

  draw(P, dt) {
    if (P.me.chip.x !== 420) { P.me.chip.x = 420; P.me.sh.setAlpha(0.5); if (P.me.mark) P.me.mark.setVisible(false).setAlpha(0); P.me.tag.setAlpha(0); }      // the score sits clear of the cannon
    const T = P.t + 9, sunk = clamp((P.t - 4) / 62, 0, 1); P.dark += (clamp((P.t - 34) / 36, 0, 1) - P.dark) * Math.min(1, dt * 3); const n = P.dark;
    P.sun.y = Math.round(SUN[1] + sunk * 66); P.sun.setAlpha(1 - clamp((n - 0.75) * 4, 0, 1)); P.skyN.setAlpha(n); P.nights.forEach(q => q.setAlpha(n)); P.road.setTexture('harbor_road_' + Math.floor(T * 3.2) % 3).setAlpha(1 - n * 0.92);
    for (const g of P.gulls) { g.x = Math.round((g.x0 + T * (5 + g.k)) % 520 - 20); g.y = Math.round(g.y0 + Math.sin(T * 1.4 + g.k * 2) * 3); g.setAlpha(1 - n); }
    P.lamp.setAlpha(0.92 + Math.sin(T * 9) * 0.05);
    const tint = mixTint(0xffffff, 0xb8bcec, n);
    for (const s of P.ships) {
      const h0 = Math.atan2(-s.vy * 2.4, Math.abs(s.vx) + 0.01) * 57.3, h = clamp(Math.round(h0 / 30) * 30, -90, 90), key = `${s.who}_${h}_${sizeAt(s.y)}`, a = SHIPS[key], flip = s.vx < 0; if (!a) continue;
      const y = Math.round(s.y + Math.sin(T * 1.7 + s.bob) * (s.y > 165 ? 1 : 0.5)), x = Math.round(s.x), ox = flip ? 1 - a[4] / a[2] : a[4] / a[2], fade = clamp((s.y - 134) / 4, 0, 1) * (s.st === 'home' && !s.out ? clamp((s.y - 134) / 5, 0, 1) : 1);
      s.im.setFrame(key).setFlipX(flip).setOrigin(ox, a[5] / a[3]).setPosition(x, y).setTint(tint).setAlpha(fade); s.im.sy = s.y; s.mirror.setFrame(key).setFlipX(flip).setOrigin(ox, 0).setPosition(x, y).setTint(tint).setAlpha(0.42 * fade);
      const L = this.len(s); s.lamp.setPosition(x - Math.round((flip ? -1 : 1) * L * 0.42 * Math.cos(h / 57.3)), y - Math.round(L * 0.24)).setAlpha(n * 0.9 * fade); s.lamp.sy = s.y + 0.1;
      if (Math.random() < dt * (3 + L * 0.06) && fade === 1) { const v = Math.hypot(s.vx, s.vy) || 1; P.puff(x - s.vx / v * L * 0.45 + (Math.random() - 0.5) * 8, y, n > 0.6 ? 0xa8a8e0 : 0xffdcc0, 1, 7, 'pt_px', 0.9, 0); }
    }
    // the cannon follows the ring, and jumps back when it fires
    const want = clamp((P.aim[0] - 250) / 210 * 44, -40, 40); P.yaw += (want - P.yaw) * Math.min(1, dt * 14); P.kick = Math.max(0, P.kick - dt * 4.5);
    if (P.gun) P.gun.setFrame('g' + clamp(Math.round(P.yaw / 5) + 8, 0, 16)).setPosition(CANNON[0], CANNON[1] + Math.round(P.kick * 5)).setTint(mixTint(0xffffff, 0xa0a4d8, n));
    P.me.img.setTint(mixTint(0xffffff, 0xb0b4e0, n));
    P.ring.setPosition(Math.round(P.aim[0]), Math.round(P.aim[1])).setAlpha(P.cool > 0 ? 0.45 : 0.95).setVisible(P.phase === 'play');
    const on = P.gun && P.phase === 'play' && this.looking(P); P.nameTag.setVisible(!!on); if (on) P.nameTag.setText(WHO[on.who].tag).setPosition(clamp(Math.round(on.x), 30, 450), Math.round(on.y - this.len(on) * 0.86 - 7));
    const b = P.shots[P.shots.length - 1]; P.ball.setVisible(!!b); if (b) { const k = clamp(b.t / FLY, 0, 1); P.ball.setTexture('harbor_ball_' + Math.min(2, Math.floor(k * 3))).setPosition(Math.round(lerp(b.x0, b.x, k)), Math.round(lerp(b.y0, b.y, k) - Math.sin(k * Math.PI) * 34)); }
    P.splashes = (P.splashes || []).filter(q => { q.t += dt; const f = Math.floor(q.t / 0.085); if (f > 7) { q.im.destroy(); return false; } q.im.setTexture('harbor_splash_' + f).setTint(tint); return true; });
  },

  over(P) { return P.t >= TIME + 6 || (P.rush && !P.burst && P.t > LAST + 5 && !P.ships.some(s => s.st === 'sail')); },
  passed(P) { return P.right - P.wrong >= NEED; },
  stars(P) { return P.wrong <= 1 ? 3 : P.wrong <= 3 ? 2 : 1; },
};
