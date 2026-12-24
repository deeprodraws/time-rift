// Air Mail (chapter 17), for one player. About 1910, a small open plane goes round and round
// four young countries. The letter at the top holds a fact: drop the mail sack on the land
// the fact is about. The sack falls straight down onto the ring under the plane.
//
// A new fact comes with the right sign glowing (points, but no pass mark), and comes back
// later without the glow (teach.js deals them). The world is a ring: P.cam and me.wx only
// ever grow or shrink, and near() finds the shortest way round to anything.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { plate } from './art.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { heroKey } from '../../core/skin.js';
import { titleTex, paintAll, cardTex, Rows, BITES, LANDS, F, FOOT, LANE, PITCH, LOOP, HALF, PW, PH, SEAT } from './airmail-art.js';

const TIME = 110, NEED = 6;                                  // seconds, letters to deliver without the glow
const FAST = 220, DRIFT = 34, CLIMB = 92, LOW = 152, HIGH = 88;          // flying: with an arrow, without one, up and down, and how low and high
const FALL = 128, PERFECT = 15;                             // how fast a sack sinks; how near the middle of the mat is perfect
const GEESE = [27, 58], WARN = 2.8, GOOSE_V = 150;            // when a flock comes, how long before that it is heard
const NAMED = LANDS.map(n => (n === 'United States' ? 'the ' : '') + n);     // as said in a sentence
const RED = '#b02a2a', GREEN = '#1f6b3a', BLUE = '#33518a';
const near = d => { d %= LOOP; return d > LOOP / 2 ? d - LOOP : d < -LOOP / 2 ? d + LOOP : d; };
const over = wx => { const n = Math.round(wx / PITCH), u = wx - n * PITCH; return Math.abs(u) < HALF + 5 ? { land: ((n % 4) + 4) % 4, u } : { land: -1, u }; };
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// who and what lives on each land: [picture, place on the land, how near, how it moves]
const HERDS = [
  [['moose', -104, 224, 'graze'], ['moose', 118, 215, 'graze']],
  [['cow', 96, 214, 'graze'], ['cow', 122, 224, 'graze'], ['cow', -100, 218, 'graze']],
  [['sheep', 92, 212, 'graze'], ['sheep', 112, 220, 'graze'], ['sheep', -92, 221, 'graze'], ['sheep', -116, 213, 'graze'], ['sheep', 134, 211, 'graze']],
  [['roo', -140, 222, 'hop'], ['roo', -92, 213, 'hop'], ['roo', 104, 229, 'hop'], ['sheep', 92, 211, 'graze'], ['sheep', 134, 213, 'graze']],
];
const STAND = [[-54, 209], [49, 206], [70, 214]];
// smoke: [land, place, height on the screen, how deep in the picture, size]
const SMOKE = [[0, -89, 131, 165, 0.8], [0, 109, 134, 165, 0.8], [1, 66, 86, 133, 1.3], [1, 88, 82, 133, 1.4], [1, 112, 89, 133, 1.3], [1, 110, 128, 165, 0.7], [2, 106, 138, 165, 0.7], [3, -88, 109, 133, 0.5]];
const LAMPS = [[0, -100, 154, 165], [0, 100, 155, 165], [1, 87, 121, 133], [1, 100, 150, 165], [1, -108, 134, 165], [2, -98, 152, 165], [2, 98, 155, 165], [3, -104, 154, 165], [3, 68, 141, 148], [3, 42, 141, 148]];
const GEESE_V = [[0, 0], [-24, -11], [-25, 10], [-49, -21], [-50, 19]];

