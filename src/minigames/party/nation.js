// Run the Country (chapter 28), for one player. You lead Ghana from 1957, the year it became free.
//
// There are no questions here and no right answers on signs. You walk the main street with a purse of coins, and
// whatever you drop a coin into grows: a school, a factory, a statue of yourself, a cell for your rivals. Each
// year cocoa brings money, and each year it brings less. The numbers are in nation-rules.js; this file shows them:
// the crowd at the rivals' house grows when trust falls, strikers stand before the cocoa market, soldiers come
// out of the barracks. At the end a page puts what you did beside what Kwame Nkrumah did.
//
// Banning the rivals is told quietly: no cheering, the street turns gray, and the hearts that show what people
// think of you are gone, because nobody dares to say it any more.
import { INK, GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { heroKey } from '../../core/skin.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { canvasTex, mixc } from '../../fight/paint.js';
import { plate } from './art.js';
import { Nation, FIRST, LAST, VOTES, NEED, COUP, PRICE } from './nation-rules.js';
import { paintAll, lotTex, WORLD, BASE, BW, X, KEYS, KIDS } from './nation-art.js';

const WALK = 142, YEAR = 16, FIRSTYEAR = 24, SAY = 4.6, REACH = 62;
const SITES = Object.keys(X);
// how high the coin slots hang: just over whatever stands there now
const top = (s, n) => ({ barracks: 94, police: 96, rivals: 114, statue: [46, 76, 102, 136][n.statue], house: 150, market: 92, school: [56, 78, 112, 142][n.school], clinic: [56, 76, 128][n.clinic], factory: [56, 138, 138][n.factory], farm: 86 })[s];
const HOURS = [[0, '#e4e4ff'], [0.18, '#ffffff'], [0.62, '#ffffff'], [0.78, '#ffd0c8'], [0.9, '#b89cd0'], [1, '#8480c4']];
const hour = u => { for (let i = 1; i < HOURS.length; i++) if (u <= HOURS[i][0]) return mixc(HOURS[i - 1][1], HOURS[i][1], (u - HOURS[i - 1][0]) / (HOURS[i][0] - HOURS[i - 1][0])); return HOURS[5][1]; };
const int = hex => parseInt(hex.slice(1), 16);

// The player's own hero, cast in gold.
function golden(S, hero) {
  const key = 'nat_gold_' + hero, fr = sheetFor(S, hero) ? S.textures.getFrame(sheetFor(S, hero), heroFrame(2, 0)) : S.textures.getFrame(hero), w = fr.cutWidth, h = fr.cutHeight;
  return canvasTex(S, key, w, h, ({ c }) => {
    c.drawImage(fr.source.image, fr.cutX, fr.cutY, w, h, 0, 0, w, h); const d = c.getImageData(0, 0, w, h), a = d.data, ramp = ['#3a1c10', '#9a5a18', '#d89020', '#ffc838', '#ffe88a', '#fffbd8'];
    for (let i = 0; i < a.length; i += 4) { const l = (a[i] * 0.35 + a[i + 1] * 0.5 + a[i + 2] * 0.15) / 255, k = l < 0.13 ? 0 : Math.min(5, 1 + Math.floor(l * 5.4)), v = int(ramp[k]); a[i] = v >> 16; a[i + 1] = (v >> 8) & 255; a[i + 2] = v & 255; }
    c.putImageData(d, 0, 0);
  });
}

export const NEWS = {
  1957: 'Ghana is free! British rule is over, and you lead. People hope for schools and jobs.',
  1958: 'Ghana sells more cocoa than any other crop. It pays for your plans.',
  1959: 'The price of cocoa begins to fall. A lender from abroad sits at the cocoa market.',
  1960: 'The price of cocoa falls sharply! And at the end of this year the people vote.',
  1961: 'Cocoa falls again. Farmers grow poor, and your rivals say your plans cost too much.',
  1962: 'Money is short. Teachers and doctors still wait for their pay every year.',
  1963: 'Cocoa falls once more. In other new countries, armies have begun to take over.',
  1964: 'Hard times. People ask what became of the promises of 1957.',
  1965: 'At the end of this year the people vote again.',
};
const quiet = { 1960: 'The price of cocoa falls sharply! There will be no vote: you banned your rivals.', 1961: 'Cocoa falls again. Nobody dares to complain. The soldiers talk among themselves.', 1964: 'Hard times. Nobody dares to tell you so.', 1965: 'This would be the year of the vote. There is nobody to vote for but you.' };

export const nation = {
  id: 'nation', solo: true, name: 'Run the Country', line: 'Ghana is free, and you lead it. Can you last until 1966?',
  how: [['Arrows', 'Walk along the main street'], ['SPACE', 'Drop a coin into the place beside you']],
  goal: { text: 'still lead Ghana in 1966' }, endWord: '1966',
  sky: S => { paintAll(S); return canvasTex(S, 'nat_title', 480, 270, p => { const c = p.c, im = k => S.textures.get(k).getSourceImage(); c.drawImage(im('nat_far'), -90, 0); c.drawImage(im('nat_back'), -200, 0); c.drawImage(im('nat_street'), 0, BASE); [['school2', 0], ['house', 162], ['factory2', 324]].forEach(([k, x]) => c.drawImage(im('nat_' + k), x, BASE - 148)); }); },

  build(P) {
    const { S, me } = P, C = () => S.add.container(0, 0), n = P.n = new Nation();
    P.cards = null;                                                            // there is no card version of this one
    paintAll(S); P.sky.setTexture('nat_far');
    P.view.addAt(P.town = S.add.image(0, 0, 'nat_back').setOrigin(0), P.view.getIndex(P.world));
    P.floor.add(S.add.image(0, BASE, 'nat_street').setOrigin(0));
    P.lots = {}; P.lot = C(); P.floor.add(P.lot);
    for (const s of SITES) { const im = P.lots[s] = S.add.image(X[s], BASE + 2, lotTex(s, n)).setOrigin(0.5, 1); P.lot.add(im); }
    P.lot.moveBelow(P.lots.house, P.lots.barracks); 
    P.gold = S.add.image(X.statue, BASE - 27, golden(S, heroKey(S, me.cls, me.tone))).setOrigin(0.5, 1).setVisible(false); P.floor.add(P.gold);
    P.shine = C(); P.lights = []; canvasTex(S, 'nat_glow', 96, 96, ({ E }) => { for (let k = 24; k > 0; k--) E('#ffac58', 48, 48, k * 2, k * 2, 0.032); });
    [172, 328, 486, 870, 1024, 1176, 1322].forEach((x, i) => {
      if (i % 2) P.floor.add(S.add.image(x + (i === 1 ? 0 : -14), BASE + 3, i === 5 ? 'nat_palm2' : 'nat_palm').setOrigin(0.5, 1));
      P.floor.add(S.add.image(x + 8, BASE + 6, 'nat_lamp').setOrigin(0.5, 1)); for (const [y, k] of [[-72, 0.9], [2, 1.1]]) { const g = S.add.image(x + 8, BASE + y, 'nat_glow').setBlendMode('ADD').setAlpha(0).setScale(k, y > 0 ? 0.3 : k); P.shine.add(g); P.lights.push(g); }
      if (i !== 2 && i !== 6) { const f = S.add.image(x + 9, BASE - 74, 'nat_flags').setOrigin(0, 0); f.setScale(([328, 486, 0, 1024, 1176, 1322][i] - x) / 146, 1); P.floor.add(f); }
    });
    // at dusk every place that is open shines
    for (const [s, dx, y, k] of [['house', 0, -40, 1.5], ['rivals', 0, -45, 1.3], ['market', -30, -20, 1], ['school', 0, -28, 1.3], ['clinic', 0, -34, 1.3], ['factory', 0, -22, 1.4]]) { const g = S.add.image(X[s] + dx, BASE + y, 'nat_glow').setBlendMode('ADD').setAlpha(0).setScale(k, k * 0.8); g.site = s; P.shine.add(g); P.lights.push(g); }
    // the people: everybody has a home stretch, and somewhere to be when things go wrong
    P.folk = []; const add = (key, x, o) => { const im = S.add.image(x, 0, key).setOrigin(0.5, 1); P.actors.add(im); const f = { im, key, x, to: x, y: BASE + 5 + P.rnd() * 6, home: x, v: 26 + P.rnd() * 16, wait: P.rnd() * 3, hop: 0, ...o }; P.folk.push(f); return f; };
    for (let i = 0; i < 14; i++) add(KEYS[i % KEYS.length], 330 + i * 78 + P.rnd() * 30, { kind: 'folk', i });
    for (let i = 0; i < 6; i++) add(KIDS[i % 3], X.school - 50 + i * 20, { kind: 'kid', i, v: 58 });
    for (let i = 0; i < 7; i++) add('nat_soldier', X.barracks - 44 + i * 16, { kind: 'soldier', i, v: 70 });
    P.speaker = add('nat_speaker', X.rivals, { kind: 'speaker', y: BASE + 3 }); P.crate = S.add.image(X.rivals, BASE + 4, 'nat_crate').setOrigin(0.5, 1); P.floor.add(P.crate);
    P.lender = add('nat_lender', X.market + 52, { kind: 'lender', y: BASE + 4 });
    for (const f of P.folk) if (f.kind === 'folk' && f.i % 2 === 0) { f.sign = S.add.image(0, 0, 'nat_sign').setOrigin(0.5, 1).setVisible(false); P.actors.add(f.sign); }
    P.day = S.add.rectangle(0, 0, 480, 270, 0xffffff).setOrigin(0).setBlendMode('MULTIPLY'); P.view.addAt(P.day, P.view.getIndex(P.world) + 1); P.view.addAt(P.shine, P.view.getIndex(P.day) + 1);      // light is not darkened by the evening
    // the strip with the news, and the purse, the hearts and the helmets below it
    const H = P.hud; H.add(S.add.rectangle(0, 226, 480, 44, 0x120a20).setOrigin(0)); H.add(S.add.rectangle(0, 226, 480, 1, 0xffd75e, 0.5).setOrigin(0));
    P.news = P.text(240, 237, '', 14, CREAM); H.add(P.news);
    H.add(S.add.image(16, 258, 'nat_coin').setScale(1.3)); P.cT = P.text(28, 257, '', 20, GOLD, { ox: 0 }); H.add(P.cT); P.yT = P.text(62, 258, '', 12, '#c9b8ff', { ox: 0 }); H.add(P.yT);
    H.add(P.text(196, 258, 'Trust', 12, '#c9b8ff', { ox: 0 })); P.hearts = Array.from({ length: 10 }, (_, i) => { const h = S.add.image(231 + i * 12, 258, 'nat_heart'); H.add(h); return h; });
    P.noHearts = P.text(232, 258, 'nobody dares to say', 12, '#a8a4b8', { ox: 0 }).setVisible(false); H.add(P.noHearts);
    H.add(P.text(372, 258, 'Army', 12, '#c9b8ff', { ox: 0 })); P.helms = Array.from({ length: COUP }, (_, i) => { const h = S.add.image(405 + i * 15, 258, 'nat_helmet'); H.add(h); return h; });
    P.slots = C(); P.signs.add(P.slots); P.slotIm = []; for (let i = 0; i < 6; i++) { const a = S.add.image(0, 0, 'nat_slot').setVisible(false); P.slots.add(a); P.slotIm.push(a); }
    P.arrow = S.add.image(0, 0, 'pt_arrow').setVisible(false); P.signs.add(P.arrow);
    P.year = FIRSTYEAR; P.rest = FIRSTYEAR; P.queue = []; P.saidT = 0; P.near = null; P.log = { ban: 0, built: 0 }; P.done = null; P.shutN = 0; P.whispered = false;
    me.x = me.rx = X.house + 70; me.y = BASE + 14; P.camX = clamp(me.x - 240, 0, WORLD - 480); P.passText.setFontSize(18).setPosition(26, 10);
    this.tell(P, NEWS[1957]); this.show(P);
  },
  chips(P) { P.players[0].chip.setVisible(false); P.players[0].tag.setVisible(false); },

  // ---------- telling ----------
  tell(P, s, col = CREAM, now = false) { if (now) { P.queue.length = 0; P.saidT = 0; } P.queue.push([s, col]); },
  talk(P, dt) {
    P.saidT -= dt; if (P.saidT > 0 || !P.queue.length) return;
    const [s, col] = P.queue.shift(); P.saidT = SAY; P.news.setColor(col).setText(s); P.fit(P.news, 470, 16, 14); P.news.setAlpha(0); P.tween({ targets: P.news, alpha: 1, duration: 200 });
  },
  each: n => n.end ? 0 : n.cocoa() + n.works() - n.wages() - (n.owe ? 2 : 0),
  // everything that follows from the numbers
  show(P) {
    const n = P.n, e = this.each(n); P.cT.setText(String(n.coins)); P.yT.setVisible(!n.end).setText(`each year ${e < 0 ? '−' : '+'}${Math.abs(e)}`).setColor(n.coins + e < 0 ? BAD : e < 1 ? '#ffc890' : '#c9b8ff').setX(34 + P.cT.width);
    P.hearts.forEach((h, i) => h.setTint(i < n.trust ? (n.trust < NEED ? 0xff9a50 : 0xff5a78) : 0x3a3058).setVisible(!n.banned)); P.noHearts.setVisible(n.banned);
    P.helms.forEach((h, i) => h.setTint(i < n.army ? (n.army >= 3 ? 0xff6a50 : 0xc8c878) : 0x3a3058));
    for (const s of SITES) if (P.lots[s].texture.key !== lotTex(s, n)) { P.lots[s].setTexture(lotTex(s, n)); }
    P.gold.setVisible(n.statue > 0).setScale([1, 1.5, 2.3, 3.4][n.statue]); P.passText.setText(String(Math.min(1966, n.year)));
    P.crate.setVisible(!n.banned); P.me.score = (Math.min(1966, n.year) - FIRST) * 10 + (n.end === 'coup' ? 0 : n.trust * 2) + (n.school + n.clinic + n.factory) * 3;
  },

  // ---------- the player ----------
  move(P, p, dt) {
    if (p.state) p.ix = 0; const k = 1 - Math.exp(-14 * dt); p.vx += (p.ix * WALK - p.vx) * k; p.x = clamp(p.x + p.vx * dt, 24, WORLD - 24); p.mv = Math.abs(p.vx) > 14; if (p.ix) p.dir = p.ix > 0 ? 0 : 4;
    p.cool = Math.max(0, p.cool - dt);
    if (P.cam !== 'house') P.camX += (clamp(p.x - 240 + p.vx * 0.25, 0, WORLD - 480) - P.camX) * Math.min(1, dt * 5);
  },
  mine() {}, bot() {},
  key(P, c) { if (P.page && P.pageAt < P.clock && (c === 'Space' || c === 'Enter' || c === 'KeyE')) { P.closed = true; return true; } return false; },
  act(P, me) {
    const s = P.near, n = P.n; if (!s || P.done || me.cool > 0) return; me.cool = 0.16; me.dir = 6;
    if (s === 'house') { if (!(P.sure > P.clock)) { P.sure = P.clock + 2.5; sfx.play('tick'); return; } P.sure = 0; P.rest = Math.min(P.rest, 0.6); sfx.play('select'); return; }
    const o = n.offer(s), y = BASE - top(s, n); if (o.no != null) { sfx.play('tick'); return; }
    const army = n.army, r = n.pay(s);
    if (!r) { sfx.play('bad'); P.float(me.x, me.y - 40, 'No coins left', BAD); return; }
    if (o.cost) { const c = P.S.add.image(me.x, me.y - 24, 'nat_coin'); P.fx.add(c); P.tween({ targets: c, x: X[s], y, duration: 190, ease: 'Quad.easeOut', onComplete: () => c.destroy() }); }
    if (r === 'coin') sfx.play('pickup'); else this.did(P, s, o, army);
    this.show(P); this.slot(P, true);
  },
  did(P, s, o, army) {
    const n = P.n, im = P.lots[s], y = BASE - top(s, n), grow = () => { im.setScale(1, 0.86); P.tween({ targets: im, scaleY: 1, duration: 320, ease: 'Back.easeOut' }); };
    if (s === 'police') {                                                      // no cheering here, whichever way it goes
      if (n.banned) { P.log.ban = P.log.ban || n.year; sfx.play('drum'); this.tell(P, 'Your rivals are in prison. The protests stop at once. The street is very quiet.', '#c8c4d8', true); this.tell(P, 'The soldiers saw how easy it was to take power by force.', '#c8c4d8'); }
      else this.tell(P, 'The prison doors open. Now you can hear what people really think of you.', CREAM, true);
      return;
    }
    const talk = { school: ['Children learn to read. Families trust you. The teachers want 1 coin a year.', 'More room, more children. 1 more coin a year for teachers.', 'A high school! 1 more coin a year for teachers.'][n.school - 1],
      clinic: ['Sick people find help. The nurses want 1 coin a year.', 'A real hospital! 1 more coin a year for doctors.'][n.clinic - 1],
      factory: o.cost === 1 ? 'The missing parts are here. The machines run again.' : 'Jobs! And money that does not hang on the price of cocoa.', farm: 'More cocoa trees. More money, as long as the world pays well for cocoa.',
      market: 'You borrowed 6 coins. The lender wants 8 back, 2 each year.', statue: ['A golden you! People clap. But a statue teaches nobody and feeds nobody.', 'An even bigger you. Some people clap.', 'It is enormous. People look at it and say nothing.'][n.statue - 1],
      rivals: 'You let your rivals speak and answer them. People like that you listen.', barracks: 'The soldiers get more pay. For now they are calmer.' }[s];
    this.tell(P, talk, s === 'statue' || s === 'market' ? '#ffe0a8' : GOOD, true); if (s !== 'barracks') grow();
    const up = { school: 2, clinic: 2, statue: 4 - n.statue, rivals: 1, factory: o.cost === 1 ? 0 : 1 }[s] || 0;
    if (up && !n.banned) for (let k = 0; k < up; k++) { const h = P.S.add.image(X[s] - 12 + k * 14, y, 'nat_heart').setTint(0xff5a78).setAlpha(0); P.fx.add(h); P.tween({ targets: h, y: y - 22, alpha: 1, delay: k * 110, duration: 420, yoyo: true, hold: 260, onComplete: () => h.destroy() }); }
    if (['school', 'clinic', 'factory', 'farm', 'statue'].includes(s)) { P.puff(X[s], BASE - 6, 0xf0d8b0, 12, 60, 'pt_puff', 0.6, 0); sfx.play(o.cost === 1 ? 'ok' : 'treasure'); if (o.cost > 1) P.log.built++; } else sfx.play(s === 'market' ? 'pickup' : 'ok');
    if (!n.banned && up) for (const f of P.folk) if (f.kind === 'folk' && Math.abs(f.x - X[s]) < 200) f.hop = 0.9 + f.i * 0.05;
  },
  slot(P) {
    const s = P.near, o = s && s !== 'house' && !P.done ? P.n.offer(s) : null, c = o && o.no == null ? o.cost : 0, have = s ? P.n.put[s] || 0 : 0;
    P.slotIm.forEach((im, i) => { im.setVisible(i < c); if (i < c) im.setTexture(i < have ? 'nat_coin' : 'nat_slot').setPosition(X[s] + (i - (c - 1) / 2) * 16, BASE - top(s, P.n)); });
    P.arrow.setVisible(!!(s && !P.done && (s === 'house' || (o && o.no == null && !o.cost)))); if (s) P.arrow.setPosition(X[s] + (s === 'market' ? 52 : 0), BASE - (s === 'market' ? 48 : top(s, P.n) + 6));
  },
  bar(P) {
    const n = P.n, s = P.near; if (P.done) return;
    if (!s) { P.ask('', n.year === FIRST && P.rest > FIRSTYEAR - 7 ? 'Walk, and drop coins where you want' : 'What does Ghana need?', GOLD); return; }
    if (s === 'house') { P.ask('Your government house', P.sure > P.clock ? 'SPACE again: end this year now' : 'SPACE: go on to next year', CREAM); return; }
    const o = n.offer(s), name = { school: 'School', clinic: 'Hospital', factory: 'Factory', farm: 'Cocoa farm', market: 'Cocoa market', statue: 'The empty square', rivals: 'House of your rivals', police: 'Police', barracks: 'Barracks' }[s];
    if (o.no != null) P.ask(name, o.no, '#c8c0d8'); else P.ask(o.get.charAt(0).toUpperCase() + o.get.slice(1), `${o.say}${o.cost > 0 ? `: ${o.cost} coin${o.cost > 1 ? 's' : ''}` : ''}`, s === 'police' && !n.banned ? '#ffb0a0' : GOLD, true);
  },

  // ---------- time ----------
  step(P, dt) {
    P.clock = (P.clock || 0) + dt; const n = P.n, me = P.me; this.talk(P, dt);
    if (P.done) return this.finish(P, dt);
    const near = SITES.reduce((a, s) => (Math.abs(X[s] - me.x) < Math.abs(X[a] - me.x) ? s : a), 'house'), at = Math.abs(X[near] - me.x) < REACH ? near : null;
    if (at !== P.near) { P.near = at; this.slot(P); } this.bar(P);
    P.rest -= dt; P.bar.scaleX = clamp(P.rest / P.year, 0, 1); if (P.rest <= 0) this.turn(P);
  },
  turn(P) {
    const n = P.n, was = n.trust, armyWas = n.army, news = n.next(), y = n.year, e = P.S.time; P.year = P.rest = YEAR; P.queue.length = 0; P.saidT = 0;
    if (news.vote) { sfx.play('win'); this.tell(P, `The people voted, and most chose you! ${was} of 10 hearts.`, GOOD); }
    if (n.end) { P.done = n.end; P.doneAt = P.clock; P.me.state = 1; P.near = null; this.slot(P); this.bar(P); this.show(P); this.last(P); return; }
    if (!news.vote) sfx.play('phase');
    this.tell(P, (n.banned && quiet[y]) || NEWS[y], news.fell ? '#ffc890' : CREAM);
    if (news.shut) this.tell(P, news.shut > 1 ? 'No money for wages! Teachers and doctors go home, and buildings close.' : 'No money for wages! One building closes, and people are angry.', BAD);
    if (news.broke) this.tell(P, 'Missing supplies! One factory stands still until you buy them. 1 coin.', '#ffc890');
    if (n.strike) { this.tell(P, 'Strike! Angry people block the cocoa market. Only half the money comes in.', BAD); }
    if (!P.whispered && !n.banned && n.trust <= 5 && y > 1959) { P.whispered = true; this.tell(P, 'The police chief whispers: "One coin, and your rivals are gone."', '#c8b8ff'); }
    if (n.army >= 3 && armyWas < 3) this.tell(P, 'The soldiers are angry. When all five helmets light up, they will take over.', BAD);
    const got = news.cocoa + news.works; for (let k = 0; k < Math.min(12, got); k++) { const w = k >= news.cocoa, c = P.S.add.image(w ? X.factory : X.market, BASE - 30, 'nat_coin').setAlpha(0); P.fx.add(c); P.tween({ targets: c, alpha: 1, x: P.me.x, y: P.me.y - 20, delay: 200 + k * 60, duration: 480, ease: 'Quad.easeIn', onComplete: () => { c.destroy(); if (!P.dead && k % 2 === 0) sfx.play('pickup'); } }); }
    e.delayedCall(700, () => { if (!P.dead && !P.done) P.float(P.me.x, P.me.y - 40, `+${got}${news.wages ? `   wages −${n.wages()}` : ''}${news.paid ? `   lender −${news.paid}` : ''}`, GOLD, 14); });
    this.show(P); this.slot(P);
  },

  // ---------- the end ----------
  last(P) {
    const n = P.n, to = { voted: [n.year, 'You lost the vote. You go home, and somebody else tries. That is how voting works.', GOLD], coup: [n.year, 'Soldiers march into your house. This is a coup: the army takes power by force.', BAD], led: [1966, 'They voted for you again! It is 1966, and you still lead a free Ghana.', GOOD], force: [1966, 'It is 1966. You still rule, but only because nobody may say no.', '#c8c4d8'] }[n.end];
    P.ask(String(to[0]), { voted: 'Voted out', coup: 'The army takes over', led: 'You did it!', force: 'You rule by force' }[n.end], to[2]); this.tell(P, to[1], to[2], true); P.endYear = to[0]; P.cam = 'house'; P.bar.scaleX = 0;
    sfx.play({ voted: 'lose', coup: 'drum', led: 'win', force: 'drum' }[n.end]);
  },
  finish(P, dt) {
    P.camX += (clamp(X.house - 240, 0, WORLD - 480) - P.camX) * Math.min(1, dt * 2.5);
    if (P.clock - P.doneAt > 5.2 && !P.page) this.compare(P); 
  },
  // You beside Kwame Nkrumah.
  compare(P) {
    const { S, n } = P, g = P.page = S.add.container(0, 0), t = (x, y, s, z = 13, c = INK, o = {}) => { const q = P.text(x, y, s, z, c, o); g.add(q); return q; }; P.hud.add(g); P.pageAt = P.clock + 0.8;
    g.add(S.add.rectangle(0, 0, 480, 270, 0x120a20, 0.62).setOrigin(0)); g.add(S.add.image(240, 132, plate(S, 420, 208, 'paper')));
    t(208, 42, 'You', 17, '#7a3fc0'); t(362, 42, 'Kwame Nkrumah', 17, '#a83a3a');
    const built = n.school + n.clinic + n.factory, rows = [
      ['Led Ghana', `1957 to ${P.endYear}`, '1957 to 1966'], ['Built', built ? `${built} building${built > 1 ? 's' : ''} still open` : 'Nothing that lasted', 'Big plans. Most failed: missing supplies, bad management'],
      ['Rivals', n.banned ? `Banned since ${P.log.ban}` : n.everBanned ? 'Jailed, then freed' : 'Free to speak', 'Banned them and jailed their leaders in the early 1960s'],
      ['Statues', n.statue ? ['', 'One, of you', 'A big one, of you', 'A giant one, of you'][n.statue] : 'None', 'Many, in towns and villages'], ['The end', { voted: 'Lost a vote', coup: 'Coup by the army', led: 'Won every vote', force: 'Still there, by force' }[n.end], 'Coup by the army, while he was on a trip']];
    rows.forEach(([a, b, c], i) => { const y = 66 + i * 24.5; g.add(S.add.rectangle(42, y - 13, 396, 1, 0xc8a884).setOrigin(0)); t(46, y, a, 13, '#7a5a4a', { ox: 0, align: 'left' }); P.fit(t(208, y, b, 13), 124, 24, 13); P.fit(t(362, y, c, 13), 150, 25, 13); });
    P.fit(t(240, 193, { voted: 'Losing a vote is not the worst end. People could still choose, and could choose you again.', coup: n.everBanned ? 'Once force decides who rules, the strongest force is the army.' : 'When people lost hope and money ran out, soldiers took over in many new countries.', led: 'You kept your promises small enough to pay for, and let people speak even when it hurt.', force: 'It worked, for now. But nobody can tell you what they think, and there is no peaceful way to change leaders.' }[n.end], 14, '#3a2a5a'), 390, 28, 14);
    t(240, 227, 'SPACE to go on', 13, '#7a3fc0'); t(240, 213, 'The votes, coins and lender are made up for this game.', 11, '#7a5a4a'); g.setAlpha(0); P.tween({ targets: g, alpha: 1, duration: 260 }); sfx.play('talk');
  },
  over: P => !!P.closed,
  passed: P => { P.gone = true; P.day.setVisible(false); P.town.setVisible(false); P.shine.setVisible(false); P.sky.setTexture('nat_title').setX(0); return P.n.end === 'led' || P.n.end === 'force'; },
  stars: P => (P.n.end === 'force' ? 1 : P.n.everBanned || P.n.trust < 7 ? 2 : 3),

  // ---------- the street lives ----------
  draw(P, dt) {
    if (P.gone) return;
    const n = P.n, me = P.me, t = P.t, S = P.S, cx = P.camX; P.sky.setX(-cx * 0.2); P.town.setX(-cx * 0.5); P.shine.setX(P.world.x); me.tag.setVisible(false); if (P.players[0].chip) P.players[0].chip.setVisible(false);
    const u = P.done ? 0.8 : clamp(1 - P.rest / P.year, 0, 1), col = n.banned || P.done === 'coup' ? mixc(hour(u), '#8c94b8', 0.6) : hour(u); P.day.setFillStyle(int(col)); const dark = clamp((u - 0.7) * 4, 0, 1); for (const g of P.lights) g.setAlpha((g.site === 'rivals' ? !n.banned : g.site in { school: 1, clinic: 1, factory: 1 } ? n[g.site] > 0 : true) ? (0.05 + dark * 0.75) * (g.site ? 0.8 : 1) : 0);
    if (n.factory && !n.still && (P.smoke = (P.smoke || 0) - dt) <= 0) { P.smoke = 0.35; const x = X.factory - 78 + (n.factory === 1 ? 106 : P.rnd() < 0.5 ? 81 : 127); P.parts.length < 90 && P.puff(x, BASE - 128, 0xe8a8b0, 1, 12, 'pt_puff', 1.5, -26); }
    const angry = n.banned ? 0 : clamp(Math.round((9 - n.trust) * 1.1), 0, 9), coup = P.done === 'coup'; let q = 0, s = 0;
    for (const f of P.folk) {
      let see = true, look = 0, sign = false;
      if (f.kind === 'folk') {
        if (coup) f.to = f.home + (f.home > X.house ? 260 : -40); else if (n.strike && f.i % 2 === 0) { f.to = X.market - 44 + s++ * 15; sign = true; } else if (f.i % 2 && q < angry) { f.to = X.rivals + (q % 2 ? 1 : -1) * (20 + Math.floor(q / 2) * 15); q++; look = Math.sign(X.rivals - f.x); }
        else if ((f.wait -= dt) < 0) { f.wait = 3 + P.rnd() * 6; f.to = clamp(f.home + (P.rnd() - 0.5) * 190, 190, WORLD - 30); }
      } else if (f.kind === 'kid') { see = f.i < n.school * 2; if ((f.wait -= dt) < 0) { f.wait = 1 + P.rnd() * 2.5; f.to = X.school - 64 + P.rnd() * 128; } }
      else if (f.kind === 'soldier') { see = f.i < 2 + n.army || coup; f.to = coup ? X.house - 48 + f.i * 16 : n.army >= 3 && f.i < 2 ? X.barracks + 60 + Math.sin(t * 0.35 + f.i * 0.5) * 90 : X.barracks - 50 + f.i * 17 + (f.i > 2 ? 14 : 0); f.v = coup ? 120 : 60; look = 1; }
      else if (f.kind === 'speaker') { see = !n.banned; f.up = 9 + (Math.sin(t * 5) > 0.4 ? 1 : 0); }
      else if (f.kind === 'lender') see = n.year >= 1959 && (!n.lent || n.owe > 0);
      const d = f.to - f.x, go = Math.abs(d) > 2; if (go) f.x += Math.sign(d) * Math.min(Math.abs(d), f.v * dt * (n.banned && f.kind === 'folk' ? 0.7 : 1)); f.hop = Math.max(0, f.hop - dt);
      if (n.trust >= 7 && !n.banned && f.kind === 'folk' && !f.hop && P.rnd() < dt * 0.05) f.hop = 0.5;
      const on = see && f.x > cx - 20 && f.x < cx + 500; f.im.setVisible(on); if (f.sign) f.sign.setVisible(on && sign); if (!on) continue;
      const k = f.key + (go && Math.floor(t * 7 + f.x * 0.01) % 2 ? '_w' : ''), up = (f.up || 0) + Math.abs(Math.sin(f.hop * 10)) * (f.hop ? 6 : 0); if (f.im.texture.key !== k) f.im.setTexture(k); f.im.setFlipX((go ? Math.sign(d) : look) < 0).setPosition(Math.round(f.x), Math.round(f.y - up)); f.im.sy = f.y;
      if (f.sign && sign) { f.sign.setPosition(Math.round(f.x) + 7, Math.round(f.y) - 14 + Math.round(Math.sin(t * 6 + f.i))); f.sign.sy = f.y - 0.1; }
    }
    P.arrow.y += Math.sin(t * 6) * 0.12;
  },
};