export const airmail = {
  id: 'airmail', solo: true, name: 'Air Mail', line: 'Drop each letter on the land it tells about',
  how: [['Arrows', 'Fly left, right, up and down'], ['SPACE', 'Drop the mail sack onto the ring below you']],
  goal: { text: `${NEED} letters right with no glowing sign to help` },
  endWord: 'Home!',
  // the lands are painted one after another behind the first page, so the start does not stutter
  sky: S => { BITES.forEach((f, i) => S.time.delayedCall(90 + i * 45, () => f(S))); return titleTex(S); },
  picture: (S, i) => cardTex(S, [0, 1, 3, 2][i]),

  build(P) {
    const S = P.S; paintAll(S); P.sky.setTexture('air_sky0');
    const put = (key, sy, ox = 0.5, oy = 1) => { const i = S.add.image(0, 0, key).setOrigin(ox, oy); i.sy = sy; P.actors.add(i); return i; };
    P.skies = [1, 2].map(i => { const s = S.add.image(0, 0, 'air_sky' + i).setOrigin(0).setAlpha(0); P.floor.add(s); return s; });
    P.puffs = [[40, 60, 0.2, 2], [190, 78, 0.32, 0], [330, 56, 0.24, 1], [470, 84, 0.4, 0], [560, 66, 0.28, 2], [120, 92, 0.46, 1]].map(([x, y, f, k]) => { const im = S.add.image(0, y, 'air_cloud' + k).setAlpha(0.9); P.floor.add(im); return { im, x, f }; });
    P.floor.add(P.rows = new Rows(S));
    // rows of scenery, and everything that lives there. A thing is { im, wx, y, f }
    P.things = []; const thing = (im, wx, y, deep = y, o = {}) => { const t = { im, wx, y, f: F(deep), ...o }; P.things.push(t); return t; };
    P.signs4 = []; P.folk = []; P.herd = []; P.smoke = []; P.lamps = [];
    for (let i = 0; i < 4; i++) {
      const at = i * PITCH;
      FOOT.forEach((y, k) => { const im = put(`air_r${i}_${k}`, y, 0.5, 0); thing(im, at, y - im.height + 5, y, { wide: 320 }); });
      const glow = put('air_glow', 238.8, 0.5, 0.5).setBlendMode('ADD').setVisible(false), board = put('air_sign0', 239), name = P.text(0, 0, LANDS[i], 17, INK), arrow = put('pt_arrow', 940).setScale(1.5).setVisible(false); name.sy = 239.1; P.actors.add(name);
      P.signs4.push({ glow, board, name, arrow, t: thing(glow, at, 226, 239) }); thing(board, at, 249, 239); thing(name, at, 228, 239);
      STAND.forEach(([u, y], k) => { const im = put(`air_p${i}_${k}`, y), wave = put('pt_px', y + 0.1, 0.5, 0.5).setVisible(false); P.folk.push({ land: i, im, wave, u, y, k, t: thing(im, at + u, y), w: thing(wave, at + u, y) }); });
      HERDS[i].forEach(([key, u, y, how], k) => { const im = put(`air_${key}0`, y); P.herd.push({ land: i, key, how, u, y, im, d: k % 2 ? 1 : -1, n: k, t: thing(im, at + u, y) }); });
    }
    // smoke from chimneys, and lamps that come on in the evening
    const puff = (sy, s) => [0, 1, 2, 3].map(() => { const im = put('pt_puff', sy, 0.5, 0.5); im.big = s; return im; });
    SMOKE.forEach(([i, u, y, deep, s]) => P.smoke.push({ wx: i * PITCH + u, y, f: F(deep), s, list: puff(deep - 0.1, s), tint: 0xe8e4ee }));
    LAMPS.forEach(([i, u, y, deep]) => { const im = put('air_glow', deep + 0.3, 0.5, 0.5).setBlendMode('ADD').setScale(0.2, 0.34).setAlpha(0); P.lamps.push(im); thing(im, i * PITCH + u, y, deep); });
    P.mills = [[1, -150, 130, 186, 1], [3, -64, 106, 133, 0.55]].map(([i, u, y, deep, s]) => { const im = put('air_wheel', deep + 0.2, 0.5, 0.5).setScale(s); thing(im, i * PITCH + u, y, deep); return im; });
    // two trains
    P.trains = [0, 1].map(i => { const y = i ? 154 : 155, cars = ['air_loco', 'air_car' + i, 'air_car1', 'air_car2'].map(k => put(k, y)); const s = { wx: 0, y: y - 21, f: F(y), s: 1, list: puff(y - 0.1, 1), tint: 0xffffff, trail: 1 }; P.smoke.push(s); return { i, y, cars, t: cars.map(c => thing(c, 0, y)), smoke: s, d: i ? -1 : 1 }; });
    // the sea
    P.ships = [[240, 178, 1], [1200, 152, 0.7], [748, 226, 1]].map(([wx, y, s], k) => { const im = put(k === 2 ? 'air_whale' : 'air_ship', y).setScale(s); return { im, wx, y, t: thing(im, wx, y), k }; });
    P.spout = put('air_spout', 226.1); thing(P.spout, 737, 213, 226); P.ships.slice(0, 2).forEach((s, k) => { s.smoke = { wx: s.wx, y: s.y - 33 * [1, 0.7][k], f: F(s.y), s: 0.9, list: puff(s.y - 0.1, 0.9), tint: 0x8a8498 }; P.smoke.push(s.smoke); });
    [[1672, 164, 0], [1700, 204, 1], [1652, 224, 1]].forEach(([wx, y, k]) => thing(put('air_ice' + k, y), wx, y));
    P.gulls = [0, 1, 2, 3, 4, 5].map(k => { const im = put('air_gull0', 230, 0.5, 0.5); return { im, k, t: thing(im, 0, 0, 190) }; });
    P.glints = Array.from({ length: 22 }, (_, k) => { const im = put('pt_px', 112, 0.5, 0.5).setScale(2 + k % 3, 0.5); return { im, k, t: thing(im, 240 + (k % 4) * PITCH + (P.rnd() - 0.5) * 84, 122 + P.rnd() * 140) }; }); P.glints.forEach(g => { g.t.f = F(g.t.y); });
    P.shades = [0, 1, 2].map(k => { const im = put('air_shade', 239, 0.5, 0.5); return { im, k, t: thing(im, 0, [146, 188, 222][k], undefined, { wide: 90 }) }; });
    // evening light lies over the land but not over the plane
    P.dusk = S.add.rectangle(0, 0, 480, 270, 0xffffff).setOrigin(0).setBlendMode('MULTIPLY'); P.dusk.sy = 900; P.actors.add(P.dusk);
    // the ring on the ground, the sack, the plane
    P.shade = put('air_wing_shade', 204, 0.5, 0.5); P.ring = put('air_ring', 210, 0.5, 0.5); P.dots = [0, 1, 2, 3].map(() => put('pt_px', 950, 0.5, 0.5).setAlpha(0.7));
    P.splash = put('air_splash', 211).setVisible(false); P.chute = put('air_chute', 951, 0.5, 1).setVisible(false); P.sackIm = put('air_sack', 952, 0.5, 0.5).setVisible(false);
    const key = heroKey(S, P.me.cls, P.me.tone), sheet = sheetFor(S, key), img = (k, x, y) => S.add.image(x - PW / 2, y - PH / 2, k);
    P.pilot = img(sheet || key, SEAT[0], SEAT[1]).setOrigin(0.5, 1); if (sheet) P.pilot.setFrame(heroFrame(0, 0)); const fh = P.pilot.frame.height; P.pilot.setCrop(0, 0, P.pilot.frame.width, fh - 11).setY(P.pilot.y + 10);
    P.scarf = img('air_scarf0', SEAT[0] - 5, SEAT[1] - 9).setOrigin(1, 0.5); P.nose = img('air_plane_b0', PW / 2, PH / 2); P.hang = img('air_sack', 41, 58);
    P.plane = S.add.container(0, 0, [img('air_plane_a', PW / 2, PH / 2), P.hang, P.scarf, P.pilot, P.nose]); P.plane.sy = 1000; P.actors.add(P.plane);
    P.flock = GEESE_V.map(() => put('air_goose0', 960, 0.5, 0.5).setVisible(false)); P.honk = S.add.container(0, 0, [S.add.image(0, 0, plate(S, 62, 14, 'gold')), P.text(0, -1, 'Geese!', 14, INK)]).setVisible(false); P.hud.add(P.honk);
    this.desk(P);
    // two facts from each land
    const pickd = P.facts.cats.flatMap(c => mix(c.items.filter(q => !q.grim), P.rnd).slice(0, 2).map(q => ({ ...q, land: LANDS.indexOf(c.name) })));
    P.deck = new Deck(pickd, P.rnd, 8);
    Object.assign(P, { mode: 'wait', sack: null, right: 0, wrong: 0, run: 0, seen: 0, happy: -1, happyT: 0, flocks: GEESE.map(t => ({ t: t + P.rnd() * 3 })), roll: 0, nextAt: 0, album: 0 });
    Object.assign(P.me, { wx: 1440 + 214, y: 146, hidden: true, face: 1, turn: 1, x: 240 }); P.cam = P.me.wx; P.passText.setText(`0/${NEED}`);
    this.view(P, 0);
  },

  // the letter with its stamp, the strip with the reason, the signposts at both edges
  desk(P) {
    const S = P.S; P.plank.list[0].setTexture('air_letter'); P.plankS.setX(-18); P.plankB.setX(-18);
    P.stamp = S.add.image(134, 21, 'air_stamp0_0').setVisible(false); P.back = S.add.container(127, 20, [S.add.image(0, 0, 'air_return'), P.text(0, -1, 'Return\nto sender', 12, '#c02a2a').setLineSpacing(-5)]).setAngle(-7).setVisible(false); P.plank.add([P.stamp, P.back]);
    P.noteT = P.text(0, 0, '', 14, INK); P.noteB = S.add.rectangle(-149, 0, 4, 28, 0x1f6b3a); P.note = S.add.container(240, 61, [S.add.image(0, 0, 'air_note'), P.noteB, P.noteT]).setVisible(false); P.hud.addAt(P.note, 0);
    P.ways = [-1, 1].map(d => { const t = P.text(0, -1, '', 13, CREAM), a = S.add.image(0, 0, plate(S, 98, 14, 'dark')), b = S.add.image(0, 0, plate(S, 98, 14, 'gold')).setVisible(false), c = S.add.container(d < 0 ? 53 : 427, 261, [a, b, t]); P.hud.add(c); return { d, t, a, b, c }; });
  },
  letter(P, small, big, col) { P.said = null; P.ask(small, big, INK, true); P.plankS.setColor(col); P.fit(P.plankS, 252, 18, 15); P.fit(P.plankB, 252, 25, 18); P.plankB.setY(28); P.small = small; },
  line2(P, s, col) { if (P.small === s) return; P.small = s; P.plankS.setText(s).setColor(col); P.fit(P.plankS, 252, 18, 15); },

  next(P) {
    P.mail = P.deck.next(); P.hint = P.mail.hint; P.mode = 'fly'; P.seen++; P.stamp.setVisible(false); P.back.setVisible(false); P.asked = P.t;
    this.letter(P, P.hint ? 'New letter! Fly to the glowing sign' : 'Which land is this about?', P.mail.item.t, P.hint ? '#a8560c' : BLUE); sfx.play('talk');
  },
  act(P) {
    if (P.mode !== 'fly' || P.sack || P.roll > 0) return;
    P.sack = { wx: P.me.wx, y: P.me.y + 28, t: 0 }; P.mode = 'mail'; P.hang.setVisible(false); sfx.play('whoosh');
  },

  step(P, dt) {
    const me = P.me; P.bar.scaleX = clamp(1 - P.t / TIME, 0, 1); P.bar.setFillStyle(P.t > TIME - 15 ? 0xff6a5a : 0xffd75e);
    if ((P.mode === 'wait' || P.mode === 'read') && P.t >= P.nextAt) this.next(P);
    if (P.note.visible && P.t > P.noteTill) P.note.setVisible(false);
    if (P.sack) { const s = P.sack; s.t += dt; s.y += (s.t < 0.14 ? 190 : FALL) * dt; if (s.y >= LANE - 5) { P.sack = null; this.landed(P, s); } }
    const o = over(me.wx);
    if (P.mode === 'fly') {
      const here = o.land < 0 ? 'the sea' : NAMED[o.land];
      if (P.hint) this.line2(P, o.land === P.mail.item.land ? `This is ${here}! Press SPACE to drop it` : 'New letter! Fly to the glowing sign', '#a8560c');
      else this.line2(P, P.t - P.asked < 0.9 ? 'Which land is this about?' : `Drop it here?  Below you: ${here}`, BLUE);
    }
    this.geese(P, dt);
  },

  landed(P, s) {
    const me = P.me, o = over(s.wx), S = P.S;
    if (o.land < 0) { P.wet = { wx: s.wx, t: P.t }; P.mode = 'fly'; P.hang.setVisible(true); sfx.play('pulse'); P.float(clamp(this.sx(P, s.wx), 60, 420), LANE - 18, 'Splash! Try again', CREAM, 14); return; }
    const it = P.mail.item, ok = o.land === it.land, x = this.sx(P, s.wx); P.mode = 'read'; P.deck.answer(ok);
    this.why(P, it.why); P.noteB.setFillStyle(ok ? 0x1f8f42 : 0xc02a2a); P.note.setVisible(true);
    if (ok) {
      P.run++; P.right++; const fine = P.run >= 6 ? 2 : P.run >= 3 ? 1 : 0, bull = Math.abs(o.u) < PERFECT, got = 20 + fine * 10 + (bull ? 10 : 0); me.score += got; if (!P.hint) me.pts++;
      P.passText.setText(`${me.pts}/${NEED}`); if (!P.hint && me.pts === NEED) { sfx.play('treasure'); P.shout('Round passed!', GOLD, 106, 14); }
      this.line2(P, P.hint ? `Yes, ${NAMED[it.land]}! It will be back with no glow` : `Yes, ${NAMED[it.land]}!`, GREEN); sfx.play('ok');
      P.stamp.setTexture(`air_stamp${it.land}_${fine}`).setVisible(true).setScale(2.6).setAngle(-16).setAlpha(0.2); P.tween({ targets: P.stamp, scale: 1, angle: 4, alpha: 1, duration: 190, ease: 'Quad.easeIn', onComplete: () => { if (!P.dead) sfx.play('drum'); } });
      if (P.album < 22) { const n = P.album++, a = S.add.image(n < 10 ? 28 + (n % 5) * 13 : 402 + (n % 6 + 2) % 6 * 13, 26 + (n < 10 ? Math.floor(n / 5) : Math.floor((n - 10) / 6)) * 15, `air_mini${it.land}_${fine}`).setScale(0); P.hud.add(a); P.tween({ targets: a, scale: 1, delay: 500, duration: 240, ease: 'Back.easeOut' }); }
      if (P.run === 3) P.float(240, 100, '3 in a row: silver stamps!', '#e4ecf8', 14); if (P.run === 6) P.float(240, 100, '6 in a row: gold stamps!', GOLD, 14);
      P.float(clamp(x, 40, 440), LANE - 44, bull ? `Perfect! +${got}` : `+${got}`, GOLD, 15); P.puff(x, LANE - 4, 0xffd75e, 9, 70, 'pt_star', 0.7, 60); P.happy = it.land; P.happyT = P.t + 2.6; P.nextAt = P.t + 1.1; P.noteTill = P.t + 4.2; P.gift = { wx: s.wx, till: P.t + 2.4 };
    } else {
      P.run = 0; P.wrong++; P.remember(it.why); sfx.play('bad'); this.line2(P, `No, this was for ${NAMED[it.land]}`, RED);
      P.back.setVisible(true).setScale(2); P.tween({ targets: P.back, scale: 1, duration: 170, ease: 'Quad.easeIn' }); P.nextAt = P.t + 2.1; P.noteTill = P.t + 5.2; P.ret = { wx: s.wx, t: 0 };
    }
  },

  // The reason, on one line if it fits, else on two of about the same length.
  why(P, s) { const n = P.noteT; n.setWordWrapWidth(0); n.setFontSize(14); n.setText(s); const w = n.width; if (w > 288) P.fit(n, Math.min(288, w / 2 + 34), 29, 14); },

  // One surprise: a flock crosses at one height. It is heard first; fly above or below it.
  geese(P, dt) {
    const f = P.flocks.find(q => !q.done); if (!f || P.t < f.t) return; const me = P.me;
    if (!f.on) { f.on = true; f.d = -me.face; f.y = me.y < 120 ? 104 : 138; f.x = f.d < 0 ? 560 : -80; f.go = P.t + WARN; sfx.play('alert'); }
    P.honk.setVisible(P.t < f.go && Math.floor(P.t * 5) % 5 !== 4).setPosition(f.d < 0 ? 446 : 34, f.y); if (P.t < f.go) return;
    f.x += f.d * GOOSE_V * dt - (P.cam - (f.cam ?? P.cam)) * 0.6; f.cam = P.cam;
    const x = this.sx(P, me.wx); if (!f.hit && P.roll <= 0) for (const [a, b] of GEESE_V) if (Math.abs(f.x - f.d * -a - x) < 24 && Math.abs(f.y + b - me.y) < 13) { f.hit = P.t; P.roll = 0.9; sfx.play('hit'); P.puff(x, me.y, 0xf4ece4, 14, 80, 'pt_puff', 0.9, 40); P.float(x, me.y - 30, 'Honk!', CREAM, 15); break; }
    if (f.x < -160 || f.x > 640) { f.done = true; P.flock.forEach(g => g.setVisible(false)); }
  },

  sx: (P, wx) => 240 + near(wx - P.cam),

  move(P, p, dt) {
    if (P.roll > 0) { P.roll -= dt; p.ix = p.iy = 0; }
    if (p.ix) p.face = p.ix;
    const k = 1 - Math.exp(-5 * dt), c = 1 - Math.exp(-7 * dt); p.vx += ((p.ix ? p.ix * FAST : p.face * DRIFT) - p.vx) * k; p.vy += (p.iy * CLIMB - p.vy) * c;
    p.wx += p.vx * dt; p.y = clamp(p.y + p.vy * dt, HIGH, LOW); p.turn += (p.face - p.turn) * (1 - Math.exp(-11 * dt)); p.x = this.sx(P, p.wx);
    P.cam += (p.wx + p.vx * 0.2 - P.cam) * (1 - Math.exp(-6 * dt));
  },
  mine() {}, bot() {},
  draw(P, dt) { this.view(P, dt); },

  // ---------- everything moves by its depth ----------
  view(P, dt) {
    const { cam, me } = P, t = P.t + 10, k = clamp(P.t / TIME, 0, 1); P.rows.cam = cam;
    P.skies[0].setAlpha(clamp((k - 0.18) / 0.34, 0, 1)); P.skies[1].setAlpha(clamp((k - 0.6) / 0.34, 0, 1));
    const a = clamp(k / 0.6, 0, 1), b = clamp((k - 0.55) / 0.45, 0, 1), ch = (x, y, z) => Math.round(x + (y - x) * a + (z - y) * b); P.dusk.setFillStyle((ch(255, 255, 226) << 16) | (ch(255, 236, 168) << 8) | ch(255, 204, 176)); P.dusk.setVisible(k > 0.02);
    for (const c of P.puffs) c.im.setX(((c.x - cam * c.f + t * 3) % 620 + 620) % 620 - 70);
    // life on the lands
    for (const h of P.herd) {
      const calm = P.happy !== h.land || P.t > P.happyT, z = (t * (h.how === 'hop' ? 0.5 : 0.09) + h.n * 0.37) % 2, go = h.how === 'hop' ? z % 1 < 0.62 : z % 1 < 0.4, d = z < 1 ? 1 : -1, span = h.how === 'hop' ? 18 : 14, q = Math.min(1, (z % 1) / (h.how === 'hop' ? 0.62 : 0.4));
      h.t.wx = h.land * PITCH + h.u + (z < 1 ? q : 1 - q) * span; const jump = h.how === 'hop' && go ? Math.abs(Math.sin(q * 9.42)) * 10 : calm ? 0 : Math.abs(Math.sin(t * 9 + h.n)) * 5; h.t.y = h.y - jump; h.im.setTexture(`air_${h.key}${h.how === 'hop' ? (jump > 2 ? 1 : 0) : go && Math.floor(t * 5) % 2 ? 1 : 0}`).setFlipX(d < 0);
    }
    for (const f of P.folk) {
      const cheer = P.happy === f.land && P.t < P.happyT, by = Math.abs(near(me.wx - f.t.wx)) < 120, hop = cheer ? Math.abs(Math.sin(t * 8 + f.k)) * 9 : 0; f.t.y = f.y - hop;
      f.wave.setVisible(cheer || by); if (cheer || by) { const s = Math.sin(t * (cheer ? 15 : 8) + f.k); f.w.wx = f.t.wx + (f.k === 1 ? -11 : 11) + s * 3; f.w.y = f.y - 27 - hop - Math.abs(s) * 2; f.wave.setScale(3, 2).setAngle(s * 25); }
    }
    for (const r of P.trains) { const L = 330, z = ((t * 30 + r.i * 90) % (L + 220)) - 110; r.t.forEach((c, n) => { const u = (z - L / 2 - n * 33) * r.d; c.wx = r.i * PITCH + u; r.cars[n].setFlipX(r.d < 0).setAlpha(clamp((164 - Math.abs(u)) / 12, 0, 1)); }); r.smoke.wx = r.t[0].wx + 7 * r.d; r.smoke.off = Math.abs(z - L / 2) > 150; r.smoke.d = -r.d; }
    for (const s of P.ships) if (s.k === 2) { const z = (t * 0.16) % 1; s.t.y = s.y + 12 - Math.sin(Math.min(1, z * 1.6) * Math.PI) * 14; s.im.setAlpha(z < 0.6 ? 1 : 0); P.spout.setAlpha(z > 0.18 && z < 0.4 ? 1 : 0); } else { s.t.wx = s.wx + Math.sin(t * 0.09 + s.k) * 12; s.t.y = s.y + Math.round(Math.sin(t * 1.4 + s.k)); s.smoke.wx = s.t.wx - 10; }
    for (const g of P.gulls) { g.t.wx = 240 + (g.k % 4) * PITCH + Math.sin(t * 0.4 + g.k * 2) * 70; g.t.y = 150 + g.k * 9 + Math.sin(t * 0.9 + g.k) * 9; g.im.setTexture('air_gull' + (Math.floor(t * 4 + g.k) % 2)); }
    for (const g of P.glints) g.im.setAlpha(Math.max(0, Math.sin(t * 1.7 + g.k * 2.1)) * 0.8).setTint(k > 0.6 ? 0xffc890 : 0xffffff);
    for (const s of P.shades) s.t.wx = s.k * 640 + t * 9;
    P.mills.forEach((m, i) => m.setAngle(t * (60 + i * 25))); P.lamps.forEach((m, i) => m.setAlpha(clamp((k - 0.62) * 5 - i * 0.07, 0, 0.95)));
    P.signs4.forEach((s, i) => { const on = P.hint && P.mode !== 'wait' && P.mail && P.mail.item.land === i && P.mode !== 'read', p = 0.5 + 0.5 * Math.sin(t * 5); if (s.on !== on) { s.on = on; s.board.setTexture('air_sign' + (on ? 1 : 0)); s.arrow.setVisible(on); s.board.sy = on ? 902 : 239; s.name.sy = s.board.sy + 0.1; s.glow.sy = s.board.sy - 0.2; } s.lit = on; if (on) { s.glow.setAlpha(0.55 + p * 0.4).setScale(1 + p * 0.06); s.arrow.setPosition(240 + near(i * PITCH - cam), 198 - p * 6); } });
    // place them all
    for (const q of P.things) { const x = 240 + near(q.wx - cam) * q.f, w = q.wide || 60; if (x < -w || x > 480 + w) { q.im.visible = false; q.hid = true; continue; } if (q.hid !== false) { q.im.visible = true; q.hid = false; } q.im.x = x; q.im.y = q.y; }
    P.signs4.forEach(s => { s.glow.visible = s.lit && !s.t.hid; }); P.folk.forEach(f => { if (!(P.happy === f.land && P.t < P.happyT) && Math.abs(near(me.wx - f.t.wx)) >= 120) f.wave.visible = false; });
    for (const s of P.smoke) { const x0 = 240 + near(s.wx - cam) * s.f, hide = s.off || x0 < -40 || x0 > 520; s.list.forEach((im, n) => { im.visible = !hide; if (hide) return; const z = (t * 0.32 + n / 4) % 1; im.setPosition(x0 + z * (s.trail ? 40 * s.d : 13), s.y - z * (s.trail ? 13 : 20)).setScale(s.s * (0.4 + z * 1.1)).setAlpha((1 - z) * 0.75).setTint(s.tint); }); }
    this.flight(P, dt, t);
    // signposts: the next land each way, and gold for the shorter way to a glowing sign
    const want = P.lit4 = P.signs4.findIndex(s => s.lit), o = over(me.wx), base = Math.round(me.wx / PITCH);
    for (const w of P.ways) { const n = o.land < 0 ? (w.d > 0 ? Math.ceil(me.wx / PITCH) : Math.floor(me.wx / PITCH)) : base + w.d, l = ((n % 4) + 4) % 4, to = want < 0 ? 0 : near(want * PITCH - me.wx), hot = want >= 0 && o.land !== want && Math.sign(to) === w.d, s = w.d < 0 ? '< ' + LANDS[l] : LANDS[l] + ' >'; if (w.s !== s) { w.s = s; w.t.setText(s); } if (w.hot !== hot) { w.hot = hot; w.b.setVisible(hot); w.t.setColor(hot ? INK : CREAM); } }
  },

  flight(P, dt, t) {
    const me = P.me, x = this.sx(P, me.wx), bob = Math.sin(t * 2.3) * 1.6, y = me.y + bob, h = (LANE - me.y) / 120, o = over(me.wx);
    P.plane.setPosition(x, y).setScale(Math.abs(me.turn) < 0.12 ? 0.12 * Math.sign(me.turn || 1) : me.turn, 1); const lean = (me.vy / CLIMB) * 11 * me.face + (Math.abs(me.vx) - DRIFT) / FAST * 4 * me.face; P.plane.setAngle(P.roll > 0 ? lean - 360 * me.face * (1 - P.roll / 0.9) : lean);
    P.nose.setTexture('air_plane_b' + Math.floor(t * 22) % 3); P.scarf.setTexture('air_scarf' + Math.floor(t * 9) % 2);
    P.shade.setPosition(x, LANE - 3).setAlpha(o.land < 0 ? 0.5 : 0.9).setScale(1.1 - h * 0.3, 1);
    const drop = P.sack ? P.sack.wx : me.wx, on = over(drop).land >= 0, live = P.mode === 'fly' || P.mode === 'mail', rx = this.sx(P, drop); P.ring.setVisible(live).setPosition(rx, LANE).setTint(on ? 0xffffff : 0x9fc4e4).setAlpha(on ? 1 : 0.7).setScale(1 + Math.sin(t * 5) * 0.05);
    P.dots.forEach((d, i) => { const a = y + 30, z = (i + 1) / 5; d.setVisible(live && !P.sack).setPosition(x, a + (LANE - 8 - a) * z); });
    // the sack: falling under its parachute, lying on the grass, or on its way back up
    const s = P.sack, g = P.gift && P.t < P.gift.till ? P.gift : null; let r = P.ret;
    if (r) { r.t += dt / 0.95; if (r.t >= 1) { P.ret = r = null; P.hang.setVisible(true); } }
    P.chute.setVisible(!!s && s.t > 0.12); P.sackIm.setVisible(!!(s || g || r));
    if (s) { const sway = Math.sin(s.t * 7) * 2; P.sackIm.setPosition(rx + sway, s.y).setAngle(sway * 3); P.chute.setPosition(rx + sway * 0.4, s.y - 5).setScale(Math.min(1, s.t * 5), Math.min(1, s.t * 4)); }
    else if (r) { const x0 = this.sx(P, r.wx), z = r.t * r.t * (3 - 2 * r.t); P.sackIm.setPosition(x0 + (x - x0) * z, LANE - 5 + (y + 26 - LANE + 5) * z - Math.sin(z * 3.14) * 26).setAngle(z * 360); }
    else if (g) P.sackIm.setPosition(this.sx(P, g.wx), LANE - 6).setAngle(0); if (P.mode === 'fly' && !r) P.hang.setVisible(true);
    const w = P.wet && P.t - P.wet.t < 0.7 ? P.wet : null; P.splash.setVisible(!!w); if (w) P.splash.setPosition(this.sx(P, w.wx), LANE + 4).setAlpha(1 - (P.t - w.t) / 0.7).setScale(1 + (P.t - w.t), 1);
    const f = P.flocks.find(q => q.on && !q.done); if (f && P.t >= f.go) P.flock.forEach((im, i) => { const [a, b] = GEESE_V[i], away = f.hit ? (P.t - f.hit) * 46 * (i % 2 ? 1 : -1) : 0; im.setVisible(true).setTexture('air_goose' + (Math.floor(P.t * 7 + i * 0.6) % 2)).setFlipX(f.d < 0).setPosition(f.x + f.d * a, f.y + b + away); });
  },

  over: P => P.t >= TIME,
  passed: (P, me) => { P.sky.setTexture('air_title'); return me.pts >= NEED; },
  stars: (P, me) => (me.pts >= NEED + 3 ? 3 : me.pts >= NEED + 1 ? 2 : 1),
};
